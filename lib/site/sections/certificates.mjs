// Every certificate is a row, sorted by what it is about, and the frame next to the rows holds the one you are at. Without a picture the frame stays empty and says so.
// "subject" in data/certifications.json sorts them. Those without one come last. The headline counts by itself.

import { corners } from "../../brand.mjs";
import { count, escape, list, when } from "../../text.mjs";
import { head } from "../pieces.mjs";

// "Security" inside a sentence is "security", and "AI" stays "AI".
const small = (name) => (name === name.toUpperCase() ? name : name.toLowerCase());

function html({ certifications, picture }) {
  const newest = [...certifications].sort((a, b) => b.date.localeCompare(a.date)), year = (item) => item.date.slice(0, 4), first = year(newest.at(-1)), last = year(newest[0]);
  const subjects = [...new Set(newest.map(({ subject }) => subject).filter(Boolean))], all = [...subjects, undefined].flatMap((subject) => newest.filter((item) => (item.subject || undefined) === subject));
  const starts = (item, i) => i === all.findIndex(({ subject }) => (subject || "") === (item.subject || "")), most = all.filter(({ subject }) => subject).length > all.length / 2;
  const month = ({ date }) => new Date(`${date.slice(0, 7)}-15`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" });
  const sheet = ({ name, issuer, file, url }, i) => {
    const shown = /\.(webp|png|jpe?g)$/i.test(file ?? ""), ways = [file && !shown && ["Open the certificate", picture(file, true)], url && ["Check it", url]].filter(Boolean);
    return `<div class="sheet${when(!i, " on")}${when(!shown && !ways.length, " empty")}">
        ${shown ? `<img ${picture(file)} alt="Certificate: ${escape(name)}, from ${escape(issuer)}" loading="lazy" decoding="async">` : `<div class="blank" aria-hidden="true"><p class="who${when(issuer.length > 36, " long")}">${escape(issuer)}</p>${when(!ways.length, '<p class="label">Certificate to come</p>')}</div>`}
        ${when(ways.length, () => `<p class="ways">${ways.map(([text, to]) => `<a class="button" href="${escape(to)}">${text}</a>`).join(" ")}</p>`)}
      </div>`;
  };
  return `<section class="section" id="certificates" aria-labelledby="certificates-name">
  <div class="act"><div class="held">
  ${head("Certificates", first === last ? last : `${first} to ${last}`)}
  <h2 class="title" id="certificates-name">${count(all.length)} so far${when(most, () => `, most of them about ${escape(list(subjects.map(small)))}`)}.</h2>
  <div class="record panel" data-core>
    <div class="roll"><ol class="papers">${all.map((item, i) => `<li${when(starts(item, i), ' class="starts"')}>${when(subjects.length && starts(item, i), () => `<p class="subject">${escape(item.subject || "Other")}</p>`)}<button type="button" class="paper" aria-pressed="${!i}"><b>${escape(item.name)}</b><span>${escape(item.issuer)}</span><span class="label">${month(item)}</span></button></li>`).join("\n    ")}</ol></div>
    <div class="show">
      ${all.map(sheet).join("\n      ")}
      ${corners}
    </div>
  </div>
  </div></div>
</section>`;
}

export default { id: "certificates", name: "Certificates", shown: ({ certifications }) => certifications.length, html };
