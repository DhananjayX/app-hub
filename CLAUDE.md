# base-all-apps

Main instructions and notes for this project, for both people and Claude Code. Keep it short and current.

## About

- **Purpose:** A central hub for starting apps. It comes with the owner's default apps, and users add their own: web apps, or shortcuts that open phone apps such as WhatsApp.
- **Aim:** The quickest way to find and start the right app. The owner's own apps are basic everyday tools, each with a unique idea that sets it apart from the usual versions.
- **Promise:** No ads in the hub or in the owner's apps. Apps that users add are outside our control.
- **Criticality:** This is a crucial app. Prefer correctness and reliability over speed of delivery.
- **Scale target:** 100,000 hub users by the end of 2028. Individual apps are not expected to have high usage.
- **Status:** In development since December 2026. Online, but not ready to share widely. What is built and what is next are in [PLAN.md](PLAN.md).

## Hub features

1. **Default apps:** a list chosen by the owner, shown first to every user. They always stay in the experimental panel; users can remove them from All and other sections.
2. **Add button:** users see a few apps that suit the section, browse by kind, type a name to find any of 380+ apps and 800+ websites, or paste a web link. Anything else can be looked up online. Each entry is a shortcut; the hub does not install or contain the app.
3. **Search:** find any app in the hub quickly.
4. **Top used:** the user's most-started apps.
5. **Sections:** the tabs. All, Favorites and Travel are fixed; users can rename, remove and add the others. Adding in a section also adds to All.
6. **Living sky:** the time, the day, the sun or moon where it is on its way across, and one small fact at a time (tap for the next). It needs no internet or location.

### Shortcuts to phone apps

The hub is a web app, so it opens phone apps through links that those apps support.

- **Works for:** apps that offer a link, such as WhatsApp, YouTube, Google Maps and Spotify.
- **Does not work for:** apps with no link. This is common for built-in tools such as a phone's own calculator.
- **On Android,** each link names the exact app (`androidPackage`). If the app is missing or refuses, its Play Store page opens. **On iPhone,** the app's own link is used, and the phone may choose the website.
- **Ready-made list:** we keep the links so users never have to find them. Test each on a real Android phone and iPhone before listing it.
- The hub cannot see which apps are installed, so it must not claim that one is.

- Top used counts starts made from the hub, not starts made elsewhere on the phone.
- Links that users add are untrusted input: accept only safe link types and never run them as code.

## Default apps

| App | Status | What makes it different |
| --- | --- | --- |
| Easy Weather (`../easy-weather`) | Built | Ad-free; hour by hour for 16 days, then daily estimates up to 30 days |
| Easy To-Do (repo and address: `sift`) | Built | Ad-free; type a task in plain words, and it sorts what to do now, splits big tasks into steps and has a focus mode |
| Calculator | Idea | TBD: needs its unique idea before building |

### What every default app must have

These apply to the owner's apps, not to apps users add.

- A clear purpose and a unique idea, written in the table above before work starts. A plain copy of an existing app does not qualify.
- No ads.
- Its own tests, plus a hub test that it is listed and launches.

For every app, including ones users add: a broken or missing app must not stop the hub or other apps from working.

## Development rules

Very important. `tests/unit/structure.test.js` enforces the starred ones.

1. **Modular code.*** Each file has one job. Features never use each other; `main.js` connects them.
2. **Readable code.** Clear names, short functions, and comments that explain why. No framework or build step: what we write is what runs.
3. **Good folder structure.*** Put code in the folder that matches its job, below.
4. **Common things stay global.*** Colors, sizes and fonts live in `styles/`, never in a feature. Anything used twice moves to `shared/` or `core/`.

### Folders

| Folder | What goes there | May use |
| --- | --- | --- |
| `src/config/` | Settings the owner edits: apps, categories, time blocks, names | Nothing |
| `src/core/` | Logic and saved data. Never touches the page | `config` |
| `src/shared/` | Screen pieces used by several features | `core`, `config` |
| `src/features/` | One folder per part of the screen, with its own `.js` and `.css` | `shared`, `core`, `config` |
| `src/styles/` | The global theme and common styles | |
| `src/assets/` | Icons | |
| `tests/unit/`, `tests/browser/` | Tests of the logic, and of the hub in a real browser | |

### Common changes

