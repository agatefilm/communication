# A363TG Webbsida - course website (static)

Static course website for **A363TG Popular Science Communication for Engineers** (HT2026, 2 hp, University of Borås). Plain HTML/CSS/JS, no build step needed to view it, no analytics, no tracking, and nothing is stored in the browser (no cookies, no localStorage).

## Structure: three steps

The course is organised as three steps, plus Help outside the steps. The menu at the top of every page shows them.

| Step | Step page | Modules (overview page first, then its pages) |
|---|---|---|
| 1 Start | `block-a/` | Get started (`start/`: about, dates, outcomes, lecture) · The foundation (`foundation/`: audience, audience canvas, explain, message, language, visuals, data, AI, ethics) · The five films (`foundation/videos/`) |
| 2 Choose your track | `block-b/` | Choose and justify (`foundation/choose-track/`: reflection, supervision) · Poster track (`poster/`) OR Video track (`video/`) |
| 3 Evaluation | `submit/` | Where each file goes, post your draft, oral presentation, production reflection, checklists, peer review, if you do not pass |
| Help | `help/` | FAQ, resources, tools (`tools/`), glossary, accessibility and privacy, credits |

**One source for the structure:** `data/modules.json` lists the steps, the modules and the pages of each module in order. `node scripts/build-nav.js` then rewrites, on every page: the main menu, the module bar with numbered page buttons, the eyebrow above the h1, the breadcrumb, the Previous/Next buttons (with a fork to the poster or video track after the supervision session), the page lists on overview pages (`<!--nav:pages-->`), the module cards on step pages (`<!--nav:modules-->`) and the step overview on the home page (`<!--nav:home-->`). To add, remove or reorder a page: edit `data/modules.json` and run the script.

**Old addresses:** the earlier block and module pages (`block-a/module-1/` ... `block-c/module-7/`, `block-c/`) are now small redirect pages, listed under `redirects` in `data/modules.json`, so old links from Canvas still work.

Other files:

```
config.js             all editable data: course info, Canvas URLs, dates per term, videos, lecture
css/style.css         styles (navigation v2 at the end of the file)
js/main.js            dates, Canvas links, "next date" box, YouTube and HB Play click-to-load facades
js/tools.js           the 9 interactive tools, in memory only
scripts/build-nav.js  builds all navigation from data/modules.json
scripts/check-site.js quality check: dashes, markers, private links, dates, orphan pages, main menu, no browser storage, no internal page ids
settings/             coordinator page (linked in every footer): HB Play embed code, Canvas links, dates per course round, new course round, then download config.js
media/pending.json    list of all data-pending boxes the coordinator must fill
resources.json        machine-readable link list
```

## Canvas as hand-in desk, the site as the course

The site replaces the Canvas Modules view: all teaching material is public here. Only hand-ins, the peer review forum and the announcements stay in Canvas.

- Poster and video track pages show "Hand in poster/video in Canvas" and Step 3 pages (Evaluation) show "Peer review in Canvas". The floating button on each page goes straight to the right place (`data-canvas` plus `data-canvas-label`). All other pages have a plain "Back to Canvas" to the course room.
- Canvas URLs live in `config.js` under `canvas` (10 keys, described in `canvasLabels`). An empty link falls back to `courseUrl`.
- Locked material that must not be public stays in Canvas: add a new key and link to it from the page that needs it.
- The settings page lists links to paste into Canvas, if you want a button there.
- **Nothing is stored in the student's browser** (`flags.saveProgress: false`). No cookies, no local storage.
- Check the site: `node scripts/check-site.js`.
- **Header:** the brand, the main menu (Home, 1 Start, 2 Choose your track, 3 Evaluation, Dates, Help) and, under it, a bar with the current module, numbered page buttons and "Page 3 of 12". Built by `node scripts/build-nav.js`; nothing is stored.

## Link the lecture film (HB Play)

1. Upload the film to HB Play and copy the embed code (or the plain link).
2. Open `settings/index.html` (footer link "Settings (course coordinator)"), paste the iframe embed code in section 1, press "Förhandsgranska spelaren här" to test it, add the plain HB Play link and the slides link, click **Download config.js**.
3. Replace `config.js` in the site root and push. The lecture page then replaces the placeholder with the player (click-to-load by default; tick "Visa spelaren direkt" in settings to embed it straight away, `flags.lectureClickToLoad`).

## How to update for a new term

1. Open `settings/index.html`, section 3. Under "Skapa en ny kursomgång", give a code (for example HT2027) and press **Skapa kursomgång**. All steps are copied, the dates moved 52 weeks (same weekday), and the year's Christmas and New Year holidays added.
2. Check every date against Canvas and KronoX. The page shows weekday, weekend and holiday warnings, the order of the steps and the workdays between the oral presentation and the final deadline.
3. Paste the new Canvas links in section 2 (they change every course round).
4. Choose the new round as **Aktiv kursomgång**, download `config.js`, replace the file and push.
5. Fill or remove the `data-pending` boxes listed in `media/pending.json`, and update `lastChecked` in `resources.json` after re-checking the links.

## Publishing

Upload the whole folder to any static host, e.g. GitHub Pages (Settings > Pages > Deploy from branch, root). No server-side code is needed. Open `index.html` over HTTPS.

## Deliberate deviations from Mallar

- Mallar's `js/main.js` used `localStorage` for quiz state. This course has no quizzes; the site ships its own lightweight `main.js` and `tools.js`, and stores nothing in the browser. Text typed into tools stays in memory only.
- All internal links are explicit `.../index.html` links (not directory links), so the site also works when opened directly from disk via `file://`, where browsers show a directory listing instead of `index.html`.
- Mallar's quiz pages were not copied. A settings page was added (`settings/index.html`, writes `config.js`); the Canvas buttons (`data-canvas="..."` attributes) are resolved from `config.js` instead.
- YouTube videos are embedded via `youtube-nocookie.com` and only after an explicit click (click-to-load facade), with a "Watch on YouTube" fallback link.
