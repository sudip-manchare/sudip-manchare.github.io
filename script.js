/* =============================================================
   script.js — Sudip Manchare Portfolio
   Vanilla JS only. No build tools. Loaded with `defer`.
   ============================================================= */
'use strict';

/* ------------------------------------------------------------------
   0. HELPERS & CONSTANTS
------------------------------------------------------------------ */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const docEl = document.documentElement;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const EMAIL      = 'sudip.manchare@gmail.com';
const RESUME_URL = 'https://www.rezume.so/sudip';
const LINKS = {
  github:   'https://github.com/sudip-manchare',
  linkedin: 'https://linkedin.com/in/sudipmanchare',
  x:        'https://x.com/su66399'
};

const toastEl = $('#toast');
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2000);
}

async function copyText(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(msg);
    return true;
  } catch {
    return false;
  }
}

function copyEmail() {
  copyText(EMAIL, 'Email copied ✓').then((ok) => { if (!ok) location.href = `mailto:${EMAIL}`; });
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

// Show "Ctrl" instead of "⌘" outside Apple platforms
if (!isMac) $$('[data-mod]').forEach((k) => { k.textContent = 'Ctrl'; });


/* ------------------------------------------------------------------
   1. THEME — dark-first, circular reveal via View Transitions
------------------------------------------------------------------ */
const themeMeta = $('meta[name="color-scheme"]');
const themeBtn  = $('#theme-toggle');

function setTheme(theme) {
  docEl.dataset.theme = theme;
  if (themeMeta) themeMeta.content = theme;
}

function toggleTheme(origin) {
  const next = docEl.dataset.theme === 'light' ? 'dark' : 'light';
  const swap = () => {
    setTheme(next);
    localStorage.setItem('color-scheme', next);
  };

  if (!document.startViewTransition || reducedMotion()) {
    swap();
    loadParticles();
    return;
  }

  const rect = (origin ?? themeBtn).getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  docEl.classList.add('vt-theme');
  const transition = document.startViewTransition(swap);
  transition.ready.then(() => {
    docEl.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  });
  transition.finished.finally(() => {
    docEl.classList.remove('vt-theme');
    loadParticles();
  });
}

themeBtn?.addEventListener('click', () => toggleTheme(themeBtn));

// Keep other open tabs in sync
addEventListener('storage', (e) => {
  if (e.key === 'color-scheme') {
    setTheme(e.newValue || 'dark');
    loadParticles();
  }
});


/* ------------------------------------------------------------------
   2. PARTICLES — theme-aware neural net, pauses off-screen
------------------------------------------------------------------ */
const heroSection = $('#home');
let particles = null;
let heroVisible = true;

function loadParticles() {
  if (typeof tsParticles === 'undefined') return;
  const css = getComputedStyle(docEl);
  const primary = css.getPropertyValue('--primary').trim() || '#3b82f6';
  const accent  = css.getPropertyValue('--accent').trim()  || '#10b981';

  tsParticles.load('particle-canvas', {
    fullScreen: { enable: false },
    background: { color: 'transparent' },
    fpsLimit: 60,
    detectRetina: true,
    particles: {
      number: { value: 50, density: { enable: true, area: 900 }, limit: 80 },
      color: { value: [primary, accent] },
      shape: { type: 'circle' },
      opacity: { value: { min: 0.2, max: 0.6 } },
      size: { value: { min: 1, max: 3 } },
      links: { enable: true, distance: 130, color: primary, opacity: 0.22, width: 1 },
      move: { enable: !reducedMotion(), speed: 0.6, direction: 'none', random: true, outModes: { default: 'bounce' } }
    },
    interactivity: {
      detectsOn: 'parent',
      events: {
        onHover: { enable: true, mode: 'grab' },
        onClick: { enable: true, mode: 'push' },
        resize: true
      },
      modes: {
        grab: { distance: 150, links: { opacity: 0.5 } },
        push: { quantity: 3 }
      }
    }
  }).then((container) => {
    particles = container;
    if (!heroVisible) particles?.pause();
  }).catch(() => { /* canvas just stays empty */ });
}

loadParticles();

if (heroSection) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    heroVisible ? particles?.play() : particles?.pause();
  }, { rootMargin: '100px' }).observe(heroSection);
}


