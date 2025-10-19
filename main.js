// main.js - This is the main process for your Electron application.
// It creates the browser window and handles all secure backend operations, including Firebase communication.

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { machineIdSync } = require('node-machine-id');
const fetch = require('electron-fetch').default; // For making HTTP requests to your cloud function

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false,
    transparent: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile('index.html');
  // mainWindow.webContents.openDevTools(); // Keep this line for debugging, remove for final build

  // Window control listeners
  ipcMain.on('minimize-window', () => mainWindow.minimize());
  ipcMain.on('maximize-window', () => {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  mainWindow.on('maximize', () => mainWindow.webContents.send('window-maximized'));
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('window-unmaximize'));
  ipcMain.on('close-window', () => mainWindow.close());
}

app.whenReady().then(() => {
  // --- Secure Backend Handlers ---

  // Handler for getting the unique machine ID
  ipcMain.handle('get-machine-id', () => {
    const id = machineIdSync({ original: true });
    return id;
  });

  // THE NEW KEY VERIFICATION BRAIN
  ipcMain.handle('verify-key', async (event, keyString) => {
    if (!keyString) return { success: false, message: 'Key cannot be empty.' };

    const CLOUD_FUNCTION_URL = 'YOUR_CLOUD_FUNCTION_URL_HERE'; // REPLACE WITH YOUR SECURE URL

    try {
      const hwid = machineIdSync({ original: true });
      const response = await fetch(CLOUD_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ keyString, hwid })
      });
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Backend key verification error:', error);
      return { success: false, message: 'A server error occurred. Please try again.' };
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