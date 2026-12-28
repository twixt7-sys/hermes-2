// Movement for the site: the brackets that open, and a small working demo for each project.
// Edited by hand. Without this file the page still shows everything, already open.

(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 959px)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const TAU = Math.PI * 2;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const s = clamp(t, 0, 1); return s * s * (3 - 2 * s); };
  const range = (count) => Array.from({ length: count }, (_, i) => i);
  const every = (selector, root = document) => [...root.querySelectorAll(selector)];
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  // One clock for everything that moves. It stops when nothing does.
  const running = new Set();
  let last = 0, asked = 0;
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    for (const step of [...running]) if (step(dt, now) === false) running.delete(step);
    asked = running.size ? requestAnimationFrame(frame) : 0;
  }
  function run(step) {
    running.add(step);
    if (asked) return;
    last = performance.now();
    asked = requestAnimationFrame(frame);
  }

  // Matches a canvas to its size on screen and returns a pen that works in normal pixels.
  function pen(canvas) {
    const scale = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const c = canvas.getContext("2d");
    c.setTransform(scale, 0, 0, scale, 0, 0);
    return { c, w, h };
  }

  const pointer = { x: innerWidth * 0.3, y: innerHeight * 0.3, mouse: false, over: null };
  const GREEN = [0.13, 0.4, 0.23], YELLOW = [1, 0.93, 0.6];
  const dim = (color) => (dark.matches ? color.map((part) => part * 0.78) : color);

  // ---------- a board that slides open between two brackets ----------
  class Opening {
    constructor(el) {
      this.el = el;
      this.hero = el.dataset.opens === "hero";
      this.still = el.dataset.opens === "still";
      for (const name of ["hold", "slide", "board"]) this[name] = el.querySelector(`.${name}`);
      this.shade = el.querySelector(".cast");
      this.cast = el.querySelector(".cast i");
      this.first = el.querySelector(".steel.first");
      this.second = el.querySelector(".steel.second");
      this.held = null;
      this.v = 0;
      this.speed = 11;
      this.enter = 1;
      this.tilt = [0, 0];
      this.near = this.hero;
      this.step = this.step.bind(this);
      this.measure();
      this.open = this.still ? this.full : this.rest;

      this.reach = el.querySelector(".reach");
      this.reach?.addEventListener("input", () => this.hold_(this.reach.value / 100));
      this.flips = every(".flip input", el.nextElementSibling ?? el);
      for (const flip of this.hero ? [] : this.flips) flip.addEventListener("change", () => this.hold_(Number(flip.value), 7));
      // Whatever has the keyboard's attention, or is being used, must stay visible.
      this.board.addEventListener("focusin", (event) => {
        if (!event.target.matches(":focus-visible")) return;
        this.focused = true;
        if (!this.hero && this.held === 0) this.hold_(1);
        run(this.step);
      });
      this.board.addEventListener("focusout", () => { this.focused = false; run(this.step); });
      if (!this.hero) this.board.addEventListener("pointerdown", () => { if (this.share() > 0.6) this.hold_(1); });
      this.drag();
    }

    hold_(share, speed = 11) {
      this.held = share;
      this.speed = speed;
      if (this.reach) this.reach.value = Math.round(share * 100);
      else for (const flip of this.flips) flip.checked = Number(flip.value) === Math.round(share);
      run(this.step);
    }

    share() { return clamp(this.open / this.full, 0, 1); }

    drag() {
      let grip = null;
      this.second.addEventListener("pointerdown", (event) => {
        if (this.vertical) return;
        grip = event.clientX - this.open;
        this.second.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      this.second.addEventListener("pointermove", (event) => { if (grip !== null) this.hold_(clamp((event.clientX - grip - Math.max(0, this.rest)) / (this.full - Math.max(0, this.rest)), 0, 1), 26); });
      for (const name of ["pointerup", "pointercancel"]) this.second.addEventListener(name, () => {
        if (grip === null) return;
        grip = null;
        if (!this.hero) this.hold_(this.held > 0.5 ? 1 : 0, 9);
      });
    }

    measure() {
      const box = this.hold, scale = Math.min(devicePixelRatio || 1, 2);
      this.w = box.offsetWidth;
      this.h = box.offsetHeight;
      this.l = box.offsetLeft;
      this.t = box.offsetTop;
      this.u = this.first.offsetWidth / 205;
      this.vertical = this.hero && narrow.matches;
      this.full = this.vertical ? this.h : this.w;
      if (this.hero) {
        // Rest exactly between the typed half of the headline and the handwritten half.
        const parts = every(".ask .part", this.board), whole = this.el.getBoundingClientRect(), home = { left: whole.left + this.l, top: whole.top + this.t };
        this.rest = this.vertical
          ? parts[1].getBoundingClientRect().bottom - home.top + parseFloat(getComputedStyle(parts[1]).fontSize) * 0.06
          : (parts[0].getBoundingClientRect().right + parts[1].getBoundingClientRect().left) / 2 - home.left;
      } else this.rest = -(this.el.getBoundingClientRect().left + 70 * this.u);
      for (const canvas of [this.first, this.second]) {
        canvas.width = Math.round(205 * this.u * scale);
        canvas.height = Math.round(283 * this.u * scale);
      }
      this.top = this.el.getBoundingClientRect().top + scrollY;
      this.drawn = "";
    }

    // How far open it should be right now, in pixels.
    aim() {
      if (this.focused || this.still) return this.full;
      if (this.held !== null) return mix(this.rest, this.full, this.held);
      if (calm.matches) return this.full;
      if (!this.hero) return mix(this.rest, this.full, clamp((innerHeight * 0.8 - (this.top - scrollY)) / (innerHeight * 0.5), 0, 1));
      if (this.vertical) return clamp(this.rest + scrollY * 2.3, this.rest, this.full);
      const scrolled = clamp(scrollY / (this.h * 0.4), 0, 1);
      const reach = pointer.mouse && pointer.over === this.el ? pointer.x - this.l + 46 * this.u : 0;
      return clamp(Math.max(reach, mix(this.rest, this.full, scrolled)), this.rest, this.full);
    }

    step(dt) {
      const goal = this.aim();
      if (calm.matches) { // No sliding, no tilting: straight to where it should be.
        Object.assign(this, { open: goal, v: 0, enter: 1, tilt: [0, 0] });
        this.place();
        return false;
      }
      let moving = false;
      if (this.enter < 1) {
        this.enter = Math.min(1, this.enter + dt / 1.5);
        moving = true;
      }
      const k = this.speed, away = this.open - goal, fade = Math.exp(-k * dt), pull = (this.v + k * away) * dt;
      this.open = goal + (away + pull) * fade;
      this.v = (this.v - k * pull) * fade;
      if (Math.abs(this.open - goal) < 0.05 && Math.abs(this.v) < 1) { this.open = goal; this.v = 0; } else moving = true;
      const lean = clamp(this.v / 2600, -0.55, 0.55), want = this.vertical ? [-lean, 0] : [0, lean];
      this.tilt = this.tilt.map((value, i) => mix(value, want[i], 1 - Math.exp(-14 * dt)));
      if (Math.abs(this.tilt[0]) + Math.abs(this.tilt[1]) > 0.002) moving = true; else this.tilt = [0, 0];
      this.place();
      return moving && this.near;
    }

    place() {
      const u = this.u;
      let x = this.vertical ? this.w : this.open, y = this.vertical ? this.open : this.h, ox = 0, oy = 0, size = 1;
      if (this.from) {
        // On arrival the brackets lift out of the logo in the header, still in its shape. They land, then open.
        const fly = smooth(this.enter / 0.52), part = smooth((this.enter - 0.46) / 0.54);
        size = mix(this.from.size, 1, fly);
        ox = mix(this.from.x - this.l, 0, fly);
        oy = mix(this.from.y - this.t, 0, fly);
        x = mix(213 * u * size, x, part);
        y = mix(256 * u * size, y, part);
        this.hold.style.transform = this.shade.style.transform = `translate(${ox}px,${oy}px)`;
        this.el.style.setProperty("--k", size);
        this.el.classList.toggle("flying", fly < 1);
        if (this.enter === 1) this.from = null;
      }
      const dx = x - this.w, dy = y - this.h, left = this.l + ox, top = this.t + oy;
      this.slide.style.transform = this.cast.style.transform = `translate(${dx}px,${dy}px)`;
      this.board.style.transform = `translate(${-dx - ox}px,${-dy - oy}px)`;
      this.first.style.transform = `translate(${left - 66 * u * size}px,${top - 62 * u * size}px) scale(${size})`;
      this.second.style.transform = `translate(${left + x - 139 * u * size}px,${top + y - 221 * u * size}px) scale(${size})`;
      this.light();
    }

    light() {
      if (!this.near) return;
      const lamp = [0.34 + (pointer.x / innerWidth - 0.5) * 0.7, (pointer.y / innerHeight - 0.5) * 0.8];
      const key = [...lamp, ...this.tilt].map((value) => value.toFixed(3)).join() + dark.matches;
      if (key === this.drawn) return;
      this.drawn = key;
      const [rx, ry] = this.tilt, green = dim(GREEN), yellow = dim(YELLOW);
      steel.draw(this.first, 1, { rx: rx * 0.5, ry: ry * 0.5, lamp, one: yellow, two: green });
      steel.draw(this.second, -1, { rx, ry, lamp, one: green, two: yellow });
    }
  }

  // ---------- the demos ----------
  // The attendance code for one 7-second slot. A scanned code can be checked against the clock without a server.
  function codeFor(slot) {
    let x = Math.imul(slot ^ 0x5bd1e995, 2654435761) >>> 0;
    x ^= x >>> 15;
    return (Math.imul(x, 2246822519) >>> 0).toString(36).padStart(7, "0").slice(-5).toUpperCase();
  }

  const demos = {
    // KnowingEye: 40 students at once. Anyone who looks away is noticed.
    gaze({ board, visible }) {
      const canvas = board.querySelector("canvas"), log = board.querySelector("[data-log]"), say = board.querySelector("[data-say]");
      const skins = ["#ead9b8", "#d9bf94", "#c7a678", "#e2ceab", "#cfb285"], shirts = ["#2f7049", "#3c8059", "#286340", "#4a8d66"];
      const seats = range(40).map((i) => ({ i, x: 0, y: 1, tx: 0, ty: 1, until: 0, away: 0, flag: 0, quiet: 0, blink: Math.random() * 5, hair: (i * 7) % 5, skin: skins[(i * 3) % 5], shirt: shirts[(i * 5) % 4] }));
      let c, w, h, next = 2.5;

      const cell = () => ({ cw: w / 8, ch: h / 5, k: Math.min(w / 8, h / 5) / 100 });
      const middle = (seat) => { const { cw, ch } = cell(); return [(seat.i % 8 + 0.5) * cw, (Math.floor(seat.i / 8) + 0.5) * ch]; };

      function distract(seat, dx, dy, seconds) {
        const far = Math.hypot(dx, dy) || 1;
        Object.assign(seat, { tx: dx / far, ty: dy / far, until: seconds });
      }

      function notice(seat, aloud) {
        seat.flag = 2.6;
        seat.quiet = 4;
        const item = document.createElement("li"), time = document.createElement("time");
        item.className = "seen";
        item.append(`Seat ${seat.i + 1} looked away`, time);
        time.textContent = new Date().toLocaleTimeString("en-PH", { hour12: false });
        log.prepend(item);
        while (log.children.length > 7) log.lastChild.remove();
        if (aloud) say.textContent = item.firstChild.textContent;
      }

      function draw(seat, k) {
        const [mx, my] = middle(seat), flagged = seat.flag > 0, x = seat.x * 6, y = (seat.y - 0.4) * 3;
        c.save();
        c.translate(mx - 50 * k, my - 50 * k);
        c.scale(k, k);
        const hair = flagged ? "#5b4a10" : "#10301c";
        c.fillStyle = flagged ? "#d9c65f" : seat.shirt;
        c.beginPath(); c.moveTo(17, 95); c.quadraticCurveTo(19, 73, 42, 68); c.lineTo(58, 68); c.quadraticCurveTo(81, 73, 83, 95); c.fill();
        c.fillStyle = hair;
        if (seat.hair === 1 || seat.hair === 4) { c.beginPath(); c.roundRect(27, 20, 46, seat.hair === 1 ? 56 : 42, 18); c.fill(); }
        c.fillStyle = flagged ? "#fbeea0" : seat.skin;
        c.beginPath(); c.roundRect(44, 56, 12, 17, 5); c.fill();
        c.beginPath(); c.ellipse(50, 42, 20.5, 25, 0, 0, TAU); c.fill();
        c.fillStyle = hair;
        c.beginPath();
        if (seat.hair === 0) { c.moveTo(28.5, 40); c.quadraticCurveTo(26, 13, 50, 13); c.quadraticCurveTo(74, 13, 71.5, 40); c.quadraticCurveTo(68, 27, 50 + x, 27); c.quadraticCurveTo(33, 27, 28.5, 40); }
        else if (seat.hair === 1) { c.moveTo(28, 44); c.quadraticCurveTo(26, 13, 50, 13); c.quadraticCurveTo(74, 13, 72, 44); c.quadraticCurveTo(66, 24, 44 + x, 23); c.quadraticCurveTo(36, 30, 28, 44); }
        else if (seat.hair === 2) { c.arc(50, 10, 8, 0, TAU); c.moveTo(28.5, 38); c.quadraticCurveTo(28, 14, 50, 14); c.quadraticCurveTo(72, 14, 71.5, 38); c.quadraticCurveTo(62, 22, 50, 22); c.quadraticCurveTo(38, 22, 28.5, 38); }
        else if (seat.hair === 3) { c.moveTo(28, 38); c.quadraticCurveTo(27, 12, 52, 13); c.quadraticCurveTo(75, 14, 72, 38); c.lineTo(66, 28); c.lineTo(34, 33); c.closePath(); }
        else { for (const [ax, ay, r] of [[34, 26, 9], [44, 18, 10], [56, 18, 10], [66, 26, 9]]) { c.moveTo(ax + r, ay); c.arc(ax, ay, r, 0, TAU); } }
        c.fill();
        const shut = seat.blink < 0.13 ? 0.12 : 1;
        for (const side of [-9, 9]) {
          c.fillStyle = "#fff";
          c.beginPath(); c.ellipse(50 + side + x, 43 + y, 5, 5 * shut, 0, 0, TAU); c.fill();
          c.fillStyle = "#10301c";
          c.beginPath(); c.ellipse(50 + side + x + seat.x * 2.3, 43 + y + seat.y * 2.1 * shut, 2.7, 2.7 * shut, 0, 0, TAU); c.fill();
        }
        c.strokeStyle = hair; c.lineWidth = 1.8; c.lineCap = "round";
        c.beginPath(); c.moveTo(46 + x, 57 + y); c.quadraticCurveTo(50 + x, flagged ? 55 + y : 58.5 + y, 54 + x, 57 + y); c.stroke();
        c.strokeStyle = flagged ? "#fbeea0" : "rgb(191 230 200 / 0.75)";
        c.lineWidth = flagged ? 6 : 2.8; c.lineJoin = "round";
        c.beginPath(); c.moveTo(27, 3); c.lineTo(7, 20); c.lineTo(7, 45); c.moveTo(73, 98); c.lineTo(93, 81); c.lineTo(93, 56); c.stroke();
        c.restore();
      }

      function step(dt) {
        if (!c) return false;
        const { k } = cell();
        c.clearRect(0, 0, w, h);
        next -= dt;
        if (next < 0) {
          next = 3.5 + Math.random() * 3;
          distract(any(seats), any([-1, 1]), Math.random() * 0.5 - 0.3, 1.1);
        }
        for (const seat of seats) {
          seat.until -= dt; seat.flag -= dt; seat.quiet -= dt; seat.blink -= dt;
          if (seat.blink < 0) seat.blink = 2 + Math.random() * 5;
          if (seat.until < 0) { seat.tx = 0; seat.ty = 1; }
          const follow = 1 - Math.exp(-13 * dt);
          seat.x = mix(seat.x, seat.tx, follow);
          seat.y = mix(seat.y, seat.ty, follow);
          seat.away = Math.hypot(seat.x, seat.y - 1) > 0.75 ? seat.away + dt : 0;
          if (seat.away > 0.3 && seat.quiet < 0) notice(seat, seat.aloud);
          if (seat.flag <= 0) draw(seat, k);
        }
        for (const seat of seats) if (seat.flag > 0) draw(seat, k);
        return visible() && !calm.matches;
      }

      const look = (event, seconds) => {
        const box = canvas.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, reach = cell().cw * 0.8;
        for (const seat of seats) {
          const [mx, my] = middle(seat), dx = x - mx, dy = y - my;
          if (Math.hypot(dx, dy) < reach) distract(seat, Math.hypot(dx, dy) < 9 ? 1 : dx, dy - 12, seconds);
        }
        run(step);
      };
      canvas.addEventListener("pointermove", (event) => look(event, 0.7));
      canvas.addEventListener("pointerdown", (event) => look(event, 1.2));
      board.querySelector("[data-distract]").addEventListener("click", () => {
        const seat = any(seats.filter((one) => one.quiet < 0));
        if (!seat) return;
        if (calm.matches) { seat.x = 1; seat.y = 0; notice(seat, true); }
        else { seat.aloud = true; distract(seat, any([-1, 1]), 0, 1.2); }
        run(step);
      });
      return { size() { ({ c, w, h } = pen(canvas)); }, step };
    },

    // Faculty evaluation: every dot is one answered form.
    ratings({ board, visible }) {
      const canvas = board.querySelector("canvas"), average = board.querySelector("[data-average]"), of = board.querySelector("[data-of]"), name = board.querySelector("[data-ask-name]");
      const answers = [[30, 90, 285, 630, 465], [15, 45, 210, 585, 645], [24, 76, 270, 600, 530], [75, 210, 480, 465, 270], [45, 135, 360, 555, 405]];
      const asks = every(".q", board).map((q) => q.textContent), mine = {};
      const dots = range(1500).map(() => ({ x: 0, y: 0, tx: 0, ty: 0, rate: 4 + Math.random() * 6, wait: Math.random() * 0.5 }));
      const own = { x: 0, y: 0, tx: 0, ty: 0, rate: 5, wait: 0, on: false };
      let c, w, h, pitch = 5, current = 0, shown = 4, target = 4, begun = false;

      function arrange() {
        const wide = w / 5, room = wide * 0.78;
        for (pitch = 9; pitch > 2.5 && Math.ceil(660 / Math.floor(room / pitch)) * pitch > h - 6; pitch -= 0.25);
        const across = Math.floor(room / pitch);
        let i = 0;
        const place = (dot, pile, n) => {
          dot.tx = wide * (pile + 0.5) - (across * pitch) / 2 + (n % across) * pitch;
          dot.ty = h - (Math.floor(n / across) + 1) * pitch;
        };
        answers[current].forEach((count, pile) => { for (let n = 0; n < count; n++) place(dots[i++], pile, n); });
        own.on = mine[current] !== undefined;
        if (own.on) place(own, mine[current], answers[current][mine[current]]);
        const counts = answers[current].map((count, pile) => count + (mine[current] === pile ? 1 : 0)), all = counts.reduce((a, b) => a + b);
        target = counts.reduce((sum, count, pile) => sum + count * (pile + 1), 0) / all;
        of.textContent = `average, ${all.toLocaleString("en-US")} forms`;
        name.textContent = own.on ? `${asks[current]}. Yours is the yellow one.` : asks[current];
      }

      function step(dt) {
        if (!c) return false;
        let moving = Math.abs(shown - target) > 0.002;
        shown = moving ? mix(shown, target, 1 - Math.exp(-6 * dt)) : target;
        average.textContent = shown.toFixed(2);
        const size = Math.max(2, pitch - 1.3);
        c.clearRect(0, 0, w, h);
        c.fillStyle = "#bfe6c8";
        c.beginPath();
        for (const dot of own.on ? [...dots, own] : dots) {
          if (dot.wait > 0) { dot.wait -= dt; moving = true; }
          else {
            const follow = calm.matches ? 1 : 1 - Math.exp(-dot.rate * dt);
            dot.x += (dot.tx - dot.x) * follow;
            dot.y += (dot.ty - dot.y) * follow;
            if (Math.abs(dot.tx - dot.x) + Math.abs(dot.ty - dot.y) > 0.3) moving = true;
          }
          if (dot !== own) c.rect(dot.x, dot.y, size, size);
        }
        c.fill();
        if (own.on) { c.fillStyle = "#fbeea0"; c.fillRect(own.x - 3, own.y - 3, size + 6, size + 6); }
        return moving && visible();
      }

      board.addEventListener("click", (event) => {
        const button = event.target.closest("[data-rate]");
        if (!button) return;
        current = Number(button.dataset.ask);
        mine[current] = Number(button.dataset.rate) - 1;
        for (const other of button.parentElement.children) other.setAttribute("aria-pressed", other === button);
        const from = button.getBoundingClientRect(), to = canvas.getBoundingClientRect();
        Object.assign(own, { x: from.left - to.left + from.width / 2, y: from.top - to.top + from.height / 2 });
        arrange();
        run(step);
      });
      return {
        size() {
          ({ c, w, h } = pen(canvas));
          arrange();
          if (!begun) for (const dot of dots) { dot.x = Math.random() * w; dot.y = -Math.random() * h * 0.7; }
          begun = true;
        },
        step,
      };
    },

    // Student records: 2,000 made-up people, searched as you type.
    records({ board, visible }) {
      const canvas = board.querySelector("canvas"), input = board.querySelector("[data-search]"), found = board.querySelector("[data-found]"), list = board.querySelector("[data-results]");
      const last = "Reyes Santos Cruz Bautista Garcia Mendoza Torres Flores Ramos Aquino Castillo Villanueva Navarro Dizon Mercado Salazar Pascual Domingo Soriano Valdez Ocampo Lim Tolentino Aguilar Santiago Rivera Gonzales Fernandez Perez Velasco Magno Abad Cortez Padilla Ferrer Rosales Luna Estrada Medina Marquez".split(" ");
      const first = "Angel Maria Jose Mark Kristine Joshua Jasmine Carlo Bea Miguel Althea Paolo Nicole Rafael Trisha Kyle Andrea Daniel Camille Gabriel Sofia Adrian Janine Marco Ella Vince Hannah Leo Iris Noel Clarisse Ivan Rica Jerome Mika Anton Lea Dennis Joy Ramil".split(" ");
      const courses = ["BSIT", "BSBA", "BSEd", "BSCrim", "BSHM"], years = ["1st", "2nd", "3rd", "4th"], gaps = ["birth certificate", "form 137", "good moral", "ID photo"];
      // The same people every visit.
      let seed = 7;
      const roll = (n) => { seed = (Math.imul(seed, 48271) >>> 0) % 2147483647; return seed % n; };
      const people = range(2000).map((i) => {
        const name = `${first[roll(40)]} ${last[roll(40)]}`, course = courses[roll(5)], year = roll(4), gap = roll(9) === 0 ? gaps[roll(4)] : "";
        return { name, line: `${course}, ${years[year]} year`, gap, text: `${name} ${course} ${year + 1} ${years[year]} year ${gap ? `missing form ${gap}` : "complete"}`.toLowerCase(), lit: 0, want: 0, late: 0 };
      });
      Object.assign(people[1187], { name: "Angel Reyes", line: "BSIT, 3rd year", gap: "", text: "angel reyes bsit 3 3rd year complete" });
      let c, w, h, across, down, few = false;

      function search() {
        const words = input.value.toLowerCase().split(/\s+/).filter(Boolean), began = performance.now();
        const hits = words.length ? people.filter((person) => words.every((word) => person.text.includes(word))) : [];
        const took = performance.now() - began;
        for (const person of people) person.want = 0;
        for (const person of hits) person.want = 1;
        few = hits.length > 0 && hits.length < 4;
        people.forEach((person, i) => (person.late = (i % across) * 0.004));
        list.replaceChildren(...hits.slice(0, 4).map((person) => {
          const item = document.createElement("li"), name = document.createElement("b"), line = document.createElement("span"), state = document.createElement("span");
          name.textContent = person.name;
          line.textContent = person.line;
          state.textContent = person.gap ? `Missing: ${person.gap}` : "Complete";
          if (person.gap) state.className = "bad";
          state.style.gridColumn = "1 / -1";
          item.append(name, line, state);
          return item;
        }));
        found.textContent = !words.length ? "Type to search. Every folder on the left is one student." : `Found ${hits.length} of 2,000 in ${took < 1 ? "less than 1" : Math.round(took)} millisecond${took < 1.5 ? "" : "s"}.${hits.length ? "" : " Try a shorter word."}`;
        run(step);
      }

      function step(dt) {
        if (!c) return false;
        let moving = false;
        const cw = w / across, ch = h / down, any = people.some((person) => person.want);
        c.clearRect(0, 0, w, h);
        for (const lit of [false, true]) {
          people.forEach((person, i) => {
            if (!lit) {
              if (person.late > 0) { person.late -= dt; moving = true; }
              else if (person.lit !== person.want) {
                person.lit = calm.matches ? person.want : mix(person.lit, person.want, 1 - Math.exp(-12 * dt));
                if (Math.abs(person.lit - person.want) < 0.01) person.lit = person.want; else moving = true;
              }
            }
            if (person.lit > 0.02 !== lit) return;
            const size = 1 + person.lit * (few ? 2.2 : 0.55), fw = cw * 0.72 * size, fh = ch * 0.62 * size;
            const x = (i % across + 0.5) * cw - fw / 2, y = (Math.floor(i / across) + 0.55) * ch - fh / 2 - person.lit * 2;
            c.globalAlpha = lit ? 0.35 + person.lit * 0.65 : any ? 0.22 : 0.5;
            c.fillStyle = lit ? "#fbeea0" : "#bfe6c8";
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + fw * 0.4, y); c.lineTo(x + fw * 0.52, y + fh * 0.2); c.lineTo(x + fw, y + fh * 0.2); c.lineTo(x + fw, y + fh); c.lineTo(x, y + fh); c.fill();
            if (few && person.lit > 0.5) {
              const m = 9, cut = 13, long = 12;
              c.strokeStyle = "#fbeea0"; c.lineWidth = 4; c.lineCap = c.lineJoin = "round";
              c.beginPath();
              c.moveTo(x - m + cut, y - m); c.lineTo(x - m, y - m + cut * 0.85); c.lineTo(x - m, y - m + cut * 0.85 + long);
              c.moveTo(x + fw + m - cut, y + fh + m); c.lineTo(x + fw + m, y + fh + m - cut * 0.85); c.lineTo(x + fw + m, y + fh + m - cut * 0.85 - long);
              c.stroke();
            }
          });
        }
        c.globalAlpha = 1;
        return moving && visible();
      }

      let typing = 0;
      input.addEventListener("input", () => { clearTimeout(typing); found.ariaLive = "polite"; search(); });
      input.addEventListener("focus", () => clearTimeout(typing));
      board.addEventListener("click", (event) => {
        const chip = event.target.closest("[data-try]");
        if (!chip) return;
        clearTimeout(typing);
        found.ariaLive = "polite";
        input.value = chip.dataset.try;
        search();
      });
      return {
        size() {
          ({ c, w, h } = pen(canvas));
          across = [25, 40, 50, 80].reduce((best, n) => (Math.abs(Math.log((w * 2000) / (h * n * n) / 1.2)) < Math.abs(Math.log((w * 2000) / (h * best * best) / 1.2)) ? n : best));
          down = 2000 / across;
          if (input.value) search();
        },
        // The first search types itself: the student the paper version could not find.
        arrive() {
          const words = "Angel Reyes BSIT 3";
          found.ariaLive = "off";
          const type = (n) => { input.value = words.slice(0, n); search(); if (n < words.length) typing = setTimeout(type, 75, n + 1); };
          if (!input.value && document.activeElement !== input) calm.matches ? type(words.length) : (typing = setTimeout(type, 500, 1));
        },
        step,
      };
    },

    // Attendance: a real QR code that is only good for 7 seconds.
    attendance({ board, visible }) {
      const canvas = board.querySelector(".code canvas"), left = board.querySelector("[data-left]"), log = board.querySelector("[data-log]");
      const here = /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) ? location.href.split("#")[0] : document.querySelector("link[rel=canonical]")?.href ?? location.href.split("#")[0];
      let c, w, h, slot = 0, grid = null, before = null, changed = 0, friend = null, ticking = 0;

      function paint(target, cells, old, since) {
        const { c, w } = target, n = cells.length, tile = w * 0.88, edge = (w - tile) / 2, unit = tile / (n + 7), start = edge + unit * 3.5;
        c.clearRect(0, 0, w, w);
        c.fillStyle = "#f4f8f2";
        const cut = tile * 0.075;
        c.beginPath(); c.moveTo(edge + cut, edge); c.lineTo(edge + tile, edge); c.lineTo(edge + tile, edge + tile - cut * 0.85); c.lineTo(edge + tile - cut, edge + tile); c.lineTo(edge, edge + tile); c.lineTo(edge, edge + cut * 0.85); c.fill();
        c.fillStyle = "#123420";
        c.beginPath();
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const t = clamp((since - (x + y) * 0.007) / 0.22, 0, 1), was = old?.[y]?.[x] ? 1 : 0, size = mix(was, cells[y][x] ? 1 : 0, t);
          if (size > 0.02) { const side = unit * size + (size === 1 ? 0.35 : 0); c.rect(start + (x + 0.5) * unit - side / 2, start + (y + 0.5) * unit - side / 2, side, side); }
        }
        c.fill();
      }

      // What is left of the 7 seconds, drawn as the logo's two brackets closing in.
      function countdown(share) {
        const m = w * 0.012, e = w - m, cx = w * 0.115, cy = cx * 0.85;
        c.lineWidth = w * 0.022; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = share < 0.3 ? "#fbeea0" : "#bfe6c8";
        const reach = (w - m * 2 - cx) * share;
        if (share < 0.005) return;
        c.beginPath();
        c.moveTo(m + cx + reach, m + 2); c.lineTo(m + cx, m + 2); c.lineTo(m + 2, m + cy); c.lineTo(m + 2, m + cy + reach);
        c.moveTo(e - cx - reach, e - 2); c.lineTo(e - cx, e - 2); c.lineTo(e - 2, e - cy); c.lineTo(e - 2, e - cy - reach);
        c.stroke();
      }

      function add(title, detail, good, picture) {
        const item = document.createElement("li"), name = document.createElement("b"), line = document.createElement("span");
        name.textContent = title;
        line.textContent = detail;
        if (good) item.className = "in";
        item.append(...[picture, name, line].filter(Boolean));
        log.prepend(item);
        while (log.children.length > 3) log.lastChild.remove();
        return line;
      }

      function step(dt, now) {
        if (!c) return false;
        const time = Date.now(), current = Math.floor(time / 7000), share = 1 - (time % 7000) / 7000;
        if (current !== slot) {
          before = grid;
          slot = current;
          grid = qr(`${here}#in-${codeFor(slot)}`);
          changed = now;
        }
        paint({ c, w }, grid, before, calm.matches ? 9 : (now - changed) / 1000);
        countdown(share);
        const text = String(Math.ceil(share * 7));
        if (left.textContent !== text) left.textContent = text;
        if (friend) {
          if (slot === friend.slot) friend.line.textContent = `They have ${text} seconds to open it.`;
          else if (now - changed > 1400) { friend.line.textContent = "They opened it too late. Not counted."; friend.item.style.opacity = 0.75; friend = null; }
        }
        clearTimeout(ticking);
        if (!visible()) return false;
        // Calm visitors get one still picture per second instead of movement.
        if (calm.matches) { ticking = setTimeout(() => run(step), 500); return false; }
        return true;
      }

      board.querySelector("[data-check]").addEventListener("click", () => add("You", `Checked in at ${new Date().toLocaleTimeString("en-PH", { hour12: false })}`, true));
      board.querySelector("[data-friend]").addEventListener("click", () => {
        if (friend || !grid) return;
        const small = document.createElement("canvas"), line = add("Your friend", "They have 7 seconds to open it.", false, small);
        paint({ c: pen(small).c, w: small.clientWidth }, grid, null, 9);
        friend = { slot, line, item: line.parentElement };
      });
      return { size() { ({ c, w, h } = pen(canvas)); }, step };
    },

    // Theria Finance: where the money comes from and where it goes.
    money({ board, visible }) {
      const canvas = board.querySelector("canvas"), rest = board.querySelector("[data-rest]"), found = board.querySelector("[data-found]");
      const from = [["Allowance", 1500], ["Part-time pay", 2500]].map(([name, much]) => ({ name, much, now: much }));
      const to = [["Food", 860], ["Transport", 45], ["School", 334], ["Load and data", 100], ["Lent to Paolo", 500]].map(([name, much]) => ({ name, much, now: much, glow: 0 }));
      const left = { name: "In my wallet", much: 0, now: 0, glow: 0 };
      const total = 4000, peso = (much) => `\u20b1${Math.round(much).toLocaleString("en-US")}`;
      const settle = () => { left.much = total - to.reduce((sum, one) => sum + one.much, 0); };
      let c, w, h, flow = 0, small = false;
      settle();
      left.now = left.much;

      function ribbon(x0, y0, x1, y1, thick, color, alpha) {
        const bend = (x1 - x0) * 0.5;
        c.globalAlpha = alpha;
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(x0, y0); c.bezierCurveTo(x0 + bend, y0, x1 - bend, y1, x1, y1);
        c.lineTo(x1, y1 + thick); c.bezierCurveTo(x1 - bend, y1 + thick, x0 + bend, y0 + thick, x0, y0 + thick);
        c.fill();
        // Coins drifting along the ribbon show which way the money goes.
        c.globalAlpha = Math.min(1, alpha + 0.4);
        c.strokeStyle = color; c.lineWidth = clamp(thick * 0.16, 1.4, 4); c.lineCap = "round";
        c.setLineDash([0.1, 34]); c.lineDashOffset = -flow;
        c.beginPath(); c.moveTo(x0, y0 + thick / 2); c.bezierCurveTo(x0 + bend, y0 + thick / 2, x1 - bend, y1 + thick / 2, x1, y1 + thick / 2); c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 1;
      }

      function step(dt) {
        if (!c) return false;
        let moving = false;
        flow = (flow + dt * 26) % 34;
        for (const one of [...to, left]) {
          const was = one.now;
          one.now = calm.matches ? one.much : mix(one.now, one.much, 1 - Math.exp(-7 * dt));
          if (Math.abs(was - one.much) > 0.5) moving = true;
          one.glow = Math.max(0, one.glow - dt / 3.2);
          if (one.glow > 0) moving = true;
        }
        rest.textContent = Math.round(left.now).toLocaleString("en-US");
        c.clearRect(0, 0, w, h);
        const ends = [...to, left], label = small ? 104 : 150, size = small ? 13 : 16, slot = size * 2.75;
        // Every category gets at least a slot for its label; the rest of the height is shared by amount.
        let scale = h / total;
        for (let i = 0; i < 6; i++) { const used = ends.reduce((sum, one) => sum + Math.max(slot, one.now * scale + 14), 0); scale *= 1 - clamp((used - h + 8) / (h * 0.9), -0.2, 0.5); }
        const x0 = small ? 4 : 6, x1 = w * (small ? 0.36 : 0.4), x2 = w - label, bar = small ? 9 : 14, tall = total * scale, top = (h - tall) / 2;
        const words = (text, x, y, weight, color) => { c.font = `${weight} ${size}px Geologica, "Segoe UI", sans-serif`; c.fillStyle = color; c.fillText(text, x, y); };
        c.textBaseline = "middle";
        let y = top - 14, inside = top;
        for (const one of from) {
          const thick = one.much * scale;
          ribbon(x0, y, x1, inside, thick, "#bfe6c8", 0.2);
          words(one.name, x0 + 12, y + size * 1.25, 640, "#f4f8f2");
          words(peso(one.much), x0 + 12, y + size * 2.6, 400, "#bfe6c8");
          y += thick + 28; inside += thick;
        }
        c.fillStyle = "#f4f8f2";
        c.fillRect(x1, top, bar, tall);
        inside = top; y = 4;
        for (const one of ends) {
          const thick = Math.max(1.5, one.now * scale), lit = one.glow > 0, color = one === left ? "#f4f8f2" : lit ? "#fbeea0" : "#bfe6c8";
          ribbon(x1 + bar, inside, x2 - bar, y, thick, color, lit ? 0.35 + 0.55 * Math.min(1, one.glow * 3) : 0.27);
          c.fillStyle = color;
          c.fillRect(x2 - bar, y, bar, thick);
          const middle = clamp(y + Math.max(thick, slot - 14) / 2, size * 1.1, h - size * 1.2);
          words(one.name, x2 + 10, middle - size * 0.6, lit ? 640 : 520, lit ? "#fbeea0" : "#f4f8f2");
          words(peso(one.now), x2 + 10, middle + size * 0.68, 400, lit ? "#fbeea0" : "#bfe6c8");
          inside += one.now * scale; y += Math.max(slot, thick + 14);
        }
        return visible() && (!calm.matches || moving);
      }

      board.addEventListener("click", (event) => {
        const buy = event.target.closest("[data-buy]");
        if (buy) {
          const one = to[Number(buy.dataset.to)], much = Number(buy.dataset.buy);
          found.classList.add("told");
          if (left.much < much) { found.textContent = "There is not enough left for that."; return; }
          one.much += much; one.glow = 0.5;
          settle();
          found.textContent = `${peso(much)} went to ${one.name.toLowerCase()}. ${peso(left.much)} left.`;
          run(step);
        } else if (event.target.closest("[data-find]")) {
          to[4].glow = 1;
          found.classList.add("told");
          found.textContent = "You lent it to Paolo on December 12. It was written down, so it isn't lost.";
          run(step);
        }
      });
      return { size() { ({ c, w, h } = pen(canvas)); small = w < 560; }, step };
    },
  };

  // ---------- putting it together ----------
  const openings = every(".opens").map((el) => new Opening(el));
  const hero = openings.find((opening) => opening.hero);

  new IntersectionObserver(([entry]) => {
    hero.near = entry.isIntersecting;
    hero.el.classList.toggle("near", hero.near);
    wakeAll();
  }).observe(hero.el);

  for (const opening of openings.filter((one) => !one.hero)) {
    const demo = Object.keys(demos).find((name) => opening.el.classList.contains(name));
    let seen = false;
    const made = demo && demos[demo]({ board: opening.board, el: opening.el, visible: () => seen && opening.share() > 0.02 });
    opening.demo = made;
    new IntersectionObserver(([entry]) => {
      seen = opening.near = entry.isIntersecting;
      opening.el.classList.toggle("near", seen);
      if (!seen) return;
      opening.measure();
      opening.el.classList.add("ready");
      if (made && !made.sized) { made.sized = true; made.size(); }
      run(opening.step);
    }, { rootMargin: "120px" }).observe(opening.el);
    // The board you write on grows with your message, and its bracket has to follow.
    if (opening.still) new ResizeObserver(() => { opening.measure(); opening.open = opening.full; opening.place(); }).observe(opening.el);
    // The demo wakes up as the brackets uncover it.
    const wake = opening.step;
    opening.step = (dt, now) => {
      const more = wake(dt, now);
      if (made && seen && opening.share() > 0.02) run(made.step);
      if (made?.arrive && opening.share() > 0.97) { made.arrive(); made.arrive = null; }
      return more;
    };
  }

  function start() {
    const mark = document.querySelector(".brand svg").getBoundingClientRect(), k = mark.height / 310, home = hero.el.getBoundingClientRect();
    hero.measure();
    hero.from = { x: mark.left - home.left + 31 * k, y: mark.top - home.top + 27 * k, size: k / hero.u };
    hero.open = hero.rest;
    hero.enter = calm.matches || scrollY > hero.h * 0.5 ? 1 : 0;
    hero.el.classList.add("ready");
    run(hero.step);
  }

  function wakeAll() { for (const opening of openings) if (opening.near && opening.el.classList.contains("ready")) run(opening.step); }
  // The steel arrives a moment after the page, and falls back to flat paint if the graphics card gives up.
  steel.changed = () => { for (const opening of openings) opening.drawn = ""; wakeAll(); };
  addEventListener("pointermove", (event) => {
    pointer.mouse = event.pointerType === "mouse";
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.over = event.target.closest?.(".opens") ?? null;
    if (hero.enter === 1) wakeAll();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.over = null; wakeAll(); });
  addEventListener("scroll", wakeAll, { passive: true });
  dark.addEventListener("change", wakeAll);
  calm.addEventListener("change", wakeAll);

  function refit() {
    for (const opening of openings) {
      const share = opening.share();
      opening.measure();
      opening.open = Math.max(opening.rest, share * opening.full);
      if (opening.demo?.sized) { opening.demo.size(); run(opening.demo.step); }
      opening.place();
    }
    wakeAll();
  }
  let resized;
  addEventListener("resize", () => { clearTimeout(resized); resized = setTimeout(refit, 120); });
  document.fonts?.addEventListener?.("loadingdone", () => { if (hero.el.classList.contains("ready")) refit(); });

  for (const button of every("[data-shot]")) {
    const dialog = document.getElementById(button.dataset.shot);
    button.addEventListener("click", () => dialog.showModal());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  }

  // Contact: what you write on the pad comes out typed on the board, ready to send.
  const message = document.getElementById("message");
  if (message) {
    const typed = document.querySelector("[data-typed]"), text = document.querySelector("[data-text]"), copy = document.querySelector("[data-copy]"), clock = document.querySelector("[data-clock]");
    const example = typed.textContent, sms = text?.getAttribute("href"), told = copy.textContent;
    const update = () => {
      const words = message.value.trim();
      typed.textContent = words || example;
      typed.classList.toggle("empty", !words);
      typed.classList.toggle("long", words.length > 160);
      if (text) text.href = words ? `${sms}?&body=${encodeURIComponent(words)}` : sms;
      message.style.height = "auto";
      message.style.height = `${Math.max(message.scrollHeight, 5 * parseFloat(getComputedStyle(message).lineHeight))}px`;
    };
    message.addEventListener("input", update);
    update();
    copy.addEventListener("click", async () => {
      if (!message.value.trim()) return message.focus();
      try { await navigator.clipboard.writeText(message.value.trim()); } catch { message.select(); document.execCommand("copy"); }
      copy.textContent = "Copied";
      setTimeout(() => (copy.textContent = told), 2000);
    });
    const tell = () => (clock.textContent = `It's ${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" }).toLowerCase()} there now.`);
    tell();
    setInterval(tell, 20000);
  }

  // Lines that draw themselves the first time they are seen.
  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("seen"); watcher.unobserve(entry.target); }
  }, { threshold: 0.35 });
  every(".draws").forEach((el) => watcher.observe(el));

  // Someone scanned the attendance code and landed here.
  function admit() {
    const code = location.hash.match(/^#in-([0-9A-Z]{5})$/)?.[1];
    if (!code) return;
    const ticket = document.getElementById("ticket"), now = Math.floor(Date.now() / 7000), back = range(4000).find((n) => codeFor(now + 1 - n) === code);
    const late = back === undefined ? null : (back - 1) * 7, good = late !== null && late <= 7;
    ticket.querySelector("h2").textContent = good ? "You're checked in." : "Too late.";
    ticket.querySelector("p").textContent = good
      ? "You scanned the code while it was still good. A few seconds later it would have been refused."
      : `That code stopped working ${late === null ? "a while" : late < 90 ? `${late} seconds` : `${Math.round(late / 60)} minutes`} ago. That is how the system stops people from checking in a friend who isn't there.`;
    history.replaceState(null, "", location.pathname + location.search);
    ticket.showModal();
    ticket.addEventListener("close", () => { if (ticket.returnValue === "see") document.querySelector(".stage.attendance").scrollIntoView({ block: "center" }); }, { once: true });
  }
  admit();
  addEventListener("hashchange", admit);

  // The headline is written first, then the rest of the page, then the brackets come.
  const painted = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now();
  const after = (ms) => wait(scrollY > 200 ? 0 : painted + ms - performance.now());
  const sheets = every("link[rel=stylesheet][onload]").map((link) => (link.media === "all" ? 0 : new Promise((done) => { link.addEventListener("load", done); link.addEventListener("error", done); })));
  const fonts = Promise.race([wait(2600), Promise.all(sheets).then(() => Promise.all(['700 40px "Geologica"', '20px "Over the Rainbow"', '20px "The Girl Next Door"'].map((font) => document.fonts?.load(font, "Tax")))).catch(() => {})]);
  const ink = () => document.documentElement.classList.add("inked");
  if (calm.matches) { ink(); start(); } // Nothing to wait for: the board is simply open.
  else {
    Promise.all([after(1000), fonts]).then(ink);
    Promise.all([after(2100), fonts, Promise.race([steel.ready, wait(3500)])]).then(start);
  }
})();
