'use strict';

const {posix: path} = require('node:path');
const {normalizeLineEndings, assetVersion, withVersion} = require('../build-common.cjs');

function assets(tree) {
    // Read through the pending release, so a change to the article counters
    // and its cache identifier are committed together.
    const versions = new Map();
    for (const dir of ['css', 'js']) {
        for (const item of tree.list(dir)) {
            if (!item.isFile() || !/\.(css|js)$/i.test(item.name)) continue;
            const key = dir + '/' + item.name;
            versions.set(key, assetVersion(normalizeLineEndings(tree.read(key))));
        }
    }
    function stamp(file, url) {
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) return url;
        let name;
        try {
            name = decodeURIComponent(url.split(/[?#]/, 1)[0]);
        } catch {
            return url;
        }
        if (!name || name.includes('\\')) return url;
        const key = name.startsWith('/') ? path.normalize(name).slice(1) : path.join(path.dirname(file), name);
        const id = versions.get(key);
        return id ? withVersion(url, id) : url;
    }

    let total = 0;
    for (const file of tree.pages()) {
        total++;
        let text = tree.read(file);
        if (!/<script\b[^>]*\bsrc=["'][^"']*\bseason\.js(?:[?#][^"']*)?["']/i.test(text)) {
            const css = /<link\b[^>]*\bhref=["'][^"']*\bwinter\.css(?:[?#][^"']*)?["'][^>]*>/i;
            if (!css.test(text)) throw Error('Missing shared stylesheet: ' + file);
            const ref = path.relative(path.dirname(file), 'js/season.js');
            text = text.replace(css, tag => '<script src="' + ref + '"></script>\n    ' + tag);
        }
        const updated = text.replace(/<(?:link|script)\b[^>]*>/gi, tag =>
            tag.replace(/(\s(?:href|src)\s*=\s*)(["'])([^"']*)\2/gi,
                (_, key, q, url) => key + q + stamp(file, url) + q));
        tree.stage(file, updated);
    }
    return total;
}

module.exports = {assets};
