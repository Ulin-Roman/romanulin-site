'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {normalizeLineEndings, preserveLineEndings} = require('../build-common.cjs');

// Collect the entire release in memory. An invalid article or stylesheet must
// never leave yesterday's article.js referenced by today's pages.
function createTree(directory) {
    const root = fs.realpathSync(directory);
    const original = new Map();
    const planned = new Map();

    function resolve(name, type = 'file') {
        if (typeof name !== 'string' || name.includes('\\') || name.includes(':') ||
            name.split('/').some(part => !part || part.startsWith('.') || part === 'node_modules')) {
            throw Error('Invalid project path: ' + name);
        }
        const file = path.join(root, name);
        if (!file.startsWith(root + path.sep)) throw Error('Path outside project: ' + name);
        const parent = path.posix.dirname(name);
        if (parent !== '.') resolve(parent, 'directory');
        const info = fs.lstatSync(file, {throwIfNoEntry: false});
        if (!info && type === 'directory') {
            throw Object.assign(Error('Missing directory: ' + name), {code: 'ENOENT'});
        }
        if (info?.isSymbolicLink() || (type === 'file' ? info && !info.isFile() : !info?.isDirectory())) {
            throw Error('Unexpected ' + type + ': ' + name);
        }
        return file;
    }

    function has(name) {
        try {
            return planned.has(name) || fs.existsSync(resolve(name));
        } catch (error) {
            // Optional responsive image subdirectories may be absent.
            if (error.code === 'ENOENT') return false;
            throw error;
        }
    }

    function read(name) {
        if (planned.has(name)) return planned.get(name);
        if (!original.has(name)) original.set(name, fs.readFileSync(resolve(name), 'utf8'));
        return original.get(name);
    }

    function stage(name, value) {
        if (typeof value !== 'string') throw TypeError('Expected text for ' + name);
        if (!original.has(name)) original.set(name, has(name) ? read(name) : null);
        const source = original.get(name);
        if (source !== null && normalizeLineEndings(source) === normalizeLineEndings(value)) {
            planned.delete(name);
        } else {
            planned.set(name, preserveLineEndings(source ?? '', value));
        }
    }

    function list(dir = '') {
        const base = dir ? resolve(dir, 'directory') : root;
        return fs.readdirSync(base, {withFileTypes: true})
            .filter(entry => !entry.name.startsWith('.') && entry.name !== 'node_modules')
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    function* pages(dir = '') {
        for (const entry of list(dir)) {
            const name = dir ? dir + '/' + entry.name : entry.name;
            if (entry.isDirectory()) yield* pages(name);
            else if (entry.isFile() && /\.html$/i.test(name)) yield name;
        }
    }

    function commit() {
        const operations = [];
        const token = randomUUID();
        try {
            for (const [name, text] of planned) {
                const file = resolve(name);
                const stat = fs.lstatSync(file, {throwIfNoEntry: false});
                const current = stat ? fs.readFileSync(file, 'utf8') : null;
                if (current !== original.get(name)) throw Error('Concurrent edit: ' + name);
                const next = file + '.' + token + '.next';
                const backup = file + '.' + token + '.previous';
                const op = {name, file, next, backup, replaced: false, saved: false};
                const handle = fs.openSync(next, 'wx', stat ? stat.mode & 0o777 : 0o644);
                operations.push(op);
                try {
                    fs.writeFileSync(handle, text, 'utf8');
                    fs.fsyncSync(handle);
                } finally {
                    fs.closeSync(handle);
                }
                if (stat) {
                    fs.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL);
                    op.saved = true;
                }
            }
            for (const op of operations) {
                const destination = resolve(op.name);
                const latest = fs.existsSync(destination) ? fs.readFileSync(destination, 'utf8') : null;
                if (latest !== original.get(op.name)) throw Error('Concurrent edit: ' + op.name);
                fs.renameSync(op.next, destination);
                op.replaced = true;
            }
        } catch (error) {
            const failed = [];
            for (const op of [...operations].reverse()) {
                if (!op.replaced) continue;
                try {
                    if (op.saved) fs.renameSync(op.backup, op.file);
                    else fs.unlinkSync(op.file);
                    op.saved = false;
                } catch (rollback) {
                    op.retain = true;
                    failed.push(rollback);
                }
            }
            if (failed.length) throw new AggregateError([error, ...failed], 'Restore required for release ' + token);
            throw error;
        } finally {
            for (const op of operations) {
                if (!op.replaced && fs.existsSync(op.next)) fs.unlinkSync(op.next);
                if (op.saved && !op.retain) fs.unlinkSync(op.backup);
            }
        }
        for (const [name, value] of planned) original.set(name, value);
        planned.clear();
    }

    return {resolve, has, read, stage, list, pages, commit, changes: () => [...planned.keys()]};
}

module.exports = {createTree};
