// Tests the rules marked ✓ in DESIGN.md. Runs with "node hermes.mjs check" and after every build.
// The limits (44 pixels, 250 KB, the banned words) are read from the rules, so changing a rule changes its test.

import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { browse } from "./browser.mjs";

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

// Black, white and silver have nearly equal amounts of red, green and blue.
function colored(text) {
  return finds(text.replace(/href="#[^"]*"/g, ""), /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\([\d., %]+\)/gi).filter((color) => {
    const amounts = color[0] === "#" ? color.slice(1).match(color.length > 4 ? /../g : /./g).map((part) => parseInt(part.padEnd(2, part), 16)) : color.match(/[\d.]+/g).slice(0, 3).map(Number);
    return Math.max(...amounts) - Math.min(...amounts) > 10;
  });
}

// ---- One test per rule. Each returns what is wrong: an empty list means the rule holds.

const spacing = (site, scale) => styles(site, (name, value) => /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left|--pad|--gap)\b/.test(name)
  && [...value.replace(/calc\(var\(--s\)[^)]*\)/g, "").matchAll(/(-?[\d.]+)px/g)].some(([, size]) => ![0, ...scale].includes(Math.abs(size))));
const neutral = ({ style, html }) => [...colored(style), ...colored(html)];
const entrances = (site) => [...styles(site, (name, value) => (/^animation/.test(name) && !/^(none|reveal)/.test(value)) || name.startsWith("animation-timeline")), ...finds(site.script, /classList\.(add|toggle)\("(visible|show|shown|in|in-view|reveal)"/g)];
const hovers = (site, properties) => styles(site, (name, value, rule) => rule.selector.includes(":hover") && properties.test(name));

const TESTS = {
  21: spacing,
  27: (site) => styles(site, (name, value) => name.startsWith("grid-template") && value.includes("repeat(")),
  30: ({ page }) => page.sideways,
  33: (site) => [...styles(site, (name, value) => /^font(-family)?$/.test(name) && !/Archivo|inherit/.test(value)), ...finds(site.html, /family=(?!Archivo)\w+/g)],
  34: ({ style, html }) => finds(style + html, /\b(Inter|Roboto|Poppins|Montserrat|Geist|Lato|Open Sans|Space Grotesk|system-ui|Segoe UI)\b/g),
  39: (site) => styles(site, (name, value) => (name === "text-transform" && value !== "none") || value.includes("small-caps") || (name === "letter-spacing" && parseFloat(value) > 0)),
  41: ({ page }, [limit]) => worse(page.lines, (long) => long >= limit, " characters on one line"),
  47: ({ css }) => unless(css.find(({ selector }) => selector === ":root").declared.some(([name, value]) => name === "--page" && value === "#000000"), "the page is not #000000"),
  48: neutral,
  50: ({ brand, page }) => [...colored(brand), ...page.colored],
  53: ({ page }, [limit]) => worse(page.contrast, (ratio) => ratio < limit, " to 1"),
  56: ({ html, script }) => [...unless(/<html[^>]*data-theme="dark"/.test(html), "the page does not start dark"), ...unless(html.includes('localStorage.theme === "light"') && script.includes("localStorage.theme = "), "the visitor's choice is not remembered")],
  58: (site) => [...styles(site, (name, value) => (value.includes("gradient(") && !name.includes("mask")) || name === "text-shadow" || (name === "box-shadow" && value !== "none")), ...finds(site.html, /<feTurbulence/g)],
  59: ({ html, style }) => [...unless(html.includes('<meta name="theme-color" content="#000000">'), "theme-color is not black"), ...unless(style.includes("color-scheme: dark"), "color-scheme is not dark")],
  69: (site) => tags(site, "img").filter((tag) => !/ alt="[^"]{8,}"/.test(tag)),
  70: (site) => tags(site, "img").filter((tag) => !/ width="\d+" height="\d+"/.test(tag)),
  71: ({ pictures }, [limit]) => pictures.filter(({ size }) => size > limit * 1024).map(({ name, size }) => `${name} is ${Math.round(size / 1024)} KB`),
  80: entrances,
  81: (site) => hovers(site, /^(transform|translate|scale|rotate|top|margin|box-shadow)/),
  86: ({ css, page }) => [...unless(css.some(({ inside, declared }) => inside.some((media) => media.includes("prefers-reduced-motion: reduce")) && declared.some(([name]) => name === "animation")), "style.css ignores the setting"), ...page.moving],
  92: ({ page }, [limit]) => worse(page.targets, (size) => size < limit - 0.5, " pixels"),
  93: (site) => [...finds(site.html, /\son(?!load|error)\w+="[^"]*"/g), ...finds(site.html, /role="(button|link)"/g), ...tags(site, "a").filter((tag) => !/ href="(#[\w-]+|https?:|tel:|sms:|mailto:)/.test(tag))],
  103: ({ page }, [limit]) => unless(page.words < limit, `${page.words} words`),
  104: ({ lines }, [limit]) => lines.filter((line) => line.split(/\s+/).length > limit),
  110: (site, _, text) => says(site, new RegExp(`\\b(${text.match(/Banned: (.+)\./)[1].replaceAll(", ", "|")})`, "gi")),
  111: (site) => says(site, /[—–→←↗›»·•!]|\p{Extended_Pictographic}/gu),
  119: ({ html }) => finds(html, /(maximum-scale|user-scalable)[^,"]*/g),
  120: ({ page }, [limit]) => worse(page.fields, (size) => size < limit, " pixel text"),
  121: ({ css }) => css.filter(({ selector, inside }) => selector.includes(":hover") && !inside.some((media) => media.includes("hover: hover"))).map(({ selector }) => selector),
  125: ({ html, root }) => [...finds(html, /<script[^>]* src="(https?:)?\/\/[^"]+"/g), ...unless(!existsSync(join(root, "package.json")), "package.json exists: the site and Hermes use no packages")],
  126: (site) => tags(site, "img").slice(2).filter((tag) => !tag.includes('loading="lazy"')),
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
  156: (site) => says(site, /\b(React|Next\.js|Node\.js|TypeScript|JavaScript|Laravel|Django|Tailwind|Supabase|Firebase|Docker|Python)\b/g),
  157: (site) => says(site, /\b(hi|hello|hey),? (there|I['’]m)\b/gi),
  164: neutral,
  165: (site) => styles(site, (name, value) => name.endsWith("background-clip") && value === "text"),
  166: neutral,
  169: ({ page }) => page.labels,
  170: ({ style }) => finds(style, /monospace|Courier|Consolas|Menlo|\w+ Mono\b/g),
  171: (site) => says(site, /available for|open to work|now booking|coming soon/gi),
  172: (site) => styles(site, (name, value, rule) => /::?(before|after)/.test(rule.selector) && name === "border-radius"),
  175: (site) => styles(site, (name, value) => name === "box-shadow" && value !== "none"),
  176: ({ style }) => finds(style, /backdrop-filter|blur\([^)]*\)/g),
  177: ({ style }) => finds(style, /drop-shadow\([^)]*\)|radial-gradient\([^)]*\)|text-shadow/g),
  178: ({ style, html }) => finds(style + html, /feTurbulence|\b(noise|grain)\.\w+/g),
  179: (site) => styles(site, (name) => /^border-(left|inline-start)/.test(name)),
  180: entrances,
  181: (site) => hovers(site, /^(transform|translate|scale|top|margin|box-shadow|opacity)/),
  185: (site) => says(site, /\b0[1-9]\b/g),
  186: (site) => says(site, /[→←↗➔›»]/g),
  187: (site) => says(site, /[·•]/g),
  188: (site) => says(site, /[—–]/g),
  189: (site) => says(site, /\p{Extended_Pictographic}/gu),
  192: (site) => [...spacing(site, site.scale), ...site.page.edges],
  193: ({ page }) => worse(page.contrast, (ratio) => ratio < 4.5, " to 1"),
  197: (site) => says(site, /next level|one-stop|tailored to|bring your (vision|ideas)|digital (solutions|presence)|let['’]s build|world-class|state-of-the-art|game.chang|unlock|high-quality|years of experience|we (help|believe|deliver)/gi),
};

// ---- Measuring. This function runs inside the browser: it opens the site at six window sizes and writes down what it finds.

async function measure(address, pictures) {
  const page = { words: 0, text: [], lines: {}, targets: {}, contrast: {}, fields: {}, sideways: [], labels: [], unnamed: [], exposed: [], edges: [], missing: [], moving: [], colored: [] };
  const note = (list, text) => { if (!page[list].includes(text)) page[list].push(text); };
  const open = async (width, height, plain) => {
    const frame = Object.assign(document.createElement("iframe"), { width, height, src: address });
    if (plain) frame.sandbox = "allow-same-origin";
    document.body.append(frame);
    await new Promise((done) => (frame.onload = done));
    await frame.contentDocument.fonts.ready;
    await new Promise((done) => setTimeout(done, 300));
    return frame.contentDocument;
  };
  const seen = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getBoundingClientRect().width > 0;
  const written = (doc) => [...doc.body.querySelectorAll("*")].filter((el) => !el.closest("script, style, noscript, dialog, svg, .sr, .skip") && [...el.childNodes].some((node) => node.nodeType === 3 && node.data.trim()));
  const own = (el) => [...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.data.trim()).filter(Boolean).join(" ");
  const called = (el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll("[aria-hidden=true]").forEach((part) => part.remove());
    return (el.ariaLabel || copy.textContent.trim() || [...copy.querySelectorAll("img, [aria-label]")].map((part) => part.alt ?? part.ariaLabel).join(" ")).slice(0, 60);
  };
  const longest = (el) => {
    const range = el.ownerDocument.createRange(), walk = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT), lines = {};
    while (walk.nextNode()) for (let i = 0; i < walk.currentNode.length; i++) {
      range.setStart(walk.currentNode, i);
      range.setEnd(walk.currentNode, i + 1);
      const line = Math.round(range.getBoundingClientRect().top / 8);
      lines[line] = (lines[line] ?? 0) + 1;
    }
    return Math.max(...Object.values(lines));
  };
  const brightness = (color) => {
    const [r, g, b] = color.match(/[\d.]+/g).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const sizes = [[320, 640], [390, 844], [768, 1024], [1366, 650], [1440, 900], [2560, 1300]];
  // The first one is the page with scripts switched off.
  const [plain, ...pages] = await Promise.all([open(1440, 900, true), ...sizes.map(([width, height]) => open(width, height))]);
  for (const doc of pages) {
    const { innerWidth: width, getComputedStyle: style } = doc.defaultView, root = doc.documentElement;
    const parents = function* (el) { for (let at = el; at; at = at.parentElement) yield at; };
    const behind = (el) => { for (const at of parents(el)) if (!/^rgba\(.*, 0\)$/.test(style(at).backgroundColor)) return style(at).backgroundColor; };
    const strip = (el) => { for (const at of parents(el)) if (/auto|scroll/.test(style(at).overflowX)) return true; };
    if (width === 1440) page.words = written(doc).filter(seen).flatMap((el) => own(el).split(/\s+/)).length;
    if (doc.scrollingElement.scrollWidth > width) note("sideways", `the page is ${doc.scrollingElement.scrollWidth} pixels wide in a window of ${width}`);
    for (const theme of ["dark", "light"]) for (let tab = 0; tab < 4; tab++) {
      root.dataset.theme = theme;
      for (const set of doc.querySelectorAll("fieldset")) { const choice = set.querySelectorAll("input")[tab]; if (choice) choice.checked = true; }
      for (const el of written(doc).filter(seen)) {
        const text = own(el).slice(0, 60), box = el.getBoundingClientRect(), size = parseFloat(style(el).fontSize);
        if ((box.left < -1 || box.right > width + 1) && !strip(el)) note("sideways", `"${text}" is cut off at ${width} pixels`);
        if (size < 24) {
          const [a, b] = [brightness(style(el).color), brightness(behind(el))].sort((x, y) => y - x);
          page.contrast[text] = Math.min(page.contrast[text] ?? 21, (a + 0.05) / (b + 0.05));
        }
        if (el.matches("p")) page.lines[text] = Math.max(page.lines[text] ?? 0, longest(el));
      }
      if (width < 700) for (const el of doc.querySelectorAll("a, button, label")) {
        const box = el.getBoundingClientRect();
        if (seen(el) && !el.matches(".skip")) page.targets[called(el)] = Math.min(page.targets[called(el)] ?? 999, box.width, box.height);
      }
      const edges = new Set([...doc.querySelectorAll(".brand, .name, .foot > p:first-child")].filter(seen).map((el) => Math.round(el.getBoundingClientRect().left)));
      if (edges.size > 1) note("edges", `names and lines start at ${[...edges].join(", ")} in a window of ${width}`);
    }
    if (width === 1440) {
      const all = written(doc);
      page.text = [doc.title, ...[...doc.querySelectorAll("[content], [alt], [aria-label]")].map((el) => el.content || el.alt || el.ariaLabel), ...all.map(own), ...[...doc.querySelectorAll(".sr")].map(own)].filter(Boolean);
      for (const el of doc.querySelectorAll("a, button")) if (!called(el) && !el.closest("dialog")) note("unnamed", el.outerHTML.slice(0, 90));
      for (const el of doc.querySelectorAll("svg, canvas")) if (!el.closest("[aria-hidden=true], [role=img]")) note("exposed", `${el.outerHTML.slice(0, 60)} in ${el.parentElement.className}`);
      for (const el of doc.querySelectorAll("input:not([type=radio]), textarea")) page.fields[el.name] = parseFloat(style(el).fontSize);
      for (const title of doc.querySelectorAll("h1, h2, h3, h4, h5, h6")) { const label = title.previousElementSibling; if (label && seen(label) && !label.children.length && label.textContent.trim() && label.textContent.length < 40) note("labels", label.textContent.trim()); }
      if (doc.querySelector(".metal") || !root.classList.contains("flat")) note("moving", "the brackets still move");
    }
  }

  for (const el of plain.querySelectorAll(".name, .foot p, .number, .lit, .hold, .logo")) {
    const panel = el.closest(".panel");
    if (!el.closest("dialog") && (!panel || seen(panel)) && !seen(el)) note("missing", `${el.getAttribute("class") ?? el.tagName} in ${el.closest("section, nav").id || "the dock"}`);
  }

  for (const picture of pictures) {
    const image = new Image(), c = new OffscreenCanvas(200, 200).getContext("2d");
    await new Promise((done, stop) => Object.assign(image, { onload: done, onerror: () => stop(new Error(`${picture} did not open`)), src: picture }));
    c.drawImage(image, 0, 0, 200, 200);
    const { data } = c.getImageData(0, 0, 200, 200);
    let count = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > 16) count++;
    if (count > 40) note("colored", `${decodeURI(picture).split("/").pop()} has color in ${(count / 400).toFixed(1)}% of it`);
  }
  return page;
}

async function look(root) {
  const folder = mkdtempSync(join(tmpdir(), "hermes-look-")), file = join(folder, "look.html"), url = (path) => pathToFileURL(join(root, path)).href;
  const brand = readdirSync(join(root, "assets/brand")).filter((name) => name.endsWith(".png")).map((name) => url(`assets/brand/${name}`));
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><body><script>
(${measure})(${JSON.stringify(url("website/index.html"))}, ${JSON.stringify(brand)}).catch((error) => ({ failed: String(error?.stack ?? error) })).then((page) => {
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
  const NEEDS_BROWSER = Symbol("needs a browser"), measured = await look(root), style = read("website/style.css");
  const site = {
    root, style,
    html: read("website/index.html"),
    css: readCss(style),
    script: read("website/site.js"),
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