/* ------------------------------------------------------------------
   3. AGENT TERMINAL — pre-written answers, streamed token-by-token
   Segments: {t} text, {b} bold, {a, href, ext} link, {copy} email chip
------------------------------------------------------------------ */
const AGENT = [
  {
    q: 'whoami',
    tool: 'reading profile.md',
    a: [
      { b: 'Sudip Manchare' },
      { t: ' — AI software engineer, MEng CS @ Virginia Tech Innovation Campus, Alexandria VA (GPA 3.95). Ex-Mindsprint, where I shipped ' },
      { b: '6 production AI systems' }, { t: ' to ' }, { b: '4,000+ users' },
      { t: '.\nPick a question below ↓' }
    ]
  },
  {
    q: 'what have you shipped?',
    tool: 'retrieving from experience.db',
    a: [
      { t: '→ GenAI portal serving ' }, { b: '4,000+ users' },
      { t: '\n→ RAG + predictive analytics: ' }, { b: '−80% reporting time' },
      { t: '\n→ LLM CV ranker: ' }, { b: '1,000+ CVs per role' },
      { t: '\n→ Truck re-ID that cut fraud ' }, { b: '70%+' },
      { t: '\n→ RAG + voice agents for VT\'s ' }, { b: '31,000+ undergrads' },
      { t: '\nMore under ' }, { a: 'experience', href: '#experience' }, { t: '.' }
    ]
  },
  {
    q: 'hackathon wins',
    tool: 'querying awards index',
    a: [
      { t: '🥇 ' }, { b: '1st of 500+' }, { t: ' at VTHacks 14 ($3K) — FalsePay' },
      { t: '\n🏆 Best Use of DigitalOcean — HackFax × PatriotHacks' },
      { t: '\n🚀 Top-10 finalist — LandingAI × AWS Financial AI Hackathon (NYC)' },
      { t: '\n🎯 Finalist — Cursor DC AI Hackathon' },
      { t: '\nSee ' }, { a: 'projects', href: '#projects' }, { t: '.' }
    ]
  },
  {
    q: 'current stack',
    tool: 'parsing skills.json',
    a: [
      { b: 'Python · FastAPI · LangGraph · RAG/ChromaDB · Gemini/OpenAI · Next.js/TS · Docker/K8s · Azure/GCP/AWS' },
      { t: '\nFull list in ' }, { a: 'skills.json', href: '#skills' }, { t: '.' }
    ]
  },
  {
    q: 'are you hiring-ready?',
    tool: 'checking availability',
    a: [
      { b: 'Yes' }, { t: ' — open to full-time AI / SWE roles from ' }, { b: 'June 2027' }, { t: '.\n' },
      { a: 'résumé ↗', href: RESUME_URL, ext: true }, { t: ' · ' },
      { copy: true }, { t: ' · ' },
      { a: 'linkedin ↗', href: LINKS.linkedin, ext: true }
    ]
  }
];

const SPINNER = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const agentLog     = $('#agent-log');
const agentPrompts = $('#agent-prompts');
const agentTyping  = $('#agent-typing');
let agentBusy = false;

function scrollLog() { agentLog.scrollTop = agentLog.scrollHeight; }

function makeSegment(seg) {
  if (seg.b != null) { const n = el('strong'); return { node: n, target: n, text: seg.b }; }
  if (seg.a != null) {
    const n = el('a');
    n.href = seg.href;
    if (seg.ext) { n.target = '_blank'; n.rel = 'noopener'; }
    return { node: n, target: n, text: seg.a };
  }
  if (seg.copy) {
    const n = el('button', 'agent-copy', EMAIL);
    n.type = 'button';
    n.title = 'Copy email';
    n.addEventListener('click', copyEmail);
    return { node: n, target: null, text: '' };
  }
  const n = document.createTextNode('');
  return { node: n, target: n, text: seg.t };
}

