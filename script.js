/* =============================================================
   script.js — Sudip Manchare Portfolio
   Vanilla JS only. No jQuery, no build tools.
   ============================================================= */

/* ------------------------------------------------------------------
   1. DARK MODE TOGGLE
   3-state: light | dark | system (stored in localStorage)
   Uses <meta name="color-scheme"> per modern web guidance.
------------------------------------------------------------------ */
const themeMeta = document.querySelector('meta[name="color-scheme"]');
const themeBtn  = document.getElementById('theme-toggle');

function getRenderedScheme() {
  const stored = localStorage.getItem('color-scheme');
  if (stored) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(value) {
  if (themeMeta) themeMeta.content = value;
}

themeBtn?.addEventListener('click', () => {
  const current    = getRenderedScheme();
  const target     = current === 'dark' ? 'light' : 'dark';
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const systemScheme = systemDark ? 'dark' : 'light';

  if (target !== systemScheme) {
    localStorage.setItem('color-scheme', target);
    applyTheme(target);
  } else {
    localStorage.removeItem('color-scheme');
    applyTheme('light dark');
  }
});

// Sync theme across browser tabs
window.addEventListener('storage', (e) => {
  if (e.key === 'color-scheme') {
    applyTheme(e.newValue ?? 'light dark');
  }
});

// Apply persisted preference on page load
(function initTheme() {
  const stored = localStorage.getItem('color-scheme');
  if (stored && themeMeta) themeMeta.content = stored;
})();


/* ------------------------------------------------------------------
   2. PARTICLE CANVAS — NEURAL-NET BACKGROUND
   Uses tsParticles (loaded via CDN). Canvas id="particle-canvas".
   Pauses when hero scrolls out of view to save resources.
------------------------------------------------------------------ */
if (typeof tsParticles !== 'undefined') {
  tsParticles.load('particle-canvas', {
    fullScreen: false,
    background: { color: 'transparent' },
    fpsLimit: 60,
    particles: {
      number: { value: 55, density: { enable: true, area: 900 } },
      color: { value: ['#2563eb', '#10b981', '#60a5fa'] },
      shape: { type: 'circle' },
      opacity: { value: 0.45, random: true },
      size: { value: { min: 1, max: 3.5 } },
      links: {
        enable: true,
        distance: 130,
        color: '#3b82f6',
        opacity: 0.25,
        width: 1
      },
      move: {
        enable: true,
        speed: 0.6,
        direction: 'none',
        random: true,
        outModes: { default: 'bounce' }
      }
    },
    interactivity: {
      events: {
        onHover: { enable: true, mode: 'grab' },
        resize: true
      },
      modes: {
        grab: { distance: 140, links: { opacity: 0.5 } }
      }
    },
    detectRetina: true
  }).catch(() => {
    // Graceful fallback: canvas just stays hidden
  });
}

// Pause/resume canvas when hero section leaves/enters viewport
const heroSection = document.querySelector('.hero');
if (heroSection) {
  const pauseCanvas = () => {
    if (typeof tsParticles !== 'undefined') {
      tsParticles.domItem(0)?.pause?.();
    }
  };
  const resumeCanvas = () => {
    if (typeof tsParticles !== 'undefined') {
      tsParticles.domItem(0)?.play?.();
    }
  };

  if ('contentVisibility' in document.documentElement.style) {
    heroSection.style.contentVisibility = 'auto';
    heroSection.addEventListener('contentvisibilityautostatechange', (e) => {
      e.skipped ? pauseCanvas() : resumeCanvas();
    });
  } else {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => e.isIntersecting ? resumeCanvas() : pauseCanvas());
    }, { rootMargin: '200px' });
    heroObserver.observe(heroSection);
  }
}


/* ------------------------------------------------------------------
   3. TYPING EFFECT — HERO SUBTITLE
   Element id="typed-text". Realistic type/delete cycle.
   Respects prefers-reduced-motion.
------------------------------------------------------------------ */
const typedEl = document.getElementById('typed-text');
if (typedEl) {
  const strings = [
    'AI Software Engineer',
    'Building Agentic AI',
    'Hackathon Champion 🏆',
    'MEng CS @ Virginia Tech'
  ];
  let si = 0, ci = 0, deleting = false;
  const typingSpeed  = 80;
  const deletingSpeed = 40;
  const pauseMs       = 2000;

  // If user prefers reduced motion, just display the first string statically
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typedEl.textContent = strings[0];
  } else {
    function type() {
      const str = strings[si];
      if (!deleting) {
        typedEl.textContent = str.slice(0, ci + 1);
        ci++;
        if (ci === str.length) {
          deleting = true;
          setTimeout(type, pauseMs);
          return;
        }
      } else {
        typedEl.textContent = str.slice(0, ci - 1);
        ci--;
        if (ci === 0) {
          deleting = false;
          si = (si + 1) % strings.length;
        }
      }
      setTimeout(type, deleting ? deletingSpeed : typingSpeed);
    }
    type();
  }
}


