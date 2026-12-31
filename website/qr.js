// Made from lib/qr.mjs by "node hermes.mjs build".
// Makes a QR code (byte mode, error correction M, up to 106 characters) without any packages.
// qr("https://example.com") returns rows of true (dark) and false (light).

// Per version: total data bytes, error correction bytes per block, number of blocks.
const VERSIONS = [null, [16, 10, 1], [28, 16, 1], [44, 26, 1], [64, 18, 2], [86, 24, 2], [108, 16, 4]];

const EXP = [];
const LOG = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 128 ? 0x11d : 0);
}
const multiply = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function errorCorrection(data, count) {
  let generator = [1];
  for (let i = 0; i < count; i++) {
    const next = [...generator, 0];
    generator.forEach((value, at) => (next[at + 1] ^= multiply(value, EXP[i])));
    generator = next;
  }
  const rest = [...data, ...Array(count).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const factor = rest[i];
    if (factor) generator.forEach((value, at) => (rest[i + at] ^= multiply(value, factor)));
  }
  return rest.slice(data.length);
}

function codewords(bytes, [capacity, ecCount, blockCount]) {
  const bits = [0, 1, 0, 0, ...[...bytes.length.toString(2).padStart(8, "0")].map(Number)];
  for (const byte of bytes) for (let i = 7; i >= 0; i--) bits.push((byte >> i) & 1);
  for (let i = 0; i < 4 && bits.length < capacity * 8; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let pad = 0xec; data.length < capacity; pad ^= 0xec ^ 0x11) data.push(pad);

  const size = capacity / blockCount;
  const blocks = Array.from({ length: blockCount }, (_, i) => data.slice(i * size, (i + 1) * size));
  const checks = blocks.map((block) => errorCorrection(block, ecCount));
  const interleave = (lists) => lists[0].flatMap((_, i) => lists.map((list) => list[i]));
  return [...interleave(blocks), ...interleave(checks)];
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

// Lower is easier to scan: penalizes long runs, solid squares, false finder patterns and imbalance.
function penalty(grid) {
  // One flat list of ones and zeros, because the website does this on phones, every 7 seconds.
  const size = grid.length, cells = new Uint8Array(size * size);
  grid.forEach((row, r) => row.forEach((cell, c) => { if (cell) cells[r * size + c] = 1; }));
  let score = 0, dark = 0;
  for (const [line, next] of [[size, 1], [1, size]])
    for (let start = 0; start < size; start++)
      for (let i = 0, at = start * line, run = 0, before = 2, last11 = 0; i < size; i++, at += next) {
        const cell = cells[at];
        run = cell === before ? run + 1 : 1;
        before = cell;
        if (run >= 5) score += run === 5 ? 3 : 1;
        last11 = ((last11 << 1) | cell) & 0x7ff;
        if (i >= 10 && (last11 === 0b10111010000 || last11 === 0b00001011101)) score += 40;
      }
  for (let at = 0; at < cells.length; at++) {
    dark += cells[at];
    if (at >= size && at % size && cells[at] === cells[at - 1] && cells[at] === cells[at - size] && cells[at] === cells[at - size - 1]) score += 3;
  }
  return score + Math.floor(Math.abs(dark / size ** 2 - 0.5) * 20) * 10;
}

function qr(text) {
  const bytes = [...new TextEncoder().encode(text)];
  const version = VERSIONS.findIndex((entry) => entry && entry[0] - 2 >= bytes.length);
  if (version < 0) throw new Error("That text is too long for a QR code here (106 characters at most).");

  const size = 17 + version * 4;
  const base = Array.from({ length: size }, () => Array(size).fill(false));
  const fixed = Array.from({ length: size }, () => Array(size).fill(false));
  const set = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    base[r][c] = dark;
    fixed[r][c] = true;
  };

  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [top, left] of [[0, 0], [0, size - 7], [size - 7, 0]])
    for (let r = -1; r <= 7; r++)
      for (let c = -1; c <= 7; c++) {
        const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        set(top + r, left + c, ring !== 2 && ring !== 4);
      }
  if (version > 1)
    for (let r = -2; r <= 2; r++)
      for (let c = -2; c <= 2; c++) set(size - 7 + r, size - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);

  // The 15 format bits sit next to the finders, twice. The dark module at (size - 8, 8) is always on.
  const formatSpots = (i) => [
    i < 6 ? [i, 8] : i < 8 ? [i + 1, 8] : i === 8 ? [8, 7] : [8, 14 - i],
    i < 8 ? [8, size - 1 - i] : [size - 15 + i, 8],
  ];
  for (let i = 0; i < 15; i++) for (const [r, c] of formatSpots(i)) set(r, c, false);
  set(size - 8, 8, true);

  const bits = codewords(bytes, VERSIONS[version]).flatMap((byte) => [...byte.toString(2).padStart(8, "0")].map(Number));
  const spots = [];
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < size; i++)
      for (const c of [right, right - 1]) {
        const r = up ? size - 1 - i : i;
        if (!fixed[r][c]) spots.push([r, c]);
      }
  }

  const candidates = MASKS.map((mask, id) => {
    const grid = base.map((row) => [...row]);
    spots.forEach(([r, c], i) => (grid[r][c] = Boolean(bits[i]) !== mask(r, c)));
    let rest = id << 10; // error correction M is 00, followed by the mask number
    for (let bit = 14; bit >= 10; bit--) if ((rest >> bit) & 1) rest ^= 0x537 << (bit - 10);
    const format = ((id << 10) | rest) ^ 0x5412;
    for (let i = 0; i < 15; i++) for (const [r, c] of formatSpots(i)) grid[r][c] = Boolean((format >> i) & 1);
    return grid;
  });
  const scores = candidates.map(penalty);
  return candidates[scores.indexOf(Math.min(...scores))];
}

// The code as one SVG, with the quiet border scanners need.
function qrSvg(text, color = "#000") {
  const grid = qr(text);
  const size = grid.length + 8;
  // Neighboring dark squares become one bar.
  const bar = (row, c) => { let long = 0; while (row[c + long]) long++; return long; };
  const path = grid.flatMap((row, r) => row.map((dark, c) => (dark && !row[c - 1] ? `M${c + 4} ${r + 4}h${bar(row, c)}v1H${c + 4}z` : ""))).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${text}"><rect width="${size}" height="${size}" fill="#fff"/><path fill="${color}" d="${path}"/></svg>`;
}
