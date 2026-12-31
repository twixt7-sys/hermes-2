// A loom: his tools on one side, his projects on the other, and a thread wherever one is made with the other. site.js draws the threads.

import { escape, list, when } from "../../text.mjs";
import { cut, frame, head } from "../pieces.mjs";

function html(data) {
  const { stack: groups, featured, more } = data;
  const made = [...featured, ...more].filter((project) => project.stack?.length), used = new Set(made.flatMap((project) => project.stack)), known = groups.filter(({ learning }) => !learning), every = known.flatMap(({ items }) => items), learning = groups.filter(({ learning }) => learning).flatMap(({ items }) => items);
  const say = (project) => `${project.short} is made with ${list(project.stack)}.`;
  return `<section class="section" id="tools" aria-labelledby="tools-name">
  <div class="act"><div class="held">
  ${head("Tools", `${every.length} of them`)}
  <h2 class="title" id="tools-name">What my projects are made with.</h2>
  <div class="loom panel" data-core>
    <p class="answer" aria-live="off">${escape(say(made[0]))}</p>
    <ul class="spools">${known.map(({ name, items }) => items.filter((tool) => used.has(tool)).map((tool, i) => `<li${when(!i, ' class="starts"')} data-tool="${escape(tool)}">${when(!i, () => `<span class="label" aria-hidden="true">${escape(name)}</span>`)}<b>${escape(tool)}</b></li>`).join("")).join("\n    ")}</ul>
    <ul class="made">${made.map((project, i) => `<li><button type="button" aria-pressed="${!i}" data-made="${escape(project.stack.join("|"))}" data-says="${escape(say(project))}"><span class="cell">${frame(cut(project), data)}</span><b>${escape(project.short)}</b></button></li>`).join("\n    ")}</ul>
  </div>
  </div></div>
  <p class="spare"><span class="label">Also</span> ${escape(every.filter((tool) => !used.has(tool)).join(", "))}${when(learning.length, () => `. Still learning: ${escape(list(learning))}`)}.</p>
</section>`;
}

export default { id: "tools", name: "Tools", shown: ({ stack }) => stack.length, html };
