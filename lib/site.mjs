// The website's HTML. Looks live in website/style.css and movement in website/site.js.
// The one rule of the design: outside the brackets, things are done by hand. Inside them, a system does it.

import { box, sheet, torn, underline, written } from "./pen.mjs";
import { stages } from "./stages.mjs";

export const escape = (text) => String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const when = (value, html) => (value ? (typeof html === "function" ? html() : html) : "");
const paragraphs = (text) => String(text).split(/\n\s*\n/).map((part) => `<p>${escape(part)}</p>`).join("\n");

const FONTS = [
  "https://fonts.googleapis.com/css2?family=Geologica:wght,SHRP@300..800,0..100&family=Over+the+Rainbow&display=swap",
  // Only the letter x: in Over the Rainbow it reads as a p, and "Twixt" needs a real one.
  "https://fonts.googleapis.com/css2?family=The+Girl+Next+Door&text=xX&display=swap",
];

// The headline in four parts, so it can break into two lines on a computer and four on a phone.
// The numbers are the typed widths (in ems), so the handwriting can take up exactly the same room.
const ASK = [[["Tell me", 3.25], ["what you", 4.248]], [["still do", 3.063], ["by hand.", 3.993]]];

const STEPS = [
  ["Interview", "We meet, and I look at how your business or office works now."],
  ["Find the problem", "We name the one thing worth fixing first."],
  ["Check the risks", "Cost, data, deadlines, and what could go wrong."],
  ["Agree on features", "You get a written proposal and decide what goes in."],
  ["Build", "You see progress along the way and can ask for changes."],
  ["Deliver and close", "I hand it over, show your team how to use it, and wrap up."],
];
const DEPOSIT = 0.25;

// A section with two sides: "paper" underneath, and the real content on a board that the brackets slide open.
export function opening({ paper, board }) {
  return `<div class="paper" aria-hidden="true">${paper}</div>
      <div class="cast"><i><b></b></i></div>
      <div class="hold"><div class="slide"><div class="board">${board}</div></div></div>
      <canvas class="steel first" aria-hidden="true"></canvas><canvas class="steel second" aria-hidden="true"></canvas>`;
}

function hero(data) {
  const { profile, picks } = data;
  const clock = { at: 0.25 };
  const typed = ASK.map((line) => `<span class="line">${line.map(([part]) => `<span class="part">${part}</span>`).join(" ")}</span>`).join(" ");
  const drawn = ASK.map((line) => `<span class="line">${line.map(([part, width]) => `<span class="part" style="--typed:${width}">${written(part, clock, 32000)}${part === "by hand." ? underline("by hand") : ""}</span>`).join(" ")}</span>`).join(" ");
  const intro = `I'm ${escape(profile.short_name)}. I make websites and custom systems for small businesses, schools and startups.`;

  const paper = `
        <div class="scene">
          <div class="ask writes">${drawn}</div>
          <div class="offer">
            <p class="lead">I can build the help you need.</p>
            <p class="intro">${intro}</p>
            <p class="actions"><a class="button" href="#contact" tabindex="-1">${box("cta", { fill: "pen", much: 3 })}<span>Write me a message</span></a> <a class="quiet" href="#work" tabindex="-1">Try what I've built</a></p>
          </div>
          <div class="chores">
            <p class="title">Every week, by hand:</p>
            <ul>${picks.map((project) => `<li><a href="#${slug(project.name)}" tabindex="-1"><span>${escape(project.by_hand)}</span><em>${escape(project.hand_note)}</em></a></li>`).join("")}</ul>
          </div>
        </div>`;
  const board = `
        <div class="scene">
          <h1 class="ask" id="ask">${typed}</h1>
          <div class="offer">
            <p class="lead">I can build the help you need.</p>
            <p class="intro">${intro}</p>
            <p class="actions"><a class="button" href="#contact"><span>Write me a message</span></a> <a class="quiet" href="#work">Try what I've built</a></p>
          </div>
          <div class="chores">
            <p class="title">Now handled by:</p>
            <ul>${picks.map((project) => `<li><a href="#${slug(project.name)}"><span>${escape(project.by_hand)}</span><em>${escape(project.name)}</em></a></li>`).join("")}</ul>
          </div>
        </div>`;
  return `<section class="hero opens" data-opens="hero" aria-labelledby="ask">
      ${opening({ paper, board })}
      <input class="reach" type="range" min="0" max="100" value="0" aria-label="Open the brackets over the handwritten page">
      ${torn("hero")}
    </section>`;
}

