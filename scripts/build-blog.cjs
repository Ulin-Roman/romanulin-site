// Article data is shared by the landing pages, blog index and article sidebar.
const fs = require('node:fs');
const path = require('node:path');
const { normalizeLineEndings, preserveLineEndings, assetVersion, buildTimestamp } = require('./build-common.cjs');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const outputs = new Map();
const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const decode = value => value.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const normalizeDescription = value => String(value)
    .replace(/([!?…])(?=[А-ЯЁа-яёA-Za-z])/g, '$1 ')
    .replace(/\.(?=[А-ЯЁA-Z])/g, '. ')
    .replace(/([а-яё])(?=\d+\))/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
const seoTitle = value => {
    const suffix = ' — Роман Улин';
    const title = String(value).trim();
    // Keep words and quotes intact. Editors can supply a shorter seoTitle in articles.json.
    return title.length + suffix.length <= 70 ? title + suffix : title;
};
const imageMime = value => value.toLowerCase().endsWith('.webp') ? 'image/webp' : value.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
const previewData = article => {
    const file = `img/blog/previews/${path.posix.basename(article.image)}.webp`;
    if (!fs.existsSync(path.join(root, file))) return null;
    const width = Math.min(1200, article.width);
    return { file, width, height: Math.round(article.height * width / article.width) };
};
const imageVersions = new Map();
const versionImage = file => {
    if (!imageVersions.has(file)) imageVersions.set(file, assetVersion(fs.readFileSync(path.join(root, file))));
    return file + '?v=' + imageVersions.get(file);
};
const cardData = article => {
    const file = 'img/blog/cards/' + path.posix.basename(article.image) + '.webp';
    if (!fs.existsSync(path.join(root, file))) return previewData(article);
    const width = Math.min(640, article.width);
    return { file: versionImage(file), width, height: Math.round(article.height * width / article.width) };
};
const upsertMeta = (html, attribute, name, content) => {
    const markup = `<meta ${attribute}="${name}" content="${escape(content)}">`;
    const pattern = new RegExp(`<meta\\s+${attribute}="${name.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}"\\s+content="[^"]*">`, 'i');
    return pattern.test(html) ? html.replace(pattern, markup) : html.replace('</head>', `${markup}\n</head>`);
};
const setTagAttribute = (tag, name, value) => {
    const markup = `${name}="${escape(value)}"`;
    const pattern = new RegExp(`\\s${name}="[^"]*"`, 'i');
    return pattern.test(tag) ? tag.replace(pattern, ` ${markup}`) : tag.replace(/>$/, ` ${markup}>`);
};
const attr = (html, name) => decode(html.match(new RegExp('\\b' + name + '="([^"]*)"'))?.[1] || '');
const requireMatch = (html, regex, label) => {
    const match = html.match(regex);
    if (!match) throw new Error(`Missing ${label}`);
    return match;
};
const home = read('index.html');
const websitePage = 'sozdanie-saitov/index.html';
const index = read('blog/index.html');
const site = read('js/article.js');
const catalogPattern = /const articleCatalog = (\[[\s\S]*?\]);/;
const oldCatalog = JSON.parse(requireMatch(site, catalogPattern, 'articleCatalog')[1]);
const dataFile = 'data/articles.json';
let articles;
if (fs.existsSync(path.join(root, dataFile))) {
    articles = JSON.parse(read(dataFile));
} else if (process.argv.includes('--import')) {
    // One-time migration preserves existing editorial excerpts and image attributes.
    articles = [...index.matchAll(/<article class="blog-card">[\s\S]*?<\/article>/g)].map(([card]) => {
        const slug = attr(card.match(/<a\b[^>]*>/)[0], 'href').replace(/\/$/, '');
        const image = card.match(/<img\b[^>]*>/)[0];
        const time = card.match(/<time\b[^>]*>[\s\S]*?<\/time>/)[0];
        const category = card.match(/<span class="blog-card-category[^"]*">([^<]*)<\/span>/);
        return { slug, title: decode(card.match(/<h2><a[^>]*>([\s\S]*?)<\/a><\/h2>/)[1]),
            published: attr(time, 'datetime'), date: time.replace(/<[^>]*>/g, ''),
            description: decode(card.match(/<p>([\s\S]*?)<\/p>/)[1]),
            image: attr(image, 'src').replace(/^\.\.\//, ''), width: +attr(image, 'width'), height: +attr(image, 'height'), alt: attr(image, 'alt'),
            category: category[0].match(/blog-card-category--([\w-]+)/)[1], categoryLabel: decode(category[1]),
            views: oldCatalog.find(a => a.slug === slug)?.views || '0' };
    });
} else throw new Error('Missing data/articles.json; restore the catalog before building.');

for (const article of articles) article.description = normalizeDescription(article.description);

// A new article page is enough: discover its metadata on the next build.
const catalogSlugs = new Set(articles.map(article => article.slug));
for (const entry of fs.readdirSync(path.join(root, 'blog'), { withFileTypes: true })) {
    if (!entry.isDirectory() || !fs.existsSync(path.join(root, 'blog', entry.name, 'index.html'))) continue;
    if (catalogSlugs.has(entry.name)) continue;
    const html = read(`blog/${entry.name}/index.html`);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const schema = schemas.find(s => s['@type'] === 'BlogPosting');
    if (!schema) throw new Error(`Missing BlogPosting metadata: ${entry.name}`);
    const imageTag = requireMatch(html, /<img\b[^>]*src="[^"]*"[^>]*>/, entry.name + ' image')[0];
    const imageUrl = typeof schema.image === 'string' ? schema.image : schema.image.url;
    const image = new URL(imageUrl, 'https://romanulin.ru').pathname.slice(1);
    const actualImage = [...html.matchAll(/<img\b[^>]*>/g)].map(m => m[0]).find(tag => attr(tag, 'src').endsWith(image)) || imageTag;
    const category = html.match(/<span class="blog-card-category blog-card-category--([\w-]+)">([^<]+)<\/span>/);
    const published = schema.datePublished.slice(0, 10);
    articles.push({ slug: entry.name, title: schema.headline, published,
        date: new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(published)).replace(/\s*г\.$/, ''),
        description: schema.description, image, width: +attr(actualImage, 'width'), height: +attr(actualImage, 'height'), alt: attr(actualImage, 'alt'),
        category: category?.[1] || 'practice', categoryLabel: decode(category?.[2] || 'Практика'), views: '0' });
}
const seen = new Set();
for (const a of articles) {
    if (seen.has(a.slug) || !/^[a-z0-9-]+$/.test(a.slug)) throw new Error(`Duplicate/invalid slug: ${a.slug}`);
    seen.add(a.slug);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a.published) || !Number.isFinite(Date.parse(a.published)) || new Date(a.published).toISOString().slice(0, 10) !== a.published) throw new Error(`Invalid date: ${a.slug}`);
    if (!fs.existsSync(path.join(root, 'blog', a.slug, 'index.html'))) throw new Error(`Missing page: ${a.slug}`);
    if (!fs.existsSync(path.join(root, a.image))) throw new Error(`Missing image: ${a.image}`);
}
articles.sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
outputs.set(dataFile, JSON.stringify(articles, null, 2) + '\n');
// Keep search-engine URLs in sync with additions and removals in the catalog.
const latest = articles[0].published;
// Dates of substantive page updates, not the daily view-counter refresh.
const homepageUpdated = '2026-12-20';
const websitePageUpdated = '2026-12-20';
// Keep links bound to canonical slugs when new posts change the catalog order.
const articleBySlug = new Map(articles.map(a => [a.slug, a]));
const modified = a => a.guide?.updated || a.published;
function addGuide(html, a) {
    const guide = a.guide;
    html = html.replace(/<!-- reading-guide:start -->[\s\S]*?<!-- reading-guide:end -->/g, '');
    if (!guide) return html;
    if (!guide.tip || !/^\d{4}-\d{2}-\d{2}$/.test(guide.updated) || guide.updated < a.published ||
        !Array.isArray(guide.related) || new Set(guide.related).size !== guide.related.length || guide.related.length < 2) {
        throw new Error('Invalid guide: ' + a.slug);
    }
    const links = guide.related.map(slug => {
        const target = articleBySlug.get(slug);
        if (!target || target === a) throw new Error('Invalid link in ' + a.slug + ': ' + slug);
        return '<li><a href="../' + slug + '/">' + escape(target.seoTitle || target.title) + '</a></li>';
    });
    if (guide.caseStudy) links.push('<li><a href="../../sozdanie-saitov/avtokai/">Как устроена оценка машины по фото на сайте «АвтоКая»</a></li>');
    if (guide.webDesign) links.push('<li><a href="../../sozdanie-saitov/">Создание сайтов под рекламу и примеры работ</a></li>');
    const section = '<!-- reading-guide:start --><section class="reading-guide"><h2>На практике</h2><p>' +
        escape(guide.tip) + '</p><strong>Ещё по теме</strong><ul>' + links.join('') + '</ul></section><!-- reading-guide:end -->';
    const open = requireMatch(html, /<div class="article-body">/, a.slug + ' body');
    const start = open.index + open[0].length;
    let depth = 1;
    for (const tag of html.slice(start).matchAll(/<\/?div\b[^>]*>/gi)) {
        depth += tag[0][1] === '/' ? -1 : 1;
        if (depth === 0) {
            const end = start + tag.index;
            return html.slice(0, end) + section + html.slice(end);
        }
    }
    throw new Error('Unclosed article body: ' + a.slug);
}
const staticSitemapUrls = [
    { url: 'https://romanulin.ru/', lastmod: latest > homepageUpdated ? latest : homepageUpdated },
    { url: 'https://romanulin.ru/blog/', lastmod: latest > '2026-12-20' ? latest : '2026-12-20' },
    { url: 'https://romanulin.ru/privacy/', lastmod: '2026-09-07' },
    { url: 'https://romanulin.ru/reklama', lastmod: '2026-11-15' },
    { url: 'https://romanulin.ru/sozdanie-saitov/', lastmod: latest > websitePageUpdated ? latest : websitePageUpdated },
    { url: 'https://romanulin.ru/sozdanie-saitov/avtokai/', lastmod: '2026-12-20' }
];
const sitemapEntry = ({ url, lastmod, image }) => `  <url><loc>${escape(url)}</loc><lastmod>${lastmod}</lastmod>${image ? `<image:image><image:loc>${escape(image)}</image:loc></image:image>` : ''}</url>`;
const sitemapEntries = [
    ...staticSitemapUrls.map(sitemapEntry),
    ...articles.map(a => sitemapEntry({
        url: `https://romanulin.ru/blog/${a.slug}/`,
        lastmod: modified(a),
        image: `https://romanulin.ru/${previewData(a)?.file || a.image}`
    }))
];
outputs.set('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + sitemapEntries.join('\n') + '\n</urlset>\n');
const arrow = '<span class="blog-link-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14m-4-3 4 3-4 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
// The tallest contained illustrations use only part of the 2:1 frame.
// Never apply the reduced width to cover crops. New images default to the full tile.
const narrowCovers = new Set([
  "img/blog/korrektirovki-po-ploshchadkam-yandex-direct.jpg",
  "img/blog/keys-ukladka-plitki-yandex-direct-9359f966.png",
  "img/blog/yandex-pay.png",
  "img/blog/rasshirenie-dlya-direktologa.jpg",
  "img/blog/klonirovanie-tmk-yandex-direct.png",
  "img/blog/yandex-direct-osnovnye-funktsii-vosstanovleny.jpg",
  "img/blog/yandex-ubral-stranitsy-kataloga-iz-epk.jpg",
  "img/blog/sayt-za-2-chasa-s-gpt.png",
  "img/blog/yandex-ads-highlighter.jpg",
  "img/blog/adaptatsiya-byudzheta-yandex-direct.jpg",
  "img/blog/telegram-245.png",
  "img/blog/telegram-239.jpg",
  "img/blog/telegram-2025-233.jpg",
  "img/blog/telegram-2025-229.png",
  "img/blog/telegram-2025-213.png",
  "img/blog/telegram-2025-212.jpg",
  "img/blog/telegram-2025-207.png",
  "img/blog/telegram-2025-203.png",
  "img/blog/telegram-2025-202.jpg",
  "img/blog/telegram-2025-198.png",
  "img/blog/telegram-2025-197.jpg",
  "img/blog/telegram-2025-196.png",
  "img/blog/telegram-2025-178.jpg",
  "img/blog/telegram-2025-173.png",
  "img/blog/telegram-2025-172.png",
  "img/blog/telegram-2025-151.jpg",
  "img/blog/telegram-2025-137.png",
  "img/blog/telegram-2025-129.jpg",
  "img/blog/telegram-2025-120.jpg",
  "img/blog/telegram-2025-113.jpg",
  "img/blog/telegram-2025-99.jpg",
  "img/telegram-channel-avatar.jpg",
  "img/blog/telegram-2025-69.jpg"
]);
function archiveSources(a, image, prefix) {
    const choices = [];
    for (const [dir, width] of [['thumbnails', 240], ['medium', 384]]) {
        if (width >= image.width) continue;
        const file = 'img/blog/' + dir + '/' + path.posix.basename(a.image) + '.webp';
        if (fs.existsSync(path.join(root, file))) choices.push(prefix + versionImage(file) + ' ' + width + 'w');
    }
    if (!choices.length) return '';
    choices.push(prefix + image.file + ' ' + image.width + 'w');
    const wide = narrowCovers.has(a.image) ? Math.ceil(172 * a.width / a.height) : 372;
    const sizes = '(min-width: 1164px) ' + wide + 'px, (min-width: 782px) calc(50vw - 56px), (min-width: 681px) calc(100vw - 80px), calc(100vw - 50px)';
    return ' srcset="' + escape(choices.join(', ')) + '" sizes="' + sizes + '"';
}
function card(a, isPreview, rootPrefix) {
    const href = `${isPreview ? `${rootPrefix}blog/` : ''}${a.slug}/`;
    const heading = isPreview ? 'h3' : 'h2';
    const image = cardData(a) || { file: a.image, width: a.width, height: a.height };
    return `<article class="blog-card"><a class="blog-card-image blog-card-image--document" href="${href}"><img src="${rootPrefix}${escape(image.file)}" width="${image.width}" height="${image.height}" alt="${escape(a.alt)}"${isPreview ? '' : archiveSources(a, image, rootPrefix)} loading="lazy" decoding="async"></a><div class="blog-card-copy"><div class="blog-card-meta"><span class="blog-card-category blog-card-category--${a.category}">${escape(a.categoryLabel)}</span><time datetime="${a.published}">${escape(a.date)}</time></div><${heading}><a href="${href}">${escape(a.title)}</a></${heading}><p>${escape(a.description)}</p><a class="blog-card-link" href="${href}">Читать статью ${arrow}</a></div></article>`;
}
function replaceCards(html, className, items, isPreview, rootPrefix) {
    const pattern = new RegExp('(<div class="' + className + '">)\\s*(?:<article class="blog-card">[\\s\\S]*?<\\/article>\\s*)+');
    requireMatch(html, pattern, className);
    return html.replace(pattern, (_, open) => open + '\n' + items.map((a, position) => {
        const markup = card(a, isPreview, rootPrefix);
        if (isPreview || position >= 3) return markup;
        return markup.replace('loading="lazy"', position === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="eager"');
    }).join('\n') + '\n');
}
// The scheduled Moscow build exposes the correct LCP URL to the HTML preload scanner.
// site.js still follows calendar changes in pages that are already open.
const calendar = path.join(root, 'js/season.js');
const holiday = fs.existsSync(calendar) ? require(calendar).getSeasonState(buildTimestamp()).active : null;
function renderLanding(html, prefix) {
    html = replaceCards(html, 'blog-track', articles.slice(0, 3), true, prefix);
    if (holiday === null) return html;
    html = html.replace(/<img class="hero-seasonal-portrait[^"]*"[^>]*>/, tag => {
        const source = attr(tag, holiday ? 'data-holiday-src' : 'data-regular-src');
        if (!source) throw new Error('Missing seasonal portrait');
        tag = setTagAttribute(tag, 'class', 'hero-seasonal-portrait' + (holiday ? ' hero-holiday-portrait' : ''));
        tag = setTagAttribute(tag, 'width', holiday ? 832 : 1024);
        tag = setTagAttribute(tag, 'height', holiday ? 1248 : 1536);
        return setTagAttribute(tag, 'src', source).replace(/ loading="lazy"/, '');
    });
    // Preload only the selected variant, before the blocking season script.
    const portrait = html.match(/<img class="hero-seasonal-portrait[^"]*"[^>]*>/)?.[0];
    if (portrait) {
        const preload = '<link rel="preload" as="image" fetchpriority="high" href="' + escape(attr(portrait, 'src')) + '" id="hero-preload">';
        const existing = /<link [^>]*id="hero-preload"[^>]*>/;
        html = existing.test(html) ? html.replace(existing, preload)
            : html.replace(/<link rel="preload" href="[^"]+\.woff2"/, preload + '\n    $&');
    }
    // Replace the former client-only image selection on existing landing pages.
    html = html.replace(/\s*<script>\s*\/\/ Skip the speculative download[^<]*<\/script>/, '');
    // Predict only the first-visit layout. Consent and analytics stay in privacy.js.
    if (!html.includes('id="notice-layout"')) {
        const layout = '<script id="notice-layout">(function(){let pending=true;try{pending=!localStorage.getItem("romanulin.analytics.v1")}catch{}if(pending)document.documentElement.classList.add("notice-pending")})()</script>';
        html = html.replace('</head>', layout + '\n</head>');
    }
    // Place mobile benefits before the first paint, without waiting for the footer script.
    if (!html.includes('id="hero-mobile-layout"')) {
        const layout = [
            '<script id="hero-mobile-layout">',
            '            if (matchMedia("(max-width: 680px)").matches) {',
            '                const benefits = document.currentScript.previousElementSibling;',
            '                const button = benefits.parentElement.querySelector(".hero-copy .hero-consult-button");',
            '                if (button && benefits.classList.contains("hero-benefits")) button.before(benefits);',
            '            }',
            '            </script>'
        ].join('\n');
        html = html.replace(/(<div class="hero-benefits"[\s\S]*?\n            <\/div>)(?=\s*<\/div>\s*<\/section>)/,
            (_, block) => block + '\n            ' + layout);
    }
    return html;
}
outputs.set('index.html', renderLanding(home, ''));
outputs.set(websitePage, renderLanding(read(websitePage), '../'));
let newIndex = replaceCards(index, 'blog-index-grid', articles, false, '../');
// Direct paths to frequently asked questions for readers arriving at the archive.
const starters = [
  [
    "strategiya-na-poiske-v-2026",
    "Стратегия"
  ],
  [
    "reklamnyy-byudzhet-yandex-direct-2026",
    "Бюджет"
  ],
  [
    "analiz-poiska-i-rsya",
    "Поиск и РСЯ"
  ],
  [
    "kogda-nuzhen-kolltreking",
    "Коллтрекинг"
  ],
  [
    "samyy-vazhnyy-blok-sayta-pervyy",
    "Первый экран"
  ],
  [
    "kak-reklamirovat-internet-magazin-v-yandeks-direkt",
    "Интернет-магазин"
  ]
];
const shortcuts = '<nav class="blog-start" aria-label="С чего начать">' + starters
    .filter(([slug]) => articleBySlug.has(slug))
    .map(([slug, label]) => '<a href="' + slug + '/">' + escape(label) + '</a>').join('') + '</nav>';
