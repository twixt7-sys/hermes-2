// The small demo for each project: "paper" shows the job done by hand, "board" the system doing it.
// Both sides share one layout, so each thing on paper turns into its typed twin when the brackets pass over it.
// website/site.js brings the boards to life. Every name and number here is made up.

import { box, random, ring, underline } from "./pen.mjs";

const range = (count) => Array.from({ length: count }, (_, i) => i);
const at = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// A closed shape drawn freehand through some points.
function loop(points) {
  const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${at(...middle(points[points.length - 1], points[0]))}`;
  points.forEach((p, i) => (d += `Q${at(...p)} ${at(...middle(p, points[(i + 1) % points.length]))}`));
  return d;
}

function sketchedFace(id) {
  const next = random(`face ${id}`), off = (much) => (next() - 0.5) * much;
  const head = loop(range(9).map((i) => { const a = (i / 9) * Math.PI * 2; return [50 + Math.cos(a) * (22 + off(3)), 42 + Math.sin(a) * (26 + off(3))]; }));
  let hair = "M28 36";
  const strokes = 9 + Math.floor(next() * 5);
  for (let i = 0; i < strokes; i++) hair += `L${at(29 + (i / strokes) * 42 + off(3), i % 2 ? 24 + off(5) : 14 + Math.abs(i / strokes - 0.5) * 16 + off(4))}`;
  if (id % 3 === 1) hair += `M27 36Q${at(20 + off(4), 58)} ${at(26 + off(4), 70)}M73 36Q${at(80 + off(4), 58)} ${at(74 + off(4), 70)}`;
  const eyes = `M${at(38 + off(2), 44)}q3.5 4 7 0M${at(55 + off(2), 44)}q3.5 4 7 0`, mouth = `M${at(45, 57 + off(2))}q5 ${(off(5)).toFixed(1)} 10 0`;
  const body = `M${at(20 + off(4), 92)}Q${at(24, 72 + off(4))} ${at(42, 68)}M${at(58, 68)}Q${at(77, 72 + off(4))} ${at(80 + off(4), 92)}`;
  return `<symbol id="face-${id}" viewBox="0 0 100 100"><path d="${head}${hair}${eyes}${mouth}${body}"/></symbol>`;
}

export const stages = {
  // KnowingEye: one examiner and 40 faces.
  gaze(project) {
    const next = random("seats");
    const seat = (i) => `<li>${i === 11 ? ring("seat 12") : ""}${i === 26 ? ring("seat 27", 1.3) : ""}<svg viewBox="0 0 100 100"><use href="#face-${Math.floor(next() * 6)}"/></svg><b>${i + 1}</b></li>`;
    return {
      paper: `<svg class="defs">${range(6).map(sketchedFace).join("")}</svg>
        <div class="scene">
          <ol class="seats">${range(40).map(seat).join("")}</ol>
          <div class="side">
            <p class="big">Room 204</p>
            <ul class="log"><li>8:20 seat 12 looking left?</li><li>8:21 <i>missed it, was at the back</i></li><li>8:43 <i>who is in seat 27??</i></li><li>9:05 sat down for a minute</li><li>9:06 <i>noise. who was that</i></li></ul>
            <p class="last">40 of them, one of me${underline("one of me")}</p>
          </div>
        </div>`,
      board: `<div class="scene">
          <canvas class="seats" role="img" aria-label="40 students taking an exam. Each one is being watched."></canvas>
          <div class="side">
            <p class="big"><span data-count>40</span> of 40 watched</p>
            <ul class="log" data-log><li>${project.answer}</li></ul>
            <p class="hint">Point at a student, or tap one, to distract them.</p>
            <button type="button" class="chip" data-distract>Distract one for me</button>
            <p class="sr" aria-live="polite" data-say></p>
          </div>
        </div>`,
    };
  },

  // Faculty evaluation: 1,500 forms and a calculator.
  ratings(project) {
    const asks = ["Explains lessons clearly", "Comes to class prepared", "Treats students fairly", "Returns work on time", "Makes the subject interesting"];
    const marks = [4, 5, 3, 2, 4];
    const tally = (count, seed) => {
      const off = random(seed), rows = Math.ceil(count / 10);
      let d = "";
      for (let i = 0; i < count; i++) {
        const group = Math.floor(i / 5), row = Math.floor(group / 2), x = 6 + (group % 2) * 46 + (i % 5) * 8, y = 162 - (rows - row) * 26;
        d += i % 5 === 4 ? `M${at(x - 36 + off() * 3, y + 17)}L${at(x - 3, y + 3 + off() * 3)}` : `M${at(x + off() * 2, y + off() * 3)}L${at(x + off() * 2, y + 18 + off() * 3)}`;
      }
      return `<svg class="tally" viewBox="0 0 100 164" preserveAspectRatio="xMidYMax meet"><path d="${d}"/></svg>`;
    };
    const rows = (cell) => asks.map((ask, i) => `<li><span class="q" id="ask-${i}">${ask}</span><span class="scale"${cell === "board" ? ` role="group" aria-labelledby="ask-${i}"` : ""}>${range(5).map((n) => (cell === "board" ? `<button type="button" data-ask="${i}" data-rate="${n + 1}" aria-pressed="false">${n + 1}</button>` : `<span>${n + 1}${marks[i] === n + 1 ? ring(`rate ${i}`) : ""}</span>`)).join("")}</span></li>`).join("");
    return {
      paper: `<div class="scene">
          <div class="form"><p class="head">Faculty evaluation form</p><p class="sub">Name (optional): <i>no name</i></p><ol>${rows("paper").replace(/ id="ask-\d"/g, "")}</ol></div>
          <div class="sum">
            <p class="big"><s>4.0</s> <s>4.3</s> 4.1?</p>
            <div class="piles">${[["1", 6], ["2", 17], ["3", 44], ["4", 58], ["5", 51]].map(([n, count]) => `<div>${tally(count, `tally ${n}`)}<b>${n}</b></div>`).join("")}</div>
            <p class="last">only 1,324 forms left</p>
          </div>
        </div>`,
      board: `<div class="scene">
          <div class="form"><p class="head">Rate your teacher</p><p class="sub">Tap a number to add your answer.</p><ol>${rows("board")}</ol></div>
          <div class="sum">
            <p class="big"><span data-average>4.0</span> <small data-of>average, 1,500 forms</small></p>
            <div class="piles"><canvas role="img" aria-label="1,500 answers stacked by rating, from 1 to 5"></canvas>${range(5).map((n) => `<div><b>${n + 1}</b></div>`).join("")}</div>
            <p class="last" data-ask-name>${project.answer}</p>
          </div>
        </div>`,
    };
  },

  // Student records: a wall of folders.
  records(project) {
    const next = random("folders");
    const labels = ["Reyes, A.", "REYES (2)", "Santos", "2nd yr", "old", "Mendoza", "???", "transferees", "Cruz", "Bautista", "missing form!", "Garcia", "Dizon", "BSIT 3", "copies", "Torres", "Flores", "see other drawer", "Ramos", "Aquino", "grad. 2024", "Navarro", "Salazar", "do not lose", "Villanueva", "Pascual", "Domingo", "misc", "Soriano", "Castillo", "to file", "Mercado", "Reyes, J.", "Valdez", "1st yr", "Lim", "Ocampo", "unsigned", "Tolentino", "Aguilar", "Santiago", "returned"];
    const rows = range(14).map((row) => `<li>${range(3).map((i) => `<b style="--x:${(4 + i * 32 + next() * 15).toFixed(1)}%;--w:${(13 + next() * 5).toFixed(1)}%">${labels[(row * 3 + i) % labels.length]}</b>`).join("")}</li>`);
    return {
      paper: `<div class="scene">
          <ol class="folders">${rows.join("")}</ol>
          <div class="side">
            <p class="big">Looking for</p>
            <p class="wanted">Reyes, Angel<br>BSIT, 3rd year${ring("wanted", 1.1)}</p>
            <ul class="log"><li>drawer 1: <i>no</i></li><li>drawer 2: <i>no</i></li><li>drawer 3: <i>locked?</i></li><li>ask who has it</li></ul>
            <p class="last">which drawer??${underline("which drawer")}</p>
          </div>
        </div>`,
      board: `<div class="scene">
          <canvas class="folders" role="img" aria-label="2,000 made-up student records. The ones that match your search light up."></canvas>
          <div class="side">
            <label class="search"><span>Search 2,000 students</span><input type="search" autocomplete="off" spellcheck="false" placeholder="Try a name or a course" data-search></label>
            <p class="tries">${["Reyes", "BSIT 3", "missing form"].map((word) => `<button type="button" class="chip" data-try="${word}">${word}</button>`).join(" ")}</p>
            <p class="found" aria-live="polite" data-found>${project.answer}</p>
            <ul class="log" data-results></ul>
          </div>
        </div>`,
    };
  },

  // Attendance: a logbook against a code that changes every 7 seconds.
  attendance(project) {
    const signature = (seed) => {
      const next = random(seed);
      let x = 6, d = `M${at(x, 24 + next() * 8)}`;
      for (let i = 0; i < 7 + next() * 4; i++) {
        const step = 6 + next() * 9, high = next() * 24;
        d += `C${at(x + step * 0.2, 4 + high * 0.6)} ${at(x + step * 1.3, 2 + high)} ${at(x + step * 0.8, 22 + next() * 12)}`;
        x += step * 0.8;
      }
      return `<svg class="signed" viewBox="0 0 110 40"><path d="${d}q12 ${(-8 + next() * 10).toFixed(1)} 26 -4"/></svg>`;
    };
    const people = [["Bea Mercado", "8:01", "a"], ["Carlo Dizon", "8:02", "b"], ["Angel Reyes", "8:02", "c"], ["Paolo Lim", "8:04", "d"], ["Trisha Ocampo", "8:04", "d"], ["Kyle Navarro", "8:05", "e"], ["Nicole Ramos", "8:07", "f"], ["J. Santos", "8:0?", "g"]];
    return {
      paper: `<div class="scene">
          <div class="book"><p class="head"><span>Name</span><span>Time in</span><span>Signature</span></p><ol>${people.map(([name, time, sign], i) => `<li${i === 3 ? ' class="twin"' : ""}><span>${name}</span><span>${time}</span><span>${signature(`sign ${sign}`)}</span>${i === 3 ? ring("same hand", 1.12) : ""}</li>`).join("")}</ol></div>
          <div class="side">
            <p class="big">Event day</p>
            <ul class="log"><li>8 names, <i>7 people?</i></li><li><i>same pen, same hand</i></li><li>next: type all of this into Excel</li><li>300 more on the other pages</li></ul>
            <p class="last">who signed for who?${underline("who signed")}</p>
          </div>
        </div>`,
      board: `<div class="scene">
          <div class="code"><canvas role="img" aria-label="A QR code that changes every 7 seconds"></canvas></div>
          <div class="side">
            <p class="big">New code in <span data-left>7</span></p>
            <p class="answer">${project.answer}</p>
            <p class="only-wide">Scan it with your phone, or try it here.</p>
            <p class="tries"><button type="button" class="chip" data-check>Check in</button> <button type="button" class="chip" data-friend>Send it to a friend</button></p>
            <ul class="log" aria-live="polite" data-log></ul>
          </div>
        </div>`,
    };
  },

  // Theria Finance: a notebook that never adds up.
  money(project) {
    const spent = [["jeep", "15"], ["lunch", "85"], ["load", "50"], ["photocopy", "24"], ["groceries", "640"], ["lunch", "90"], ["jeep x2", "30"], ["project materials", "310"], ["snacks", "45?"], ["load again", "50"]];
    return {
      paper: `<div class="scene">
          <div class="notebook"><ul>${spent.map(([what, much], i) => `<li><span>${what}</span><span>${much}</span></li>`).join("")}</ul>
            <p class="total"><span>total</span><span><s>1,289</s> 1,339</span></p></div>
          <div class="side">
            <p class="big">Had 4,000</p>
            <ul class="log"><li>should have 2,661</li><li>in my wallet: <i>2,161</i></li><li>counted it twice</li><li><i>forgot to write something down</i></li></ul>
            <p class="last">where did 500 go${underline("where did")}</p>
          </div>
        </div>`,
      board: `<div class="scene">
          <canvas class="flow" role="img" aria-label="Money coming in on the left and flowing out to each category on the right"></canvas>
          <div class="side">
            <p class="big">\u20b1<span data-rest>2,161</span> left</p>
            <p class="found" aria-live="polite" data-found>${project.answer}</p>
            <p class="buy">Buy something:</p>
            <p class="tries">${[["Jeepney", 15, 1], ["Lunch", 90, 0], ["Load", 50, 3], ["Groceries", 320, 0]].map(([what, much, to]) => `<button type="button" class="chip" data-buy="${much}" data-to="${to}">${what} \u20b1${much}</button>`).join(" ")}</p>
            <p class="tries"><button type="button" class="linklike" data-find>Where did the 500 go?</button></p>
          </div>
        </div>`,
    };
  },
};