function work(data) {
  return `<section class="work" id="work" aria-labelledby="work-title">
      <div class="wrap work-head">
        <h2 id="work-title">Work you can try</h2>
        <p>Five systems that took over a job people did by hand. Scroll, and each paper version turns into the system that replaced it.</p>
      </div>
      ${data.featured.map((project, i) => job(project, i, data)).join("\n")}
    </section>`;
}

const links = (project, extra = "") => {
  const list = [when(project.demo, `<a href="${escape(project.demo)}">Open the live app</a>`), when(project.link, `<a href="${escape(project.link)}">See the code</a>`), extra].filter(Boolean);
  return list.length ? `<p class="links">${list.join(" ")}</p>` : "";
};

function job(project, i, data) {
  const id = slug(project.name), stage = stages[project.stage]?.(project);
  const fact = (name, text) => when(text, `<div><dt>${name}</dt><dd>${escape(text)}</dd></div>`);
  const shot = when(project.image, () => `<button type="button" class="linklike" data-shot="shot-${id}">See a real screenshot</button>`);
  return `<article class="job" id="${id}" aria-labelledby="${id}-name">
        <div class="wrap">
          <header class="job-head"><h3 id="${id}-name">${escape(project.name)}</h3><p>${escape(project.summary)}</p></header>
          ${stage ? `<div class="stage opens ${project.stage}" data-opens="stage">${opening(stage)}</div>
          <div class="job-bar">
            <fieldset class="flip"><legend class="sr">Which version to show</legend><label><input type="radio" name="flip-${i}" value="0"><span>By hand</span></label><label><input type="radio" name="flip-${i}" value="1" checked><span>With the system</span></label></fieldset>
            <p>A simplified demo with made-up data.</p>
          </div>` : ""}
          <dl class="facts">${fact("Made for", project.for)}${fact("My part", project.role)}${fact("The hard part", project.hard_part)}${fact("Result", project.result)}${fact("Built with", project.stack?.join(", "))}</dl>
          ${links(project, shot)}
        </div>
        ${when(project.image, () => `<dialog class="shot" id="shot-${id}" aria-label="${escape(project.name)} screenshot"><img src="${data.image(project.image)}" width="1440" height="900" loading="lazy" alt="${escape(project.image_alt)}"><form method="dialog"><p>${escape(project.image_alt)}</p><button class="button"><span>Close</span></button></form></dialog>`)}
      </article>`;
}

function smaller({ more }) {
  return when(more.length, () => `<section class="wrap smaller" aria-labelledby="smaller-title">
      <h2 id="smaller-title">Smaller projects</h2>
      <ul>${more.map((project) => `<li><h3><a href="${escape(project.link)}">${escape(project.name)}</a></h3><p>${escape(project.summary)}</p><p>${escape(project.for)}</p></li>`).join("")}</ul>
    </section>`);
}

const amount = (price) => Number(String(price).replace(/[^\d]/g, ""));
const peso = (number) => `\u20b1${Math.round(number).toLocaleString("en-US")}`;

