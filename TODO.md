# Hermes to-do list

Tick boxes as you go. Each block says how long it takes.

## 1. Put this in your head (day 1, about 1 hour)

You cannot use a system you cannot picture. Do these in order.

- [ ] Read [README.md](README.md) (5 min). It explains the folders.
- [ ] Read [PLAN.md](PLAN.md) (10 min). It explains the phases and why.
- [ ] Run `node hermes.mjs` and read every line (2 min). This is the screen you will return to most.
- [ ] Run `node hermes.mjs intake` (2 min). It shows the 544 questions waiting for you.
- [ ] Open `private/intake.txt` and scroll through only the `====` headings (10 min). Do not answer yet.
- [ ] Open each file in `data/` once (10 min). See what is already filled in and what is a draft.
- [ ] Open `private/research/github-inventory.md` (10 min). It lists everything found on your GitHub.
- [ ] Move this folder out of Downloads (5 min), for example to `Documents\hermes`. Downloads gets cleaned up and is easy to lose. Git keeps working after a move.
- [ ] Make a backup of `private/` somewhere that is not this computer (10 min). It is not on GitHub.

### The three sentences to memorize

1. **The folders are the database.** Every fact is in one plain file.
2. **`data/` and `assets/` are public. `private/` never leaves this computer.**
3. **One command:** `node hermes.mjs`. It shows what is missing.

### Test yourself (close every file first)

Answer on paper, then check the answers at the bottom of this file.

1. Where does a new client go?
2. Where do your skills live?
3. Which folder must never be uploaded?
4. What is the one command you run to see where things stand?
5. What does `"draft": true` mean?
6. Where do you put a certificate PDF?

Retest after 1 day, 3 days, 7 days, 14 days and 30 days. Spacing the tests is what makes it stick.

### Make it effortless to open

- [ ] Pin the folder in File Explorer's Quick access.
- [ ] Optional shortcut so you can type `hermes` in any PowerShell window. Open your profile with `notepad $PROFILE`, add the line below with your real folder, save, and restart PowerShell:

```powershell
function hermes { node "C:\Users\Twixt\Documents\hermes\hermes.mjs" @args }
```

## 2. Finish the live website (target: January 5)

- [ ] Save `private/intake.txt` in VS Code (Ctrl+S).
- [ ] Read the About text in `data/profile.json`. Change what isn't you, then delete the `about_draft` line.
- [ ] Create your professional email and put it in `data/profile.json`.
- [ ] Buy the domain. The QR code on the card points to it, so don't print cards before the site is live there.
- [ ] Take the photo in your tux. How to take it and where to put it is in [README.md](README.md) under "Your photo".
- [ ] Put the KnowingEye demo back online. Its old address no longer works.
- [ ] Ask your teammate if the Student Management System and the attendance system may be on your site.
- [ ] Ask the college if you may name it as a client.
- [ ] Run `node hermes.mjs build`, then open `website/index.html` and read every line.

## 3. Still to confirm in data/

- [ ] `data/skills.json`: the skills you marked "later" are still drafts.
- [ ] `data/services.json`: the third service needs a clear price and currency.
- [ ] `data/projects.json`: JAIA, TrabaHub, STeemBang, Theria Household and the evaluation system in `it-system-2`.
- [ ] `data/certifications.json`: put the certificate files in `assets/certificates/`.

## 3b. Improve LinkedIn (draft text is in data/profiles/linkedin.md)

Your LinkedIn already has an About, education, organizations, certificates, languages and posts. What it is missing:

- [ ] Choose one headline and use it on LinkedIn, GitHub and the website (question B02).
- [ ] Add Experience: tutoring and your leadership roles (section G).
- [ ] Add Projects, 3 to 5 with live links (section Q).
- [ ] Add your coding skills: React, TypeScript, Python, Django, Firebase, Flutter (section D).
- [ ] Add honors: the pitching competition result (section G).
- [ ] Add an email and your website to Contact info.
- [ ] Switch on "Providing services" once your first service is written (section C).

## 4. Fix GitHub (week 1 to 2, about 3 hours)

From `private/research/github-inventory.md`:

- [ ] Remove committed `node_modules` from `it-system-2`.
- [ ] Check `project-ALAGA` and any other Python project for a committed virtual environment (the inventory lists which).
- [ ] Add a description and 3 to 6 topics to every repository you want seen.
- [ ] Pin your best six repositories on your profile.
- [ ] Write the missing READMEs (STeemBang, Mini instructions).
- [ ] Add screenshots to TrabaHub, STeemBang, it-system-2, Theria Household.
- [ ] Pick one companion name for Theria Household (Hana or Homi).
- [ ] Replace your profile README with `data/profiles/github-readme.md`. It leaves out your age.
- [ ] Delete or fill the two empty repositories.
- [ ] Choose a license for each repository, or state all rights reserved.

## 5. Finish the showcase projects (weeks 2 to 6)

Your order from section Q, then the rest:

- [ ] Faculty Evaluation System: refactor the frontend (your target: January 5)
- [ ] KnowingEye: case study, 2-minute video, demo back online
- [ ] Theria Finance: fix the balance-ledger gap. Refreshing any page except the first shows "404 not found" for new visitors, so add a rewrite rule to its `vercel.json`.
- [ ] Theria Household: phase 9 polish, one real household test
- [ ] LCC GradeTrack: signed APK, classmate quotes
- [ ] ALAGA: deploy a demo, clean the repository

## 6. Weekly routine (15 minutes, same day every week)

- [ ] Run `node hermes.mjs`. Fix every line under "Needs fixing".
- [ ] Clear everything under "Overdue".
- [ ] Set a next step and date for every open client.
- [ ] Add 3 events for next week.
- [ ] Copy `private/` to your backup.
- [ ] Pick the one thing that moves you toward a first paying client this week.

Monthly: reread PLAN.md, move the phase marker, delete what you stopped doing.

## 7. How to improve it further

**The system**
- [ ] A command that prints your profile as a one-page PDF or text for proposals
- [ ] Invoices and an income log (phase 4)
- [ ] A dashboard in the browser over the same files (phase 5)
- [ ] Calendar sync
- [ ] A lead log: who you contacted, where, what happened

**You**
- [ ] Get one testimonial from a classmate or teacher
- [ ] Record yourself explaining one project in two minutes
- [ ] Write one case study (KnowingEye first)
- [ ] Send the first three outreach messages, even if the site is not done

**Graphify**
- [ ] After each push, ask Claude questions about your repositories to find gaps
- [ ] Put `theria-FinanceApp` back in Graphify if you want it indexed, and remove `theria_finance` instead

---

## Answers to the self-test

1. `private/clients/<client-name>/`, created with `node hermes.mjs client "Name"`.
2. `data/skills.json`.
3. `private/`.
4. `node hermes.mjs`.
5. The entry was pulled from somewhere and you have not confirmed it yet.
6. `assets/certificates/`, then list it in `data/certifications.json`.
