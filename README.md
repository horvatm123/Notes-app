# Bilješke (Notes-app)

Private notes app for personal, day-to-day use. Version **1.7.1**.

Live: https://horvatm123.github.io/Notes-app/

It is an installable web app (PWA). Notes are stored on the device, in the browser's database (IndexedDB). Optionally they are synced through the user's own **Google Drive** (see below); there is no other server, this repository contains only the app code.

## Install on a phone
- **Android (Chrome):** open the link → ⋮ → *Install app* / *Add to home screen*
- **iPhone (Safari):** open the link → Share → *Add to Home Screen*

## Features
- **Home screen:** always opens on home; tabs for notes without a folder, each folder and all notes; the folder you wrote in last moves to the front; a button shows all folders as tiles; list or grid view
- **Search** ignores diacritics and forgives typos (`promijena` finds `promjena`)
- **Folders** with bright colors; ⋮ inside a folder: edit name/color, lock with the PIN, export the folder, delete (also from ☰ → pencil). A locked folder needs the PIN to open, its notes are encrypted and hidden from *Sve* and search
- **Editor:** blue back and *Spremi* (save and close) buttons, formatting tools behind the pencil button, autosave
- **Lists:** dots, numbers, dashes, arrows and checklists; sub-lists (Tab / Shift+Tab or the indent buttons in the list panel; markers change per level: • ◦ ▪, 1. a. i.); Backspace at the start of an item removes its marker; typing `- `, `* `, `1. `, `-> ` or `[] ` at the start of a line starts a list
- **Pinned notes:** ⋮ → *Prikvači na vrh* keeps a note at the top of its folder (pushpin in front of the title); also for several selected notes
- **Select notes:** long press on a note starts the selection (tap to add more, *Odaberi sve*); ⋮ deletes, moves, exports or locks all selected notes
- **Deleting a folder** deletes the notes in it too (after a confirmation; a locked folder needs the PIN)
- **Note menu (⋮):** pin / unpin, move to a folder or a new folder, share, copy text, lock / unlock, delete
- **Cards** show the date and time the note was created; the last edited note is on top
- **Settings (☰ → Postavke):** theme (system/light/dark), accent color, font (DM Sans, Source Serif 4, system), text size
- **Locked notes:** 6-digit PIN; AES-256-GCM, key from the PIN with PBKDF2 (600 000 rounds). Titles stay visible. A forgotten PIN cannot be recovered.
- **Backup:** ☰ → *Izvezi kopiju*: to Google Drive (share sheet) or to the device, optionally encrypted with the PIN. *Uvezi* merges it back (newer version of a note wins)
- **Import from other apps:** Google Keep (Takeout `.zip` or `.json`), `.txt`/`.md` files, and *Share → Bilješke* from any app (share target)
- **Google Drive sync (☰ → Google Drive):** notes and folders are kept the same on all devices through the app's hidden folder on your Google Drive; works offline and catches up later; if the same note was changed on two devices, the newer edit wins; locked notes stay encrypted on Drive (all devices take over the same PIN); an opened locked folder shows its notes readable
- Works offline, animations respect the system "reduce motion" setting, updates itself when a new version is published

## Google Drive sync

### How it works
- Sign-in: Google OAuth 2.0 authorization code flow with PKCE, directly from the browser (no server). Permission: only `drive.appdata` (the app's own hidden folder; it cannot see any other file) plus `openid email`.
- Files in the hidden folder (`appDataFolder`): `n_<id>.json` (one note), `f_<id>.json` (one folder), `lock.json` (PIN check). Labels on each file (`appProperties`): `u` last edit, `d` deleted at (a deleted note keeps an empty marker file for 60 days so the delete reaches every device), `l` locked.
- Drive's file `version` grows with every change: a device remembers the versions it saw (changes elsewhere) and a fingerprint of each local note (changes here).
- A sync runs a few seconds after every change, when the app is opened or comes back to the screen, and every minute while it is open (then only one listing request if nothing changed).

### One-time setup (Google Cloud, free, no card)
1. https://console.cloud.google.com → create a project `Biljeske`
2. *APIs & Services → Library* → **Google Drive API** → *Enable*
3. *Google Auth Platform → Get started*: app name `Bilješke`, your e-mail, audience **External**
4. *Data access → Add or remove scopes*: `.../auth/drive.appdata` (non-sensitive, no verification needed)
5. *Clients → Create client* → **Web application**
   - Authorized JavaScript origins: `https://horvatm123.github.io` (for testing also `http://localhost:8000`)
   - Authorized redirect URIs: `https://horvatm123.github.io/Notes-app/` (for testing also `http://localhost:8000/`)
   - copy the **Client ID** and **Client secret** (the secret is shown only now)
6. *Audience* → **Publish app** (In production). In *Testing* Google ends the sign-in after 7 days.
7. Put the Client ID into `GD_CLIENT_ID` in `app.js` (done: project `Biljeske`)
8. In the app: ☰ → Google Drive → paste the Client secret → *Poveži Google Drive*

The secret is stored only on the device (not in this repository); it has to be pasted once on every device.

## Files
| File | Purpose |
|---|---|
| `index.html` | markup |
| `style.css` | look, themes, animations |
| `app.js` | logic: database, list, search, editor, lists, locking, settings, backup, import, Google Drive sync |
| `sw.js` | service worker (offline cache, updates) |
| `manifest.webmanifest`, `icons/` | install info, share target |
| `fonts/` | DM Sans and Source Serif 4 (SIL Open Font License, see `fonts/OFL-*.txt`) |

## Releasing a new version
Change `APP_VERSION` in `app.js` and the `CACHE` name in `sw.js`; installed apps pick up the update automatically.

## Run locally
`python -m http.server` in this folder, then open http://localhost:8000
