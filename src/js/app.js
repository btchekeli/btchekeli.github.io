/**
 * Brunel Tchekeli - Modern Portfolio Application Logic
 * Typing effect, Theme Switcher, Filters, Modals, Forms & Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initPalette();
  initTypingEffect();
  initNavbar();
  initRobotAvatarReveal();
  initNavDropdown();
  initCertificationsLink();
  initCardSpotlightGlow();
  initTimelineTabs();
  initProjectFilters();
  initSkillsFilter();
  initProjectModal();
  initContactForm();
  initBackToTop();
  initScrollAnimations();
  initCounters();
});

/* ===================================================================
   1. THEME SWITCHER (Dark / Light) & PALETTE SWITCHER
   =================================================================== */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const savedTheme = localStorage.getItem('portfolio-theme') || 'light'; // fond blanc cassé par défaut

  setTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      setTheme(next);
      localStorage.setItem('portfolio-theme', next);
    });
  }
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const themeIcon = document.getElementById('theme-icon');
  if (themeIcon) {
    if (theme === 'light') {
      themeIcon.className = 'fa-solid fa-moon';
      themeIcon.title = 'Basculer en mode sombre';
    } else {
      themeIcon.className = 'fa-solid fa-sun';
      themeIcon.title = 'Basculer en mode clair';
    }
  }
}

function initPalette() {
  const paletteToggle = document.getElementById('palette-toggle-btn');
  const paletteMenu = document.getElementById('palette-menu');
  const paletteButtons = document.querySelectorAll('.palette-option-btn');
  const savedPalette = localStorage.getItem('portfolio-palette') || 'sapphire';

  setPalette(savedPalette);

  if (paletteToggle && paletteMenu) {
    paletteToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      paletteMenu.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (!paletteMenu.contains(e.target) && e.target !== paletteToggle) {
        paletteMenu.classList.remove('open');
      }
    });
  }

  paletteButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.palette;
      if (selected) {
        setPalette(selected);
        localStorage.setItem('portfolio-palette', selected);
        paletteMenu?.classList.remove('open');
      }
    });
  });
}

function setPalette(palette) {
  document.documentElement.setAttribute('data-palette', palette);
  document.querySelectorAll('.palette-option-btn').forEach(b => {
    if (b.dataset.palette === palette) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });

  // Notify canvas if available
  if (window.updateCanvasParticlesColor) {
    window.updateCanvasParticlesColor(palette);
  }
}

/* ===================================================================
   2. TYPING EFFECT IN HERO
   =================================================================== */
function initTypingEffect() {
  const typedEl = document.getElementById('typed-text');
  if (!typedEl) return;

  const roles = [
    'Data Analyst & Praticien IA',
    'Spécialiste Veille & Données Brevets',
    'Expert en Humanités Numériques',
    'Ingénieur d\'Études & Fouille de Données'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typingSpeed = 90;

  function type() {
    const currentRole = roles[roleIdx];

    if (isDeleting) {
      typedEl.textContent = currentRole.substring(0, charIdx - 1);
      charIdx--;
      typingSpeed = 40;
    } else {
      typedEl.textContent = currentRole.substring(0, charIdx + 1);
      charIdx++;
      typingSpeed = 80;
    }

    if (!isDeleting && charIdx === currentRole.length) {
      typingSpeed = 2200; // Pause at end of word
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      typingSpeed = 400; // Pause before new word
    }

    setTimeout(type, typingSpeed);
  }

  type();
}

/* ===================================================================
   3. NAVBAR & MOBILE DRAWER
   =================================================================== */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav a');

  // Sticky navbar shadow on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.className = mobileNav.classList.contains('open') ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      }
    });

    // Close mobile menu on link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars';
      });
    });
  }

  // Active link spy with IntersectionObserver
  const sections = document.querySelectorAll('section[id], header[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else if (link.getAttribute('href')?.startsWith('#')) {
            link.classList.remove('active');
          }
        });
      }
    });
  }, { threshold: 0.25 });

  sections.forEach(s => observer.observe(s));
}

/* ===================================================================
   4. TIMELINE TABS (Expériences vs Formations)
   =================================================================== */
