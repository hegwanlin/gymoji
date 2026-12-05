(function () {
  var tour = document.querySelector(".tour");
  if (!tour) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = tour.querySelector(".tour-stage");
  var copy = tour.querySelector(".tour-copy");
  var phone = tour.querySelector(".phone");
  var scaler = tour.querySelector(".scaler");
  var steps = tour.querySelectorAll(".tour-steps li");
  var screens = tour.querySelectorAll(".scr");
  var dots = tour.querySelectorAll(".tour-dots span");
  var header = document.querySelector(".site-header");
  var N = screens.length;
  var current = -1;
  var scale = 1;

  /* ---------- Sizing ---------- */
  // Size the phone from the pinned stage's own height. The stage uses 100svh (the
  // smallest viewport, with browser toolbars shown), so it stays the same when mobile
  // Safari hides its toolbars while scrolling. Using window.innerHeight here made the
  // phone grow taller than the stage and its bottom got cut off.
  var lastW = 0, lastH = 0;
  function layout() {
    var hh = header ? header.offsetHeight : 57;
    tour.style.setProperty("--hh", hh + "px");
    var vw = document.documentElement.clientWidth;
    var stageH = stage.clientHeight;
    if (vw === lastW && stageH === lastH && lastW) return;
    lastW = vw; lastH = stageH;
    var mobile = vw < 900;
    var cs = getComputedStyle(stage);
    var avail = mobile
      ? stageH - copy.offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.rowGap || cs.gap || 0) - 20
      : stageH - 64;
    var pw = Math.min(mobile ? vw * 0.74 : 340, avail / 2.1);
    pw = Math.max(150, Math.min(340, pw));
    var bz = Math.round(pw * 0.03);
    scale = (pw - bz * 2) / 390;
    var ph = Math.round(844 * scale + bz * 2);
    phone.style.setProperty("--pw", Math.round(pw) + "px");
    tour.style.setProperty("--pw", Math.round(pw) + "px");
    phone.style.setProperty("--bz", bz + "px");
    phone.style.setProperty("--s", scale.toFixed(4));
    phone.style.setProperty("--ph", ph + "px");
  }

  /* ---------- Helpers ---------- */
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function every(fn, ms) { timers.push(setInterval(fn, ms)); }
  function clearTimers() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }

  function mmss(sec) { var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }

  // Show a tap ripple centred on an element inside the phone
  function tapOn(scr, el) {
    var tap = scr.querySelector(".tap");
    if (!tap || !el || reduce) return;
    var a = el.getBoundingClientRect(), b = scaler.getBoundingClientRect();
    tap.style.left = ((a.left + a.width / 2 - b.left) / scale) + "px";
    tap.style.top = ((a.top + a.height / 2 - b.top) / scale) + "px";
    tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go");
  }

  /* ---------- Screen animations ---------- */
  function q(scr, s) { return scr.querySelector(s); }
  // Highlight one region of a screenshot, optionally with a tap ripple
  function focusOn(scr, sel, tapIt) {
    scr.querySelectorAll(".spot").forEach(function (s) { s.classList.remove("on"); });
    var el = sel && q(scr, sel);
    if (!el) return;
    el.classList.add("on");
    if (tapIt) tapOn(scr, el);
  }
  function loop(i, scr, ms) { later(function () { clearTimers(); players[i](scr); }, ms); }

  var players = [
    // 01 Home: start the next routine, or log supplements and condition first
    function (scr) {
      focusOn(scr, null);
      later(function () { focusOn(scr, ".s2", true); }, 700);
      later(function () { focusOn(scr, ".s1", true); }, 2600);
      if (!reduce) loop(0, scr, 5200);
    },
    // 02 Workout: walk through what can be logged
    function (scr) {
      focusOn(scr, null);
      later(function () { focusOn(scr, ".s1"); }, 600);
      later(function () { focusOn(scr, ".s2"); }, 2400);
      later(function () { focusOn(scr, ".s3"); }, 4200);
      if (!reduce) loop(1, scr, 6600);
    },
    // 03 Lock screen: live activity slides in and counts down
    function (scr) {
      var live = q(scr, ".live");
      var t = q(scr, "[data-live]");
      var left = 67;
      t.textContent = mmss(left);
      live.classList.remove("on");
      later(function () { live.classList.add("on"); }, reduce ? 0 : 350);
      every(function () { left = left > 0 ? left - 1 : 67; t.textContent = mmss(left); }, 1000);
    },
    // 04 Share: cycle the background options, then copy
    function (scr) {
      var toast = q(scr, ".toast");
      toast.classList.remove("on"); focusOn(scr, null);
      if (reduce) return;
      later(function () { focusOn(scr, ".c1", true); }, 900);
      later(function () { focusOn(scr, ".c2", true); }, 2200);
      later(function () { focusOn(scr, ".c3", true); }, 3500);
      later(function () { focusOn(scr, ".copy", true); toast.classList.add("on"); }, 4800);
      loop(3, scr, 6800);
    },
    // 05 Analysis: muscle volume, then trends and records
    function (scr) {
      var over = q(scr, ".over");
      over.classList.remove("on");
      every(function () { over.classList.toggle("on"); }, 2800);
    },
    // 06 Insights: open the factor combination page
    function (scr) {
      var page = q(scr, ".push");
      page.classList.remove("on"); focusOn(scr, null);
      if (reduce) return;
      later(function () { focusOn(scr, ".s1", true); }, 1600);
      later(function () { page.classList.add("on"); }, 2300);
      loop(5, scr, 6500);
    }
  ];

  /* ---------- Step switching ---------- */
  function setActive(i) {
    if (i === current) return;
    current = i;
    clearTimers();
    steps.forEach(function (s, j) { s.classList.toggle("is-active", j === i); });
    dots.forEach(function (d, j) { d.classList.toggle("on", j === i); });
    screens.forEach(function (s, j) {
      s.classList.toggle("is-active", j === i);
      s.classList.toggle("is-past", j < i);
    });
    players[i](screens[i]);
  }

  function stepFromScroll() {
    var rect = tour.getBoundingClientRect();
    var range = tour.offsetHeight - stage.offsetHeight;
    var p = range > 0 ? -rect.top / range : 0;
    p = Math.max(0, Math.min(0.9999, p));
    return Math.floor(p * N);
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; setActive(stepFromScroll()); });
  }, { passive: true });

  window.addEventListener("resize", function () { layout(); });
  window.addEventListener("orientationchange", function () { lastW = 0; setTimeout(layout, 300); });

  // Clicking a step title scrolls to that step
  steps.forEach(function (li, i) {
    li.querySelector("button").addEventListener("click", function () {
      var range = tour.offsetHeight - stage.offsetHeight;
      var y = window.scrollY + tour.getBoundingClientRect().top + range * (i + 0.5) / N;
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    });
  });

  layout();
  setActive(stepFromScroll());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastW = 0; layout(); });

  /* ---------- Feature cards animate when they enter the viewport ---------- */
  var cards = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.45 });
    cards.forEach(function (c) { io.observe(c); });
  } else {
    cards.forEach(function (c) { c.classList.add("in"); });
  }
})();
