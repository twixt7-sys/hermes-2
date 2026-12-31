// The business card: a page that Chrome or Edge prints as a PDF.

import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MARK, MARKS, ring, wordmark } from "./brand.mjs";
import { browse } from "./browser.mjs";
import { qrSvg } from "./qr.mjs";
import { escape, mistake, when } from "./text.mjs";

// The card is printed once, on this computer. It gets its typefaces from Google, with only the letters it needs.
const LETTERS = encodeURIComponent([...Array(95)].map((_, i) => String.fromCharCode(32 + i)).join("") + "\u00a0’ñ₱");
const FONTS = ["Anybody:wdth,wght@74,800;112,800", "Onest:wght@600"].map((family) => `https://fonts.googleapis.com/css2?family=${family}&display=swap&text=${LETTERS}`);
// The film on both sides of the business card. The second frame gets the white circle, and on the back that one is the code.
const CARD_FILM = [["aquavision-weather", "theria-finance-ring", "alaga-dog", "theria-finance-spending"], ["theria-finance-month", "", "aquavision-ponds"]];

// The front is the first screen of the website: the logo, his name, his photo and the film. The back holds the details.
function card({ profile }) {
  const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const film = (names, circle) => `<div class="film" aria-hidden="true">${names.map((name, i) => `<span class="cell${when(i === 1, " on")}">${name ? `<img src="../assets/frames/${name}.webp" alt="">` : when(profile.website, `<span class="code">${qrSvg(profile.website, "#000")}</span>`)}${when(i === 1, ring(circle))}</span>`).join("")}</div>`;
  const lockup = `<p class="lockup">${MARK}<span>${wordmark(profile.business)}</span></p>`;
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
  body { font: 600 7.5pt/10pt Onest, Arial, sans-serif; color: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* "contain" keeps what runs over the edge on its own page. */
  .side { position: relative; width: 3.75in; height: 2.25in; background: #101010 url("../assets/brand/liquid.webp") 50% 50% / cover; overflow: hidden; contain: size; break-after: page; }
  .back { background: #150c28 url("../assets/brand/silk.webp") 50% 50% / cover; break-after: auto; }
  .defs, .side > * { position: absolute; }
  .lockup, h1, .line, .roles, .reach { left: 0.35in; }
  .lockup { top: 0.31in; display: flex; align-items: center; gap: 0.075in; font: 800 8.5pt/1 Anybody, Arial, sans-serif; font-stretch: 112%; letter-spacing: -0.01em; white-space: nowrap; }
  .lockup b { font-weight: inherit; color: #a47dff; }
  .mark { width: 0.2in; height: 0.235in; overflow: visible; }
  .mark .frame { fill: none; stroke: #7c3cff; stroke-width: 33; stroke-linecap: round; stroke-linejoin: round; }
  .mark .t { fill: #fff; stroke: #fff; stroke-width: 7; stroke-linejoin: round; }
  h1 { bottom: 0.79in; margin-left: -0.01in; font: 800 30pt/0.86 Anybody, Arial, sans-serif; font-stretch: 74%; letter-spacing: -0.02em; }
  h1 span { display: block; }
  .line { bottom: 0.32in; width: 1.35in; text-wrap: balance; }
  .him { bottom: 0; left: 1.72in; height: 1.98in; }
  .film { top: -0.2in; right: 0.32in; display: grid; gap: 0.05in; padding: 0 0.07in; background: #050505; }
  .cell { position: relative; display: block; width: 0.66in; height: 0.66in; }
  .cell img { display: block; width: 100%; height: 100%; }
  .cell:not(.on) img { filter: grayscale(1) brightness(0.5); }
  .ring { position: absolute; inset: -14%; width: 128%; height: 128%; fill: none; stroke: #fff; stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
  .back .lockup { font-size: 9.5pt; }
  .back .mark { width: 0.24in; height: 0.282in; }
  .roles { bottom: 0.85in; line-height: 10.5pt; color: #cfc0ff; }
  .reach { bottom: 0.32in; font-size: 9pt; line-height: 12.5pt; font-variant-numeric: tabular-nums; }
  .back .film { top: -0.52in; right: 0.3in; gap: 0.09in; }
  .back .cell { width: 1.03in; height: 1.03in; }
  .back .ring { inset: -9%; width: 118%; height: 118%; }
  .code { position: absolute; inset: 9%; }
  .code svg { display: block; width: 100%; height: 100%; }
  @media screen { body { background: #4b4d50; padding: 0.4in; display: flex; flex-wrap: wrap; gap: 0.3in; } }
</style>
</head>
<body>
${MARKS}
<div class="side front">
  ${film(CARD_FILM[0], 2)}
  ${when(profile.photo, `<img class="him" src="../${escape(profile.photo)}" alt="${escape(profile.short_name)} in a black suit">`)}
  ${lockup}
  <h1>${profile.short_name.split(" ").map((word) => `<span>${escape(word)}</span>`).join(" ")}</h1>
  <p class="line">${escape(profile.line)}</p>
</div>
<div class="side back">
  ${film(CARD_FILM[1], 3)}
  ${lockup}
  <p class="roles">${profile.roles.map(escape).join("<br>")}</p>
  <p class="reach">${[profile.phone, profile.email, profile.website && bare(profile.website)].filter(Boolean).map(escape).join("<br>")}</p>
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

// Writes the card. The result is true, or a promise that says if it could be printed.
export function buildCard(root, data) {
  const page = join(root, "business-card/card.html"), pdf = join(root, "business-card/card.pdf"), text = card(data);
  // The card is only printed again when it changed, or one of its pictures did.
  const pictures = [...text.matchAll(/(?:src=|url\()"\.\.\/([^"]+)"/g)].map(([, file]) => join(root, file)), lost = pictures.find((file) => !existsSync(file));
  if (lost) throw mistake(`${lost} does not exist. The business card needs it.`);
  const same = existsSync(page) && existsSync(pdf) && readFileSync(page, "utf8") === text && statSync(pdf).mtimeMs > Math.max(...pictures.map((file) => statSync(file).mtimeMs));
  if (!same) writeFileSync(page, text);
  return same || printPdf(page, pdf);
}
