'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {tmpdir} = require('node:os');
const {createTree} = require('./generator/tree.cjs');
const {generate} = require('./generator/release.cjs');

const root = fs.mkdtempSync(path.join(tmpdir(), 'romanulin-release-'));
const file = name => path.join(root, name);
const put = (name, value) => fs.writeFileSync(file(name), value);
const read = name => fs.readFileSync(file(name), 'utf8');
const names = () => fs.readdirSync(root).sort();

try {
    put('a.html', 'one\r\ntwo\r\n');
    put('b.html', 'other');
    const tree = createTree(root);
    for (const bad of ['../page.html', '/page.html', 'dir\\page', '.git/config', 'a:page', 'dir/../x']) {
        assert.throws(() => tree.stage(bad, 'no'), /Invalid project path/);
    }
    assert.throws(() => tree.stage('a.html', 123), /Expected text/);
    tree.stage('a.html', 'one\ntwo\n');
    assert.deepEqual(tree.changes(), []);
    tree.stage('a.html', 'three\nfour\n');
    tree.stage('new.html', 'created');
    tree.stage('b.html', 'changed');
    assert.equal(tree.read('a.html'), 'three\r\nfour\r\n');
    assert.equal(read('a.html'), 'one\r\ntwo\r\n');

    // Simulate an interrupted publish with both an overwritten and a new page.
    const move = fs.renameSync;
    try {
        fs.renameSync = (src, dst) => {
            if (src.endsWith('.next') && dst === file('b.html')) throw Error('Interrupted');
            return move(src, dst);
        };
        assert.throws(() => tree.commit(), /Interrupted/);
    } finally {
        fs.renameSync = move;
    }
    assert.equal(read('a.html'), 'one\r\ntwo\r\n');
    assert.equal(read('b.html'), 'other');
    assert.deepEqual(names(), ['a.html', 'b.html']);
    put('b.html', 'author edit');
    assert.throws(() => tree.commit(), /Concurrent edit/);
    assert.equal(read('b.html'), 'author edit');
    assert.deepEqual(names(), ['a.html', 'b.html']);
    put('b.html', 'other');
    tree.commit();
    assert.equal(read('a.html'), 'three\r\nfour\r\n');
    assert.deepEqual(tree.changes(), []);
    assert.deepEqual(names(), ['a.html', 'b.html', 'new.html']);

    fs.mkdirSync(file('css'));
    fs.mkdirSync(file('js'));
    put('css/winter.css', 'body {}');
    put('js/season.js', 'void 0');
    const markup = '<link href="css/winter.css">';
    put('a.html', markup);
    assert.throws(() => generate(root, {blog: false}), /Missing shared stylesheet/);
    assert.equal(read('a.html'), markup);
    put('b.html', markup);
    put('new.html', markup);
    assert.throws(() => generate(root, {check: true, blog: false}), /Stale common asset/);
    assert.equal(read('b.html'), markup);
    assert.equal(generate(root, {blog: false}).files.length, 3);
    assert.deepEqual(generate(root, {check: true, blog: false}).files, []);
    if (process.platform !== 'win32') {
        fs.symlinkSync(file('js'), file('linked'));
        assert.throws(() => tree.stage('linked/file.js', 'invalid'), /Unexpected directory/);
    }
    console.log('Release validation, staging, rollback and consistency checks passed.');
} finally {
    fs.rmSync(root, {recursive: true, force: true});
}
