const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vmModule = require('node:vm');
const babel = require('@babel/core');
test('downloaded media uses the engine uploader contract and waits for VM import', async () => {
    const editor = {runtime: {storage: {}}, addBackdrop: async (id, costume) => {
        assert.equal(id, 'hash.svg'); assert.equal(costume.name, 'Local scene');
    }, addSound: async sound => { assert.equal(sound.name, 'Local sound'); }};
    let backdropCalls = 0; let soundCalls = 0;
    const uploader = {costumeUpload: (bytes, mime, argument, done) => {
        assert.equal(argument, editor.runtime.storage); backdropCalls++;
        done([{md5: 'hash.svg'}]);
    }, soundUpload: (bytes, mime, storage, done) => {
        assert.equal(storage, editor.runtime.storage); soundCalls++; done({md5: 'hash.wav'});
    }};
    const exports = {};
    const source = babel.transformSync(fs.readFileSync(require.resolve('../src/lib/downloaded-media.js'), 'utf8'),
        {babelrc: false, configFile: false, plugins: ['@babel/plugin-transform-modules-commonjs']}).code;
    vmModule.runInNewContext(source, {exports, require: name => name.includes('file-uploader') ? uploader : {},
        fetch: async () => ({ok: true, arrayBuffer: async () => new ArrayBuffer(2)})});
    await exports.addDownloadedMedia(editor, {name: 'Local scene', mime: 'image/svg+xml'}, 'backdrops');
    await exports.addDownloadedMedia(editor, {name: 'Local sound', mime: 'audio/wav'}, 'sounds');
    assert.equal(backdropCalls, 1); assert.equal(soundCalls, 1);
});
