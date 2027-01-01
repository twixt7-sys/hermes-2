// Turning pages with the left and right keys, or with a swipe. What a key or a finger does is tested in a browser by rule 98, with "node hermes.mjs check".

import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { compose } from "../lib/build.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), files = compose(ROOT), html = files["index.html"];

test("the note on the first screen says to scroll, for fingers only: nothing is said about keys or swipes", () => {
  const notes = html.match(/<p class="turn">.*?<\/p>/g);
  assert.equal(notes.length, 1);
  assert.match(notes[0], />Scroll down</);
  assert.doesNotMatch(html, /arrow keys|swipe/i);
  assert.match(files["style.css"], /@media \(hover: hover\) and \(pointer: fine\) \{ \.turn \{ display: none/);
  // Without scripts nothing would take it away again, so it is not there.
  assert.match(files["style.css"], /\.turn:not\(\.on\) \{ visibility: hidden/);
});

test("every project can be a page: it has an address of its own", () => {
  const cards = html.match(/<(article|section) class="project[^>]*>/g), ids = cards.map((card) => card.match(/ id="([\w-]+)"/)?.[1]);
  assert.ok(cards.length > 1 && ids.every(Boolean));
  assert.equal(new Set(ids).size, ids.length);
});
