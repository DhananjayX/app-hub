# Hub plan, version 1

Status: approved; in development. Project rules are in [CLAUDE.md](CLAUDE.md).

## What it is

A web app that is a hub of apps. It holds three kinds of entry, and tapping any of them opens it. All are counted, and put in sections in the same way:

| Kind | Examples | Who provides it |
| --- | --- | --- |
| Our apps | Easy Weather, Easy To-Do, Calculator (later). These are web apps, so nothing is installed on the phone | The owner; shown to everyone at first |
| Phone app shortcuts | WhatsApp, YouTube | The user adds them from a ready-made list |
| Web links | Any website or web app | The user pastes the link |

Users can add or remove any entry in All and the other sections. The experimental panel itself is fixed: nothing can be removed from it. Removing one only takes it off the hub; it never uninstalls anything.

## Screens

### 1. Welcome (first visit only)
- Shows our apps, already included.
- "Pick the apps you use": tick popular apps such as WhatsApp.
- Buttons: **Done** and **Skip**.

### 2. Home
From top to bottom:
1. **Sky:** shows the hub's name with a short line that changes with the part of the day, the time and the day. The sun travels from sunrise to sunset (5 am to 8 pm, not the real local times), then the moon in its real shape, and the sky turns dark at night. One small fact is shown at a time, such as the hours left today or the next full moon; a tap shows the next.
2. **Experimental apps:** the owner's own web apps, on a yellow background with the title as see-through text in it. In other sections they look like any other app.
3. **All apps,** scrollable. The tabs are sections: **All** (default), **Favorites**, **Travel**, **$** and **Social**. Each lists its apps with the most used first. More-used apps have bigger icons. The arrangement is set when the hub opens and does not change while it is in use. Swiping left or right on the sky or the apps moves between the sections.
4. **Footer:** a dark band below the first screen, seen only by scrolling down: the DhananjayX logo, a Share button, source code, privacy and terms, GPL-3.0 license, and the version number, which goes up with every release.
5. **Pencil and + buttons** beside the "My apps" title, below the experimental apps. The pencil, shown only when the section has apps, lets the user tap several apps to remove them. The sliders button beside the tabs opens **Sections**: rename, remove or add sections, up to 12 besides All. All, Favorites and Travel cannot be changed. The + adds to the section on screen, and always to All too. A dotted + square after the last app does the same.
6. **Search** at the bottom, only when the hub has more than 15 apps.

### 3. Search
- Looks only at apps already in the hub.
- Filters as the user types and forgives small typing mistakes.

### 4. Add
- **In your hub:** when adding to a section, the apps in All that are not in it yet.
- **You had these before:** removed apps come first, latest on top. Adding one back restores its open counts.
- **Suggested:** a few apps that suit the section, such as maps and music for Travel. Buttons above show all apps of one kind.
- **Search:** finds apps and websites while typing, in one list with each app followed by its website, from a directory of 380+ apps and 440+ more websites kept on the device. It understands old names (Twitter), kinds (bank) and small mistakes.
- **Find online:** for anything else. Only when tapped, the word is sent to Wikidata, which gives official websites.
- **Web link:** paste an address in the search box. Only `https` links are accepted.
- An app already in the hub shows as "Added" and is not added twice.

### 5. Hold an app
- Holding an app for 1 second (or right-clicking it on a computer) makes it small, with a **heart above** to make it a favorite and a **bin below** to remove it. Inside a section, the bin only takes it out of that section. There is no Undo: a removed app is at the top of the Add screen.
- Tapping anywhere else closes the options.
- An app that is removed and added back is still a favorite.
- Possible later additions: reorder and rename.

### 6. Settings
- Save the app list to a file, and load it on a new phone.
- Clear usage history.
- Privacy page and "Add to home screen" help.

## What a tap does

One tap opens the app itself, with no screen in between that the user must dismiss. The hub picks the right way for each kind:

