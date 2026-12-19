/* ============================================
   TUSHAR SHARMA — SDET PORTFOLIO v4 interactions
   Vanilla JS, no dependencies.
   ============================================ */
document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ─── Theme toggle (persisted) ───────────────────────────────
(function theme() {
  const btn = $('#themeToggle');
  const icon = btn.querySelector('i');
  const sync = () => {
    const light = document.documentElement.dataset.theme === 'light';
    icon.className = light ? 'fas fa-moon' : 'fas fa-sun';
    $('meta[name="theme-color"]').content = light ? '#f6f5f1' : '#0b0c0f';
  };
  sync();
  btn.addEventListener('click', toggleTheme);
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  }
  window.toggleTheme = toggleTheme;
})();

// ─── Scroll progress + nav shadow ──────────────────────────
(function scrollUI() {
  const bar = $('.scroll-progress');
  const nav = $('.nav');
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    nav.classList.toggle('scrolled', scrollY > 20);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
})();

// ─── Active section pill in nav ────────────────────────────
(function navPill() {
  const links = $$('.nav-links a');
  const pill = $('.nav-pill');
  const move = (a) => {
    if (!a) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const a = links.find((l) => l.hash === '#' + e.target.id);
      links.forEach((l) => l.classList.toggle('active', l === a));
      move(a);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => io.observe(s));
  addEventListener('resize', () => move($('.nav-links a.active')));
})();

// ─── Mobile menu ───────────────────────────────────────────
(function mobileMenu() {
  const btn = $('#menuBtn');
  const menu = $('#navLinks');
  const set = (open) => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.querySelector('i').className = open ? 'fas fa-xmark' : 'fas fa-bars';
  };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
})();

// ─── Reveal on scroll (staggered) ──────────────────────────
(function reveal() {
  const els = $$('.reveal, .ring');
  // Stagger siblings that share a parent
  const groups = new Map();
  els.forEach((el) => {
    const g = groups.get(el.parentElement) || 0;
    el.style.setProperty('--d', `${Math.min(g, 6) * 0.08}s`);
    groups.set(el.parentElement, g + 1);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el) => io.observe(el));
})();

// ─── Count-up numbers ──────────────────────────────────────
(function counters() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target;
      const target = +el.dataset.count;
      if (reduceMotion) { el.textContent = target; return; }
      const start = performance.now();
      const dur = 1400;
      const step = (t) => {
        const p = Math.min((t - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => io.observe(el));
})();

// ─── Hero rotating phrase ──────────────────────────────────
(function rotator() {
  const el = $('#rotator');
  const phrases = ['testing AI copilots', 'automating with Playwright', 'shipping Appium suites', 'guarding CI/CD pipelines', 'validating LLM output'];
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    el.classList.add('out');
    setTimeout(() => {
      i = (i + 1) % phrases.length;
      el.textContent = phrases[i];
      el.classList.remove('out');
    }, reduceMotion ? 0 : 300);
  }, 2600);
})();

