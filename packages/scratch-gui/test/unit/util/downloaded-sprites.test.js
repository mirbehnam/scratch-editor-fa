import {hasDownloadedSprites, loadDownloadedSprites, addDownloadedSprite} from '../../../src/lib/downloaded-sprites';

describe('downloaded sprites', () => {
    afterEach(() => { delete window.AndroidProjectSaver; delete global.fetch; });
    test('ordinary browser does not query the Android catalog', async () => {
        global.fetch = jest.fn();
        expect(hasDownloadedSprites()).toBe(false);
        expect(await loadDownloadedSprites()).toEqual([]);
        expect(fetch).not.toHaveBeenCalled();
    });
    test('passes a complete archive to VM and rejects unsuccessful responses', async () => {
        const bytes = new Uint8Array([80, 75]).buffer;
        global.fetch = jest.fn().mockResolvedValue({ok: true, arrayBuffer: async () => bytes});
        const vm = {addSprite: jest.fn().mockResolvedValue()};
        await addDownloadedSprite(vm, {name: 'Sprite', downloadedSpriteUrl: '/sprite'});
        expect(vm.addSprite).toHaveBeenCalledWith(bytes);
        fetch.mockResolvedValue({ok: false, status: 404});
        await expect(addDownloadedSprite(vm, {name: 'Missing', downloadedSpriteUrl: '/missing'})).rejects.toThrow('HTTP 404');
        expect(vm.addSprite).toHaveBeenCalledTimes(1);
    });
});
