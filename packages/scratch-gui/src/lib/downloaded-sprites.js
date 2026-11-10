import {defineMessages} from 'react-intl';
import JSZip from 'jszip';

export const hasDownloadedSprites = () => typeof window !== 'undefined' &&
    (Boolean(window.desktopDownloadedSprites) ||
    (window.location.origin === 'https://appassets.androidplatform.net' && Boolean(window.AndroidProjectSaver)));

export const downloadedTag = {tag: 'downloaded',
    intlLabel: defineMessages({downloaded: {
        id: 'gui.spriteLibrary.downloaded',
        defaultMessage: 'Downloaded',
        description: 'Sprites stored in the local downloaded library'
    }}).downloaded};

export const loadDownloadedSprites = async () => {
    if (!hasDownloadedSprites()) return [];
    if (window.desktopDownloadedSprites) {
        const items = [];
        const names = await window.desktopDownloadedSprites.names('sprites');
        for (const id of await window.desktopDownloadedSprites.list()) {
            try {
                const zip = await JSZip.loadAsync(await window.desktopDownloadedSprites.read(id));
                const sprite = JSON.parse(await zip.file('sprite.json').async('string'));
                if (sprite.isStage) throw new Error('Stage is not a sprite');
                const costume = sprite.costumes[0];
                const file = costume.md5ext || `${costume.assetId}.${costume.dataFormat}`;
                const mime = file.endsWith('.svg') ? 'image/svg+xml' :
                    file.endsWith('.png') ? 'image/png' : 'image/jpeg';
                items.push({name: sprite.name || id.replace(/\.sprite3$/i, ''),
                    desktopSpriteId: id,
                    fileName: id,
                    displayNames: names[id],
                    downloadedSpriteUrl: `desktop-sprite:${encodeURIComponent(id)}`,
                    tags: ['downloaded'],
                    rawURL: `data:${mime};base64,${await zip.file(file).async('base64')}`});
            } catch (error) {
                console.warn('Cannot index downloaded sprite:', id, error); // eslint-disable-line no-console
            }
        }
        return items;
    }
    const response = await fetch('https://appassets.androidplatform.net/downloaded-sprites/catalog.json', {cache: 'no-store'});
    if (!response.ok) throw new Error(`Downloaded sprite catalog: HTTP ${response.status}`);
    return response.json();
};

export const addDownloadedSprite = async (vm, item) => {
    let bytes;
    if (item.desktopSpriteId) {
        bytes = await window.desktopDownloadedSprites.read(item.desktopSpriteId);
    } else {
        const response = await fetch(item.downloadedSpriteUrl, {cache: 'no-store'});
        if (!response.ok) throw new Error(`Downloaded sprite ${item.name}: HTTP ${response.status}`);
        bytes = await response.arrayBuffer();
    }
    if (item.fileName) {
        const zip = await JSZip.loadAsync(bytes);
        const sprite = JSON.parse(await zip.file('sprite.json').async('string'));
        sprite.name = item.name;
        zip.file('sprite.json', JSON.stringify(sprite));
        bytes = await zip.generateAsync({type: 'uint8array'});
    }
    await vm.addSprite(bytes);
};
