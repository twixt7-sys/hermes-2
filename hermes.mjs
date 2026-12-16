// Hermes: reads and writes the files in data/ and private/. No other storage.
// Run "node hermes.mjs help" for the commands.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const CLIENTS = "private/clients";
const SCHEDULE = "private/schedule.json";
const STAGES = ["lead", "talking", "proposal", "active", "done", "lost"];
const DAYS_AHEAD = 14;

const HELP = `Hermes commands

  node hermes.mjs                                     See where everything stands
  node hermes.mjs client "Client name"                Add a client
  node hermes.mjs event 2027-01-15 "What"             Add an event
  node hermes.mjs event "2027-01-15 14:00" "What" client-folder
                                                      Add a timed event for a client`;

class UserError extends Error {}

const path = (file) => join(ROOT, file);

function readJson(file) {
  const text = readFileSync(path(file), "utf8").replace(/^﻿/, "");
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new UserError(`${file} is not valid JSON: ${error.message}`);
  }
}

function readList(file) {
  if (!existsSync(path(file))) return [];
  const value = readJson(file);
  if (!Array.isArray(value)) throw new UserError(`${file} should be a list, starting with [ and ending with ]`);
  return value;
}

const writeJson = (file, value) => writeFileSync(path(file), JSON.stringify(value, null, 2) + "\n");

function formatDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Accepts "2027-01-15" or "2027-01-15 14:00", and rejects dates that don't exist.
function isWhen(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?: ([01]\d|2[0-3]):[0-5]\d)?$/.exec(text);
  if (!match) return false;
  const [year, month, day] = match.slice(1, 4).map(Number);
  return formatDate(new Date(year, month - 1, day)) === text.slice(0, 10);
}

