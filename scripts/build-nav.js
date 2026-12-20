#!/usr/bin/env node
/* Builds all navigation from data/modules.json, so the structure lives in one place.
   The course is three steps: 1 Start, 2 Choose your track, 3 Evaluation (plus Help, outside the steps).
   On every page this script rewrites:
     - the header: main menu (Home, the three steps, Dates, Help) and a sub-bar with the pages of the current module
     - the eyebrow above the h1 (step and module), the breadcrumb, and the Previous/Next buttons
     - page lists between <!--nav:pages--> and <!--/nav:pages--> (module overview pages)
     - module cards between <!--nav:modules--> and <!--/nav:modules--> (step pages)
     - the step overview between <!--nav:home--> and <!--/nav:home--> (home page)
     - small redirect pages for old addresses (data/modules.json "redirects")
   It stores nothing and adds no scripts. Run after any change to data/modules.json:  node scripts/build-nav.js */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(root, "data/modules.json"), "utf8"));
const STEPS = D.steps, MODS = D.modules, HELP = D.help, REDIR = D.redirects || {};
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const read = p => fs.readFileSync(path.join(root, p), "utf8");
const exists = p => fs.existsSync(path.join(root, p));
function h1(p) { const m = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(read(p)); return m ? m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim() : p; }
function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => ["scripts", ".git", "settings", "node_modules"].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : e.name === "index.html" ? [path.join(d, e.name)] : []); }
const rel = f => path.relative(root, f).replace(/\\/g, "/");
const stepOf = n => STEPS.find(s => s.num === n);

/* ---------- where is each page? ---------- */
const ALL = [...MODS, HELP];
const info = {};          /* path -> { mod, i } (i = 0 for the module overview) */
ALL.forEach(m => { info[m.hub] = { mod: m, i: 0 }; m.pages.forEach((p, k) => { if (!info[p.path]) info[p.path] = { mod: m, i: k + 1 }; }); });
const stepPage = {}; STEPS.forEach(s => { if (!info[s.page]) stepPage[s.page] = s; });
const label = {};
label["index.html"] = "Home";
STEPS.forEach(s => { label[s.page] = `Step ${s.num}: ${s.title}`; });
ALL.forEach(m => { if (!label[m.hub]) label[m.hub] = m.title; m.pages.forEach(p => { label[p.path] = p.label; }); });
function locate(p) {
  if (info[p]) return info[p];
  let d = path.posix.dirname(p);
  while (d && d !== ".") { d = path.posix.dirname(d); const c = (d === "." ? "" : d + "/") + "index.html"; if (info[c]) return { mod: info[c].mod, i: info[c].i, parent: c }; }
  return null;
}
const isStep3Hub = m => STEPS.some(s => s.page === m.hub);

/* ---------- previous / next ---------- */
const prev = {}, next = {};
function chain(list) { for (let i = 0; i < list.length - 1; i++) { next[list[i]] = [list[i + 1]]; prev[list[i + 1]] = list[i]; } }
const seq = (m) => [m.hub, ...m.pages.map(p => p.path)];
const linear = [];
STEPS.forEach(s => {
  if (stepPage[s.page]) linear.push(s.page);
  MODS.filter(m => m.step === s.num && !m.track).forEach(m => linear.push(...seq(m)));
});
/* step 1 and step 2 (up to the fork) */
const forkFrom = MODS.find(m => m.next);
const upToFork = linear.slice(0, linear.indexOf(forkFrom.pages[forkFrom.pages.length - 1].path) + 1);
chain(upToFork);
prev[upToFork[0]] = "index.html";
next[upToFork[upToFork.length - 1]] = forkFrom.next;
const evalMod = MODS.find(m => m.step === 3);
MODS.filter(m => m.track).forEach(m => { const s = seq(m); chain(s); prev[s[0]] = upToFork[upToFork.length - 1]; next[s[s.length - 1]] = [evalMod.hub]; });
const es = seq(evalMod); chain(es); prev[es[0]] = STEPS.find(s => s.num === 2).page; next[es[es.length - 1]] = ["index.html"];
const hs = seq(HELP); chain(hs); prev[hs[0]] = "index.html"; next[hs[hs.length - 1]] = ["index.html"];

