// Quick tests without a browser: "node --test". They say if the data can be read, if every placeholder gives way to the real thing,
// and if website/ is up to date. How the page looks is tested by "node hermes.mjs check".

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { compose, outdated } from "../lib/build.mjs";
import { confirmed, FILES, problems } from "../lib/data.mjs";
import { escape, list, peso, slug, words } from "../lib/text.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), data = confirmed(ROOT);
const page = (changes = {}) => compose(ROOT, { ...data, ...changes })["index.html"], profile = (changes) => page({ profile: { ...data.profile, ...changes } });
const part = (html, id) => html.match(new RegExp(`<section[^>]* id="${id}"[\\s\\S]*?</section>`))?.[0] ?? "";

test("text is safe and stays together", () => {
  assert.equal(escape('<b>"&'), "&lt;b&gt;&quot;&amp;");
  assert.equal(words("in 30 days"), "in 30&nbsp;days");
  assert.equal(list(["a", "b", "c"]), "a, b and c");
  assert.equal(list(["a"]), "a");
  assert.equal(peso("PHP 3,500"), "₱3,500");
  assert.equal(slug("Faculty Evaluation"), "faculty-evaluation");
});

test("mistakes in data/ are found and explained", () => {
  for (const name of Object.keys(FILES)) assert.deepEqual(problems(ROOT, name), [], name);
  const [link] = data.links;
  assert.match(problems(ROOT, "links", [{ ...link, url: "" }])[0], /still needs "url"/);
  assert.match(problems(ROOT, "links", [{ ...link, status: "ask first" }])[0], /has "status", which Hermes does not know/);
  assert.match(problems(ROOT, "projects", [{ ...data.projects[0], image: "assets/none.webp" }])[0], /points to assets\/none\.webp, which does not exist/);
  // A promise belongs to a step. One that names none would be missing on the page without a word.
  assert.throws(() => page({ terms: [{ ...data.terms[0], step: "Sometime" }] }), { mistake: true });
});

test("website/ is what data/ makes", () => assert.deepEqual(outdated(ROOT), [], 'these files are old, run "node hermes.mjs build"'));

test("a change in data/ makes website/ old", () => assert.deepEqual(outdated(ROOT, { ...data, profile: { ...data.profile, line: "Something else." } }), ["index.html"]));

test("the page follows the year it is made in", () => {
  const made = (date) => compose(ROOT, data, new Date(date))["index.html"];
  assert.match(made("2027-01-15"), /Twixt Tamera, 2027</);
  assert.equal(made("2027-01-15"), made("2027-01-20"));
});

test("the email address takes the place of its placeholder", () => {
  assert.match(part(profile({ email: "" }), "contact"), /Address to come/);
  const contact = part(profile({ email: "hello@example.com" }), "contact");
  assert.doesNotMatch(contact, /Address to come/);
  assert.match(contact, /<a href="mailto:hello@example\.com"/);
  assert.match(contact, /Send it by email/);
});

test("the Messenger link takes the place of its placeholder", () => {
  assert.match(part(profile({ messenger: "" }), "contact"), /Link to come/);
  const contact = part(profile({ messenger: "https://m.me/example" }), "contact");
  assert.doesNotMatch(contact, /Link to come/);
  assert.match(contact, /href="https:\/\/m\.me\/example"/);
});

test("the form sends as soon as it has a key, and a wrong key is refused", () => {
  assert.match(part(profile({ form_key: "" }), "contact"), /Email delivery to come/);
  const contact = part(profile({ form_key: "0a1b2c3d-0000-4000-8000-000000000000" }), "contact");
  assert.match(contact, /action="https:\/\/api\.web3forms\.com\/submit" method="post"/);
  assert.doesNotMatch(contact, /Email delivery to come/);
  assert.throws(() => profile({ form_key: "my key" }), { mistake: true });
});

test("a quote takes the place of its placeholder", () => {
  assert.match(part(page({ quotes: [{ from: "An office" }] }), "how-i-work"), /Quote to come/);
  const quoted = part(page({ quotes: [{ from: "An office", says: "It <works>.", name: "A. Reyes", role: "Head" }] }), "how-i-work");
  assert.doesNotMatch(quoted, /Quote to come/);
  assert.match(quoted, /<blockquote>It &lt;works&gt;\.<\/blockquote>/);
  assert.match(quoted, /A\. Reyes/);
});

test("a figure takes the place of its placeholder", () => {
  const says = (text) => page({ projects: data.projects.map((project) => (project.short === "KnowingEye" ? { ...project, facts: [{ name: "Accuracy", says: text }] } : project)) });
  assert.match(says(""), /Figures to come/);
  assert.doesNotMatch(says("Measured."), /Figures to come/);
});

