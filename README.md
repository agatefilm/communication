# A363TG Webbsida - course website (static)

Static course website for **A363TG Popular Science Communication for Engineers** (2 hp, University of Borås). Plain HTML/CSS/JS. No build step is needed to view it, no analytics, and nothing is stored in the browser.

## Structure: three steps, 35 pages

| Step | Pages |
|---|---|
| 1 Start | `start/` (film 1), `about/`, `dates/` · The foundation: `foundation/` with audience, message (film 2), language, visuals, ai, ethics, judge |
| 2 Choose your track | `foundation/choose-track/` (film 3), reflection, supervision · `poster/` OR `video/` (film 4, eight steps and five pages each) |
| 3 Evaluation | `submit/`, draft, reflection, peer-review |
| Help | `help/`, `resources/`, `about/site/`, `search/` |

A student who follows one track meets 29 of the pages.

**One source for the structure:** `data/modules.json` lists the steps, the modules and the pages in order. `node scripts/build-nav.js` then rewrites the menu, page numbers, breadcrumbs, Previous/Next, page lists, titles, the search index and `404.html`. Run it after every change to the structure, `css/` or `js/`.

**Old addresses:** GitHub Pages shows `404.html` for every address that does not exist. It sends old addresses to the right page (`redirects` in `data/modules.json`).

## Files

```
config.js             all editable data: course info, Canvas URLs, dates per term, YouTube films, the four course films
css/, js/main.js      styles; dates, Canvas links, players that load after a click
js/tools.js           three tools: jargon swapper, squint simulator, script timer (in memory only)
data/search*.js       search index in two files, built by build-nav.js
data/exercises.js     texts, answers and feedback of the four exercises; js/exercises.js is the code
files/                workbook (docx), A1 starter (pptx), example posters (pdf), example openings (mp4)
img/film/             the slides of the four films, shown with the text under "Read the film"
scripts/              build-nav.js and check-site.js (quality check)
settings/             coordinator page: films, Canvas links, dates, new course round, download of config.js
```

## Principles (keep them when you add something)

- **Less is more.** 2 hp is 53 hours, and most of it belongs to the poster or video. Before you add a page, ask what it replaces.
- **Every page has the same rhythm:** a short text or film, what Elin did, one task for the student's own project.
- **Follow Elin.** She is made up. She appears in the four films and in the boxes with class `elin`. If you change her project, change it in all of them, in the example posters and in the exercises.

| Bloom level | Practised | Assessed |
|---|---|---|
| Understand | Films, foundation | Both reflections (1.1, 1.2) |
| Apply, analyse | "Do this now", the exercises, the draft with problems, two openings | The product, reflection question 3 |
| Evaluate | `foundation/judge/`, own draft, sorting feedback | Oral presentation, peer review (3.1, 3.2) |
| Create | Three sketches, script, the product | The poster or video (2.1, 2.2, 2.3) |

## Add the four films (HB Play)

1. Upload each film to HB Play and copy the embed code of the type iframe.
2. Open `settings/index.html`, section 1, and paste each code at the right film. Test it with "Förhandsgranska". You can add one film at a time.
3. Download `config.js`, replace the file and push. Until then, each page shows a placeholder, and students can read the film as pictures with text.

## New course round

1. `settings/index.html`, section 3: create a new course round. The dates move 52 weeks. Check them against Canvas and KronoX.
2. Section 2: paste the new Canvas links. An empty link goes to the course room.
3. Choose the new round as active, download `config.js` and replace the file. Run `node scripts/build-nav.js`, which writes the new links into the pages, and push. (Without it, the links are still replaced when a page opens, but a browser can show the old ones for about ten minutes.)
4. Section 4: time and place for the supervision session and the oral presentation. Empty fields are fine: the pages link to KronoX.
5. When the dates are decided, untick "Datumen är preliminära" (`preliminary` in `config.js`).

The Canvas links go through Modules (`modules/items/...`). If you remove an item from Modules, its link stops working.

## Publishing

Upload the whole folder to any static host, e.g. GitHub Pages (Settings > Pages > Deploy from branch, root). No server-side code is needed. Open `index.html` over HTTPS.

## Deliberate deviations from Mallar

- Mallar's `js/main.js` used `localStorage` for quiz state. The site ships its own lightweight `main.js`, `tools.js` and `exercises.js`, and stores nothing in the browser. Text typed into tools stays in memory only.
- All internal links are explicit `.../index.html` links (not directory links), so the site also works when opened directly from disk via `file://`, where browsers show a directory listing instead of `index.html`.
- Mallar's quiz pages were not copied. A settings page was added (`settings/index.html`, writes `config.js`); the Canvas buttons (`data-canvas="..."` attributes) are resolved from `config.js` instead.
- YouTube videos are embedded via `youtube-nocookie.com` and only after an explicit click (click-to-load facade), with a "Watch on YouTube" fallback link.
