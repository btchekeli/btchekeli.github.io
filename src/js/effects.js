/* ===================================================================
   Boutons magnétiques et cartes inclinables (tilt)
   Actifs seulement avec une souris, et coupés si l'appareil
   demande de réduire les animations.
   =================================================================== */
(() => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduceMotion) return;

  /* ---------- Boutons magnétiques ---------- */
  const MAGNETIC = '.btn, .nav-icon-btn, .hero-social-link, .back-to-top, .project-filter-btn, .skill-filter-btn, .tab-btn';
  const STRENGTH = 0.3;

  document.querySelectorAll(MAGNETIC).forEach((el) => {
    el.classList.add('magnetic');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      // les grands boutons pleine largeur bougent moins
      // dans la barre de navigation, l'effet reste léger pour que rien ne sorte de la barre
      const inNav = !!el.closest('.navbar');
      const k = inNav ? 0.1 : (r.width > 260 ? STRENGTH * 0.35 : STRENGTH);
      el.classList.add('is-magnet');
      el.style.translate = `${(dx * k).toFixed(1)}px ${(dy * k).toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-magnet');
      el.style.translate = '0 0';
    });
  });

  /* ---------- Cartes inclinables ---------- */
  const TILT = '.glass-card, .metric-card, .tech-logo-card, .pillar-item, .contact-method';
  // cartes à laisser immobiles : Invictus et tout le parcours (expériences, diplômes, certifications)
  const NO_TILT = '.invictus-card, #experience .glass-card, #experience .timeline-card';
  // pages de détail des formations académiques : aucune carte ne se penche
  const NO_TILT_PAGE = /(data_analyst|humanum|vti|sadl)\.html$/i.test(location.pathname);
  const MAX_DEG = 8;
  const MAX_SIZE = 720; // les très grands blocs ne s'inclinent pas

  document.querySelectorAll(TILT).forEach((card) => {
    // éviter d'incliner une carte placée dans une autre carte inclinable
    if (NO_TILT_PAGE || card.matches(NO_TILT)) return;
    if (card.parentElement && card.parentElement.closest(TILT)) return;
    let raf = 0;
    let glare = null;

    card.addEventListener('pointerenter', () => {
      if (!glare) {
        glare = document.createElement('span');
        glare.className = 'tilt-glare';
        glare.setAttribute('aria-hidden', 'true');
        card.appendChild(glare);
      }
    });

    card.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        if (r.width > MAX_SIZE * 1.6 || r.height > MAX_SIZE) return;
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        // inclinaison plus douce pour les cartes larges
        const deg = r.width > 520 ? MAX_DEG * 0.5 : MAX_DEG;
        const rx = ((0.5 - py) * deg * 2).toFixed(2);
        const ry = ((px - 0.5) * deg * 2).toFixed(2);
        card.classList.add('is-tilting');
        card.style.transition = 'transform 0.12s linear, border-color 0.35s ease, box-shadow 0.35s ease, background-color 0.35s ease';
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      });
    });

    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      card.classList.remove('is-tilting');
      card.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease, box-shadow 0.35s ease, background-color 0.35s ease';
      card.style.transform = '';
    });
  });
})();
