const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('skegarHardware', {
  isNativeLinux: true,
  platform: 'linux-x64',
  scanWifi: () => ipcRenderer.invoke('skegar:wifi-scan'),
  getBattery: () => ipcRenderer.invoke('skegar:battery'),
  launchApp: payload => ipcRenderer.send('skegar:launch-app', payload),
});

