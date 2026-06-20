const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const wordsFilePath = path.join(__dirname, 'data', 'words.json');
const mistakesFilePath = path.join(__dirname, 'data', 'mistakes.json');

function ensureDirectoryExistence(filePath) {
  const dirname = path.dirname(filePath);
  if (fs.existsSync(dirname)) {
    return true;
  }
  ensureDirectoryExistence(dirname);
  fs.mkdirSync(dirname);
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 950,
    height: 750,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: "외국어 단어 암기 퀴즈",
    autoHideMenuBar: true
  });

  mainWindow.loadFile('index.html');
  
  // Open DevTools only in development (if needed, commented out for production look)
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  // Ensure data files exist
  ensureDirectoryExistence(wordsFilePath);
  ensureDirectoryExistence(mistakesFilePath);

  if (!fs.existsSync(wordsFilePath)) {
    fs.writeFileSync(wordsFilePath, JSON.stringify({}, null, 2), 'utf-8');
  }
  if (!fs.existsSync(mistakesFilePath)) {
    fs.writeFileSync(mistakesFilePath, JSON.stringify({}, null, 2), 'utf-8');
  }

  // Register IPC Handlers
  ipcMain.handle('load-words', async () => {
    try {
      if (fs.existsSync(wordsFilePath)) {
        const data = fs.readFileSync(wordsFilePath, 'utf-8');
        return JSON.parse(data);
      }
      return {};
    } catch (err) {
      console.error('Error reading words.json', err);
      return {};
    }
  });

  ipcMain.handle('save-words', async (event, words) => {
    try {
      ensureDirectoryExistence(wordsFilePath);
      fs.writeFileSync(wordsFilePath, JSON.stringify(words, null, 2), 'utf-8');
      return { success: true };
    } catch (err) {
      console.error('Error writing words.json', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('load-mistakes', async () => {
    try {
      if (fs.existsSync(mistakesFilePath)) {
        const data = fs.readFileSync(mistakesFilePath, 'utf-8');
        return JSON.parse(data);
      }
      return {};
    } catch (err) {
      console.error('Error reading mistakes.json', err);
      return {};
    }
  });

  ipcMain.handle('save-mistakes', async (event, mistakes) => {
    try {
      ensureDirectoryExistence(mistakesFilePath);
      fs.writeFileSync(mistakesFilePath, JSON.stringify(mistakes, null, 2), 'utf-8');
      return { success: true };
    } catch (err) {
      console.error('Error writing mistakes.json', err);
      return { success: false, error: err.message };
    }
  });

  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
