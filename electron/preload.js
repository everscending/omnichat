// Preload script runs in the renderer process before the web page loads
// It has access to both DOM and Node.js APIs

const { contextBridge } = require("electron");

// Expose protected methods that allow the renderer process to use
// the APIs without exposing the entire Node.js API
contextBridge.exposeInMainWorld("electron", {
  // Add any Electron-specific APIs here if needed
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },
});


