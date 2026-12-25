'use strict';

const fs = require('node:fs');
const {posix: path} = require('node:path');
const {assetVersion} = require('../build-common.cjs');
const {attributes, escape} = require('./markup.cjs');
const {narrowCovers} = require('./templates.cjs');

function imageLibrary(tree) {
    const versions = new Map();
    const images = new Map();
    function url(file) {
        if (!versions.has(file)) {
            const id = assetVersion(fs.readFileSync(tree.resolve(file)));
            versions.set(file, file + '?v=' + id);
        }
        return versions.get(file);
    }
    function resolve(post) {
        const {image, width, height} = post;
        const key = [image, width, height].join(':');
        if (images.has(key)) return images.get(key);
        const base = path.basename(image) + '.webp';
        function find(group, maxWidth) {
            const file = 'img/blog/' + group + '/' + base;
            if (!tree.has(file)) return null;
            const size = Math.min(maxWidth, width);
            return {
                file: group === 'previews' ? file : url(file),
                width: size, height: Math.round(height * size / width),
            };
        }
        const full = {file: image, width, height};
        const cover = find('previews', 1200) || full;
        const card = find('cards', 640) || cover;
        const tiny = find('thumbnails', 240);
        const medium = find('medium', 384);
        const result = {full, cover, card, tiny, medium};
        images.set(key, result);
        return result;
    }

    function archiveSources(post, prefix) {
        const {tiny, medium, card} = resolve(post);
        const candidates = [[tiny, 240], [medium, 384]]
            .filter(([candidate, width]) => candidate && width < card.width);
        if (!candidates.length) return '';
        candidates.push([card, card.width]);
        const set = candidates.map(([item, width]) => prefix + item.file + ' ' + width + 'w').join(', ');
        const wide = narrowCovers.has(post.image) ? Math.ceil(172 * post.width / post.height) : 372;
        const sizes = '(min-width: 1164px) ' + wide + 'px, (min-width: 782px) calc(50vw - 56px), (min-width: 681px) calc(100vw - 80px), calc(100vw - 50px)';
        return ' srcset="' + escape(set) + '" sizes="' + sizes + '"';
    }

    function hero(post, tag) {
        const {full, cover, card} = resolve(post);
        const attrs = {
            alt: post.alt, loading: 'eager', fetchpriority: 'high', 'data-full-src': '../../' + full.file,
            src: '../../' + cover.file, width: cover.width, height: cover.height,
        };
        if (card.width < cover.width && card.file !== cover.file) {
            attrs.srcset = [card, cover].map(item => '../../' + item.file + ' ' + item.width + 'w').join(', ');
            attrs.sizes = '(max-width: 680px) calc(100vw - 68px), (max-width: 900px) calc(100vw - 96px), 758px';
        }
        return attributes(tag.replace(/\s(?:srcset|sizes)="[^"]*"/gi, ''), attrs);
    }
    return {resolve, hero, archiveSources};
}

module.exports = {imageLibrary};
