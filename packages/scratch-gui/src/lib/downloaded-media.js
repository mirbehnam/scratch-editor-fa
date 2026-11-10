import {costumeUpload, soundUpload} from './file-uploader';
import {hasDownloadedSprites} from './downloaded-sprites';

const mimeTypes = {svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    wav: 'audio/wav',
    mp3: 'audio/mpeg'};
export const loadDownloadedMedia = async kind => {
    if (!hasDownloadedSprites()) return [];
    if (!window.desktopDownloadedSprites) {
        const response = await fetch(`https://appassets.androidplatform.net/downloaded-${kind}/catalog.json`,
            {cache: 'no-store'});
        if (!response.ok) throw new Error(`Downloaded ${kind}: HTTP ${response.status}`);
        return response.json();
    }
    const items = [];
    const names = await window.desktopDownloadedSprites.names(kind);
    for (const name of await window.desktopDownloadedSprites.list(kind)) {
        const mime = mimeTypes[name.split('.').pop()
            .toLowerCase()];
        const bytes = await window.desktopDownloadedSprites.read(name, kind);
        const url = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(new Blob([bytes], {type: mime}));
        });
        items.push({name: name.replace(/\.[^.]+$/, ''),
            downloadedMedia: true,
            fileName: name,
            displayNames: names[name],
            downloadedSpriteUrl: url,
            rawURL: url,
            mime,
            tags: ['downloaded']});
    }
    return items;
};
export const readDownloadedMedia = async item => {
    const response = await fetch(item.downloadedSpriteUrl);
    if (!response.ok) throw new Error(`Downloaded media ${item.name}: HTTP ${response.status}`);
    return response.arrayBuffer();
};
export const addDownloadedMedia = async (vm, item, kind) => {
    const bytes = await readDownloadedMedia(item);
    return new Promise((resolve, reject) => {
        if (kind === 'backdrops') {
            costumeUpload(bytes, item.mime, vm.runtime.storage, costumes => {
                Promise.all(costumes.map(costume => vm.addBackdrop(costume.md5, {...costume, name: item.name})))
                    .then(resolve, reject);
            }, reject);
        } else {
            soundUpload(bytes, item.mime, vm.runtime.storage, sound => {
                vm.addSound({...sound, name: item.name}).then(resolve, reject);
            }, reject);
        }
    });
};
