# Hermes

Everything for running a freelance business, kept in plain files with one small program on top. The full plan is in [PLAN.md](PLAN.md).

## Start here

See where everything stands:

```powershell
node hermes.mjs
```

Your to-do list is in `private/TODO.md`. Then work down the "Your profile" list: every empty box is something the website still shows as "to come". [What is still missing](#what-is-still-missing) says where each one goes.

Answer the questions in `private/intake.txt` (544 of them), then see your progress:

```powershell
node hermes.mjs intake
```

Add a client:

```powershell
node hermes.mjs client "Client name"
```

Add something to your schedule:

```powershell
node hermes.mjs event "2027-01-15 14:00" "Intro call" client-name
```

The client folder at the end and the time are both optional.

Save a note, so everything ends up in one place:

```powershell
node hermes.mjs note "Ask about the logo"
```

Start a proposal, or an agreement, for a client who already has a folder:

```powershell
node hermes.mjs proposal client-name "Booking system"
```

Rebuild the website and business card after changing anything in `data/` or `assets/`:

```powershell
node hermes.mjs build
```

Then open `website/index.html` in your browser. Entries marked `"draft": true` are left out.

The build also tests the site against the design rules in [DESIGN.md](DESIGN.md) and tells you which one broke. To only test:

```powershell
node hermes.mjs check
```

After changing the program itself, run its own tests too. They take a few seconds, and GitHub runs them before it publishes:

```powershell
node --test
```

The live site is https://twixt7-sys.github.io/hermes-2/. Pushing a change in `website/` to GitHub updates it in a minute or two.

## What goes where

```
data/               Facts about you. Safe to publish.
  profile.json        Name, headline, about, contact
  services.json       What you sell
  steps.json          The steps under "How I work"
  terms.json          What you promise, each under its step
  quotes.json         What clients say about you
  projects.json       Work to show
  certifications.json
  highlights.json     Competitions and events
  links.json          Sites and profiles
  experience.json     Work and study, with dates
  stack.json          The tools on the website, in groups
  sheet.json          The small frames on the first screen, strip by strip
  profiles/           Text for each platform, one file each
assets/             Images and files. Safe to publish.
  brand/  photos/  portrait/  projects/  frames/  certificates/
website/            The site. "build" writes index.html, style.css, qr.js and images/. The rest is edited by hand:
  site.js             What the page can do: menu, turning pages, form, codes, previews
  motion.js           The opening, and what happens while you scroll
  scenes.js           The three moving backgrounds
  samples/            Small websites that show what a client could get. One folder each.
  fonts/  vendor/     Typefaces and libraries, with their licences
business-card/      Built by "build". card.pdf is ready for a print shop.
templates/          Proposal, agreement, client interview, project README
private/            Never uploaded. Created when you add a client or event.
  clients/<name>/     client.json and notes.md
  schedule.json
  TODO.md             What to do next
  notes.md            Your notes
  skills.json         Your own list of what you can do, and how well
  project-notes.json  The state of each project, in your words
  goals.md            Targets and pricing notes
  intake.txt          Questions to answer, and your answers
  research/           What was found on GitHub and LinkedIn
DESIGN.md           The design rules the site, card and logo follow
hermes.mjs          The commands
lib/                The program behind them, see below
test/               Its tests
```

`private/` exists only on this computer, so back it up yourself. Don't store passwords anywhere in here.

### How the program is put together

Facts go one way: `data/` is read and tested, the page is composed from it, and only then something is written.

```
lib/data.mjs            What each file in data/ may hold. Everything reads data/ through here.
lib/build.mjs           "compose" makes every file of the website, "build" writes them
lib/site/page.mjs       The page around the parts
lib/site/frame.mjs      The bar at the top and the end of the page
lib/site/sections/      One file for each part of the page. index.mjs holds their order.
lib/site/pieces.mjs     What several parts share: slides, facts, links
lib/site/styles/        How it looks, one file for each part. index.mjs holds their order.
lib/card.mjs            The business card
lib/check.mjs           One test for each rule marked ✓ in DESIGN.md
lib/measure.mjs         What those tests need to see in a real browser
lib/text.mjs, brand.mjs, picture.mjs, qr.mjs, browser.mjs, pencil.mjs    Small tools
```

To add...

- **an entry** (a project, a price, a certificate, a promise): put it in its file in `data/`. The page, the bar, the counts and the map follow.
- **a line to an entry**: name it in `lib/data.mjs`, or the build says that it does not know it. That is how a typing mistake is found.
- **a part of the page**: one file in `lib/site/sections/`, one in `lib/site/styles/`, and both names in the lists next to them. A part with nothing in it leaves the page, the bar and the map by itself.
- **a rule**: write it in `DESIGN.md`. If a program can test it, mark it ✓ and add its test under the same number in `lib/check.mjs`.
- **a sample website**: a folder in `website/samples/` with its own `index.html`. It says on top that it is a sample, links back, and loads nothing from elsewhere. Then add it to `projects.json` with `"example": true`, and to a price in `services.json` with `"sample"`.

## What is still missing

Each of these has its place on the website, where it says what it is waiting for. The moment the real thing is in `data/`, the placeholder is gone.

| On the page | Fill in |
|---|---|
| "Address to come" | `email` in `data/profile.json`. The page then also offers to send the message by email. |
| "Link to come" | `messenger` in `data/profile.json`, for example `"https://m.me/your.name"` |
| "Email delivery to come" | `form_key` in `data/profile.json`, see [The form at the end](#the-form-at-the-end) |
| "Quote to come" | `says`, `name` and `role` in `data/quotes.json`, see [A quote](#a-quote) |
| "Figures to come" | `says` of that line under `facts` in `data/projects.json` |
| "CV soon" | `cv` in `data/profile.json`, see [Your CV](#your-cv) |
| "Photo to come" | `photo` in `data/highlights.json`, see [Your highlights](#your-highlights) |
| "Certificate to come" | `file` in `data/certifications.json`, see [Your certificates](#your-certificates) |

## What each entry looks like

Put entries inside the `[ ]` in each file, with a comma between them.

```json
{ "name": "Landing page", "result": "A one-page site live in a week", "for": "Small shops", "time": "7 days", "price_from": "PHP 3,500", "includes": ["Contact details"] }
```

```json
{ "name": "LinkedIn", "url": "https://" }
```

```json
{ "name": "Certificate name", "issuer": "", "date": "2026-05-01", "file": "assets/certificates/name.webp" }
```

```json
{ "from": "2025", "to": "Now", "name": "Freelance developer", "place": "Theria Solutions", "line": "One or two sentences" }
```

Those are for `services.json`, `links.json`, `certifications.json` and `experience.json`, in that order. In `stack.json`, a tool spelled the same way as in a project's `stack` is tied to that project on the website. The others stand below, after "Also".

Every line in `sheet.json` is one strip of film, and the page repeats it so that it never ends. The `short` name of a project stands for that project's own frame, and gets a white circle around it. The other entries are files in `assets/frames/`. Such a file starts with the name of its project, for example `alaga-cat.webp`, so that a click on it leads there.

A client's `stage` is one of `lead`, `talking`, `proposal`, `active`, `done` or `lost`. Set `next_step` and `next_date` in their `client.json` and it shows up in your schedule. To clear an event, change its `done` to `true` in `private/schedule.json`.

### A project on the website

In `projects.json`, `"featured": 1` puts a project first on the website, and `"more": true` puts it on the last card, with the smaller ones. The website uses these lines:

| Line | What it is |
|---|---|
| `short` | The name on the page |
| `line` | What it does for people, 12 words at most |
| `part` | Your part: "Solo build", "Team lead" |
| `sample` | `true` adds "sample data" under the picture. Use it whenever names or numbers in the picture are invented. |
| `image`, `image_alt` | The screenshot, and what it shows for people who cannot see it. 1800 pixels wide for a computer screen. |
| `image_phone` | Optional. A closer crop for visitors on a phone, 900 pixels wide. |
| `screens` | Instead of `image`: three phone screenshots side by side, each with a `name` and `says` like in `views`. A phone shows one at a time. |
| `views` | Instead of `image`: up to four screens of one system. The scroll goes through them. Each has a `name` (one word), `says` (one sentence that appears with it), a `file` (1800 by 1200 pixels), a `phone` crop (800 by 1000, the important part in the upper square) and an `alt` text. |
| `frame` | Optional. A square cut-out of the most telling part of the picture, about 400 by 400 pixels, in `assets/frames/`. It stands for the project on the first screen and under "Tools". |
| `demo` or `link` | "Open the app" or "See the code" |
| `summary`, `role`, `stack` | What it is, your part, and what it is built with |
| `hard_part` | The last step of a featured project, "My part" |
| `facts` | Two or three things people can check, each with a `name` and `says`: tests, who uses it, what you would do differently. Leave `says` empty and the page writes "Figures to come". |
| `example` | `true` for a website made only to show what one can look like. It is labelled as a sample, and not counted as a project. |

Keep every picture under 250 KB, and never use one with real students, clients or money.

The four students in the KnowingEye pictures do not exist. They were generated, because a real student may never be shown.

### Your photo

You stand on the first screen, in the frame of the logo. The picture is `assets/portrait/twixt.webp`: your own photo without its background, and nothing else changed. To use another one:

1. Take a photo from the waist up, with a plain background.
2. Cut out the background, so you stand on the dark page, on the light one and on violet. Save it as WebP or PNG, at least 1000 pixels wide and under 250 KB, with a little room above your head.
3. Put it in `assets/portrait/`, and its path in `data/profile.json`, for example `"photo": "assets/portrait/twixt.webp"`. Then build.

### Your prices

In `services.json`, `price_from` is shown as "Starts at", and `price_to` as "up to". An entry with `care` instead of a price is for what comes afterwards, like maintenance. It stands in a strip below the prices. Each line there has a `name`, a `price` and, if you like, `per`.

`sample` is the address of a website people can look at first, for example `"samples/alas-singko/index.html"`. It gets the button "See a sample".

### What you promise

Under "How I work" stand the steps of `data/steps.json`, in the order they happen: `says` is what happens, and `you` is what the client does or gets. Every entry in `data/terms.json` is one promise, and its `step` is the name of the step it stands under. Each of them also stands in `templates/agreement.md` or `templates/proposal.md`, so change both together. Promise only what you will do for every client.

### A quote

```json
{ "from": "The office that uses the evaluation system", "says": "Their own words", "name": "Their name", "role": "Their work" }
```

Ask for it in writing, ask if their name may be on a public website, and do not change their words. Without `says` the page writes "Quote to come" above `from`. To take the place away, leave the list empty: `[]`.

### Your highlights

Every entry in `data/highlights.json` is a line under "Highlights". One is open at a time, the first one from the start, so put the best one first. An open one says "Photo to come" until it has a picture.

```json
{ "title": "2nd place", "name": "What it was, and who held it", "year": "2026", "photo": "assets/highlights/pitching.webp" }
```

Pictures: WebP or JPG, wide, about 1600 by 900 pixels, under 250 KB. Ask everyone who can be recognized, because the site is public.

### Your certificates

Every entry in `data/certifications.json` is a row on the website. Rows with the same `subject`, for example `"subject": "Security"`, stand together, and the headline names the subjects when most certificates have one. Those without a subject come last, under "Other". The frame next to the rows stays empty and says "Certificate to come" until the entry has a picture.

1. Save the certificate as a WebP, PNG or JPG under 250 KB in `assets/certificates/`. Cover ID numbers, because the site is public.
2. Put its path in the entry, for example `"file": "assets/certificates/google-ai-data.webp"`, and build. A PDF works too: it gets a button that opens it.
3. If the certificate can be checked online, add `"url": "https://..."`. That gives it a "Check it" button.

### The form at the end

The form sends messages to your email through [Web3Forms](https://web3forms.com/). It needs a key that says which inbox is yours. Until it has one, "Send message" offers to send the same words as a text to your phone.

1. Open https://web3forms.com and enter the email address where you want to read the messages. The key arrives there.
2. Put the key in `data/profile.json`, for example `"form_key": "0a1b2c3d-0000-0000-0000-000000000000"`, and build.
3. Once the site is live, send yourself one message.

The key may be public. Your address does not appear on the page unless you also fill in `email`.

### Your CV

Save the PDF in `assets/`, put its path in `data/profile.json`, for example `"cv": "assets/twixt-tamera-cv.pdf"`, and build. Until then the first screen has a gray button that says "CV soon". With the file it says "Download CV", and the bar at the top gets one too. Leave your birth date and home address out of it, because the site is public.

### The opening

It plays whenever the page is loaded from the top: the logo is drawn in thin lines while the page loads, with the percentage below it. Then it fills, fades, and the first screen comes up. To see it again, open the address without anything after a `#`, scroll to the top and reload. A link to a part of the page, like `#prices`, and a reload further down show only the logo for a moment. It does not play while the page is paused with the button in the bar, or when the computer asks for less motion.

The lines are made from the corners of the logo in `lib/brand.mjs`, which also counts what has loaded. How it looks is in `lib/site/styles/opening.css`, how it ends in `website/motion.js` under "The opening".

### Turning pages

On a computer the left and right keys go to the part before or after, on a phone a swipe to the side does. A page is a part from the bar, and under Projects every project is one. New parts and projects are included by themselves. On phones and tablets a note on the first screen ("Swipe to turn pages") says so. On a computer nothing mentions the keys. The note goes away for good once somebody has turned a page. To see it again, delete `turned` from the site's storage in the browser, or open a private window. The code is in `website/site.js` under "Turning the page", the look of the note in `lib/site/styles/turn.css`, its words in `lib/site/frame.mjs`.

### Pictures that do not update by themselves

`assets/brand/share.png` is what people see when you share the link. The business card is laid out in `lib/card.mjs` and uses your photo, `assets/frames/`, and the backgrounds `liquid.webp` and `silk.webp` in `assets/brand/`. The violet on a screen is brighter than ink can be, so ask the print shop for a test print first. Make a new `share.png` if the logo, your name or the business name changes. The card follows by itself at the next build.