newIndex = newIndex.replace(/<nav class="blog-start"[^>]*>[\s\S]*?<\/nav>\s*/, '')
    .replace('<div class="blog-index-grid">', () => shortcuts + '\n            <div class="blog-index-grid">');
// Keep critical blog-index geometry with the HTML, including during asset deployment.
const blogIndexTabletStyles = `<style id="blog-index-tablet-layout">
@media (width > 680px) and (max-width: 900px) {
    .blog-index-grid .blog-card { display: flex; flex-direction: column; height: auto; border-radius: 24px; }
    .blog-index-grid .blog-card-image { flex: none; aspect-ratio: var(--preview-ratio, 2 / 1); }
    .blog-index-grid .blog-card-copy { flex: 1; justify-content: flex-start; padding: 22px 24px 24px; }
    .blog-index-grid .blog-card h2 { margin: 13px 0 11px; font-size: clamp(1.55rem, 1.7vw, 1.95rem); line-height: 1.08; }
    .blog-index-grid .blog-card-link { margin-top: auto; padding-top: 17px; }
}
</style>`;
const blogIndexTabletPattern = /<style id="blog-index-tablet-layout">[\s\S]*?<\/style>/;
newIndex = blogIndexTabletPattern.test(newIndex)
    ? newIndex.replace(blogIndexTabletPattern, blogIndexTabletStyles)
    : newIndex.replace('</head>', blogIndexTabletStyles + '\n</head>');

