// Turns data/ and assets/ into website/index.html and the business card. Entries marked "draft" are left out.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { browse } from "./browser.mjs";
import { dimensions } from "./picture.mjs";
import { qrSvg } from "./qr.mjs";
import { escape, FONTS, signed, website as page } from "./site.mjs";

const FRONT = "assets/brand/card-front.png";
const when = (value, html) => (value ? html : "");
const markSvg = (root) => readFileSync(join(root, "assets/brand/theria-solutions-mark.svg"), "utf8").replace(/<!--[\s\S]*?-->/g, "").replace("<svg ", '<svg class="logo" aria-hidden="true" ').replace(/\s*\n\s*/g, "");

function website(root, all) {
  const images = join(root, "website/images"), used = new Set();
  mkdirSync(images, { recursive: true });
  const copy = (file, name = basename(file)) => {
    const from = join(root, file), to = join(images, name);
    // Files that did not change are left alone. Windows refuses to replace one that another program has open.
    if (!existsSync(to) || !readFileSync(from).equals(readFileSync(to))) copyFileSync(from, to);
    used.add(name);
    return `images/${name}`;
  };
  // A picture's address and size, ready for an <img> tag. The size stops the page from jumping while it loads.
  const picture = (file, bare) => {
    if (bare) return copy(file);
    const [width, height] = dimensions(readFileSync(join(root, file)));
    return `src="${copy(file)}" width="${width}" height="${height}"`;
  };
  const size = (file) => file && dimensions(readFileSync(join(root, file)));
  const measured = (project) => ({ ...project, size: size(project.screens?.[0].file ?? project.image), size_phone: size(project.image_phone) });
  const featured = all.projects.filter((project) => project.featured).sort((a, b) => a.featured - b.featured).map(measured);
  const more = all.projects.filter((project) => project.more).map(measured);
  // The attendance code is made in the browser with the same program that makes the card's.
  writeFileSync(join(root, "website/qr.js"), `// Made from lib/qr.mjs by "node hermes.mjs build".\n${readFileSync(join(root, "lib/qr.mjs"), "utf8").replace(/^export /gm, "")}`);
  copy("assets/brand/theria-solutions-tile.svg", "tile.svg");
  // The picture people see when the link is shared.
  const share = existsSync(join(root, "assets/brand/share.png")) ? copy("assets/brand/share.png") : "";
  const html = page({ ...all, featured, more }, { mark: markSvg(root), picture, share });
  return { html, unused: readdirSync(images).filter((name) => !used.has(name)) };
}

// The front is the logo stretched to the size of the card: the brackets hold its corners. The back holds the details.
function card({ profile }) {
  const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  // 3.5 x 2 inches after cutting, with 1/8 inch extra on every side for the printer to trim.
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Business card: ${escape(profile.short_name)}</title>
${FONTS.map((url) => `<link rel="stylesheet" href="${escape(url)}">`).join("")}
<style>
  @page { size: 3.75in 2.25in; margin: 0; }
  * { box-sizing: border-box; margin: 0; }
  body { font: 400 8pt/11pt Archivo, Arial, sans-serif; color: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .side { position: relative; width: 3.75in; height: 2.25in; background: #000; overflow: hidden; break-after: page; }
  .side:last-child { break-after: auto; }
  .front img { display: block; width: 100%; height: 100%; }
  .back { display: grid; grid-template-columns: 1fr 1.05in; column-gap: 0.25in; padding: 0.35in; }
  .text { display: flex; flex-direction: column; justify-content: space-between; }
  h1 { font-size: 21pt; line-height: 0.92; font-weight: 800; font-stretch: 125%; letter-spacing: -0.03em; }
  .word { display: block; }
  .tee { display: inline-block; height: 0.7em; margin-right: 0.012em; vertical-align: -0.008em; overflow: visible; }
  .sr { position: absolute; clip-path: inset(50%); }
  .line { max-width: 24ch; margin-top: 7pt; color: #c6c9cd; }
  .reach { font-weight: 600; font-size: 9pt; line-height: 12.5pt; font-variant-numeric: tabular-nums; }
  .right { display: flex; flex-direction: column; justify-content: space-between; }
  .business { text-align: right; font-weight: 600; }
  .code { width: 1.05in; height: 1.05in; }
  .code svg { --s: 0.0017in; display: block; width: 100%; height: 100%; clip-path: polygon(0 calc(var(--s) * 62), calc(var(--s) * 73) 0, 100% 0, 100% calc(100% - var(--s) * 62), calc(100% - var(--s) * 73) 100%, 0 100%); }
  @media screen { body { background: #4b4d50; padding: 0.4in; display: flex; flex-wrap: wrap; gap: 0.3in; } }
</style>
</head>
<body>
<div class="side front"><img src="../${FRONT}" alt="The ${escape(profile.business)} logo: two silver brackets and a white T"></div>
<div class="side back">
  <div class="text">
    <div><h1>${signed(profile.short_name)}</h1><p class="line">${escape(profile.line)}</p></div>
    <p class="reach">${[profile.phone, profile.email, profile.website && bare(profile.website)].filter(Boolean).map(escape).join("<br>")}</p>
  </div>
  <div class="right">
    <p class="business">${escape(profile.business)}</p>
    ${when(profile.website, `<div class="code">${qrSvg(profile.website, "#000")}</div>`)}
  </div>
</div>
</body>
</html>
`;
}

// Prints the card with Chrome or Edge. The result is false when neither is installed or it fails.
async function printPdf(from, to) {
  rmSync(to, { force: true });
  await browse(from, ["--no-pdf-header-footer", "--virtual-time-budget=8000", `--print-to-pdf=${to}`], /bytes written to file/);
  return existsSync(to);
}

// Everything is written when this returns, except the PDF: "pdf" is true, or a promise that says if it worked.
export function build(root, all) {
  const confirmed = (list) => list.filter((item) => !item.draft);
  const data = { profile: all.profile, services: confirmed(all.services), projects: confirmed(all.projects), links: confirmed(all.links) };
  for (const folder of ["website", "business-card"]) mkdirSync(join(root, folder), { recursive: true });
  const { html, unused } = website(root, data);
  writeFileSync(join(root, "website/index.html"), html);
  const page = join(root, "business-card/card.html"), pdf = join(root, "business-card/card.pdf"), text = card(data);
  // The card is only printed again when it changed.
  const same = existsSync(page) && existsSync(pdf) && readFileSync(page, "utf8") === text && statSync(pdf).mtimeMs > statSync(join(root, FRONT)).mtimeMs;
  if (!same) writeFileSync(page, text);
  return { unused, pdf: same || printPdf(page, pdf) };
}
