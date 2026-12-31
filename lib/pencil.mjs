// Marks drawn by hand, like the grease pencil on a photographer's contact sheet.
// A mark is a bundle of thin lines with gaps in them, because wax does not cover evenly. The same seed always gives the same mark.

const dice = (seed) => () => {
  seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) | 0;
  return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296;
};
const short = (n) => String(Math.round(n * 10) / 10);

// "at" gives the middle of the mark for t from 0 to 1. "wide" is how thick it is in the middle, in the units of the drawing.
function draw(at, { roll, wide, steps, lines }) {
  const spots = Array.from({ length: steps + 1 }, (_, i) => at(i / steps)), parts = [];
  for (let line = 0; line < lines; line++) {
    const side = line / (lines - 1) - 0.5, edge = Math.abs(side) * 2;
    let down = false, dry = 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, [ax, ay] = spots[Math.max(0, i - 1)], [bx, by] = spots[Math.min(steps, i + 1)], far = Math.hypot(bx - ax, by - ay) || 1;
      // The hand lands softly, presses, and lifts again.
      const press = Math.min(1, 0.45 + t * 7, 0.3 + (1 - t) * 5), off = side * wide * press + (roll() - 0.5) * wide * 0.12;
      if (dry) dry--; else if (roll() < 0.02 + edge * 0.1 + (t > 0.8 ? 0.06 : 0)) dry = 1 + Math.floor(roll() * 2);
      if (dry) { down = false; continue; }
      parts.push(`${down ? "L" : "M"}${short(spots[i][0] - ((by - ay) / far) * off)} ${short(spots[i][1] + ((bx - ax) / far) * off)}`);
      down = true;
    }
  }
  return parts.join("").replace(/M[^ML]+(?=M|$)/g, "");
}

// Around a square frame that reaches from 12 to 108 in a drawing of 120 by 120. The end misses the beginning, as it does by hand.
export function loop(seed) {
  const roll = dice(seed * 7919), start = -2.5 + roll() * 0.7, turn = (roll() < 0.3 ? -1 : 1) * (6.6 + roll() * 0.35), lean = (roll() - 0.5) * 0.1;
  const waves = [2, 3, 5].map((times) => [times, roll() * 6.3, (0.012 + roll() * 0.014) / Math.sqrt(times / 2)]);
  const at = (t) => {
    const a = start + turn * t, c = Math.cos(a), s = Math.sin(a);
    // Between a circle and a square: a quick hand cuts the corners.
    const far = 50.5 * (Math.abs(c) ** 3.1 + Math.abs(s) ** 3.1) ** (-1 / 3.1) * (1.045 - 0.075 * t + waves.reduce((sum, [times, from, high]) => sum + Math.sin(a * times + from) * high, 0));
    return [60 + far * (c * Math.cos(lean) - s * Math.sin(lean)), 60 + far * (c * Math.sin(lean) + s * Math.cos(lean))];
  };
  return draw(at, { roll, wide: 2.3, steps: 66, lines: 5 });
}

// Under a word, in a drawing of 200 by 12 that is stretched to the word.
export function underline(seed) {
  const roll = dice(seed * 104729), rise = (roll() - 0.35) * 2.6, bend = (roll() - 0.5) * 2.4, from = roll() * 6.3;
  return draw((t) => [1 + t * 198, 6.4 - rise * (t - 0.5) + Math.sin(t * 3.1) * bend + Math.sin(t * 9 + from) * 0.35], { roll, wide: 3.4, steps: 34, lines: 5 });
}

// The head a picture is still waiting for, as an art director sketches it on a layout: an egg, and the two lines that say where it looks.
// In a drawing of 120 by 160.
export function face(seed) {
  const roll = dice(seed * 6151), start = -2.2 + roll() * 0.9, turn = 6.9 + roll() * 0.6, lean = (roll() - 0.5) * 0.12, side = 7 + roll() * 5;
  const waves = [2, 3].map((times) => [times, roll() * 6.3, 0.01 + roll() * 0.014]);
  const egg = (t) => {
    const a = start + turn * t, far = 1.03 - 0.05 * t + waves.reduce((sum, [times, from, high]) => sum + Math.sin(a * times + from) * high, 0);
    // Narrower at the chin than at the top.
    const x = 47 * far * Math.cos(a) * (1 - 0.13 * Math.sin(a)), y = 66 * far * Math.sin(a);
    return [60 + x * Math.cos(lean) - y * Math.sin(lean), 80 + x * Math.sin(lean) + y * Math.cos(lean)];
  };
  const down = (t) => [60 + side * Math.sin(t * 3.14) - (t - 0.5) * 6 * lean, 20 + t * 118], across = (t) => [17 + t * 86, 82 + 7 * Math.sin(t * 3.14) + (t - 0.5) * 5];
  return [draw(egg, { roll, wide: 2.6, steps: 84, lines: 5 }), draw(down, { roll, wide: 1.5, steps: 22, lines: 3 }), draw(across, { roll, wide: 1.5, steps: 20, lines: 3 })].join("");
}
