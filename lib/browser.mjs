// Runs Chrome or Edge without a window: to print the business card, and to measure the site.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const PLACES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

// No window, no leftovers from an earlier visit, and none of the chores a new browser does on its first day.
const QUIET = ["--headless=new", "--disable-gpu", "--no-first-run", "--disable-extensions", "--disable-default-apps", "--disable-component-update", "--disable-background-networking", "--disable-sync", "--hide-scrollbars"];

// Opens a file and returns what the browser prints. Returns null when neither browser is installed or it fails.
// Closing takes the browser seconds, so it is stopped as soon as "done" shows up in what it prints. After four minutes it counts as stuck: a busy laptop needs more than one.
export async function browse(file, options, done) {
  const program = PLACES.find(existsSync);
  if (!program) return null;
  const home = mkdtempSync(join(tmpdir(), "hermes-"));
  const printed = await new Promise((finish) => {
    const run = spawn(program, [...QUIET, `--user-data-dir=${home}`, ...options, pathToFileURL(file).href], { stdio: ["ignore", "pipe", "pipe"], timeout: 240000 });
    let text = "", ready = false;
    for (const stream of [run.stdout, run.stderr]) stream.setEncoding("utf8").on("data", (part) => {
      text += part;
      if (!ready && done.test(text)) { ready = true; run.kill(); }
    });
    run.on("error", () => finish(null));
    run.on("close", () => finish(ready ? text : null));
  });
  try {
    rmSync(home, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  } catch {
    // Something still holds the temporary folder. It is small, and Windows' own cleanup removes it.
  }
  return printed;
}
