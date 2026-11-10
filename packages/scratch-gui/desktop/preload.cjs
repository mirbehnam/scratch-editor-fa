const {contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('desktopPackager', Object.freeze({
    request: message => ipcRenderer.invoke('packager-export', message)
}));

contextBridge.exposeInMainWorld('desktopDownloadedSprites', Object.freeze({
    names: kind => ipcRenderer.invoke('downloaded-sprites', {op: 'names', kind}),
    list: kind => ipcRenderer.invoke('downloaded-sprites', {op: 'list', kind}),
    read: (name, kind) => ipcRenderer.invoke('downloaded-sprites', {op: 'read', name, kind})
}));
