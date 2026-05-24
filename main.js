const { app, BrowserWindow, Menu, Tray, shell, nativeImage } = require('electron');
const path = require('path');

const APP_URL = 'https://www.adminshield.co.uk';
let mainWindow;
let tray;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'AdminShield',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    backgroundColor: '#181818',
    show: false,
    autoHideMenuBar: true,
  });

  // Load AdminShield
  mainWindow.loadURL(APP_URL);

  // Show when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('https://www.adminshield.co.uk') && 
        !url.startsWith('https://adminshield.co.uk')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'icon-16.png'));
  tray = new Tray(icon);
  
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open AdminShield', click: () => { mainWindow ? mainWindow.show() : createWindow(); }},
    { label: 'Dashboard', click: () => mainWindow.loadURL(`${APP_URL}/dashboard`) },
    { label: 'Emails', click: () => mainWindow.loadURL(`${APP_URL}/emails`) },
    { label: 'Compliance', click: () => mainWindow.loadURL(`${APP_URL}/compliance`) },
    { type: 'separator' },
    { label: 'Quit AdminShield', click: () => app.quit() },
  ]);
  
  tray.setToolTip('AdminShield - UK SME Admin AI');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => mainWindow ? mainWindow.show() : createWindow());
}

// App menu
const menuTemplate = [
  {
    label: 'AdminShield',
    submenu: [
      { label: 'Dashboard', click: () => mainWindow.loadURL(`${APP_URL}/dashboard`) },
      { label: 'Emails', click: () => mainWindow.loadURL(`${APP_URL}/emails`) },
      { label: 'Compliance', click: () => mainWindow.loadURL(`${APP_URL}/compliance`) },
      { label: 'Documents', click: () => mainWindow.loadURL(`${APP_URL}/documents`) },
      { label: 'Billing', click: () => mainWindow.loadURL(`${APP_URL}/billing`) },
      { type: 'separator' },
      { role: 'quit' },
    ],
  },
  {
    label: 'View',
    submenu: [
      { role: 'reload' },
      { role: 'forceReload' },
      { type: 'separator' },
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' },
    ],
  },
  {
    label: 'Help',
    submenu: [
      { label: 'Visit Website', click: () => shell.openExternal('https://www.adminshield.co.uk') },
      { label: 'Report Issue', click: () => shell.openExternal('mailto:support@adminshield.co.uk') },
    ],
  },
];

app.whenReady().then(() => {
  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
