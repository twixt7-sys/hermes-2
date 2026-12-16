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

## 2. Fill it in (week 1)

Answer in `private/intake.txt`. Check progress with `node hermes.mjs intake`.

- [ ] Section A, Identity and contact (15 min)
- [ ] Section B, Positioning and goals (30 min)
- [ ] Section C, Services and pricing (30 min)
- [ ] Section D, Skills: mark each of the 33 skills with a level, or write `drop` (30 min)
- [ ] Sign in to LinkedIn in the browser pane and tell Claude, or paste section I by hand (10 min)
- [ ] Section P, one project at a time. Start with KnowingEye (20 min each)
- [ ] Section R, Privacy decisions (10 min). Do this before anything is published.
- [ ] Then E to O and Q, S, whenever you have a spare hour

Tell Claude when a section is done, and it moves your answers into `data/*.json`.

## 3. Review what was pulled from GitHub (week 1)

- [ ] `data/skills.json`: delete `"draft": true` on skills you agree with, add a level.
- [ ] `data/projects.json`: correct each summary, fill `role`, delete `draft` when happy.
- [ ] `data/links.json`: confirm LeetCode, decide on Instagram and Facebook.
- [ ] `data/profile.json`: confirm your name, add headline, about and email.
- [ ] Decide whether your public GitHub email stays public (question R01).

## 3b. Improve LinkedIn (after sections B, D, E, F and P are answered)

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
- [ ] Update your profile README: current stack, remove the age, check the streak image loads.
- [ ] Delete or fill the two empty repositories.
- [ ] Choose a license for each repository, or state all rights reserved.

## 5. Finish the showcase projects (weeks 2 to 6)

Choose after answering section Q. Suggested order, by how much each improves your pitch:

- [ ] KnowingEye: case study, 2-minute video, honest note on what the live demo is
- [ ] Theria Finance: fix the balance-ledger gap, screenshots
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
