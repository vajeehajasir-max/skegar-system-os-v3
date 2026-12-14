const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const fs = require('fs');

const LIVE_URL = 'https://vercel.app';

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  // Grant camera, microphone, and media permissions automatically for Shutter, Ping, and Rotary
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    const allowed = ['media', 'mediaKeySystem', 'geolocation', 'notifications', 'fullscreen'];
    callback(allowed.includes(permission));
  });

  win.loadURL(LIVE_URL);

  // Press F11 to toggle fullscreen or Ctrl+R to reload latest Vercel deploy
  win.webContents.on('before-input-event', (_event, input) => {
    if (input.key === 'F11' && input.type === 'keyDown') {
      win.setFullScreen(!win.isFullScreen());
    }
    if ((input.control || input.meta) && input.key.toLowerCase() === 'r' && input.type === 'keyDown') {
      win.webContents.reloadIgnoringCache();
    }
  });
}

// Native Linux Wi-Fi scan via nmcli
ipcMain.handle('skegar:wifi-scan', () => {
  return new Promise(resolve => {
    exec('nmcli -t -f SSID,SIGNAL,SECURITY dev wifi list', (err, stdout) => {
      if (err || !stdout) return resolve([]);
      const nets = stdout
        .trim()
        .split('\n')
        .map(line => {
          const [ssid, signal, security] = line.split(':');
          return { ssid: ssid || 'Hidden Network', signal: Number(signal) || 0, security: security || 'Open' };
        })
        .filter(n => n.ssid && n.ssid !== '--');
      resolve(nets);
    });
  });
});

// Native Linux battery telemetry from /sys/class/power_supply
ipcMain.handle('skegar:battery', () => {
  try {
    const base = '/sys/class/power_supply';
    const entries = fs.readdirSync(base);
    const bat = entries.find(e => e.startsWith('BAT'));
    if (!bat) return null;
    const level = Number(fs.readFileSync(path.join(base, bat, 'capacity'), 'utf8').trim());
    const status = fs.readFileSync(path.join(base, bat, 'status'), 'utf8').trim();
    return { level, charging: status === 'Charging' || status === 'Full' };
  } catch {
    return null;
  }
});

// Launch native Linux applications or borderless web apps
ipcMain.on('skegar:launch-app', (_event, payload) => {
  const cmd = payload?.linuxCmd || `xdg-open "${payload?.url || ''}"`;
  exec(cmd, () => {});
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

