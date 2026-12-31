// The one description of data/. The website, the card, the status list and the checks all read the files through here.
// To add a file, describe it in FILES. Nothing else has to know about it.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { mistake } from "./text.mjs";

export function readJson(root, file) {
  const text = readFileSync(join(root, file), "utf8").replace(/^\uFEFF/, "");
  try {
    return JSON.parse(text);
  } catch (error) {
    throw mistake(`${file} is not valid JSON: ${error.message}`);
  }
}

export function readList(root, file) {
  if (!existsSync(join(root, file))) return [];
  const value = readJson(root, file);
  if (!Array.isArray(value)) throw mistake(`${file} should be a list, starting with [ and ending with ]`);
  return value;
}

// "needs" has to be there and filled in, "may" can be there. A line that is in neither is a typing mistake, or a note that belongs in private/.
// "pictures" names the files an entry points to. "optional" files may be empty.
const views = (item) => [...(item.screens ?? []), ...(item.views ?? [])].flatMap(({ file, phone }) => [file, phone]);
export const FILES = {
  profile: {
    label: "Profile", one: true,
    needs: ["name", "short_name", "call_me", "business", "headline", "line", "now", "reach", "about", "about_headline", "roles", "phone", "location", "hours", "languages", "live"],
    may: ["pronouns", "about_draft", "cv", "email", "messenger", "form_key", "timezone", "website", "photo"],
    pictures: (item) => [item.photo, item.cv],
  },
  services: { label: "Services", needs: ["name", "result"], may: ["short", "for", "includes", "excludes", "time", "price_from", "price_to", "care", "sample"] },
  projects: {
    label: "Projects", needs: ["name", "summary"],
    may: ["short", "line", "part", "role", "stack", "featured", "more", "sample", "example", "icon", "link", "demo", "hard_part", "facts", "frame", "image", "image_phone", "image_alt", "screens", "views"],
    pictures: (item) => [item.image, item.image_phone, item.frame, ...views(item)],
  },
  links: { label: "Links", needs: ["name", "url"], may: [] },
  steps: { label: "How I work", optional: true, needs: ["name", "says", "you"], may: [] },
  terms: { label: "Promises", optional: true, needs: ["name", "says", "step"], may: [] },
  quotes: { label: "Quotes", optional: true, needs: ["from"], may: ["says", "name", "role"] },
  experience: { label: "Experience", optional: true, needs: ["from", "to", "name", "place", "line"], may: [] },
  highlights: { label: "Highlights", optional: true, needs: ["title", "name"], may: ["year", "photo", "alt"], pictures: (item) => [item.photo] },
  stack: { label: "Tools", optional: true, needs: ["name", "items"], may: ["learning"] },
  certifications: { label: "Certifications", optional: true, needs: ["name", "issuer", "date"], may: ["subject", "file", "url"], pictures: (item) => [item.file] },
  // The film on the first screen: strips of names, not entries.
  sheet: { label: "Film", bare: true },
};

export const read = (root, name) => (FILES[name].one ? readJson : readList)(root, `data/${name}.json`);

const empty = (value) => value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length);

// Everything that is wrong with one file, in sentences. An empty list means it can be used.
export function problems(root, name, value = read(root, name)) {
  const file = `data/${name}.json`, { one, bare, needs, may, pictures } = FILES[name];
  const lost = (owner, path) => (path && !existsSync(join(root, path)) ? [`${owner} points to ${path}, which does not exist.`] : []);
  if (bare) return value.flat().filter((item) => /\.\w+$/.test(item)).flatMap((item) => lost(file, `assets/frames/${item}`));
  return (one ? [value] : value).flatMap((item, i) => {
    const owner = one ? file : `${file} (${item.name ?? item.from ?? `entry ${i + 1}`})`;
    return [
      ...(item.draft ? [] : needs.filter((key) => empty(item[key])).map((key) => `${owner} still needs "${key}".`)),
      ...Object.keys(item).filter((key) => key !== "draft" && !needs.includes(key) && !may.includes(key)).map((key) => `${owner} has "${key}", which Hermes does not know. Check the spelling, or move the note to private/.`),
      ...(pictures?.(item) ?? []).flatMap((path) => lost(owner, path)),
    ];
  });
}

// All of data/ without the drafts, ready for the website and the card.
export function confirmed(root) {
  const all = Object.fromEntries(Object.keys(FILES).map((name) => [name, read(root, name)])), wrong = Object.keys(FILES).flatMap((name) => problems(root, name, all[name]));
  if (wrong.length) throw mistake(wrong.join("\n"));
  return Object.fromEntries(Object.entries(all).map(([name, value]) => [name, FILES[name].one || FILES[name].bare ? value : value.filter((item) => !item.draft)]));
}
