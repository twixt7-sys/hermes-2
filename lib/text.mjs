// Small helpers for text. Everything that ends up on the page goes through "escape" or "words".

export const escape = (text) => String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const when = (value, html) => (value ? (typeof html === "function" ? html() : html) : "");
// A number stays on the same line as the word after it.
export const words = (text) => escape(text).replace(/(\d[\d,%]*) (?=\S)/g, "$1&nbsp;");
export const peso = (text) => String(text).replace(/^PHP\s*/, "₱");
const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
export const count = (n) => COUNT[n] ?? String(n);
// Something in data/ that has to be corrected first. hermes.mjs shows only the message.
export const mistake = (text) => Object.assign(new Error(text), { mistake: true });
// "a, b and c"
export const list = (all) => [all.slice(0, -1).join(", "), all.at(-1)].filter(Boolean).join(" and ");
