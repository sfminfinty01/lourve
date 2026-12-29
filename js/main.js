/* ============================================================
   main.js — base : Lenis + ScrollTrigger, navbar, curseur,
   progression globale. Tout ScrollTrigger utilise scrub.
   ============================================================ */
(function () {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);

  // Respecte prefers-reduced-motion : pas de smooth scroll ni scrub
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.matchMedia('(max-width: 860px)').matches;

  /* ---------- 1. Lenis + ScrollTrigger synchronisés ---------- */
  var lenis = null;
  if (!reduced && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    // Synchronisation officielle Lenis <-> ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  // Expose pour hero.js / sections.js
  window.__lenis = lenis;
  window.__reduced = reduced;
  window.__isMobile = isMobile;

  /* ---------- 2. Barre de progression (scrub: 1) ---------- */
  var fill = document.getElementById('progressFill');
  if (!reduced) {
    gsap.to(fill, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 }
    });
  } else { fill.style.transform = 'scaleX(1)'; }

  /* ---------- 3. Navbar : lien actif + soulignement qui glisse ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('#navLinks a'));
  var underline = document.getElementById('navUnderline');
  var sideLinks = Array.prototype.slice.call(document.querySelectorAll('#sideDots a'));
  var sections = ['home', 'collection', 'artists', 'events', 'visit'];

  // Place le soulignement sous le lien actif (transform uniquement)
  function moveUnderline(active) {
    if (!active || !underline) return;
    var parent = active.parentElement.getBoundingClientRect();
    var r = active.getBoundingClientRect();
    var x = r.left - parent.left;
    underline.style.width = r.width + 'px';
    underline.style.transform = 'translateX(' + x + 'px)';
  }
  function setActive(id) {
    links.forEach(function (a) { a.classList.toggle('active', a.dataset.link === id); });
    sideLinks.forEach(function (a) { a.classList.toggle('active', a.dataset.link === id); });
    var active = links.find(function (a) { return a.dataset.link === id; });
    moveUnderline(active);
  }
  // Détection de section visible via position (état, pas une animation)
  var ticking = false;
  function detectSection() {
    ticking = false;
    var mid = window.innerHeight * 0.45;
    var current = sections[0];
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.top <= mid) current = id;
    });
    setActive(current);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(detectSection); } }
  if (lenis) lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    var a = document.querySelector('#navLinks a.active');
    moveUnderline(a);
  });
  setActive('home');
  setTimeout(function () {
    var a = document.querySelector('#navLinks a.active');
    moveUnderline(a);
  }, 400);

  // Ancres douces via Lenis (fallback natif sinon)
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- 4. Curseur personnalisé (desktop uniquement) ---------- */
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var cursor = document.getElementById('cursor');
  if (fine && cursor && !reduced) {
    var cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      cursor.style.opacity = '1';
    });
    // Suivi fluide via gsap.ticker (transform uniquement)
    gsap.ticker.add(function () {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.transform = 'translate(' + (cx - 14) + 'px,' + (cy - 14) + 'px)';
    });
    document.querySelectorAll('a,.btn,.artist-names li').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursor.style.width = '52px'; cursor.style.height = '52px'; });
      el.addEventListener('mouseleave', function () { cursor.style.width = '28px'; cursor.style.height = '28px'; });
    });
  }
})();
