// Every job on one scale of years. Each year is a step brighter than the last. A year to come is only outlined.

import { escape, words } from "../../text.mjs";
import { head } from "../pieces.mjs";

function html({ experience: jobs, today }) {
  const first = Math.min(...jobs.map((job) => +job.from)), last = Math.max(today, ...jobs.map((job) => +job.to || 0)), years = [...Array(last - first + 1)].map((_, i) => first + i);
  const step = (year, { from, to }) => (year < from || year > (+to || today) ? "<i></i>" : year > today ? '<i class="ahead"></i>' : `<i class="done" style="opacity: ${(0.16 + (0.84 * (year - first + 1)) / (today - first + 1)).toFixed(2)}"></i>`);
  return `<section class="section" id="experience" aria-labelledby="experience-name">
  <div class="act"><div class="held">
  ${head("Experience", `${first} to now`)}
  <h2 class="title" id="experience-name">Working, studying and teaching since ${first}.</h2>
  <div class="time-line panel" data-core>
    <p class="axis label" aria-hidden="true">${years.map((year) => `<span><b>${String(year).slice(0, 2)}</b>${String(year).slice(2)}</span>`).join("")}</p>
    <ol class="jobs">${jobs.map((job, i) => `<li style="--n: ${i + 1}"><div class="job"><h3>${escape(job.name)}</h3><p class="place">${escape(job.place)}</p><p class="label">${escape(job.from)} to ${escape(job.to.toLowerCase())}</p></div><p>${words(job.line)}</p><div class="steps" aria-hidden="true">${years.map((year) => step(year, job)).join("")}</div></li>`).join("\n    ")}</ol>
  </div>
  </div></div>
</section>`;
}

export default { id: "experience", name: "Experience", shown: ({ experience }) => experience.length, html };