/* ---------- builders ---------- */
function header(p, up) {
  const L = x => up + x;
  const loc = locate(p), sp = stepPage[p];
  const curStep = sp ? sp.num : loc && loc.mod.step ? loc.mod.step : 0;
  const inHelp = loc && loc.mod === HELP;
  const items = STEPS.map(s => {
    const target = s.page, cur = curStep === s.num;
    return `<a class="step${cur ? " cur" : ""}" href="${L(target)}"${p === target ? ' aria-current="page"' : ""}><span class="stepno" aria-hidden="true">${s.num}</span><span class="steptxt">${esc(s.title)}</span></a>`;
  }).join("");
  const aux = `<a class="aux${p === "dates/index.html" ? " cur" : ""}" href="${L("dates/index.html")}"${p === "dates/index.html" ? ' aria-current="page"' : ""}>Dates</a><a class="aux${inHelp ? " cur" : ""}" href="${L(HELP.hub)}"${p === HELP.hub ? ' aria-current="page"' : ""}>Help</a>`;
  const home = `<a class="aux home${p === "index.html" ? " cur" : ""}" href="${L("index.html")}"${p === "index.html" ? ' aria-current="page"' : ""}>Home</a>`;
  let top = `<div class="wrap topbar">\n  <a class="brand" href="${L("index.html")}">A363TG · Popular Science Communication</a>\n  <nav class="mainnav" aria-label="Course steps">${home}${items}${aux}</nav>\n</div>`;
  let sub = "";
  if (sp) {
    const ms = MODS.filter(m => m.step === sp.num);
    const pills = ms.map(m => `<a class="modpill" href="${L(m.hub)}">${esc(m.title)}</a>`).join("");
    sub = `<div class="subbar"><div class="wrap">\n  <span class="modname">Step ${sp.num}: ${esc(sp.title)}</span>\n  <nav class="pagenav modpills" aria-label="Modules in step ${sp.num}">${pills}</nav>\n</div></div>`;
  } else if (loc) {
    const m = loc.mod, list = seq(m), k = list.length - 1, i = loc.i;
    const pills = list.map((q, j) => {
      const cur = j === i && !loc.parent, par = loc.parent && q === loc.parent;
      const t = esc(j === 0 ? `Overview: ${m.title}` : label[q]);
      return `<a${cur ? ' class="cur" aria-current="page"' : par ? ' class="cur"' : ""} href="${L(q)}" title="${t}">${j === 0 ? "Overview" : j}</a>`;
    }).join("");
    const pct = Math.round(i / k * 100);
    const txt = loc.parent ? `${esc(h1(p))}` : i === 0 ? `Overview · ${k} pages` : `Page ${i} of ${k}`;
    const bar = i > 0 && !loc.parent ? ` <span class="chipbar" role="progressbar" aria-valuenow="${i}" aria-valuemin="0" aria-valuemax="${k}" aria-label="Position in ${esc(m.title)}"><span style="width:${pct}%"></span></span>` : "";
    sub = `<div class="subbar"><div class="wrap">\n  <a class="modname" href="${L(m.hub)}">${esc(m.title)}</a>\n  <nav class="pagenav" aria-label="Pages in ${esc(m.title)}">${pills}</nav>\n  <span class="profilechip"><span class="chipmain">${txt}${bar}</span></span>\n</div></div>`;
  }
  return `<header class="site-top">${top}${sub ? "\n" + sub : ""}\n</header>`;
}
function crumbs(p, up) {
  const L = x => up + x;
  const loc = locate(p), sp = stepPage[p];
  const c = [`<a href="${L("index.html")}">Home</a>`];
  if (sp) c.push(`Step ${sp.num}: ${esc(sp.title)}`);
  else if (loc) {
    const m = loc.mod;
    if (m === HELP) { if (p === m.hub) c.push("Help"); else c.push(`<a href="${L(m.hub)}">Help</a>`); }
    else {
      const s = stepOf(m.step);
      if (isStep3Hub(m)) { c.push(p === m.hub ? `Step ${s.num}: ${esc(s.title)}` : `<a href="${L(m.hub)}">Step ${s.num}: ${esc(s.title)}</a>`); }
      else {
        c.push(`<a href="${L(s.page)}">Step ${s.num}: ${esc(s.title)}</a>`);
        c.push(p === m.hub ? esc(m.title) : `<a href="${L(m.hub)}">${esc(m.title)}</a>`);
      }
    }
    if (loc.parent) c.push(`<a href="${L(loc.parent)}">${esc(label[loc.parent])}</a>`);
    if (p !== m.hub) c.push(esc(loc.parent ? h1(p) : label[p]));
  }
  return `<nav class="crumbs" aria-label="Breadcrumb">${c.join(" &rsaquo; ")}</nav>`;
}
function eyebrow(p) {
  const loc = locate(p), sp = stepPage[p];
  if (sp) return `Step ${sp.num} of ${STEPS.length}`;
  if (!loc) return null;
  const m = loc.mod;
  if (m === HELP) return loc.parent ? "Help · Tools" : "Help";
  const s = stepOf(m.step);
  return m.title === s.title ? `Step ${s.num} · ${s.title}` : `Step ${s.num} · ${s.title} · ${m.title}`;
}
function pager(p, up) {
  const L = x => up + x;
  const loc = locate(p);
  let pv = prev[p], nx = next[p];
  if (loc && loc.parent) { pv = loc.parent; nx = null; }
  if (!pv && !nx) return null;
  const lab = q => esc(label[q] || h1(q));
  let h = pv ? `<a class="secondary" href="${L(pv)}">&larr; ${lab(pv)}</a>` : "<span></span>";
  if (nx && nx.length > 1) h += `<span class="fork"><span class="forklabel">Continue with your track:</span>${nx.map(q => `<a href="${L(q)}">${lab(q)} &rarr;</a>`).join("")}</span>`;
  else if (nx) h += `<a href="${L(nx[0])}">${nx[0] === "index.html" ? "Back to Home" : lab(nx[0])} &rarr;</a>`;
  return `<nav class="pager" aria-label="Previous and next page">${h}</nav>`;
}
function pageList(m, up) {
  const L = x => up + x;
  return `<ul class="modlist">\n` + m.pages.map((q, k) => `        <li class="modrow"><a class="mname" href="${L(q.path)}">${k + 1}. ${esc(q.label)}</a><span class="muted">${esc(q.desc)}</span></li>`).join("\n") + `\n      </ul>`;
}
function moduleCards(stepNum, up) {
  const L = x => up + x;
  const ms = MODS.filter(m => m.step === stepNum);
  return ms.map(m => `<section class="blocksec${m.track ? " track" : ""}" aria-labelledby="m-${m.key}">
        <header><h3 id="m-${m.key}"><a href="${L(m.hub)}">${esc(m.title)}</a></h3><div class="sub">${m.pages.length} pages · ${esc(m.time)}${m.track ? " · choose ONE track" : ""}</div></header>
        <div class="body"><p>${esc(m.summary)} <a href="${L(m.hub)}"><strong>Open the overview</strong></a></p>
      ${pageList(m, up)}</div>
      </section>`).join("\n      ");
}
function homeSteps() {
  const sec = STEPS.map(s => {
    const ms = MODS.filter(m => m.step === s.num);
    /* a step with a single module lists its key pages ("key": true in modules.json) instead */
    const rows = ms.length === 1
      ? [`<li class="modrow"><a class="mname" href="${ms[0].hub}">Overview</a><span class="muted">${esc(ms[0].time)}</span></li>`, ...ms[0].pages.filter(q => q.key).map(q => `<li class="modrow"><a class="mname" href="${q.path}">${esc(q.label)}</a><span class="muted">${esc(q.desc)}</span></li>`)].join("\n            ")
      : ms.map(m => `<li class="modrow"><a class="mname" href="${m.hub}">${esc(m.title)}</a><span class="muted">${m.pages.length} pages · ${esc(m.time)}${m.track ? " · choose one" : ""}</span></li>`).join("\n            ");
    return `<section class="stepcard s${s.num}" id="step-${s.num}" aria-labelledby="hs-${s.num}">
        <header><span class="bignum" aria-hidden="true">${s.num}</span><div><h3 id="hs-${s.num}"><a href="${s.page}">Step ${s.num}: ${esc(s.title)}</a></h3><div class="sub">${esc(s.sub)}</div></div></header>
        <div class="body">
          <ul class="modlist">
            ${rows}
          </ul>
        </div>
      </section>`;
  }).join("\n      ");
  return `<div class="steps">\n      ${sec}\n      </div>\n      <p class="helpline"><strong>Help, any time:</strong> <a href="${HELP.hub}">FAQ and I am stuck, resources, tools and glossary</a>.</p>`;
}
function stub(from, to) {
  const up = "../".repeat(from.split("/").length - 1);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page moved | A363TG</title>
<meta http-equiv="refresh" content="0; url=${up}${to}">
<link rel="canonical" href="${up}${to}">
<link rel="stylesheet" href="${up}css/style.css">
</head>
<body>
<main id="main" class="moved"><p>This page has moved. <a href="${up}${to}">Go to the new page: ${esc(label[to] || to)}</a>.</p></main>
</body>
</html>
`;
}
const block = (s, name, html) => s.replace(new RegExp(`<!--nav:${name}-->[\\s\\S]*?<!--/nav:${name}-->`), `<!--nav:${name}-->${html}<!--/nav:${name}-->`);

/* ---------- run ---------- */
let changed = 0, stubs = 0;
Object.entries(REDIR).forEach(([from, to]) => { const s = stub(from, to); if (!exists(from) || read(from) !== s) { fs.mkdirSync(path.dirname(path.join(root, from)), { recursive: true }); fs.writeFileSync(path.join(root, from), s); stubs++; } });
const missing = Object.keys(info).filter(p => !exists(p)); if (missing.length) console.log("MISSING pages listed in modules.json: " + missing.join(", "));
walk(root).forEach(f => {
  const p = rel(f); if (REDIR[p]) return;
  const up = "../".repeat(p.split("/").length - 1);
  let s = read(p); const o = s;
  if (!locate(p) && !stepPage[p] && p !== "index.html") console.log("NOTE not in the structure: " + p);
  s = s.replace(/<header class="site-top">[\s\S]*?<\/header>/, header(p, up));
  if (p !== "index.html") {
    const e = eyebrow(p); if (e) s = s.replace(/<div class="eyebrow">[\s\S]*?<\/div>/, `<div class="eyebrow">${esc(e)}</div>`);
    s = s.replace(/<nav class="crumbs"[\s\S]*?<\/nav>/, crumbs(p, up));
    const pg = pager(p, up);
    if (pg) { if (/<(div|nav) class="pager"/.test(s)) s = s.replace(/<(div|nav) class="pager"[\s\S]*?<\/\1>/, pg); else s = s.replace("</main>", "</main>\n" + pg); }
  }
  const loc = locate(p);
  if (loc && loc.i === 0 && !loc.parent) s = block(s, "pages", pageList(loc.mod, up));
  if (stepPage[p]) s = block(s, "modules", moduleCards(stepPage[p].num, up));
  if (p === "index.html") s = block(s, "home", homeSteps());
  if (s !== o) { fs.writeFileSync(f, s); changed++; }
});
console.log(`navigation rebuilt on ${changed} pages; ${stubs} redirect page(s) written`);
