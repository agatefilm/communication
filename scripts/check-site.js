#!/usr/bin/env node
/* Quality check for the course site. Run from anywhere: node scripts/check-site.js
   Checks: dashes, markers, private links, Canvas keys, date rules, orphan pages, thin pages, pending boxes, lecture settings,
   main menu on every page, no browser storage, no internal page ids (F01, P08 ...) visible to students. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
require(path.join(root, "config.js"));
const C = window.COURSE;
function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === "scripts" || e.name === ".git" ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); }
const files = walk(root);
/* redirect pages for old addresses (built by build-nav.js) are skipped by the page checks */
const isStub = f => /http-equiv="refresh"/.test(fs.readFileSync(f, "utf8"));
const html = files.filter(f => f.endsWith(".html") && !isStub(f) && !f.endsWith("404.html"));
const rel = f => path.relative(root, f).replace(/\\/g, "/");
let problems = 0, notes = 0;
const bad = (m) => { problems++; console.log("PROBLEM  " + m); };
const note = (m) => { notes++; console.log("NOTE     " + m); };

const text = files.filter(f => /\.(html|js|json|md|css)$/.test(f));
text.forEach(f => {
  const s = fs.readFileSync(f, "utf8");
  if (/[\u2013\u2014]/.test(s)) bad("dash character (en/em) in " + rel(f));
  if (/FÖRFATTA|VERIFIERA|FÖRSLAG|TODO|lorem ipsum/i.test(s)) bad("marker or placeholder text in " + rel(f));
  if (/sharepoint\.com|onedrive\.live|1drv\.ms/i.test(s)) bad("private sharing link in " + rel(f));
});

const keys = new Set(Object.keys(C.canvas || {}));
const used = {};
html.forEach(f => { const s = fs.readFileSync(f, "utf8"); (s.match(/data-canvas="([^"]+)"/g) || []).forEach(m => { const k = m.slice(13, -1); (used[k] = used[k] || new Set()).add(rel(f)); if (!keys.has(k)) bad("data-canvas=\"" + k + "\" in " + rel(f) + " has no key in config.js"); }); });
keys.forEach(k => { if (!used[k]) note("Canvas key '" + k + "' is not used by any page"); if (!(C.canvasLabels || {})[k]) bad("Canvas key '" + k + "' has no canvasLabels entry"); });
const emptyKeys = [...keys].filter(k => !C.canvas[k]);
if (emptyKeys.length) note("Empty Canvas links (" + emptyKeys.length + "): " + emptyKeys.join(", "));

