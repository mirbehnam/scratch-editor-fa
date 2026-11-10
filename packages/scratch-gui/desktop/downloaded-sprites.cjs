const fs = require('node:fs/promises');
const path = require('node:path');

const createDownloadedSprites = directory => {
    const folders = {sprites: directory, backdrops: path.join(path.dirname(directory), 'downloaded_backdrops'),
        sounds: path.join(path.dirname(directory), 'downloaded_sounds')};
    const extensions = {sprites: /\.sprite3$/i, backdrops: /\.(svg|png|jpg|jpeg)$/i, sounds: /\.(wav|mp3)$/i};
    let prepared;
    const prepare = () => {
        if (!prepared) prepared = (async () => {
            const legacy = {sprites: 'اسپرایت های دانلودی', backdrops: 'پس زمینه های دانلودی', sounds: 'صداهای دانلودی'};
            for (const [kind, folder] of Object.entries(folders)) {
                await fs.mkdir(folder, {recursive: true});
                const previous = path.join(path.dirname(directory), legacy[kind]);
                let entries;
                try { entries = await fs.readdir(previous, {withFileTypes: true}); } catch (error) {
                    if (error.code === 'ENOENT') continue;
                    throw error;
                }
                for (const entry of entries.filter(item => item.isFile())) {
                    const source = path.join(previous, entry.name);
                    const name = entry.name === 'تخت جمشید.png' ? 'persepolis.png' : entry.name;
                    try {
                        await fs.copyFile(source, path.join(folder, name), require('node:fs').constants.COPYFILE_EXCL);
                        await fs.unlink(source);
                    } catch (error) {
                        if (error.code !== 'EEXIST') throw error;
                        console.warn('Downloaded media migration kept conflicting file:', source);
                    }
                }
                try { await fs.rmdir(previous); } catch (error) {
                    if (!['ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error;
                }
            }
        })();
        return prepared;
    };
    return {
        prepare,
        async request (message) {
            await prepare();
            const kind = message.kind || 'sprites';
            if (!Object.hasOwn(folders, kind)) throw new Error('Invalid downloaded media kind');
            const folder = folders[kind];
            const extension = extensions[kind];
            if (message.op === 'names') {
                const metadata = path.join(folder, 'names.json');
                try {
                    const stat = await fs.lstat(metadata);
                    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 1048576) {
                        throw new Error('Invalid downloaded names manifest');
                    }
                    const names = JSON.parse(await fs.readFile(metadata, 'utf8'));
                    if (!names || typeof names !== 'object' || Array.isArray(names)) {
                        throw new Error('Downloaded names manifest must be an object');
                    }
                    return names;
                } catch (error) {
                    if (error.code === 'ENOENT') return {};
                    throw error;
                }
            }
            if (message.op === 'list') {
                return (await fs.readdir(folder, {withFileTypes: true}))
                    .filter(entry => entry.isFile() && extension.test(entry.name))
                    .map(entry => entry.name)
                    .sort();
            }
            if (message.op !== 'read' || typeof message.name !== 'string' ||
                path.basename(message.name) !== message.name || !extension.test(message.name)) {
                throw new Error('Invalid downloaded sprite request');
            }
            const file = path.join(folder, message.name);
            const stat = await fs.lstat(file);
            if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 134217728) {
                throw new Error('Invalid downloaded sprite file');
            }
            return new Uint8Array(await fs.readFile(file));
        }
    };
};
module.exports = {createDownloadedSprites};
