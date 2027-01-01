// Tests the rules marked ✓ in DESIGN.md. Runs with "node hermes.mjs check" and after every build.
// The limits (44 pixels, 250 KB, the banned words) are read from the rules, so changing a rule changes its test.

import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { browse } from "./browser.mjs";
import { outdated } from "./build.mjs";
import { FILES, problems } from "./data.mjs";
import { measure } from "./measure.mjs";

// ---- Reading the files

// The style sheet as a list of { selector, inside, declared }. "inside" holds the @media conditions around it.
function readCss(text, inside = []) {
  const css = text.replace(/\/\*[\s\S]*?\*\//g, ""), rules = [];
  for (let at = 0, open; (open = css.indexOf("{", at)) > -1; ) {
    let end = open + 1;
    for (let depth = 1; depth; end++) depth += css[end] === "{" ? 1 : css[end] === "}" ? -1 : 0;
    const selector = css.slice(at, open).trim(), body = css.slice(open + 1, end - 1);
    if (/^@(media|supports|container)/.test(selector)) rules.push(...readCss(body, [...inside, selector]));
    else rules.push({ selector, inside, declared: body.includes("{") ? [] : body.split(";").filter((line) => line.trim()).map((line) => [line.slice(0, line.indexOf(":")).trim(), line.slice(line.indexOf(":") + 1).trim()]) });
    at = end;
  }
  return rules;
}

const styles = ({ css }, wrong) => css.flatMap((rule) => rule.declared.filter(([name, value]) => wrong(name, value, rule)).map(([name, value]) => `${rule.selector} { ${name}: ${value} }`));
const finds = (text, pattern) => [...new Set([...text.matchAll(pattern)].map(([match]) => match.trim()))];
const says = ({ page }, pattern) => page.text.flatMap((text) => finds(text, pattern).map((match) => `"${match}" in "${text}"`));
const unless = (fine, problem) => (fine ? [] : [problem]);
const tags = ({ html }, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, "g")) ?? [];
const worse = (list, bad, unit) => Object.entries(list).filter(([, value]) => bad(value)).map(([what, value]) => `"${what}" has ${+value.toFixed(1)}${unit}`);
const kilobytes = (sizes) => sizes.reduce((sum, size) => sum + size, 0) / 1024;

// Black, white and gray have nearly equal amounts of red, green and blue. The violet of the logo has the most blue, less red and the least green.
const violet = ([r, g, b]) => b > r && r > g && (r - g) / (b - g) > 0.2 && (r - g) / (b - g) < 0.62;
function colored(text, fine = violet) {
  return finds(text.replace(/href="#[^"]*"/g, ""), /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\([\d., %]+\)/gi).filter((color) => {
    const amounts = color[0] === "#" ? color.slice(1).match(color.length > 4 ? /../g : /./g).map((part) => parseInt(part.padEnd(2, part), 16)) : color.match(/[\d.]+/g).slice(0, 3).map(Number);
    return Math.max(...amounts) - Math.min(...amounts) > 10 && !fine(amounts);
  });
}

// ---- One test per rule. Each returns what is wrong: an empty list means the rule holds.

// Something that lies exactly on a line is one pixel off, because the line is one pixel thick.
const spacing = (site, scale) => styles(site, (name, value) => /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left|--pad|--in|--between)\b/.test(name)
  && [...value.matchAll(/(-?[\d.]+)px/g)].some(([, size]) => ![0, 1, ...scale].includes(Math.abs(size))));
