// This function runs inside the browser: it opens the site at seven window sizes, and every sample at four, and writes down what it finds. It cannot use anything from outside itself.

export async function measure(address, pictures, samples) {
  const page = { words: 0, text: [], lines: {}, targets: {}, contrast: {}, fields: {}, sideways: [], undescribed: [], unnamed: [], exposed: [], edges: [], cards: [], jumps: [], missing: [], moving: [], colored: [], cramped: [], turns: [], samples: [] };
  const note = (list, text) => { if (!page[list].includes(text)) page[list].push(text); };
  const open = async (width, height, plain, src = address) => {
    const frame = Object.assign(document.createElement("iframe"), { width, height, src });
    if (plain) frame.sandbox = "allow-same-origin";
    document.body.append(frame);
    await new Promise((done) => (frame.onload = done));
    await frame.contentDocument.fonts.ready;
    // The page shapes everything below the first screen a moment later, and says when it is done.
    for (let i = 0; i < 40 && !plain && src === address && !frame.contentDocument.documentElement.classList.contains("whole"); i++) await new Promise((done) => setTimeout(done, 100));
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
      const { top, height } = range.getBoundingClientRect(), line = Math.round(top / 8);
      // The words inside a closed list are not on the page.
      if (!height) continue;
      lines[line] = (lines[line] ?? 0) + 1;
    }
    return Math.max(...Object.values(lines));
  };
  const brightness = (color) => {
    const parts = color[0] === "#" ? color.slice(1).match(/../g).map((part) => parseInt(part, 16)) : color.match(/[\d.]+/g), [r, g, b] = parts.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const together = (doc, selector) => [...doc.querySelectorAll(selector)].filter(seen).map((el) => Math.round(el.getBoundingClientRect().left));

  const sizes = [[320, 640], [390, 844], [768, 1024], [1024, 768], [1366, 650], [1440, 900], [2560, 1300]];
  // The first one is the page with scripts switched off.
  const [plain, ...pages] = await Promise.all([open(1440, 900, true), ...sizes.map(([width, height]) => open(width, height))]);
  for (const doc of pages) {
    const { innerWidth: width, getComputedStyle: style } = doc.defaultView, root = doc.documentElement;
    const parents = function* (el) { for (let at = el; at; at = at.parentElement) yield at; };
    // Text that stands on a moving background has to be readable on its brightest place.
    const behind = (el) => { for (const at of parents(el)) if (!/^rgba\(.*, 0\)$/.test(style(at).backgroundColor)) { const scene = el.closest("section")?.querySelector(":scope > .scene"); return scene && at.contains(scene) ? style(scene).getPropertyValue("--glow").trim() : style(at).backgroundColor; } };
    const strip = (el) => { for (const at of parents(el)) if (/auto|scroll/.test(style(at).overflowX) || at.matches(".strip, .loop")) return true; };
    // The print on the edge of the film is not there to be read, and nobody reads a copy.
    if (width === 1440) page.words = written(doc).filter((el) => seen(el) && !el.closest(".edge, .papers, [aria-hidden=true]")).flatMap((el) => own(el).split(/\s+/)).length;
    for (const plate of doc.querySelectorAll(".mine, .checkin, .stage-of, .heard, .offer, .care, .job, .cell > .code")) if (plate.scrollHeight > plate.clientHeight + 1 || plate.scrollWidth > plate.clientWidth + 1) note("cramped", `.${plate.classList[0]} in ${plate.closest("[id]").id} needs ${plate.scrollWidth} by ${plate.scrollHeight} pixels and has ${plate.clientWidth} by ${plate.clientHeight}, in a window of ${width}`);
    // A name to choose stands on one line and inside its own button.
    for (const name of doc.querySelectorAll("#menu a, .parts button")) {
      const letters = doc.createRange(), box = name.getBoundingClientRect(); letters.selectNodeContents(name);
      if (box.width && (letters.getBoundingClientRect().right > box.right + 1 || new Set([...letters.getClientRects()].map(({ top }) => Math.round(top / 8))).size > 1)) note("cramped", `"${own(name)}" does not fit on its button in a window of ${width}`);
    }
    // What stands in the bar does not touch: the logo, the links, the buttons. Here the window has no scroll bar. In a real one it takes 16 pixels.
    const bar = [".monogram", "#menu ul", ".top .tools"].map((part) => doc.querySelector(part).getBoundingClientRect());
    if (width >= 1024) bar.slice(1).forEach(({ left }, i) => { if (left < bar[i].right + 24) note("cramped", `the parts of the bar touch in a window of ${width}`); });
    if (doc.scrollingElement.scrollWidth > width) note("sideways", `the page is ${doc.scrollingElement.scrollWidth} pixels wide in a window of ${width}`);
    for (const theme of ["dark", "light"]) for (let tab = 0; tab < 6; tab++) {
      root.dataset.theme = theme;
      // Everything a visitor can choose is looked at: every screen, price, step, highlight and project.
      for (const set of doc.querySelectorAll(".parts, .made, .feats")) set.querySelectorAll("button")[tab]?.click();
      doc.querySelectorAll(".papers button")[tab * 2]?.click();
      // What an open highlight says fits next to the closed ones.
      for (const says of doc.querySelectorAll(".feat.on .feat-says")) if (says.scrollWidth > says.clientWidth + 1) note("cramped", `"${says.textContent.trim().slice(0, 40)}" needs ${says.scrollWidth} pixels and has ${says.clientWidth}, in a window of ${width}`);
      for (const el of written(doc).filter(seen)) {
        const text = own(el).slice(0, 60), box = el.getBoundingClientRect(), size = parseFloat(style(el).fontSize);
        if ((box.left < -1 || box.right > width + 1) && !strip(el)) note("sideways", `"${text}" is cut off at ${width} pixels`);
        if (size < 24) {
          const [a, b] = [brightness(style(el).color), brightness(behind(el))].sort((x, y) => y - x);
          page.contrast[text] = Math.min(page.contrast[text] ?? 21, (a + 0.05) / (b + 0.05));
        }
        if (el.matches("p")) page.lines[text] = Math.max(page.lines[text] ?? 0, longest(el));
      }
      // The name of a text field is not something to hit. The field is.
      if (width < 700) for (const el of doc.querySelectorAll("a, button, label:not([for]), select, input:not([type=radio]), textarea")) {
        const box = el.getBoundingClientRect();
        if (seen(el) && !el.closest(".skip, [aria-hidden=true]")) page.targets[called(el) || el.name] = Math.min(page.targets[called(el) || el.name] ?? 999, box.width, box.height);
      }
      // The left edge, and from 1200 pixels on the line at five eighths. A border may push something aside by a pixel or two.
      for (const line of [".hero .name, .head, .open, .way, .care, .bio, .time-line, .loom, .feats, .record, .card, .foot .now, .foot-end p", ...(width < 1200 ? [] : [".film, .told, .open p, .stage-of.due, .bio > div, .show, .address"])]) {
        const edges = together(doc, line);
        if (Math.max(...edges) - Math.min(...edges) > 2) note("edges", `${line} start at ${[...new Set(edges)].join(", ")} in a window of ${width}`);
      }
      const rows = new Map();
      for (const el of [...doc.querySelectorAll(".panel")].filter(seen)) { const row = [el.parentElement, Math.round(el.getBoundingClientRect().top / 8)].map((part) => part.className ?? part).join(" "); rows.set(row, [...(rows.get(row) ?? []), Math.round(el.getBoundingClientRect().width / 8)]); }
      for (const [row, wide] of rows) if (wide.length > 2 && new Set(wide).size === 1) note("cards", `${wide.length} equal panels stand next to each other in .${row.split(" ")[0]} at ${width} pixels`);
    }
    if (width === 1440) {
      const all = written(doc);
      page.text = [doc.title, ...[...doc.querySelectorAll("[content], [alt], [aria-label]")].map((el) => el.content || el.alt || el.ariaLabel), ...all.map(own), ...[...doc.querySelectorAll(".sr")].map(own)].filter(Boolean);
      for (const el of doc.querySelectorAll("a, button")) if (!called(el) && !el.closest("dialog, [aria-hidden=true]")) note("unnamed", el.outerHTML.slice(0, 90));
      for (const el of doc.querySelectorAll("img")) if (el.alt.length < 8 && !(el.alt === "" && el.closest("[aria-label], [aria-hidden=true], label, button"))) note("undescribed", `${el.getAttribute("src")} is described as "${el.alt}"`);
      for (const el of doc.querySelectorAll("svg, canvas")) if (!el.closest("[aria-hidden=true], [role=img]")) note("exposed", `${el.outerHTML.slice(0, 60)} in ${el.parentElement.className}`);
      for (const el of doc.querySelectorAll("input:not([type=radio], [type=checkbox], [type=hidden]), select, textarea")) page.fields[el.name] = parseFloat(style(el).fontSize);
      for (const { effect } of doc.getAnimations()) note("moving", `${effect.target.className || effect.target.tagName} still moves`);
    }
    // The left and right keys, and a swipe on a phone, go through every page to the last one and back. Nothing else turns a page.
    if (width === 1440 || width === 390) {
      const view = doc.defaultView, place = () => view.location.hash, wanted = [...doc.querySelectorAll("#menu a")].flatMap(({ hash }) => [hash, ...[...doc.querySelectorAll(`${hash} .project`)].slice(1).map(({ id }) => `#${id}`)]);
      const press = (key, more, at = doc.body) => at.dispatchEvent(new view.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more }));
      const drag = (from, to, down = 0, at = doc.body, fingers = 1) => [["touchstart", from, 400], ["touchmove", (from + to) / 2, 400 + down / 2], ["touchend", to, 400 + down]].forEach(([kind, x, y]) => { const points = Array(fingers).fill({ clientX: x, clientY: y }); at.dispatchEvent(Object.assign(new view.Event(kind, { bubbles: true }), { touches: kind === "touchend" ? [] : points, changedTouches: points })); });
      const keys = width === 1440, way = keys ? "a key" : "a swipe", turn = (by) => (keys ? press(by > 0 ? "ArrowRight" : "ArrowLeft") : drag(by > 0 ? 270 : 120, by > 0 ? 120 : 270));
      const soon = () => new Promise((done) => setTimeout(done, 10)), quiet = async (what, act) => { const before = place(); act(); if (!keys) await soon(); if (place() !== before) note("turns", `${what} turns the page`); };
      view.scrollTo({ top: 0, behavior: "instant" });
      await quiet(`${way} back on the first page`, () => turn(-1));
      for (const [by, list] of [[1, wanted.slice(1)], [-1, wanted.slice(0, -1).reverse()]]) for (const hash of list) {
        turn(by);
        if (!keys) await soon();
        const { top } = doc.querySelector(hash).getBoundingClientRect(), end = view.scrollY + view.innerHeight >= root.scrollHeight - 2;
        if (place() !== hash) note("turns", `${way} leads to ${place() || "nothing"} instead of ${hash}`);
        else if (hash !== "#top" && !end && Math.abs(top) > view.innerHeight * 0.2) note("turns", `${way} to ${hash} stops ${Math.round(top)} pixels away from it`);
      }
      const field = doc.querySelector(".letter textarea");
      if (keys) {
        for (const name of ["altKey", "ctrlKey", "shiftKey", "metaKey", "repeat"]) await quiet(`a key with ${name}`, () => press("ArrowRight", { [name]: true }));
        for (const el of doc.querySelectorAll(".letter :is(input, select, textarea)")) await quiet(`a key in the field ${el.name}`, () => press("ArrowRight", {}, el));
      } else {
        await quiet("a swipe from the left edge", () => drag(10, 200)); await quiet("a swipe from the right edge", () => drag(380, 190)); await quiet("a short swipe", () => drag(200, 170));
        await quiet("a slanted swipe", () => drag(270, 120, 100)); await quiet("a finger that scrolls", () => drag(200, 190, -300)); await quiet("a swipe with two fingers", () => drag(270, 120, 0, doc.body, 2)); await quiet("a swipe in a field", () => drag(270, 120, 0, field));
      }
      doc.querySelector(".burger").click(); await quiet(`${way} behind the open menu`, () => turn(1)); doc.querySelector(".burger").click();
      doc.querySelector(".ticket").showModal(); await quiet(`${way} behind the attendance ticket`, () => turn(1)); doc.querySelector(".ticket").close();
      // The checks below begin where this one began.
      view.scrollTo({ top: 0, behavior: "instant" });
      if (view.getComputedStyle(root).scrollBehavior !== "auto") note("turns", "with less motion the page still glides");
    }
    // Last, because it takes the typefaces away: without them the first screen has to stay where it is.
    const places = () => [...doc.querySelectorAll(".hero :is(.name, .lead, .ways, .stage)")].map((el) => [el.className, el.getBoundingClientRect()]), before = places();
    for (const { cssRules: rules, ownerNode } of doc.styleSheets) for (let i = rules.length - 1; i >= 0; i--) if (rules[i].constructor.name === "CSSFontFaceRule" && rules[i].cssText.includes("url(")) ownerNode.sheet.deleteRule(i);
    await doc.fonts.ready;
    await new Promise((done) => setTimeout(done, 100));
    places().forEach(([name, { top, height }], i) => { const far = Math.max(Math.abs(top - before[i][1].top), Math.abs(height - before[i][1].height)); if (far > 2) note("jumps", `.${name} moves by ${Math.round(far)} pixels when its typeface arrives, in a window of ${width}`); });
  }

  for (const [name, src] of samples) for (const [width, height] of [[320, 640], [390, 844], [800, 1000], [1440, 900]]) {
    const doc = await open(width, height, false, src);
    // The letters are measured, not their box: a word can be wider than the box it stands in.
    for (const el of written(doc).filter(seen)) { const letters = doc.createRange(); letters.selectNodeContents(el); const { left, right } = letters.getBoundingClientRect(); if (left < -1 || right > width + 1) note("samples", `${name}: "${own(el).slice(0, 40)}" is cut off at ${width} pixels`); }
  }

  // Without scripts everything has to be there from the start.
  for (const el of plain.querySelectorAll(".name, .title, .lead, .facts, .slide img, .price, .care, .stage-of, .feat-says, .bio, .jobs li, .papers li, .spools li, .made li, .rows a, .top nav a, .now")) {
    if (!el.closest("dialog, [hidden]") && !seen(el)) note("missing", `${el.getAttribute("class") || el.tagName} in ${el.closest("[id]").id}`);
  }
  for (const [name, el] of Object.entries({ "a form that nobody would receive": plain.querySelector(".letter:not([action])"), "the pause button": plain.querySelector(".hush"), "the light switch": plain.querySelector(".lamp") })) if (el && seen(el)) note("missing", `Without scripts there is ${name}, which does nothing.`);

  for (const picture of pictures) {
    const image = new Image(), c = new OffscreenCanvas(200, 200).getContext("2d");
    await new Promise((done, stop) => Object.assign(image, { onload: done, onerror: () => stop(new Error(`${picture} did not open`)), src: picture }));
    c.drawImage(image, 0, 0, 200, 200);
    const { data } = c.getImageData(0, 0, 200, 200);
    let count = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && data[i + 1] - Math.max(data[i], data[i + 2]) > 16) count++;
    if (count > 40) note("colored", `${decodeURI(picture).split("/").pop()} has green in ${(count / 400).toFixed(1)}% of it`);
  }
  return page;
}
