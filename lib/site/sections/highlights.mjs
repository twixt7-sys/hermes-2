// What he entered and what he won. All of it is in sight, and one at a time is open, with its picture. What he won comes first, so it is the one that is open.
// Until there is a picture its place says so, and flat sheets in dark violet show through.

import { escape, when } from "../../text.mjs";
import { head } from "../pieces.mjs";

function html({ highlights: all, picture }) {
  return `<section class="section" id="highlights" aria-labelledby="highlights-name">
  <div class="act"><div class="held">
  ${head("Highlights", "Competitions and events")}
  <h2 class="title" id="highlights-name">What I entered, and what I won.</h2>
  <div class="feats panel" data-core role="group" aria-label="Highlights" style="--all: ${all.length}">
    ${all.map(({ title, name, year, photo, alt }, i) => `<article class="feat${when(!i, " on")}">
      <div class="feat-says"><h3><button type="button" aria-pressed="${!i}"><b>${escape(title)}</b></button></h3><p>${escape(name)}${when(year, () => ` <span class="label">${escape(year)}</span>`)}</p></div>
      ${photo ? `<img ${picture(photo)} alt="${escape(alt ?? `${title}: ${name}`)}" loading="lazy" decoding="async">` : '<p class="blank label">Photo to come</p>'}
    </article>`).join("\n    ")}
  </div>
  </div></div>
</section>`;
}

export default { id: "highlights", name: "Highlights", shown: ({ highlights }) => highlights.length, html };