function initTimelineTabs() {
  const tabBtns = document.querySelectorAll('.timeline-tab-btn');
  const timelineLists = document.querySelectorAll('.timeline-list-container');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetId = btn.dataset.target;
      timelineLists.forEach(list => {
        if (list.id === targetId) {
          list.style.display = 'block';
        } else {
          list.style.display = 'none';
        }
      });
    });
  });
}

/* ===================================================================
   5. PROJECT FILTERS
   =================================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.project-filter-btn');
  const projectCards = document.querySelectorAll('.project-card-wrapper');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.dataset.filter;

      projectCards.forEach(card => {
        const categories = card.dataset.category || '';
        if (filterValue === 'all' || categories.includes(filterValue)) {
          card.style.display = 'block';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0) scale(1)';
          }, 30);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px) scale(0.95)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });
}

/* ===================================================================
   6. SKILLS TAB FILTER
   =================================================================== */
function initSkillsFilter() {
  const skillBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCards = document.querySelectorAll('.skill-category-card');

  skillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      skillBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.dataset.skillCat;
      skillCards.forEach(card => {
        if (cat === 'all' || card.dataset.category === cat) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ===================================================================
   7. PROJECT DETAILS MODAL
   =================================================================== */
const projectsDatabase = {
  pacific: {
    title: 'Pacific Dataviz Challenge 2023',
    badge: 'Concours Dataviz & Streamlit',
    image: 'src/img/logo-coconut_pacific dataviz.png',
    summary: 'Application interactive développée pour le prestigieux concours Pacific Dataviz Challenge 2023, visant à démocratiser la compréhension des prix des denrées alimentaires et des fruits & légumes en Nouvelle-Calédonie.',
    methodology: 'Extraction et nettoyage de séries temporelles de prix, modélisation avec Pandas, conception de visualisations interactives avec Plotly et déploiement cloud via Streamlit Community Cloud.',
    techs: ['Python', 'Streamlit', 'Plotly', 'Pandas', 'Open Data', 'Data Storytelling'],
    liveDemo: 'https://pacificdatavizchallenges-tchek.streamlit.app/',
    pdfLink: null,
    htmlLink: null
  },
  globalwarming: {
    title: 'Global Warming & Prédictions Machine Learning 2050',
    badge: 'Machine Learning & Climat',
    image: 'src/img/co2_terre.jpg',
    summary: 'Projet de modélisation prédictive d\'anomalies climatiques mondiales développé chez Liora en partenariat avec Mines Paris PSL. Analyse des corrélations CO2/température et projection des tendances jusqu\'en 2050.',
    methodology: 'Modèles de régression linéaire avancée, séries temporelles SARIMA et Random Forest Regressor pour prédire l\'évolution des températures mondiales selon différents scénarios d\'émissions.',
    techs: ['Python', 'Scikit-Learn', 'Streamlit', 'Time Series', 'Seaborn', 'Machine Learning'],
    liveDemo: 'https://global-warming.streamlit.app/',
    pdfLink: null,
    htmlLink: null
  },
  chatgpt: {
    title: 'Analyse d\'Avis et Sentiment Mining sur ChatGPT',
    badge: 'NLP & Fouille de Textes',
    image: 'src/docs/wordcloud.png',
    summary: 'Étude d\'opinion approfondie sur la réception et les usages de ChatGPT à partir de données textuelles massives. Extraction des thématiques clés et analyse des sentiments positifs/négatifs.',
    methodology: 'Tokenisation, lemmatisation avec NLTK et SpaCy, vectorisation TF-IDF, modélisation de sujets (Topic Modeling LDA) et génération de nuages de mots pondérés.',
    techs: ['Python', 'NLP', 'NLTK', 'SpaCy', 'Topic Modeling', 'WordCloud', 'Text Mining'],
    liveDemo: null,
    pdfLink: 'src/docs/Analyse d\'avis ChatGPT.pdf',
    htmlLink: 'src/docs/Analyse d\'avis ChatGPT.html'
  },
  brevets: {
    title: 'Cartographie et Analyse des Déposants de Brevets',
    badge: 'Veille Technologique & WIPO',
    image: 'src/img/matheo-analyzer.png',
    summary: 'Rapport stratégique d\'intelligence économique et d\'analyse bibliométrique de la propriété intellectuelle. Identification des acteurs leaders, réseaux de co-dépôts et tendances d\'innovation.',
    methodology: 'Interrogation des bases WIPO / INPI / Google Patents, traitement des codes CIB (Classification Internationale des Brevets), cartographie des réseaux d\'acteurs avec Gephi.',
    techs: ['Veille Stratégique', 'WIPO Patents', 'Gephi', 'Bibliométrie', 'Analyse Réseaux', 'Google Patents'],
    liveDemo: null,
    pdfLink: 'src/docs/Deposant_brevets.pdf',
    htmlLink: 'src/docs/Deposant_brevets.html'
  },
  worldpop: {
    title: 'World Population Analytics & Tendances Démographiques',
    badge: 'Analyse Statistique Globale',
    image: 'src/img/logo_principal_HB.png',
    summary: 'Exploration statistique multidimensionnelle de la dynamique démographique mondiale sur les cinq dernières décennies, avec projections comparatives par continent et pays.',
    methodology: 'Analyses descriptives univariées et bivariées, corrélations espérance de vie / PIB / taux de fécondité, visualisations infographiques interactives.',
    techs: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'Statistiques Descriptives'],
    liveDemo: null,
    pdfLink: 'src/docs/World Population Analysis.pdf',
    htmlLink: 'src/docs/World Population Analysis.html'
  },
  qrcode: {
    title: 'Générateur de QR Code Sécurisé',
    badge: 'Sécurité & Utilitaires Data',
    image: 'src/docs/qrcode.png',
    summary: 'Outil de génération dynamique et vérification de QR codes cryptés pour l\'authentification sécurisée de documents et de données confidentielles.',
    methodology: 'Génération de matrices QR dynamiques, hachage SHA-256 des métadonnées pour certifier l\'authenticité et éviter toute falsification.',
    techs: ['Python', 'Cryptographie', 'QR Code Matrix', 'Sécurité de données'],
    liveDemo: null,
    pdfLink: 'src/docs/Generer_un_Qr_Code_securise.pdf',
    htmlLink: 'src/docs/Generer_un_Qr_Code_securise.html'
  }
};

function initProjectModal() {
  const modalOverlay = document.getElementById('project-modal');
  const modalBody = document.getElementById('modal-body-content');
  const modalClose = document.getElementById('modal-close-btn');
  const detailButtons = document.querySelectorAll('.open-project-modal-btn');

  if (!modalOverlay || !modalBody) return;

  detailButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const projectKey = btn.dataset.project;
      const data = projectsDatabase[projectKey];
      if (!data) return;

      let linksHtml = '';
      if (data.liveDemo) {
        linksHtml += `<a href="${data.liveDemo}" target="_blank" rel="noopener" class="btn btn-primary"><i class="fa-solid fa-arrow-up-right-from-square"></i> Démo Live</a> `;
      }
      if (data.htmlLink) {
        linksHtml += `<a href="${data.htmlLink}" target="_blank" class="btn btn-secondary"><i class="fa-solid fa-code"></i> Voir rapport HTML</a> `;
      }
      if (data.pdfLink) {
        linksHtml += `<a href="${data.pdfLink}" target="_blank" download class="btn btn-outline"><i class="fa-solid fa-file-pdf"></i> Télécharger PDF</a> `;
      }

      const tagsHtml = data.techs.map(t => `<span class="pill-tag">${t}</span>`).join(' ');

      modalBody.innerHTML = `
        <div style="margin-bottom: 1.5rem;">
          <span class="section-tag" style="margin-bottom: 0.5rem;">${data.badge}</span>
          <h2 style="font-size: 1.8rem; margin-top: 0.5rem; margin-bottom: 1rem;">${data.title}</h2>
          <div style="background: rgba(0,0,0,0.2); border-radius: 12px; padding: 1.25rem; display: flex; align-items: center; justify-content: center; margin-bottom: 1.5rem;">
            <img src="${data.image}" alt="${data.title}" style="max-height: 180px; object-fit: contain; border-radius: 8px;">
          </div>
          <h4 style="font-size: 1.1rem; color: var(--accent-cyan); margin-bottom: 0.4rem;"><i class="fa-solid fa-circle-info"></i> Présentation</h4>
          <p style="color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.25rem;">${data.summary}</p>
          <h4 style="font-size: 1.1rem; color: var(--accent-cyan); margin-bottom: 0.4rem;"><i class="fa-solid fa-gears"></i> Méthodologie & Approche</h4>
          <p style="color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.5rem;">${data.methodology}</p>
          <h4 style="font-size: 1.1rem; color: var(--accent-cyan); margin-bottom: 0.6rem;"><i class="fa-solid fa-microchip"></i> Technologies & Outils</h4>
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 2rem;">${tagsHtml}</div>
          <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">${linksHtml}</div>
        </div>
      `;

      modalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  modalClose?.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });
}