function service(item) {
  const low = amount(item.price_from), high = item.price_to && amount(item.price_to), [first, final] = (item.time.match(/\d+/g) ?? []).map(Number);
  const down = [low, high].filter(Boolean).map((price) => peso(price * DEPOSIT)).join(" to ");
  const mark = '<svg class="grip" viewBox="-20 -20 113 195" aria-hidden="true"><path d="M73 0L0 62L0 155"/></svg>';
  const days = Array.from({ length: 30 }, (_, i) => i + 1).map((day) => `<i class="${day < first ? "before" : day <= final ? "ready" : "after"}" style="--d:${day}">${day === first ? mark : ""}${day === final ? mark.replace("grip", "grip last") : ""}${[1, first, final, 30].includes(day) ? `<b>${day}</b>` : ""}</i>`);
  return `<article class="price">
          <div class="what">
            <h3>${escape(item.name)}</h3>
            <p>${escape(item.result)}</p>
            ${when(item.includes?.length, () => `<ul>${item.includes.map((entry) => `<li>${escape(entry)}</li>`).join("")}</ul>`)}
            ${when(item.excludes?.length, () => `<p class="not">Not included: ${escape(item.excludes.join(", ").toLowerCase().replace("apis", "APIs"))}.</p>`)}
          </div>
          <div class="much">
            <p class="cost">${high ? `${peso(low)} <span>to ${peso(high)}</span>` : `<small>from</small> ${peso(low)}`}</p>
            <div class="days draws" aria-hidden="true">${days.join("")}</div>
            <p>Ready in ${escape(item.time)}. ${down} to start.</p>
          </div>
        </article>`;
}

function prices({ services }) {
  return `<section class="wrap prices" id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title">What it costs</h2>
      ${services.map(service).join("\n")}
      <p class="terms">You pay 25% to start, and three rounds of changes are included. Students, nonprofits and repeat clients can ask for a discount.</p>
    </section>`;
}

