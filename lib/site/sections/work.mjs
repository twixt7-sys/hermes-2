// How he works: a path from the first talk to the time after delivery. Every step says what he does, what the client does, and what he promises there.
// The path climbs along the slant of the logo, like every cut corner here. On a wide window all steps stand next to each other under it.
// On a narrow one the names lie on it, and one step at a time stands below.

import { corners } from "../../brand.mjs";
import { escape, mistake, when, words } from "../../text.mjs";
import { head, parts } from "../pieces.mjs";

const THICK = 3;
// The upper edge of the panel: level, up along the slant, level again. "starts" says where each step begins, in percent. The last step lies as high as the one before, because then the work is done.
// "corner" is how much is cut off at the lower end of it.
// Gives three shapes: "out" is the whole panel, "in" is what is left inside a line of one pixel, and "band" is the violet line on the edge.
// Moved down by t and to the right by 0.367t, the edge has the same distance to itself everywhere.
function shapes(name, starts, corner) {
  const px = (n) => (n ? ` ${n < 0 ? "-" : "+"} ${Math.abs(+n.toFixed(2))}px` : ""), up = (i) => Math.max(0, starts.length - 2 - i), high = (i, t) => `calc(${up(i)} * var(--rise)${px(t) || " + 0px"})`;
  const edge = (t, left = 0) => [`${left}px ${high(0, corner + t * 0.41)}`, `${corner + t * 0.41}px ${high(0, t)}`, ...starts.slice(1).flatMap((at, i) => (up(i) === up(i + 1) ? [] : [`calc(${at}% - var(--run)${px(t * 0.367)}) ${high(i, t)}`, `calc(${at}%${px(t * 0.367) || " + 0px"}) ${high(i + 1, t)}`]))];
  const panel = (t) => [...edge(t, t), `calc(100% - ${t}px) ${t}px`, `calc(100% - ${t}px) calc(100% - ${24 + t * 0.41}px)`, `calc(100% - ${24 + t * 0.41}px) calc(100% - ${t}px)`, `${t}px calc(100% - ${t}px)`];
  return Object.entries({ out: panel(0), in: panel(1), band: [...edge(0), "100% 0px", `100% ${THICK}px`, ...edge(THICK).reverse()] }).map(([key, points]) => `--${name}-${key}: polygon(${points.join(", ")})`).join("; ");
}

const quote = ({ from, says, name, role }) => (says
  ? `<figure class="quote"><blockquote>${escape(says)}</blockquote><figcaption><b>${escape(name || from)}</b>${name ? `<span>${escape(role || from)}</span>` : ""}</figcaption>${corners}</figure>`
  : `<p class="quote soon"><span class="label">Quote to come</span> <span>${escape(from)}</span></p>`);

function html({ steps, terms, quotes }) {
  const lost = terms.find(({ step }) => !steps.some(({ name }) => name === step));
  if (lost) throw mistake(`data/terms.json (${lost.name}): "${lost.step}" is not the name of a step in data/steps.json.`);
  // The line through the whole page lies between building and delivery: two thirds of the steps are left of it.
  const all = steps.length, before = Math.round((all * 2) / 3), wide = steps.map((_, i) => (i < before ? 62.5 / before : 37.5 / (all - before))), begins = wide.map((_, i) => +wide.slice(0, i).reduce((sum, n) => sum + n, 0).toFixed(3));
  const kept = (step) => terms.filter((term) => term.step === step);
  return `<section class="section" id="how-i-work" aria-labelledby="how-i-work-name">
  <div class="act"><div class="held">
  ${head("How I work", "All of it in writing")}
  <h2 class="title" id="how-i-work-name">From the first talk<br>to delivery.</h2>
  <div class="way" data-core style="--all: ${all}; --columns: ${wide.map((n) => `${n}fr`).join(" ")}; ${shapes("small", steps.map((_, i) => +((i * 100) / all).toFixed(3)), 12)}; ${shapes("wide", begins, 24)}">
    <span class="walk" aria-hidden="true"><i></i></span>
    ${parts("Steps", steps.map(({ name }) => name), (i) => `--up: ${Math.max(0, all - 2 - i)}`)}
    <ol class="stages">${steps.map(({ name, says, you }, i) => `<li class="stage-of${when(!i, " on")}${when(i === before, " due")}" style="--up: ${Math.max(0, all - 2 - i)}">
      <div><h3>${escape(name)}</h3><p>${words(says)}</p><p class="you">${words(you)}</p></div>
      ${when(kept(name).length, () => `<dl class="kept">${kept(name).map((term) => `<div><dt class="label">${escape(term.name)}</dt><dd>${words(term.says)}</dd></div>`).join("")}</dl>`)}
    </li>`).join("\n    ")}</ol>
    ${when(quotes.length, () => `<div class="heard">${quotes.map(quote).join("")}</div>`)}
  </div>
  </div></div>
</section>`;
}

export default { id: "how-i-work", name: "How I work", shown: ({ steps }) => steps.length, html };