/* ===================================================================
   8. CONTACT FORM & CLIPBOARD COPY
   =================================================================== */
function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  const copyEmailBtn = document.getElementById('copy-email-btn');

  // Copy email to clipboard
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = 'brunelt7@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        showToast('Adresse email copiée dans le presse-papier !', 'success');
        const originalText = copyEmailBtn.innerHTML;
        copyEmailBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copié !';
        setTimeout(() => {
          copyEmailBtn.innerHTML = originalText;
        }, 2500);
      }).catch(() => {
        showToast('brunelt7@gmail.com', 'info');
      });
    });
  }

  // Interactive form send
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('contact-name')?.value.trim();
      const email = document.getElementById('contact-email')?.value.trim();
      const subject = document.getElementById('contact-subject')?.value.trim();
      const message = document.getElementById('contact-message')?.value.trim();

      if (!name || !email || !message) {
        showToast('Veuillez remplir tous les champs obligatoires.', 'warning');
        return;
      }

      // Construct mailto link
      const mailtoUrl = `mailto:brunelt7@gmail.com?subject=${encodeURIComponent(subject || 'Prise de contact via Portfolio')}&body=${encodeURIComponent(`Nom: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;

      // Open mail client
      window.location.href = mailtoUrl;

      showToast('Votre client de messagerie s\'ouvre avec votre message pré-rempli !', 'success');
      contactForm.reset();
    });
  }
}

