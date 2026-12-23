/* A363TG interactive exercises. Content: data/exercises.js. Everything runs in the page: nothing is saved or sent.
   Use: <div data-exercise="topic-message"></div>, and load data/exercises.js before this file. */
(function () {
  "use strict";
  var DATA = window.EXERCISES || {};
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function up() { var s = document.querySelector('script[src*="js/exercises.js"]'); return s ? s.getAttribute("src").split("js/exercises.js")[0] : ""; }
  function live(cls) { var d = el("div", cls); d.setAttribute("role", "status"); d.setAttribute("aria-live", "polite"); return d; }
  function head(box, X) { var h = el("h3", "", X.title); h.appendChild(el("span", "mins", X.time)); box.appendChild(h); }

  /* one task with answer buttons and feedback; calls done(firstTryCorrect) the first time */
  function choice(item, options, title, done) {
    var card = el("div", "excard"), q = el("p", "exq", title), row = el("div", "qrow"), fb = live("exfb"), tried = false;
    q.id = "exq-" + (choice.n = (choice.n || 0) + 1);
    row.setAttribute("role", "group"); row.setAttribute("aria-labelledby", q.id);
    options.forEach(function (o) {
      var b = el("button", "qopt", o[1]); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        row.querySelectorAll(".qopt").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        var ok = item.answer.indexOf(o[0]) >= 0;
        fb.className = "exfb " + (ok ? "ok" : "no");
        fb.textContent = ""; fb.appendChild(el("strong", "", ok ? "Yes. " : "Not quite. ")); fb.appendChild(document.createTextNode(item.why));
        if (!tried) { tried = true; done(ok); }
      });
      row.appendChild(b);
    });
    card.appendChild(q); card.appendChild(row); card.appendChild(fb);
    return card;
  }

  function sort(box, X) {
    head(box, X); box.appendChild(el("p", "", X.intro));
    var test = el("p", "extest", X.test), first = el("div"), rest = el("div"), mid = live("exmid"), end = live("exmid"), n = 0, right = 0, dn = X.diagnostic || 0;
    function done(ok) {
      n++; if (ok) right++;
      if (n === dn) {
        mid.textContent = right === dn ? X.skip : "Good that you tried. " + X.test;
        rest.hidden = false;
      }
      if (n === X.items.length) end.textContent = right + " of " + n + " on the first try. " + X.end;
    }
    X.items.forEach(function (it, i) { (i < dn ? first : rest).appendChild(choice(it, X.options, "\u201C" + it.text + "\u201D", done)); });
    rest.hidden = dn > 0;
    [first, mid, rest, end].forEach(function (d) { box.appendChild(d); });
    rest.insertBefore(test, rest.firstChild);
  }

  function zones(box, X) {
    head(box, X); box.appendChild(el("p", "", X.intro));
    var wrap = el("div", "exzones"), fig = el("div", "exfig"), img = el("img"), list = el("div", "exlist"), end = live("exmid"), n = 0, right = 0;
    img.src = up() + X.image; img.alt = X.alt; img.width = 1100; img.height = 1557; fig.appendChild(img);
    X.items.forEach(function (it, i) {
      var z = el("button", "exzone"); z.type = "button"; z.style.left = it.box[0] + "%"; z.style.top = it.box[1] + "%"; z.style.width = it.box[2] + "%"; z.style.height = it.box[3] + "%";
      z.setAttribute("aria-label", "Part " + (i + 1) + ": " + it.name + ". Go to the question"); z.appendChild(el("span", "", i + 1));
      var card = choice(it, X.options, (i + 1) + ". " + it.name, function (ok) {
        n++; if (ok) right++; z.classList.add("done");
        if (n === X.items.length) end.textContent = right + " of " + n + " on the first try. " + X.end;
      });
      function on() { fig.querySelectorAll(".exzone").forEach(function (o) { o.classList.toggle("on", o === z); }); }
      card.addEventListener("focusin", on); card.addEventListener("mouseenter", on);
      z.addEventListener("click", function () { on(); card.querySelector("button").focus(); });
      fig.appendChild(z); list.appendChild(card);
    });
    wrap.appendChild(fig); wrap.appendChild(list); box.appendChild(wrap); box.appendChild(end);
  }

  function cut(box, X) {
    head(box, X); box.appendChild(el("p", "", X.intro));
    var ul = el("ul", "excut"), out = live("exfb"), meter = live("exmeter"), boxes = [];
    function words(t) { return t.split(/\s+/).filter(Boolean).length; }
    function secs() { var w = 0; X.items.forEach(function (it, i) { if (boxes[i].checked) w += words(it.text); }); return Math.round(w / X.wpm * 60); }
    function upd() { var s = secs(); meter.textContent = s + " seconds. Goal: " + X.limit + " or less."; meter.className = "exmeter " + (s <= X.limit ? "ok" : "no"); out.className = "exfb"; out.textContent = ""; }
    X.items.forEach(function (it, i) {
      var li = el("li"), c = el("input"), l = el("label", "", it.text); c.type = "checkbox"; c.checked = true; c.id = "cut-" + i; l.setAttribute("for", c.id);
      c.addEventListener("change", upd); boxes.push(c); li.appendChild(c); li.appendChild(l); ul.appendChild(li);
    });
    var b = el("button", "btn small", "Check my cut"); b.type = "button";
    b.addEventListener("click", function () {
      var kept = X.items.filter(function (it, i) { return boxes[i].checked; }), s = secs(), miss = Object.keys(X.need).filter(function (k) { return !kept.some(function (it) { return it.role === k; }); }), cost = kept.filter(function (it) { return it.role === "cost"; });
      out.textContent = "";
      var good = s <= X.limit && !miss.length;
      out.className = "exfb " + (good ? "ok" : "no");
      function add(t) { out.appendChild(el("p", "", t)); }
      if (good) add("This opening works. It gives a reason to care, a problem and a question, in " + s + " seconds." + (cost.length ? "" : s < X.limit - 5 ? " You have " + (X.limit - s) + " seconds left. Use them for a pause or a picture, not for more words." : ""));
      if (s > X.limit) add("Still " + (s - X.limit) + " seconds too long.");
      if (miss.length) add("Something is missing: " + miss.map(function (k) { return X.need[k]; }).join(", and ") + ".");
      cost.forEach(function (it) { add("\u201C" + it.text + "\u201D " + it.why); });
    });
    [ul, meter, b, out].forEach(function (d) { box.appendChild(d); }); upd();
  }

  var TYPES = { sort: sort, zones: zones, cut: cut };
  document.querySelectorAll("[data-exercise]").forEach(function (box) {
    var X = DATA[box.getAttribute("data-exercise")]; if (!X || !TYPES[X.type]) return;
    box.textContent = ""; box.classList.add("tool", "ex"); TYPES[X.type](box, X);
    box.appendChild(el("p", "toolnote", "Practice only. Nothing is saved or sent, and your teacher cannot see your answers."));
  });
})();