const neutral = ({ style, html }) => [...colored(style), ...colored(html)];
// What enters does it once and quickly. What goes round never ends, and the pause button has to reach it.
const ENTERS = /^(appear|part|pull|thread)\b/, ROUND = /^(glide|climb)\b/;
const entrances = (site, limit) => styles(site, (name, value) => name.startsWith("animation-timeline") || (/^animation(-name)?$/.test(name) && !/^none\b/.test(value) && !ROUND.test(value) && (!ENTERS.test(value) || value.includes("infinite") || parseFloat(value.match(/([\d.]+)s\b/)?.[1] ?? 0) > limit)));
const endless = ({ css, script }) => {
  const paused = css.filter(({ declared }) => declared.some(([name, value]) => name === "animation-play-state" && value === "paused")).flatMap(({ selector }) => selector.split(/,\s*/));
  return [
    ...css.filter(({ declared }) => declared.some(([name, value]) => name === "animation" && value.includes("infinite"))).flatMap(({ selector }) => ["still", "away"].filter((when) => !paused.includes(`.${when} ${selector}`)).map((when) => `${selector} goes on when the page is .${when}`)),
    ...unless(/localStorage\.still\b/.test(script) || /remember\("still"/.test(script), "the page forgets that it was paused"),
  ];
};
const hovers = (site, properties) => styles(site, (name, value, rule) => rule.selector.includes(":hover") && properties.test(name));
// How far the brightest place of a background is from the page, for the dark and the light version.
const bright = ({ css }, limit) => {
  const light = (text) => parseInt(text.slice(1, 3), 16), find = (test, name) => css.filter(({ selector }) => test.test(selector)).flatMap(({ selector, declared }) => declared.filter(([key]) => key === name).map(([, value]) => [selector, light(value)]));
  return [[/^(:root|\.about \.scene)$/, /^:root$/], [/data-theme="light"/, /^:root\[data-theme="light"\]$/]].flatMap(([scenes, root]) => { const [[, page]] = find(root, "--page"); return find(scenes, "--glow").filter(([, glow]) => Math.abs(glow - page) > limit).map(([selector, glow]) => `${selector} { --glow } is ${Math.abs(glow - page)} steps from the page`); });
};

const TESTS = {
  21: spacing,
  27: ({ page }) => page.cards,
  30: ({ page }) => page.sideways,
  33: (site) => [...styles(site, (name, value) => /^font(-family)?$/.test(name) && !/Anybody|Onest|inherit|var\(--(sans|face)\)/.test(value)), ...finds(site.html, /family=(?!Anybody|Onest)\w+/g)],
  34: ({ style, html }) => finds(style + html, /\b(Inter|Roboto|Poppins|Montserrat|Geist|Lato|Open Sans|Space Grotesk|system-ui|Segoe UI)\b/g),
  41: ({ page }, [limit]) => worse(page.lines, (long) => long >= limit, " characters on one line"),
  45: ({ page }) => page.jumps,
  47: ({ css }) => unless(css.find(({ selector }) => selector === ":root").declared.some(([name, value]) => name === "--page" && value === "#101010"), "the page is not #101010"),
  48: neutral,
  50: ({ brand, page }) => [...colored(brand), ...page.colored],
  53: ({ page }, [limit]) => worse(page.contrast, (ratio) => ratio < limit, " to 1"),
  56: ({ html, script }) => [...unless(/<html[^>]*data-theme="dark"/.test(html), "the page does not start dark"), ...unless(html.includes('localStorage.theme === "light"') && script.includes('remember("theme"'), "the visitor's choice is not remembered")],
  58: (site, [limit]) => [...styles(site, (name, value) => (value.includes("gradient(") && !name.includes("mask")) || name === "text-shadow" || (name === "box-shadow" && value !== "none")), ...finds(site.html, /<feTurbulence/g), ...bright(site, limit)],
  59: ({ html, style }) => [...unless(html.includes('<meta name="theme-color" content="#101010">'), "theme-color is not #101010"), ...unless(style.includes("color-scheme: dark"), "color-scheme is not dark")],
  69: ({ page }) => page.undescribed,
  70: (site) => tags(site, "img").filter((tag) => !/ width="\d+" height="\d+"/.test(tag)),
  71: ({ pictures }, [limit]) => pictures.filter(({ size }) => size > limit * 1024).map(({ name, size }) => `${name} is ${Math.round(size / 1024)} KB`),
  79: endless,
  80: (site, [limit]) => entrances(site, limit),
  81: (site) => hovers(site, /^(transform|translate|scale|rotate|top|margin|box-shadow)/),
  86: ({ css, page }) => [...unless(css.some(({ inside, declared }) => inside.some((media) => media.includes("prefers-reduced-motion: reduce")) && declared.some(([name]) => name === "animation")), "style.css ignores the setting"), ...page.moving],
  92: ({ page }, [limit]) => worse(page.targets, (size) => size < limit - 0.5, " pixels"),
  93: (site) => [...finds(site.html, /\son(?!load|error)\w+="[^"]*"/g), ...finds(site.html, /role="(button|link)"/g), ...tags(site, "a").filter((tag) => !/ href="(#[\w-]+|https?:|tel:|sms:|mailto:|samples\/)| download>/.test(tag))],
  98: ({ page }) => page.turns,
  103: ({ page }, [limit]) => unless(page.words < limit, `${page.words} words`),
  104: ({ lines }, [limit]) => lines.filter((line) => line.split(/\s+/).length > limit),
  110: (site, _, text) => says(site, new RegExp(`\\b(${text.match(/Banned: (.+)\./)[1].replaceAll(", ", "|")})`, "gi")),
  111: (site) => says(site, /[—–→←↗›»·•!]|\p{Extended_Pictographic}/gu),
  119: ({ html }) => finds(html, /(maximum-scale|user-scalable)[^,"]*/g),
  120: ({ page }, [limit]) => worse(page.fields, (size) => size < limit, " pixel text"),
  121: ({ css }) => css.filter(({ selector, inside }) => selector.includes(":hover") && !inside.some((media) => media.includes("hover: hover"))).map(({ selector }) => selector),
  125: ({ html, style, root, vendor }, [limit]) => [
    ...finds(html, /<(script|img|source)\b[^>]* src(set)?="(https?:)?\/\/[^"]+"/g), ...finds(html, /<link rel="(stylesheet|preload|preconnect|icon)"[^>]* href="(https?:)?\/\/[^"]+"/g), ...finds(style, /url\("?(https?:)?\/\/[^)]+\)|@import[^;]+/g),
    ...unless(!existsSync(join(root, "package.json")), "package.json exists: the site and Hermes use no packages"),
    ...unless(kilobytes(vendor.map(({ size }) => size)) < limit, `the libraries have ${Math.round(kilobytes(vendor.map(({ size }) => size)))} KB`),
    ...["vendor", "fonts"].filter((folder) => !existsSync(join(root, "website", folder, "LICENSES.txt"))).map((folder) => `website/${folder} has no LICENSES.txt`),
  ],
  126: ({ html }) => tags({ html: html.replace(/<div class="film"[\s\S]*?<\/section>/, "") }, "img").filter((tag) => !tag.includes('loading="lazy"')),
  127: ({ html, root }, [limit]) => {
    // Text travels packed, pictures and typefaces already are. The portrait is the one with fetchpriority.
    const read = (file) => readFileSync(join(root, "website", file)), files = (pattern) => [...new Set([...html.matchAll(pattern)].map(([, file]) => file))].filter((file) => existsSync(join(root, "website", file)));
    const packed = ["index.html", "style.css", ...files(/<script src="([^"]+)"/g)].map((file) => gzipSync(read(file)).length), whole = [...files(/<link rel="preload" href="([^"]+)"/g), ...files(/<img src="([^"]+)"[^>]*loading="eager"/g)].map((file) => read(file).length);
    const size = kilobytes([...packed, ...whole]);
    return unless(size < limit, `it has ${Math.round(size)} KB`);
  },
  128: ({ page }) => page.missing,
  131: ({ html }) => {
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map(([, level]) => +level);
    return [...unless(levels[0] === 1 && levels.lastIndexOf(1) === 0, "there should be one h1, before every other heading"), ...levels.filter((level, i) => i && level > levels[i - 1] + 1).map((level) => `an h${level} skips a level`)];
  },
  132: ({ html }) => unless(html.includes(`id="${/<body>\s*<a class="skip" href="#([\w-]+)"/.exec(html)?.[1]}"`), "the page should start with a skip link that leads somewhere"),
  133: ({ page }) => page.unnamed,
  134: ({ page }) => page.exposed,
  136: ({ html }) => unless(html.includes('<html lang="en"'), "the language is missing"),
  155: (site) => [...finds(site.html, /<(progress|meter)\b/g), ...says(site, /\b(HTML|CSS|JavaScript|TypeScript|Python|PHP|Java|SQL)\b\W{0,3}\d+%/g)],
  157: (site) => says(site, /\b(hi|hello|hey),? (there|I['’]m)\b/gi),
  164: (site) => styles(site, (name, value) => value.includes("gradient(") && (value.includes("--violet") || colored(value, () => false).length)),
  165: (site) => styles(site, (name, value) => name.endsWith("background-clip") && value === "text"),
  166: neutral,
  170: (site, [limit]) => styles(site, (name, value, rule) => /^font(-size|-family)?$/.test(name) && !rule.inside.some((media) => media.includes("print")) && (/mono|courier|consolas/i.test(value) || parseFloat(value.match(/([\d.]+)px/)?.[1]) < limit)),
  171: (site) => says(site, /available for|open to work|now booking|coming soon/gi),
  172: (site) => styles(site, (name, value, rule) => /::?(before|after)/.test(rule.selector) && name === "border-radius"),
  175: (site) => styles(site, (name, value) => name === "box-shadow" && value !== "none"),
  176: ({ style }) => finds(style, /backdrop-filter|blur\([^)]*\)/g),
  177: ({ style }) => finds(style, /drop-shadow\([^)]*\)|radial-gradient\([^)]*\)|text-shadow/g),
  178: ({ style, html }) => finds(style + html, /feTurbulence|\b(noise|grain)\.\w+/g),
  179: (site) => styles(site, (name, value) => /^border-(left|inline-start)/.test(name) && !["0", "1px solid var(--line)"].includes(value)),
  180: (site) => entrances(site, 2),
  181: (site) => hovers(site, /^(translate|scale|top|margin|box-shadow)/),
  185: (site) => says(site, /(?<!\d:)\b0[1-9]\b/g),
  186: (site) => says(site, /[→←↗➔›»]/g),
  187: (site) => says(site, /[·•]/g),
  188: (site) => says(site, /[—–]/g),
  189: (site) => says(site, /\p{Extended_Pictographic}/gu),
  192: (site) => [...spacing(site, site.scale), ...site.page.edges],
  193: ({ page }) => worse(page.contrast, (ratio) => ratio < 4.5, " to 1"),
  197: (site) => says(site, /next level|one-stop|tailored to|bring your (vision|ideas)|digital (solutions|presence)|let['’]s build|world-class|state-of-the-art|game.chang|unlock|high-quality|years of experience|we (help|believe|deliver)/gi),
  203: ({ samples }) => samples.flatMap(({ name, html }) => [
    ...unless(/^\s*(<!--[\s\S]*?-->\s*|<svg[\s\S]*?<\/svg>\s*)*<[^>]+>(<b>)?Sample website/.test(html.split(/<body[^>]*>/)[1]), `${name} does not start by saying that it is a sample`),
    ...unless(/ href="(\.\.\/)+index\.html(#[\w-]+)?"/.test(html), `${name} has no link back`), ...unless(/<meta name="robots" content="noindex">/.test(html), `${name} does not ask search engines to leave it out`),
  ]),
  204: ({ samples, page }) => [...samples.flatMap(({ name, text, html }) => [...finds(text, /(src|href|action)="(https?:)?\/\/[^"]+"|url\("?(https?:)?\/\/[^)]+\)|@import[^;]+|\b(fetch|XMLHttpRequest|sendBeacon)\b/g), ...finds(html, /<form[^>]* action=[^>]*>/g)].map((found) => `${name}: ${found}`)), ...page.samples],
  205: ({ html, samples, root }) => [{ name: "index.html", html }, ...samples].flatMap(({ name, html }) => [...new Set([...html.matchAll(/ (?:href|src)="([^"]*)"/g)].map(([, to]) => to))].filter((to) => !/^(https?:|tel:|sms:|mailto:|data:)/.test(to)).filter((to) => {
    const [path, id] = to.split("#"), file = path ? join(root, "website", dirname(name), path) : join(root, "website", name);
    return !existsSync(file) || (id && !new RegExp(` id="${id}"`).test(readFileSync(file, "utf8")));
  }).map((to) => `${name} leads to ${to}`)),
  206: ({ page }) => page.cramped,
  208: ({ root }) => ["sections", "styles"].flatMap((folder) => {
    const at = join(root, "lib/site", folder), index = readFileSync(join(at, "index.mjs"), "utf8");
    return readdirSync(at).filter((name) => name !== "index.mjs" && !index.includes(`"${folder === "styles" ? name.replace(/\.css$/, "") : `./${name}`}"`)).map((name) => `lib/site/${folder}/${name} is not in the list in index.mjs`);
  }),
  209: ({ root }) => [...Object.keys(FILES).flatMap((name) => problems(root, name)), ...readdirSync(join(root, "data")).filter((name) => name.endsWith(".json") && !FILES[name.slice(0, -5)]).map((name) => `data/${name} is not described in lib/data.mjs`)],
  // With a mistake in data/ nothing can be made. Rule 209 says which one.
  210: ({ root }) => {
    try { return outdated(root).map((name) => `website/${name} is old: run "node hermes.mjs build"`); } catch (error) { if (error.mistake) return ["data/ has to be corrected first"]; throw error; }
  },
};

// ---- Measuring, in the browser

async function look(root, samples) {
  const folder = mkdtempSync(join(tmpdir(), "hermes-look-")), file = join(folder, "look.html"), url = (path) => pathToFileURL(join(root, path)).href;
  const brand = readdirSync(join(root, "assets/brand")).filter((name) => name.endsWith(".png")).map((name) => url(`assets/brand/${name}`));
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><body><script>
(${measure})(${JSON.stringify(`${url("website/index.html")}?motion=no`)}, ${JSON.stringify(brand)}, ${JSON.stringify(samples.map(({ name }) => [name, url(`website/${name}`)]))}).catch((error) => ({ failed: String(error?.stack ?? error) })).then((page) => {
  const result = Object.assign(document.createElement("pre"), { id: "result", textContent: encodeURIComponent(JSON.stringify(page)) });
  document.body.replaceChildren(result);
});
</script>`);
  const printed = await browse(file, ["--allow-file-access-from-files", "--force-prefers-reduced-motion", "--window-size=2560,1300", "--virtual-time-budget=20000", "--dump-dom"], /<\/html>\s*$/);
  rmSync(folder, { recursive: true, force: true });
  if (printed === null) return null;
  const result = /<pre id="result">([^<]+)<\/pre>/.exec(printed)?.[1], page = result ? JSON.parse(decodeURIComponent(result)) : { failed: "it stopped before it was done" };
  if (page.failed) throw new Error(`The browser could not measure the site: ${page.failed}`);
  return page;
}

// ---- Returns every tested rule with what is wrong. "wrong" is null for a rule that needs a browser when there is none.

export async function check(root) {
  const read = (file) => readFileSync(join(root, file), "utf8"), list = (folder, kind) => readdirSync(join(root, folder)).filter((name) => kind.test(name)).map((name) => `${folder}/${name}`);
  const rules = [...read("DESIGN.md").matchAll(/^(\d+)\. (.+) \*\*✓\*\*\r?$/gm)].map(([, number, text]) => ({ number: +number, text: text.replace(/\*\*/g, ""), limits: (text.match(/\d+/g) ?? []).map(Number) }));
  // Every folder in website/samples is a small website of its own.
  const samples = existsSync(join(root, "website/samples")) ? readdirSync(join(root, "website/samples")).map((name) => ({ name: `samples/${name}/index.html`, html: read(`website/samples/${name}/index.html`), text: list(`website/samples/${name}`, /\.(html|css|js|svg)$/).map(read).join("\n").replaceAll('xmlns="http://www.w3.org/2000/svg"', "") })) : [];
  const NEEDS_BROWSER = Symbol("needs a browser"), measured = await look(root, samples), style = read("website/style.css");
  const site = {
    root, style, samples,
    html: read("website/index.html"),
    css: readCss(style),
    script: read("website/site.js"),
    vendor: list("website/vendor", /\.js$/).map((name) => ({ name, size: statSync(join(root, name)).size })),
    brand: [...list("assets/brand", /\.svg$/), "business-card/card.html"].map(read).join("\n"),
    pictures: list("website/images", /\.(webp|png|jpe?g|svg)$/).map((name) => ({ name, size: statSync(join(root, name)).size })),
    lines: JSON.parse(read("data/projects.json")).filter((project) => !project.draft && (project.featured || project.more)).map((project) => project.line),
    scale: rules.find(({ number }) => number === 21)?.limits ?? [],
    get page() { if (!measured) throw NEEDS_BROWSER; return measured; },
  };
  return rules.map(({ number, text, limits }) => {
    if (!TESTS[number]) return { number, text, wrong: ["there is no test for this rule in lib/check.mjs"] };
    try {
      return { number, text, wrong: TESTS[number](site, limits, text) };
    } catch (error) {
      if (error !== NEEDS_BROWSER) throw error;
      return { number, text, wrong: null };
    }
  });
}
