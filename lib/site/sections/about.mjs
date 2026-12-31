// Who he is: one sentence that the frame goes through word by word, and right below it the short text. What he did, and when, stands under Experience.

import { words } from "../../text.mjs";
import { head } from "../pieces.mjs";

function html({ profile }) {
  const [first, ...rest] = profile.about.split(/\n+/).map(words);
  return `<section class="section about" id="about" aria-labelledby="about-name">
  <div class="scene" data-scene="bath" aria-hidden="true"></div>
  <div class="act focus"><div class="held">
  ${head("About", profile.location)}
  <h2 class="title" id="about-name">${words(profile.about_headline)}</h2>
  <div class="bio">
    <p class="bio-first">${first}</p>
    <div>${rest.map((text) => `<p>${text}</p>`).join("")}</div>
  </div>
  </div></div>
</section>`;
}

export default { id: "about", name: "About", html };
