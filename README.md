# Hermes

Everything for running a freelance business, kept in plain files with one small program on top. The full plan is in [PLAN.md](PLAN.md).

## Start here

See where everything stands:

```powershell
node hermes.mjs
```

Your to-do list is in [TODO.md](TODO.md). Then work down the "Your profile" list:

1. Open `data/profile.json` and fill in your name, headline, about and email.
2. Open `data/skills.json` and `data/projects.json`. The entries are drafts taken from your GitHub code. Correct them, add your level and role, then delete `"draft": true` from each one you agree with.
3. Add what you sell to `data/services.json`, and where people can find you to `data/links.json`.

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

The live site is https://twixt7-sys.github.io/hermes-2/. Pushing a change in `website/` to GitHub updates it in a minute or two.

## What goes where

```
data/               Facts about you. Safe to publish.
  profile.json        Name, headline, about, contact
  services.json       What you sell
  skills.json         What you can do
  projects.json       Work to show
  certifications.json
  links.json          Sites and profiles
  profiles/           Text for each platform, one file each
assets/             Images and files. Safe to publish.
  brand/  photos/  projects/  certificates/
website/            The site. style.css (looks), site.js (movement) and metal.js (the 3D brackets) are edited by hand. "build" writes the rest.
business-card/      Built by "build". card.pdf is ready for a print shop.
templates/          Proposal, agreement, client interview, project README
private/            Never uploaded. Created when you add a client or event.
  clients/<name>/     client.json and notes.md
  schedule.json
  notes.md            Your notes
  goals.md            Targets and pricing notes
  intake.txt          Questions to answer, and your answers
  research/           What was found on GitHub and LinkedIn
DESIGN.md           The 200 design rules the site, card and logo follow
hermes.mjs, lib/    The program
```

`private/` exists only on this computer, so back it up yourself. Don't store passwords anywhere in here.

## What each entry looks like

Put entries inside the `[ ]` in each file, with a comma between them.

```json
{ "name": "Landing page", "result": "A one-page site live in a week", "for": "Small shops", "time": "7 days", "price_from": "PHP 3,500", "includes": ["Contact details"] }
```

```json
{ "name": "LinkedIn", "url": "https://" }
```

```json
{ "name": "Certificate name", "issuer": "", "date": "2026-05-01", "file": "assets/certificates/name.pdf" }
```

Those are for `services.json`, `links.json` and `certifications.json`, in that order.

A client's `stage` is one of `lead`, `talking`, `proposal`, `active`, `done` or `lost`. Set `next_step` and `next_date` in their `client.json` and it shows up in your schedule. To clear an event, change its `done` to `true` in `private/schedule.json`.

### A project on the website

In `projects.json`, `"featured": 1` puts a project first on the website, and `"more": true` puts it behind the switch with the smaller ones. The website uses these lines:

| Line | What it is |
|---|---|
| `short` | The name on the page |
| `line` | What it does for people, 12 words at most |
| `part` | Your part: "Solo build", "Team lead" |
| `sample` | `true` adds "sample data" next to your part. Use it whenever names or numbers in the picture are invented. |
| `image`, `image_alt` | The screenshot, and what it shows for people who cannot see it. 1800 pixels wide for a computer screen. |
| `image_phone` | Optional. A closer crop for visitors on a phone, 900 pixels wide. |
| `screens` | Instead of `image`: three phone screenshots side by side, the middle one first |
| `demo` or `link` | "Open the app" or "See the code" |

Keep every picture under 250 KB, and never use one with real students, clients or money.

### Your photo

Save it in `assets/photos/`, about 1200 by 1500 pixels and under 250 KB. Then put its path in `data/profile.json`, for example `"photo": "assets/photos/twixt.webp"`, and build. It takes the place of the big logo on the first screen, in black and white, and fades into your name. It looks best with a dark plain background, light from one side, from the waist up, and some room above your head.

### Pictures that do not update by themselves

`assets/brand/share.png` is what people see when you share the link. `assets/brand/card-front.png` is the front of the business card. Make new ones if the logo, your name or the business name changes.