| To | Edit |
| --- | --- |
| Add one of the owner's apps | `src/config/own-apps.js` |
| Add an app to the search | `src/config/app-directory.js`. Open its Play Store address first to check `androidPackage` |
| Add a website to the search | `src/config/site-directory.js` |
| Add an app with a colored logo or special links | `src/config/popular-apps.js`, then `docs/shortcut-checks.md` |
| Change which apps are suggested | `starters` in `src/config/sections.js` |
| Change the sections a new user starts with | `src/config/sections.js` (never change an `id`) |
| Change colors, sizes or fonts | `src/styles/theme.css` |
| Add a fact to the sky | `src/core/sky-facts.js` |
| Change the lines beside the hub's name | `tagline` in `src/config/time-blocks.js` |
| Change the sky colors | `src/styles/sky-colors.css` |
| Add an icon | `src/assets/icons.svg` |
| Add, rename or delete any file in `src/` | Also update the list in `src/sw.js`, which is the offline copy |
| Add a feature | A new folder in `src/features/`, linked in `index.html` and connected in `main.js` |

## Rules

1. **The tests a change needs must pass:** the 12 base tests always, plus the ones picked for the change. See Testing.
2. **Every new feature needs tests** in the same change, covering normal use, edge cases and failures.
3. **Every bug fix needs a test** that fails without the fix.
4. **Never get to green by weakening tests.** Do not skip, delete or loosen a test to make it pass. If a test is wrong, fix it and explain why.
5. **Report results honestly.** If tests fail or were not run, say so.
6. **No ads, ever.** This includes ad SDKs and sponsored placements.

## Building for 100K users

- Do not load unbounded data: paginate lists and index the columns that queries filter or sort on.
- Keep app servers stateless so more can be added. Store shared state in a database or cache.
- Set timeouts on all network calls. Retry only operations that are safe to repeat.
- Make database migrations backward compatible and test them before release.
- Validate all external input, and check permissions on the server.
- Never commit secrets or write them, or personal data, to logs.
- Log errors with enough context to diagnose them.
- Load test critical paths before major launches.
- Do not add complex infrastructure before measurements show it is needed.

## Tech stack

Plain HTML, CSS and JavaScript modules, with no framework, build step or server, like Easy Weather. Data is saved in the browser. Node.js is needed only for the tests (`node:test`, Playwright, ESLint). Hosted on GitHub Pages at https://dhananjayx.github.io/app-hub/. Every change to `main` is published automatically. Publishing waits for the 12 base tests; see Testing.

If the hub and apps share one web address (such as the same `github.io` domain), they also share browser storage and caches. Each app must then use its own key and cache prefix (the hub uses `hub.`, Easy Weather uses `ew.` and `easy-weather-`) and delete only its own data.

## Commands

