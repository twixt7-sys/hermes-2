// The first screen: his name, his work on film, and him. While you scroll the brackets of the logo grow out from behind him, and his roles pass.

import { ring } from "../../brand.mjs";
import { escape, mistake, slug, when, words } from "../../text.mjs";
import { cut, frame } from "../pieces.mjs";

// He stands in the middle of the first screen, cut out.
function figure({ profile, picture }) {
  if (!profile.photo) return "";
  return `<div class="figure"><img ${picture(profile.photo)} alt="Portrait of ${escape(profile.short_name)}" fetchpriority="high"></div>`;
}

// The film from data/sheet.json. It runs in a circle: the second half of a strip is a copy of the first.
// The name of a project stands for its own frame, and that one gets a white circle.
function film(data) {
  const { profile, sheet, featured, more } = data, all = [...featured, ...more];
  let first = 0;
  return sheet.map((strip, row) => {
    const start = first, cells = strip.map((item) => {
      const chosen = all.find((project) => project.short === item), project = chosen ?? all.find((project) => item.startsWith(slug(project.short)));
      if (!project) throw mistake(`data/sheet.json: "${item}" is not the short name of a project on the website, and does not start with one.`);
      const to = `href="#${project.featured ? slug(project.short) : "more"}"${when(!project.featured, () => ` data-opens="${more.indexOf(project)}"`)}`, inside = `${frame(chosen ? cut(project) : `assets/frames/${item}`, data, "eager")}${when(chosen, () => ring(all.indexOf(project)))}`;
      return (copy) => `<a class="cell${when(chosen, " pick")}" ${to}${copy || !chosen ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="${escape(project.short)}"`}>${inside}</a>`;
    });
    first += strip.length;
    const half = (copy) => `<div class="half">
        <p class="edge" aria-hidden="true">${strip.map((_, i) => `<span>${i % 2 ? "Sample data" : escape(profile.roles[(row + i / 2) % profile.roles.length])}</span>`).join("")}</p>
        <div class="cells">${cells.map((cell) => cell(copy)).join("")}</div>
        <p class="edge" aria-hidden="true">${strip.map((_, i) => `<span>${start + i + 1}</span>`).join("")}</p>
      </div>`;
    return `<div class="strip"><div class="track">${half(false)}${half(true)}</div></div>`;
  }).join("\n    ");
}

function html(data) {
  const { profile, cv } = data;
  // The roles go round too. A half has to be wider than any window, so it says them three times.
  const half = (copy) => `<ul${when(copy, ' aria-hidden="true"')}>${[0, 1, 2].map((again) => profile.roles.map((role) => `<li class="label"${when(again && !copy, ' aria-hidden="true"')}>${escape(role)}</li>`).join("")).join("")}</ul>`;
  // While you scroll, the frame opens around him and his roles pass in the order of data/profile.json, the main one first: the first word on his left, the rest on his right.
  const sides = profile.roles.map((role) => { const [first, ...rest] = role.split(" "); return [first, rest.join(" ")]; });
  const side = (n) => `<p class="side s${n + 1}">${sides.map((words) => `<span><b>${escape(words[n])}</b></span>`).join("")}</p>`;
  return `<div class="act first"><section class="hero" id="top" aria-labelledby="name">
  <div class="scene" data-scene="bath" aria-hidden="true"></div>
  <div class="film" role="group" aria-label="Pictures of the projects">
    ${film(data)}
  </div>
  <div class="words">
    <h1 class="name" id="name" aria-label="${escape(profile.short_name)}">${profile.short_name.split(" ").map((word) => `<span><b>${escape(word)}</b></span>`).join(" ")}</h1>
    <div class="intro">
      <p class="lead">${words(profile.line)}</p>
      <p class="ways"><a class="button main" href="#projects">See projects</a> <a class="button" href="#contact">Contact</a> ${cv ? `<a class="button" href="${escape(cv)}" download>Download CV</a>` : '<button class="button" type="button" disabled>CV soon</button>'}</p>
    </div>
  </div>
  <div class="stage">
    ${figure(data)}
  </div>
  <div class="flood" aria-hidden="true"><div class="nest" data-scene="nest"></div>${side(0)}${side(1)}</div>
  <div class="band"><div><p class="label">${escape(profile.location)}</p><div class="loop"><div class="track">${half(false)}${half(true)}</div></div></div></div>
</section></div>`;
}

export default { id: "top", name: "Home", html };
