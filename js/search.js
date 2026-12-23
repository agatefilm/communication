/* Search in data/search.js (built by scripts/build-nav.js). Runs in the page: nothing is saved or sent. */
(function () {
  "use strict";
  var IDX = window.SEARCH_INDEX || [], q = document.getElementById("q"), out = document.getElementById("searchresults"), info = document.getElementById("searchinfo");
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function mark(p, text, terms) {
    var re = new RegExp("(" + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "ig");
    text.split(re).forEach(function (s) { if (!s) return; re.lastIndex = 0; if (re.test(s)) p.appendChild(el("mark", "", s)); else p.appendChild(document.createTextNode(s)); });
  }
  function run() {
    var terms = q.value.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 1; }); out.textContent = "";
    if (!terms.length) { info.textContent = "Write at least two letters."; return; }
    var hits = IDX.map(function (p) {
      var t = p.t.toLowerCase(), h = p.h.toLowerCase(), x = p.x.toLowerCase(), score = 0;
      for (var i = 0; i < terms.length; i++) { var w = terms[i], s = (t.indexOf(w) >= 0 ? 12 : 0) + (h.indexOf(w) >= 0 ? 5 : 0) + Math.min(x.split(w).length - 1, 6); if (!s) return null; score += s; }
      return { p: p, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
    info.textContent = hits.length ? hits.length + (hits.length === 1 ? " page" : " pages") + (hits.length > 12 ? ". The 12 best are shown." : ".") : "No page contains " + (terms.length > 1 ? "all these words" : "this word") + ". Try a shorter word.";
    hits.slice(0, 12).forEach(function (r) {
      var li = el("li"), a = el("a", "", r.p.t), i = r.p.x.toLowerCase().indexOf(terms[0]), s = el("p");
      a.href = "../" + r.p.u; li.appendChild(a); li.appendChild(el("span", "muted", r.p.m));
      var from = Math.max(0, r.p.x.lastIndexOf(" ", Math.max(0, i - 60))), to = r.p.x.indexOf(" ", from + 190); if (to < 0) to = r.p.x.length;
      mark(s, (from ? "... " : "") + r.p.x.slice(from, to).trim() + (to < r.p.x.length ? " ..." : ""), terms); li.appendChild(s); out.appendChild(li);
    });
  }
  document.getElementById("searchform").addEventListener("submit", function (e) { e.preventDefault(); run(); });
  q.addEventListener("input", function () { if (q.value.trim().length > 2) run(); });
  q.focus();
})();
