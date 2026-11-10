const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vmModule = require('node:vm');
const babel = require('@babel/core');
const path = require('node:path');
const compile = (file, environment) => {
    const exports = {};
    const code = babel.transformSync(fs.readFileSync(path.join(__dirname, '../src/lib', file), 'utf8'),
        {babelrc: false, configFile: false, plugins: ['@babel/plugin-transform-modules-commonjs']}).code;
    vmModule.runInNewContext(code, {exports, require, ...environment});
    return exports;
};
test('downloaded names follow the locale with an English fallback', () => {
    const {localizeDownloadedItem: name} = compile('downloaded-item-name.js');
    const item = {fileName: 'persepolis.png'};
    assert.equal(name(item, 'fa').name, 'تخت جمشید');
    assert.equal(name(item, 'en').name, 'Persepolis');
    assert.equal(name(item, 'ar').name, 'تخت جمشيد');
    assert.equal(name({fileName: 'local.wav', displayNames: {en: 'Music', fa: 'موسیقی'}}, 'ar').name, 'Music');
    assert.equal(name({fileName: 'ocean-wave.wav'}, 'fa').name, 'ocean wave');
});
test('localized sprite import preserves all archive entries and source bytes', async () => {
    const JSZip = require('jszip');
    const source = new JSZip(); source.file('sprite.json', JSON.stringify({name: 'Iran Cat', costumes: []}));
    source.file('sound.wav', new Uint8Array([1, 2, 3]));
    const bytes = await source.generateAsync({type: 'uint8array'});
    const {addDownloadedSprite} = compile('downloaded-sprites.js', {
        fetch: async () => ({ok: true, arrayBuffer: async () => bytes})
    });
    let imported;
    await addDownloadedSprite({addSprite: async data => { imported = data; }},
        {fileName: 'iran-cat.sprite3', name: 'گربه ایران', downloadedSpriteUrl: '/sprite'});
    const zip = await JSZip.loadAsync(imported);
    assert.equal(JSON.parse(await zip.file('sprite.json').async('string')).name, 'گربه ایران');
    assert.deepEqual([...await zip.file('sound.wav').async('uint8array')], [1, 2, 3]);
    assert.equal(JSON.parse(await (await JSZip.loadAsync(bytes)).file('sprite.json').async('string')).name, 'Iran Cat');
});

test('downloaded entries lead the All list without mutating input', () => {
    const {downloadedFirst} = compile('downloaded-item-name.js');
    const items = [{name: 'built-in'}, {name: 'local', downloadedSpriteUrl: '/local'}, {name: 'other'}];
    assert.deepEqual(Array.from(downloadedFirst(items), item => item.name), ['local', 'built-in', 'other']);
    assert.equal(items[0].name, 'built-in');
});
