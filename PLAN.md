# Hermes plan

Hermes is one place that holds everything your freelancing needs, and the small system that runs on top of it.

## How it works

**The folders are the database.** Every fact is stored once, in a plain file you can open and edit. Hermes reads those files and writes to them. The website, business card, client list and dashboard all draw on the same files, so changing your headline in one place changes it everywhere.

**Public and private are separate.** `data/` and `assets/` hold what you would show a stranger. `private/` holds clients, schedule and money, and git ignores it, so it never reaches GitHub.

**Nothing to install.** Hermes is `hermes.mjs` and the small files in `lib/`. It needs only Node, which you already have.

## Where each goal lives

| Your goal | Where it lives | State |
|---|---|---|
| Certifications, links, services, steps, promises, quotes | `data/*.json` | Filled in. A quote and some pictures are still to come |
| Your skills, and how good you are at each | `private/skills.json` | Only for you |
| Past work for your portfolio | `data/projects.json` | On the website |
| Images, logos, certificates | `assets/` | Ready |
| Client management | `private/clients/<name>/` | Working |
| Schedule | `private/schedule.json` | Working |
| Website, and a sample for clients | `website/` | Live. The domain and an email address are still to come |
| Business card | `business-card/` | Ready to print once the domain works |
| Platform profiles (Upwork, LinkedIn and so on) | `data/profiles/`, one file each | Drafts to review |
| Proposals, contracts, invoices, income | `private/` | Phases 3 and 4 |
| One system around all of it | `hermes.mjs`, then a dashboard | Started, finished in phase 5 |

## Phases

Each phase is useful by itself. Move on when its "done when" is true.

### Phase 0: Foundation (built)
Folders, data files, and three commands: see where you stand, add a client, add an event.

### Phase 1: Know what you sell
- Fill in `data/profile.json`.
- Confirm or correct the draft projects.
- Write one to three services, each with a clear result and a starting price.

**Done when** `node hermes.mjs` shows every line under "Your profile" ticked.

### Phase 2: Be findable (live, still needs the domain and email)
- Website built from `data/` and `assets/`: who you are, services, work, contact.
- Business card from the same data, ready to print.
- Text for each platform profile.

**Done when** you can send someone a single link that explains what you do.

### Phase 3: Win clients
- Reusable proposal and contract templates. (Built, in `templates/`.)
- A record of who you contacted, where, and what happened.
- A follow-up date on every open lead.

**Done when** your first paid project is marked `active`.

### Phase 4: Run the work
- Invoices and an income log.
- Calendar sync, if typing events in gets tedious.

**Done when** Hermes can tell you what you earned this month and who still owes you.

### Phase 5: One system
- A dashboard on your own computer that shows and edits these same files.

**Done when** you can do a normal week without opening a JSON file.

## Graphify

Graphify indexes your GitHub repositories so Claude can answer questions about the code. The plugin is enabled, this repository is indexed, and Graphify supplied the first drafts.

It reads what is on GitHub, not what is on your computer, and re-indexes after each push. On the free plan it covers 3 repositories, and indexes code and `README.md` but no other documents.

## Risks to know about

- **This repository is public.** Anything outside `private/` can be read by anyone once it is pushed, including the email in `data/profile.json`. Use one you are happy to publish.
- **`private/` has no backup.** Git ignores it, so it exists only on this computer. Copy it to a private drive regularly.
- **Passwords and API keys do not belong here**, including in `private/`. Use a password manager.
- **Files will do for a long time.** Move to a real database only if they become slow or a second person needs access.
