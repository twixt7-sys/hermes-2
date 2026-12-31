// What he sells and what it costs: the offers to choose from, and below them what comes after the work, if someone wants it. An entry with "care" is the second kind.

import { escape, peso, when, words } from "../../text.mjs";
import { head, parts } from "../pieces.mjs";

// Thirty days. The bright ones are when the work can be done.
function days(time) {
  const [from, to] = time.match(/\d+/g).map(Number);
  return `<svg class="days" viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">${[...Array(30)].map((_, i) => `<path${i + 1 >= from && i + 1 <= (to ?? from) ? ' class="on"' : ""} d="M${i * 10 + 5} 0v16"/>`).join("")}</svg>`;
}

function html({ services }) {
  const offers = services.filter((service) => service.price_from), care = services.filter((service) => service.care);
  const offer = (service, i) => `<article class="offer slide panel${i ? "" : " on"}">
    <div class="what"><h3>${escape(service.name)}</h3><p>${words(service.result)}</p></div>
    <div class="cost">
      <p class="price"><span class="label">Starts at</span><strong>${escape(peso(service.price_from))}</strong>${when(service.price_to, () => `<span class="label">up to ${escape(peso(service.price_to))}</span>`)}</p>
      <p class="time">${days(service.time)}<span class="label">${words(service.time)}</span></p>
    </div>
    <div class="has"><ul>${service.includes.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>${when(service.excludes?.length, () => `<p>Not included: ${escape(service.excludes.map((item) => (/^[A-Z]{2}/.test(item) ? item : item.toLowerCase())).join(", "))}.</p>`)}</div>
    <p class="ways"><a class="button main" href="#contact" data-asks="${i}">Ask for a ${escape(service.short.toLowerCase())}</a>${when(service.sample, () => ` <a class="button" href="${escape(service.sample)}">See a sample</a>`)}</p>
  </article>`;
  return `<section class="section" id="prices" aria-labelledby="prices-name">
  <div class="act"><div class="held">
  ${head("Prices", "Paid in two parts")}
  <div class="open">
    <h2 class="title" id="prices-name">The price, before we start.</h2>
    <p>Students, nonprofits and repeat clients pay less. Ask me how much.</p>
  </div>
  <div data-core>
  ${parts("Prices", offers.map((service) => service.short))}
  <div class="offers">${offers.map(offer).join("\n  ")}</div>
  </div></div></div>
  ${care.map((service) => `<article class="care panel">
    <div class="what"><h3>${escape(service.name)}</h3><p>${words(service.result)}</p></div>
    <dl>${service.care.map(({ name, price, per }) => `<div><dt class="label">${escape(name)}</dt><dd><strong>${escape(peso(price))}</strong>${when(per, () => ` <span class="label">${escape(per)}</span>`)}</dd></div>`).join("")}</dl>
  </article>`).join("\n  ")}
</section>`;
}

export default { id: "prices", name: "Prices", shown: ({ services }) => services.length, html };