function showToast(message, type = 'success') {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  const icon = type === 'warning' ? 'fa-triangle-exclamation' : type === 'info' ? 'fa-circle-info' : 'fa-circle-check';
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

/* ===================================================================
   9. BACK TO TOP BUTTON
   =================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top-btn');
  if (!backToTopBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ===================================================================
   10. SCROLL REVEAL & PROGRESS BAR ANIMATIONS
   =================================================================== */
function initScrollAnimations() {
  const progressBars = document.querySelectorAll('.skill-progress-fill');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const targetWidth = fill.dataset.progress || '80%';
        fill.style.width = targetWidth;
      }
    });
  }, { threshold: 0.1 });

  progressBars.forEach(bar => observer.observe(bar));
}

/* ===================================================================
   11. METRICS COUNTER ANIMATION
   =================================================================== */
function initCounters() {
  const counterElements = document.querySelectorAll('.metric-num[data-target]');
  if (!counterElements.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        let count = 0;
        const duration = 1500;
        const stepTime = 30;
        const increment = target / (duration / stepTime);

        const timer = setInterval(() => {
          count += increment;
          if (count >= target) {
            el.textContent = `${prefix}${target}${suffix}`;
            clearInterval(timer);
          } else {
            el.textContent = `${prefix}${Math.floor(count)}${suffix}`;
          }
        }, stepTime);

        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counterElements.forEach(el => observer.observe(el));
}

/* ===================================================================
   12. INTERACTIVE CYBORG ROBOT REVEAL ON AVATAR HOVER
   =================================================================== */
function initRobotAvatarReveal() {
  const avatarWrapper = document.getElementById('avatar-interactive');
  if (!avatarWrapper) return;

  function updateReveal(clientX, clientY) {
    const rect = avatarWrapper.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    avatarWrapper.style.setProperty('--reveal-x', `${x}px`);
    avatarWrapper.style.setProperty('--reveal-y', `${y}px`);
    avatarWrapper.style.setProperty('--reveal-radius', '68px');
    avatarWrapper.style.setProperty('--lens-scale', '1');
    avatarWrapper.classList.add('is-scanning');
  }

  function resetReveal() {
    avatarWrapper.style.setProperty('--reveal-radius', '0px');
    avatarWrapper.style.setProperty('--lens-scale', '0');
    avatarWrapper.classList.remove('is-scanning');
  }

  avatarWrapper.addEventListener('mousemove', (e) => {
    updateReveal(e.clientX, e.clientY);
  });

  avatarWrapper.addEventListener('mouseenter', (e) => {
    updateReveal(e.clientX, e.clientY);
  });

  avatarWrapper.addEventListener('mouseleave', () => {
    resetReveal();
  });

  // Touch Support for mobile devices / tablets
  avatarWrapper.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      updateReveal(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  avatarWrapper.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      updateReveal(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  avatarWrapper.addEventListener('touchend', () => {
    resetReveal();
  });
}

/* ===================================================================
   13. DYNAMIC CARD SPOTLIGHT MOUSE GLOW
   =================================================================== */
function initCardSpotlightGlow() {
  const cards = document.querySelectorAll('.glass-card, .metric-card, .tech-logo-card, .project-card, .pillar-item');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--card-x', `${x}px`);
      card.style.setProperty('--card-y', `${y}px`);
    });
  });
}

