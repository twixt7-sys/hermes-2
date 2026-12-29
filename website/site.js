// Moves the brackets, runs the attendance code, and handles the few buttons. The page works without this file.
(() => {
  const root = document.documentElement, main = document.querySelector("main");
  const one = (selector, from = document) => from.querySelector(selector), every = (selector, from = document) => [...from.querySelectorAll(selector)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n)), mix = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t);
  const late = (t) => 1 - (1 - t) ** 4;

  // ---- The dock: where you are, and how far through the page

  const stops = every(".stops a").map((link) => ({ link, scene: one(link.hash), top: 0, bottom: 0 })), list = one(".stops"), home = one(".home");
  // The window: where it is on the page, its size, and how far it can scroll. Noted once per frame, before anything changes,
  // because asking after a change makes the browser lay out the whole page again.
  const view = { x: 0, y: 0, w: innerWidth, h: innerHeight, high: 0 };
  let current = null;
  function showPlace() {
    const middle = view.y + view.h / 2, here = stops.find(({ top, bottom }) => top <= middle && bottom > middle) ?? null;
    home.style.setProperty("--read", (view.high > 0 ? clamp(view.y / view.high, 0, 1) * 100 : 0).toFixed(1));
    if (here === current) return;
    current?.link.removeAttribute("aria-current");
    here?.link.setAttribute("aria-current", "true");
    current = here;
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: here ? here.link.offsetLeft - list.clientWidth / 2 + 22 : 0, behavior: calm.matches ? "auto" : "smooth" });
  }

  // With the keyboard, the scene that has the focus fills the window. Between two scenes the brackets could fly over it.
  main.addEventListener("focusin", ({ target }) => {
    const scene = target.closest(".scene");
    if (scene && target.matches(":focus-visible") && scene.offsetHeight < innerHeight * 1.15) requestAnimationFrame(() => scrollTo({ top: scene.offsetTop + (scene.offsetHeight - innerHeight) / 2 }));
  });

  // ---- The brackets. They belong to a frame on the page and fly to the next one as you scroll.

  const UNIT = 213; // The logo is this wide from corner to corner.
  const pointer = { x: 0, y: 0 }, lamp = { x: 0, y: 0 };
  let frames = [], running = false, last = 0, ready = false, held = null, flash = 0;
  // Where the two brackets are between frames: 2.5 is halfway from the third frame to the fourth.
  const at = { first: null, second: null };
  // A move that is not tied to scrolling: arriving, or a frame that changed its shape.
  let shift = null;
  // The two brackets, and the T while the logo is on the page. Each has a canvas and a function that draws it.
  let pieces = [];
  // The most dots per pixel the metal is drawn with, and how long the last frames took.
  let finest = 2, gaps = [];

  // The scroll position where a frame's scene fills the window.
  function rest(el, middle) {
    const box = el.closest(".scene").getBoundingClientRect();
    return box.height < innerHeight * 1.15 ? box.top + scrollY + (box.height - innerHeight) / 2 : middle - innerHeight / 2;
  }

  function measure() {
    const high = Math.max(0, root.scrollHeight - innerHeight);
    Object.assign(view, { x: scrollX, y: scrollY, w: innerWidth, h: innerHeight, high });
    for (const stop of stops) { const box = stop.scene.getBoundingClientRect(); stop.top = box.top + view.y; stop.bottom = box.bottom + view.y; }
    frames = every(".frame").map((el) => {
      const box = el.getBoundingClientRect();
      if (!box.width) return null;
      const style = getComputedStyle(el), mark = el.classList.contains("mark"), s = mark ? box.width / UNIT : parseFloat(style.getPropertyValue("--s"));
      const x = box.left + scrollX, y = box.top + scrollY;
      return { el, mark, x, y, w: box.width, h: box.height, s, bar: mark ? s * 16.5 : parseFloat(style.getPropertyValue("--bar")), stop: clamp(rest(el, y + box.height / 2), 0, high), glow: glows.get(el) ?? [[0, 0, 0], [0, 0, 0]] };
    }).filter(Boolean);
    wake();
  }

  // The average color of a picture near each bracket. The metal reflects a little of it.
  // The picture is shrunk to 6 by 6 pixels in the background, so scrolling never waits for it.
  const glows = new WeakMap(), tiny = Object.assign(document.createElement("canvas"), { width: 6, height: 6 }).getContext("2d", { willReadFrequently: true });
  function reflect(el) {
    const picture = el.matches(".trio") ? one('[data-at="0"] img', el) : one("img.lit", el);
    if (!picture) return;
    const take = async () => {
      try {
        const file = await (await fetch(picture.currentSrc)).blob(), small = await createImageBitmap(file, { resizeWidth: 6, resizeHeight: 6, resizeQuality: "medium" });
        tiny.drawImage(small, 0, 0);
        const color = (x, y, w, h) => { const sum = [0, 0, 0]; tiny.getImageData(x, y, w, h).data.forEach((v, i) => { if (i % 4 < 3) sum[i % 4] += v / 255 / (w * h); }); return sum; };
        glows.set(el, [color(0, 0, 3, 3), color(3, 3, 3, 3)].map((sum) => sum.map((v) => v * 0.55)));
        // The name must not cross a bright picture.
        const place = el.closest(".panel, .scene:not(.hero, .more)");
        if (place && el.matches(".wide") && Math.max(...color(0, 5, 3, 1)) > 0.5) place.classList.add("apart");
        measure();
      } catch { /* Opened straight from the folder: browsers keep pictures private there. */ }
    };
    picture.complete && picture.naturalWidth ? take() : picture.addEventListener("load", take, { once: true });
  }

  function aim(y) {
    let i = 0;
    while (i < frames.length - 2 && y > frames[i + 1].stop) i++;
    const a = frames[i], b = frames[i + 1] ?? a, p = clamp((y - a.stop) / (b.stop - a.stop || 1), 0, 1);
    return { first: i + soft(clamp((p - 0.2) / 0.48, 0, 1)), second: i + soft(clamp((p - 0.32) / 0.48, 0, 1)), near: p < 0.5 ? a : b };
  }

  // One bracket's place on the page: its corner, size, thickness, color and turn.
  function pose(which, g) {
    const i = clamp(Math.floor(g), 0, frames.length - 1), a = frames[i], b = frames[Math.min(i + 1, frames.length - 1)], t = g - i, side = which === "first" ? 1 : -1, n = side > 0 ? 0 : 1;
    const corner = (f) => (side > 0 ? [f.x, f.y + 62 * f.s] : [f.x + f.w, f.y + f.h - 62 * f.s]);
    const [ax, ay] = corner(a), [bx, by] = corner(b), lift = Math.sin(Math.PI * t), wide = Math.min(view.w * 0.05, 64);
    return { x: mix(ax, bx, t) - side * lift * wide, y: mix(ay, by, t), s: mix(a.s, b.s, t), bar: mix(a.bar, b.bar, t), glow: a.glow[n].map((v, c) => mix(v, b.glow[n][c], t) * (1 - lift)), turn: [lift * 0.9, -lift * 1.1], shade: 1 - lift * 0.5, most: [Math.max(a.s, b.s), Math.max(a.bar, b.bar)], mark: a.mark && t === 0 ? a : null };
  }

  function between(from, to, t) {
    return { ...to, x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), s: mix(from.s, to.s, t), bar: mix(from.bar, to.bar, t), turn: to.turn.map((v, i) => mix(from.turn[i], v, t)) };
  }

  // Draws a piece around a point on the page. The room it needs now is measured from that point. "plan" is the most it needs until the next frame.
  function put(piece, x, y, room, plan, look) {
    // Thin edges look jagged on screens with few dots, so there the metal is drawn twice as fine. Very large pieces do not need it.
    const dots = devicePixelRatio || 1, need = plan.map((most, i) => Math.max(most, room[2 + i])), best = Math.min(finest, dots < 1.5 && need[0] * need[1] < 5e5 ? 2 : dots);
    // A new canvas takes long, and the page would stand still. If a piece can keep the one it has by being drawn a little less finely, it does.
    const fits = Math.min(...need.map((n, i) => (piece.size[i] - 2) / n)), least = Math.min(best, dots < 1.5 ? dots : dots * 0.75), sharp = fits >= least ? Math.min(best, fits) : best;
    // The canvas sits on whole dots, so the metal stays crisp.
    const left = Math.floor((x + room[0]) * dots) / dots, top = Math.floor((y + room[1]) * dots) / dots;
    const size = need.map((n, i) => { const now = piece.size[i], dotted = n * sharp + 2; return dotted <= now + 0.01 && dotted > now * 0.5 ? now : Math.ceil(dotted / 32) * 32; });
    const box = [left - x, top - y, size[0] / sharp, size[1] / sharp], { style } = piece.canvas;
    piece.size = size;
    piece.draw({ ...look, box, sharp, seen: [x - view.x, y - view.y], view: [view.w, view.h], lamp: [lamp.x * 0.5, lamp.y * 0.5] });
    style.width = `${box[2]}px`; style.height = `${box[3]}px`;
    style.transform = `translate(${left}px,${top}px)`;
  }

  function paint(piece, side, p) {
    const lean = p.mark ? [lamp.y * -0.5, lamp.x * 0.6] : [0, 0], tilt = [p.turn[0] + lean[0], p.turn[1] + lean[1]];
    const shape = { side, arm: 73 * p.s, bar: p.bar, tilt, pivot: p.mark ? [106.5 * p.s, 66 * p.s] : [0, 0] };
    const [, , w, h] = metal.room({ side, arm: 73 * p.most[0], bar: p.most[1], tilt: [0, 0], pivot: [0, 0] });
    put(piece, p.x, p.y, metal.room(shape), [w * 1.12, h * 1.12], { ...shape, screen: p.glow, shadow: 0.85 * p.shade, flash });
  }

  function paintLetter(piece, f) {
    const r = 96 * f.s;
    put(piece, f.x + f.w / 2, f.y + f.h / 2, [-r, -r, r * 2, r * 2], [r * 2, r * 2], { unit: f.s, tilt: [lamp.y * -0.5, lamp.x * 0.6] });
    root.classList.add("solid");
  }

  function frame(now) {
    const gap = now - last, dt = Math.min(0.05, gap / 1000 || 0.016);
    last = now;
    view.x = scrollX; view.y = scrollY;
    if (ready) keepUp(gap);
    showPlace();
    let moving = false;
    if (frames.length) {
      const goal = aim(view.y), ease = 1 - Math.exp(-dt * 13);
      if (goal.near !== held) {
        held?.el.classList.remove("on");
        goal.near.el.classList.add("on");
        if (held) flash = 1;
        held = goal.near;
      }
      if (ready) {
        for (const name of ["first", "second"]) {
          at[name] = at[name] === null || Math.abs(goal[name] - at[name]) < 0.0008 ? goal[name] : mix(at[name], goal[name], ease);
          moving ||= at[name] !== goal[name];
        }
        for (const axis of ["x", "y"]) {
          const gap = pointer[axis] - lamp[axis];
          lamp[axis] = Math.abs(gap) < 0.001 ? pointer[axis] : lamp[axis] + gap * (1 - Math.exp(-dt * 7));
          moving ||= lamp[axis] !== pointer[axis];
        }
        flash = flash < 0.02 ? 0 : flash * Math.exp(-dt * 7);
        moving ||= flash > 0;
        let poses = { first: pose("first", at.first), second: pose("second", at.second) };
        if (shift) {
          const t = clamp((now - shift.since) / shift.time, 0, 1), e = shift.ease(t);
          for (const name of ["first", "second"]) poses[name] = between(shift.from[name], poses[name], e);
          if (t === 1) shift = null; else moving = true;
        }
        shown = poses;
        paint(pieces[0], 1, poses.first);
        paint(pieces[1], -1, poses.second);
        const logo = frames[0];
        if (pieces[2] && logo.mark && view.y < logo.y + logo.h * 1.3) paintLetter(pieces[2], logo);
      }
    }
    if (moving) requestAnimationFrame(frame); else running = false;
  }

  // A computer that cannot keep up first draws less finely. If that is not enough, the drawn brackets take over.
  function keepUp(gap) {
    gaps = [...gaps.slice(-47), gap];
    if (!metal.tooSlow(gaps)) return;
    gaps = [];
    if (finest > 1) finest = 1; else goFlat();
  }
  function goFlat() {
    ready = false;
    root.classList.remove("solid");
    root.classList.add("flat");
    pieces.forEach(({ canvas }) => canvas.remove());
  }
  let shown = null;
  function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  // A frame changed its shape: the brackets go from where they are to where they belong now.
  function regrip(time = 520) {
    if (ready && shown) shift = { from: shown, since: performance.now(), time, ease: late };
    measure();
  }

  function arrive() {
    ready = true;
    measure();
    if (scrollY > innerHeight * 0.4) return;
    const f = frames[0], out = (side) => ({ x: f.x + f.w / 2 - side * innerWidth * 0.75, y: f.y + f.h / 2 - side * innerHeight * 0.67, s: f.s * 1.9, bar: f.bar * 1.9, turn: [side * -1.2, side * 1.7] });
    shift = { from: { first: out(1), second: out(-1) }, since: performance.now(), time: 1500, ease: late };
    setTimeout(() => { flash = 1; wake(); }, 620);
  }

  function startMetal() {
    if (calm.matches || typeof metal === "undefined") return goFlat();
    pieces = Array.from({ length: one(".mark") ? 3 : 2 }, () => ({ canvas: main.appendChild(Object.assign(document.createElement("canvas"), { className: "metal", ariaHidden: "true" })), size: [0, 0] }));
    // Phones can take the graphics card away from a page that waits in the background.
    pieces.forEach(({ canvas }) => canvas.addEventListener("webglcontextlost", goFlat));
    metal.start(pieces.map(({ canvas }) => canvas)).then((draw) => {
      if (!draw) return goFlat();
      pieces.forEach((piece, i) => (piece.draw = draw[i]));
      arrive();
    });
  }

  addEventListener("scroll", wake, { passive: true });
  addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX / innerWidth - 0.5; pointer.y = event.clientY / innerHeight - 0.5;
    const eye = one(".pupil"), box = eye.parentNode.getBoundingClientRect(), dx = event.clientX - box.left - box.width / 2, dy = event.clientY - box.top - box.height / 2, far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / 90);
    eye.style.translate = `${((dx / far) * 4.2 * reach).toFixed(2)}px ${((dy / far) * 2.4 * reach).toFixed(2)}px`;
    if (ready) wake();
  }, { passive: true });
  new ResizeObserver(measure).observe(main);
  addEventListener("resize", measure);
  document.fonts?.addEventListener?.("loadingdone", measure);

  // ---- Three phones: tap one and it takes the middle

  for (const trio of every(".trio")) {
    const phones = every("button", trio);
    // The phone "from" places to the right of the middle takes the middle.
    const bring = (from) => {
      if (!from) return;
      for (const phone of phones) {
        const next = ((+phone.dataset.at - from + 4) % 3) - 1;
        phone.dataset.at = next;
        phone.ariaPressed = String(!next);
      }
      flash = 1;
      reflect(trio);
      wake();
    };
    trio.addEventListener("click", (event) => bring(+event.target.closest("button")?.dataset.at || 0));
    // A swipe does the same.
    let since = null;
    trio.addEventListener("pointerdown", (event) => { since = event.pointerType === "touch" ? event.clientX : null; });
    trio.addEventListener("pointerup", (event) => {
      const far = since === null ? 0 : event.clientX - since;
      since = null;
      if (Math.abs(far) > 32) bring(-Math.sign(far));
    });
  }

  const more = one(".more");
  // The pictures behind the other tabs start loading when this part comes near.
  if (more) new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    every("img", more).forEach((picture) => (picture.loading = "eager"));
    watch.disconnect();
  }, { rootMargin: "100%" }).observe(more);
  more?.addEventListener("change", (event) => {
    event.target.parentNode.scrollIntoView({ block: "nearest", inline: "center" });
    held?.el.classList.remove("on");
    held = null;
    regrip();
    flash = 1;
  });

  // ---- The attendance code: real, and only good for 7 seconds

  const CODE = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  // The same five letters on every phone at the same moment.
  function codeFor(slot) {
    let n = (slot ^ 0x5bd1e995) >>> 0, text = "";
    for (let i = 0; i < 5; i++) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d + i * 2) >>> 0; text += CODE[(n >>> 9) % CODE.length]; }
    return text;
  }
  const tile = one(".frame.code"), next = one(".next");
  if (tile && typeof qr === "function") {
    const face = document.createElement("canvas"), left = one("b", next);
    one(".lit", tile).replaceChildren(face);
    const local = !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])/.test(location.hostname);
    const address = (local && one("link[rel=canonical]")?.href) || location.href.split("#")[0];
    let slot = 0, grid = null, before = null, changed = 0, seen = false, timer = 0, w = 0;
    next.hidden = false;
    const draw = () => {
      const c = face.getContext("2d");
      if (!w) return;
      if (face.width !== w) face.width = face.height = w;
      const n = grid.length, unit = Math.floor((w * 0.74) / n), start = Math.round((w - unit * n) / 2), age = calm.matches ? 9 : (performance.now() - changed) / 1000;
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, w);
      c.fillStyle = "#000000";
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        // Squares grow and shrink from one corner to the other when the code changes.
        const t = clamp((age - (x + y) * 0.006) / 0.2, 0, 1), size = Math.round(unit * mix(before?.[y]?.[x] ? 1 : 0, grid[y][x] ? 1 : 0, t));
        if (size) { const gap = (unit - size) / 2; c.fillRect(Math.round(start + x * unit + gap), Math.round(start + y * unit + gap), size, size); }
      }
      if (age < 1 && seen) requestAnimationFrame(draw);
    };
    const tick = () => {
      clearTimeout(timer);
      const now = Date.now(), fresh = Math.floor(now / 7000);
      if (fresh !== slot) {
        slot = fresh; before = grid; changed = performance.now();
        grid = qr(`${address}#in-${codeFor(slot)}`);
        tile.href = `#in-${codeFor(slot)}`;
        draw();
      }
      left.textContent = 7 - (Math.floor(now / 1000) % 7);
      if (seen) timer = setTimeout(tick, 1000 - (now % 1000) + 5);
    };
    new ResizeObserver(() => { w = Math.round(tile.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (grid) { changed = -1e6; draw(); } }).observe(tile);
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) tick(); }, { rootMargin: "50%" }).observe(tile);
  }

  // Someone scanned the code, or tapped it, and landed here.
  const ticket = one(".ticket");
  function admit() {
    const code = location.hash.match(/^#in-([0-9A-Z]{5})$/)?.[1];
    if (!code) return;
    const now = Math.floor(Date.now() / 7000);
    let back = 0;
    while (back < 4000 && codeFor(now + 1 - back) !== code) back++;
    const age = (back - 1) * 7, good = back < 3;
    one("h2", ticket).textContent = good ? "You’re in." : "Too late.";
    one("p", ticket).textContent = good ? "That code is already changing. Nobody can check in for you with a photo of it."
      : `That code died ${back === 4000 ? "long" : age < 90 ? `${age} seconds` : `${Math.round(age / 60)} minutes`} ago. This is how the system stops friends from checking in for each other.`;
    history.replaceState(null, "", location.pathname + location.search);
    if (!ticket.open) ticket.showModal();
  }
  ticket.addEventListener("close", () => tile?.focus({ preventScroll: true }));
  addEventListener("hashchange", admit);
  admit();

  // ---- KnowingEye counts how often a student leaves the exam. So does this page, for a moment.

  const noticed = one("[data-noticed]");
  if (noticed) {
    const says = noticed.textContent;
    let gone = 0;
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { gone = current?.scene.contains(noticed) ? Date.now() : 0; return; }
      const away = Math.round((Date.now() - gone) / 1000);
      if (!gone || away < 2) return;
      noticed.textContent = `You left this page for ${away < 120 ? `${away} seconds` : `${Math.round(away / 60)} minutes`}. It counts that too.`;
      setTimeout(() => (noticed.textContent = says), 9000);
    });
  }

  // ---- Buttons

  const themeColor = one("[name=theme-color]"), light = one(".lamp");
  light.addEventListener("click", () => {
    const change = () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      themeColor.content = getComputedStyle(root).getPropertyValue("--page").trim();
      try { localStorage.theme = next; } catch { /* Private window: it lasts for this visit. */ }
      measure();
    };
    if (!document.startViewTransition || calm.matches) return change();
    const box = light.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    root.style.setProperty("--x", `${x}px`); root.style.setProperty("--y", `${y}px`);
    root.style.setProperty("--far", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    document.startViewTransition(change);
  });

  const copy = one("[data-copy]");
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(copy.dataset.copy); } catch { return; }
      copy.textContent = "Copied";
      setTimeout(() => (copy.textContent = "Copy"), 2000);
    });
  }

  every(".frame").forEach(reflect);
  measure();
  startMetal();
})();
