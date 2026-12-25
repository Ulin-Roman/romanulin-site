'use strict';

const {origin, slugUrl, canonicalDate, escape, attr, attributes, head, schema, stringify, expect} = require('./markup.cjs');

const routes = [
    ['', '2026-12-20', true], ['blog/', '2026-12-20', true], ['privacy/', '2026-09-07'],
    ['reklama', '2026-11-15'], ['sozdanie-saitov/', '2026-12-20', true],
    ['sozdanie-saitov/avtokai/', '2026-12-20'],
];
const author = {'@type': 'Person', '@id': origin + '#person', name: 'Роман Улин', url: origin};
const collection = {'@type': 'CollectionPage', '@id': origin + 'blog/#blog', url: origin + 'blog/', name: 'Блог Романа Улина'};

function writeSitemap(tree, list, images) {
    const latest = list[0].published;
    const entries = routes.map(([slug, date, recent]) => ({
        url: origin + slug, date: recent && latest > date ? latest : date,
    }));
    for (const post of list) {
        entries.push({url: slugUrl(post), date: canonicalDate(post), image: origin + images.resolve(post).cover.file});
    }
    const lines = entries.map(({url, date, image}) => {
        const picture = image ? '<image:image><image:loc>' + escape(image) + '</image:loc></image:image>' : '';
        return '  <url><loc>' + escape(url) + '</loc><lastmod>' + date + '</lastmod>' + picture + '</url>';
    });
    tree.stage('sitemap.xml', [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
        ...lines, '</urlset>', '',
    ].join('\n'));
}

function articleHead(html, post, cover) {
    const suffix = ' — Роман Улин';
    const title = (post.seoTitle || post.title).trim();
    const seo = title.length + suffix.length <= 70 ? title + suffix : title;
    const image = origin + cover.file;
    const type = /\.webp$/i.test(image) ? 'image/webp' : /\.png$/i.test(image) ? 'image/png' : 'image/jpeg';
    html = html.replace(/<html\b[^>]*>/i, tag => {
        const value = attr(tag, 'prefix') || 'og: https://ogp.me/ns#';
        const namespaces = value.replace(/(?:^|\s)article:\s+\S+/g, '').trim();
        return attributes(tag, {prefix: [namespaces, 'article: https://ogp.me/ns/article#'].filter(Boolean).join(' ')});
    }).replace(/<title>[\s\S]*?<\/title>/i, () => '<title>' + escape(seo) + '</title>');
    const tags = {
        description: post.description,
        'og:title': post.title, 'og:description': post.description, 'og:image': image,
        'og:image:width': cover.width, 'og:image:height': cover.height, 'og:image:type': type,
        'og:image:alt': post.alt, 'article:published_time': post.published,
        'article:modified_time': canonicalDate(post), 'article:author': author['@id'],
        'twitter:title': post.title, 'twitter:description': post.description,
        'twitter:image': image, 'twitter:image:alt': post.alt,
    };
    for (const [name, content] of Object.entries(tags)) {
        const key = name.startsWith('og:') || name.startsWith('article:') ? 'property' : 'name';
        const pattern = new RegExp('<meta\\s+' + key + '="' + name + '"\\s+content="[^"]*">', 'i');
        html = head(html, pattern, '<meta ' + key + '="' + name + '" content="' + escape(content) + '">');
    }
    return html;
}

function articleSchema(html, post, cover) {
    const url = slugUrl(post);
    const updated = schema(html, 'BlogPosting', data => {
        Object.assign(data, {
            '@id': url + '#article', headline: post.title, dateModified: canonicalDate(post),
            description: post.description, mainEntityOfPage: url,
            image: {'@type': 'ImageObject', url: origin + cover.file, width: cover.width, height: cover.height},
        });
        if (data.author?.['@type'] === 'Person') data.author['@id'] = author['@id'];
        data.publisher = author;
        data.isPartOf = collection;
    });
    const pages = [['Главная', origin], ['Блог', collection.url], [post.title, url]];
    const breadcrumb = {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: pages.map(([name, item], index) => ({'@type': 'ListItem', position: index + 1, name, item})),
    };
    return head(updated, /<script type="application\/ld\+json" id="article-breadcrumbs">[\s\S]*?<\/script>/,
        '<script type="application/ld+json" id="article-breadcrumbs">' + stringify(breadcrumb) + '</script>');
}

function guideSection(html, post, known) {
    html = html.replace(/<!-- reading-guide:start -->[\s\S]*?<!-- reading-guide:end -->/g, '');
    const guide = post.guide;
    if (!guide) return html;
    const links = guide.related.map(slug => {
        const item = known.get(slug);
        return '<li><a href="../' + slug + '/">' + escape(item.seoTitle || item.title) + '</a></li>';
    });
    if (guide.caseStudy) links.push('<li><a href="../../sozdanie-saitov/avtokai/">Как устроена оценка машины по фото на сайте «АвтоКая»</a></li>');
    if (guide.webDesign) links.push('<li><a href="../../sozdanie-saitov/">Создание сайтов под рекламу и примеры работ</a></li>');
    const block = '<!-- reading-guide:start --><section class="reading-guide"><h2>На практике</h2><p>' +
        escape(guide.tip) + '</p><strong>Ещё по теме</strong><ul>' + links.join('') + '</ul></section><!-- reading-guide:end -->';
    const start = expect(html, /<div class="article-body">/, post.slug + ' body');
    const div = /<\/?div\b[^>]*>/gi;
    div.lastIndex = start.index + start[0].length;
    let depth = 1;
    let part;
    while ((part = div.exec(html))) {
        depth += part[0][1] === '/' ? -1 : 1;
        if (!depth) return html.slice(0, part.index) + block + html.slice(part.index);
    }
    throw Error('Unclosed article body: ' + post.slug);
}

function articles(tree, {list, known}, images) {
    for (const post of list) {
        const file = 'blog/' + post.slug + '/index.html';
        const {cover} = images.resolve(post);
        const html = articleHead(tree.read(file), post, cover);
        const updated = articleSchema(html, post, cover)
            .replace(/(<div class="article-hero-copy"><h1>)[\s\S]*?(<\/h1>)/,
                (_, open, close) => open + escape(post.title) + close)
            .replace(/(<figure class="article-hero-image[^"]*">)(<img\b[^>]*>)/,
                (_, figure, tag) => figure + images.hero(post, tag));
        tree.stage(file, guideSection(updated, post, known));
    }
    writeSitemap(tree, list, images);
}

module.exports = {articles};