async function streamSegments(container, segments, instant) {
  const cursor = el('span', 'agent-cursor');
  container.append(cursor);
  for (const seg of segments) {
    const { node, target, text } = makeSegment(seg);
    container.insertBefore(node, cursor);
    if (!target) continue;
    if (instant) { target.textContent = text; continue; }
    const tokens = text.match(/\S+\s*|\s+/g) || [];
    let acc = '';
    for (const tok of tokens) {
      acc += tok;
      target.textContent = acc;
      scrollLog();
      await sleep(18 + Math.random() * 10);
    }
  }
  cursor.remove();
  scrollLog();
}

function setPromptsDisabled(disabled) {
  AGENT.forEach((p) => { if (p.btn) p.btn.disabled = disabled; });
}

async function runPrompt(prompt) {
  if (agentBusy || !agentLog) return;
  agentBusy = true;
  setPromptsDisabled(true);
  const instant = reducedMotion();

  if (!instant) {
    for (let i = 1; i <= prompt.q.length; i++) {
      agentTyping.textContent = prompt.q.slice(0, i);
      await sleep(32);
    }
    await sleep(160);
  }
  agentTyping.textContent = '';

  const question = el('p', 'agent-line agent-q');
  question.append(el('span', 'agent-prompt-sym', '❯'), prompt.q);
  agentLog.append(question);
  scrollLog();

  if (!instant) {
    const tool = el('p', 'agent-line agent-tool');
    const spin = el('span', 'agent-spin', SPINNER[0]);
    tool.append(spin, `${prompt.tool}…`);
    agentLog.append(tool);
    scrollLog();
    let frame = 0;
    const timer = setInterval(() => { spin.textContent = SPINNER[++frame % SPINNER.length]; }, 80);
    await sleep(700);
    clearInterval(timer);
    spin.className = 'agent-done';
    spin.textContent = '✓';
  }

  const answer = el('p', 'agent-line agent-a');
  agentLog.append(answer);
  await streamSegments(answer, prompt.a, instant);

  prompt.btn?.classList.add('is-asked');
  agentBusy = false;
  setPromptsDisabled(false);
}

async function askAgent(prompt) {
  scrollToId('home');
  await sleep(reducedMotion() ? 0 : 450);
  while (agentBusy) await sleep(120);
  runPrompt(prompt);
}

if (agentLog && agentPrompts) {
  AGENT.forEach((prompt) => {
    const btn = el('button', null, prompt.q);
    btn.type = 'button';
    btn.addEventListener('click', () => runPrompt(prompt));
    prompt.btn = btn;
    agentPrompts.append(btn);
  });

  $('#agent-clear')?.addEventListener('click', () => {
    if (!agentBusy) agentLog.replaceChildren();
  });

  setTimeout(() => runPrompt(AGENT[0]), 1100);
}


/* ------------------------------------------------------------------
   4. ACCOLADES MARQUEE — duplicate the track for a seamless loop
------------------------------------------------------------------ */
const accoladesTrack = $('#accolades-list');
if (accoladesTrack && !reducedMotion()) {
  $$('li', accoladesTrack).forEach((chip) => {
    const clone = chip.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    accoladesTrack.append(clone);
  });
  accoladesTrack.parentElement.classList.add('is-animated');
}


/* ------------------------------------------------------------------
   5. PROJECTS — filters w/ counts, show-more, details dialog, deep links
------------------------------------------------------------------ */
const projectsGrid = $('#projects-grid');
const projectCards = $$('.project-card', projectsGrid);
const filterBtns   = $$('.filter-btn');
const moreBtn      = $('#projects-more');
const INITIAL_VISIBLE = 9;
let projectsExpanded = false;
let currentFilter = 'all';

const inCategory = (card, filter) => filter === 'all' || card.dataset.category.split(' ').includes(filter);
const projectTitle = (card) => $('.project-title', card).textContent.replace(/\s+/g, ' ').trim();

function withViewTransition(fn) {
  if (document.startViewTransition && !reducedMotion()) document.startViewTransition(fn);
  else fn();
}

function applyFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  projectCards.forEach((card) => { card.hidden = !inCategory(card, filter); });
  const collapsed = filter === 'all' && !projectsExpanded;
  projectsGrid.classList.toggle('is-collapsed', collapsed);
  if (moreBtn) moreBtn.hidden = !collapsed;
}

