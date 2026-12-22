#!/usr/bin/env node
// Stands in for `claude` and `codex`. A test copies it into its own temp folder under one of those names;
// the behaviour comes from scenario.json and the record goes to record.json, both beside the copy.
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const name = path.basename(__filename);
if (name !== "claude" && name !== "codex") process.exit(64);
const scenario = JSON.parse(fs.readFileSync(path.join(__dirname, "scenario.json"), "utf8"));
const args = process.argv.slice(2);
const record = { args, cwd: process.cwd(), env: process.env, pid: process.pid };

const at = args.indexOf("--settings");
let ledger;
if (at !== -1) {
  record.settings = JSON.parse(fs.readFileSync(args[at + 1], "utf8"));
  record.settingsMode = fs.statSync(args[at + 1]).mode & 0o777;
  ledger = record.settings.hooks.PreToolUse[0].hooks[0].args[2];
}
const save = () => fs.writeFileSync(path.join(__dirname, "record.json"), JSON.stringify(record));

if (scenario.hang) {
  if (scenario.ignoreTerm) process.on("SIGTERM", () => {});
  const code = "process.on('SIGTERM', () => {}); setInterval(() => {}, 1000)";
  record.grandchild = spawn(process.execPath, ["-e", code], { stdio: "inherit" }).pid;
  setInterval(() => {}, 1000);
}
save();

// Ids the guard hook would have recorded.
for (const id of scenario.hookSaw ?? []) fs.appendFileSync(ledger, `${id}\n`);
const out = args.indexOf("-o");
if (out !== -1 && scenario.lastMessage) fs.writeFileSync(args[out + 1], scenario.lastMessage);
if (scenario.noise) process.stdout.write(`${"x".repeat(99)}\n`.repeat(scenario.noise));
for (const e of scenario.events ?? []) process.stdout.write(`${typeof e === "string" ? e : JSON.stringify(e)}\n`);
if (scenario.stderr) process.stderr.write(scenario.stderr);
if (!scenario.hang) process.exitCode = scenario.exit ?? 0;
