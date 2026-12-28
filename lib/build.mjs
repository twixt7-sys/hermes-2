// Turns data/ and assets/ into website/index.html and the business card. Entries marked "draft" are left out.

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { qrSvg } from "./qr.mjs";
import { escape, website as page } from "./site.mjs";

const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree:wght@400;600&display=swap">';
const BROWSERS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

const when = (value, html) => (value ? html : "");

function markSvg(root) {
  const svg = readFileSync(join(root, "assets/brand/theria-solutions-mark.svg"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  return svg.replace("<svg ", '<svg aria-hidden="true" ').replace(/fill="#2A633A" stroke="#2A633A"/, 'class="mark-letter"');
}

function website(root, all) {
  const featured = all.projects.filter((project) => project.featured).sort((a, b) => a.featured - b.featured);
  const more = all.projects.filter((project) => project.more);
  const picks = featured.filter((project) => project.by_hand && project.hand_note);
  mkdirSync(join(root, "website/images"), { recursive: true });
  const image = (file) => {
    copyFileSync(join(root, file), join(root, "website/images", basename(file)));
    return `images/${basename(file)}`;
  };
  image("assets/brand/theria-solutions-mark.svg");
  copyFileSync(join(root, "website/images/theria-solutions-mark.svg"), join(root, "website/images/mark.svg"));
  rmSync(join(root, "website/images/theria-solutions-mark.svg"));
  // The attendance demo makes its codes in the browser with the same code that makes the card's.
  writeFileSync(join(root, "website/qr.js"), `// Made from lib/qr.mjs by "node hermes.mjs build".\n${readFileSync(join(root, "lib/qr.mjs"), "utf8").replace(/^export /gm, "")}`);
  // The picture people see when the link is shared.
  const share = existsSync(join(root, "assets/brand/share.png")) ? image("assets/brand/share.png") : "";
  return page({ ...all, featured, more, picks }, { mark: markSvg(root), image, share });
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
