const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {createDownloadedSprites} = require('./downloaded-sprites.cjs');
test('media kinds are isolated and reads reject traversal and wrong formats', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'downloaded-media-'));
    const api = createDownloadedSprites(path.join(root, 'sprites'));
    await api.prepare();
    await fs.writeFile(path.join(root, 'downloaded_backdrops', 'scene.svg'), '<svg/>');
    await fs.writeFile(path.join(root, 'downloaded_sounds', 'sound.wav'), 'RIFF');
    assert.deepEqual(await api.request({op: 'list', kind: 'backdrops'}), ['scene.svg']);
    assert.deepEqual(await api.request({op: 'list', kind: 'sounds'}), ['sound.wav']);
    assert.deepEqual(await api.request({op: 'list'}), []);
    assert.equal(Buffer.from(await api.request({op: 'read', kind: 'sounds', name: 'sound.wav'})).toString(), 'RIFF');
    await assert.rejects(api.request({op: 'read', kind: 'sounds', name: '../scene.svg'}));
    await assert.rejects(api.request({op: 'read', kind: 'sounds', name: 'scene.svg'}));
    await assert.rejects(api.request({op: 'list', kind: 'invalid'}));
});

test('legacy folders migrate without overwriting existing downloads', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'downloaded-migration-'));
    await fs.mkdir(path.join(root, 'پس زمینه های دانلودی'));
    await fs.writeFile(path.join(root, 'پس زمینه های دانلودی', 'تخت جمشید.png'), 'image');
    const api = createDownloadedSprites(path.join(root, 'downloaded_sprites'));
    await api.prepare();
    assert.deepEqual(await api.request({op: 'list', kind: 'backdrops'}), ['persepolis.png']);
    assert.equal(Buffer.from(await api.request({op: 'read', kind: 'backdrops', name: 'persepolis.png'})).toString(), 'image');
    await fs.writeFile(path.join(root, 'downloaded_backdrops', 'names.json'), JSON.stringify({'persepolis.png': {en: 'Persepolis'}}));
    assert.equal((await api.request({op: 'names', kind: 'backdrops'}))['persepolis.png'].en, 'Persepolis');
});