| Task | Command |
| --- | --- |
| Install the test tools | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci` (needs Node.js 22 or later, and Chrome) |
| Run locally | `scripts/dev.sh`, then open http://localhost:8090 |
| Run the 12 base tests | `npm run test:base` |
| Run the extra tests for your change | `npm run test:changed` |
| Run everything | `npm test` |
| Only lint, unit or browser tests | `npm run lint`, `npm run test:unit`, `npm run test:browser` |

## Testing

- **Base tests:** the 12 most important ones, marked `@base` in `tests/browser/`. They run on every change, and nothing is published unless they pass. Keep it at 12: to add one, take one out.
- **Extra tests:** picked from the changed files by the rules in `tests/which-tests.js`. Run them before pushing. GitHub also runs them on each change to `main`, without holding up publishing.
- **Everything, on all devices:** on pull requests, or by hand on GitHub (Actions > Test and publish > Run workflow). Do this before sharing the hub widely.
- New features still need tests. Add a rule in `tests/which-tests.js` for new folders; until then, a change there runs everything.

## Before calling a change done

- [ ] Tests added or updated for the change
- [ ] `npm run test:base` and `npm run test:changed` pass
- [ ] This file updated if commands, structure or decisions changed

## Decisions

Record important choices and the reason, newest first.

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-29 | Share in the footer opens the phone's own share menu; on computers, a small window with WhatsApp, Gmail, X, Facebook and Copy link | The phone's menu lists every app the person has, including Instagram, which has no share link of its own |
| 2026-12-27 | The footer is dark, starts below the first screen and has no contact address. The "no warranty" text is only in Privacy and terms | Owner's choice; it is there for those who look for it |
| 2026-12-27 | Every section ends with a dotted + square, as well as the + at the top | Owner's choice; adding is right where the apps are |
| 2026-12-27 | The version at the bottom is GitHub's run number, filled in when publishing (`src/config/version.js`) | It goes up by itself with every release, so nobody can forget it |
| 2026-12-27 | Search in Add is one list: each app, then its website | Owner's choice; no separate section for links |
| 2026-12-27 | A new version shows by itself: at once if nothing was touched, otherwise when the hub is out of sight | People kept seeing the old version |
| 2026-12-27 | Add shows only a few apps; the rest of the directory is found by typing or by kind | A list of 380 is too long to scroll |
| 2026-12-27 | App search runs on the device. Only a tap on "Find online" sends the typed word, to Wikidata | Fast, works offline and keeps the privacy promise |
| 2026-12-27 | Logos in the directory come from Simple Icons (CC0). Brands not in that set show a letter | Some brands do not allow their logo to be used |
| 2026-12-27 | Favorites use a heart, not a star; Travel uses a front-view car, for daily driving (maps, music) | A star can look like a rating |
| 2026-12-27 | The sky shows the time, day, moon and small facts instead of suggesting an app | Owner's choice. Opens are still counted per part of the day |
| 2026-12-27 | Experimental apps are yellow only in their own panel | Owner's choice |
| 2026-12-27 | Tabs are sections the user fills, starting with All, Favorites, Travel, $ and Social. This replaces the Theme and Time tabs | Owner's choice; people group apps their own way |
| 2026-12-27 | Sections are saved by id, not name | They can be renamed without losing their apps |
| 2026-12-27 | Removing an app inside a section keeps it in All; removing it in All takes it off the hub | Tidying a section should not lose an app |
| 2026-12-27 | Swipe left or right to change tabs; keep the sky short | Quick with one thumb, and more room for apps |
| 2026-12-27 | No framework, build step or server | Simple to read and change, and cheap to run for many users |
| 2026-12-27 | Same look as Easy Weather, under GPL-3.0 | One family of apps |
| 2026-12-27 | Experimental apps come first on a yellow background | The owner's apps should stand out |
| 2026-12-27 | Apps are rearranged only when the hub is opened again, or after a 30-minute break | Nothing should move while it is being used |
| 2026-12-27 | Real logos for popular apps, from the CC0 sets gilbarbara/logos and Simple Icons | Familiar icons are found faster. The names and logos remain trademarks; LinkedIn requires written permission and Amazon was not in either set, so both keep drawn icons |
| 2026-12-27 | 12 base tests always run; the rest depend on the change | Fast publishing, with the most important things always checked |
| 2026-12-27 | Hold an app for 1 second to remove it or make it a favorite; the pencil removes several | Quick for one, quick for many |
| 2026-12-27 | Favorites have no mark on the app's icon | Cleaner; the Favorites tab shows them |
| 2026-12-27 | No Undo | Owner's choice; removed apps can be added back from the Add screen |
| 2026-12-27 | Search appears only above 15 apps | Keeps the screen simple until it is needed |
| 2026-12-27 | Removed apps keep their history and appear first in Add | Easy to change your mind |
| 2026-12-27 | Experimental apps always stay in their own panel. Their copies in All and other sections can be removed like any app | Owner's choice |
| 2026-12-27 | Android shortcuts name the exact app and fall back to its Play Store page, never the website | A shortcut must open the app |
| 2026-12-27 | The hub is a web app only, not an Android or iPhone app | Owner's choice; listing installed apps is not needed |
| 2026-12-27 | Users can add web apps and shortcuts to phone apps | The hub is a shortcut to all their apps, not only ours |
| 2026-12-27 | Scale work goes into the hub, not each app | Only the hub is expected to reach 100K users |
| 2026-12-27 | No ads in the hub or the owner's apps | Core promise to users |
| 2026-12-27 | Every app the owner builds needs a unique idea | The hub should not be a set of ordinary clones |
| 2026-12-27 | Tests required for every feature; all must pass | Crucial app, planned for 100K users |

## Notes and open questions

- Which popular apps go in the first ready-made list?
- Should a user's list follow them to a new phone? That needs backup or accounts.
- Do the owner's apps live in their own repos, with the hub linking to them? Suggested: yes, as Easy Weather does.
- What is the unique idea for the calculator, and which apps come next?
- Easy Weather has no automated tests yet. It needs them to meet the rules here.
- Easy Weather uses Open-Meteo's free, non-commercial service. Check its usage limits, and GitHub Pages' limits, well before 100K users.