projectCards.forEach((card, i) => {
  card.style.viewTransitionName = `project-${i}`;
  if (i >= INITIAL_VISIBLE) card.classList.add('is-extra');
});

filterBtns.forEach((btn) => {
  const count = projectCards.filter((c) => inCategory(c, btn.dataset.filter)).length;
  btn.append(el('span', 'filter-count', String(count)));
  btn.addEventListener('click', () => withViewTransition(() => applyFilter(btn.dataset.filter)));
});

if (moreBtn) {
  moreBtn.textContent = `Show ${projectCards.length - INITIAL_VISIBLE} more`;
  moreBtn.addEventListener('click', () => {
    withViewTransition(() => {
      projectsExpanded = true;
      applyFilter(currentFilter);
    });
    $('.project-more', projectCards[INITIAL_VISIBLE])?.focus({ preventScroll: true });
  });
}

applyFilter('all');

// Details dialog
const projectDialog = $('#project-dialog');
let projectReturnFocus = null;

function openProject(card, updateHash = true) {
  if (!projectDialog || !card) return;
  if (!projectDialog.open) projectReturnFocus = document.activeElement;
  $('#project-dialog-title').textContent = projectTitle(card);
  const badge = $('.award-badge', card);
  $('#project-dialog-badge').replaceChildren(...(badge ? [badge.cloneNode(true)] : []));
  $('#project-dialog-body').replaceChildren($('template.project-details', card).content.cloneNode(true));
  $('#project-dialog-links').replaceChildren(...$$('.project-link', card).map((a) => a.cloneNode(true)));
  if (!projectDialog.open) projectDialog.showModal();
  projectDialog.scrollTop = 0;
  if (updateHash) history.replaceState(null, '', `#${card.id}`);
}

projectsGrid?.addEventListener('click', (e) => {
  const btn = e.target.closest('.project-more');
  if (btn) openProject(btn.closest('.project-card'));
});

projectDialog?.addEventListener('click', (e) => {
  if (e.target === projectDialog || e.target.closest('[data-close]')) projectDialog.close();
});

projectDialog?.addEventListener('close', () => {
  if (location.hash.startsWith('#project-')) history.replaceState(null, '', location.pathname + location.search);
  projectReturnFocus?.focus?.({ preventScroll: true });
  projectReturnFocus = null;
});

function openProjectFromHash() {
  if (!location.hash.startsWith('#project-')) return;
  const card = document.getElementById(location.hash.slice(1));
  if (!card?.classList.contains('project-card')) return;
  if (card.classList.contains('is-extra') && !projectsExpanded) {
    projectsExpanded = true;
    applyFilter(currentFilter);
  }
  if (card.hidden) applyFilter('all');
  card.scrollIntoView({ block: 'center' });
  openProject(card, false);
}

openProjectFromHash();
addEventListener('hashchange', openProjectFromHash);


/* ------------------------------------------------------------------
   6. NAV — scroll state, scroll-spy, mobile menu, progress fallback
------------------------------------------------------------------ */
const navbar   = $('#navbar');
const progress = $('.scroll-progress');
const progressNeedsJS = !CSS.supports('animation-timeline: scroll()');
let scrollTicking = false;

function onScroll() {
  navbar?.classList.toggle('scrolled', scrollY > 8);
  if (progressNeedsJS && progress) {
    const max = docEl.scrollHeight - innerHeight;
    progress.style.setProperty('--progress', max > 0 ? String(scrollY / max) : '0');
  }
  scrollTicking = false;
}

addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();

// Scroll-spy
const spyLinks = $$('.nav-links a[href^="#"]');
const spyObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    spyLinks.forEach((a) => {
      if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main > section[id]').forEach((s) => spyObserver.observe(s));

// Mobile menu
const menuBtn  = $('.menu-btn');
const navLinks = $('#nav-links');

function setMenu(open) {
  menuBtn?.setAttribute('aria-expanded', String(open));
  navLinks?.classList.toggle('open', open);
}

menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
navLinks?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', (e) => {
  if (navLinks?.classList.contains('open') && !e.target.closest('#navbar')) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks?.classList.contains('open')) {
    setMenu(false);
    menuBtn.focus();
  }
});


