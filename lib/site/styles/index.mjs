// The style sheet is written in parts, one file for each part of the page, and put together here. The order matters: a later file can change an earlier one.

import { readFileSync } from "node:fs";

const PARTS = ["base", "pieces", "bar", "hero", "opening", "acts", "projects", "prices", "about", "experience", "highlights", "certificates", "tools", "contact", "footer", "ticket", "turn", "pointers", "sizes", "work", "calm", "print"];

export const stylesheet = () => PARTS.map((name) => readFileSync(new URL(`${name}.css`, import.meta.url), "utf8")).join("\n");