/* the links written into the pages by build-nav.js must be the ones in config.js */
{ const old = new Set(); html.forEach(f => { if (rel(f).startsWith("settings/")) return; const s = fs.readFileSync(f, "utf8"); (s.match(/<a\b[^>]*\bdata-(?:canvas="[^"]+"|kronox)[^>]*>/g) || []).forEach(m => { const k = (m.match(/data-canvas="([^"]+)"/) || [])[1], u = (k ? C.canvas[k] || C.canvas.courseUrl : C.kronox) || "#"; if ((m.match(/href="([^"]*)"/) || [])[1] !== u.replace(/&/g, "&amp;")) old.add(rel(f)); }); });
  if (old.size) note("links in the pages are older than config.js, run node scripts/build-nav.js (" + old.size + " pages)"); }

const steps = C.terms[C.activeTerm].steps;
const day = d => new Date(d.slice(0, 10) + "T12:00:00Z");
const wd = d => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][day(d).getUTCDay()];
Object.entries(steps).forEach(([k, s]) => { if (!s.when) return note("step '" + k + "' has no date"); const w = wd(s.when); if (w === "Sun" || w === "Sat" || C.holidays.includes(s.when.slice(0, 10))) note("step '" + k + "' " + s.when + " is a " + w + (C.holidays.includes(s.when.slice(0, 10)) ? " and a holiday" : "")); });
[["preReflection", "supervision"], ["supervision", "draftPost"], ["draftPost", "oral"], ["oral", "finalDue"], ["finalDue", "commentsDue"]].forEach(([a, b]) => { if (steps[a] && steps[b] && steps[a].when && steps[b].when && !(steps[a].when.slice(0, 10) <= steps[b].when.slice(0, 10))) bad("date order: " + a + " after " + b); });
if (steps.oral && steps.finalDue) { let n = 0; for (let d = day(steps.oral.when); d < day(steps.finalDue.when); d = new Date(d.getTime() + 864e5)) { const w = d.getUTCDay(), iso = d.toISOString().slice(0, 10); if (iso > steps.oral.when.slice(0, 10) && w !== 0 && w !== 6 && !C.holidays.includes(iso)) n++; } note("workdays between oral presentation and final deadline: " + n); }
const today = new Date().toISOString().slice(0, 10);
Object.entries(steps).forEach(([k, s]) => { if (s.when && s.when.slice(0, 10) < today) note("step '" + k + "' (" + s.when.slice(0, 10) + ") is already in the past"); });

const linked = new Set();
html.forEach(f => { const s = fs.readFileSync(f, "utf8"); (s.match(/href="([^"#?]+)"/g) || []).forEach(m => { const h = m.slice(6, -1); if (/^(https?:|mailto:)/.test(h)) return; linked.add(path.normalize(path.join(path.dirname(f), h))); }); });
html.forEach(f => { if (rel(f) !== "index.html" && !rel(f).startsWith("settings/") && !linked.has(path.normalize(f))) bad("orphan page (no page links to it): " + rel(f)); });

html.forEach(f => { const s = fs.readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " "); const w = s.split(/\s+/).filter(Boolean).length; if (w < 150 && !/\/(block-[abc]|tools)\//.test("/" + rel(f))) note("thin page (" + w + " words): " + rel(f)); });
html.forEach(f => { const s = fs.readFileSync(f, "utf8"); if (/data-pending/.test(s)) note("pending box in " + rel(f)); });
html.forEach(f => { if (rel(f).startsWith("settings/")) return; const s = fs.readFileSync(f, "utf8"); if (!/class="mainnav"/.test(s)) bad("no main menu (run node scripts/build-nav.js): " + rel(f)); if (/localStorage|sessionStorage|document\.cookie/.test(s)) bad("browser storage in " + rel(f)); });
files.filter(f => f.endsWith(".js") && !rel(f).startsWith("scripts/")).forEach(f => { const s = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""); if (/localStorage|sessionStorage|document\.cookie/.test(s)) bad("browser storage in " + rel(f)); });
html.forEach(f => { const s = fs.readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, " "); const m = s.match(/\b(S0[0-5]|F(0\d|1[0-2])|FV[0-5]|P(0\d|1[01])|PV1|V(0\d|1[01])|VV1|R0[0-7]|H00|Q0[0-3]|T0[1-9])\b/); if (m && !rel(f).startsWith("settings/")) note("internal page id '" + m[0] + "' visible in " + rel(f)); });
const nf = Object.keys(C.lectures || {}).filter(k => !C.lectures[k].recordingUrl);
if (nf.length) note("course films without an HB Play code in config.js: " + nf.join(", "));
Object.keys(C.lectures || {}).forEach(k => { if (!html.some(f => fs.readFileSync(f, "utf8").includes('data-film="' + k + '"'))) bad("no page shows " + k); });
["files/A363TG_Workbook.docx", "files/A1_poster_starter.pptx", "files/example-poster-final.pdf", "files/hook-strong.mp4", "data/search.js"].forEach(f => { if (!fs.existsSync(path.join(root, f))) bad("missing file: " + f); });
console.log("\n" + html.length + " pages checked: " + problems + " problem(s), " + notes + " note(s).");
process.exit(problems ? 1 : 0);
