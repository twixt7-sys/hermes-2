// Everything drawn by hand on the site: pen strokes for words, wobbly boxes, circles and scribbles.
// The same input always gives the same drawing, so a rebuild changes nothing.

import { readFileSync } from "node:fs";

const { glyphs } = JSON.parse(readFileSync(new URL("./handwriting.json", import.meta.url), "utf8"));
const SPACE = 260;

export function random(seed) {
  let state = [...String(seed)].reduce((sum, c) => Math.imul(sum ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roughLength(path) {
  const numbers = path.match(/-?\d+/g).map(Number);
  let total = 0;
  for (let i = 2; i + 1 < numbers.length; i += 2) total += Math.hypot(numbers[i] - numbers[i - 2], numbers[i + 1] - numbers[i - 1]);
  return Math.max(total, 60);
}

// Words as pen strokes. "clock" carries the time from one call to the next, so a sentence writes itself in order.
export function written(text, clock = { at: 0 }, speed = 15500) {
  const next = random(text);
  let x = 0;
  const letters = [...text].map((char) => {
    if (char === " ") {
      x += SPACE;
      clock.at += 0.03;
      return "";
    }
    const glyph = glyphs[char];
    if (!glyph) throw new Error(`There are no pen strokes for "${char}" in lib/handwriting.json.`);
    const lean = (next() - 0.5) * 3, drop = (next() - 0.5) * 26, size = 0.97 + next() * 0.06;
    const paths = glyph.d.map((d) => {
      const time = roughLength(d) / speed;
      const path = `<path pathLength="1" style="--at:${clock.at.toFixed(3)}s;--for:${time.toFixed(3)}s" d="${d}"/>`;
      clock.at += time + 0.008;
      return path;
    });
    const group = `<g transform="translate(${Math.round(x)} ${Math.round(drop)}) rotate(${lean.toFixed(1)}) scale(${size.toFixed(3)})">${paths.join("")}</g>`;
    x += glyph.w;
    return group;
  });
  return `<svg class="pen" viewBox="0 -1000 ${Math.round(x)} 1500" preserveAspectRatio="none" style="--w:${(x / 1000).toFixed(3)}" aria-hidden="true">${letters.join("")}</svg>`;
}

const point = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function wobble(next, x1, y1, x2, y2, much) {
  const off = () => (next() - 0.5) * much;
  const mx = (x1 + x2) / 2 + off(), my = (y1 + y2) / 2 + off();
  return `M${point(x1 + off(), y1 + off())}Q${point(mx, my)} ${point(x2 + off(), y2 + off())}`;
}

// A box that stretches to fit whatever it sits behind.
export function box(seed, { much = 2.4, fill = "none" } = {}) {
  const next = random(seed), a = 1.5, b = 98.5;
  const d = [[a, a, b, a], [b, a, b, b], [b, b, a, b], [a, b, a, a]].map((side) => wobble(next, ...side, much)).join("");
  return `<svg class="rough" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${fill === "none" ? "" : `<path class="fill" d="M${point(a + next(), a + next())}L${point(b, a + next() * 2)}L${point(b - next(), b)}L${point(a, b - next() * 2)}Z"/>`}<path d="${d}"/></svg>`;
}

// A circle someone drew in a hurry: a little more than one turn, and it never quite meets.
export function ring(seed, turns = 1.18) {
  const next = random(seed), points = [];
  const steps = 13, start = -2.3 + next() * 0.5;
  for (let i = 0; i <= steps; i++) {
    const angle = start + (i / steps) * Math.PI * 2 * turns, r = 46 + (i / steps) * 4 - 3 + (next() - 0.5) * 3;
    points.push([50 + Math.cos(angle) * r, 50 + Math.sin(angle) * r]);
  }
  let d = `M${point(...points[0])}`;
  for (let i = 1; i < points.length - 1; i++) d += `Q${point(...points[i])} ${point((points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2)}`;
  return `<svg class="rough ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}

// One or two quick lines under something.
export function underline(seed, lines = 2) {
  const next = random(seed);
  const d = Array.from({ length: lines }, (_, i) => `M${point(1 + next() * 3 + i * 3, 32 + i * 34)}C${point(30, 14 + i * 34 + next() * 14)} ${point(66, 44 + i * 30 - next() * 20)} ${point(98 - i * 9 - next() * 3, 22 + i * 34)}`).join("");
  return `<svg class="rough under" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`;
}

// A torn paper edge, wide enough to repeat across any screen.
export function torn(seed) {
  return `<svg class="torn" viewBox="0 0 1200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20L0 9L${tear(seed, 1200).join("L")}L1200 20Z"/></svg>`;
}

function tear(seed, width, down = 0, size = 1) {
  const next = random(seed), points = [];
  let y = 9;
  for (let x = 0; x <= width; x += (3 + next() * 7) * size) {
    y = Math.min(16, Math.max(3, y + (next() - 0.5) * 5));
    points.push(`${x.toFixed(0)} ${(down + y * size).toFixed(1)}`);
  }
  return points;
}

// A sheet torn off the pad with a few words on it. Drawn in one piece, so the writing stays on the lines at any size.
// Each entry of "words" is [text, size, line it stands on].
export function sheet(seed, words, clock = { at: 0.15 }) {
  const gap = 80, tall = 1080, rules = Array.from({ length: 12 }, (_, i) => `M0 ${(i + 1) * gap}H1000`).join("");
  const text = words.map(([say, size, line, name = ""]) => {
    const drawing = written(say, clock, 7000), width = Number(drawing.match(/--w:([\d.]+)/)[1]) * size;
    return drawing.replace('<svg class="pen"', `<svg class="pen ${name}" x="140" y="${line * gap - 5 - size}" width="${width.toFixed(0)}" height="${size * 1.5}"`);
  });
  return `<svg class="sheet draws writes-later" viewBox="0 0 1000 ${tall}" aria-hidden="true"><path class="leaf" d="M0 0L0 ${tall - 15}L${tear(seed, 1000, tall - 30, 1.9).join("L")}L1000 ${tall - 15}L1000 0Z"/><path class="rules" d="${rules}"/><path class="margin" d="M85 0V${tall - 18}"/>${text.join("")}</svg>`;
}
