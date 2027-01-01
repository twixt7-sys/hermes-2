// What the page can do: show its parts one after the other, the attendance code, the threads of the tools, the menu, the form. It needs no library.
// The page is complete without this file. What happens while you scroll is in motion.js.

// How far down a part of the page begins
const placeOf = (goal) => {
  if (goal.id === "top") return 0;
  // A project on the deck begins where the scroll opens it. motion.js knows where that is.
  if (goal.place) return goal.place();
  const y = goal.getBoundingClientRect().top + scrollY;
  return Math.max(0, y - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - parseFloat(getComputedStyle(goal).scrollMarginTop));
};

// Goes there at once. motion.js replaces it, because a gliding wheel has to know about every jump.
let jump = (y) => scrollTo({ top: y, behavior: "instant" });

// Work that can wait until the first picture is on the screen. Then it is done piece by piece, while the browser has nothing better to do.
const later = (work) => requestAnimationFrame(() => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(work, { timeout: 1500 }) : work())));

(() => {
  const root = document.documentElement;
  const one = (selector, from = document) => from.querySelector(selector), every = (selector, from = document) => [...from.querySelectorAll(selector)];
  const less = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 1023px)"), small = matchMedia("(max-width: 699px)"), mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n)), mix = (a, b, t) => a + (b - a) * t;
  // The same "random" numbers on every visit
  const chance = (n) => { let t = Math.imul(n + 0x6d2b79f5, 0x2c1b3c6d); t = Math.imul(t ^ (t >>> 15), 0x297a2d39 | 1); return ((t ^ (t >>> 13)) >>> 0) / 4294967296; };
  const step = (a, b, n) => { const t = clamp((n - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // Tells "act" whether an element is in the window, or within "margin" of it.
  const watch = (el, act, margin = "0px") => { const eye = new IntersectionObserver((seen) => act(seen.at(-1).isIntersecting, eye), { rootMargin: margin }); eye.observe(el); };
  // The device asks for less motion, and nobody chose to play it anyway.
  const calm = () => less.matches && !root.classList.contains("motion");
  // The visitor can stop everything that moves by itself.
  const still = () => root.classList.contains("still") || calm();

  // ---- Arriving. The four chosen frames get their colors once the film is there, or after a moment without it.

  later(() => root.classList.add("whole"));
  // The typeface changes the height of the text above. Whoever came for one part of the page is kept there until they move.
  const goal = /^#[a-z-]+$/.test(location.hash) && performance.getEntriesByType("navigation")[0]?.type === "navigate" && one(location.hash);
  const hold = goal && new ResizeObserver(() => jump(placeOf(goal)));
  if (hold) hold.observe(document.body);
  // From the first touch on, links glide to their section instead of jumping.
  const moved = () => { root.classList.add("moved"); if (hold) hold.disconnect(); };
  // A reload further down plays only the short opening, and comes back to this place.
  addEventListener("pagehide", () => { try { sessionStorage.below = Math.round(scrollY); } catch { /* Private window */ } });
  // Back and forward lead to a project too, and those all lie in the same place.
  addEventListener("popstate", () => { const part = /^#[a-z-]+$/.test(location.hash) && one(location.hash); if (part?.place) requestAnimationFrame(() => jump(placeOf(part))); });
  for (const kind of ["wheel", "touchstart", "keydown", "pointerdown", "resize"]) addEventListener(kind, moved, { once: true, passive: true });

  // While the opening plays, nothing else begins to move.
  const opened = new Promise((done) => {
    const look = (eye) => { if (!root.classList.contains("opening")) { eye?.disconnect(); done(); } };
    const eye = new MutationObserver(() => look(eye));
    eye.observe(root, { attributeFilter: ["class"] });
    look(eye);
  });
  const start = () => root.classList.add("ready"), here = (image) => image.decode().catch(() => {});
  Promise.race([Promise.all(every(".film img").map(here)), new Promise((done) => setTimeout(done, 2000))]).then(() => opened).then(start);

  // ---- Navigation: where you are, and the menu on small screens

  const menu = one("#menu"), burger = one(".burger"), stops = every("a", menu);
  // You are in the part that lies under a line, two fifths down the window. The browser tells when another one comes.
  const line = new IntersectionObserver((seen) => {
    const here = seen.findLast(({ isIntersecting }) => isIntersecting)?.target;
    if (here) stops.forEach((link) => (link.hash === `#${here.id}` ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current")));
  }, { rootMargin: "-40% 0px -60% 0px" });
  stops.forEach((link) => line.observe(one(link.hash)));

  const behind = [one("main"), one(".foot"), one(".skip")];
  function toggle(open) {
    root.classList.toggle("menu", open);
    burger.ariaExpanded = String(open);
    menu.inert = narrow.matches && !open;
    behind.forEach((part) => (part.inert = open));
  }
  toggle(false);
  burger.addEventListener("click", () => toggle(!root.classList.contains("menu")));
  menu.addEventListener("click", ({ target }) => { if (target.closest("a")) toggle(false); });
  one(".monogram").addEventListener("click", () => toggle(false));
  addEventListener("keydown", ({ key }) => { if (key === "Escape" && root.classList.contains("menu")) { toggle(false); burger.focus(); } });
  narrow.addEventListener("change", () => toggle(false));

  // ---- Turning the page: the left and right keys, or a swipe to the side, go to the part before or after.

  // A page is a part from the bar. Under Projects every project is one, because they all lie in the same place. The first of them comes with the headline.
  const pages = stops.flatMap(({ hash }) => { const part = one(hash); return [part, ...every(".project", part).slice(1)]; });
  // The page you are on, by the eye: the next one counts as soon as it fills most of the window.
  const pageAt = () => { const last = root.scrollHeight - innerHeight; return pages.findLastIndex((page) => Math.min(placeOf(page), last) <= scrollY + innerHeight * 0.27); };
  // While the page glides somewhere, the next press counts from there. So three quick ones go three pages on.
  let bound = null;
  const loose = () => (bound = null);
  document.addEventListener("click", ({ target }) => { const i = pages.findIndex(({ id }) => target.closest?.("a")?.hash === `#${id}`); bound = i < 0 ? null : { i, until: performance.now() + 2000 }; });
  for (const kind of ["wheel", "mousedown"]) addEventListener(kind, loose, { passive: true });
  addEventListener("popstate", loose);
  // Nothing turns behind the loading screen, the menu or the attendance ticket, or while the page is zoomed in with two fingers.
  const free = () => !["opening", "menu"].some((name) => root.classList.contains(name)) && !one("dialog[open]") && !(visualViewport?.scale > 1.01);
  // Fields, and whatever scrolls sideways itself, keep their own keys and swipes.
  const taken = (el) => { for (let at = el; at && at !== document.body; at = at.parentElement) if (at.matches?.("input, select, textarea, [contenteditable]") || (at.scrollWidth > at.clientWidth && /auto|scroll/.test(getComputedStyle(at).overflowX))) return true; return false; };
  // It goes there with a link, like the ones in the bar. So the address, the way it travels and the back button are the same.
  const hint = one(".turn:not(.go)"), go = one(".go");
  let known = false;
  // Where nothing moves, the way to change that comes first.
  const hinted = () => { const early = scrollY < innerHeight * 0.27; go.classList.toggle("on", early && calm()); hint.classList.toggle("on", early && !known && !calm()); };
  try { known = !!localStorage.turned; } catch { /* Private window */ }
  const turnPage = (by) => {
    const goal = pages[(bound?.until > performance.now() ? bound.i : pageAt()) + by];
    if (!goal) return false;
    const link = document.body.appendChild(Object.assign(document.createElement("a"), { href: `#${goal.id}`, hidden: true }));
    link.click();
    link.remove();
    if (!known) { known = true; remember("turned", "yes"); hinted(); }
    return true;
  };
  hinted();
  addEventListener("scroll", hinted, { passive: true });

  addEventListener("keydown", (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return loose();
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || !free() || taken(event.target)) return;
    // A key that is held down turns one page, not all of them.
    if (event.repeat || turnPage(by)) event.preventDefault();
  });

  // A swipe is one finger, quick and clearly sideways. At the edges of the screen it belongs to the phone, which goes back there.
  const EDGE = 32, FAR = 56, QUICK = 800;
  let swipe = null;
  addEventListener("touchstart", ({ touches, target, timeStamp }) => {
    const [{ clientX: x, clientY: y }] = touches;
    swipe = touches.length === 1 && x > EDGE && x < innerWidth - EDGE && free() && !taken(target) ? { x, y, timeStamp } : null;
  }, { passive: true });
  addEventListener("touchmove", (event) => {
    const { touches } = event;
    if (touches.length > 1) swipe = null;
    if (!swipe) return;
    const x = Math.abs(touches[0].clientX - swipe.x), y = Math.abs(touches[0].clientY - swipe.y);
    if (!swipe.sure) {
      if (Math.max(x, y) < 10) return;
      // The first bit of the way decides. A finger that scrolls stays a finger that scrolls.
      if (x > 1.5 * y) swipe.sure = true; else { swipe = null; return loose(); }
    }
    // Some browsers go back when a finger moves sideways, wherever it starts. Then both would happen.
    if (event.cancelable) event.preventDefault();
  }, { passive: false });
  addEventListener("touchcancel", () => (swipe = null));
  addEventListener("touchend", ({ changedTouches: [end], timeStamp }) => {
    const from = swipe;
    swipe = null;
    if (!from?.sure || timeStamp - from.timeStamp > QUICK || !free() || !getSelection().isCollapsed) return;
    const x = end.clientX - from.x, y = end.clientY - from.y;
    // A moment later, because Lenis stops every glide when a finger leaves the screen.
    if (Math.abs(x) >= FAR && Math.abs(x) >= 2 * Math.abs(y)) setTimeout(turnPage, 0, x < 0 ? 1 : -1);
  }, { passive: true });

  // ---- Light and dark, moving and still

  const remember = (name, value) => { try { value ? (localStorage[name] = value) : localStorage.removeItem(name); } catch { /* Private window: it lasts for this visit. */ } };
  const themeColor = one("[name=theme-color]");
  one(".lamp").addEventListener("click", () => {
    const change = () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      themeColor.content = getComputedStyle(root).getPropertyValue("--page").trim();
      remember("theme", next);
    };
    document.startViewTransition && !calm() ? document.startViewTransition(change) : change();
  });

  const hush = one(".hush");
  const quiet = (on) => { root.classList.toggle("still", on); hush.ariaPressed = String(on || calm()); };
  quiet(root.classList.contains("still"));
  // Where the device asks for less motion, the page begins again: with everything that moves, or without any of it. A browser that remembers nothing is told by the address.
  const play = (on) => {
    remember("motion", on ? "yes" : "");
    remember("still", "");
    const to = new URL(location.href);
    let kept = false;
    try { kept = !!localStorage.motion; } catch { /* Private window */ }
    to.searchParams.delete("motion");
    if (on && !kept) to.searchParams.set("motion", "yes");
    if (to.href === location.href) location.reload(); else location.replace(to);
  };
  go.addEventListener("click", () => play(true));
  hush.addEventListener("click", () => {
    if (less.matches) return play(calm());
    quiet(!root.classList.contains("still"));
    remember("still", root.classList.contains("still") ? "yes" : "");
  });

  // ---- The moving backgrounds, and the things that go round

  const hero = one(".hero"), backs = new Map();
  // What goes round rests while nobody sees it.
  if (hero) watch(hero, (seen) => hero.classList.toggle("away", !seen));
  // The map at the end: the longer a part of the page, the wider it is there.
  const map = every(".map a");
  if (map.length) watch(one(".map"), (seen) => {
    if (!seen) return;
    const long = map.map((link) => document.getElementById(link.hash.slice(1))?.offsetHeight ?? 0), all = long.reduce((sum, one) => sum + one, 0);
    map.forEach((link, i) => link.parentElement.style.setProperty("--part", (long[i] / all).toFixed(3)));
  }, "50%");
  if (!calm() && typeof scenes !== "undefined") {
    const letter = one(".card");
    const middles = {
      bath: (w, h) => [w / 2, h / 2, Math.max(300, Math.min(w, h) / 2)],
      // The brackets come out from behind him, at the height of his shoulders, and from behind the postcard.
      nest: (w, h, place) => { const him = hero.contains(place) && one(".figure"), a = place.getBoundingClientRect(), b = (him || letter).getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height * (him ? 0.4 : 0.5), h / 300]; },
    };
    // On the first screen the liquid rests as soon as the brackets come, and the brackets rest until then.
    const covered = (place) => hero.contains(place) && hero.hasAttribute("data-flood") !== (place.dataset.scene === "nest");
    // A background is prepared when its part of the page comes near.
    for (const place of every("[data-scene]")) watch(place, (seen, eye) => {
      if (!seen) return;
      eye.disconnect();
      opened.then(() => later(async () => {
        const back = await scenes.start(place, { still: () => still() || covered(place), middle: (w, h) => middles[place.dataset.scene](w, h, place) });
        if (back) backs.set(place, back);
        // The brackets are on the screen once, too faint to see. Then the first scroll does not have to wait for them.
        if (back && place.matches(".flood > *")) place.parentElement.animate({ visibility: ["visible", "visible"], opacity: [0.002, 0.002] }, 400);
      }));
    }, "50%");
    // The pointer stirs the developer.
    addEventListener("pointermove", ({ pointerType, clientX, clientY, target }) => {
      const place = pointerType === "mouse" && target.closest?.("section")?.querySelector(":scope > .scene"), back = backs.get(place);
      if (!back) return;
      const { left, top } = place.getBoundingClientRect();
      back.stir(clientX - left, clientY - top, 0.1);
    }, { passive: true });
    document.addEventListener("rush", ({ detail }) => backs.forEach((back) => back.hurry(detail)));
  }

  // Whoever walks through the film with the keyboard gets the frame they are on into the middle.
  every(".film .track").forEach((track) => track.addEventListener("focusin", ({ target }) => {
    if (!target.matches(":focus-visible")) return;
    const run = track.getAnimations?.()[0], half = track.firstElementChild, strip = track.parentElement, down = getComputedStyle(track).flexDirection === "column";
    const [whole, window, at] = down ? [half.offsetHeight, strip.offsetHeight, target.offsetTop + target.offsetHeight / 2] : [half.offsetWidth, strip.offsetWidth, target.offsetLeft + target.offsetWidth / 2];
    // The first frames cannot reach the middle. They stop at the edge.
    const part = Math.max(0, (at - window / 2) / whole);
    if (run) { const { duration } = run.effect.getComputedTiming(); run.currentTime = getComputedStyle(track).animationDirection === "reverse" ? duration * (1 - part) - 1 : duration * part; }
    else track.style.transform = `translate${down ? "Y" : "X"}(${-part * whole}px)`;
  }));

  // The keyboard can reach a project that lies under another one, or one that is not open yet. Then the page goes to where it is on top.
  const deck = one(".deck");
  deck?.addEventListener("focusin", ({ target }) => {
    const card = target.closest(".project"), { left, top, width, height } = target.getBoundingClientRect(), shown = document.elementFromPoint(left + width / 2, top + height / 2);
    if (card.place && target.matches(":focus-visible") && !(shown && card.contains(shown))) jump(card.place());
  });

  // ---- Parts. Whatever has several parts shows one of them, and has a button for each. While you scroll, motion.js turns them.

  // "go" shows part i. The buttons say which one it is. When motion.js knows where a part lies on the page, a click scrolls there.
  const stepped = (host, buttons, go) => {
    let now = Math.max(0, buttons.findIndex((button) => button.ariaPressed === "true"));
    host.steps = buttons.length;
    host.buttons = buttons;
    host.turn = (i) => {
      if (i === now || !buttons[i]) return;
      buttons.forEach((button, k) => (button.ariaPressed = String(k === i)));
      go(i, now);
      now = i;
    };
    // Without a place on the page the visitor decides from the first click on, not the scroll.
    const take = (i) => { if (!host.seek?.(i)) { host.taken = true; host.turn(i); } };
    buttons.forEach((button, i) => button.addEventListener("click", () => take(i)));
    host.take = take;
  };
  // Pulls slide i over the last one. "was" stays under it until it is covered.
  const pull = (glass, slides, i, back) => {
    if (slides[i].classList.contains("on")) return;
    glass.classList.add("turned");
    glass.classList.toggle("back", back);
    slides.forEach((slide, k) => { slide.classList.toggle("was", slide.classList.contains("on")); slide.classList.toggle("on", k === i); });
  };
  const only = (list, i) => list.forEach((el, k) => el.classList.toggle("on", k === i));
  const names = (host) => { const row = one(".parts", host); row.hidden = false; return every("button", row); };

  // Projects: a slide, or one of the three screens on a slide, and the text that belongs to it.
  for (const card of every(".project")) {
    const glass = one(".glass", card), slides = every(":scope > .slide", glass), says = every(".tell", card);
    const places = slides.flatMap((slide, k) => Array.from({ length: +slide.dataset.holds || 1 }, (_, n) => [k, n]));
    stepped(card, names(card), (i, last) => {
      const [k, n] = places[i], reel = slides[k].matches(".reel") && slides[k];
      pull(glass, slides, k, i < last);
      only(says, i);
      if (reel) { only(every(".phone", reel), n); reel.style.setProperty("--at", n); }
    });
    // The pictures behind the first one start loading when the project comes near.
    watch(card, (seen, eye) => { if (seen) { every("img", glass).forEach((picture) => (picture.loading = "eager")); eye.disconnect(); } }, "100%");
  }
  // A frame on the film opens its own project.
  every("[data-opens]").forEach((link) => link.addEventListener("click", () => {
    const more = one(".more"), i = +link.dataset.opens;
    // Where the scroll turns the parts, the link leads to the moment of that part.
    if (more.at?.(0) != null) { more.opened = i; setTimeout(() => (more.opened = null)); }
    else { more.taken = true; more.turn(i); }
  }));

  const offers = one(".offers"), way = one(".way"), feats = one(".feats"), record = one(".record"), loom = one(".loom");
  if (offers) { const slides = every(".offer", offers), host = offers.closest(".act"); stepped(host, names(host), (i, last) => pull(offers, slides, i, i < last)); }
  if (way) { const all = every(".stage-of", way), host = way.closest(".act"), walk = one(".walk", way); stepped(host, names(host), (i) => { only(all, i); walk.style.setProperty("--p", (i + 1) / all.length); }); walk.style.setProperty("--p", 1 / all.length); }
  if (feats) { const all = every(".feat", feats); stepped(feats.closest(".act"), every(".feat button", feats), (i) => only(all, i)); }
  if (record) { const sheets = every(".sheet", record); stepped(record.closest(".act"), every(".paper", record), (i) => only(sheets, i)); }

  // ---- Tools: a thread from every tool to every project that is made with it

  if (loom) {
    const NS = "http://www.w3.org/2000/svg", net = loom.appendChild(document.createElementNS(NS, "svg")), answer = one(".answer", loom);
    const tools = every("[data-tool]", loom), made = every("[data-made]", loom), threads = [];
    net.setAttribute("class", "threads");
    net.ariaHidden = "true";
    made.forEach((project, to) => project.dataset.made.split("|").forEach((name) => {
      const from = tools.findIndex((tool) => tool.dataset.tool === name);
      if (from < 0) return;
      const path = net.appendChild(document.createElementNS(NS, "path"));
      path.setAttribute("pathLength", "1");
      threads.push({ from, to, path });
    }));
    const lay = () => {
      const { left, top } = loom.getBoundingClientRect(), box = (el) => el.getBoundingClientRect(), air = 8, x0 = Math.max(...tools.map((tool) => box(one("b", tool)).right)) - left + air, x1 = box(made[0]).left - left - air, bend = Math.min(24, (x1 - x0) * 0.16);
      const y = (el) => { const b = box(el); return b.top + b.height / 2 - top; };
      // Threads that end in the same place lie next to each other there.
      const spread = (list, thread) => (list.indexOf(thread) - (list.length - 1) / 2) * Math.min(5, 26 / list.length);
      for (const thread of threads) {
        const a = y(tools[thread.from]), b = y(made[thread.to]) + spread(threads.filter(({ to }) => to === thread.to), thread);
        thread.path.setAttribute("d", `M${x0.toFixed(1)} ${a.toFixed(1)}h${bend.toFixed(1)}L${(x1 - bend).toFixed(1)} ${b.toFixed(1)}H${x1.toFixed(1)}`);
      }
    };
    // What is lit: the threads of one project, or while the mouse is on a tool, the threads of that tool.
    const light = (yes) => {
      threads.forEach((thread) => { const on = yes(thread); thread.path.setAttribute("class", on ? "on" : ""); if (on) net.append(thread.path); });
      tools.forEach((tool, i) => tool.classList.toggle("on", threads.some((thread) => thread.from === i && yes(thread))));
    };
    const show = (i) => { light(({ to }) => to === i); answer.textContent = made[i].dataset.says; };
    let chosen = 0;
    stepped(loom.closest(".act"), made, (i) => { chosen = i; show(i); });
    new ResizeObserver(lay).observe(loom);
    document.fonts?.ready.then(lay);
    show(0);
    tools.forEach((tool, i) => {
      tool.addEventListener("pointerenter", ({ pointerType }) => {
        if (pointerType !== "mouse") return;
        light(({ from }) => from === i);
        const used = made.filter((_, k) => threads.some((thread) => thread.from === i && thread.to === k)).map((project) => project.textContent.trim());
        answer.textContent = `${tool.dataset.tool} is in ${[used.slice(0, -1).join(", "), used.at(-1)].filter(Boolean).join(" and ")}.`;
      });
      tool.addEventListener("pointerleave", () => show(chosen));
    });
  }

  // ---- A magnifying glass over the big pictures, for the mouse

  // How big a picture is shown, and how much of its left side is cut off.
  const shown = (picture, w, h) => { const size = Math.max(w / picture.naturalWidth, h / picture.naturalHeight), wide = picture.naturalWidth * size; return { size, wide, left: (w - wide) / 2 }; };
  const LARGER = 1.9;
  for (const view of every(".project .glass")) {
    let lens = null;
    const lift = () => { lens?.classList.remove("on"); view.style.cursor = ""; };
    view.addEventListener("pointermove", ({ pointerType, clientX, clientY }) => {
      const picture = one(".slide.on:not(.reel) > picture img", view);
      if (pointerType !== "mouse" || !mouse.matches || !picture?.naturalWidth) return lift();
      lens ??= view.appendChild(Object.assign(document.createElement("span"), { className: "lens", ariaHidden: "true" }));
      const { left, top, width, height } = picture.getBoundingClientRect(), fine = picture.offsetWidth / width, x = (clientX - left) * fine, y = (clientY - top) * fine, side = picture.parentElement.offsetLeft, above = picture.parentElement.offsetTop;
      const half = lens.offsetWidth / 2, source = `url("${picture.currentSrc}")`, whole = shown(picture, width * fine, height * fine);
      if (lens.style.backgroundImage !== source) lens.style.backgroundImage = source;
      lens.style.backgroundSize = `${whole.wide * LARGER}px auto`;
      lens.style.backgroundPosition = `${half - (x - whole.left) * LARGER}px ${half - y * LARGER}px`;
      lens.style.transform = `translate(${x + side - half}px, ${y + above - half}px)`;
      lens.classList.add("on");
      view.style.cursor = "none";
    });
    view.addEventListener("pointerleave", lift);
  }

  // ---- Codes made of loose squares. When a code changes, squares slide from where they are to where they are needed.

  function mosaic(canvas, time = 620) {
    let size = 0, w = 0, now = [], since = -1e9, busy = false;
    const pen = canvas.getContext("2d"), key = ([x, y]) => x + y * 1000;
    const draw = () => {
      busy = false;
      if (!w || !size) return;
      if (canvas.width !== w) canvas.width = canvas.height = w; else pen.clearRect(0, 0, w, w);
      // Four empty squares on every side, which scanners need.
      const n = size + 8, unit = Math.floor(w / n), start = Math.floor((w - unit * n) / 2) + 4 * unit, age = performance.now() - since;
      pen.fillStyle = "#101010";
      for (const [x, y, full, fx = x, fy = y, fs = full, wait = 0] of now) {
        const t = clamp((age - wait * time * 0.45) / (time * 0.55), 0, 1), s = Math.round(unit * mix(fs, full, step(0, 1, t))), air = (unit - s) / 2;
        if (s > 0) pen.fillRect(Math.round(start + mix(fx, x, step(0, 0.55, t)) * unit + air), Math.round(start + mix(fy, y, step(0.45, 1, t)) * unit + air), s, s);
      }
      if (age < time) { busy = true; requestAnimationFrame(draw); }
    };
    return {
      fit(width) { w = Math.round(width * Math.min(devicePixelRatio || 1, 2)); if (!busy) draw(); },
      show(grid, still) {
        const before = now, all = grid.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [[x, y, 1]] : [])));
        const had = new Set(before.map(key)), has = new Set(all.map(key)), loose = before.filter((spot) => spot[2] && !has.has(key(spot)));
        size = grid.length;
        now = all.map(([x, y]) => {
          if (still || had.has(key([x, y]))) return [x, y, 1];
          if (!loose.length) return [x, y, 1, x, y, 0, chance(x * 91 + y)];
          // The nearest square that is not needed any more moves here.
          let best = 0, near = 1e9;
          loose.forEach((spot, i) => { const far = Math.abs(spot[0] - x) + Math.abs(spot[1] - y); if (far < near) { near = far; best = i; } });
          const [[fx, fy]] = loose.splice(best, 1);
          return [x, y, 1, fx, fy, 1, chance(x * 91 + y)];
        });
        if (!still) now.push(...loose.map(([x, y]) => [x, y, 0, x, y, 1, chance(x * 91 + y)]));
        since = still ? -1e9 : performance.now();
        if (!busy) draw();
      },
    };
  }

  // ---- The attendance code: real, and only good for 7 seconds

  const CODE = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  // The same five letters on every phone at the same moment.
  function codeFor(slot) {
    let n = (slot ^ 0x5bd1e995) >>> 0, text = "";
    for (let i = 0; i < 5; i++) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d + i * 2) >>> 0; text += CODE[(n >>> 9) % CODE.length]; }
    return text;
  }
  const tile = one(".checkin .code"), able = typeof qr === "function";
  if (tile && able) {
    // The big one, and its frame on the film. Both show the same code at the same moment.
    const codes = [tile, ...every(".film .code")].map((place) => {
      const face = Object.assign(document.createElement("canvas"), { ariaHidden: "true" }), code = { ...mosaic(face), place, face };
      new ResizeObserver(() => code.fit(place.clientWidth)).observe(place);
      watch(place, (seen) => { code.near = seen; slot ? tick() : later(tick); }, "50%");
      return code;
    });
    const box = tile.closest(".checkin"), letters = one(".letters", box), next = one(".next", box), ticks = one(".ticks", box);
    const local = !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])/.test(location.hostname);
    const address = (local && one("link[rel=canonical]")?.href) || location.href.split("#")[0];
    let slot = 0, timer = 0;
    [letters, next, ticks].forEach((part) => (part.hidden = false));
    function tick() {
      clearTimeout(timer);
      if (!codes.some((code) => code.near)) return;
      const now = Date.now(), fresh = Math.floor(now / 7000), left = 7 - (Math.floor(now / 1000) % 7);
      if (fresh !== slot) {
        const grid = qr(`${address}#in-${codeFor(fresh)}`);
        // Until the first live code is ready, the one that came with the page stays.
        if (!slot) codes.forEach(({ place, face }) => place.replaceChildren(face));
        codes.forEach((code) => code.show(grid, !slot || still()));
        slot = fresh;
        letters.textContent = codeFor(slot);
        // Some codes are wider than others.
        letters.style.removeProperty("--fit");
        letters.style.setProperty("--fit", Math.min(1, letters.clientWidth / letters.scrollWidth));
        tile.href = `#in-${codeFor(slot)}`;
      }
      one("b", next).textContent = left;
      [...ticks.children].forEach((part, i) => part.classList.toggle("on", i < left));
      timer = setTimeout(tick, 1000 - (now % 1000) + 5);
    }
  }

  // Someone scanned the code, or tapped it, and landed here.
  const ticket = one(".ticket");
  function admit(event) {
    const code = location.hash.match(/^#in-([0-9A-Z]{5})$/)?.[1];
    if (!code) return;
    // The moment of the scan counts, not the time a slow phone needs to load the page.
    const now = Math.floor((event ? Date.now() : performance.timeOrigin) / 7000);
    let back = 0;
    while (back < 4000 && codeFor(now + 1 - back) !== code) back++;
    const age = (back - 1) * 7, good = back < 3;
    one("h2", ticket).textContent = good ? "You’re in." : "Too late.";
    one(".lead", ticket).textContent = good ? "That code is already changing. Nobody can check in for you with a photo of it."
      : `That code died ${back === 4000 ? "long" : age < 90 ? `${age} seconds` : `${Math.round(age / 60)} minutes`} ago. This is how the system stops friends from checking in for each other.`;
    history.replaceState(null, "", location.pathname + location.search);
    if (!ticket.open) ticket.showModal();
    one("h2", ticket).focus({ preventScroll: true });
  }
  addEventListener("hashchange", admit);
  admit();

  // ---- KnowingEye counts how often a student leaves the exam. So does this page, for a moment.

  const noticed = one("[data-noticed]");
  if (noticed) {
    const says = noticed.textContent, scene = noticed.closest(".project");
    let gone = 0;
    document.addEventListener("visibilitychange", () => {
      const { top, bottom, left, width } = scene.getBoundingClientRect(), middle = innerHeight / 2;
      if (document.hidden) { gone = top < middle && bottom > middle && scene.contains(document.elementFromPoint(left + width / 2, middle)) ? Date.now() : 0; return; }
      const away = Math.round((Date.now() - gone) / 1000);
      if (!gone || away < 2) return;
      noticed.textContent = `You left this page for ${away < 120 ? `${away} seconds` : `${Math.round(away / 60)} minutes`}. It counts that too.`;
      setTimeout(() => (noticed.textContent = says), 9000);
    });
  }

  // ---- The message writes itself. The form sends it by email. A text, and a code that carries it to your phone, know the same words.

  const form = one(".letter"), stamp = one(".stamp");
  if (form) {
    const ask = one(".ask", form), picks = every("select", ask), text = one('.address a[href^="sms:"]'), number = text.href.match(/^sms:([+\d]+)/)[1];
    const says = one(".says", form), send = one("[type=submit]", form), other = one(".other", form), byText = one('[href^="sms:"]', other), byMail = one('[href^="mailto:"]', other), byCopy = one("button", other), quietly = says.textContent;
    let code = null, near = false;
    // Some browsers make a list as wide as its longest choice. There it gets the width of the chosen one.
    const snug = () => {
      if (CSS.supports("field-sizing: content")) return;
      const ruler = ask.appendChild(document.createElement("span"));
      ruler.style = "position: absolute; visibility: hidden; white-space: nowrap";
      for (const list of picks) { ruler.textContent = list.value; list.style.width = `${(ruler.getBoundingClientRect().width / parseFloat(getComputedStyle(ask).fontSize) + 0.06).toFixed(3)}em`; }
      ruler.remove();
    };
    // The sentence as it stands there. Whoever has not said their name yet leaves that part out.
    const sentence = (who = true) => {
      const { name, email } = form.elements, whole = [...ask.childNodes].map((part) => part.querySelector?.("select, input").value.trim() ?? part.textContent).join("");
      if (!who) return whole.replace(/ I’m [^]*?\. I need/, " I need").replace(/ Write back to [^]*$/, "").trim();
      return whole.replace(name.value.trim() ? "" : / I’m \./, "").replace(email.value.trim() ? "" : / Write back to \./, "").trim();
    };
    // The code on the stamp holds about a hundred letters. A longer sentence goes in without the name and the address: a text shows who sent it.
    const coded = () => { try { return qr(`SMSTO:${number}:${sentence()}`); } catch { return qr(`SMSTO:${number}:${sentence(false)}`); } };
    const all = () => [sentence(), form.elements.message.value.trim()].filter(Boolean).join("\n\n");
    const write = () => {
      snug();
      text.href = `sms:${number}?&body=${encodeURIComponent(sentence())}`;
      if (near) code.show(coded(), still());
    };
    if (able) {
      const place = one(".code", stamp), face = place.appendChild(document.createElement("canvas"));
      code = mosaic(face, 480);
      place.hidden = one(".scan").hidden = false;
      new ResizeObserver(() => code.fit(face.clientWidth)).observe(face);
      watch(form, (seen, eye) => { if (seen) { near = true; write(); eye.disconnect(); } }, "100%");
    }
    document.fonts?.addEventListener?.("loadingdone", snug);
    ask.addEventListener("change", write);
    let typing = 0;
    ask.addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(write, 400); });
    write();
    // The price you ask about is the thing you ask for.
    every("[data-asks]").forEach((link) => link.addEventListener("click", () => { picks[0].selectedIndex = clamp(+link.dataset.asks, 0, picks[0].length - 1); write(); }));

    // Every field says what is wrong with it, in words, right under the sentence.
    const fields = [form.elements.name, form.elements.email];
    const problem = (field) => (!field.value.trim() ? `Your ${field.name} is missing.` : field.validity.typeMismatch ? "This email looks incomplete." : "");
    const mark = (field, wrong) => {
      const notes = one(".wrongs", form);
      let note = one(`#${field.id}-wrong`, notes);
      field.ariaInvalid = wrong ? "true" : null;
      if (!wrong) { note?.remove(); field.removeAttribute("aria-describedby"); return; }
      note ??= notes.appendChild(Object.assign(document.createElement("small"), { id: `${field.id}-wrong` }));
      note.textContent = wrong;
      field.setAttribute("aria-describedby", note.id);
    };
    fields.forEach((field) => field.addEventListener("input", () => { if (field.ariaInvalid && !problem(field)) mark(field, ""); }));
    const tell = (words, loud = true) => { says.textContent = words; says.classList.toggle("loud", loud); };
    // When email does not work, nobody has to type it all again.
    const hand = (words) => { tell(words); byText.href = `sms:${number}?&body=${encodeURIComponent(all())}`; if (byMail) byMail.href = `${byMail.href.split("?")[0]}?subject=${encodeURIComponent(sentence(false).replace(/^Hi [^,]+, /, ""))}&body=${encodeURIComponent(all())}`; other.hidden = false; };

    form.noValidate = true;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const wrong = fields.filter((field) => { mark(field, problem(field)); return problem(field); });
      if (wrong.length) { wrong[0].focus(); return; }
      if (!form.hasAttribute("action")) return hand(`My inbox is not connected here yet. Your words are safe: send them as a text${byMail ? " or an email" : ""}.`);
      other.hidden = true;
      send.disabled = true;
      tell("Sending", false);
      try {
        const { need, for: whom, when, ...rest } = Object.fromEntries(new FormData(form));
        const answer = await fetch(form.getAttribute("action"), { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, signal: AbortSignal.timeout(20000), body: JSON.stringify({ ...rest, subject: `${rest.name}: ${need}, ${whom}, ${when}`, message: [sentence(), rest.message.trim()].filter(Boolean).join("\n\n") }) });
        const { success } = await answer.json();
        if (!answer.ok || !success) throw new Error("not sent");
        form.reset();
        write();
        tell("Sent. My answer comes to your email.");
        setTimeout(() => tell(quietly, false), 12000);
      } catch {
        hand("That did not go through. Your words are still here: try again, or send them as a text.");
      }
      send.disabled = false;
    });
    byCopy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(all()); } catch { return; } byCopy.textContent = "Copied"; setTimeout(() => (byCopy.textContent = "Copy the message"), 2000); });
  }

  // ---- What time it is where he lives, and when his next working day starts

  const clock = one(".clock");
  if (clock) {
    const { from, to } = clock.dataset, time = one("b", clock), says = one("span", clock), read = (options) => new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", ...options }).format(new Date());
    const tell = () => {
      const hour = +read({ hour: "2-digit", hourCycle: "h23" }), day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(read({ weekday: "short" }));
      time.textContent = read({ hour: "numeric", minute: "2-digit" });
      says.textContent = day > 4 || (day === 4 && hour >= to) ? "I’m back at work on Monday." : hour < from ? `I start work at ${from} AM.` : hour < to ? "I’m at work right now." : `I start work again at ${from} AM.`;
      setTimeout(tell, 60020 - (Date.now() % 60000));
    };
    later(() => { tell(); clock.hidden = false; });
  }

  const copy = one("[data-copy]");
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    const says = copy.textContent;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(copy.dataset.copy); } catch { return; }
      copy.textContent = "Copied";
      setTimeout(() => (copy.textContent = says), 2000);
    });
  }
})();
