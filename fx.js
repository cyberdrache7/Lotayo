/* lotayo Webdesign – FX-Layer "2049": Reveal, Zähler, Parallax, 3D-Tilt.
   Nur transform/opacity, keine Libraries. Respektiert prefers-reduced-motion. */
(function () {
  'use strict';

  /* Sticky-Header: Schattenzustand beim Scrollen (immer aktiv, reine Klasse) */
  var heads = document.querySelectorAll('.site-head, header.top');
  if (heads.length) {
    var ticking = false;
    var setHead = function () {
      var sc = window.scrollY > 8;
      for (var i = 0; i < heads.length; i++) heads[i].classList.toggle('scrolled', sc);
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(setHead); }
    }, { passive: true });
    setHead();
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; /* Zahlen und Inhalte bleiben im Endzustand sichtbar */

  var EASE = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ---------- Scroll-Reveal ---------- */
  var SEL = '.svc li, .rev, .sec-head, .spec-list, .about-facts, .map, .hours,' +
            ' form.demo-form, .cinfo, .card, .step, .demo-card, .cat-title,' +
            ' form.review, form.order, .faq details, .cta-band, .empty-note, .stat';
  var els = Array.prototype.slice.call(document.querySelectorAll(SEL));
  els.forEach(function (el, i) {
    el.classList.add('rv');
    el.style.transitionDelay = Math.min((i % 3) * 90, 270) + 'ms';
  });
  function reveal(el) {
    el.classList.add('rv-in');
    window.setTimeout(function () { el.style.transitionDelay = ''; }, 1100);
  }
  if ('IntersectionObserver' in window && els.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(reveal);
  }

  /* ---------- Zähler-Animation ---------- */
  function fmt(n, dec) {
    return n.toLocaleString('de-DE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function countTo(el, target, dec, render) {
    var t0 = null, dur = 1500;
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      render(fmt(target * EASE(p), dec));
      if (p < 1) window.requestAnimationFrame(frame);
      else render(fmt(target, dec));
    }
    window.requestAnimationFrame(frame);
  }
  var counted = new WeakSet();
  function runCounter(el) {
    if (counted.has(el)) return;
    counted.add(el);
    if (el.hasAttribute('data-count')) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var pre = el.getAttribute('data-prefix') || '';
      var suf = el.getAttribute('data-suffix') || '';
      countTo(el, target, dec, function (txt) { el.textContent = pre + txt + suf; });
    } else {
      /* Preis-/Info-Werte in der Spezifikations-Liste: erste Zahl hochzählen */
      var m = el.textContent.match(/(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?/);
      if (!m) return;
      var raw = m[0], start = el.textContent.indexOf(raw);
      var before = el.textContent.slice(0, start);
      var after = el.textContent.slice(start + raw.length);
      var dec2 = m[2] ? m[2].length - 1 : 0;
      var val = parseFloat(m[1].replace(/\./g, '') + (m[2] ? '.' + m[2].slice(1) : ''));
      if (isNaN(val) || val < 10) return;
      countTo(el, val, dec2, function (txt) { el.textContent = before + txt + after; });
    }
  }
  var counters = Array.prototype.slice.call(
    document.querySelectorAll('[data-count], .spec-list div span:last-child'));
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Parallax-Akzente ---------- */
  var plx = Array.prototype.slice.call(document.querySelectorAll('[data-plx]'));
  plx = plx.filter(function (el) { return el.offsetParent !== null; });
  if (plx.length) {
    var pTick = false;
    var doPlx = function () {
      var mid = window.innerHeight / 2;
      plx.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
        var speed = parseFloat(el.getAttribute('data-plx')) || 0.06;
        var off = (r.top + r.height / 2 - mid) * -speed;
        el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
      });
      pTick = false;
    };
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; window.requestAnimationFrame(doPlx); }
    }, { passive: true });
    doPlx();
  }

  /* ---------- 3D-Tilt auf den Beispiel-Karten (nur Übersicht, nur Maus) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.demo-card').forEach(function (card) {
      card.addEventListener('mousemove', function (ev) {
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) +
          'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });
  }
})();
