// The website's HTML. Looks live in website/style.css, movement in website/site.js, the metal in website/metal.js.
// The idea: everything he makes is held between the two silver brackets of the Theria mark. The rules are in DESIGN.md.

import { holding } from "./bracket.mjs";
import { qrSvg } from "./qr.mjs";

export const escape = (text) => String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const when = (value, html) => (value ? (typeof html === "function" ? html() : html) : "");
// A number stays on the same line as the word after it.
const words = (text) => escape(text).replace(/(\d[\d,%]*) (?=\S)/g, "$1&nbsp;");
const peso = (text) => String(text).replace(/^PHP\s*/, "₱");

// Only the letters a page needs, so the typeface is 35 KB instead of 180.
const LETTERS = encodeURIComponent([...Array(95)].map((_, i) => String.fromCharCode(32 + i)).join("") + "\u00a0’ñ₱");
export const FONTS = ["wdth,wght@125,800", "wght@400;600"].map((cut) => `https://fonts.googleapis.com/css2?family=Archivo:${cut}&display=swap&text=${LETTERS}`);

const LETTER_T = "M82 91L210 91L195 122L153 122L153 228L123 242L123 122L67 122Z";
// The two T's of the name are the T of the logo.
const tee = `<svg class="tee" viewBox="63.5 87.5 150 153"><path d="${LETTER_T}" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/></svg>`;
export const signed = (name) => `<span class="sr">${escape(name)}</span><span aria-hidden="true">${name.split(" ").map((word) => `<span class="word">${escape(word).replace(/^T/, tee)}</span>`).join(" ")}</span>`;

// Every icon comes from the thing it opens: the eye that follows you, the finance logo, the 5 on the rating form, a QR corner.
const icon = (box, shapes) => `<svg viewBox="0 0 ${box}" aria-hidden="true">${shapes}</svg>`;
const ICONS = {
  eye: icon("24 24", '<path d="M1.5 12C4.6 6.7 8 4.3 12 4.3s7.4 2.4 10.5 7.7c-3.1 5.3-6.5 7.7-10.5 7.7S4.6 17.3 1.5 12Z" fill="currentColor"/><circle class="pupil" cx="12" cy="12" r="4.1"/>'),
  finance: icon("275 310", '<g fill="none" stroke="currentColor" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"><path d="M104 27 31 89v93M171 283l73-62v-93"/></g><path d="M125 91h85l-15 31h-65v30h55l-15 31h-40v45l-30 14V112Z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/>'),
  rating: icon("24 24", '<circle cx="12" cy="12" r="10.5" fill="currentColor"/><path class="cut" d="M8.6 5.8h7v2.5h-4.5l-.2 1.6c.4-.2.9-.3 1.5-.3 2.4 0 4 1.6 4 4 0 2.7-1.9 4.5-4.7 4.5-1.3 0-2.5-.3-3.4-.9l.8-2.3c.7.4 1.5.7 2.3.7 1.2 0 2-.7 2-1.8s-.8-1.8-2.1-1.8c-.7 0-1.4.2-2 .5l-1.4-.7Z"/>'),
  code: icon("24 24", '<path d="M2.5 2.5h19v19h-19ZM6 6v12h12V6Z" fill="currentColor" fill-rule="evenodd"/><path d="M9 9h6v6H9Z" fill="currentColor"/>'),
  talk: icon("24 24", '<path d="M12 3C6.5 3 2 6.7 2 11.3c0 2.5 1.3 4.7 3.4 6.2L4.6 21.5l4.7-2.2c.9.2 1.8.3 2.7.3 5.5 0 10-3.7 10-8.3S17.5 3 12 3Z" fill="currentColor"/>'),
  lamp: icon("24 24", '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 2.5a9.5 9.5 0 0 1 0 19Z" fill="currentColor"/>'),
};

