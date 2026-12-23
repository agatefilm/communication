/* A363TG interactive tools.
   All tools are client-side only: everything lives in memory while the page is open.
   Nothing is saved, nothing is sent anywhere. Each tool offers "Copy as text" and/or "Download .txt". */
(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function copyText(text, btn) {
    var say = function (msg) { if (btn) { var old = btn.getAttribute("data-label") || btn.textContent; btn.setAttribute("data-label", old); btn.textContent = msg; setTimeout(function () { btn.textContent = old; }, 1800); } };
    var fallback = function () {
      var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove(); say(ok ? "Copied" : "Could not copy");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say("Copied"); }, fallback);
    else fallback();
  }
  function downloadText(filename, text) {
    var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function privacyNote() {
    var p = document.createElement("p");
    p.className = "toolnote";
    p.textContent = "Nothing you type here leaves your browser or is saved. When you reload the page, everything is gone.";
    return p;
  }
  function btnRow() {
    var d = document.createElement("div");
    d.className = "btnrow";
    return d;
  }
  function mkBtn(label, fn) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn secondary small"; b.textContent = label;
    b.addEventListener("click", fn);
    return b;
  }

  /* ---------- T03 Jargon swapper ---------- */
  function toolJargon(el) {
    el.appendChild(privacyNote());
    var l1 = document.createElement("label"); l1.textContent = "Paste your text here"; l1.setAttribute("for", "jg-text");
    var ta = document.createElement("textarea"); ta.id = "jg-text";
    var l2 = document.createElement("label"); l2.textContent = "Your technical terms, one per line"; l2.setAttribute("for", "jg-list");
    var tl = document.createElement("textarea"); tl.id = "jg-list";
    var row = btnRow();
    row.appendChild(mkBtn("Find the terms", run));
    var out = document.createElement("div"); out.className = "result"; out.setAttribute("aria-live", "polite");
    var plain = document.createElement("div");
    [l1, ta, l2, tl, row, out, plain].forEach(function (x) { el.appendChild(x); });
    function run() {
      plain.textContent = ""; out.textContent = "";
      var terms = tl.value.split(/\n+/).map(function (t) { return t.trim(); }).filter(Boolean);
      var text = ta.value;
      if (!text.trim()) { out.textContent = "Paste your text first."; return; }
      if (!terms.length) { out.textContent = "Add at least one technical term first."; return; }
      /* longest term first; word limits that also work with letters such as å, ä and ö */
      var alt = terms.slice().sort(function (a, b) { return b.length - a.length; }).map(escRe).join("|");
      var re = new RegExp("(^|[^\\p{L}\\p{N}])(" + alt + ")(?![\\p{L}\\p{N}])", "giu");
      var found = [], last = 0, m;
      while ((m = re.exec(text))) {
        var start = m.index + m[1].length;
        out.appendChild(document.createTextNode(text.slice(last, start)));
        var mk = document.createElement("mark"); mk.textContent = m[2]; out.appendChild(mk);
        last = start + m[2].length; re.lastIndex = last;
        if (found.indexOf(m[2].toLowerCase()) === -1) found.push(m[2].toLowerCase());
      }
      out.appendChild(document.createTextNode(text.slice(last)));
      var p = document.createElement("p");
      p.textContent = found.length ? "Write a plain version of each term below, or leave the term out." : "None of your terms are in the text.";
      out.appendChild(p);
      if (!found.length) return;
      var inputs = found.map(function (t, i) {
        var lab = document.createElement("label"); lab.textContent = t + " in plain words"; lab.setAttribute("for", "jg-p" + i);
        var inp = document.createElement("input"); inp.type = "text"; inp.id = "jg-p" + i;
        plain.appendChild(lab); plain.appendChild(inp); return inp;
      });
      var r2 = btnRow();
      var c = mkBtn("Copy my word list", function () { copyText(found.map(function (t, i) { return t + ": " + inputs[i].value.trim(); }).join("\n"), c); });
      r2.appendChild(c); plain.appendChild(r2);
    }
  }

  /* ---------- T07 Squint simulator ---------- */
  function toolSquint(el) {
    var lab = document.createElement("label");
    lab.textContent = "Choose an image of your poster draft (PNG or JPG)";
    lab.setAttribute("for", "sq-file");
    var fi = document.createElement("input");
    fi.type = "file"; fi.id = "sq-file"; fi.accept = "image/*";
    var note = document.createElement("p");
    note.className = "toolnote";
    note.textContent = "The image stays in your browser. Nothing is uploaded. If your poster is a PDF, export it as an image first or take a screenshot.";
    var row = btnRow();
    row.appendChild(mkBtn("Use the sample poster", sample));
    var box = document.createElement("div"); box.hidden = true;
    var l2 = document.createElement("label"); l2.textContent = "Blur"; l2.setAttribute("for", "sq-blur");
    var sl = document.createElement("input"); sl.type = "range"; sl.id = "sq-blur"; sl.min = "0"; sl.max = "20"; sl.value = "10";
    var frame = document.createElement("div"); frame.className = "sqframe";
    var im = document.createElement("img"); im.alt = "Your poster, blurred";
    frame.appendChild(im);
    var ask = document.createElement("p"); ask.textContent = "What do you see first, second and third? It should be the headline, the main visual and the blocks.";
    box.appendChild(l2); box.appendChild(sl); box.appendChild(frame); box.appendChild(ask);
    [lab, fi, note, row, box].forEach(function (x) { el.appendChild(x); });
    function blur() { im.style.filter = "blur(" + (im.clientWidth * sl.value / 1000).toFixed(1) + "px)"; }
    im.addEventListener("load", function () { box.hidden = false; blur(); });
    im.addEventListener("error", function () { box.hidden = true; note.textContent = "This file could not be read as an image. Try a PNG or JPG."; });
    sl.addEventListener("input", blur);
    var old = "";
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0]; if (!f) return;
      if (old) URL.revokeObjectURL(old);
      old = URL.createObjectURL(f); im.src = old;
    });
    function sample() {
      var me = document.querySelector('script[src*="js/tools.js"]').getAttribute("src");
      im.src = me.replace(/js\/tools\.js.*$/, "img/poster-anatomy.svg");
    }
  }

  /* ---------- T08 Script timer ---------- */
  function toolScriptTimer(el) {
    el.appendChild(privacyNote());
    var lab = document.createElement("label");
    lab.textContent = "Paste your script here";
    lab.setAttribute("for", "st-text");
    var ta = document.createElement("textarea"); ta.id = "st-text";
    var lab2 = document.createElement("label");
    lab2.textContent = "Speaking speed (words per minute, rule of thumb)";
    lab2.setAttribute("for", "st-wpm");
    var sel = document.createElement("select"); sel.id = "st-wpm";
    [130, 145, 160].forEach(function (w) {
      var o = document.createElement("option");
      o.value = w; o.textContent = w + " wpm";
      if (w === 145) o.selected = true;
      sel.appendChild(o);
    });
    var status = document.createElement("div");
    status.className = "wc-status";
    status.setAttribute("aria-live", "polite");
    el.appendChild(lab); el.appendChild(ta); el.appendChild(lab2); el.appendChild(sel); el.appendChild(status);
    function update() {
      var n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
      var wpm = parseInt(sel.value, 10);
      var minutes = n / wpm;
      var total = Math.round(minutes * 60);
      var m = Math.floor(total / 60);
      var s = total % 60;
      var msg = n + (n === 1 ? " word at " : " words at ") + wpm + " wpm is about " + m + " min " + s + " s. The assignment requires a video of 3-5 minutes.";
      status.classList.remove("ok", "out");
      if (n === 0) { msg = "Paste your script to estimate the length."; }
      else if (total < 180) { status.classList.add("out"); msg += " Shorter than 3 minutes."; }
      else if (total > 300) { status.classList.add("out"); msg += " Longer than 5 minutes."; }
      else { status.classList.add("ok"); msg += " Within the 3-5 minute range."; }
      status.textContent = msg;
    }
    ta.addEventListener("input", update);
    sel.addEventListener("change", update);
    update();
  }

  var BUILDERS = {
    "jargon-swapper": toolJargon,
    "squint-simulator": toolSquint,
    "script-timer": toolScriptTimer
  };

  function init() {
    var els = document.querySelectorAll("[data-tool]");
    for (var i = 0; i < els.length; i++) {
      var b = BUILDERS[els[i].getAttribute("data-tool")];
      if (b && !els[i].getAttribute("data-tool-done")) {
        els[i].setAttribute("data-tool-done", "1");
        b(els[i]);
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