function process() {
  return `<section class="wrap process" aria-labelledby="process-title">
      <h2 id="process-title">How a project runs</h2>
      <svg class="defs" aria-hidden="true"><linearGradient id="steel" gradientUnits="userSpaceOnUse" x1="31" y1="25" x2="42" y2="38"><stop offset="0" stop-color="#6b7477"/><stop offset=".2" stop-color="#eef2f3"/><stop offset=".45" stop-color="#a7afb2"/><stop offset=".75" stop-color="#757e81"/><stop offset="1" stop-color="#454d50"/></linearGradient></svg>
      <ol class="steps draws">${STEPS.map(([title, text], i) => `<li style="--i:${i}"><svg viewBox="0 0 73 62" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62L73 0"/></svg><h3>${title}</h3><p>${text}</p>${title === "Agree on features" ? '<p class="pay">You pay 25% here, then I start.</p>' : ""}</li>`).join("")}</ol>
    </section>`;
}

function about({ profile, image }) {
  const name = profile.short_name.split(" ")[0];
  return `<section class="wrap about" aria-labelledby="about-title">
      ${profile.photo ? `<img class="photo" src="${escape(image(profile.photo))}" alt="${escape(profile.short_name)}">` : sheet("about", [["Hi, I'm", 170, 3], [name, Math.min(400, 1500 / name.length), 8, "name"]])}
      <div class="words"><h2 id="about-title">About me</h2>${paragraphs(profile.about)}</div>
    </section>`;
}

function contact({ profile, links: all }) {
  const linkedin = all.find((link) => link.name === "LinkedIn"), dial = profile.phone?.replace(/[^+\d]/g, ""), clock = { at: 0 };
  const lines = ["Tell me", "what's slowing", "you down."].map((line) => `<span>${written(line, clock, 22000)}</span>`).join("");
  return `<section class="contact" id="contact" aria-labelledby="contact-title">
      ${torn("contact")}
      <div class="wrap">
        <div class="write">
          <h2 id="contact-title"><span class="sr">Tell me what's slowing you down.</span><span class="draws writes-later" aria-hidden="true">${lines}</span></h2>
          <label for="message"><span>Write it like you'd say it:</span></label>
          <div class="field">${box("message", { much: 1.4 })}<textarea id="message" rows="5" placeholder="Every Friday I copy 200 names from paper into Excel..."></textarea></div>
        </div>
        <div class="send opens" data-opens="still">
          <div class="cast"><i><b></b></i></div>
          <div class="hold"><div class="slide"><div class="board"></div></div></div>
          <canvas class="steel first" aria-hidden="true"></canvas><canvas class="steel second" aria-hidden="true"></canvas>
          <div class="over">
            <p class="typed empty" data-typed aria-hidden="true">Your message shows up here, ready to send.</p>
            <p class="actions">${when(dial, `<a class="button" data-text href="sms:${dial}"><span>Text it to me</span></a>`)}${when(profile.email, `<a class="button" href="mailto:${escape(profile.email)}"><span>Email me</span></a>`)}<button type="button" class="chip" data-copy>Copy it instead</button></p>
            <p class="reachme">${when(dial, `<a class="phone" href="tel:${dial}">${escape(profile.phone)}</a>`)}<span>Text or call, ${escape(profile.hours?.replace(/^W/, "w"))}, ${escape(profile.timezone)}. <span data-clock></span></span>${when(linkedin, `<span>You can also message me on <a href="${escape(linkedin?.url)}">LinkedIn</a>.</span>`)}</p>
          </div>
        </div>
      </div>
      ${torn("end")}
    </section>`;
}

export function website(all, { mark, image, share }) {
  const data = { ...all, image }, { profile } = data;
  const brand = profile.business || profile.name, title = `${brand}: websites and business systems in ${profile.location}`;
  const description = `${profile.short_name} builds websites and custom systems for small businesses, schools and startups in ${profile.location}.`;
  const shared = { type: "website", url: profile.live, title, description, image: `${profile.live}${share}`, "image:width": 1200, "image:height": 630, "image:alt": "The words Tell me what you still do by hand. Half of them are handwritten on a yellow pad, half are typed on a green board." };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#fbeea0" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#dccc7c" media="(prefers-color-scheme: dark)">
${when(profile.live, () => `<link rel="canonical" href="${escape(profile.live)}">`)}
${when(profile.live && share, () => `${Object.entries(shared).map(([name, value]) => `<meta property="og:${name}" content="${escape(value)}">`).join("\n")}\n<meta name="twitter:card" content="summary_large_image">`)}
<link rel="icon" href="images/mark.svg" type="image/svg+xml">
<script>document.documentElement.classList.add("js")</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${FONTS.map((url) => `<link rel="stylesheet" href="${escape(url)}" media="print" onload="this.media='all'">`).join("\n")}
<link rel="stylesheet" href="style.css">
<script src="qr.js" defer></script>
<script src="steel.js" defer></script>
<script src="site.js" defer onerror="document.documentElement.classList.remove('js')"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="#main">${mark}<span>${escape(brand)}</span></a>
  <nav aria-label="Main"><a href="#work">Work</a><a href="#prices">Prices</a><a href="#contact">Contact</a></nav>
</header>
<main id="main">
    ${hero(data)}
    ${work(data)}
    ${smaller(data)}
    ${prices(data)}
    ${process()}
    ${about(data)}
    ${contact(data)}
</main>
<footer class="wrap foot"><p>${escape(profile.name)}, ${escape(brand)}. ${escape(profile.location)}.</p><p>${data.links.filter((link) => ["GitHub", "LinkedIn"].includes(link.name)).map((link) => `<a href="${escape(link.url)}">${escape(link.name)}</a>`).join(" ")}</p></footer>
<dialog class="ticket" id="ticket" aria-labelledby="ticket-title" autofocus><h2 id="ticket-title"></h2><p></p><form method="dialog"><button class="button" value="see"><span>See how it works</span></button> <button class="linklike" value="close">Close</button></form></dialog>
</body>
</html>
`.replace(/^[ \t]+$\n/gm, "");
}
