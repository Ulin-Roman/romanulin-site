const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ignoredDirectories = new Set(['.git', '.romanulin-private', 'node_modules']);
const walk = directory => fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || ignoredDirectories.has(entry.name)) return [];
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
});
const siteFiles = walk(root);
const titles = new Map();
const descriptions = new Map();
const htmlFiles = siteFiles.filter(file => file.toLowerCase().endsWith('.html'));
const count = (html, regex) => (html.match(regex) || []).length;
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, 'i'))?.[1];
const localTarget = (htmlFile, value) => {
    if (!value || /^(?:#|data:|mailto:|tel:|javascript:)/i.test(value)) return null;
    let pathname = value;
    if (/^https?:\/\//i.test(value)) {
        const url = new URL(value);
        if (!/(?:^|\.)romanulin\.ru$/i.test(url.hostname)) return null;
        pathname = decodeURIComponent(url.pathname).replace(/^\/+/, '');
        return path.join(root, pathname || 'index.html');
    }
    pathname = decodeURIComponent(value.split(/[?#]/)[0]);
    if (!pathname) return null;
    const target = pathname.startsWith('/') ? path.join(root, pathname.replace(/^\/+/, '')) : path.resolve(path.dirname(htmlFile), pathname);
    return /[\\\/]$/.test(pathname) ? path.join(target, 'index.html') : target;
};

const canonicalOwners = new Map();
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };

const checkSrcset = (htmlFile, relative, tag) => {
    const value = attr(tag, 'srcset');
    if (value === undefined) return;
    const candidates = value.split(',').map(candidate => candidate.trim());
    check(candidates.length >= 2, relative + ': srcset должен содержать минимум два кандидата');
    const descriptors = new Set();
    const units = new Set();
    for (const candidate of candidates) {
        const match = /^(\S+)\s+((?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?)(w|x)$/.exec(candidate);
        if (!match) {
            check(false, relative + ': некорректный srcset кандидат ' + candidate);
            continue;
        }
        const [, url, amount, unit] = match;
        const number = Number(amount);
        check(Number.isFinite(number) && number > 0 && (unit !== 'w' || /^\d+$/.test(amount)), relative + ': неположительный или некорректный srcset дескриптор ' + amount + unit);
        const descriptor = String(number) + unit;
        check(!descriptors.has(descriptor), relative + ': повторяющийся srcset дескриптор ' + descriptor);
        descriptors.add(descriptor);
        units.add(unit);
        const target = localTarget(htmlFile, url);
        if (target) check(fs.existsSync(target), relative + ': отсутствует srcset изображение ' + url);
    }
    check(units.size <= 1, relative + ': srcset смешивает w и x дескрипторы');
};

for (const file of htmlFiles) {
    const relative = path.relative(root, file).replace(/\\/g, '/');
    const html = fs.readFileSync(file, 'utf8');
    const seasonScripts = [...html.matchAll(/<script\b[^>]*\bsrc=["'][^"']*\bseason\.js(?:[?#][^"']*)?["'][^>]*>/gi)];
    check(seasonScripts.length === 1 && seasonScripts[0].index < html.indexOf('</head>'), relative + ': seasonal calendar must initialize once in the head');
    check(seasonScripts.length === 1 && !/\b(?:async|defer)\b/.test(seasonScripts[0][0]), relative + ': seasonal calendar must run before first paint');
    check(/^<!doctype html>/i.test(html.trimStart()), `${relative}: нет doctype`);
    check(/<html\b[^>]*\blang=["']ru["']/i.test(html), `${relative}: нет lang="ru"`);
    check(count(html, /<title>[\s\S]*?<\/title>/gi) === 1, `${relative}: нужен один title`);
    check(count(html, /<meta\s+name=["']description["']/gi) === 1, `${relative}: нужен один description`);
    check(count(html, /<link\s+rel=["']canonical["']/gi) === 1, `${relative}: нужен один canonical`);
    check(count(html, /<h1\b/gi) === 1, `${relative}: нужен один h1`);
    check(/<meta\s+name=["']viewport["']/i.test(html), `${relative}: нет viewport`);
    check(/<meta\s+property=["']og:title["']/i.test(html) && /<meta\s+property=["']og:description["']/i.test(html) && /<meta\s+property=["']og:image["']/i.test(html), `${relative}: неполный Open Graph`);
    check(/<meta\s+name=["']twitter:card["']/i.test(html) && /<meta\s+name=["']twitter:image["']/i.test(html), `${relative}: неполные Twitter Cards`);
    const copyright = html.match(/<p class="footer-copyright">([\s\S]*?)<\/p>/)?.[1] || '';
    check(/^<a href="https:\/\/romanulin\.ru\/">© \d{4} Роман Улин<\/a>$/.test(copyright),
        `${relative}: копирайт должен вести на https://romanulin.ru/ без якоря`);

    const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1] || '';
    check(description.length >= 45 && description.length <= 190, `${relative}: длина description ${description.length}`);
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
    for (const [field, value, owners] of [['title', title, titles], ['description', description, descriptions]]) {
        const key = (value || '').replace(/\s+/g, ' ').trim().toLowerCase();
        check(key && !owners.has(key), relative + ': missing or duplicate ' + field + ' (first page: ' + owners.get(key) + ')');
        owners.set(key, relative);
    }
    const preload = html.match(/<link [^>]*id="hero-preload"[^>]*>/)?.[0];
    const portrait = html.match(/<img class="hero-seasonal-portrait[^"]*"[^>]*>/)?.[0];
    if (portrait) check(preload && attr(preload, 'href') === attr(portrait, 'src'), relative + ': hero preload must match the selected image');
    const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];
    if (canonical) {
        check(!canonicalOwners.has(canonical), `${relative}: canonical уже используется в ${canonicalOwners.get(canonical)}`);
        canonicalOwners.set(canonical, relative);
    }

    const ids = [...html.matchAll(/\sid=["']([^"']+)["']/gi)].map(match => match[1]);
    check(new Set(ids).size === ids.length, `${relative}: повторяющиеся id`);
    for (const match of html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
        try { JSON.parse(match[1]); } catch (error) { errors.push(`${relative}: некорректный JSON-LD — ${error.message}`); }
    }
    check(count(html, /<script\s+type=["']application\/ld\+json["']/gi) > 0, `${relative}: нет JSON-LD`);

    for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
        const tag = match[0];
        check(attr(tag, 'alt') !== undefined, `${relative}: у изображения нет alt`);
        if (attr(tag, 'src')) check(/^\d+$/.test(attr(tag, 'width') || '') && /^\d+$/.test(attr(tag, 'height') || ''), `${relative}: у изображения нет width/height`);
    }
    for (const match of html.matchAll(/<(?:img|script|link|source|a)\b[^>]*>/gi)) {
        const tag = match[0];
        checkSrcset(file, relative, tag);
        for (const name of ['src', 'href', 'data-full-src', 'data-original-src', 'data-regular-src', 'data-holiday-src']) {
            const value = attr(tag, name);
            const target = localTarget(file, value);
            if (!target) continue;
            check(fs.existsSync(target), `${relative}: отсутствует ${value}`);
        }
    }
    for (const container of html.matchAll(/<div\b[^>]*>/gi)) {
        if (!(attr(container[0], 'class') || '').split(/\s+/).includes('case-media')) continue;
        const end = html.indexOf('</div>', container.index + container[0].length);
        const content = html.slice(container.index + container[0].length, end < 0 ? html.length : end);
        for (const image of content.matchAll(/<img\b[^>]*>/gi)) {
            const original = attr(image[0], 'data-original-src');
            const target = localTarget(file, original);
            check(Boolean(original && target && fs.existsSync(target)), relative + ': у case-media изображения отсутствует локальный оригинал data-original-src');
        }
    }
    for (const match of html.matchAll(/<meta\s+(?:property=["']og:image["']|name=["']twitter:image["'])\s+content=["']([^"']+)["']/gi)) {
        const target = localTarget(file, match[1]);
        if (target) check(fs.existsSync(target), `${relative}: отсутствует социальное изображение ${match[1]}`);
    }
}

// Runtime article links and thumbnails must also resolve before deployment.
const articleScript = fs.readFileSync(path.join(root, 'js/article.js'), 'utf8');
const catalog = JSON.parse(articleScript.match(/const articleCatalog = (\[[\s\S]*?\]);/)[1]);
for (const item of catalog) {
    check(fs.existsSync(path.join(root, 'img/blog', item.image.split(/[?#]/)[0])), `article catalog: missing ${item.image}`);
    const articleHtml = fs.readFileSync(path.join(root, 'blog', item.slug, 'index.html'), 'utf8');
    const articleScriptPosition = articleHtml.search(/\ssrc=["']\.\.\/\.\.\/js\/article\.js(?:[?#][^"']*)?["']/i);
    const commonScriptPosition = articleHtml.search(/\ssrc=["']\.\.\/\.\.\/js\/site\.js(?:[?#][^"']*)?["']/i);
    check(articleScriptPosition > 0 && commonScriptPosition > articleScriptPosition, `${item.slug}: article components must initialize before shared animations`);
}

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
check(new Set(sitemapUrls).size === sitemapUrls.length, 'sitemap.xml: повторяющиеся URL');
check(sitemapUrls.length === canonicalOwners.size, `sitemap.xml: ${sitemapUrls.length} URL, canonical: ${canonicalOwners.size}`);
for (const canonical of canonicalOwners.keys()) check(sitemapUrls.includes(canonical), `sitemap.xml: нет ${canonical}`);
check((sitemap.match(/<lastmod>/g) || []).length === sitemapUrls.length, 'sitemap.xml: lastmod указан не для всех URL');
// Check references from generated pages, social previews, styles and runtime catalogs.
// A dynamic URL can be constructed at runtime, so report candidates without deleting them.
const referencedImages = new Set(catalog.map(item => 'img/blog/' + item.image.split(/[?#]/)[0]));
for (const file of siteFiles.filter(name => /\.(?:html|css|js|json|xml|svg)$/i.test(name))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(/\bimg\/[\w./-]+\.(?:avif|gif|ico|jpe?g|png|svg|webp)\b/gi)) {
        referencedImages.add(match[0]);
    }
}
const mediaFiles = walk(path.join(root, 'img')).filter(name => /\.(?:avif|gif|ico|jpe?g|png|svg|webp)$/i.test(name));
const unused = mediaFiles.map(file => path.relative(root, file).split(path.sep).join('/')).filter(name => !referencedImages.has(name));
console.log('Image audit: ' + mediaFiles.length + ' files, ' + unused.length + ' without static references.');
for (const name of unused) console.log('Review image: ' + name);
console.log('Unique metadata: ' + titles.size + ' titles, ' + descriptions.size + ' descriptions.');
assert.deepEqual(errors, [], errors.join('\n'));
console.log(`PASS: ${htmlFiles.length} страниц, ${canonicalOwners.size} canonical URL, ссылки, изображения, метаданные, JSON-LD и sitemap.`);
