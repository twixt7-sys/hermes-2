// The website's HTML. Looks live in styles/, one file for each part. Movement lives in three files: site.js is what the page can do, motion.js is the
// loading screen and what happens while you scroll, and scenes.js draws the three backgrounds.
// The idea: the frame. The logo is two violet brackets around a T. The scroll stops at each part of the page and goes through what is in it. The rules are in DESIGN.md.

import { gate, MARKS } from "../brand.mjs";
import { escape, when } from "../text.mjs";
import { footer, navigation } from "./frame.mjs";
import { shown } from "./sections/index.mjs";

// The website brings its own typefaces, in website/fonts. These three are on the first screen, so they start loading right away.
const FONTS = ["anybody", "onest-600", "onest-400"];
// The programs, in the order they run. Without motion.js, or one it needs, the page stands still and is complete.
const PROGRAMS = ["qr", "scenes", "site", ...["gsap", "ScrollTrigger", "SplitText", "lenis"].map((name) => `vendor/${name}.min`), "motion"], FAILS = { site: "'js'", motion: "'run', 'opening'" };

export function website(all, { picture, share, cv, now }) {
  // The number of a frame is its place on the film. The big picture of the same project carries it too.
  const number = Object.fromEntries(all.sheet.flat().map((item, i) => [item, i + 1]));
  const data = { ...all, profile: { ...all.profile, hours_short: all.profile.reach.split(/\.\s/)[0] }, picture, cv, number, live: all.profile.live, now, today: now.getFullYear() }, { profile, links } = data;
  const title = `${profile.short_name}, ${profile.headline.toLowerCase()} in ${profile.location}`;
  const shared = { type: "website", url: profile.live, title: `${profile.short_name}, ${profile.business}`, description: profile.line, image: `${profile.live}${share}`, "image:width": 1200, "image:height": 630, "image:alt": `${profile.short_name} in a black suit, next to his name and the ${profile.business} logo.` };
  const person = { "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: profile.headline, url: profile.live, worksFor: { "@type": "Organization", name: profile.business }, address: { "@type": "PostalAddress", addressRegion: "Davao de Oro", addressCountry: "PH" }, sameAs: links.map((link) => link.url) };
  const parts = shown(data).map(({ html }) => html(data)).join("\n"), files = PROGRAMS.length + parts.match(/<img [^>]*(loading="eager"|fetchpriority="high")/g).length;
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(title)}</title>
<meta name="description" content="${escape(profile.line)}">
<meta name="theme-color" content="#101010">
${when(profile.live, () => `<link rel="canonical" href="${escape(profile.live)}">`)}
${when(profile.live && share, () => `${Object.entries(shared).map(([name, value]) => `<meta property="og:${name}" content="${escape(value)}">`).join("\n")}\n<meta name="twitter:card" content="summary_large_image">`)}
<link rel="icon" href="images/tile.svg" type="image/svg+xml">
<script>
  // Dark unless this visitor chose light before, and moving unless they paused it. Where the device asks for less motion nothing moves, unless they chose to play it.
  (function (root) {
    root.classList.add("js");
    var play = /[?&]motion=yes/.test(location.search);
    try {
      if (localStorage.theme === "light") { root.dataset.theme = "light"; document.querySelector("[name=theme-color]").content = "#f2f2f2"; }
      if (localStorage.still) root.classList.add("still");
      if (localStorage.motion) play = true;
    } catch (e) {}
    if (play) root.classList.add("motion");
    else if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("run");
    // The opening plays for whoever comes in at the top. Further down it is a short one: the logo is there for a moment, then the page.
    // motion.js plays it, and if that never happens the page opens by itself.
    var came = (performance.getEntriesByType("navigation")[0] || {}).type, below = 0;
    try { below = came === "navigate" ? 0 : +sessionStorage.below || 0; } catch (e) {}
    var place = location.hash.replace("#top", "");
    if (root.classList.contains("still") || /^#in-/.test(place)) return;
    root.classList.add("opening");
    root.style.setProperty("--window", innerWidth / 100 + "px");
    if (place || below > 200) root.classList.add("brief");
    if (below > 200) root.dataset.below = below;
    // Five seconds, from the first picture on the screen.
    requestAnimationFrame(function () {
      setTimeout(function () {
        if (!root.classList.contains("opening") || root.classList.contains("playing")) return;
        root.classList.add("late");
        setTimeout(function () { root.classList.remove("opening", "brief", "late"); }, 400);
      }, 5000);
    });
  })(document.documentElement);
</script>
${FONTS.map((name) => `<link rel="preload" href="fonts/${name}.woff2" as="font" type="font/woff2" crossorigin>`).join("\n")}
<link rel="stylesheet" href="style.css">
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>
${PROGRAMS.map((name) => `<script src="${name}.js" defer${when(FAILS[name], () => ` onerror="document.documentElement.classList.remove(${FAILS[name]})"`)}></script>`).join("\n")}
</head>
<body>
<a class="skip" href="#projects">Skip to the work</a>
${MARKS}
${gate(files)}
${navigation(data)}
<main>
${parts}
</main>
${footer(data)}
<dialog class="ticket" aria-labelledby="ticket-name"><p class="label">Attendance</p><h2 class="title" id="ticket-name" tabindex="-1"></h2><p class="lead"></p><form method="dialog"><button class="button main">Close</button></form></dialog>
</body>
</html>
`.replace(/^[ \t]+$\n/gm, "");
}
