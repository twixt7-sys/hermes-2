// The opening, and what happens while you scroll. The scroll is the time of a film: every scene is set by how far you are, forwards and backwards.
// The page stops at each of its parts, goes through what is in it, and only then moves on.
// Made with GSAP (ScrollTrigger and SplitText) and Lenis, which lie in website/vendor. Without them, or when the visitor
// asked for less movement and made the page still, nothing here runs and the page simply stands there, complete.
(() => {
  const root = document.documentElement;
  if ((matchMedia("(prefers-reduced-motion: reduce)").matches && !root.classList.contains("motion")) || [typeof gsap, typeof ScrollTrigger, typeof SplitText, typeof Lenis].includes("undefined")) { root.classList.remove("run", "opening"); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "none" });
  const one = (selector, from = document) => from.querySelector(selector), every = (selector, from = document) => [...from.querySelectorAll(selector)];
  const { clamp, interpolate: mix } = gsap.utils, soft = gsap.parseEase("power2.inOut"), out = gsap.parseEase("power3.out");
  // How far n is between a and b, from 0 to 1
  const part = (n, a, b) => clamp(0, 1, (n - a) / (b - a));
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  // Work that is done piece by piece. The loading screen waits until all of it is done, so nothing stutters after it.
  let left = 1, settled;
  const prepared = new Promise((done) => (settled = done)), finish = () => { if (!--left) settled(); };
  // Behind the opening nobody sees the page, and what moves in front of it does not need this program. So there it is done as soon as the logo is on the screen, one piece after the other.
  const gate = one(".gate"), logo = root.classList.contains("opening") && one(".gate-logo", gate).getAnimations()[0];
  const behind = (work) => (logo ? logo.ready.catch(() => {}) : new Promise(requestAnimationFrame)).then(() => setTimeout(work));
  const soonest = (work) => { left++; (root.classList.contains("opening") ? behind : later)(() => { try { work(); } finally { finish(); } }); };

  // ---- The wheel. Lists, long texts and the menu keep their own.

  const lenis = new Lenis({ autoRaf: true, lerp: 0.11, prevent: (el) => el.matches?.("textarea, select, #menu, .ticket") });
  lenis.on("scroll", ScrollTrigger.update);
  // The page may have grown since Lenis measured it, and it never goes further than what it knows.
  jump = (y) => { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); };
  // Nothing moves behind the opening, an open menu or the attendance ticket.
  const ticket = one(".ticket"), rest = () => (root.classList.contains("menu") || root.classList.contains("opening") || ticket.open ? lenis.stop() : lenis.start());
  new MutationObserver(rest).observe(root, { attributeFilter: ["class"] });
  new MutationObserver(rest).observe(ticket, { attributeFilter: ["open"] });
  rest();

  // Links glide to their part of the page. A far one is not played as a film: the glide gets shorter, not longer.
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[href^="#"]'), goal = link?.hash.length > 1 && document.getElementById(link.hash.slice(1));
    // The attendance code is an address of its own, not a place on this page.
    if (!goal || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    const to = placeOf(goal), far = Math.abs(to - scrollY);
    lenis.start();
    lenis.resize();
    lenis.scrollTo(to, { duration: clamp(0.7, 1.7, far / 2600), easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2), force: true });
    // The keyboard goes on from there.
    if (!goal.hasAttribute("tabindex")) goal.tabIndex = -1;
    goal.focus({ preventScroll: true });
  });

  // The faster you scroll, the faster the film runs and the backgrounds move.
  const tracks = every(".track"), flow = { rate: 1 };
  const pace = () => tracks.forEach((track) => { const run = track.getAnimations()[0]; if (run && Math.abs(run.playbackRate - flow.rate) > 0.05) run.playbackRate = flow.rate; });
  lenis.on("scroll", ({ velocity }) => {
    const fast = Math.min(5, Math.abs(velocity) * 0.09);
    if (fast < 0.1 && flow.rate < 1.05) return;
    gsap.to(flow, { rate: 1 + fast, duration: 0.25, overwrite: true, onUpdate: pace, onComplete: () => gsap.to(flow, { rate: 1, duration: 1, onUpdate: pace }) });
    document.dispatchEvent(new CustomEvent("rush", { detail: fast }));
  });

  // ---- Measures, and the two brackets that go to whatever is chosen

  // How high the window is. On a phone that is without the bars of the browser, so nothing jumps when they come and go.
  const tallness = () => root.clientHeight;
  const polygon = (points) => `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
  const boxes = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
  // Two brackets that can stand anywhere inside "host". set() puts them on the cut corners of a box.
  const pair = (host) => {
    const place = Object.assign(document.createElement("span"), { className: "pair", ariaHidden: "true" });
    place.innerHTML = `<svg class="frame"><path d="M73 0 0 62v93"/></svg><svg class="frame"><path d="M-73 0 0-62v-93"/></svg>`;
    host.append(place);
    const [a, b] = place.children;
    return {
      set([x0, y0, x1, y1], unit, seen = 1) {
        a.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) scale(${unit.toFixed(4)})`;
        b.style.transform = `translate(${x1.toFixed(1)}px, ${y1.toFixed(1)}px) scale(${unit.toFixed(4)})`;
        place.style.opacity = seen;
      },
    };
  };
  // Paper is upright and most windows are not, so GSAP takes printing for a turned screen and measures everything again. Chrome has counted the pages by then, and leaves out what comes after them. So nothing here changes while the page is printed.
  const paper = matchMedia("print");
  // A scene that follows the scroll. "draw" gets how far it is, from 0 to 1. After the page was measured again it is drawn again, or it would stay the way it was measured.
  const scene = (scrollTrigger, draw, scrub = 0.35) => {
    const at = { p: 0 }, again = () => { if (!paper.matches) draw(at.p); }, run = gsap.to(at, { p: 1, duration: 1, onUpdate: again, scrollTrigger: { scrub, ...scrollTrigger } });
    again();
    ScrollTrigger.addEventListener("refresh", again);
    run.stop = () => { ScrollTrigger.removeEventListener("refresh", again); run.scrollTrigger?.kill(); run.kill(); };
    return run;
  };
  // Every scene knows where it lies on the page. When something above it grows, all of them are measured again.
  let height = 0, soon = 0;
  new ResizeObserver(() => {
    const now = document.body.offsetHeight;
    if (Math.abs(now - height) < 2) return;
    height = now;
    clearTimeout(soon);
    soon = setTimeout(() => ScrollTrigger.refresh(), 200);
  }).observe(document.body);

  // ---- The first screen: it turns violet behind him, and his roles pass on both sides of him

  const hero = one(".hero"), figure = one(".figure") ?? document.createElement("i"), flood = one(".flood"), first = one(".first");
  const tall = new ResizeObserver(() => hero.style.setProperty("--high", `${hero.offsetHeight}px`));
  tall.observe(hero);
  const roles = every(".s1 b").map((word, i) => [word, every(".s2 b")[i]]);
  const rise = 0.26, each = (0.985 - rise) / roles.length, inward = gsap.parseEase("power2.in");
  let loud = false;
  // Only places, sizes and opacities change here. The graphics card does that alone, so it stays smooth.
  const play = (p) => {
    const on = p > 0.01;
    if (on !== loud) { loud = on; hero.toggleAttribute("data-flood", on); }
    flood.style.opacity = soft(part(p, 0.01, rise)).toFixed(3);
    figure.style.scale = (1 + 0.1 * soft(part(p, 0.02, 0.6)) + 0.05 * part(p, 0.6, 1)).toFixed(4);
    roles.forEach((words, i) => {
      const from = rise - 0.06 + i * each, come = out(part(p, from, from + 0.1)), go = i < roles.length - 1 ? inward(part(p, from + each - 0.03, from + each + 0.01)) : 0;
      for (const word of words) word.style.transform = `translateY(${((1 - come) * 120 - go * 120).toFixed(2)}%)`;
    });
  };

  // ---- The opening. The logo is drawn in thin lines as far as the page has loaded: lib/brand.mjs does that, from the first picture on the screen.
  // Here it fills, rests for a moment, and goes the way it came: the fill fades and the lines run back. Then the first screen comes up behind it.
  // Only sizes, places and opacities move, so the graphics card does it alone and it runs smoothly while the page is still busy.

  const pictures = every(".film img, .figure img").map((image) => image.decode().catch(() => {}));
  function begin() {
    if (!root.classList.contains("opening") || root.classList.contains("late")) return;
    root.classList.add("playing");
    // Further down the page there is no first screen to show. There the logo leaves as soon as the page knows its place, and that is all.
    const brief = root.classList.contains("brief"), parts = [...(brief ? [] : pictures), document.fonts.ready, prepared], moves = [], whole = one(".gate .mark"), number = one(".gate p");
    let skip;
    const skipped = new Promise((done) => (skip = done)), pause = (ms) => Promise.race([new Promise((done) => setTimeout(done, ms)), skipped]);
    // Whoever wants to go on does not have to wait.
    const hurry = () => { loading.speed = 3; skip(); [...moves, ...gate.getAnimations({ subtree: true })].forEach((move) => (move.playbackRate = 3)); };
    for (const kind of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(kind, hurry, { once: true, passive: true });

    const go = (el, from, to, duration, delay = 0, easing = "cubic-bezier(0.22, 1, 0.36, 1)") => {
      if (!el) return;
      const move = el.animate([from, to], { duration, delay, easing, fill: "both" });
      move.playbackRate = loading.speed;
      moves.push(move);
      return move.finished;
    };
    const fade = (el, on, duration, delay) => go(el, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }, duration, delay, "ease-out");

    const open = () => {
      // After a reload the page has its full length again only now.
      if (root.dataset.below) jump(+root.dataset.below);
      if (brief) { fade(gate, false, 350); fade(one(".top"), true, 350); return Promise.all(moves.map((move) => move.finished)); }
      fade(whole, false, 260);
      if (getComputedStyle(number).opacity > 0) fade(number, false, 220);
      loading.draw(0, 420);
      fade(gate, false, 300, 260);
      // His name comes up line by line, and he is uncovered from below. The rest is simply there, a moment later.
      every(".name b").forEach((line, i) => go(line, { transform: "translateY(125%)" }, { transform: "none" }, 800, 320 + i * 80));
      go(figure, { transform: "translateY(100%)" }, { transform: "none" }, 900, 360);
      go(one("img", figure), { transform: "translateY(-100%)" }, { transform: "none" }, 900, 360);
      go(one(".intro"), { transform: "translateY(24px)", opacity: 0 }, { transform: "none", opacity: 1 }, 650, 560);
      for (const part of [".top", ".film", ".band"]) fade(one(part), true, 450, 640);
      return Promise.all(moves.map((move) => move.finished));
    };
    const done = () => {
      root.classList.remove("opening", "brief", "playing");
      delete root.dataset.below;
      moves.forEach((move) => move.cancel());
      if (!brief) play(0);
    };
    // It never waits longer than two and a half seconds for the pictures, counted from when the logo came on the screen: on a slow computer that is long ago, so there it waits less.
    const since = logo?.startTime ?? performance.now(), late = pause(brief ? 800 : clamp(0, 2500, since + 3500 - performance.now()));
    prepared.then(() => brief || loading.came());
    // When the time is up before everything is there, the number goes without saying 100, and the lines are still drawn to their end.
    Promise.race([Promise.all(parts).then(() => true), late])
      .then((all) => { if (brief) return; if (!all) fade(number, false, 120); return loading.draw(1, 350); })
      .then(() => { if (brief) return; fade(whole, true, 180); return pause(380); })
      .then(open).then(done, done);
  }
  begin();

  // Everything below is prepared piece by piece after the first screen is there, so nobody waits for it.
  soonest(() => {
    gsap.to(".read", { scaleX: 1, scrollTrigger: { start: 0, end: "max", scrub: true } });
    if (innerHeight < 480) return;
    scene({ start: () => Math.max(0, hero.offsetHeight - tallness()), end: () => first.offsetHeight - tallness() }, (p) => { if (!root.classList.contains("opening")) play(p); });
  });

  // ---- Acts. A part of the page stays in the window while the scroll goes through what is in it.

  // "long" is how far that is, in windows. "draw" gets how far it is, from 0 to 1. When the window is too low for the part, it moves on, and everything in it still takes its turn.
  // The most important piece has [data-core]. When not all of the part fits, that piece is what stays.
  function hold(act, long, draw, again = () => {}) {
    const held = one(":scope > .held", act), core = one("[data-core]", held) ?? held;
    let rest = 0, high = 0, pinned = false;
    const measureAct = () => {
      if (paper.matches) return;
      act.classList.add("pinned");
      const bar = one(".top").offsetHeight, room = tallness() - bar, from = core === held ? 0 : core.getBoundingClientRect().top - held.getBoundingClientRect().top;
      high = held.offsetHeight;
      pinned = high - from <= room;
      rest = Math.round(high <= room ? bar + (room - high) / 2 : bar + (room - high + from) / 2 - from);
      act.classList.toggle("pinned", pinned);
      act.style.setProperty("--rest", `${rest}px`);
      act.style.setProperty("--long", `${Math.round(long * tallness())}px`);
      again(pinned);
    };
    measureAct();
    ScrollTrigger.addEventListener("refreshInit", measureAct);
    const run = scene({ trigger: act, start: () => (pinned ? `top ${rest}px` : "top 55%"), end: () => (pinned ? `bottom ${rest + high}px` : "bottom 60%") }, draw);
    // Where on the page a moment of the act lies
    act.at = (p) => { const { start, end } = run.scrollTrigger; return pinned ? start + (end - start) * p : null; };
    return run;
  }
  const glide = (y) => { lenis.resize(); lenis.scrollTo(y, { duration: 0.8, force: true }); };
  // The scroll turns the parts of "host", and fills the line over the name of each.
  const turner = (host) => {
    host.seek = (i) => { const y = host.at?.((i + 0.5) / host.steps); if (y == null) return false; glide(y); return true; };
    return (p) => {
      if (host.taken) return;
      const at = clamp(0, host.steps - 0.001, p * host.steps), i = Math.floor(at);
      host.turn(i);
      host.buttons.forEach((button, k) => button.style.setProperty("--p", k < i ? 1 : k > i ? 0 : p <= 0 ? 0 : (at - i).toFixed(3)));
    };
  };

  // ---- The deck. Every project lies in the same place. The next one is pulled over it with a slanted edge, the slant of the logo.

  const pile = one(".pile"), stack = one(".stack"), deck = one(".deck");
  if (deck) soonest(() => {
    const cards = [...deck.children], titles = cards.map((card) => one(".title", card)), glasses = cards.map((card) => one(".glass", card)), turns = cards.map(turner), blade = deck.appendChild(Object.assign(document.createElement("i"), { className: "blade", ariaHidden: "true" }));
    // How long each one stays, in windows, and how long the next one takes to come. One swipe of a thumb goes much further than one turn of the wheel, so on a phone every project stays longer.
    const COME = 0.5, LAST = 0.12, phone = matchMedia("(max-width: 699px)");
    let stay, begins, total;
    const plan = () => {
      stay = cards.map((card) => (phone.matches ? 0.26 + 0.34 * card.steps : 0.14 + 0.19 * card.steps));
      begins = stay.map((_, i) => stay.slice(0, i).reduce((all, n) => all + n + COME, 0));
      total = begins.at(-1) + stay.at(-1) + LAST;
    };
    plan();
    let put = 0, high = 0, w = 0, unit = 1, on = false, runs = [];
    const start = () => top(pile) - put;
    // The edge runs from the lower right corner to the upper left one. "c" is where it is: every point with 62x + 73y = c lies on it.
    const region = (c, wide = w, tall = high) => {
      const f = ([x, y]) => 62 * x + 73 * y - c, corners = [[0, 0], [wide, 0], [wide, tall], [0, tall]], points = [];
      corners.forEach((a, i) => { const b = corners[(i + 1) % 4], fa = f(a), fb = f(b); if (fa >= 0) points.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
      return points.length > 2 ? polygon(points) : "polygon(0 0, 0 0, 0 0)";
    };
    const draw = (p) => {
      const now = p * total;
      let edge = 0;
      cards.forEach((card, i) => {
        const t = i ? soft(part(now, begins[i] - COME, begins[i])) : 1;
        if (card.come !== t) {
          card.come = t;
          const c = (62 * w + 73 * high) * (1 - t);
          card.style.clipPath = t >= 1 ? "" : region(c);
          card.style.visibility = t <= 0 ? "hidden" : "";
          // Its picture moves a little less than the edge, so it looks deeper than the page.
          glasses[i].style.transform = t < 1 ? `translate(${(w * 0.08 * (1 - t)).toFixed(1)}px, ${(high * 0.08 * (1 - t)).toFixed(1)}px)` : "";
          titles[i].style.fontStretch = `${mix(50, 112, out(part(t, 0.35, 1))).toFixed(1)}%`;
        }
        if (i && t > 0 && t < 1) {
          const c = (62 * w + 73 * high) * (1 - t), k = (c - 62 * (w / 2) - 73 * (high / 2)) / (62 ** 2 + 73 ** 2), long = Math.hypot(w, high) * 1.2;
          edge = 1;
          blade.style.width = `${long}px`;
          blade.style.transform = `translate(${(w / 2 + 62 * k).toFixed(1)}px, ${(high / 2 + 73 * k - 1.5).toFixed(1)}px) rotate(-40.34deg) translateX(${(-long / 2).toFixed(1)}px)`;
        }
        if (i) { const under = cards[i - 1], gone = 0.7 * t; if (under.gone !== gone) { under.gone = gone; under.style.setProperty("--gone", gone); } }
      });
      blade.style.opacity = edge;
      // Whose turn is it, and how far is it?
      let i = cards.length - 1;
      while (i && now < begins[i] - COME / 2) i--;
      cards.forEach((card, k) => { if (k !== i) return; turns[k](part(now, begins[k], begins[k] + stay[k])); });
    };
    // Where the window is too low for the deck, the projects lie below each other. There every picture is uncovered with the same slanted edge as it comes in.
    const uncover = (glass) => (p) => {
      const t = soft(p), { offsetWidth: wide, offsetHeight: tall } = glass;
      glass.style.clipPath = t >= 1 ? "" : region((62 * wide + 73 * tall) * (1 - t), wide, tall);
    };
    cards.forEach((card, i) => {
      // A frame on the film can ask for one part of it.
      card.place = () => Math.round(start() + (begins[i] + (card.opened != null ? (stay[i] * (card.opened + 0.4)) / card.steps : i ? 0.02 : 0)) * unit);
      card.at = (p) => (on ? start() + (begins[i] + stay[i] * p) * unit : null);
    });
    const measureDeck = () => {
      if (paper.matches) return;
      const bar = one(".top").offsetHeight, room = tallness() - bar;
      pile.classList.add("staged");
      plan();
      // A name that is still narrow may take fewer lines than it will at its full width.
      const narrow = titles.map((title) => title.style.fontStretch);
      titles.forEach((title) => (title.style.fontStretch = ""));
      // On a phone the picture gets what the text leaves. There has to be something left, so on a low phone the text moves together, in two steps, until the picture has room.
      const fit = (least) => deck.offsetHeight <= room && cards.every((card, i) => glasses[i].offsetHeight >= least && one(".told", card).scrollHeight <= one(".told", card).clientHeight + 1);
      const fits = (phone.matches ? [150, 120, 96] : [150]).some((least, step) => { pile.classList.toggle("tight", step > 0); pile.classList.toggle("tighter", step > 1); return fit(least); });
      if (!fits) pile.classList.remove("tight", "tighter");
      high = deck.offsetHeight; w = deck.offsetWidth; unit = tallness();
      // The headline stays too when there is room for it.
      const all = stack.offsetHeight, from = all - high;
      titles.forEach((title, i) => (title.style.fontStretch = narrow[i]));
      put = Math.round(all <= room ? bar + (room - all) / 2 : bar + (room - high) / 2 - from);
      if (fits) { stack.style.setProperty("--rest", `${put}px`); pile.style.height = `${Math.round(all + total * unit)}px`; }
      else { pile.classList.remove("staged"); pile.style.height = ""; }
      if (fits === on && runs.length) return;
      on = fits;
      runs.forEach((run) => run.stop());
      glasses.forEach((glass) => (glass.style.clipPath = ""));
      cards.forEach((card, i) => { card.come = card.gone = null; card.style.zIndex = on ? i : ""; if (!on) { card.style.clipPath = card.style.visibility = glasses[i].style.transform = titles[i].style.fontStretch = ""; card.style.removeProperty("--gone"); } });
      blade.style.opacity = 0;
      runs = on ? [scene({ start, end: () => start() + total * unit }, draw)] : cards.flatMap((card, i) => [scene({ trigger: card, start: "top 45%", end: "bottom 70%" }, turns[i]), scene({ trigger: glasses[i], start: "top 95%", end: "top 40%" }, uncover(glasses[i]))]);
    };
    cards.forEach((card) => { const { place } = card; Object.defineProperty(card, "place", { get: () => (on ? place : null) }); });
    measureDeck();
    ScrollTrigger.addEventListener("refreshInit", measureDeck);
  });

  // ---- Lines draw themselves, and headlines stretch to their width

  every(".head i").forEach((line) => soonest(() => gsap.from(line, { scaleX: 0, scrollTrigger: { trigger: line, start: "top 98%", end: "top 55%", scrub: 0.35 } })));
  every(".stack > .open .title, .section > .open .title, .held > .title, .held > .open .title").filter((title) => !title.closest(".focus")).forEach((title) => soonest(() => SplitText.create(title, {
    type: "lines", linesClass: "row", autoSplit: true,
    onSplit: ({ lines }) => gsap.fromTo(lines, { "--stretch": "50%", opacity: 0.2 }, { "--stretch": "112%", opacity: 1, duration: 1, stagger: 0.25, ease: "power2.out", scrollTrigger: { trigger: title, start: "top 98%", end: "top 58%", scrub: 0.35 } }),
  })));

  // ---- Prices: on a wide window they stand next to each other and light up one after the other. On a narrow one they take turns.

  const offers = every(".offer");
  if (offers.length) soonest(() => {
    const act = offers[0].closest(".act"), turn = turner(act), wide = matchMedia("(min-width: 1024px)");
    const figures = offers.map((offer) => every(".price strong", offer)), marks = offers.map((offer) => every(".days .on", offer));
    hold(act, 0.32 * offers.length, (p) => {
      turn(p);
      offers.forEach((offer, i) => {
        const t = wide.matches ? out(part(p * (offers.length + 0.4), i - 0.35, i + 0.5)) : 1;
        offer.style.opacity = 0.25 + 0.75 * t;
        figures[i].forEach((figure) => (figure.style.fontStretch = `${mix(50, 112, t).toFixed(1)}%`));
        marks[i].forEach((day, k) => (day.style.transform = `scaleY(${part(t * marks[i].length, k, k + 1).toFixed(2)})`));
      });
    });
  });

  // ---- How I work: a line goes up the path, and every step lights up when it gets there. The brackets close around a quote.

  const way = one(".way");
  if (way) soonest(() => {
    const act = way.closest(".act"), turn = turner(act), steps = every(".stage-of", way), walk = one(".walk", way), wide = matchMedia("(min-width: 1200px)");
    let begins = [];
    hold(act, 0.15 * steps.length, (p) => {
      turn(p);
      if (act.taken) return;
      const at = clamp(0, steps.length - 0.001, p * steps.length), i = Math.floor(at);
      walk.style.setProperty("--p", (wide.matches ? mix(begins[i], begins[i + 1], at - i) : p).toFixed(4));
      steps.forEach((step, k) => (step.style.opacity = wide.matches ? (0.25 + 0.75 * out(part(p * (steps.length + 0.3), k - 0.35, k + 0.4))).toFixed(3) : ""));
    }, () => { begins = [...steps.map((step) => step.offsetLeft / way.offsetWidth), 1]; });
  });
  every(".quote").forEach((quote) => soonest(() => every(".corners svg", quote).forEach((corner, i) => gsap.from(corner, { x: i ? 32 : -32, y: i ? 32 : -32, scrollTrigger: { trigger: quote, start: "top 98%", end: "top 55%", scrub: 0.35 } }))));

  // ---- About: the frame goes from word to word, and what it has held stays bright

  const focus = one(".focus");
  if (focus) soonest(() => {
    const held = one(".held", focus), title = one(".title", focus), frame = pair(held);
    let words = [], spots = [];
    const find = () => {
      if (!words.length) return;
      const { left, top: y } = held.getBoundingClientRect();
      spots = words.map((word) => { const b = word.getBoundingClientRect(), air = b.height * 0.1; return [b.left - left - air * 1.6, b.top - y - air * 0.2, b.right - left + air * 1.6, b.bottom - y + air * 0.4]; });
      const all = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...spots.map((spot) => spot[i])));
      spots.push([all[0] - 24, all[1] - 24, Math.min(held.offsetWidth, all[2] + 24), all[3] + 12]);
    };
    SplitText.create(title, { type: "words", autoSplit: true, onSplit: (split) => { words = split.words; find(); } });
    hold(focus, 0.7, (p) => {
      const steps = words.length;
      if (!steps) return;
      const at = p * (steps + 1.4), i = Math.min(steps, Math.floor(at)), t = soft(part(at - i, 0, 0.55)), from = i ? spots[i - 1] : spots[steps];
      const u = clamp(0.12, 0.3, (spots[0][3] - spots[0][1]) / 420);
      frame.set(boxes(from, spots[i], t), i === steps ? mix(u, 0.42, t) : i ? u : mix(0.42, u, t), part(p, 0, 0.03));
      words.forEach((word, k) => (word.style.opacity = 0.16 + 0.84 * (k < i ? 1 : k === i ? t : 0)));
    }, find);
  });

  // ---- Experience: a line goes through the years, and everything he did lights up when it gets there

  const chart = one(".time-line");
  if (chart) soonest(() => {
    const act = chart.closest(".act"), rows = every(".jobs li", chart), years = every(".axis span", chart), narrow = matchMedia("(max-width: 1023px)");
    const cells = rows.map((row) => every(".steps i", row)), count = cells[0].length, begin = cells.map((row) => row.findIndex((cell) => cell.className)), end = Math.max(...cells.map((row) => row.findLastIndex((cell) => cell.className))) + 1;
    // The oldest comes first. The line takes the same time for every job, however many years lie between them.
    const order = rows.map((_, i) => i).sort((a, b) => begin[a] - begin[b]), stops = [...order.map((i) => begin[i]), end];
    const line = chart.appendChild(Object.assign(document.createElement("i"), { className: "sweep", ariaHidden: "true" }));
    let left = 0, wide = 0, foot = 0;
    const find = () => { const a = one(".steps", chart).getBoundingClientRect(), z = every(".steps", chart).at(-1).getBoundingClientRect(), b = chart.getBoundingClientRect(); left = a.left - b.left - 1; wide = a.width; foot = b.bottom - z.bottom; line.style.bottom = `${narrow.matches ? foot : 0}px`; };
    hold(act, 0.2 * rows.length, (p) => {
      const at = clamp(0, order.length - 0.001, p * order.length), i = Math.floor(at), now = mix(stops[i], stops[i + 1], at - i);
      line.style.transform = `translateX(${(left + (wide * Math.min(now, end)) / count).toFixed(1)}px)`;
      years.forEach((year, k) => year.classList.toggle("on", k === Math.min(end - 1, Math.floor(now))));
      rows.forEach((row, k) => {
        const turn = order.indexOf(k), come = part(at, turn, turn + 0.3);
        row.classList.toggle("on", turn === i);
        if (narrow.matches) row.style.opacity = ""; else row.style.opacity = 0.25 + 0.75 * come;
        cells[k].forEach((cell, n) => { if (cell.className) cell.style.transform = `scaleY(${part(now, n, n + 0.9).toFixed(3)})`; });
      });
    }, find);
  });

  // ---- Highlights: all of them are in sight, and the scroll opens one after the other.

  const feats = one(".feats");
  if (feats) soonest(() => { const act = feats.closest(".act"); hold(act, 0.18 * act.steps, turner(act)); });

  // ---- Certificates: the rows roll past, and the frame holds the one in the middle

  const record = one(".record");
  if (record) soonest(() => {
    const act = record.closest(".act"), rows = every(".papers li", record), list = one(".papers", record), roll = one(".roll", record), turn = turner(act);
    let spots = [], most = 0, pinned = false;
    hold(act, 0.07 * rows.length, (p) => {
      turn(p);
      const at = p * rows.length - 0.5, i = clamp(0, rows.length - 1, Math.floor(at)), y = mix(spots[i], spots[Math.min(rows.length - 1, i + 1)], clamp(0, 1, at - i));
      list.style.transform = pinned ? `translateY(${(-clamp(0, most, y)).toFixed(1)}px)` : "";
      rows.forEach((row, k) => (row.style.opacity = pinned ? clamp(0.3, 1, 1.35 - 0.3 * Math.abs(at + 0.5 - k - 0.5)) : ""));
    }, (now) => {
      pinned = now;
      const room = roll.clientHeight;
      spots = rows.map((row) => row.offsetTop + row.offsetHeight / 2 - room / 2);
      most = Math.max(0, list.offsetHeight - room);
    });
  });

  // ---- Tools: the threads of one project after the other light up.

  const loom = one(".loom");
  if (loom) soonest(() => { const act = loom.closest(".act"); hold(act, 0.19 * act.steps, turner(act)); });

  soonest(() => {
    gsap.from(every(".address .rows li"), { x: -24, opacity: 0, stagger: 0.2, duration: 0.5, scrollTrigger: { trigger: ".address .rows", start: "top 98%", end: "top 70%", scrub: 0.35 } });
    gsap.from(every(".map li"), { x: -24, opacity: 0, stagger: 0.1, duration: 0.5, scrollTrigger: { trigger: ".map", start: "top 100%", end: "bottom 100%", scrub: 0.35 } });
    // Now everything has its place, and the typefaces theirs.
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
  finish();
})();
