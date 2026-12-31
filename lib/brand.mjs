// The logo and everything made from its frame. The website and the business card use the same drawings.

import { loop } from "./pencil.mjs";
import { escape } from "./text.mjs";

// The corners of the T, and of the two brackets around it
const T = [[82, 91], [210, 91], [195, 122], [153, 122], [153, 228], [123, 242], [123, 122], [67, 122]];
const BRACKETS = [[[104, 27], [31, 89], [31, 182]], [[171, 283], [244, 221], [244, 128]]];
const path = (points) => `M${points.map((point) => point.join(" ")).join("L")}`, LETTER_T = `${path(T)}Z`, BOX = 'viewBox="14 10 247 290"';

// The Theria mark: two violet brackets, the frame, around a T that has the color of the text.
export const MARK = `<svg class="mark" ${BOX} aria-hidden="true"><g class="frame">${BRACKETS.map((points, i) => `<path class="b${i + 1}" pathLength="1" d="${path(points)}"/>`).join("")}</g><path class="t" d="${LETTER_T}"/></svg>`;

// The opening. The logo is drawn in thin lines as far as the page has loaded, with the percentage below it. The T and both brackets are drawn at the same time.
// Every line of the logo is straight, so each one is a layer that only grows. The graphics card does that alone, and it stays smooth while the page is busy.
const drawn = (points, kind) => {
  const lines = points.slice(1).map(([x, y], i) => [points[i], Math.hypot(x - points[i][0], y - points[i][1]), Math.atan2(y - points[i][1], x - points[i][0])]), whole = lines.reduce((sum, [, long]) => sum + long, 0);
  let far = 0;
  return lines.map(([[x, y], long, turn]) => {
    const from = far / whole, to = (far += long) / whole;
    return `<i class="${kind}" data-from="${from.toFixed(4)}" data-to="${to.toFixed(4)}" style="--x:${x - 14};--y:${y - 10};--l:${long.toFixed(1)};rotate:${(turn * 180 / Math.PI).toFixed(2)}deg"></i>`;
  }).join("");
};
// "files" is how many programs and pictures the first screen needs. The page itself counts too, and so does what motion.js prepares before the first scroll.
export const gate = (files) => `<div class="gate" aria-hidden="true"><div class="gate-logo">${drawn([...T, T[0]], "t")}${BRACKETS.map((points) => drawn(points, "b")).join("")}${MARK}<p><span>0</span>%</p></div></div>
<script>
  document.fonts.load("500 13px Anybody").then(function () { document.documentElement.classList.add("named"); });
  // loading.came() says that one more thing is there. loading.draw() draws the logo up to any point, and says when it is done.
  var loading = (function (gate, all) {
    var lines = [].slice.call(gate.querySelectorAll("i")), number = gate.querySelector("span"), came = 0, due = 0, from = 0, goal = 0, moves = [], done = Promise.resolve();
    function eased(t) { return 1 - (1 - t) * (1 - t); }
    function now() { var clock = moves[0]; return clock ? from + (goal - from) * eased(Math.min(1, (clock.currentTime || 0) / clock.effect.getTiming().duration)) : 0; }
    function draw(to, time) {
      if (to === goal) return done;
      var old = moves, start = now();
      moves = lines.map(function (line) {
        var a = +line.dataset.from, b = +line.dataset.to, steps = [];
        for (var k = 0; k <= 24; k++) steps.push({ scale: Math.max(0, Math.min(1, (start + (to - start) * eased(k / 24) - a) / (b - a))) + " 1" });
        var move = line.animate(steps, { duration: time || 200 + 700 * Math.abs(to - start), fill: "both" });
        move.playbackRate = loading ? loading.speed : 1;
        return move;
      });
      from = start; goal = to;
      old.forEach(function (move) { move.cancel(); });
      return (done = moves[0].finished.then(function () { if (to === 1) number.textContent = 100; }, function () {}));
    }
    // The number is what is drawn, never more.
    function count() { if (goal && document.documentElement.classList.contains("opening")) { number.textContent = Math.round(now() * 100); requestAnimationFrame(count); } }
    // Many things can arrive at once. The logo is drawn on once for all of them.
    function step() { came++; if (!due) due = requestAnimationFrame(function () { due = 0; if (goal < 1) draw(Math.min(1, came / all)); }); }
    if (/(^| )opening( |$)/.test(document.documentElement.className) && !document.documentElement.classList.contains("brief")) { came = 1; draw(1 / all); count(); }
    document.addEventListener("load", function (event) { if (moves.length && event.target.matches("script, .film img, .figure img")) step(); }, true);
    return { speed: 1, came: step, draw: draw };
  })(document.querySelector(".gate"), ${files + 2});
</script>`;
// The last word of the business name has the color of the frame.
export const wordmark = (name) => escape(name).replace(/ (\S+)$/, " <b>$1</b>");
// The two brackets as corners. They stand around whatever is chosen.
export const corners = `<span class="corners" aria-hidden="true">${[1, 2].map((n) => `<svg class="c${n}" viewBox="0 0 106 188"><path d="M89.500 16.500 16.500 78.500v93"/></svg>`).join("")}</span>`;
// White circles drawn by hand, like on a photographer's contact sheet. They stand around the four frames he picked.
const LOOPS = [3, 11, 24, 37];
export const MARKS = `<svg width="0" height="0" class="defs" aria-hidden="true"><defs>${LOOPS.map((seed, i) => `<path id="loop-${i}" d="${loop(seed)}"/>`).join("")}</defs></svg>`;
export const ring = (i) => `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><use href="#loop-${i % LOOPS.length}"/></svg>`;