function dock({ featured, more }, mark) {
  const stop = (href, sign, name) => `<li><a href="#${href}"><i aria-hidden="true">${sign}</i><span><b>${escape(name)}</b></span></a></li>`;
  return `<nav class="dock" aria-label="Main">
  <a class="home" href="#top" aria-label="Theria Solutions, back to the top"><svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26.5" pathLength="100"/></svg>${mark}</a>
  <ul class="stops">
    ${featured.map((project) => stop(slug(project.short), ICONS[project.icon], project.short)).join("\n    ")}
    ${when(more.length, () => stop("more", `+${more.length}`, "More"))}
    ${stop("prices", "₱", "Prices")}
  </ul>
  <a class="talk" href="#contact" aria-label="Contact">${ICONS.talk}</a>
</nav>`;
}

const size = ([width, height]) => `width="${width}" height="${height}"`;
const shape = ([width, height]) => +(width / height).toFixed(4);

function hero({ profile, picture }, mark) {
  // Set "photo" in data/profile.json and the portrait takes the place of the logo.
  const held = profile.photo
    ? `<div class="frame portrait"><img class="lit" ${picture(profile.photo)} alt="Portrait of ${escape(profile.short_name)}" fetchpriority="high">${holding}</div>`
    : `<div class="frame mark">${mark}</div>`;
  return `<section class="scene hero" id="top" aria-labelledby="name">
  <p class="brand">${escape(profile.business)}</p>
  <button class="lamp" type="button" aria-label="Switch between dark and light">${ICONS.lamp}</button>
  <div class="room">${held}</div>
  <h1 class="name" id="name">${signed(profile.short_name)}</h1>
  <div class="foot"><p>${words(profile.line)}</p><p class="side">${escape(profile.location)}</p></div>
</section>`;
}

function shot(project, { picture, live }, eager) {
  const load = eager ? "" : ' loading="lazy"';
  if (project.icon === "code") return `<a class="frame code" href="#top" aria-label="Open the check-in page, like a phone that scanned the code"><span class="lit" role="img" aria-label="A QR code that changes every 7 seconds">${qrSvg(live)}</span>${holding}</a>`;
  if (project.screens) {
    const at = [0, -1, 1];
    return `<div class="frame phone trio" style="--ratio:${shape(project.size)}" role="group" aria-label="Screens of ${escape(project.short)}">${project.screens.map(({ file, alt }, i) => `<button type="button" data-at="${at[i]}" aria-pressed="${!i}"><img class="lit" ${picture(file)} alt="${escape(alt)}"${load}></button>`).join("")}${holding}</div>`;
  }
  const [width, height] = project.size, phone = project.image_phone;
  const image = `<img class="lit" ${picture(project.image)} alt="${escape(project.image_alt)}"${load}>`;
  return `<div class="frame ${width > height ? "wide" : "phone"}" style="--ratio:${shape(project.size)}">${phone ? `<picture><source media="(max-width: 699px)" srcset="${picture(phone, true)}" ${size(project.size_phone)}>${image}</picture>` : image}${holding}</div>`;
}

// Long names get smaller type, so they stay clear of the bracket on the right.
const fit = (name) => { const wide = [...name].reduce((sum, letter) => sum + (/[mwMW]/.test(letter) ? 1.05 : /[iljtfrI ]/.test(letter) ? 0.44 : 0.7), 0); return wide > 11.2 ? ` style="--fit:${(11.2 / wide).toFixed(3)}"` : ""; };

const about = (project) => {
  const link = project.demo ? ["Open the app", project.demo] : project.link ? ["See the code", project.link] : null;
  return `<p class="side"><span>${escape(project.part)}${when(project.sample, ", sample data")}</span>${when(link, () => ` <a href="${escape(link[1])}">${link[0]}</a>`)}</p>`;
};

function scene(project, data, first) {
  const id = slug(project.short), code = project.icon === "code";
  return `<section class="scene${code ? " apart" : ""}" id="${id}" aria-labelledby="${id}-name">
  <div class="room">${shot(project, data, first)}</div>
  <h2 class="name" id="${id}-name"${fit(project.short)}>${escape(project.short)}</h2>
  <div class="foot"><p${when(id === "knowingeye", " data-noticed")}>${code ? words(project.line).replace("Scan", '<span class="aim">Scan</span><span class="tap">Tap</span>') : words(project.line)}</p>${code ? `<p class="side"><span>${escape(project.part)}</span> <span class="next" hidden>New code in <b>7</b></span></p>` : about(project)}</div>
</section>`;
}

