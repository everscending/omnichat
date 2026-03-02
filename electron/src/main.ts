import { app, BrowserWindow, shell } from "electron";
import * as path from "path";

// Keep a global reference of the window object
let mainWindow: BrowserWindow | null = null;

const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;

function createWindow(): void {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, "../preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
    titleBarStyle: "default",
    show: false, // Don't show until ready
  });

  // Show window when ready to prevent visual flash
  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();

    // Focus on window creation
    if (isDev) {
      mainWindow?.webContents.openDevTools();
    }
  });

  // Load the app
  if (isDev) {
    // In development, connect to Next.js dev server
    const port = process.env.PORT || 3000;
    mainWindow.loadURL(`http://localhost:${port}`);

    // Auto-reload on changes in dev mode
    mainWindow.webContents.on("did-fail-load", () => {
      setTimeout(() => {
        if (mainWindow) {
          mainWindow.reload();
        }
      }, 1000);
    });
  } else {
    // In production, serve the built Next.js app
    // Next.js standalone build serves on a port, or we can use the built files
    // For now, we'll connect to localhost (assuming Next.js is running)
    // In a fully packaged app, you might want to bundle Next.js or use a different approach
    const port = process.env.PORT || 3000;
    mainWindow.loadURL(`http://localhost:${port}`);

    // Alternative: If you want to serve static files directly, you'd need to:
    // 1. Configure Next.js to export static files, or
    // 2. Run a local Next.js server in the Electron app
    // For simplicity, we assume the Next.js server is running
  }

  // Handle window closed
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    // On macOS, re-create window when dock icon is clicked
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed
app.on("window-all-closed", () => {
  // On macOS, keep app running even when all windows are closed
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Security: Prevent new window creation
app.on("web-contents-created", (_, contents) => {
  contents.on("new-window", (event, navigationUrl) => {
    event.preventDefault();
    shell.openExternal(navigationUrl);
  });
});
