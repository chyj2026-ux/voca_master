const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  loadWords: () => ipcRenderer.invoke('load-words'),
  saveWords: (words) => ipcRenderer.invoke('save-words', words),
  loadMistakes: () => ipcRenderer.invoke('load-mistakes'),
  saveMistakes: (mistakes) => ipcRenderer.invoke('save-mistakes', mistakes)
});
