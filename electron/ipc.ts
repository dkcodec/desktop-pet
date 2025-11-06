import { ipcMain, BrowserWindow, app } from "electron";

export function setupIPC(petWindow: BrowserWindow) {
  ipcMain.on("pet-command", (_, command) => {
    petWindow.webContents.send("pet-command", command);
  });

  ipcMain.on("pet-settings", (_, settings) => {
    petWindow.webContents.send("pet-settings", settings);
  });

  ipcMain.on("quit-app", () => {
    app.quit();
  });
}
