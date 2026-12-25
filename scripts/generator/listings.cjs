'use strict';

const {posix: path} = require('node:path');
const {buildTimestamp} = require('../build-common.cjs');
const {origin, slugUrl, attr, attributes, head, schema, expect, escape, stringify} = require('./markup.cjs');
const {starters, blogIndexTabletStyles, cardMarkup, notice, mobile} = require('./templates.cjs');
const {scriptFile, payload} = require('./catalog.cjs');

function cards(html, list, images, prefix, preview) {
    const target = preview ? 'blog-track' : 'blog-index-grid';
    const pattern = new RegExp('(<div class="' + target + '">)\\s*(?:<article class="blog-card">[\\s\\S]*?<\\/article>\\s*)+');
    expect(html, pattern, target);
    const blocks = list.map((item, index) => {
        const path = (preview ? prefix + 'blog/' : '') + item.slug + '/';
        const sources = preview ? '' : images.archiveSources(item, prefix);
        const tile = cardMarkup(item, preview ? 'h3' : 'h2', path, images.resolve(item).card, prefix, sources);
        if (preview || index >= 3) return tile;
        const priority = index ? '' : ' fetchpriority="high"';
        return tile.replace('loading="lazy"', 'loading="eager"' + priority);
    });
    return html.replace(pattern, (_, start) => start + '\n' + blocks.join('\n') + '\n');
}

function seasonal(html, holiday) {
    let source;
    const portrait = /<img class="hero-seasonal-portrait[^"]*"[^>]*>/;
    html = html.replace(portrait, tag => {
        source = attr(tag, holiday ? 'data-holiday-src' : 'data-regular-src');
        if (!source) throw Error('Missing seasonal portrait');
        return attributes(tag, {
            class: 'hero-seasonal-portrait' + (holiday ? ' hero-holiday-portrait' : ''),
            width: holiday ? 832 : 1024, height: holiday ? 1248 : 1536, src: source,
        }).replace(/ loading="lazy"/, '');
    });
    if (source) {
        const markup = '<link rel="preload" as="image" fetchpriority="high" href="' + escape(source) + '" id="hero-preload">';
        const link = /<link [^>]*id="hero-preload"[^>]*>/;
        html = link.test(html) ? html.replace(link, () => markup)
            : html.replace(/<link rel="preload" href="[^"]+\.woff2"/, font => markup + '\n    ' + font);
    }
    html = html.replace(/\s*<script>\s*\/\/ Skip the speculative download[^<]*<\/script>/, '');
    if (!html.includes('id="notice-layout"')) {
        html = html.replace('</head>', () => notice + '\n</head>');
    }
    if (!html.includes('id="hero-mobile-layout"')) {
        html = html.replace(/(<div class="hero-benefits"[\s\S]*?\n            <\/div>)(?=\s*<\/div>\s*<\/section>)/,
            section => section + '\n            ' + mobile);
    }
    return html;
}

function archive(html, {known, list}, images) {
    const grid = '<div class="blog-index-grid">';
    const links = starters.filter(([slug]) => known.has(slug))
        .map(([slug, label]) => '<a href="' + slug + '/">' + escape(label) + '</a>');
    const navigation = '<nav class="blog-start" aria-label="С чего начать">' + links.join('') + '</nav>';
    html = cards(html, list, images, '../', false)
        .replace(/<nav class="blog-start"[^>]*>[\s\S]*?<\/nav>\s*/, '')
        .replace(grid, () => navigation + '\n            ' + grid);
    html = head(html, /<style id="blog-index-tablet-layout">[\s\S]*?<\/style>/, blogIndexTabletStyles);
    return schema(html, 'CollectionPage', data => {
        data['@id'] = origin + 'blog/#blog';
        data.isPartOf = {'@id': origin + '#website'};
        const itemListElement = list.map((post, index) => ({
            '@type': 'ListItem', position: index + 1, url: slugUrl(post), name: post.title,
        }));
        data.mainEntity = {'@type': 'ItemList', itemListElement};
    });
}

function listings(tree, catalog, images) {
    const active = tree.has('js/season.js')
        ? require(tree.resolve('js/season.js')).getSeasonState(buildTimestamp()).active
        : null;
    const front = catalog.list.slice(0, 3);
    for (const [file, prefix] of [['index.html', ''], ['sozdanie-saitov/index.html', '../']]) {
        const block = cards(tree.read(file), front, images, prefix, true);
        tree.stage(file, active === null ? block : seasonal(block, active));
    }
    const index = 'blog/index.html';
    tree.stage(index, archive(tree.read(index), catalog, images));
    const data = catalog.list.map(item => {
        const {tiny, card} = images.resolve(item);
        return {
            slug: item.slug, title: escape(item.title), date: escape(item.date),
            image: path.relative('img/blog', (tiny || card).file), views: item.views,
        };
    });
    const source = tree.read(scriptFile);
    expect(source, payload, 'articleCatalog');
    tree.stage(scriptFile, source.replace(payload, () => 'const articleCatalog = ' + stringify(data) + ';'));
}

module.exports = {listings};
