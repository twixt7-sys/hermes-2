// A postcard. The visitor fills in one sentence, and it is the message. The form sends it, and so do a text and the code on the stamp.

import { corners, MARK } from "../../brand.mjs";
import { escape, mistake, when } from "../../text.mjs";
import { head } from "../pieces.mjs";

const ASK = [["need", "What you need", ["website", "system", "helping hand"]], ["for", "Who it is for", ["business", "school", "office", "own idea"]], ["when", "When", ["this month", "next month", "someday"]]];
const pick = ([name, label, options]) => `<span class="word"><select name="${name}" aria-label="${label}">${options.map((option) => `<option>${option}</option>`).join("")}</select></span>`;
const blank = (name, label, more) => `<span class="word"><input name="${name}" id="your-${name}" aria-label="${label}" placeholder="${label.toLowerCase()}" ${more} required></span>`;
const last = (url) => url.replace(/\/$/, "").split("/").pop();
// Where to reach him. What has no address yet says so itself.
const reaching = ({ profile, links }) => [["Phone", `tel:${profile.phone.replace(/[^+\d]/g, "")}`, profile.phone], ["Email", profile.email && `mailto:${profile.email}`, profile.email || "Address to come"], ["Messenger", profile.messenger, profile.messenger ? last(profile.messenger) : "Link to come"], ...links.filter((link) => ["LinkedIn", "GitHub"].includes(link.name)).map((link) => [link.name, link.url, last(link.url).replace(/-[0-9a-f]{6,}$/, "")])];

function html(data) {
  const { profile } = data, number = profile.phone.replace(/[^+\d]/g, ""), message = encodeURIComponent(`Hi ${profile.call_me}, I need help with `), [what, who, soon] = ASK.map(pick), key = profile.form_key, [, from, to] = profile.hours?.match(/(\d+)\s*am to (\d+)\s*pm/i) ?? [];
  if (key && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(key)) throw mistake('data/profile.json: "form_key" should look like 0a1b2c3d-0000-0000-0000-000000000000. It is the access key that Web3Forms sent by email.');
  return `<section class="section contact" id="contact" aria-labelledby="contact-name">
  <div class="scene" data-scene="nest" aria-hidden="true"></div>
  ${head("Contact", `${profile.languages.slice(0, -1).join(", ")} or ${profile.languages.at(-1)}`)}
  <div class="open">
    <h2 class="title" id="contact-name">What do you need built?</h2>
  </div>
  <div class="card panel">
    <form class="letter" aria-label="Your message"${when(key, ' action="https://api.web3forms.com/submit" method="post"')}>
      <p class="ask">Hi ${escape(profile.call_me)}, I’m ${blank("name", "Your name", 'autocomplete="name" maxlength="80"')}. I need a ${what} for my ${who} ${soon}. Write back to ${blank("email", "Your email", 'type="email" autocomplete="email" maxlength="120"')}.</p>
      <div class="wrongs" aria-live="polite"></div>
      <p class="ruled"><label class="label" for="more-words">Anything else?</label><textarea id="more-words" name="message" rows="4" maxlength="4000"></textarea></p>
      <p class="trap" aria-hidden="true"><label>Leave this empty <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></label></p>
      ${when(key, () => `<input type="hidden" name="access_key" value="${escape(key)}"><input type="hidden" name="subject" value="A message from ${escape(profile.live.replace(/^https?:\/\/|\/$/g, ""))}"><input type="hidden" name="from_name" value="${escape(profile.business)} website">`)}
      <div class="letter-end"><button class="button main" type="submit">Send message</button><p class="says" role="status">${key ? "Web3Forms brings it to my email. This page keeps no copy." : "Email delivery to come. For now your message leaves as a text."}</p></div>
      <div class="other" hidden><a class="button main" href="sms:${number}">Send it as a text</a> ${when(profile.email, () => `<a class="button" href="mailto:${escape(profile.email)}">Send it by email</a>`)} <button class="button" type="button">Copy the message</button></div>
    </form>
    <div class="address">
      <div class="post">
        ${when(to, () => `<p class="clock" data-from="${from}" data-to="${+to + 12}" hidden><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57"/><circle cx="60" cy="60" r="41"/><path id="round" d="M60 106.500a46.500 46.500 0 1 1 .1 0"/><text><textPath href="#round" startOffset="50%">${escape(profile.location.split(",")[0])}</textPath></text></svg><b></b> <span></span></p>`)}
        <div class="stamp">${MARK}<span class="code" role="img" aria-label="A QR code that opens this message as a text on your phone" hidden></span>${corners}</div>
      </div>
      <p class="scan" hidden>Scan it to send a text.</p>
      <ul class="rows">${reaching(data).map(([name, url, shown]) => { const text = `<span class="label">${name}</span><span>${escape(shown)}</span>`; return url ? `<li><a href="${escape(url)}"${when(/^http/.test(url), ' rel="me"')}>${text}</a></li>` : `<li><p class="soon">${text}</p></li>`; }).join("")}</ul>
      <p class="ways"><a class="button" href="sms:${number}?&amp;body=${message}">Text me</a> <a class="button" href="tel:${number}">Call</a> <button class="button" type="button" data-copy="${escape(profile.phone)}" hidden>Copy number</button></p>
    </div>
  </div>
</section>`;
}

export default { id: "contact", name: "Contact", html };
