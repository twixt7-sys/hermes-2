// Pieces that more than one part of the page uses.

import { qrSvg } from "../qr.mjs";
import { escape, when, words } from "../text.mjs";

// Every section opens the same way: its name, a line that draws itself, and one true fact about it.
export const head = (name, fact) => `<div class="head"><p class="label">${escape(name)}</p><i></i><p class="label">${words(fact)}</p></div>`;
// A fact without an answer yet says so itself. One that does not apply is left out by whoever makes the list.
export const facts = (list) => `<dl class="facts">${list.map(([name, value]) => `<div><dt class="label">${escape(name)}</dt><dd${when(!value, ' class="soon"')}>${words(value || "Figures to come")}</dd></div>`).join("")}</dl>`;
export const links = ({ demo, link }) => [demo && [/^https?:/.test(demo) ? "Open the app" : "Open the website", demo], link && ["See the code", link]].filter(Boolean).map(([name, url], i) => `<a class="button${i ? "" : " main"}" href="${escape(url)}">${name}</a>`).join(" ");

// What a part of the page goes through while you scroll: the names in a row, and one text at a time. Without scripts every text is there.
// "style" gives the button of part i a style of its own.
export const parts = (about, names, style) => `<div class="parts" role="group" aria-label="${escape(about)}" hidden>${names.map((name, i) => `<button type="button" aria-pressed="${!i}"${when(style, () => ` style="${style(i)}"`)}>${escape(name)}</button>`).join("")}</div>`;
export const tells = (list) => `<div class="tells">${list.map((html, i) => `<div class="tell${i ? "" : " on"}">${html}</div>`).join("")}</div>`;

// A square frame from a project, cut out of its own picture unless it brings one. The frame of the attendance system is the code itself.
export const cut = ({ icon, frame, image, screens, views }) => (icon === "code" ? null : frame ?? image ?? (screens ?? views)[0].file);
export const frame = (file, { picture, live }, load = "lazy") => (file ? `<img ${picture(file)} alt="" loading="${load}" decoding="async">` : `<span class="code">${qrSvg(live)}</span>`);

// Everything a project can show lies on top of each other, one slide for each part: a screen, three screens of a phone, the attendance code, a list of facts.
// "holds" is how many parts one slide has: the three screens of a phone stay, and light up one after the other.
export const slide = (html, { on, kind, holds } = {}) => `<div class="slide${when(kind, ` ${kind}`)}${when(on, " on")}"${when(holds, ` data-holds="${holds}"`)}>${html}</div>`;
const LAZY = ' loading="lazy" decoding="async"', tag = ({ sample, example }) => when(example || sample, `<span class="tag label">${example ? "Sample website" : "Sample data"}</span>`);
export function screens(project, { picture, live }, on) {
  const sign = tag(project);
  if (project.screens) return [slide(`${project.screens.map(({ file, alt }, i) => `<div class="phone${i ? "" : " on"}"><img ${picture(file)} alt="${escape(alt)}"${LAZY}></div>`).join("")}${sign}`, { on, kind: "reel", holds: project.screens.length })];
  const views = project.views ?? [{ file: project.image, phone: project.image_phone, alt: project.image_alt, size: project.size, size_phone: project.size_phone }];
  const all = views.map(({ file, phone, alt, size: [width, height], size_phone }, i) => slide(`<picture>${when(phone, () => `<source media="(max-width: 699px)" srcset="${picture(phone, true)}" width="${size_phone[0]}" height="${size_phone[1]}">`)}<img ${picture(file)} alt="${escape(alt)}"${LAZY}></picture>${sign}`, { on: on && !i, kind: height > width && "stand" }));
  if (project.icon === "code") all.push(slide(`<a class="code" href="#top" aria-label="Open the check-in page, like a phone that scanned the code">${qrSvg(live)}</a>
        <div class="status">
          <p class="label"><span class="aim">Scan</span><span class="tap">Tap</span> to check in</p>
          <p class="letters" aria-hidden="true" hidden></p>
          <div class="ticks" aria-hidden="true" hidden>${"<i></i>".repeat(7)}</div>
          <p class="next label" hidden>New code in <b>7</b></p>
        </div>`, { kind: "checkin" }));
  return all;
}
export const glass = (slides) => `<figure class="glass">${slides.join("\n      ")}</figure>`;
