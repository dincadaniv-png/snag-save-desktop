const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const path = require("path");
const log = require("electron-log");
const { autoUpdater } = require("electron-updater");

let mainWindow;
let splashWindow;
let manualUpdateCheck = false;

autoUpdater.logger = log;
autoUpdater.logger.transports.file.level = "info";
autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;

function sendUpdateStatus(status, message) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("updater:status", { status, message });
  }
}

function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 520,
    height: 520,
    frame: false,
    resizable: false,
    center: true,
    alwaysOnTop: true,
    show: true,
    backgroundColor: "#07111f",
  });

  splashWindow.loadFile(path.join(__dirname, "..", "public", "splash.html"));
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1450,
    height: 950,
    minWidth: 1100,
    minHeight: 750,
    title: "SNAG & SAVE Inspection Suite",
    autoHideMenuBar: false,
    show: false,
    icon: path.join(__dirname, "..", "resources", "icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const isDev = !app.isPackaged;

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }

  mainWindow.once("ready-to-show", () => {
    setTimeout(() => {
      if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close();

      mainWindow.show();
      mainWindow.focus();

      if (!isDev) {
        sendUpdateStatus("checking", "Checking for updates...");
        autoUpdater.checkForUpdatesAndNotify();
      } else {
        sendUpdateStatus("disabled", "Updater is disabled in development mode.");
      }
    }, 1800);
  });

  mainWindow.webContents.on("did-fail-load", () => {
    if (isDev) mainWindow.loadURL("http://localhost:5173");
  });
}

ipcMain.handle("app:get-version", () => app.getVersion());

ipcMain.handle("updater:check", async () => {
  if (!app.isPackaged) {
    return {
      ok: false,
      message: "Updater works only in the installed app, not in development mode.",
    };
  }

  try {
    manualUpdateCheck = true;
    sendUpdateStatus("checking", "Checking for updates...");
    await autoUpdater.checkForUpdates();
    return { ok: true, message: "Checking for updates..." };
  } catch (error) {
    log.error(error);
    manualUpdateCheck = false;
    sendUpdateStatus("error", "Could not check for updates.");
    return { ok: false, message: "Could not check for updates." };
  }
});

ipcMain.handle("updater:install", () => {
  autoUpdater.quitAndInstall();
});

autoUpdater.on("checking-for-update", () => {
  sendUpdateStatus("checking", "Checking for updates...");
});

autoUpdater.on("update-available", () => {
  sendUpdateStatus("available", "Update available. Downloading...");
});

autoUpdater.on("update-not-available", () => {
  sendUpdateStatus("not-available", `You are up to date. Current version: ${app.getVersion()}`);

  if (manualUpdateCheck) {
    manualUpdateCheck = false;
    dialog.showMessageBox(mainWindow, {
      type: "info",
      title: "No update available",
      message: `You are already using the latest version (${app.getVersion()}).`,
    });
  }
});

autoUpdater.on("download-progress", (progress) => {
  mainWindow?.webContents.send("updater:progress", {
    percent: Math.round(progress.percent || 0),
  });

  sendUpdateStatus("downloading", `Downloading update... ${Math.round(progress.percent || 0)}%`);
});

autoUpdater.on("update-downloaded", () => {
  manualUpdateCheck = false;
  sendUpdateStatus("downloaded", "Update downloaded. Restart to install.");

  dialog
    .showMessageBox(mainWindow, {
      type: "question",
      buttons: ["Restart now", "Later"],
      defaultId: 0,
      cancelId: 1,
      title: "Update ready",
      message: "The update has been downloaded. Restart the app to install it.",
    })
    .then((result) => {
      if (result.response === 0) autoUpdater.quitAndInstall();
    });
});

autoUpdater.on("error", (error) => {
  log.error("Auto updater error:", error);
  manualUpdateCheck = false;
  sendUpdateStatus("error", "Update check failed.");
});

app.whenReady().then(() => {
  createSplashWindow();
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createSplashWindow();
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});