| Kind | What opens |
| --- | --- |
| Our web apps and web links | The web app or website |
| Phone app shortcuts, on Android or iPhone | The installed app. On Android, its Play Store page if that fails. On iPhone, possibly its website |
| Phone app shortcuts, on a computer | The app's website, where there is one |

Where Android and iPhone need different links for the same app, the ready-made list holds both and the hub uses the one for that phone. The open is counted before leaving the hub, so the count is never lost.

## How opens are counted

Each time an app is opened from the hub, the hub adds one to that app's count for the current time block:

| Block | Hours | Block | Hours |
| --- | --- | --- | --- |
| Early morning | 5 to 8 am | Early evening | 4 to 6 pm |
| Morning | 8 to 11 am | Evening | 6 to 8 pm |
| Noon | 11 am to 1 pm | Early night | 8 to 11 pm |
| Early afternoon | 1 to 4 pm | Night | 11 pm to 5 am |

The counts put the most used apps first. Those for each part of the day are kept but not used on screen now.

## What is stored

- **On the phone:** the app list, removed apps, sections and what is in them, open counts per time block and settings. No login or server.
- **Risk:** clearing browser data deletes the list, and iPhones may clear it after a period without use if the hub was not added to the home screen. Saving to a file is the safeguard.
- **Default and ready-made lists:** files published with the hub. New default apps appear marked "New"; removed ones stay removed.

## First ready-made list (proposed)

WhatsApp, YouTube, Google Maps, Gmail, Instagram, Spotify, Facebook, Messenger, Telegram, X, LinkedIn, TikTok, Netflix, Amazon, Uber, Google Photos, Google Drive, Google Calendar, Zoom, Reddit.

Each must pass a test on a real Android phone and iPhone. Any that does not open reliably is left out.

## Tests

| Area | What must be proven |
| --- | --- |
| Adding | Valid links are saved; unsafe, broken and duplicate links are refused |
| Removing and order | Changes survive closing and reopening; removed apps stay removed; experimental apps can leave All and other sections but never their own panel |
| Opening | Every entry uses the right link for Android, iPhone and computer; the open is counted; one bad entry does not break the hub |
| Holding | Shows the options after 1 second and never opens the app; scrolling cancels it; favorites survive closing and reopening |
| Sections | Adding in one also adds to All; renaming keeps the apps; fixed ones cannot change; older favorites are kept |
| Search | Exact, partial and mistyped names; no match |
| Sky | Right time, day, moon and facts, checked against published moon dates |
| Saved data | Damaged or older data does not crash the hub or lose the list without warning |
| Offline | The hub opens and shows the list with no connection |
| Accessibility | Usable by keyboard and screen reader |

Tests run automatically on every change, and a failing test blocks publishing. Opening phone apps also needs a manual check on real phones, because automated tests cannot confirm it.

## Progress

**Built and tested**
- Automated checks
- Home, opening the real Easy Weather
- Add, hold to remove or favorite, search and sections
- Counts, most used first, and the living sky
- Installing to the home screen, and offline use
- Swiping left or right to change tabs
- Published at https://dhananjayx.github.io/app-hub/
- Ready-made list and directory (380+ apps), not yet checked on real phones. The Android names were checked against the Play Store on 2026-12-27

**Next**
1. Check the shortcuts on real phones: [docs/shortcut-checks.md](docs/shortcut-checks.md)
2. Save the app list to a file and load it back
3. Welcome screen, and a "New" mark on newly released default apps

Not in version 1: accounts, syncing between phones, Calculator.

## For the owner to decide

1. **Name** of the hub as users will see it.
2. **Technology:** suggested plain HTML, CSS and JavaScript, like Easy Weather, with no server.
3. **Hosting:** GitHub Pages is suitable to start. Check its limits, and consider our own web address, before growing.
4. **Counting users:** without any tracking we cannot tell when we reach 100K. Suggested: anonymous visit counts only, or none.
