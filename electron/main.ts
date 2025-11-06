import { app, BrowserWindow, screen, globalShortcut } from "electron";
import * as fs from "fs";
import * as path from "path";
import { setupWatcher } from "./watcher";
import { toggleSettingsWindow } from "./settings";
import { setupIPC } from "./ipc";

let petWindow: BrowserWindow;

// перезапуск приложения при изменении main-процесса
try {
  require("electron-reloader")(module);
} catch {}

app.whenReady().then(() => {
  const commandFile = path.join(app.getPath("temp"), "pet_command.txt");

  // создаём файл команд, если нет
  try {
    if (!fs.existsSync(commandFile)) {
      fs.writeFileSync(commandFile, "idle", "utf-8");
    }
  } catch (e) {
    console.error("Cannot init command file:", e);
  }

  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  petWindow = new BrowserWindow({
    width,
    x: 0,
    y: height - 512,
    height: 512,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    hasShadow: false,
    focusable: false,
    backgroundColor: "#00000000",
    webPreferences: { nodeIntegration: true, contextIsolation: false },
  });

  setupIPC(petWindow);

  // клики и скролл проходят сквозь окно
  petWindow.setIgnoreMouseEvents(true, { forward: true });

  // хоткей для вкл/выкл взаимодействия (например, Ctrl+Alt+P)
  globalShortcut.register("Control+Alt+P", () => {
    toggleSettingsWindow();
  });

  // __dirname корректно работает в CJS
  petWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  petWindow.showInactive();
  petWindow.setAlwaysOnTop(true, "screen-saver");

  // безопасный watcher
  setupWatcher(petWindow, commandFile);
});