/* ------------------------------------------------------------------
   4. ACCOLADES BAR — STAGGER ENTRANCE WITH INTERSECTIONOBSERVER
   Chips animate in with staggered delay when section scrolls into view.
------------------------------------------------------------------ */
const accoladesList = document.getElementById('accolades-list');
if (accoladesList) {
  const chips = accoladesList.querySelectorAll('.accolade-chip');

  // Polyfill --sibling-index CSS custom property if sibling-index() not supported
  if (!CSS.supports('animation-delay: calc(sibling-index() * 0.1s)')) {
    chips.forEach((el, i) => el.style.setProperty('--sibling-index', i + 1));
  }

  const accoladesObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        chips.forEach(chip => chip.classList.add('visible'));
        accoladesObserver.disconnect();
      }
    });
  }, { threshold: 0.2 });

  accoladesObserver.observe(accoladesList);
}


/* ------------------------------------------------------------------
   5. PROJECT FILTER TABS
   Buttons with class .filter-btn, cards with class .project-card.
   Each card's data-category can hold multiple space-separated values.
------------------------------------------------------------------ */
const filterBtns    = document.querySelectorAll('.filter-btn');
const projectCards  = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active / aria state
    filterBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    const filter = btn.dataset.filter;
    projectCards.forEach(card => {
      if (filter === 'all') {
        card.hidden = false;
      } else {
        const cats = card.dataset.category ?? '';
        card.hidden = !cats.split(' ').includes(filter);
      }
    });
  });
});


/* ------------------------------------------------------------------
   6. NAVBAR SCROLL EFFECT
   Adds .scrolled class after 50px to trigger backdrop / shadow styles.
------------------------------------------------------------------ */
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });


/* ------------------------------------------------------------------
   7. SMOOTH SCROLLING FOR NAV LINKS
   Intercepts all in-page anchor clicks.
------------------------------------------------------------------ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ------------------------------------------------------------------
   8. FADE-IN FALLBACK (INTERSECTIONOBSERVER)
   Only activated when scroll-driven animations are NOT supported,
   to avoid double-animating elements that CSS already handles.
------------------------------------------------------------------ */
if (!CSS.supports('animation-timeline: view()') || !CSS.supports('animation-range: entry')) {
  const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));
}


/* ------------------------------------------------------------------
   9. MOBILE MENU TOGGLE
   Hamburger button (.mobile-menu) toggles .nav-links.active.
   Auto-closes when any nav link is clicked.
------------------------------------------------------------------ */
const mobileMenu = document.querySelector('.mobile-menu');
const navLinks   = document.querySelector('.nav-links');

mobileMenu?.addEventListener('click', () => {
  navLinks?.classList.toggle('active');
  mobileMenu.classList.toggle('active');
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks?.classList.remove('active');
    mobileMenu?.classList.remove('active');
  });
});


/* ------------------------------------------------------------------
   10. SCROLL PROGRESS BAR
   Fixed top bar that fills as the user scrolls the page.
   Enhanced with glow shadow and pointer-events: none.
------------------------------------------------------------------ */
const progressBar = document.createElement('div');
progressBar.setAttribute('aria-hidden', 'true');
progressBar.style.cssText = `
  position: fixed;
  top: 0;
  left: 0;
  width: 0%;
  height: 3px;
  background: linear-gradient(90deg, #2563eb, #10b981);
  box-shadow: 0 0 8px rgba(37,99,235,0.6);
  z-index: 9999;
  transition: width 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
  const winScroll = document.documentElement.scrollTop;
  const height    = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled  = height > 0 ? (winScroll / height) * 100 : 0;
  progressBar.style.width = scrolled + '%';
}, { passive: true });


/* ------------------------------------------------------------------
   11. STAT COUNTERS — ABOUT SECTION
   Animates .stat-number elements counting up when they enter view.
   Skipped gracefully if no stat elements exist on the page.
------------------------------------------------------------------ */
const statNumbers = document.querySelectorAll('.stat-number');
if (statNumbers.length > 0) {
  const countUp = (el) => {
    const target   = parseFloat(el.dataset.target ?? el.textContent) || 0;
    const suffix   = el.dataset.suffix ?? '';
    const duration = 1600; // ms
    const steps    = 60;
    const stepTime = duration / steps;
    let current    = 0;
    let frame      = 0;

    const timer = setInterval(() => {
      frame++;
      // Ease-out: fast start, slow finish
      const progress = 1 - Math.pow(1 - frame / steps, 3);
      current = target * progress;
      el.textContent = (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
      if (frame >= steps) {
        clearInterval(timer);
        el.textContent = target + suffix;
      }
    }, stepTime);
  };

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => {
    // Store original value as data-target if not already set
    if (!el.dataset.target) {
      el.dataset.target = parseFloat(el.textContent) || 0;
    }
    statObserver.observe(el);
  });
}
