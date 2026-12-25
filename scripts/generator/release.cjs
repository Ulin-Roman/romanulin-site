'use strict';

const {createTree} = require('./tree.cjs');

function generate(directory, {blog = true, versions = true, check = false, recover = false} = {}) {
    const tree = createTree(directory);
    let posts = 0;
    let pages = 0;
    if (blog) {
        const {loadCatalog} = require('./catalog.cjs');
        const {imageLibrary} = require('./images.cjs');
        const {listings} = require('./listings.cjs');
        const {articles} = require('./search.cjs');
        const catalog = loadCatalog(tree, recover);
        const images = imageLibrary(tree);
        listings(tree, catalog, images);
        articles(tree, catalog, images);
        posts = catalog.list.length;
    }
    if (versions) pages = require('./assets.cjs').assets(tree);
    const files = tree.changes();
    if (check && files.length) {
        const message = blog ? 'Generated files outdated: ' : 'Stale common asset versions: ';
        throw Error(message + files.join(', '));
    }
    if (!check) tree.commit();
    return {posts, pages, files};
}

function main(options = {}) {
    const check = process.argv.includes('--check');
    const recover = process.argv.includes('--import');
    const directory = require('node:path').resolve(__dirname, '../..');
    const result = generate(directory, {...options, check, recover});
    console.log(check ? 'Validated release' : 'Built release', {
        articles: result.posts, pages: result.pages, changed: result.files.length,
    });
}

module.exports = {generate, main};