/* ===================================================================
   Menu « Formations » : reste ouvert le temps d'atteindre une carte,
   et s'ouvre aussi au clic (clavier, tablette)
   =================================================================== */
function initNavDropdown() {
  document.querySelectorAll('.nav-dropdown').forEach((dd) => {
    const trigger = dd.querySelector('.nav-dropdown-trigger');
    let closeTimer = null;
    const open = () => { if (dd.classList.contains('force-closed')) return; clearTimeout(closeTimer); dd.classList.add('open'); trigger?.setAttribute('aria-expanded', 'true'); };
    const close = () => { dd.classList.remove('open'); trigger?.setAttribute('aria-expanded', 'false'); };
    dd.addEventListener('mouseenter', open);
    dd.addEventListener('mouseleave', () => { closeTimer = setTimeout(close, 350); });
    // sur écran tactile, le premier toucher ouvre le menu au lieu de quitter la page
    trigger?.addEventListener('click', (e) => {
      if (!window.matchMedia('(hover: none)').matches) return;
      e.preventDefault();
      dd.classList.contains('open') ? close() : open();
    });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) close(); });
    // après un choix dans le menu, il se referme même si la souris est encore dessus
    dd.querySelectorAll('.nav-dropdown-menu a').forEach((a) => a.addEventListener('click', () => {
      close();
      dd.classList.add('force-closed');
      dd.addEventListener('mouseleave', () => dd.classList.remove('force-closed'), { once: true });
    }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  });
}

/* ===================================================================
   Lien « Autres certifications » : ouvre l'onglet
   « Certifications & Titres » du parcours et y descend
   =================================================================== */
function openCertificationsTab() {
  const btn = document.querySelector('.timeline-tab-btn[data-target="timeline-certifs"]');
  if (!btn) return;
  btn.click();
  document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function initCertificationsLink() {
  document.querySelectorAll('a[href$="#certifications"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (!document.querySelector('.timeline-tab-btn[data-target="timeline-certifs"]')) return;
      e.preventDefault();
      document.getElementById('mobile-nav')?.classList.remove('open');
      document.querySelectorAll('.nav-dropdown').forEach((d) => {
        d.classList.remove('open');
        // le menu se referme même si la souris est encore dessus
        d.classList.add('force-closed');
        d.addEventListener('mouseleave', () => d.classList.remove('force-closed'), { once: true });
      });
      history.replaceState(null, '', '#certifications');
      openCertificationsTab();
    });
  });
  if (location.hash === '#certifications') setTimeout(openCertificationsTab, 150);
}

/* ===================================================================
   Affiches : « Voir le poster » ouvre l'image en grand sur la page
   =================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('poster-lightbox');
  if (!box || typeof box.showModal !== 'function') return; // sinon, le lien ouvre simplement l'image
  const img = box.querySelector('img');
  document.querySelectorAll('a[data-lightbox]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      img.src = a.getAttribute('href');
      img.alt = a.querySelector('img')?.alt || 'Affiche agrandie';
      box.showModal();
    });
  });
  box.querySelector('.poster-lightbox-close').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
});
