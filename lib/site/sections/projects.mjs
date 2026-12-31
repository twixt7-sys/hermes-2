// The projects on a deck: the big ones one by one, and the smaller ones together on the last card.

import { count, escape, slug, when, words } from "../../text.mjs";
import { facts, glass, head, links, parts, screens, slide, tells } from "../pieces.mjs";

// The first line of every card: whose work it is, and where in the row of cards you are.
const whose = (text, i, all) => `<p class="whose"><span class="label">${escape(text)}</span><span class="marks" aria-hidden="true">${[...Array(all)].map((_, k) => `<i${when(k <= i, ` class="${k < i ? "past" : "on"}"`)}></i>`).join("")}</span></p>`;

// One project: its pictures, and next to them what each picture shows. The last part says what was his.
function project(item, i, all, data) {
  const id = slug(item.short), shown = item.views ?? item.screens ?? [];
  const steps = [...shown.map(({ name, says }) => [name, `<p>${words(says)}</p>`]), item.icon === "code" && ["Try it", `<p>${words("A real code. It changes every 7 seconds, so a photo of it is no use to anybody.")}</p>`], ["My part", `<p class="label">The hard part</p><p>${words(item.hard_part)}</p>`]].filter(Boolean);
  const mine = slide(facts([["Role", item.role], ["Built with", item.stack.join(", ")], ...(item.facts ?? []).map(({ name, says }) => [name, says])]), { kind: "mine" });
  return `<article class="project panel" id="${id}" aria-labelledby="${id}-name">
    ${glass([...screens(item, data, true), mine])}
    <div class="told">
      ${whose(item.part, i, all)}
      <h3 class="title" id="${id}-name">${escape(item.short)}</h3>
      <p class="lead"${when(id === "knowingeye", " data-noticed")}>${words(item.line)}</p>
      ${parts(`Parts of ${item.short}`, steps.map(([name]) => name))}
      ${tells(steps.map(([, says]) => says))}
      ${when(item.demo || item.link, () => `<p class="ways">${links(item)}</p>`)}
    </div>
  </article>`;
}

// The projects lie in one place. The scroll goes through the parts of one, and then the next one slides over it.
function html(data) {
  // A website made only to show what one can look like is not counted as a project.
  const { featured, more } = data, cards = featured.length + !!more.length, extra = more.filter((item) => !item.example).length, real = [...featured, ...more].filter((item) => !item.example), alone = real.filter((item) => item.role === "Solo developer").length;
  return `<section class="section" id="projects" aria-labelledby="projects-name">
  <div class="pile"><div class="stack">
  ${head("Projects", `${count(alone)} built solo`)}
  <div class="open">
    <h2 class="title" id="projects-name">${count(real.length)} projects,<br>${count(featured.length).toLowerCase()} up close.</h2>
    <p>Real screens, made-up people and numbers.</p>
  </div>
  <div class="deck">
  ${featured.map((item, i) => project(item, i, cards, data)).join("\n  ")}
  ${when(more.length, () => `<section class="project more panel" id="more" aria-labelledby="more-name">
    ${glass(more.flatMap((item, i) => screens(item, data, !i)))}
    <div class="told">
      ${whose(`${count(extra)} more${when(extra < more.length, ", and a sample")}`, cards - 1, cards)}
      <h3 class="title" id="more-name">Smaller projects</h3>
      ${parts("Smaller projects", more.map((item) => item.short))}
      ${tells(more.map((item) => `<h4>${escape(item.short)}</h4>
        <p class="lead">${words(item.line)}</p>
        ${facts([["Role", item.role], ["Made as", /solo|teammate/i.test(item.part) ? "" : item.part], ["Built with", item.stack.join(", ")]].filter(([, value]) => value))}
        ${when(item.demo || item.link, () => `<p class="ways">${links(item)}</p>`)}`))}
    </div>
  </section>`)}
  </div>
  </div></div>
</section>`;
}

export default { id: "projects", name: "Projects", html };
