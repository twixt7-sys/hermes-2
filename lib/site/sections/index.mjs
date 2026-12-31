// Every part of the page, from top to bottom. The bar at the top and the map at the end are made from this list too.
//
// A part is one file with: "id", its address on the page; "name", what the bar calls it (a part without one is not in the bar);
// "shown", which says if there is anything to show (left out when it is always there); and "html", which gets all the data.
// To add a part, write its file, its styles in ../styles/, and put it in this list.

import about from "./about.mjs";
import certificates from "./certificates.mjs";
import contact from "./contact.mjs";
import experience from "./experience.mjs";
import hero from "./hero.mjs";
import highlights from "./highlights.mjs";
import prices from "./prices.mjs";
import projects from "./projects.mjs";
import tools from "./tools.mjs";
import work from "./work.mjs";

export const SECTIONS = [hero, projects, prices, work, about, experience, tools, highlights, certificates, contact];

export const shown = (data) => SECTIONS.filter((section) => !section.shown || section.shown(data));
export const stops = (data) => shown(data).filter(({ name }) => name).map(({ id, name }) => [id, name]);
