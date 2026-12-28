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
website/            The site. style.css, site.js and steel.js are edited by hand. "build" writes the rest.
business-card/      Built by "build". card.pdf is ready for a print shop.
templates/          Proposal, agreement, client interview, project README
private/            Never uploaded. Created when you add a client or event.
  clients/<name>/     client.json and notes.md
  schedule.json
  notes.md            Your notes
  goals.md            Targets and pricing notes
  intake.txt          Questions to answer, and your answers
  research/           What was found on GitHub and LinkedIn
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

In `projects.json`, `"featured": 1` puts a project first on the website, and `"more": true` lists it under smaller projects. `"by_hand"` and `"hand_note"` are the handwritten line it gets in the opening scene. `"stage"` picks its demo: `gaze`, `ratings`, `records`, `attendance` or `money`. A project without a `"stage"` is shown without one.

`assets/brand/share.png` is the picture people see when you share the link. It has your business name in it, so make a new one if that changes.

A client's `stage` is one of `lead`, `talking`, `proposal`, `active`, `done` or `lost`. Set `next_step` and `next_date` in their `client.json` and it shows up in your schedule. To clear an event, change its `done` to `true` in `private/schedule.json`.