function clientFolders() {
  if (!existsSync(path(CLIENTS))) return [];
  return readdirSync(path(CLIENTS), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function addClient(name) {
  if (!name?.trim()) throw new UserError('Give the client a name: node hermes.mjs client "Client name"');
  const folder = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  if (!folder) throw new UserError("The client name needs at least one letter or number.");

  const home = `${CLIENTS}/${folder}`;
  if (existsSync(path(home))) throw new UserError(`${home} already exists.`);
  mkdirSync(path(home), { recursive: true });
  writeJson(`${home}/client.json`, {
    name: name.trim(),
    stage: "lead",
    contact: "",
    source: "",
    value: "",
    next_step: "",
    next_date: "",
  });
  writeFileSync(path(`${home}/notes.md`), `# ${name.trim()}\n\n## ${formatDate(new Date())}\n\n`);
  console.log(`Added ${home}/\nOpen client.json there to set the next step and its date.`);
}

function addEvent(when, title, client) {
  if (!when || !isWhen(when)) throw new UserError('Start with a real date, like 2027-01-15 or "2027-01-15 14:00".');
  if (!title?.trim()) throw new UserError('Say what it is: node hermes.mjs event 2027-01-15 "Call about website"');
  if (client && !clientFolders().includes(client)) throw new UserError(`There is no client folder called "${client}".`);

  const events = readList(SCHEDULE);
  events.push({ when, title: title.trim(), client: client ?? "", done: false });
  events.sort((a, b) => String(a.when).localeCompare(String(b.when)));
  mkdirSync(path("private"), { recursive: true });
  writeJson(SCHEDULE, events);
  console.log(`Added: ${when}  ${title.trim()}`);
}

function showStatus() {
  const problems = [];
  // One broken file is reported at the end and doesn't hide everything else.
  const attempt = (read, fallback) => {
    try {
      return read();
    } catch (error) {
      problems.push(error instanceof UserError ? error.message : `Could not read a file: ${error.message}`);
      return fallback;
    }
  };
  const checkAsset = (owner, file) => {
    if (file && !existsSync(path(file))) problems.push(`${owner} points to ${file}, which does not exist.`);
  };

  const today = formatDate(new Date());
  const end = new Date();
  end.setDate(end.getDate() + DAYS_AHEAD);
  const lastDay = formatDate(end);

  console.log(`Hermes  ${today}\n\nYour profile`);
  const line = (done, label, note) => console.log(`  [${done ? "x" : " "}] ${label.padEnd(16)}${note}`);

  const profile = attempt(() => readJson("data/profile.json"), {});
  const missing = ["name", "headline", "about", "email"].filter((key) => !profile[key]);
  line(!missing.length, "Profile", missing.length ? `still needs ${missing.join(", ")}` : "complete");
  checkAsset("data/profile.json", profile.photo);

  for (const [file, label, optional] of [
    ["services", "Services"],
    ["skills", "Skills"],
    ["projects", "Projects"],
    ["links", "Links"],
    ["certifications", "Certifications", true],
  ]) {
    const items = attempt(() => readList(`data/${file}.json`), []);
    const drafts = items.filter((item) => item.draft).length;
    const note = items.length ? `${items.length}${drafts ? `, ${drafts} to confirm` : ""}` : "none yet";
    line((items.length && !drafts) || (optional && !items.length), label, optional && !items.length ? "none (optional)" : note);
    for (const item of items) checkAsset(`data/${file}.json (${item.name})`, item.image || item.file);
  }

  const folders = clientFolders();
  const clients = folders
    .map((folder) => ({ folder, ...attempt(() => {
      const file = `${CLIENTS}/${folder}/client.json`;
      if (!existsSync(path(file))) throw new UserError(`${file} is missing.`);
      return readJson(file);
    }, {}) }))
    .filter((client) => client.name);

  console.log(`\nClients (${clients.length})`);
  for (const stage of STAGES) {
    const names = clients.filter((client) => client.stage === stage).map((client) => client.name);
    if (names.length) console.log(`  ${stage.padEnd(10)}${names.join(", ")}`);
  }
  if (!clients.length) console.log('  None yet. Add one: node hermes.mjs client "Client name"');

  const agenda = [];
  for (const event of attempt(() => readList(SCHEDULE), [])) {
    if (event.done) continue;
    if (!isWhen(event.when ?? "")) problems.push(`${SCHEDULE}: "${event.title}" has a date Hermes can't read.`);
    else agenda.push({ when: event.when, text: event.client ? `${event.title} (${event.client})` : event.title });
    if (event.client && !folders.includes(event.client)) {
      problems.push(`${SCHEDULE}: "${event.title}" names a missing client, ${event.client}.`);
    }
  }
  for (const client of clients) {
    const file = `${CLIENTS}/${client.folder}/client.json`;
    if (!STAGES.includes(client.stage)) problems.push(`${file}: stage should be one of ${STAGES.join(", ")}.`);
    if (!client.next_date || ["done", "lost"].includes(client.stage)) continue;
    if (!isWhen(client.next_date)) problems.push(`${file}: next_date is not a date Hermes can read.`);
    else agenda.push({ when: client.next_date, text: `${client.next_step || "Follow up"} (${client.name})` });
  }
  agenda.sort((a, b) => a.when.localeCompare(b.when));

  const show = (title, items) => {
    if (!items.length) return;
    console.log(`\n${title}`);
    for (const item of items) console.log(`  ${item.when.padEnd(18)}${item.text}`);
  };
  const dayOf = (item) => item.when.slice(0, 10);
  const soon = agenda.filter((item) => dayOf(item) >= today && dayOf(item) <= lastDay);
  show("Overdue", agenda.filter((item) => dayOf(item) < today));
  show(`Next ${DAYS_AHEAD} days`, soon);
  if (!soon.length) console.log(`\nNext ${DAYS_AHEAD} days\n  Nothing scheduled`);

  if (problems.length) {
    console.log("\nNeeds fixing");
    for (const problem of problems) console.log(`  - ${problem}`);
    process.exitCode = 1;
  }
}

const [command, ...args] = process.argv.slice(2);
try {
  if (!command || command === "status") showStatus();
  else if (command === "client") addClient(args[0]);
  else if (command === "event") addEvent(...args);
  else if (command === "help" || command === "--help") console.log(HELP);
  else throw new UserError(`Hermes doesn't know "${command}".\n\n${HELP}`);
} catch (error) {
  if (!(error instanceof UserError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