function others({ more, ...data }) {
  if (!more.length) return "";
  return `<section class="scene more" id="more" aria-labelledby="more-name">
  <h2 class="sr" id="more-name">Smaller projects</h2>
  ${tabs("Choose a project", "project", more.map((project) => project.short))}
  ${more.map((project, i) => `<article class="panel" data-panel="${i}" aria-labelledby="${slug(project.short)}-name">
    <div class="room">${shot(project, data)}</div>
    <h3 class="name" id="${slug(project.short)}-name"${fit(project.short)}>${escape(project.short)}</h3>
    <div class="foot"><p>${words(project.line)}</p>${about(project)}</div>
  </article>`).join("\n  ")}
</section>`;
}

// Which part shows for the chosen option. Plain CSS, so it also works with scripts switched off.
const choices = (scope, count, shown) => [...Array(count)].map((_, i) => `${scope}:has([value="${i}"]:checked) ${shown(i)}`).join(",\n");
const switches = (more, services) => `<style>
${choices(".more", more.length, (i) => `[data-panel="${i}"]`)} { display: flex; }
${choices(".prices", services.length, (i) => `[data-offer="${i}"]`)} { visibility: visible; }
${choices(".prices", services.length, (i) => `.on${i} path`)} { fill: var(--c); }
${choices(".prices", services.length, (i) => `text.on${i}`)} { opacity: 1; }
</style>`;

const tabs = (legend, name, options) => `<fieldset class="tabs"><legend class="sr">${legend}</legend>${options.map((option, i) => `<label><input type="radio" name="${name}" value="${i}"${i ? "" : " checked"}><span>${escape(option)}</span></label>`).join("")}</fieldset>`;

// A watch dial with 30 markers, one per day. The bright ones are when the work can be done.
function dial(ranges) {
  const shade = (n) => { const v = Math.round(255 * Math.min(1, Math.max(0.36, n))); return `rgb(${v} ${v} ${Math.min(255, v + 2)})`; };
  return `<svg class="markers" viewBox="-318 -318 636 636" aria-hidden="true">${[...Array(30)].map((_, i) => {
    const turn = (i + 1) * 12, a = ((turn - 90) * Math.PI) / 180, light = (Math.sin(a) * -0.62 - Math.cos(a) * -0.78) * -1, long = (i + 1) % 5 === 0;
    const top = long ? -286 : -280, end = long ? -226 : -238, wide = long ? 8 : 5.5;
    const held = ranges.map(([from, to], n) => (i + 1 >= from && i + 1 <= to ? `on${n}` : "")).filter(Boolean).join(" ");
    return `<g transform="rotate(${turn})" class="${held}" style="--i:${i}"><path d="M0 ${top}L${-wide} ${top + 5}V${end}L0 ${end + 5}Z" style="--c:${shade(0.74 + light * 0.3)}"/><path d="M0 ${top}L${wide} ${top + 5}V${end}L0 ${end + 5}Z" style="--c:${shade(0.74 - light * 0.3)}"/></g>`;
  }).join("")}${[...new Set(ranges.flat())].map((day) => {
    const a = (day * 12 * Math.PI) / 180, held = ranges.map((range, n) => (range.includes(day) ? `on${n}` : "")).filter(Boolean).join(" ");
    return `<text class="${held}" x="${(Math.sin(a) * 304).toFixed(1)}" y="${(-Math.cos(a) * 304).toFixed(1)}">${day}</text>`;
  }).join("")}</svg>`;
}

function prices({ services }) {
  if (!services.length) return "";
  const ranges = services.map((service) => service.time.match(/\d+/g).map(Number));
  return `<section class="scene apart prices" id="prices" aria-labelledby="prices-name">
  <div class="room"><div class="frame dial">${dial(ranges)}
    ${services.map((service, i) => `<p class="offer" data-offer="${i}">${service.price_to ? "" : "from "}<strong>${escape(peso(service.price_from))}</strong>${when(service.price_to, () => `to ${escape(peso(service.price_to))}, `)}in ${words(service.time)}</p>`).join("\n    ")}
    ${tabs("What do you need?", "offer", services.map((service) => service.short))}${holding}</div></div>
  <h2 class="name" id="prices-name">Prices</h2>
  <div class="foot"><p>25% to start. Three rounds of changes.</p><p class="side">Less for students, nonprofits and repeat clients.</p></div>
</section>`;
}

