// What stands around the parts: the bar at the top and the end of the page. Both take their links from the list of parts.

import { MARK, wordmark } from "../brand.mjs";
import { escape, when, words } from "../text.mjs";
import { stops } from "./sections/index.mjs";

const LAMP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg>';
const HUSH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="moving" d="M9 6v12M15 6v12" fill="none" stroke="currentColor" stroke-width="2.500"/><path class="paused" d="M8 5.500v13L18.500 12Z" fill="currentColor"/></svg>';

export function navigation(data) {
  const { profile, cv } = data;
  return `<header class="top${when(cv, " full")}">
  <a class="monogram" href="#top" aria-label="${escape(profile.business)}, back to the top">${MARK}<span>${wordmark(profile.business)}</span></a>
  <nav id="menu" aria-label="Main"><ul>${stops(data).map(([id, name]) => `<li${when(id === "top", ' class="home"')}><a href="#${id}">${name}</a></li>`).join("")}</ul></nav>
  <div class="tools">
    <button class="tool hush" type="button" aria-pressed="false" aria-label="Pause everything that moves">${HUSH}</button>
    <button class="tool lamp" type="button" aria-label="Switch between dark and light">${LAMP}</button>
    ${when(cv, () => `<a class="button main cv" href="${escape(cv)}" download>CV</a>`)}
    <button class="tool burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button>
  </div>
  <i class="read" aria-hidden="true"></i>
</header>
<p class="turn">Swipe to turn pages</p>
<button class="turn go" type="button">Play motion</button>`;
}

// The end, set small and light: the logo, what he does now, the facts about this page, and a map of it.
export function footer(data) {
  const { profile, today, now } = data, updated = now.toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "Asia/Manila" });
  const facts = [["Based in", profile.location], ["Hours", profile.hours_short], ["Made with", "JavaScript, GSAP and WebGL"], ["Updated", updated]];
  return `<footer class="foot">
  <div class="foot-top">
    <div><p class="maker">${MARK}<span>${wordmark(profile.business)}</span></p><p class="now">${words(profile.now)}</p></div>
    <dl class="spec">${facts.map(([name, fact]) => `<div><dt>${name}</dt><dd>${escape(fact)}</dd></div>`).join("")}</dl>
  </div>
  <nav class="map" aria-label="All parts of the page"><ul>${stops(data).slice(1).map(([id, name]) => `<li><a href="#${id}">${name}</a></li>`).join("")}</ul></nav>
  <div class="foot-end"><p>${escape(profile.short_name)}, ${today}</p><a href="#top">Back to the top</a></div>
</footer>`;
}
