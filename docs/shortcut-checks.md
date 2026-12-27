# Shortcut checks

Automated tests cannot confirm that a phone really opens an installed app, so each shortcut is checked by hand on a real phone. Remove an app from `src/config/popular-apps.js` if it does not open reliably.

For each phone, write **OK**, or what went wrong. Check once with the app installed and once without it.

| App | Special phone link | Android | iPhone |
| --- | --- | --- | --- |
| WhatsApp | Android, iPhone | Did not open on 2026-12-27; link changed, check again | Check again |
| Gmail | Android, iPhone | Did not open on 2026-12-27; now opens its Play Store page, which has an Open button | Check again |
| Instagram | None | Not checked | Not checked |
| Facebook | None | Not checked | Not checked |
| Telegram | iPhone | Not checked | Not checked |
| LinkedIn | None | OK on the owner's phone (type not recorded) | |
| Zoom | iPhone | Not checked | Not checked |
| YouTube | None | Not checked | Not checked |
| Spotify | None | OK on the owner's phone (type not recorded) | |
| Netflix | None | Not checked | Not checked |
| Google Maps | None | Not checked | Not checked |
| Uber | None | Not checked | Not checked |
| Google Calendar | None | Not checked | Not checked |
| Google Photos | None | Not checked | Not checked |
| Google Drive | None | Not checked | Not checked |
| PayPal | None | Not checked | Not checked |
| Amazon | None | Not checked | Not checked |
