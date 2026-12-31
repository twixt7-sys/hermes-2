// Turns data/ and assets/ into the website and the business card. Entries marked "draft" are left out.
// "compose" works out every file and writes nothing. "build" writes them. The checks compose too, to see if website/ is up to date.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { buildCard } from "./card.mjs";
import { confirmed } from "./data.mjs";
import { dimensions } from "./picture.mjs";
import { website as page } from "./site/page.mjs";
import { stylesheet } from "./site/styles/index.mjs";
import { mistake } from "./text.mjs";

// Pictures the pages use without data/ naming them: the icon, and the surfaces of the buttons in the dark version and the light one.
const BRAND = { "theria-solutions-tile.svg": "tile.svg", "metal.webp": "", "steel.webp": "", "steel-light.webp": "" };

// The files of the website, as { "index.html": its content, … }. What stands in website/ by hand (site.js, motion.js, scenes.js, fonts, vendor, samples) is not in here.
// The page says when it was made, and shows the years up to then, so the same data and the same "now" always make the same files.
export function compose(root, data = confirmed(root), now = new Date()) {
  const files = {}, sources = {}, read = (file) => readFileSync(join(root, file));
  const copy = (file, name = basename(file), folder = "images/") => {
    const to = folder + name;
    if ((sources[to] ?? file) !== file) throw mistake(`Two pictures are called ${name}: ${sources[to]} and ${file}. Rename one of them.`);
    if (!existsSync(join(root, file))) throw mistake(`${file} does not exist. One of the files in data/ points to it.`);
    sources[to] = file;
    files[to] ??= read(file);
    return to;
  };
  // A picture's address and size, ready for an <img> tag. The size stops the page from jumping while it loads.
  const picture = (file, bare) => {
    const to = copy(file);
    if (bare) return to;
    const [width, height] = dimensions(files[to]);
    return `src="${to}" width="${width}" height="${height}"`;
  };
  const size = (file) => file && dimensions(read(file)), sized = (view) => ({ ...view, size: size(view.file), size_phone: size(view.phone) });
  const measured = (project) => ({ ...project, views: project.views?.map(sized), size: size((project.screens ?? project.views)?.[0].file ?? project.image), size_phone: size(project.image_phone) });
  const featured = data.projects.filter((project) => project.featured).sort((a, b) => a.featured - b.featured).map(measured), more = data.projects.filter((project) => project.more).map(measured);

  for (const [file, name] of Object.entries(BRAND)) copy(`assets/brand/${file}`, name || file);
  // The picture people see when the link is shared, and the CV, which gets a download button as soon as data/profile.json says where it is.
  const share = existsSync(join(root, "assets/brand/share.png")) ? copy("assets/brand/share.png") : "", cv = data.profile.cv && copy(data.profile.cv, undefined, "");
  files["index.html"] = page({ ...data, featured, more }, { picture, share, cv, now });
  files["style.css"] = `/* Made from lib/site/styles/ by "node hermes.mjs build". Change it there. */\n${stylesheet()}`;
  // The attendance code is made in the browser with the same program that makes the card's.
  files["qr.js"] = `// Made from lib/qr.mjs by "node hermes.mjs build".\n${read("lib/qr.mjs").toString().replace(/^export /gm, "")}`;
  return files;
}

// The month in which website/ was built, as the page says it. A page does not get old because a new year begins.
function built(root) {
  const page = join(root, "website/index.html"), month = existsSync(page) && /<dt>Updated<\/dt><dd>(\w+ \d{4})</.exec(readFileSync(page, "utf8"))?.[1];
  return month ? new Date(`15 ${month}`) : new Date();
}
// Git may change how lines end. That does not make a file old either.
const plain = (content) => (typeof content === "string" ? content : content.toString("latin1")).replace(/\r\n/g, "\n");
// The files in website/ that are missing, or not what "compose" makes from this data.
export const outdated = (root, data = confirmed(root)) => Object.entries(compose(root, data, built(root))).filter(([name, content]) => {
  const at = join(root, "website", name);
  return !existsSync(at) || plain(typeof content === "string" ? readFileSync(at, "utf8") : readFileSync(at)) !== plain(content);
}).map(([name]) => name);

// Everything is written when this returns, except the PDF: "pdf" is true, or a promise that says if it worked.
export function build(root) {
  const data = confirmed(root), files = compose(root, data);
  for (const [name, content] of Object.entries(files)) {
    const at = join(root, "website", name);
    // Files that did not change are left alone. Windows refuses to replace one that another program has open.
    if (existsSync(at) && readFileSync(at).equals(Buffer.from(content))) continue;
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, content);
  }
  mkdirSync(join(root, "business-card"), { recursive: true });
  return { unused: readdirSync(join(root, "website/images")).filter((name) => !files[`images/${name}`]), pdf: buildCard(root, data) };
}
