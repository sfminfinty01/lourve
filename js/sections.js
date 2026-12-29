/* ============================================================
   sections.js — Collection, Artists, Events, Visit.
   Règle absolue : chaque ScrollTrigger utilise scrub (1 ou true),
   jamais toggleActions / once / IntersectionObserver.
   ============================================================ */
(function () {
  'use strict';
  gsap.registerPlugin(ScrollTrigger);
  if (window.__reduced) return; // contenu visible tel quel
  var mobile = window.matchMedia('(max-width: 860px)').matches;

  /* ---------- COLLECTION : scroll horizontal scrubbée (desktop) ---------- */
  var track = document.getElementById('hTrack');
  var inner = document.getElementById('hInner');
  var cards = inner ? inner.querySelectorAll('.card') : [];
  if (track && inner && !mobile) {
    // Distance à parcourir = largeur contenu - fenêtre
    function distance() { return Math.max(0, inner.scrollWidth - window.innerWidth); }
    var tween = gsap.to(inner, {
      x: function () { return -distance(); },
      ease: 'none',
      scrollTrigger: {
        trigger: '.collection',
        start: 'top top',
        end: function () { return '+=' + (distance() + window.innerHeight * 0.5); },
        pin: true,
        scrub: 1,          // <-- rembobinable
        invalidateOnRefresh: true
      }
    });
    // Léger tilt/scale de chaque carte selon sa position (scrub global)
    cards.forEach(function (card) {
      var img = card.querySelector('img');
      gsap.fromTo(card, { scale: 0.92, opacity: 0.6 }, {
        scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: {
          trigger: card, containerAnimation: tween,
          start: 'left 95%', end: 'left 45%', scrub: 1
        }
      });
      if (img) {
        gsap.fromTo(img, { scale: 1.25 }, {
          scale: 1, ease: 'none',
          scrollTrigger: {
            trigger: card, containerAnimation: tween,
            start: 'left 100%', end: 'left 20%', scrub: 1
          }
        });
      }
    });
  } else if (inner && mobile) {
    // Mobile : empilement vertical, simple révélation scrubbée
    cards.forEach(function (card) {
      gsap.fromTo(card, { y: 60, opacity: 0 }, {
        y: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top 92%', end: 'top 55%', scrub: 1 }
      });
    });
  }

  /* ---------- ARTISTS : noms qui s'illuminent + image en clip-path ---------- */
  var names = document.querySelectorAll('#artistNames li');
  var preview = document.getElementById('artistImg');
  names.forEach(function (li, i) {
    // Opacité 0.15 → 1 au passage (scrub, réversible)
    gsap.fromTo(li, { opacity: 0.15, x: -30 }, {
      opacity: 1, x: 0, ease: 'none',
      scrollTrigger: { trigger: li, start: 'top 88%', end: 'top 45%', scrub: 1 }
    });
    // Changement d'image scrubbée : précharge + fondu via scrub
    if (preview && li.dataset.img) {
      var pre = new Image(); pre.src = li.dataset.img; // préchargement
      ScrollTrigger.create({
        trigger: li, start: 'top 70%', end: 'bottom 40%', scrub: 1,
        onUpdate: function (self) {
          if (self.progress > 0.5 && preview.getAttribute('src') !== li.dataset.img) {
            preview.setAttribute('src', li.dataset.img);
          }
        }
      });
    }
  });
  // Révélation de l'image en clip-path (scrubbée)
  if (preview) {
    gsap.fromTo(preview,
      { clipPath: 'inset(18% 18% 18% 18%)', scale: 1.15 },
      {
        clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.artists-layout', start: 'top 80%', end: 'center 40%', scrub: 1 }
      });
  }

  /* ---------- EVENTS : ligne qui se dessine + items un à un ---------- */
  gsap.to('#timelineLine', {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '#timeline', start: 'top 75%', end: 'bottom 55%', scrub: 1 }
  });
  document.querySelectorAll('.event').forEach(function (ev) {
    gsap.fromTo(ev, { y: 70, opacity: 0 }, {
      y: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: ev, start: 'top 90%', end: 'top 60%', scrub: 1 }
    });
  });

  /* ---------- VISIT : titre révélé par masque + footer ---------- */
  gsap.fromTo('#visitTitleInner', { yPercent: 110 }, {
    yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.visit', start: 'top 82%', end: 'top 35%', scrub: 1 }
  });
  gsap.fromTo('.visit-grid > div', { y: 50, opacity: 0 }, {
    y: 0, opacity: 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: '.visit-grid', start: 'top 88%', end: 'top 55%', scrub: 1 }
  });

  // Titres de sections : légère remontée scrubbée
  document.querySelectorAll('.section-title').forEach(function (t) {
    gsap.fromTo(t, { y: 60, opacity: 0.2 }, {
      y: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: t, start: 'top 92%', end: 'top 60%', scrub: 1 }
    });
  });
})();