newIndex = newIndex.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (all, json) => {
    const schema = JSON.parse(json);
    if (schema['@type'] !== 'CollectionPage') return all;
    schema['@id'] = 'https://romanulin.ru/blog/#blog';
    schema.isPartOf = { '@id': 'https://romanulin.ru/#website' };
    schema.mainEntity = { '@type': 'ItemList', itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://romanulin.ru/blog/${a.slug}/`, name: a.title })) };
    return '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>';
});
outputs.set('blog/index.html', newIndex);
// Connect the same named author and blog across machine-readable article metadata.
for (const a of articles) {
    const file = `blog/${a.slug}/index.html`;
    const canonical = `https://romanulin.ru/blog/${a.slug}/`;
    let html = read(file);
    html = html.replace(/<html\b[^>]*>/i, tag => {
        const prefix = attr(tag, 'prefix') || 'og: https://ogp.me/ns#';
        const namespaces = prefix.replace(/(?:^|\s)article:\s+\S+/g, '').trim();
        return setTagAttribute(tag, 'prefix', [namespaces, 'article: https://ogp.me/ns/article#'].filter(Boolean).join(' '));
    });
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escape(seoTitle(a.seoTitle || a.title))}</title>`);
    html = upsertMeta(html, 'name', 'description', a.description);
    html = upsertMeta(html, 'property', 'og:title', a.title);
    html = upsertMeta(html, 'property', 'og:description', a.description);
    const socialImage = previewData(a);
    const socialImagePath = socialImage?.file || a.image;
    const socialWidth = socialImage?.width || a.width;
    const socialHeight = socialImage?.height || a.height;
    html = upsertMeta(html, 'property', 'og:image', `https://romanulin.ru/${socialImagePath}`);
    html = upsertMeta(html, 'property', 'og:image:width', socialWidth);
    html = upsertMeta(html, 'property', 'og:image:height', socialHeight);
    html = upsertMeta(html, 'property', 'og:image:type', imageMime(socialImagePath));
    html = upsertMeta(html, 'property', 'og:image:alt', a.alt);
    html = upsertMeta(html, 'property', 'article:published_time', a.published);
    html = upsertMeta(html, 'property', 'article:modified_time', modified(a));
    html = upsertMeta(html, 'property', 'article:author', 'https://romanulin.ru/#person');
    html = upsertMeta(html, 'name', 'twitter:title', a.title);
    html = upsertMeta(html, 'name', 'twitter:description', a.description);
    html = upsertMeta(html, 'name', 'twitter:image', `https://romanulin.ru/${socialImagePath}`);
    html = upsertMeta(html, 'name', 'twitter:image:alt', a.alt);
    html = html.replace(/(<div class="article-hero-copy"><h1>)[\s\S]*?(<\/h1>)/, `$1${escape(a.title)}$2`);
    html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (all, json) => {
        const schema = JSON.parse(json);
        if (schema['@type'] !== 'BlogPosting') return all;
        schema['@id'] = `${canonical}#article`;
        schema.headline = a.title;
        schema.dateModified = modified(a);
        schema.description = a.description;
        schema.mainEntityOfPage = canonical;
        schema.image = { '@type': 'ImageObject', url: `https://romanulin.ru/${socialImagePath}`, width: socialWidth, height: socialHeight };
        if (schema.author && !Array.isArray(schema.author) && schema.author['@type'] === 'Person') {
            schema.author['@id'] = 'https://romanulin.ru/#person';
        }
        schema.publisher = { '@type': 'Person', '@id': 'https://romanulin.ru/#person', name: 'Роман Улин', url: 'https://romanulin.ru/' };
        schema.isPartOf = { '@type': 'CollectionPage', '@id': 'https://romanulin.ru/blog/#blog', url: 'https://romanulin.ru/blog/', name: 'Блог Романа Улина' };
        return '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>';
    });
    const breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://romanulin.ru/' },
            { '@type': 'ListItem', position: 2, name: 'Блог', item: 'https://romanulin.ru/blog/' },
            { '@type': 'ListItem', position: 3, name: a.title, item: canonical }
        ]
    };
    const breadcrumbMarkup = `<script type="application/ld+json" id="article-breadcrumbs">${JSON.stringify(breadcrumb).replace(/</g, '\\u003c')}</script>`;
    const breadcrumbPattern = /<script type="application\/ld\+json" id="article-breadcrumbs">[\s\S]*?<\/script>/;
    html = breadcrumbPattern.test(html) ? html.replace(breadcrumbPattern, breadcrumbMarkup) : html.replace('</head>', `${breadcrumbMarkup}\n</head>`);
    html = html.replace(/(<figure class="article-hero-image[^"]*">)(<img\b[^>]*>)/, (all, figure, image) => {
        let optimized = setTagAttribute(setTagAttribute(setTagAttribute(image, 'alt', a.alt), 'loading', 'eager'), 'fetchpriority', 'high');
        optimized = setTagAttribute(optimized, 'data-full-src', `../../${a.image}`);
        // Reuse existing card images on small screens. Keep the original in the lightbox.
        const cover = previewData(a) || { file: a.image, width: a.width, height: a.height };
        const small = cardData(a);
        optimized = optimized.replace(/\s(?:srcset|sizes)="[^"]*"/gi, '');
        optimized = setTagAttribute(optimized, 'src', '../../' + cover.file);
        optimized = setTagAttribute(optimized, 'width', cover.width);
        optimized = setTagAttribute(optimized, 'height', cover.height);
        if (small && small.width < cover.width && small.file !== cover.file) {
            optimized = setTagAttribute(optimized, 'srcset',
                '../../' + small.file + ' ' + small.width + 'w, ../../' + cover.file + ' ' + cover.width + 'w');
            optimized = setTagAttribute(optimized, 'sizes',
                '(max-width: 680px) calc(100vw - 68px), (max-width: 900px) calc(100vw - 96px), 758px');
        }
        return figure + optimized;
    });
    outputs.set(file, addGuide(html, a));
}
const related = articles.map(a => {
    const thumbnail = `img/blog/thumbnails/${path.posix.basename(a.image)}.webp`;
    const image = fs.existsSync(path.join(root, thumbnail)) ? versionImage(thumbnail) : (cardData(a)?.file || a.image);
    return { slug: a.slug, title: escape(a.title), date: escape(a.date), image: path.posix.relative('img/blog', image), views: a.views };
});
outputs.set('js/article.js', site.replace(catalogPattern, () => 'const articleCatalog = ' + JSON.stringify(related).replace(/</g, '\\u003c') + ';'));
// A Windows checkout may use CRLF while generated JSON and XML use LF.
const stale = [...outputs].filter(([file, value]) => !fs.existsSync(path.join(root, file)) || normalizeLineEndings(read(file)) !== normalizeLineEndings(value));
if (process.argv.includes('--check')) {
    if (stale.length) throw new Error('Run npm run build; outdated: ' + stale.map(([f]) => f).join(', '));
} else {
    for (const [file, value] of stale) {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        const filename = path.join(root, file);
        const existing = fs.existsSync(filename) ? read(file) : '';
        fs.writeFileSync(filename, preserveLineEndings(existing, value));
    }
}
console.log(`${articles.length} articles; first: ${articles[0].published} — ${articles[0].title}; ${stale.length} updated files`);
