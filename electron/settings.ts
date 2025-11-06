import { BrowserWindow, screen } from "electron";
import * as path from "path";

let settingsWindow: BrowserWindow | null = null;

export function createSettingsWindow() {
  if (settingsWindow) {
    return settingsWindow;
  }
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  settingsWindow = new BrowserWindow({
    width: 300,
    height: 400,
    x: width - 300,
    y: height - 400,
    frame: true,
    thickFrame: true,
    resizable: false,
    transparent: false,
    alwaysOnTop: true,
    movable: false,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });
  settingsWindow.setMenu(null);
  settingsWindow.loadFile(path.join(__dirname, "../renderer/settings.html"));

  settingsWindow.on("closed", () => {
    settingsWindow = null;
  });

  return settingsWindow;
}

export function toggleSettingsWindow() {
  if (!settingsWindow) {
    createSettingsWindow();
  }

  if (settingsWindow!.isVisible()) {
    settingsWindow!.hide();
  } else {
    settingsWindow!.show();
    settingsWindow!.focus();
  }
}
