import { BrowserWindow } from "electron";
import * as fs from "fs";

export function setupWatcher(petWindow: BrowserWindow, commandFile: string) {
  if (!fs.existsSync(commandFile)) {
    fs.writeFileSync(commandFile, "idle", "utf-8");
  }

  fs.watchFile(commandFile, { interval: 300 }, (curr, prev) => {
    if (curr.mtimeMs === prev.mtimeMs) return;
    try {
      const cmd = fs.readFileSync(commandFile, "utf-8").trim();
      if (cmd) {
        console.log("Command:", cmd);
        petWindow.webContents.send("pet-action", cmd);
      }
    } catch (err) {
      console.warn("Watcher error:", err);
    }
  });
}
