'use strict';
const { createHash } = require('node:crypto');

const normalizeLineEndings = text => text.replace(/\r\n/g, '\n');
// Template fragments use LF. Keep a Windows checkout consistent on actual writes.
function preserveLineEndings(original, updated) {
    return original.includes('\r\n') && !/(^|[^\r])\n/.test(original)
        ? normalizeLineEndings(updated).replace(/\n/g, '\r\n')
        : updated;
}
// Callers normalize source text. Binary image buffers are hashed verbatim.
const assetVersion = content => createHash('sha256').update(content).digest('hex').slice(0, 12);

function withVersion(value, version) {
    const hash = value.indexOf('#');
    const url = hash === -1 ? value : value.slice(0, hash);
    const fragment = hash === -1 ? '' : value.slice(hash);
    const start = url.indexOf('?');
    if (start === -1) return url + '?v=' + version + fragment;
    const query = url.slice(start + 1);
    // Keep unrelated parameters, their order, escaping and the original fragment.
    const parameter = /(^|&(?:amp;)?)v(?:=[^&]*)?(?=&|$)/g;
    const next = parameter.test(query)
        ? query.replace(parameter, (_, delimiter) => delimiter + 'v=' + version)
        : query + (query ? '&amp;' : '') + 'v=' + version;
    return url.slice(0, start + 1) + next + fragment;
}

function buildTimestamp(epoch = process.env.SOURCE_DATE_EPOCH) {
    if (epoch === undefined) return Date.now();
    if (!/^\d+$/.test(epoch) || Number(epoch) > 253402300799) throw new RangeError('Invalid SOURCE_DATE_EPOCH');
    return Number(epoch) * 1000;
}

module.exports = { normalizeLineEndings, preserveLineEndings, assetVersion, withVersion, buildTimestamp };
