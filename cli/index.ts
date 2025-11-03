#!/usr/bin/env node
import { program } from "commander";
import fs from "fs";
import os from "os";
import path from "path";

const commandFile = path.join(os.tmpdir(), "pet_command.txt");

function send(cmd: string) {
  try {
    fs.writeFileSync(commandFile, cmd, "utf-8");
    console.log(`🐾 Sent command: ${cmd}`);
  } catch (e) {
    console.error("Cannot write command:", e);
  }
}

program.name("pet").description("Interact with your pet 🐈").version("1.0.0");

program
  .command("feed")
  .description("Feed your pet")
  .action(() => send("happy"));
program
  .command("sleep")
  .description("Put to sleep")
  .action(() => send("sleep"));
program
  .command("idle")
  .description("Idle")
  .action(() => send("idle"));
program
  .command("run")
  .description("Run")
  .action(() => send("run"));
program
  .command("clean")
  .description("Clean")
  .action(() => send("clean"));
program
  .command("cough")
  .description("Cough")
  .action(() => send("cough"));
program
  .command("happy")
  .description("Happy")
  .action(() => send("happy"));

program
  .command("random")
  .description("Random mood")
  .action(() => {
    const cmds = ["idle", "clean", "run", "sleep", "happy", "cough"];
    send(cmds[Math.floor(Math.random() * cmds.length)]);
  });

program.parse(process.argv);
