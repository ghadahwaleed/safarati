# Safarati – developer notes (for Codex or any developer)

Personal travel app (Arabic, RTL). One source builds two targets:

| Target | Where | Data | AI | Photos |
|---|---|---|---|---|
| Claude artifact | `dist/artifact/index.html`, published inside Claude | `window.claude.use('db')` (Firestore-like) | `claude.use('sample')` | `claude.use('assets')` → `/_blob/...` |
| Standalone PWA | `docs/` on GitHub Pages | IndexedDB (`KV`) + localStorage, or optional Firebase Firestore (free Spark plan) | none (`NOAI()` explains) | JPEG data URLs inside the docs (`localAssets`) |

Hard constraint from the owner: **everything must stay free**. No paid APIs, no Apple Developer account, no paid hosting.

## Build
```
python3 tools/build.py        # writes dist/artifact, dist/pwa and docs/
npm i jsdom && node tests/smoke.js docs/index.html pwa      # standalone mode
node tests/smoke.js dist/artifact/index.html claude          # Claude mode (stubbed db)
node tests/home.js docs/index.html                           # home screen in every trip phase
```
`src/index.html` is a template with three markers: `/*@CSS*/`, `/*@JS*/`, `<!--@PWAHEAD-->`.
CSS = `app.css` + `theme.css` (round-5 redesign overrides). JS is concatenated **inside one block `{ }`** in this order:
1. `platform.js` – runtime detection (`IS_PWA`, `STANDALONE`, `IS_IOS`), `KV` (IndexedDB), `lib()` lazy script loader (local `vendor/` first in the PWA, CDN otherwise), `SYNC` (Firebase compat SDK 10.14.1, anonymous auth, paths prefixed `spaces/<space>/` via `P(c)`), invite links `#join=<base64 {cfg,space}>`, `toDataURL`, Open-Meteo (`meteoCity`, `WMO`), Wikipedia photos (`WIKI.find`), TikTok/Instagram embed URLs (`clipEmbed`).
2. `app.js` – the main app (views, rendering, forms, store `S`, sounds `SND`, closet, bookings, places, money, Been map).
3. `r5.js` – round 5: theme (auto/light/dark, `data-theme`/`data-eff`), living sky (`skyFor`), page contrail, dress-up closet (`dressUp`, swipe/cycle), barcode scan (BarcodeDetector → ZXing fallback, IATA BCBP parser `parseBCBP`), full-screen pass (`showPass`, bwip-js SVG, save as PNG), quick sheet (plane FAB), settings sheet, backup export/import (JSON, photos inlined as data URLs), Firebase setup UI, install banner, Wikipedia photo fill.
4. `start.js` – boot for both modes.

Because everything shares one block scope, **do not redeclare names** across files (`const` duplicates are syntax errors). Function declarations are hoisted, so `app.js` can call helpers defined in `r5.js`.

## Home screen (round 6)
The home is deliberately calm: one hero (`#dash`) for the current moment, then one focus card and one short list (`#dashBody`).
- Hero: phase chip, destination time only while away, weather pill (`wxToggle` opens the full `wxCard` inline), trip name, `dashHead()` (countdown / flight steps / progress / day X of N / stats) and `journeyMap()` (city pins open that day).
- Focus card `nowCard()`: top 3 open tasks before the trip, or the next 4 items of today's plan.
- List `homeList()`: one row each for bags, sleep, outfit, tomorrow, and the phase preview. Rows marked `homeOpen` expand inline (daily checklist `f-daily`, return checklist `f-bought`, sleep reason, phase chips); `st.homeOpen` keeps one open across the minute refresh.
- Do not re-add the same info twice: tickets live in Bookings, bag tiles in Prep, the full plan in Plan, the closet in Closet.

## Data model
Collections (prefixed by `P()` when syncing): `trips/{tripId}`, `trips/{tripId}/items/{id}`, `visited/{iso}`.
Items have `kind`: `place`, `plan` (daily plan), `task`, `doc`, `pack` (bag), `daily` (daily checklist), `during`, `booking` (`type, title, ref, date, time, place, price, cur, note, file, code, codeType`), `spend`, `review`, `vlog`, `cloth` (`cat` = outer/top/bottom/shoes/acc, `photo`), `outfit` (`day`, `slots{cat:clothId}`), `clip` (TikTok/Instagram URL). All writes go through `S.add/put/patch/del`; reads through `S.watch(collection, cb)`.
Local mode keeps everything in `local.data` (saved to IndexedDB `safarati/kv/tp-local` and localStorage, newest `_at` wins on start).