test("a photo and a certificate take the place of their placeholders", () => {
  const photo = "assets/portrait/twixt.webp", [feat] = data.highlights, [paper] = data.certifications;
  assert.match(part(page({ highlights: [feat] }), "highlights"), /Photo to come/);
  const seen = part(page({ highlights: [{ ...feat, photo }] }), "highlights");
  assert.doesNotMatch(seen, /Photo to come/);
  assert.match(seen, /<img src="images\/twixt\.webp"/);
  assert.match(part(page({ certifications: [{ ...paper, file: "" }] }), "certificates"), /Certificate to come/);
  assert.doesNotMatch(part(page({ certifications: [{ ...paper, file: photo }] }), "certificates"), /Certificate to come/);
});

test("every promise stands under its step, and every certificate under its subject", () => {
  const work = part(page(), "how-i-work"), papers = part(page(), "certificates");
  for (const { name, step } of data.terms) {
    const own = work.split('<li class="stage-of').find((html) => html.includes(`<h3>${escape(step)}</h3>`));
    assert.ok(own?.includes(`>${escape(name)}</dt>`), `${name} is not under ${step}`);
  }
  assert.equal(papers.match(/class="paper"/g).length, data.certifications.length);
  // Without subjects there is nothing to sort by, and nothing to say about it.
  const plain = part(page({ certifications: data.certifications.map(({ subject, ...rest }) => rest) }), "certificates");
  assert.doesNotMatch(plain, /class="subject"|most of them/);
});

test("a part with nothing in it is gone, from the page, the bar and the map", () => {
  for (const [name, id] of [["steps", "how-i-work"], ["highlights", "highlights"], ["certifications", "certificates"], ["experience", "experience"]]) {
    assert.match(page(), new RegExp(`"#${id}"`), name);
    assert.doesNotMatch(page({ [name]: [] }), new RegExp(`(id="|"#)${id}"`), name);
  }
});

test("the opening counts every file it waits for, and draws the whole logo", () => {
  const html = page(), [gate] = html.match(/<div class="gate"[\s\S]*?<\/script>/), needed = html.match(/<script src=/g).length + html.match(/<img [^>]*(loading="eager"|fetchpriority="high")/g).length;
  // The page itself and the work before the first scroll count too.
  assert.match(gate, new RegExp(`querySelector\\("\\.gate"\\), ${needed + 2}\\)`));
  assert.match(gate, /^<div class="gate" aria-hidden="true">/);
  // Every line begins where the one before it ends, from nothing to all of it: once around the T, and along each bracket.
  const lines = [...gate.matchAll(/<i class="(\w)" data-from="([\d.]+)" data-to="([\d.]+)"/g)].map(([, kind, from, to]) => [kind, +from, +to]);
  assert.deepEqual(lines.map(([kind]) => kind).join(""), "ttttttttbbbb");
  for (const [at, count] of [[0, 8], [8, 2], [10, 2]]) {
    const own = lines.slice(at, at + count);
    assert.equal(own[0][1], 0);
    assert.equal(own.at(-1)[2], 1);
    own.slice(1).forEach(([, from], i) => assert.equal(from, own[i][2]));
  }
});

test("a sample is never counted as a project", () => {
  const real = (projects) => part(page({ projects }), "projects").match(/<h2[^>]*>(\w+) projects/)[1];
  assert.equal(real(data.projects), real(data.projects.filter((project) => !project.example)));
});

test("the page moves by itself on every device, until somebody makes it still", () => {
  const html = page(), [, script] = html.match(/<script>\s*(\/\/ Dark unless[\s\S]*?)<\/script>/);
  const classes = (less, { stored = {}, search = "", blocked = false } = {}) => {
    const names = new Set(), root = { classList: { add: (...added) => added.forEach((name) => names.add(name)), contains: (name) => names.has(name) }, dataset: {}, style: { setProperty() {} } };
    const world = { document: { documentElement: root }, location: { hash: "", search }, matchMedia: () => ({ matches: less }), performance: { getEntriesByType: () => [] }, requestAnimationFrame() {}, sessionStorage: {}, innerWidth: 390 };
    Object.defineProperty(world, "localStorage", { enumerable: true, get() { if (blocked) throw new Error("blocked"); return stored; } });
    new Function("world", `with (world) { ${script} }`)(world);
    return [...names].join(" ");
  };
  // "true" is a device that asks for less motion.
  for (const less of [false, true]) {
    assert.equal(classes(less), "js motion run opening");
    assert.equal(classes(less, { blocked: true }), "js motion run opening");
    // Whoever tapped the button of an earlier version has this.
    assert.equal(classes(less, { stored: { motion: "yes" } }), "js motion run opening");
  }
  assert.equal(classes(true, { stored: { motion: "no" } }), "js");
  assert.equal(classes(true, { search: "?motion=no", blocked: true }), "js");
});

// How it behaves in a window was measured by hand, from 320 by 480 pixels up. This only keeps the two files together.
test("on a low phone the projects move their text together before they give up staying in place", () => {
  const motion = readFileSync(join(ROOT, "website/motion.js"), "utf8"), style = compose(ROOT)["style.css"];
  for (const name of ["tight", "tighter"]) {
    assert.match(motion, new RegExp(`classList\\.toggle\\("${name}"`));
    assert.match(style, new RegExp(`\\.${name} \\.(told|more)`));
  }
});