// ─── Signature: animated test runner ───────────────────────
(function runner() {
  const log = $('#runnerLog');
  const bar = $('#runnerProgress');
  const summary = $('#runnerSummary');
  const rerun = $('#rerun');
  const steps = [
    { g: 'describe("Tushar Sharma")' },
    { t: 'writes test plans from scratch', ms: 112 },
    { t: 'builds Playwright + Appium frameworks', ms: 248 },
    { t: 'reaches ~85% regression coverage', ms: 164 },
    { g: 'describe("AI quality")' },
    { t: 'validates LLM output with schema contracts', ms: 301 },
    { t: 'tests guardrails & fallback logic', ms: 187 },
    { g: 'describe("delivery")' },
    { t: 'gates releases in CI/CD', ms: 96 },
    { t: 'is ready for your team', ms: 42 },
  ];
  const total = steps.filter((s) => s.t).length;
  let timer = null;

  function run() {
    clearTimeout(timer);
    log.innerHTML = '';
    bar.style.width = '0%';
    summary.textContent = 'Running…';
    summary.classList.remove('pass');
    let i = 0, passed = 0;

    const next = () => {
      if (i >= steps.length) {
        const secs = (steps.reduce((a, s) => a + (s.ms || 0), 0) / 1000).toFixed(2);
        summary.textContent = `${passed} passed (${secs}s)`;
        summary.classList.add('pass');
        return;
      }
      const s = steps[i++];
      const li = document.createElement('li');
      if (s.g) {
        li.className = 'group';
        li.textContent = s.g;
        log.appendChild(li);
        timer = setTimeout(next, reduceMotion ? 0 : 220);
        return;
      }
      li.className = 'running';
      li.innerHTML = '<span class="mark">●</span><span class="name"></span><span class="ms"></span>';
      li.querySelector('.name').textContent = s.t;
      log.appendChild(li);
      timer = setTimeout(() => {
        li.className = '';
        li.querySelector('.mark').textContent = '✓';
        li.querySelector('.ms').textContent = s.ms + 'ms';
        passed++;
        bar.style.width = (passed / total) * 100 + '%';
        timer = setTimeout(next, reduceMotion ? 0 : 120);
      }, reduceMotion ? 0 : 260 + s.ms);
    };
    timer = setTimeout(next, reduceMotion ? 0 : 500);
  }

  rerun.addEventListener('click', run);
  window.runTests = run;
  run();
})();

// ─── Marquee: duplicate list for a seamless loop ──────────
(function marquee() {
  const track = $('.marquee-track');
  const clone = track.firstElementChild.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  track.appendChild(clone);
})();

// ─── Pointer effects: spotlight cards, bg grid, magnetic, tilt ─
(function pointer() {
  if (!finePointer) return;
  const root = document.documentElement;

  document.addEventListener('pointermove', (e) => {
    root.style.setProperty('--mx', e.clientX + 'px');
    root.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });

  $$('.spot').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', e.clientX - r.left + 'px');
      card.style.setProperty('--y', e.clientY - r.top + 'px');
    });
  });

  if (reduceMotion) return;

  $$('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });

  $$('.tilt').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${py * -6}deg) rotateY(${px * 6}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
})();

// ─── Timeline progress line ────────────────────────────────
(function timeline() {
  const tl = $('#timeline');
  const fill = $('.timeline-fill');
  const update = () => {
    const r = tl.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.6 - r.top) / r.height, 0), 1);
    fill.style.transform = `scaleY(${p})`;
  };
  addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
})();

// ─── Skill filters ─────────────────────────────────────────
(function filters() {
  const btns = $$('.filter');
  const cards = $$('.skill');
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-selected', x === b); });
    const f = b.dataset.filter;
    cards.forEach((c) => c.classList.toggle('is-dimmed', f !== 'all' && !c.dataset.cat.split(' ').includes(f)));
  }));
})();

// ─── Toast + copy email ────────────────────────────────────
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}
async function copyEmail() {
  const email = $('#copyEmail').dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    toast('✓ Email copied to clipboard');
  } catch (e) {
    location.href = 'mailto:' + email; // clipboard blocked: fall back to mail client
  }
}
$('#copyEmail').addEventListener('click', copyEmail);

