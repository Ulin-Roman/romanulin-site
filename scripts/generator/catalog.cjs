'use strict';

const {origin, attr, decode, expect, ld} = require('./markup.cjs');
const dataFile = 'data/articles.json';
const scriptFile = 'js/article.js';
const payload = /const articleCatalog = (\[[\s\S]*?\]);/;
const calendar = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

function validateDate(value, slug) {
    if (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(Date.parse(value)) ||
        new Date(value).toISOString().slice(0, 10) !== value) {
        throw Error('Invalid date: ' + slug);
    }
}

function normalizeDescription(text) {
    return String(text).replace(/([!?…])(?=[А-ЯЁа-яёA-Za-z])/g, '$1 ')
        .replace(/\.(?=[А-ЯЁA-Z])/g, '. ').replace(/([а-яё])(?=\d+\))/g, '$1 ')
        .replace(/\s+/g, ' ').trim();
}

function dimensions(tag) {
    return {width: Number(attr(tag, 'width')), height: Number(attr(tag, 'height')), alt: attr(tag, 'alt')};
}

// Optional recovery for an editor who explicitly requests the archive import.
function fromArchive(tree) {
    const script = tree.read(scriptFile);
    const entries = JSON.parse(expect(script, payload, 'articleCatalog')[1]);
    const counts = new Map(entries.map(row => [row.slug, row.views]));
    const cards = tree.read('blog/index.html').matchAll(/<article class="blog-card">[\s\S]*?<\/article>/g);
    return Array.from(cards, ([card]) => {
        const tag = name => expect(card, new RegExp('<' + name + '\\b[^>]*>'), name)[0];
        const slug = attr(tag('a'), 'href').replace(/\/$/, '');
        const image = tag('img');
        const text = pattern => decode(expect(card, pattern, slug)[1]);
        const label = expect(card, /<span class="blog-card-category blog-card-category--([\w-]+)">([^<]*)<\/span>/, slug);
        const page = tree.read('blog/' + slug + '/index.html');
        const hero = page.match(/<figure class="article-hero-image[^"]*">(<img\b[^>]*>)/)?.[1];
        const full = hero && attr(hero, 'data-full-src');
        return {
            slug, title: text(/<h2><a[^>]*>([\s\S]*?)<\/a><\/h2>/),
            published: attr(tag('time'), 'datetime'), date: text(/<time\b[^>]*>([^<]*)<\/time>/),
            description: text(/<p>([\s\S]*?)<\/p>/),
            image: (full || attr(image, 'src')).replace(/^(?:\.\.\/)+/, '').split('?')[0],
            ...dimensions(hero || image), category: label[1], categoryLabel: decode(label[2]),
            views: counts.get(slug) || '0',
        };
    });
}

function discover(slug, html) {
    const schemas = Array.from(html.matchAll(ld), ([, json]) => JSON.parse(json));
    const post = schemas.find(item => item['@type'] === 'BlogPosting');
    if (!post) throw Error('Missing BlogPosting metadata: ' + slug);
    const source = typeof post.image === 'string' ? post.image : post.image?.url;
    const url = new URL(source, origin);
    if (url.origin !== new URL(origin).origin) throw Error('Image is not local to ' + slug);
    const image = url.pathname.slice(1);
    const candidates = Array.from(html.matchAll(/<img\b[^>]*>/g), m => m[0]);
    const cover = candidates.find(tag => attr(tag, 'src').split('?')[0].endsWith(image)) || candidates[0];
    if (!cover) throw Error('Missing ' + slug + ' image');
    const label = /<span class="blog-card-category blog-card-category--([\w-]+)">([^<]+)<\/span>/.exec(html);
    const published = post.datePublished.slice(0, 10);
    validateDate(published, slug);
    return {
        slug, title: post.headline, published,
        date: calendar.format(new Date(published)).replace(/\s*г\.$/, ''),
        description: post.description, image, ...dimensions(cover),
        category: label?.[1] || 'practice', categoryLabel: decode(label?.[2] || 'Практика'), views: '0',
    };
}

function loadCatalog(tree, recover) {
    const entries = tree.has(dataFile) ? JSON.parse(tree.read(dataFile)) : recover ? fromArchive(tree) : null;
    if (!Array.isArray(entries)) throw Error('Missing data/articles.json; restore the catalog before building.');
    const known = new Map();
    function add(post) {
        const {slug} = post;
        if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug) || known.has(slug)) {
            throw Error('Duplicate/invalid slug: ' + slug);
        }
        validateDate(post.published, slug);
        if (!tree.has('blog/' + slug + '/index.html')) throw Error('Missing page: ' + slug);
        if (!/^img\/(?:[\w.-]+\/)*[\w.-]+$/u.test(post.image) || !tree.has(post.image)) {
            throw Error('Missing image: ' + post.image);
        }
        if (![post.width, post.height].every(n => Number.isSafeInteger(n) && n > 0) ||
            !/^[\w-]+$/.test(post.category) || typeof post.title !== 'string' || !post.title.trim() ||
            typeof post.description !== 'string') throw Error('Invalid article: ' + slug);
        known.set(slug, {...post, description: normalizeDescription(post.description)});
    }
    for (const post of entries) add(post);
    for (const file of tree.list('blog')) {
        if (!file.isDirectory() || known.has(file.name)) continue;
        const name = 'blog/' + file.name + '/index.html';
        if (tree.has(name)) add(discover(file.name, tree.read(name)));
    }
    if (!known.size) throw Error('Empty article catalog');
    for (const {slug, published, guide} of known.values()) {
        if (!guide) continue;
        validateDate(guide.updated, slug);
        const links = guide.related;
        if (!guide.tip || guide.updated < published || !Array.isArray(links) ||
            new Set(links).size !== links.length || links.length < 2) throw Error('Invalid guide: ' + slug);
        for (const target of links) if (target === slug || !known.has(target)) {
            throw Error('Invalid link in ' + slug + ': ' + target);
        }
    }
    const list = [...known.values()].sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
    tree.stage(dataFile, JSON.stringify(list, null, 2) + '\n');
    return {list, known};
}

module.exports = {loadCatalog, payload, scriptFile};