function contact({ profile, links }) {
  const number = profile.phone.replace(/[^+\d]/g, ""), message = encodeURIComponent(`Hi ${profile.call_me}, I need help with `);
  const [first, last] = [profile.phone.slice(0, 7), profile.phone.slice(8)];
  return `<section class="scene contact" id="contact" aria-labelledby="contact-name">
  <div class="frame whole">
    <p>${words(profile.now)}</p>
    <h2 class="number" id="contact-name"><span class="sr">Contact </span><a href="tel:${number}"><span>${escape(first)}</span> <span>${escape(last)}</span></a></h2>
    <p class="ways"><a class="key" href="sms:${number}?&amp;body=${message}">Text me</a> <a href="tel:${number}">Call</a> <button type="button" data-copy="${escape(profile.phone)}" hidden>Copy</button></p>${holding}
  </div>
  <div class="foot"><p>${words(profile.reach)}</p><p class="side">${links.filter((link) => ["LinkedIn", "GitHub"].includes(link.name)).reverse().map((link) => `<a href="${escape(link.url)}" rel="me">${escape(link.name)}</a>`).join(" ")}</p></div>
</section>`;
}

export function website(all, { mark, picture, share }) {
  const data = { ...all, picture, live: all.profile.live }, { profile, featured, links } = data;
  const title = `${profile.short_name}, ${profile.headline.toLowerCase()} in ${profile.location}`;
  const shared = { type: "website", url: profile.live, title: `${profile.short_name}, ${profile.business}`, description: profile.line, image: `${profile.live}${share}`, "image:width": 1200, "image:height": 630, "image:alt": `The silver and white ${profile.business} logo above the name ${profile.short_name}, on black.` };
  const person = { "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: profile.headline, url: profile.live, worksFor: { "@type": "Organization", name: profile.business }, address: { "@type": "PostalAddress", addressRegion: "Davao de Oro", addressCountry: "PH" }, sameAs: links.map((link) => link.url) };
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(title)}</title>
<meta name="description" content="${escape(profile.line)}">
<meta name="theme-color" content="#000000">
${when(profile.live, () => `<link rel="canonical" href="${escape(profile.live)}">`)}
${when(profile.live && share, () => `${Object.entries(shared).map(([name, value]) => `<meta property="og:${name}" content="${escape(value)}">`).join("\n")}\n<meta name="twitter:card" content="summary_large_image">`)}
<link rel="icon" href="images/tile.svg" type="image/svg+xml">
<script>
  // Dark unless this visitor chose light before.
  (function (root) {
    root.classList.add("js");
    try { if (localStorage.theme === "light") { root.dataset.theme = "light"; document.querySelector("[name=theme-color]").content = "#c6c9cd"; } } catch (e) {}
  })(document.documentElement);
</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${FONTS.map((url) => `<link rel="stylesheet" href="${escape(url)}" media="print" onload="this.media='all'">`).join("\n")}
<noscript>${FONTS.map((url) => `<link rel="stylesheet" href="${escape(url)}">`).join("")}</noscript>
<link rel="stylesheet" href="style.css">
${switches(data.more, data.services)}
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>
<script src="qr.js" defer></script>
<script src="metal.js" defer></script>
<script src="site.js" defer onerror="document.documentElement.classList.remove('js')"></script>
</head>
<body>
<a class="skip" href="#${slug(featured[0].short)}">Skip to the work</a>
${dock(data, mark)}
<main>
${hero(data, mark)}
${featured.map((project, i) => scene(project, data, !i)).join("\n")}
${others(data)}
${prices(data)}
${contact(data)}
</main>
<dialog class="ticket" aria-labelledby="ticket-name"><h2 class="name" id="ticket-name"></h2><p></p><form method="dialog"><button>Close</button></form></dialog>
</body>
</html>
`.replace(/^[ \t]+$\n/gm, "");
}