// ─── Command palette (⌘K / Ctrl+K / "/") ───────────────────
(function commandPalette() {
  const wrap = $('#cmdk');
  const input = $('#cmdkInput');
  const list = $('#cmdkList');
  const go = (id) => () => $(id).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  const open = (url) => () => window.open(url, '_blank', 'noopener');
  const commands = [
    { g: 'Navigate', label: 'Home', icon: 'fa-house', run: go('#home') },
    { g: 'Navigate', label: 'About', icon: 'fa-user', run: go('#about') },
    { g: 'Navigate', label: 'Experience', icon: 'fa-briefcase', run: go('#experience') },
    { g: 'Navigate', label: 'Skills', icon: 'fa-layer-group', run: go('#skills') },
    { g: 'Navigate', label: 'Projects', icon: 'fa-folder-open', run: go('#projects') },
    { g: 'Navigate', label: 'Contact', icon: 'fa-envelope', run: go('#contact') },
    { g: 'Actions', label: 'Copy email address', icon: 'fa-copy', run: copyEmail },
    { g: 'Actions', label: 'Download resume', icon: 'fa-file-arrow-down', run: () => { const a = document.createElement('a'); a.href = 'Tushar-SDET.pdf'; a.download = ''; a.click(); } },
    { g: 'Actions', label: 'Toggle light / dark theme', icon: 'fa-circle-half-stroke', run: () => window.toggleTheme() },
    { g: 'Actions', label: 'Re-run the test suite', icon: 'fa-rotate-right', run: () => { go('#home')(); window.runTests(); } },
    { g: 'Links', label: 'LinkedIn', icon: 'fa-brands fa-linkedin', run: open('https://linkedin.com/in/tushar-sharma-b31959225') },
    { g: 'Links', label: 'GitHub', icon: 'fa-brands fa-github', run: open('https://github.com/TUSHAR7988') },
  ];
  let filtered = commands, sel = 0, lastFocus = null;

  function render() {
    const q = input.value.trim().toLowerCase();
    filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.g.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(filtered.length - 1, 0));
    list.innerHTML = '';
    if (!filtered.length) { list.innerHTML = '<li class="cmdk-empty">No results. Try "projects" or "email".</li>'; return; }
    let group = '';
    filtered.forEach((c, i) => {
      if (c.g !== group) {
        group = c.g;
        const h = document.createElement('li');
        h.className = 'cmdk-group'; h.textContent = group; h.setAttribute('role', 'presentation');
        list.appendChild(h);
      }
      const li = document.createElement('li');
      li.className = 'cmdk-item'; li.id = 'cmd-' + i; li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === sel);
      li.innerHTML = `<i class="${c.icon.includes('fa-brands') ? c.icon : 'fas ' + c.icon}" aria-hidden="true"></i><span></span>`;
      li.querySelector('span').textContent = c.label;
      li.addEventListener('click', () => exec(i));
      li.addEventListener('pointermove', () => { if (sel !== i) { sel = i; mark(); } });
      list.appendChild(li);
    });
    input.setAttribute('aria-activedescendant', 'cmd-' + sel);
  }
  function mark() {
    $$('.cmdk-item', list).forEach((li) => li.setAttribute('aria-selected', li.id === 'cmd-' + sel));
    const cur = $('#cmd-' + sel);
    if (cur) { cur.scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', cur.id); }
  }
  function exec(i) { const c = filtered[i]; if (!c) return; close(); c.run(); }
  function show() {
    lastFocus = document.activeElement;
    wrap.hidden = false; input.value = ''; sel = 0; render();
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => input.focus());
  }
  function close() {
    wrap.hidden = true; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  $('#cmdkOpen').addEventListener('click', show);
  wrap.addEventListener('click', (e) => { if (e.target.hasAttribute('data-close')) close(); });
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (filtered.length) { sel = (sel + 1) % filtered.length; mark(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (filtered.length) { sel = (sel - 1 + filtered.length) % filtered.length; mark(); } }
    else if (e.key === 'Enter') { e.preventDefault(); exec(sel); }
    else if (e.key === 'Tab') { e.preventDefault(); } // keep focus trapped in the dialog
  });
  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && wrap.hidden)) {
      e.preventDefault();
      wrap.hidden ? show() : close();
    } else if (e.key === 'Escape' && !wrap.hidden) close();
  });

  // Show the right shortcut for the platform
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$('kbd').forEach((k) => { if (k.textContent === '⌘K') k.textContent = 'Ctrl K'; });
})();
