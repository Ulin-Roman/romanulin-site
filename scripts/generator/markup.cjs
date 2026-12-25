'use strict';

const origin = 'https://romanulin.ru/';
const slugUrl = article => origin + 'blog/' + article.slug + '/';
const canonicalDate = article => article.guide?.updated || article.published;
const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const stringify = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const decode = value => value.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

function expect(text, pattern, label) {
    const match = pattern.exec(text);
    if (!match) throw Error('Missing ' + label);
    return match;
}

function attr(tag, name) {
    const pattern = new RegExp('\\s' + name + '="([^"]*)"', 'i');
    return decode(pattern.exec(tag)?.[1] || '');
}

function attributes(tag, pairs) {
    for (const [name, value] of Object.entries(pairs)) {
        const pair = ' ' + name + '="' + escape(value) + '"';
        const pattern = new RegExp('\\s' + name + '="[^"]*"', 'i');
        tag = pattern.test(tag) ? tag.replace(pattern, () => pair) : tag.replace(/>$/, () => pair + '>');
    }
    return tag;
}

function head(html, pattern, markup) {
    return pattern.test(html)
        ? html.replace(pattern, () => markup)
        : html.replace('</head>', () => markup + '\n</head>');
}

function schema(html, type, enrich) {
    return html.replace(ld, (original, body) => {
        const data = JSON.parse(body);
        if (data['@type'] !== type) return original;
        enrich(data);
        return '<script type="application/ld+json">' + stringify(data) + '</script>';
    });
}

module.exports = {origin, slugUrl, canonicalDate, ld, stringify, escape, decode, expect, attr, attributes, head, schema};
