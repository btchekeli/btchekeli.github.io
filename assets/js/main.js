/* =========================================================
   Portfolio Brunel TCHEKELI — interactions
   thème clair/sombre · nav collante · boutons magnétiques
   cartes inclinables · apparitions au défilement · visionneuse
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.remove("no-js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Thème clair / sombre ---------- */
  const THEME_KEY = "bt-theme";
  const setTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* stockage indisponible */ }
    document.querySelectorAll(".theme-toggle").forEach((b) => {
      b.setAttribute("aria-label", theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre");
      b.setAttribute("aria-pressed", String(theme === "dark"));
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0f0e13" : "#fbf9f6");
  };
  setTheme(root.getAttribute("data-theme") || "light");

  document.querySelectorAll(".theme-toggle").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      // relance l'animation de l'icône
      btn.querySelectorAll("svg").forEach((s) => { s.style.animation = "none"; void s.offsetWidth; s.style.animation = ""; });
      if (!document.startViewTransition || reduceMotion) { setTheme(next); return; }
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const t = document.startViewTransition(() => setTheme(next));
      t.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
        );
      });
    });
  });

  // suit le réglage du système tant que le visiteur n'a rien choisi
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener?.("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { /* */ }
    if (!saved) setTheme(e.matches ? "dark" : "light");
  });

  /* ---------- Navigation collante + progression ---------- */
  const nav = document.querySelector(".nav");
  const progress = document.querySelector(".progress");
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    nav?.classList.toggle("is-scrolled", y > 12);
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // menu mobile
  const burger = document.querySelector(".burger");
  burger?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });
  // sous-menu : clic (mobile + clavier)
  document.querySelectorAll(".dropdown > .nav__link").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const dd = trigger.parentElement;
      const open = dd.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", (e) => {
    document.querySelectorAll(".dropdown.is-open").forEach((dd) => {
      if (!dd.contains(e.target) && window.innerWidth > 920) {
        dd.classList.remove("is-open");
        dd.querySelector(".nav__link")?.setAttribute("aria-expanded", "false");
      }
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    nav?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
    document.querySelectorAll(".dropdown.is-open").forEach((dd) => dd.classList.remove("is-open"));
    closeLightbox();
  });

  /* ---------- Titres découpés en mots ---------- */
  document.querySelectorAll("[data-split]").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span");
            w.className = "w";
            const inner = document.createElement("span");
            inner.style.setProperty("--i", i++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
    walk(el);
    el.querySelectorAll(".w").forEach((w) => w.setAttribute("aria-hidden", "true"));
    el.classList.add("split");
  });

  /* ---------- Apparitions au défilement ---------- */
  const revealables = document.querySelectorAll("[data-reveal], .split, .story__step");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-visible"));
  }
  // décalage automatique des éléments d'un même groupe
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    const step = parseFloat(group.dataset.stagger) || 0.08;
    [...group.querySelectorAll(":scope > [data-reveal]")].forEach((el, i) => el.style.setProperty("--d", `${(i % 6) * step}s`));
  });

  /* ---------- Compteurs ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (el) => {
    const end = parseFloat(el.dataset.count);
    if (reduceMotion) { el.firstChild.textContent = end; return; }
    const start = performance.now(), dur = 1600;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.firstChild.textContent = Math.round(end * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Boutons magnétiques ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      const strength = parseFloat(el.dataset.strength) || 0.35;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.classList.add("is-magnet");
        el.style.setProperty("--mx", `${dx * strength}px`);
        el.style.setProperty("--my", `${dy * strength}px`);
        if (!el.classList.contains("btn")) el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-magnet");
        el.style.setProperty("--mx", "0px");
        el.style.setProperty("--my", "0px");
        if (!el.classList.contains("btn")) el.style.transform = "";
      });
    });
  }

  /* ---------- Cartes inclinables (tilt) ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach((card) => {
      const max = parseFloat(card.dataset.tilt) || 8;
      let raf = 0;
      card.addEventListener("pointermove", (e) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.transitionDelay = "0s"; // annule le décalage d'apparition
          card.classList.add("is-tilting");
          card.style.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
          card.style.setProperty("--rx", `${(0.5 - py) * max * 2}deg`);
          card.style.setProperty("--gx", `${px * 100}%`);
          card.style.setProperty("--gy", `${py * 100}%`);
          card.style.setProperty("--glare", "1");
        });
      });
      card.addEventListener("pointerleave", () => {
        cancelAnimationFrame(raf);
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--glare", "0");
      });
    });
  }

  /* ---------- Visionneuse d'images ---------- */
  let lightbox = null;
  function closeLightbox() {
    if (!lightbox?.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    lightbox._opener?.focus();
  }
  const shots = document.querySelectorAll(".shot");
  if (shots.length) {
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.innerHTML = '<button class="icon-btn lightbox__close" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img alt="">';
    document.body.appendChild(lightbox);
    const img = lightbox.querySelector("img");
    lightbox.addEventListener("click", closeLightbox);
    shots.forEach((shot) => {
      shot.addEventListener("click", () => {
        const src = shot.querySelector("img");
        img.src = src.currentSrc || src.src;
        img.alt = src.alt;
        lightbox._opener = shot;
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
        lightbox.querySelector(".lightbox__close").focus();
      });
    });
  }

  /* ---------- Formulaire de contact (ouvre la messagerie) ---------- */
  const form = document.querySelector("#contact-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const subject = (data.get("subject") || "Prise de contact depuis le portfolio").toString().trim();
    const message = (data.get("message") || "").toString().trim();
    const body = `${message}\n\n— ${name}${email ? ` (${email})` : ""}`;
    window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const note = form.querySelector(".form__note");
    if (note) note.textContent = "Votre messagerie s'ouvre avec le message prêt à être envoyé.";
  });

  // copier l'adresse e-mail
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      if (!navigator.clipboard) return;
      e.preventDefault();
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const ok = btn.querySelector(".copy-ok");
        ok?.classList.add("is-on");
        setTimeout(() => ok?.classList.remove("is-on"), 1800);
      } catch (err) { window.location.href = btn.href; }
    });
  });

  /* ---------- Année du pied de page ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
