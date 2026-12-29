/* ============================================================
   hero.js — intro au chargement + timeline scrubbée du hero.
   100% scrub (réversible au scroll). Aucun toggleActions.
   ============================================================ */
(function () {
  'use strict';
  if (window.__reduced) return; // reduced-motion : contenu visible sans animation
  gsap.registerPlugin(ScrollTrigger);

  var ring = document.getElementById('heroRing');
  var statue = document.getElementById('heroStatue');
  var shade = document.getElementById('heroShade');
  var title = document.getElementById('heroTitle');
  var side = document.querySelector('.hero-side');
  var gridLines = document.querySelectorAll('.grid-lines span');

  /* ---------- Découpage du titre en lettres (pour décomposition) ---------- */
  document.querySelectorAll('.hero-title .line-inner').forEach(function (line) {
    var text = line.textContent;
    line.textContent = '';
    Array.from(text).forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? '\u00A0' : c;
      line.appendChild(s);
    });
  });
  var chars = title.querySelectorAll('.ch');
  var lineInners = title.querySelectorAll('.line-inner');

  /* ---------- INTRO au chargement (jouée une fois, pas liée au scroll) ---------- */
  var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  // État initial
  gsap.set(ring, { scale: 0.4, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set(statue, { opacity: 0, scale: 1.12 });
  gsap.set(lineInners, { yPercent: 110 });
  gsap.set(side, { opacity: 0, y: 24 });
  // 1. L'anneau se dessine (scale + fondu)
  intro.to(ring, { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out' }, 0.1);
  // 2. La statue apparaît en fondu + léger zoom arrière
  intro.to(statue, { opacity: 1, scale: 1, duration: 1.6, ease: 'expo.out' }, 0.3);
  // 3. Le titre se révèle ligne par ligne (masque overflow hidden + translateY)
  intro.to(lineInners, { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.6);
  intro.to(side, { opacity: 1, y: 0, duration: 0.9 }, 1.1);

  /* ---------- TIMELINE SCRUBBÉE (pin + rembobinage) ---------- */
  var tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=200%',   // 200vh de scroll pilotent l'animation
      pin: true,
      scrub: 1         // <-- lié à la position, réversible
    }
  });
  // 1. La statue zoome (1 → 1.6), remonte légèrement, s'assombrit
  tl.to(statue, { scale: 1.6, yPercent: -8, ease: 'none', duration: 3 }, 0);
  tl.to(shade, { opacity: 0.55, ease: 'none', duration: 3 }, 0);
  // 2. L'anneau grandit et devient un portail qui engloutit l'écran
  tl.to(ring, { scale: 7.5, opacity: 0.9, ease: 'none', duration: 3 }, 0.5);
  // 3. Le titre se décompose lettre par lettre et part vers le haut
  tl.to(chars, {
    yPercent: -260, opacity: 0, ease: 'none',
    stagger: { each: 0.06, from: 'random' }, duration: 2
  }, 0.4);
  tl.to(side, { y: -120, opacity: 0, ease: 'none', duration: 1.5 }, 0.3);
  // 4. Les lignes verticales bougent à des vitesses différentes (parallax)
  gridLines.forEach(function (line, i) {
    var speed = (i % 2 === 0 ? 1 : -1) * (40 + i * 30);
    tl.to(line, { y: speed, ease: 'none', duration: 3 }, 0);
  });
})();