/* ------------------------------------------------------------------
   7. REVEAL FALLBACK + TIMELINE DOTS
------------------------------------------------------------------ */
if (!CSS.supports('animation-timeline: view()') || !CSS.supports('animation-range: entry')) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  $$('.reveal').forEach((node) => revealObserver.observe(node));
}

const dotObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-active');
      dotObserver.unobserve(entry.target);
    }
  });
}, { rootMargin: '0px 0px -35% 0px' });
$$('.timeline-item').forEach((item) => dotObserver.observe(item));


/* ------------------------------------------------------------------
   8. STAT COUNTERS — rAF ease-out, respects decimals
------------------------------------------------------------------ */
const statNumbers = $$('.stat-number');

function formatStat(node, value) {
  const decimals = Number(node.dataset.decimals) || 0;
  return value.toFixed(decimals) + (node.dataset.suffix || '');
}

function countUp(node) {
  const target = parseFloat(node.dataset.target) || 0;
  const start = performance.now();
  const duration = 1400;
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    node.textContent = formatStat(node, target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if (statNumbers.length && !reducedMotion()) {
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  statNumbers.forEach((node) => {
    node.textContent = formatStat(node, 0);
    statObserver.observe(node);
  });
}


/* ------------------------------------------------------------------
   9. SPOTLIGHT — cursor-follow glow on .spotlight cards
------------------------------------------------------------------ */
if (matchMedia('(hover: hover)').matches) {
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.spotlight');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });
}


/* ------------------------------------------------------------------
   10. COMMAND PALETTE — ⌘K / Ctrl+K
------------------------------------------------------------------ */
const cmdk      = $('#cmdk');
const cmdkInput = $('#cmdk-input');
const cmdkList  = $('#cmdk-list');
const capitalize = (s) => s[0].toUpperCase() + s.slice(1);

const COMMANDS = [
  ...['home', 'about', 'experience', 'projects', 'skills', 'contact'].map((id) => ({
    group: 'Navigate', icon: '#', label: `Go to ${capitalize(id)}`, keys: id === 'about' ? 'education leadership' : id,
    run: () => scrollToId(id)
  })),
  ...projectCards.map((card) => ({
    group: 'Projects', icon: '◆', label: `Open: ${projectTitle(card)}`,
    keys: `${card.dataset.category} project ${$('.tech-stack', card)?.textContent ?? ''}`,
    run: () => openProject(card)
  })),
  ...AGENT.map((prompt) => ({
    group: 'Ask the agent', icon: '❯', label: prompt.q, keys: 'agent ask terminal',
    run: () => askAgent(prompt)
  })),
  { group: 'Actions', icon: '@', label: 'Copy email', keys: 'contact mail', hint: EMAIL, run: copyEmail },
  { group: 'Actions', icon: '◐', label: 'Toggle theme', keys: 'dark light mode', run: () => toggleTheme() },
  { group: 'Actions', icon: '↗', label: 'Open résumé', keys: 'resume cv', hint: 'rezume.so', run: () => open(RESUME_URL, '_blank', 'noopener') },
  { group: 'Actions', icon: '↗', label: 'GitHub', keys: 'code repos', hint: 'sudip-manchare', run: () => open(LINKS.github, '_blank', 'noopener') },
  { group: 'Actions', icon: '↗', label: 'LinkedIn', keys: 'social', hint: 'sudipmanchare', run: () => open(LINKS.linkedin, '_blank', 'noopener') },
  { group: 'Actions', icon: '↗', label: 'X / Twitter', keys: 'social', hint: '@su66399', run: () => open(LINKS.x, '_blank', 'noopener') }
];

// Subsequence match: returns matched indices or null
function fuzzy(query, str) {
  const s = str.toLowerCase();
  const idx = [];
  let j = 0;
  for (let i = 0; i < s.length && j < query.length; i++) {
    if (s[i] === query[j]) { idx.push(i); j++; }
  }
  return j === query.length ? idx : null;
}

function highlight(label, indices) {
  const frag = document.createDocumentFragment();
  const set = new Set(indices);
  let buf = '';
  let marked = false;
  const flush = () => {
    if (!buf) return;
    frag.append(marked ? el('mark', null, buf) : buf);
    buf = '';
  };
  [...label].forEach((ch, i) => {
    const m = set.has(i);
    if (m !== marked) { flush(); marked = m; }
    buf += ch;
  });
  flush();
  return frag;
}

let cmdkItems = [];
let cmdkActive = 0;
let cmdkReturnFocus = null;

function setCmdkActive(i) {
  if (!cmdkItems.length) {
    cmdkInput.removeAttribute('aria-activedescendant');
    return;
  }
  cmdkActive = (i + cmdkItems.length) % cmdkItems.length;
  cmdkItems.forEach((item, j) => item.el.setAttribute('aria-selected', String(j === cmdkActive)));
  const current = cmdkItems[cmdkActive].el;
  cmdkInput.setAttribute('aria-activedescendant', current.id);
  current.scrollIntoView({ block: 'nearest' });
}

function renderCmdk() {
  const query = cmdkInput.value.trim().toLowerCase();
  cmdkItems = [];
  cmdkList.replaceChildren();
  let group = null;

  COMMANDS.forEach((cmd) => {
    let indices = [];
    if (query) {
      indices = fuzzy(query, cmd.label);
      if (!indices && !cmd.keys.toLowerCase().includes(query)) return;
      indices = indices || [];
    }
    if (cmd.group !== group) {
      group = cmd.group;
      const heading = el('li', 'cmdk-group', group);
      heading.setAttribute('role', 'presentation');
      cmdkList.append(heading);
    }
    const index = cmdkItems.length;
    const item = el('li', 'cmdk-item');
    item.id = `cmdk-item-${index}`;
    item.setAttribute('role', 'option');
    const label = el('span');
    label.append(highlight(cmd.label, indices));
    item.append(el('span', 'cmdk-item-icon', cmd.icon), label);
    if (cmd.hint) item.append(el('span', 'cmdk-item-hint', cmd.hint));
    item.addEventListener('click', () => runCmdk(index));
    item.addEventListener('pointermove', () => { if (cmdkActive !== index) setCmdkActive(index); });
    cmdkItems.push({ cmd, el: item });
    cmdkList.append(item);
  });

  if (!cmdkItems.length) cmdkList.append(el('li', 'cmdk-empty', 'No results — try "projects"'));
  setCmdkActive(0);
}

function openCmdk() {
  if (!cmdk || cmdk.open) return;
  cmdkReturnFocus = document.activeElement;
  cmdkInput.value = '';
  renderCmdk();
  cmdk.showModal();
  cmdkInput.focus();
}

function runCmdk(index) {
  const item = cmdkItems[index];
  if (!item) return;
  cmdk.close();
  item.cmd.run();
}

$('#cmdk-open')?.addEventListener('click', openCmdk);
cmdkInput?.addEventListener('input', renderCmdk);
cmdkInput?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); setCmdkActive(cmdkActive + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); setCmdkActive(cmdkActive - 1); }
  else if (e.key === 'Enter') { e.preventDefault(); runCmdk(cmdkActive); }
});
cmdk?.addEventListener('click', (e) => { if (e.target === cmdk) cmdk.close(); });
// Handle Esc explicitly: the native dialog cancel can be swallowed (e.g. after a keyboard-shortcut open)
[cmdk, projectDialog].forEach((dialog) => dialog?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    dialog.close();
  }
}));
cmdk?.addEventListener('close', () => {
  cmdkReturnFocus?.focus?.({ preventScroll: true });
  cmdkReturnFocus = null;
});

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdk?.open ? cmdk.close() : openCmdk();
  }
});


/* ------------------------------------------------------------------
   11. COPY BUTTONS + FOOTER YEAR
------------------------------------------------------------------ */
$$('[data-copy-email]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (!navigator.clipboard) return; // fall back to mailto:
    e.preventDefault();
    copyEmail();
  });
});

$('#skills-copy')?.addEventListener('click', () => {
  const json = $$('#skills-code .ln')
    .filter((line) => !line.textContent.trim().startsWith('//'))
    .map((line) => (line.classList.contains('i1') ? '  ' : '') + line.textContent)
    .join('\n');
  copyText(json, 'skills.json copied ✓');
});

const yearEl = $('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
