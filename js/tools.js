/* A363TG interactive tools (T01-T09).
   All tools are client-side only: everything lives in memory while the page is open.
   Nothing is saved, nothing is sent anywhere. Each tool offers "Copy as text" and/or "Download .txt". */
(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function copyText(text, btn) {
    var done = function () {
      if (btn) { var old = btn.textContent; btn.textContent = "Copied"; setTimeout(function () { btn.textContent = old; }, 1200); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
    else done();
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

  /* ---------- T01 Audience Canvas ---------- */
  var CANVAS_FIELDS = [
    ["audience", "Audience (who exactly?)"],
    ["context", "Context (where and how do they meet your material?)"],
    ["prior", "Prior knowledge (what do they already know?)"],
    ["gaps", "Knowledge gaps (what do they not know but need to know?)"],
    ["cares", "What they care about"],
    ["message", "Core message (one or two sentences)"],
    ["action", "Desired action or understanding afterwards"],
    ["format", "Format and why (poster or video)"],
    ["tone", "Tone (for example: curious, careful, urgent)"]
  ];
  function toolAudienceCanvas(el) {
    el.appendChild(privacyNote());
    var inputs = {};
    CANVAS_FIELDS.forEach(function (f) {
      var lab = document.createElement("label");
      lab.setAttribute("for", "ac-" + f[0]);
      lab.textContent = f[1];
      var inp = document.createElement("input");
      inp.type = "text"; inp.id = "ac-" + f[0];
      el.appendChild(lab); el.appendChild(inp);
      inputs[f[0]] = inp;
    });
    function text() {
      var out = "Audience Canvas\n\n";
      CANVAS_FIELDS.forEach(function (f) { out += f[1] + ": " + inputs[f[0]].value.trim() + "\n"; });
      return out;
    }
    var row = btnRow();
    var c = mkBtn("Copy as text", function () { copyText(text(), c); });
    var d = mkBtn("Download .txt", function () { downloadText("audience-canvas.txt", text()); });
    var p = mkBtn("Print", function () { window.print(); });
    row.appendChild(c); row.appendChild(d); row.appendChild(p);
    el.appendChild(row);
  }

  /* ---------- T02 Track chooser ---------- */
  var TRACK_Q = [
    ["Does your content depend on time, process or change over time?", "video", "poster"],
    ["Will your audience stop for about 10 seconds, or can they spend about 3 minutes?", "poster", "video"],
    ["Do you have a quiet place to record sound?", "video", "poster"],
    ["Do you need a printed poster for the EXIT exhibition?", "poster", "video"],
    ["Is your main goal a single striking overview and comparison, or a guided story?", "poster", "video"],
    ["Which tools do you already feel comfortable with? (Canva, PowerPoint, Slides vs Clipchamp, iMovie, CapCut)", "poster", "video"]
  ];
  function toolTrackChooser(el) {
    el.appendChild(privacyNote());
    var score = { poster: 0, video: 0 };
    var result = document.createElement("div");
    result.className = "result";
    result.setAttribute("aria-live", "polite");
    result.textContent = "Answer the six questions. Your suggestion appears here.";
    TRACK_Q.forEach(function (q, qi) {
      var group = document.createElement("div");
      var lab = document.createElement("label");
      lab.textContent = (qi + 1) + ". " + q[0];
      group.appendChild(lab);
      [q[1], q[2], "either"].forEach(function (opt) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "qopt";
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("data-track", opt);
        b.textContent = opt === "either" ? "Either works" : (opt === "poster" ? "Poster" : "Video");
        b.addEventListener("click", function () {
          group.querySelectorAll(".qopt").forEach(function (bb) { bb.setAttribute("aria-pressed", bb === b ? "true" : "false"); });
          score.poster = 0; score.video = 0;
          el.querySelectorAll(".qopt").forEach(function (bb) {
            if (bb.getAttribute("aria-pressed") === "true") {
              var t = bb.getAttribute("data-track");
              if (t === "poster") score.poster++;
              else if (t === "video") score.video++;
            }
          });
          update();
        });
        group.appendChild(b);
      });
      el.appendChild(group);
    });
    function update() {
      if (score.poster === 0 && score.video === 0) {
        result.textContent = "Answer the six questions. Your suggestion appears here.";
      } else if (score.poster > score.video) {
        result.textContent = "Suggestion: poster. This is only a suggestion. You choose one format, and both lead to the same deadline. Motivate your choice in question 2 of the Pre-Supervision Reflection.";
      } else if (score.video > score.poster) {
        result.textContent = "Suggestion: video. This is only a suggestion. You choose one format, and both lead to the same deadline. Motivate your choice in question 2 of the Pre-Supervision Reflection.";
      } else {
        result.textContent = "Suggestion: either format could work. This is only a suggestion. You choose one format, and both lead to the same deadline. Motivate your choice in question 2 of the Pre-Supervision Reflection.";
      }
    }
    el.appendChild(result);
  }

  /* ---------- T03 Jargon swapper ---------- */
  function toolJargon(el) {
    el.appendChild(privacyNote());
    var l1 = document.createElement("label"); l1.textContent = "Paste your text here"; l1.setAttribute("for", "jg-text");
    var ta = document.createElement("textarea"); ta.id = "jg-text";
    var l2 = document.createElement("label"); l2.textContent = "Your jargon words, one per line"; l2.setAttribute("for", "jg-list");
    var tl = document.createElement("textarea"); tl.id = "jg-list";
    var row = btnRow();
    var b = mkBtn("Highlight jargon", run);
    var out = document.createElement("div"); out.className = "result"; out.setAttribute("aria-live", "polite");
    row.appendChild(b);
    el.appendChild(l1); el.appendChild(ta); el.appendChild(l2); el.appendChild(tl); el.appendChild(row); el.appendChild(out);
    function run() {
      var terms = tl.value.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var text = ta.value;
      if (!terms.length) { out.textContent = "Add at least one jargon word first."; return; }
      var html = esc(text);
      var found = [];
      terms.forEach(function (t) {
        var re = new RegExp("\\b(" + escRe(t) + ")\\b", "gi");
        if (re.test(text) && found.indexOf(t.toLowerCase()) === -1) found.push(t.toLowerCase());
        html = html.replace(new RegExp("\\b(" + escRe(esc(t)) + ")\\b", "gi"), "<mark>$1</mark>");
      });
      out.innerHTML = html || esc(text);
      var p = document.createElement("p");
      p.textContent = found.length ? "Found " + found.length + " jargon term(s): " + found.join(", ") + ". Now write a plain version of each marked sentence." : "No jargon terms from your list were found in the text.";
      out.appendChild(p);
    }
  }

  /* ---------- T04 ABT sentence builder ---------- */
  function toolAbt(el) {
    el.appendChild(privacyNote());
    var fields = [["and", "And ..."], ["but", "But ..."], ["therefore", "Therefore ..."]];
    var inputs = {};
    fields.forEach(function (f) {
      var lab = document.createElement("label"); lab.textContent = f[1]; lab.setAttribute("for", "abt-" + f[0]);
      var inp = document.createElement("input"); inp.type = "text"; inp.id = "abt-" + f[0];
      el.appendChild(lab); el.appendChild(inp);
      inputs[f[0]] = inp;
      inp.addEventListener("input", update);
    });
    var out = document.createElement("div"); out.className = "result"; out.setAttribute("aria-live", "polite");
    var row = btnRow();
    var c = mkBtn("Copy sentence", function () { copyText(sentence(), c); });
    row.appendChild(c);
    el.appendChild(out); el.appendChild(row);
    function sentence() {
      var a = inputs.and.value.trim(), b = inputs.but.value.trim(), t = inputs.therefore.value.trim();
      var s = "";
      if (a) s += "And " + a.replace(/\.$/, "") + ". ";
      if (b) s += "But " + b.replace(/\.$/, "") + ". ";
      if (t) s += "Therefore " + t.replace(/\.$/, "") + ".";
      return s.trim();
    }
    function update() { out.textContent = sentence() || "Fill in the three parts to build your And-But-Therefore sentence."; }
    update();
  }

  /* ---------- T05 AI log ---------- */
  function toolAiLog(el) {
    el.appendChild(privacyNote());
    var table = document.createElement("table");
    table.className = "ai-log";
    var head = document.createElement("tr");
    ["Date", "Tool", "What I asked", "What I used", "What I changed"].forEach(function (h) {
      var th = document.createElement("th"); th.textContent = h; head.appendChild(th);
    });
    table.appendChild(head);
    var tbody = document.createElement("tbody");
    table.appendChild(tbody);
    function addRow() {
      var tr = document.createElement("tr");
      for (var i = 0; i < 5; i++) {
        var td = document.createElement("td");
        var inp = document.createElement("input"); inp.type = "text";
        td.appendChild(inp); tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    addRow(); addRow(); addRow();
    var row = btnRow();
    var add = mkBtn("Add row", addRow);
    var c = mkBtn("Copy as text", function () { copyText(text(), c); });
    var d = mkBtn("Download .txt", function () { downloadText("ai-log.txt", text()); });
    row.appendChild(add); row.appendChild(c); row.appendChild(d);
    el.appendChild(table); el.appendChild(row);
    function text() {
      var out = "AI log\nDate | Tool | What I asked | What I used | What I changed\n";
      Array.prototype.forEach.call(tbody.querySelectorAll("tr"), function (tr) {
        var vals = Array.prototype.map.call(tr.querySelectorAll("input"), function (i) { return i.value.trim(); });
        out += vals.join(" | ") + "\n";
      });
      return out;
    }
  }

  /* ---------- T06 Word counter ---------- */
  function toolWordCounter(el) {
    el.appendChild(privacyNote());
    var min = parseInt(el.getAttribute("data-min") || "0", 10);
    var max = parseInt(el.getAttribute("data-max") || "0", 10);
    var lab = document.createElement("label");
    lab.textContent = "Paste your text here";
    lab.setAttribute("for", "wc-text");
    var ta = document.createElement("textarea"); ta.id = "wc-text";
    var status = document.createElement("div");
    status.className = "wc-status";
    status.setAttribute("aria-live", "polite");
    el.appendChild(lab); el.appendChild(ta); el.appendChild(status);
    function update() {
      var words = ta.value.trim().split(/\s+/).filter(Boolean);
      var n = ta.value.trim() ? words.length : 0;
      var range = min && max ? " Target: " + min + "-" + max + " words." : "";
      var msg = n + " word" + (n === 1 ? "" : "s") + "." + range;
      status.classList.remove("ok", "out");
      if (min && max) {
        if (n >= min && n <= max) { status.classList.add("ok"); msg += " Within the range."; }
        else if (n < min) { status.classList.add("out"); msg += " Below the range by " + (min - n) + " words."; }
        else { status.classList.add("out"); msg += " Above the range by " + (n - max) + " words."; }
      }
      status.textContent = msg;
    }
    ta.addEventListener("input", update);
    update();
  }

  /* ---------- T07 Squint simulator ---------- */
  function toolSquint(el) {
    el.appendChild(privacyNote());
    var lab = document.createElement("label");
    lab.textContent = "Choose an image of your poster draft (the image never leaves your browser)";
    lab.setAttribute("for", "sq-file");
    var fi = document.createElement("input");
    fi.type = "file"; fi.id = "sq-file"; fi.accept = "image/*";
    var cv = document.createElement("canvas");
    cv.style.maxWidth = "100%";
    cv.style.border = "1px solid var(--kant)";
    cv.style.borderRadius = "12px";
    cv.style.marginTop = "12px";
    var note = document.createElement("p");
    note.className = "toolnote";
    note.textContent = "The image is drawn locally on a canvas with a blur. Nothing is uploaded anywhere.";
    el.appendChild(lab); el.appendChild(fi); el.appendChild(note); el.appendChild(cv);
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0];
      if (!f) return;
      var url = URL.createObjectURL(f);
      var img = new Image();
      img.onload = function () {
        var w = Math.min(img.width, 700);
        var h = Math.round(img.height * (w / img.width));
        cv.width = w; cv.height = h;
        var ctx = cv.getContext("2d");
        ctx.filter = "blur(7px)";
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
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
      var m = Math.floor(minutes);
      var s = Math.round((minutes - m) * 60);
      var msg = n + " words at " + wpm + " wpm is about " + m + " min " + s + " s. The assignment requires a video of 3-5 minutes.";
      status.classList.remove("ok", "out");
      if (n === 0) { msg = "Paste your script to estimate the length."; }
      else if (minutes < 3) { status.classList.add("out"); msg += " Shorter than 3 minutes."; }
      else if (minutes > 5) { status.classList.add("out"); msg += " Longer than 5 minutes."; }
      else { status.classList.add("ok"); msg += " Within the 3-5 minute range."; }
      status.textContent = msg;
    }
    ta.addEventListener("input", update);
    sel.addEventListener("change", update);
    update();
  }

  /* ---------- T09 Who do I review? ---------- */
  function toolReviewer(el) {
    el.appendChild(privacyNote());
    var maxReviews = (window.COURSE && window.COURSE.maxReviews) || 5;
    var l1 = document.createElement("label");
    l1.textContent = "Your position in the forum post order (1 = first poster)";
    l1.setAttribute("for", "rv-me");
    var me = document.createElement("input");
    me.type = "number"; me.id = "rv-me"; me.min = "1"; me.value = "1";
    var l2 = document.createElement("label");
    l2.textContent = "Number of students in the class (N)";
    l2.setAttribute("for", "rv-n");
    var n = document.createElement("input");
    n.type = "number"; n.id = "rv-n"; n.min = "2"; n.value = "8";
    var row = btnRow();
    var b = mkBtn("Calculate my reviews", run);
    var out = document.createElement("div");
    out.className = "result";
    out.setAttribute("aria-live", "polite");
    row.appendChild(b);
    el.appendChild(l1); el.appendChild(me); el.appendChild(l2); el.appendChild(n); el.appendChild(row); el.appendChild(out);
    function run() {
      var my = parseInt(me.value, 10);
      var N = parseInt(n.value, 10);
      if (!my || !N || N < 2 || my < 1 || my > N) {
        out.textContent = "Enter your position (1 to N) and the class size N (at least 2).";
        return;
      }
      var k = Math.min(maxReviews, N - 1);
      var list = [];
      for (var i = 1; i <= k; i++) list.push(((my - 1 + i) % N) + 1);
      out.textContent = "With N = " + N + ", each student reviews " + k + " classmates. You (number " + my + ") review student number " + list.join(", ") + " (the k students right after you in the post order, circular). The order is frozen at the forum post deadline; late posts are placed last.";
    }
  }

  var BUILDERS = {
    "audience-canvas": toolAudienceCanvas,
    "track-chooser": toolTrackChooser,
    "jargon-swapper": toolJargon,
    "abt-builder": toolAbt,
    "ai-log": toolAiLog,
    "word-counter": toolWordCounter,
    "squint-simulator": toolSquint,
    "script-timer": toolScriptTimer,
    "who-do-i-review": toolReviewer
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
