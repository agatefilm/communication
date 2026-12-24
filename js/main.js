/* A363TG course website: client-side helpers.
   No analytics, no tracking, no network calls on load, and nothing is stored in the browser:
   no cookies, no localStorage, no sessionStorage. Navigation (menu, page buttons, Previous/Next)
   is static HTML built by scripts/build-nav.js.
   Reads window.COURSE from config.js and fills course text, Canvas links, dates, the "next date" box
   and video facades. YouTube and HB Play videos are loaded only after an explicit click (click-to-load). */
(function () {
  "use strict";
  var C = window.COURSE || {};
  var TZ = C.timezone || "Europe/Stockholm";
  var TERM = C.terms && C.terms[C.activeTerm];

  function steps() { return (TERM && TERM.steps) || {}; }
  function step(id) { return steps()[id]; }

  function tzOffset(ts) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    var o = {}, parts = f.formatToParts(new Date(ts));
    for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
    return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second) - ts;
  }

  function parseWhen(when) {
    if (!when) return null;
    if (when.length === 10) { var d0 = new Date(when + "T12:00:00Z"); return isNaN(d0.getTime()) ? null : d0; }
    /* times without a zone are wall-clock times in the course time zone (not the visitor's zone) */
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(when);
    if (!m) { var d1 = new Date(when); return isNaN(d1.getTime()) ? null : d1; }
    var wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    var off = tzOffset(wall);
    var res = new Date(wall - off);
    var off2 = tzOffset(res.getTime());
    if (off2 !== off) res = new Date(wall - off2);
    return res;
  }
  function fmtLong(when) {
    var d = parseWhen(when);
    if (!d) return "";
    var hasTime = !!when && when.indexOf("T") !== -1;
    var opt = { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" };
    if (hasTime) { opt.hour = "2-digit"; opt.minute = "2-digit"; opt.hour12 = false; }
    return new Intl.DateTimeFormat("en-GB", opt).format(d);
  }
  function weekdayOf(when) {
    var d = parseWhen(when);
    if (!d) return "";
    return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long" }).format(d);
  }
  function dateOnly(when) { return (when || "").slice(0, 10); }
  function weekendOrHoliday(when) {
    var wd = weekdayOf(when);
    if (wd === "Saturday" || wd === "Sunday") return wd;
    if ((C.holidays || []).indexOf(dateOnly(when)) !== -1) return "holiday";
    return "";
  }

  function fillKursText() {
    var els = document.querySelectorAll("[data-kurs]");
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute("data-kurs");
      var v;
      if (C.kurs && C.kurs[k] !== undefined) v = C.kurs[k];
      else if (C[k] !== undefined) v = C[k];
      if (v === undefined || v === null || v === "") continue;
      els[i].textContent = String(v);
    }
  }

  function validUrl(u) { return typeof u === "string" && /^https:\/\//i.test(u); }

  function fillCanvasLinks() {
    var els = document.querySelectorAll("[data-canvas]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var key = el.getAttribute("data-canvas");
      var url = C.canvas && C.canvas[key];
      var fallback = C.canvas && C.canvas.courseUrl;
      if (validUrl(url)) {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
        if (el.getAttribute("data-canvas-label")) el.textContent = el.getAttribute("data-canvas-label");
      } else {
        el.setAttribute("href", validUrl(fallback) ? fallback : "#");
        if (!validUrl(fallback)) {
          el.classList.add("pending");
          el.title = "The exact link is published in the Canvas course.";
        }
      }
    }
    var ks = document.querySelectorAll("[data-kronox]");
    for (var j = 0; j < ks.length; j++) {
      if (validUrl(C.kronox)) {
        ks[j].setAttribute("href", C.kronox);
        ks[j].setAttribute("target", "_blank");
        ks[j].setAttribute("rel", "noopener noreferrer");
      }
    }
  }

  /* Time and place from config.js (supervision, oralPresentation). They are added above the sentence about KronoX */
  function fillInfo() {
    var els = document.querySelectorAll("[data-info]");
    for (var i = 0; i < els.length; i++) {
      var o = C[els[i].getAttribute("data-info")] || {}, t = [];
      if (o.time) t.push("Time: " + o.time); if (o.place) t.push("Place: " + o.place); if (o.mode) t.push("Form: " + o.mode); if (o.minutes) t.push("Minutes per student: " + o.minutes);
      if (t.length) { var q = document.createElement("p"); q.textContent = t.join(". ") + "."; els[i].insertBefore(q, els[i].querySelector("p")); }
    }
    var pr = document.querySelectorAll("[data-preliminary]");
    for (var j = 0; j < pr.length; j++) pr[j].hidden = !(TERM && TERM.preliminary);
  }

  function fillDates() {
    var els = document.querySelectorAll("[data-date]");
    for (var i = 0; i < els.length; i++) {
      var st = step(els[i].getAttribute("data-date"));
      if (!st || !st.when) { els[i].textContent = els[i].getAttribute("data-empty") || "To be announced"; continue; }
      els[i].textContent = fmtLong(st.when);
    }
    var ws = document.querySelectorAll("[data-datewarn]");
    for (var j = 0; j < ws.length; j++) {
      var st2 = step(ws[j].getAttribute("data-datewarn"));
      if (!st2 || !st2.when) continue;
      var w = weekendOrHoliday(st2.when);
      if (w === "Saturday" || w === "Sunday") {
        ws[j].textContent = "This date is a " + w + ". We recommend submitting earlier, on a weekday if you can.";
        ws[j].classList.add("datewarn");
      } else if (w === "holiday") {
        ws[j].textContent = "This date is a public holiday in Sweden. We recommend submitting earlier.";
        ws[j].classList.add("datewarn");
      }
    }
    var rs = document.querySelectorAll("[data-recommended]");
    for (var k = 0; k < rs.length; k++) {
      var key3 = rs[k].getAttribute("data-date") || rs[k].getAttribute("data-recommended");
      var st3 = step(key3);
      if (st3 && st3.recommendedBefore) {
        rs[k].textContent = "Recommended: submit before " + fmtLong(st3.recommendedBefore) + ".";
      }
    }
  }

  /* calendar file with all dates of the active term; built in the browser, nothing is sent */
  function utcStamp(when) {
    var guess = new Date(when + ":00Z"), f = new Intl.DateTimeFormat("en-GB", { timeZone: C.timezone || "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), o = {};
    f.formatToParts(guess).forEach(function (p) { o[p.type] = p.value; });
    var off = Date.UTC(+o.year, o.month - 1, +o.day, +o.hour, +o.minute) - guess.getTime();
    return new Date(guess.getTime() - off).toISOString().replace(/[-:]|\.\d{3}/g, "");
  }
  function icsText() {
    var steps = ((C.terms || {})[C.activeTerm] || {}).steps || {}, L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//A363TG//Course dates//EN", "CALSCALE:GREGORIAN"], stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, ""), n = 0;
    Object.keys(steps).forEach(function (k) {
      var s = steps[k]; if (!s.when) return; n++;
      var d = s.when.slice(0, 10).replace(/-/g, ""), next = new Date(s.when.slice(0, 10) + "T00:00:00Z"); next.setUTCDate(next.getUTCDate() + 1);
      L.push("BEGIN:VEVENT", "UID:" + k + "-" + C.activeTerm + "@a363tg", "DTSTAMP:" + stamp);
      if (s.when.length > 10) L.push("DTSTART:" + utcStamp(s.when), "DTEND:" + utcStamp(s.when));
      else L.push("DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + next.toISOString().slice(0, 10).replace(/-/g, ""));
      L.push("SUMMARY:A363TG: " + s.label.replace(/([,;])/g, "\\$1"), "DESCRIPTION:Canvas is the official source for all dates.", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:A363TG", "TRIGGER:-P1D", "END:VALARM", "END:VEVENT");
    });
    L.push("END:VCALENDAR"); return n ? L.join("\r\n") + "\r\n" : "";
  }
  function icsButtons() {
    var bs = document.querySelectorAll("[data-ics]");
    for (var i = 0; i < bs.length; i++) bs[i].addEventListener("click", function () {
      var a = document.createElement("a"), url = URL.createObjectURL(new Blob([icsText()], { type: "text/calendar;charset=utf-8" }));
      a.href = url; a.download = "A363TG_dates_" + C.activeTerm + ".ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
  }

  function fillVideoMeta() {
    var els = document.querySelectorAll("[data-video-meta]");
    for (var i = 0; i < els.length; i++) {
      var v = (C.videos || {})[els[i].getAttribute("data-video-meta")];
      if (!v) continue;
      var parts = [];
      if (v.speaker) parts.push(v.speaker);
      if (v.duration) parts.push(v.duration);
      els[i].textContent = parts.join(" · ");
    }
  }

  function initYoutube() {
    var els = document.querySelectorAll("[data-youtube]");
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        var key = el.getAttribute("data-youtube");
        var v = (C.videos || {})[key] || { id: key };
        var id = v.id;
        if (!id) return;
        var title = el.getAttribute("data-yt-title") || el.getAttribute("data-title") || v.title || "Video";
        var box = document.createElement("div");
        box.className = "ytfacade";
        var inner = document.createElement("div");
        inner.className = "ytbox";
        var icon = document.createElement("div");
        icon.className = "playikon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "\u25B6";
        var strong = document.createElement("strong");
        strong.textContent = title;
        var p = document.createElement("p");
        p.textContent = "Loading the video connects your browser to YouTube (Google). Choose the link below if you prefer not to load it here.";
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn";
        btn.textContent = "Load video from YouTube";
        inner.appendChild(icon); inner.appendChild(strong); inner.appendChild(p); inner.appendChild(btn);
        box.appendChild(inner);
        var links = document.createElement("p");
        links.className = "ytlinks";
        var a = document.createElement("a");
        a.href = "https://www.youtube.com/watch?v=" + id;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Watch on YouTube instead";
        links.appendChild(a);
        box.appendChild(links);
        el.appendChild(box);
        btn.addEventListener("click", function () {
          if (location.protocol === "file:") {
            p.textContent = "YouTube does not play embedded videos when this site is opened from a local file. Use the link below, or open the site over https.";
            btn.parentNode.removeChild(btn);
            return;
          }
          var f = document.createElement("iframe");
          f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?rel=0";
          f.title = title;
          f.width = "560";
          f.height = "315";
          f.loading = "lazy";
          f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
          f.setAttribute("allowfullscreen", "");
          f.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen");
          /* replace only the placeholder; keep the "Watch on YouTube instead" fallback link visible */
          box.replaceChild(f, inner);
          box.classList.add("loaded");
        });
      })(els[i]);
    }
  }

  /* ---------- Lecture (HB Play / Kaltura), click-to-load ---------- */
  function hbEmbedSrc(v) {
    if (!v) return "";
    v = String(v).trim();
    var m = /<iframe[^>]*\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(v);
    if (m) v = m[1] || m[2] || "";
    return v.replace(/&amp;/g, "&");
  }
  /* config.js: lectures.film1 to film4. Each film block in the pages is <div data-film="film1"> with a placeholder and a player */
  function lectureEntry(key) { return (C.lectures || {})[key] || {}; }
  function fillLecture() {
    var films = document.querySelectorAll("[data-film]");
    for (var i = 0; i < films.length; i++) {
      var L = lectureEntry(films[i].getAttribute("data-film")), has = validUrl(hbEmbedSrc(L.recordingUrl));
      var ready = films[i].querySelector("[data-film-ready]"), pend = films[i].querySelector("[data-film-pending]"), link = films[i].querySelector("[data-film-link]");
      if (ready) ready.hidden = !has;
      if (pend) pend.hidden = has;
      if (link) { if (validUrl(L.watchUrl)) { link.setAttribute("href", L.watchUrl); link.setAttribute("target", "_blank"); link.setAttribute("rel", "noopener noreferrer"); } else link.hidden = true; }
    }
  }
  function initHbPlay() {
    var els = document.querySelectorAll("[data-hbplay]");
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        var L = lectureEntry(el.getAttribute("data-hbplay"));
        var src = hbEmbedSrc(L.recordingUrl);
        if (!validUrl(src)) return;
        var title = el.getAttribute("data-title") || L.title || "Course film";
        var box = document.createElement("div");
        box.className = "ytfacade";
        var inner = document.createElement("div");
        inner.className = "ytbox";
        var icon = document.createElement("div");
        icon.className = "playikon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "\u25B6";
        var strong = document.createElement("strong");
        strong.textContent = title;
        var p = document.createElement("p");
        p.textContent = "This film is on HB Play (University of Borås). When you load it, your browser connects to HB Play. You can also read the film below.";
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn";
        btn.textContent = "Load the film";
        inner.appendChild(icon); inner.appendChild(strong); inner.appendChild(p); inner.appendChild(btn);
        box.appendChild(inner);
        el.appendChild(box);
        function load() {
          var f = document.createElement("iframe");
          f.src = src;
          f.title = title;
          f.width = "560";
          f.height = "315";
          f.setAttribute("allowfullscreen", "");
          f.setAttribute("allow", "autoplay *; fullscreen *; encrypted-media *; picture-in-picture *");
          f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
          box.replaceChild(f, inner);
          box.classList.add("loaded");
        }
        btn.addEventListener("click", load);
        /* flags.lectureClickToLoad: false in config.js embeds the player straight away */
        if (C.flags && C.flags.lectureClickToLoad === false) load();
      })(els[i]);
    }
  }

  function nextStep() {
    var els = document.querySelectorAll("[data-nextstep]");
    if (!els.length) return;
    var order = ["preReflection", "supervision", "draftPost", "oral", "finalDue", "commentsDue", "exit"];
    var now = new Date();
    var found = null;
    for (var i = 0; i < order.length; i++) {
      var st = step(order[i]);
      if (!st || !st.when) continue;
      var d = parseWhen(st.when);
      if (d && d >= now) { found = st; break; }
    }
    var text = found
      ? "Next up: " + found.label + " \u00B7 " + fmtLong(found.when)
      : "All dated steps for this term have passed. Check Canvas for any updates.";
    for (var j = 0; j < els.length; j++) els[j].textContent = text;
  }

  function init() {
    fillKursText();
    fillCanvasLinks();
    fillDates(); fillInfo(); icsButtons();
    fillVideoMeta();
    initYoutube();
    fillLecture();
    initHbPlay();
    nextStep();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
