// Turns data/ and assets/ into website/index.html and the business card. Entries marked "draft" are left out.

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { qrSvg } from "./qr.mjs";

const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree:wght@400;600&display=swap">';
const STEPS = [
  ["Interview", "We meet, and I look at how your business or office works now."],
  ["Find the problem", "We name the one thing worth fixing first."],
  ["Check the risks", "Cost, data, deadlines, and what could go wrong."],
  ["Agree on features", "You get a written proposal and decide what goes in."],
  ["Build", "You see progress along the way and can ask for changes."],
  ["Deliver and close", "I hand it over, show your team how to use it, and wrap up."],
];
const BROWSERS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

const escape = (text) => String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const when = (value, html) => (value ? html : "");
const paragraphs = (text) => String(text).split(/\n\s*\n/).map((part) => `<p>${escape(part)}</p>`).join("\n");

function markSvg(root) {
  const svg = readFileSync(join(root, "assets/brand/theria-solutions-mark.svg"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  return svg.replace("<svg ", '<svg aria-hidden="true" ').replace(/fill="#2A633A" stroke="#2A633A"/, 'class="mark-letter"');
}

function website(root, data) {
  const { profile, services, projects, links } = data;
  const brand = profile.business || profile.name;
  const linkedin = links.find((link) => link.name === "LinkedIn");
  const github = links.find((link) => link.name === "GitHub");
  const featured = projects.filter((project) => project.featured).sort((a, b) => a.featured - b.featured);
  const more = projects.filter((project) => project.more);
  const picks = featured.filter((project) => project.by_hand && project.answer);
  const dial = profile.phone?.replace(/[^+\d]/g, "");

  mkdirSync(join(root, "website/images"), { recursive: true });
  const image = (file) => {
    copyFileSync(join(root, file), join(root, "website/images", basename(file)));
    return `images/${basename(file)}`;
  };
  copyFileSync(join(root, "assets/brand/theria-solutions-mark.svg"), join(root, "website/images/mark.svg"));

  const corner = '<svg viewBox="0 0 88 160" preserveAspectRatio="none" aria-hidden="true"><path d="M80 8 L8 70 L8 152"/></svg>';
  const service = (item) => `
        <div>
          <h3>${escape(item.name)}</h3>
          <p>${escape(item.result)}</p>
          <p class="price">${item.price_to ? `${escape(item.price_from)} to ${escape(item.price_to.replace(/^PHP /, ""))}` : `From ${escape(item.price_from)}`}</p>
          <p class="time">${escape(item.time)}</p>
          ${when(item.includes?.length, `<ul>${(item.includes ?? []).map((entry) => `<li>${escape(entry)}</li>`).join("")}</ul>`)}
          ${when(item.excludes?.length, `<p class="not">Not included: ${escape((item.excludes ?? []).join(", ").toLowerCase().replace("apis", "APIs"))}.</p>`)}
        </div>`;
  const job = (project) => `
      <article class="job" id="${slug(project.name)}">
        <div>
          <h3>${escape(project.name)}</h3>
          <dl>
            <dt>My role</dt><dd>${escape(project.role)}</dd>
            <dt>Made for</dt><dd>${escape(project.for)}</dd>
            <dt>Built with</dt><dd>${escape(project.stack.join(", "))}</dd>
          </dl>
        </div>
        <div class="story">
          <p>${escape(project.summary)}</p>
          ${when(project.result, `<p class="result">${escape(project.result)}</p>`)}
          ${when(project.hard_part, `<p>The hard part: ${escape(project.hard_part?.replace(/^(?!React|QR)[A-Z]/, (c) => c.toLowerCase()))}</p>`)}
          ${when(project.demo || project.link, `<p>${[project.demo && `<a href="${escape(project.demo)}">Open ${escape(project.name)}</a>`, project.link && `<a href="${escape(project.link)}">See the code</a>`].filter(Boolean).join(" &nbsp; ")}</p>`)}
        </div>
        ${when(project.image, project.image && `<figure><img src="${escape(image(project.image))}" alt="${escape(project.image_alt)}" width="1440" height="900" loading="lazy"><figcaption>${escape(project.image_alt)}</figcaption></figure>`)}
      </article>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(brand)}: websites and business systems in ${escape(profile.location)}</title>
<meta name="description" content="${escape(profile.short_name)} builds websites and custom systems for small businesses, schools and startups in ${escape(profile.location)}.">
<link rel="icon" href="images/mark.svg" type="image/svg+xml">
${FONT.replace('rel="stylesheet"', `rel="stylesheet" media="print" onload="this.media='all'"`)}
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="wrap top">
  <a class="brand" href="#main">${markSvg(root)}<span>${escape(brand)}</span></a>
  <nav aria-label="Main"><a href="#services">Services</a><a href="#work">Work</a><a href="#contact">Contact</a></nav>
</header>
<main id="main">
  <div class="wrap opening">
    <div>
      <h1>Tell me what you still do by hand. I can build the help you need.</h1>
      <p>I'm ${escape(profile.short_name)}. I make websites and custom systems for small businesses, schools and startups.</p>
      <div class="actions">
        ${when(dial, `<a class="button" href="sms:${dial}">Text me about your project</a>`)}
        <a href="#services">See services and prices</a>
      </div>
    </div>
    <div class="frame">
      ${corner}
      <fieldset class="picker">
        <legend>Some of what I've already taken off people's hands</legend>
        ${picks.map((project, i) => `<label><input type="radio" name="pick" value="${i}"${i ? "" : " checked"}>${escape(project.by_hand)}</label>`).join("\n        ")}
      </fieldset>
      <div class="answer" aria-live="polite">
        ${picks.map((project, i) => `<div${i ? " hidden" : ""}><p>${escape(project.answer)}</p><a href="#${slug(project.name)}">${escape(project.name)}</a></div>`).join("\n        ")}
      </div>
      ${corner}
    </div>
  </div>

  <div class="band">
    <section class="wrap" id="services">
      <h2>Services and prices</h2>
      <div class="services">${services.map(service).join("")}
      </div>
      <p class="terms">You pay 25% to start, and three rounds of changes are included. Students, nonprofits and repeat clients can ask for a discount.</p>
    </section>
  </div>

  <section class="wrap" id="work">
    <h2>Work</h2>${featured.map(job).join("")}
    ${when(more.length, `<div class="more"><h3>Smaller projects</h3><ul>${more.map((project) => `<li><a href="${escape(project.link)}">${escape(project.name)}</a>: ${escape(project.summary)}</li>`).join("")}</ul></div>`)}
  </section>

  <div class="band">
    <section class="wrap">
      <h2>How a project runs</h2>
      <ol class="steps">${STEPS.map(([title, text]) => `<li><div><h3>${title}</h3><p>${text}</p></div></li>`).join("")}</ol>
    </section>
  </div>

  <section class="wrap about${profile.photo ? " with-photo" : ""}">
    <div><h2>About me</h2>${when(profile.photo, profile.photo && `<img src="${escape(image(profile.photo))}" alt="${escape(profile.short_name)}">`)}</div>
    <div>${paragraphs(profile.about)}</div>
  </section>

  <div class="band">
    <section class="wrap contact" id="contact">
      <h2>Tell me what's slowing you down</h2>
      ${when(dial, `<a class="phone" href="tel:${dial}">${escape(profile.phone)}</a>`)}
      <p>Text or call. ${escape(profile.hours)}, ${escape(profile.timezone)}.</p>
      ${when(profile.email, `<p><a href="mailto:${escape(profile.email)}">${escape(profile.email)}</a></p>`)}
      ${when(linkedin, `<p>You can also message me on <a href="${escape(linkedin?.url)}">LinkedIn</a>.</p>`)}
    </section>
  </div>
</main>
<footer class="wrap">
  <p>${escape(profile.name)}, ${escape(brand)}. ${escape(profile.location)}.${when(github, ` <a href="${escape(github?.url)}">GitHub</a>`)}</p>
</footer>
<script>
  const answers = document.querySelectorAll(".answer > div");
  const show = () => answers.forEach((answer, i) => (answer.hidden = i !== Number(document.querySelector(".picker :checked").value)));
  document.querySelector(".picker").addEventListener("change", show);
  show();
</script>
</body>
</html>
`.replace(/^[ \t]+$\n/gm, "");
}

function card(root, { profile, links }) {
  const linkedin = links.find((link) => link.name === "LinkedIn");
  const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const mark = markSvg(root);
  // 3.5 x 2 inches after cutting, with 1/8 inch extra on every side for the printer to trim.
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Business card: ${escape(profile.short_name)}</title>
${FONT}
<style>
  @page { size: 3.75in 2.25in; margin: 0; }
  * { box-sizing: border-box; margin: 0; }
  body { font: 400 8.5pt/1.45 "Bai Jamjuree", "Segoe UI", sans-serif; color: #1d2328; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .side { position: relative; width: 3.75in; height: 2.25in; padding: 0.32in; overflow: hidden; break-after: page; }
  .side:last-child { break-after: auto; }
  .front { background: #f3f5f6; display: flex; flex-direction: column; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 0.09in; font-weight: 600; font-size: 10pt; }
  .brand svg { height: 0.42in; }
  .mark-letter { fill: #2a633a; stroke: #2a633a; }
  h1 { font-size: 17pt; line-height: 1.1; font-weight: 600; letter-spacing: -0.01em; }
  .role { font-size: 9.5pt; color: #4d555b; }
  .back { background: #2a633a; color: #fff; display: grid; grid-template-columns: 1fr 1.05in; gap: 0.2in; align-items: center; }
  .back strong { display: block; font-size: 11.5pt; line-height: 1.25; margin-bottom: 0.09in; }
  .back p { overflow-wrap: anywhere; }
  .back .small { font-size: 6.8pt; line-height: 1.4; margin-top: 0.07in; }
  .code svg { display: block; width: 1.05in; height: 1.05in; }
  @media screen { body { background: #9aa2a8; padding: 0.4in; display: flex; flex-wrap: wrap; gap: 0.3in; } }
</style>
</head>
<body>
<div class="side front">
  <div class="brand">${mark}<span>${escape(profile.business)}</span></div>
  <div>
    <h1>${escape(profile.short_name)}</h1>
    <p class="role">${escape(profile.headline)}</p>
  </div>
</div>
<div class="side back">
  <div>
    <strong>Websites and custom systems for your business</strong>
    ${when(profile.phone, `<p>${escape(profile.phone)}</p>`)}
    ${when(profile.email, `<p>${escape(profile.email)}</p>`)}
    ${when(profile.website, `<p>${escape(bare(profile.website ?? ""))}</p>`)}
    ${when(linkedin, `<p class="small">${escape(bare(linkedin?.url ?? ""))}</p>`)}
  </div>
  ${when(profile.website, `<div class="code">${qrSvg(profile.website, "#1d2328")}</div>`)}
</div>
</body>
</html>
`;
}

// Prints the card with Chrome or Edge. Returns false when neither is installed or it fails.
function printPdf(from, to) {
  const browser = BROWSERS.find(existsSync);
  if (!browser) return false;
  const home = mkdtempSync(join(tmpdir(), "hermes-"));
  rmSync(to, { force: true });
  spawnSync(browser, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${home}`, "--no-pdf-header-footer", "--virtual-time-budget=8000", `--print-to-pdf=${to}`, pathToFileURL(from).href], { stdio: "ignore", timeout: 40000 });
  try {
    rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // The browser can hold its temporary folder for a moment. Windows clears it later.
  }
  return existsSync(to);
}

export function build(root, all) {
  const confirmed = (list) => list.filter((item) => !item.draft);
  const data = { profile: all.profile, services: confirmed(all.services), projects: confirmed(all.projects), links: confirmed(all.links) };
  for (const folder of ["website", "business-card"]) mkdirSync(join(root, folder), { recursive: true });
  writeFileSync(join(root, "website/index.html"), website(root, data));
  writeFileSync(join(root, "business-card/card.html"), card(root, data));
  return { pdf: printPdf(join(root, "business-card/card.html"), join(root, "business-card/card.pdf")) };
}