## Security notes
- All rendered strings pass through `esc()`. Images only via `imgSrc()` (assets path or image data URL). Keep it that way.
- Firestore rules: `firestore.rules` (signed-in + space path). The space code is the shared secret; the invite link carries it.
- Never commit real trip data or backups (`.gitignore` covers `safarati-backup-*.json`).

## Known limits
- Apple Wallet `.pkpass` needs a paid Apple certificate → replaced by the in-app pass + PNG.
- Camera access may be blocked inside Claude's sandbox; scanning a screenshot always works.
- TikTok/Instagram embeds and Wikipedia photos only load in the PWA (the artifact sandbox blocks other hosts).
- No push notifications on iOS without a server; reminders are in-app.

## Good next tasks
1. Split `app.js` into modules (Vite) once the owner is comfortable; keep the single-file output for the artifact.
2. Offline map tiles for the journey map (MapLibre + free OSM tiles, respect the tile usage policy).
3. Share a read-only trip link (export a subset of the data).
4. iOS Home Screen web push (iOS 16.4+) via a free Firebase Cloud Messaging setup, if the owner wants alerts.
5. Unit tests for `parseBCBP`, `cleanBk`, backup round-trip.

## Round 7
- src/js/r7.js + src/css/r7.css: welcome (name, gender, skin), gender rewording, skins (dusk default, now, sadu, palm, sky), city photo (Wikimedia thumbnails must be standard sizes, 1280 works), more sheet, closet board with cut-outs (RMBG-1.4 via @huggingface/transformers from jsdelivr, flood-fill fallback), my list (7 sections, CSV for Google My Maps), Gemini adapter for the PWA assistant (user's own free key), free FX via open.er-api, family group over Firebase (group code, firestore.rules).
- Tests: tests/smoke.js and tests/home.js use window.__tp = {S, IC, st}.

## Round 8 (V8 preview at /v8/)

V7 stays live at the root (`docs/`). V8 is built into `docs/v8/` only. Never let a build rmtree `docs/`.

- Build: `python3 tools/build.py` writes `dist/artifact/index.html`, `dist/pwa/` and `docs/v8/`.
- New sources: `src/css/v8-motifs.css` (made by `tools/motifs.py`: hand-drawn SVG heritage patterns), `src/css/v8.css` (four themes: samar, sadu, waha, ula; each has its own fonts, colors, pattern, card ornament, page transition and sound), `src/js/v8.js` (loader, ambient layers, view transitions, sounds, offline ribbon), `src/js/v8acct.js` (accounts and family groups).
- Old theme keys map to new ones in `platform.js` (`SKIN_OLD`).
- Accounts: Google sign-in, or guest (data stays on the device). Signed-in data lives at `users/{uid}/...`. Family groups live at `spaces/{sid}` with `members[]` and `roles{uid: owner|editor|viewer}`. Invites live at `invites/{code}`: a 10-character code that lasts at most 7 days and is read by exact code only.
- Rules: `firestore.rules` checks membership and role on every read and write, and blocks anonymous sign-in. `tests/rules.test.js` has 44 checks. Run them with `npx firebase emulators:exec --only firestore --project demo-safarati "node tests/rules.test.js"` (needs firebase-tools and Java). The old V7 rules are kept in `firestore.v7.rules` for reference.
- Privacy: the Gemini key (`tp-gem`), the closet and settings never sync. Photos are stored as compressed JPEGs inside documents, because Firebase Storage needs the paid plan.
- Service workers: the V8 worker (scope `/safarati/v8/`, cache `safarati-v8.*`) deletes only V8 caches. The V7 worker skips `/v8/` paths and keeps V8 caches.
- Firebase SDK 10.14.1 compat builds are vendored in `pwa/vendor/`, so the app works offline.
- The Firebase config is not baked in yet. The owner pastes it in More > Account and family, or sets `FB_BAKED` in `r7.js`.
- Tests: `node tests/smoke.js`, `node tests/home.js` and `node tests/v8.js` (all jsdom).
- Next, after the owner approves: Capacitor iOS wrapper. Google sign-in inside the native app needs a native plugin (for example @capacitor-firebase/authentication), because web popups don't work in WKWebView.
