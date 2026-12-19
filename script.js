/* ============================================
   TUSHAR SHARMA — SDET PORTFOLIO v5 interactions
   GSAP + ScrollTrigger (vendored), canvas effects.
   ============================================ */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger);

// Scroll velocity shared by the background effects
let scrollVel = 0;
ScrollTrigger.create({ onUpdate: (self) => { scrollVel = self.getVelocity(); } });

// ─── Intro: light beam + counter, then the curtain lifts ───
(function intro() {
  const el = $('#intro');
  if (reduceMotion) { el.remove(); heroIn(); return; }
  document.body.classList.add('locked');
  const count = { v: 0 };
  gsap.timeline({ onComplete: () => { el.remove(); document.body.classList.remove('locked'); } })
    .to('.intro-beam', { scaleY: 1, duration: 1.1, ease: 'power3.out' }, 0)
    .to(count, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { $('#introCount').textContent = Math.round(count.v); } }, 0)
    .to('.intro-text', { opacity: 0, duration: .3 }, 1.5)
    .to(el, { yPercent: -100, duration: .9, ease: 'power4.inOut' }, 1.6)
    .add(heroIn, 1.9);
})();

function heroIn() {
  if (reduceMotion) return;
  gsap.timeline()
    .from('.giant-top', { yPercent: 100, opacity: 0, duration: .9, ease: 'power4.out' })
    .from('.giant-word', { yPercent: 40, opacity: 0, scale: .9, duration: 1.2, ease: 'power4.out' }, '-=.7')
    .from('.hero-left > *, .hero-right', { y: 30, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out' }, '-=.9')
    .from('.agent', { scale: 0, opacity: 0, stagger: .1, duration: .5, ease: 'back.out(2)' }, '-=.6');
}

// ─── 3D starfield that warps with scroll speed ─────────────
(function stars() {
  const c = $('#stars');
  const ctx = c.getContext('2d');
  const N = innerWidth < 760 ? 220 : 520;
  let w, h, dpr, mx = 0, my = 0, speed = 0;
  const pts = Array.from({ length: N }, () => ({ x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: Math.random() }));
  const resize = () => { dpr = Math.min(devicePixelRatio, 2); w = c.width = Math.round(innerWidth * dpr); h = c.height = Math.round(innerHeight * dpr); };
  resize(); addEventListener('resize', resize);
  if (finePointer) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const frame = () => {
    speed += ((reduceMotion ? 0 : Math.min(Math.abs(scrollVel) / 3000, 3)) - speed) * .08;
    scrollVel *= .9;
    ctx.fillStyle = 'rgba(6,6,7,0.35)';
    ctx.fillRect(0, 0, w, h);
    for (const p of pts) {
      p.z -= .0015 + speed * .02;
      if (p.z <= .02) { p.z = 1; p.x = (Math.random() - .5) * 2; p.y = (Math.random() - .5) * 2; }
      const k = .5 / p.z;
      const x = (p.x - mx * .3 * (1 - p.z)) * k * w + w / 2;
      const y = (p.y - my * .3 * (1 - p.z)) * k * h + h / 2;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const a = 1 - p.z;
      ctx.fillStyle = `rgba(255,255,255,${a * .9})`;
      const s = a * 2.2 * dpr;
      ctx.fillRect(x, y, s, s + speed * 6 * a * dpr); // stretches into streaks when scrolling fast
    }
    requestAnimationFrame(frame);
  };
  frame();
})();

// ─── Particle portrait (halftone dots, scan line, mouse repel, scroll disperse) ─
(function portrait() {
  const c = $('#portrait');
  const ctx = c.getContext('2d');
  const img = new Image();
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  let parts = [], w, h, dpr, gap, mask, mouse = { x: -9999, y: -9999 }, disperse = 0;

  img.onload = build;
  img.src = c.dataset.src;
  addEventListener('resize', () => img.complete && build());

  function build() {
    dpr = Math.min(devicePixelRatio, 2);
    const r = c.getBoundingClientRect();
    w = c.width = Math.round(r.width * dpr); h = c.height = Math.round(r.height * dpr); // integers: pixel indexing below
    // contain-fit, anchored bottom-center, so the whole head is always in frame
    const s = Math.min(w / img.width, h / img.height);
    const iw = img.width * s, ih = img.height * s, ix = (w - iw) / 2, iy = h - ih;
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const o = off.getContext('2d');
    o.drawImage(img, ix, iy, iw, ih);
    const data = o.getImageData(0, 0, w, h).data;
    // dark silhouette behind the dots, so the giant title never shows through the face
    mask = document.createElement('canvas');
    mask.width = w; mask.height = h;
    const m = mask.getContext('2d');
    m.drawImage(img, ix, iy, iw, ih);
    m.globalCompositeOperation = 'source-in';
    m.fillStyle = '#060607';
    m.fillRect(0, 0, w, h);

    gap = Math.round((innerWidth < 760 ? 4 : 5) * dpr);
    parts = [];
    for (let y = 0; y < h; y += gap) {
      for (let x = 0; x < w; x += gap) {
        const i = (y * w + x) * 4, a = data[i + 3] / 255;
        if (a < .06) continue;
        const lum = data[i] / 255; // image is pre-graded grayscale
        parts.push({ ox: x, oy: y, x, y, vx: 0, vy: 0, r: gap * .52 * (.22 + .78 * lum) * a, dx: Math.random() - .5, dy: Math.random() - .5 });
      }
    }
  }

  const hero = $('.hero');
  hero.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * dpr; mouse.y = (e.clientY - r.top) * dpr; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  if (!reduceMotion) {
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: (s) => { disperse = s.progress; } });
    // the whole bust tilts toward the pointer
    if (finePointer) {
      const wrap = $('.portrait-wrap');
      gsap.set(wrap, { transformPerspective: 1000 });
      const rx = gsap.quickTo(wrap, 'rotationX', { duration: .8, ease: 'power3' });
      const ry = gsap.quickTo(wrap, 'rotationY', { duration: .8, ease: 'power3' });
      hero.addEventListener('pointermove', (e) => { ry((e.clientX / innerWidth - .5) * 14); rx((e.clientY / innerHeight - .5) * -10); });
      hero.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  }

  const R = 70;
  (function frame(t) {
    if (w) {
      ctx.clearRect(0, 0, w, h);
      const fade = 1 - disperse;
      ctx.globalAlpha = fade;
      ctx.drawImage(mask, 0, 0);
      const R2 = (R * dpr) ** 2, H2 = (R * dpr * 1.25) ** 2;
      const scanY = reduceMotion ? -1e4 : ((t || 0) / 3200 % 1.4 - .2) * h; // QA scan line sweeping down the bust
      const white = new Path2D(), lime = new Path2D();
      for (const p of parts) {
        const mdx = p.x - mouse.x, mdy = p.y - mouse.y, d2 = mdx * mdx + mdy * mdy;
        if (d2 < R2) { const f = (1 - d2 / R2) * 3; const d = Math.sqrt(d2) || 1; p.vx += (mdx / d) * f; p.vy += (mdy / d) * f; }
        const tx = p.ox + p.dx * disperse * w * 1.4, ty = p.oy + p.dy * disperse * h * 1.4 - disperse * h * .3;
        p.vx += (tx - p.x) * .07; p.vy += (ty - p.y) * .07;
        p.vx *= .8; p.vy *= .8;
        p.x += p.vx; p.y += p.vy;
        const scan = Math.abs(p.oy - scanY) < gap * 2.5;
        const hot = scan || d2 < H2;
        const r = scan ? Math.max(p.r * 1.5, gap * .3) : p.r;
        (hot ? lime : white).moveTo(p.x + r, p.y);
        (hot ? lime : white).arc(p.x, p.y, r, 0, 6.283);
      }
      ctx.globalAlpha = Math.max(.15, fade);
      ctx.fillStyle = '#f2f2f0'; ctx.fill(white);
      ctx.fillStyle = accent; ctx.fill(lime);
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  })();
})();

// ─── Hero scroll-out: giant type zooms, copy fades ────────
if (!reduceMotion) {
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.giant', { scale: 1.6, yPercent: -30, opacity: 0, ease: 'none' }, 0)
    .to('.hero-left, .hero-right, .hero-foot', { y: -80, opacity: 0, ease: 'none' }, 0)
    .to('.agent', { y: (i) => -60 - i * 40, opacity: 0, ease: 'none' }, 0)
    .to('.hero .beam', { opacity: 0, ease: 'none' }, 0);
}

// ─── About: words light up as you scroll ───────────────────
(function scrubText() {
  const el = $('#scrubText');
  const hl = ['predictable', 'framework,', 'CI', 'bugs', 'AI:', 'LLM', 'guardrails'];
  el.innerHTML = el.textContent.trim().split(/\s+/).map((t) => `<span class="w${hl.includes(t) ? ' hl' : ''}">${t}</span>`).join(' ');
  const words = $$('.w', el);
  if (reduceMotion) { words.forEach((w) => w.classList.add('on')); return; }
  ScrollTrigger.create({
    trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true,
    onUpdate: (s) => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => w.classList.toggle('on', i < n)); },
  });
})();

// ─── Count-up numbers ──────────────────────────────────────
$$('[data-count]').forEach((el) => {
  const target = +el.dataset.count, dec = +(el.dataset.decimals || 0);
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', once: true,
    onEnter: () => {
      const o = { v: 0 };
      gsap.to(o, { v: target, duration: reduceMotion ? 0 : 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = o.v.toFixed(dec); } });
    },
  });
});

// ─── Test runner (plays when it scrolls into view) ─────────
(function runner() {
  const log = $('#runnerLog'), bar = $('#runnerProgress'), summary = $('#runnerSummary');
  const steps = [
    { g: 'describe("Tushar Sharma")' },
    { t: 'writes test plans from scratch', ms: 112 },
    { t: 'builds Playwright + Appium frameworks', ms: 248 },
    { t: 'reaches 60% Android regression coverage', ms: 164 },
    { g: 'describe("AI quality")' },
    { t: 'validates LLM output with schemas', ms: 301 },
    { t: 'tests guardrails & fallback logic', ms: 187 },
    { g: 'describe("delivery")' },
    { t: 'gates releases in CI/CD', ms: 96 },
    { t: 'is ready for your team', ms: 42 },
  ];
  const total = steps.filter((s) => s.t).length;
  const wait = (ms) => (reduceMotion ? 0 : ms);
  let timer;
  function run() {
    clearTimeout(timer);
    log.innerHTML = ''; bar.style.width = '0%'; summary.textContent = 'running…'; summary.classList.remove('pass');
    let i = 0, passed = 0;
    const next = () => {
      if (i >= steps.length) {
        summary.textContent = `${passed} passed (${(steps.reduce((a, s) => a + (s.ms || 0), 0) / 1000).toFixed(2)}s)`;
        summary.classList.add('pass');
        return;
      }
      const s = steps[i++];
      const li = document.createElement('li');
      if (s.g) { li.className = 'group'; li.textContent = s.g; log.appendChild(li); timer = setTimeout(next, wait(200)); return; }
      li.className = 'running';
      li.innerHTML = '<span class="mark">●</span><span class="name"></span><span class="ms"></span>';
      li.querySelector('.name').textContent = s.t;
      log.appendChild(li);
      timer = setTimeout(() => {
        li.className = ''; li.querySelector('.mark').textContent = '✓'; li.querySelector('.ms').textContent = s.ms + 'ms';
        bar.style.width = (++passed / total) * 100 + '%';
        timer = setTimeout(next, wait(110));
      }, wait(240 + s.ms));
    };
    next();
  }
  $('#rerun').addEventListener('click', run);
  window.runTests = run;
  ScrollTrigger.create({ trigger: '#runner', start: 'top 80%', once: true, onEnter: run });
})();

// ─── Experience: pinned 3D drum rotates with scroll ────────
(function drum() {
  if (reduceMotion) return;
  const items = $$('#drumIndex li');
  gsap.timeline({
    scrollTrigger: {
      trigger: '.drum-stage', start: 'top top', end: '+=300%', pin: true, scrub: .6,
      snap: { snapTo: 1 / 3, duration: .4, ease: 'power2.inOut' },
      onUpdate: (s) => { const a = Math.round(s.progress * 3); items.forEach((li, i) => li.classList.toggle('active', i === a)); },
    },
  }).fromTo('#drum', { rotateX: 0 }, { rotateX: 270, ease: 'none' });
})();

// ─── Skills: cards flip in on a 3D plane, rings fill ───────
(function skills() {
  $('.marquee-track').appendChild($('.marquee-track ul').cloneNode(true)).setAttribute('aria-hidden', 'true');
  if (!reduceMotion) {
    gsap.from('.skill', {
      rotateX: -75, y: 120, opacity: 0, transformOrigin: '50% 100%',
      stagger: { each: .1, grid: 'auto' }, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '#skillsGrid', start: 'top 80%' },
    });
    gsap.from('.skills .title', { yPercent: 60, opacity: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.skills .title', start: 'top 85%' } });
    gsap.to('.marquee', { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.marquee', scrub: true } });
  }
  $$('.ring').forEach((r) => ScrollTrigger.create({ trigger: r, start: 'top 90%', once: true, onEnter: () => r.classList.add('is-visible') }));
})();

// ─── Projects: curved 3D carousel (scroll + drag) ──────────
(function carousel() {
  const ring = $('#carousel');
  const cards = $$('.pcard', ring);
  const step = 360 / cards.length;
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  ring.style.setProperty('--step', step + 'deg');
  let scrollRot = 0, dragRot = 0, current = -1;
  const capT = $('#capTitle'), capM = $('#capMeta');

  const render = () => {
    const rot = scrollRot + dragRot;
    gsap.set(ring, { rotateY: rot });
    const front = ((Math.round(-rot / step) % cards.length) + cards.length) % cards.length;
    if (front !== current) {
      current = front;
      cards.forEach((c, i) => c.classList.toggle('is-front', i === front));
      capT.textContent = cards[front].dataset.title;
      capM.textContent = cards[front].dataset.meta;
      if (!reduceMotion) gsap.fromTo([capT, capM], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .05 });
    }
  };

  if (!reduceMotion) {
    ScrollTrigger.create({
      trigger: '.carousel-stage', start: 'top top', end: '+=350%', pin: true, scrub: .6,
      snap: { snapTo: 1 / (cards.length - 1), duration: .4 },
      onUpdate: (s) => { scrollRot = -s.progress * step * (cards.length - 1); render(); },
    });
  }

  // Drag to spin (adds to the scroll rotation, eases back to a card)
  const vp = $('#carouselViewport');
  let startX = null, startRot = 0, moved = false;
  vp.addEventListener('pointerdown', (e) => { startX = e.clientX; startRot = dragRot; moved = false; vp.classList.add('dragging'); });
  addEventListener('pointermove', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) moved = true;
    dragRot = startRot + dx * .25; render();
  });
  addEventListener('pointerup', () => {
    if (startX === null) return;
    startX = null; vp.classList.remove('dragging');
    const target = Math.round((scrollRot + dragRot) / step) * step - scrollRot;
    gsap.to({ v: dragRot }, { v: target, duration: .5, ease: 'power3.out', onUpdate() { dragRot = this.targets()[0].v; render(); } });
  });
  vp.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true); // a drag is not a click
  render();
})();

// ─── Contact: lines rise in ────────────────────────────────
if (!reduceMotion) {
  gsap.from('.contact-title .line', { yPercent: 110, opacity: 0, stagger: .12, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: '.contact-title', start: 'top 80%' } });
  gsap.from('.contact-sub, .contact-actions, .contact-links', { y: 30, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.contact-sub', start: 'top 90%' } });
  gsap.from('.about .eyebrow, .drum-head > *', { y: 30, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '.about', start: 'top 80%' } });
}

// ─── Scroll progress + active nav link ─────────────────────
(function nav() {
  const bar = $('.scroll-progress');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { bar.style.transform = `scaleX(${s.progress})`; } });
  const links = $$('.nav-links a');
  $$('main section[id]').forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top 50%', end: 'bottom 50%',
    onToggle: (s) => { if (s.isActive) links.forEach((l) => l.classList.toggle('active', l.hash === '#' + sec.id)); },
  }));

  const btn = $('#menuBtn'), menu = $('#navLinks');
  const set = (open) => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.querySelector('i').className = open ? 'fas fa-xmark' : 'fas fa-bars'; };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });

  // Smooth anchor jumps that respect pinned sections
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const t = a.hash && $(a.hash);
    if (!t) return;
    e.preventDefault(); set(false);
    goTo(a.hash);
  }));
})();
function goTo(hash) {
  const t = $(hash);
  const st = ScrollTrigger.getAll().find((s) => s.pin && t.contains(s.pin));
  const y = st ? st.start : t.getBoundingClientRect().top + scrollY;
  scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
}

// ─── Pointer niceties: spotlight + magnetic buttons ────────
if (finePointer) {
  $$('.spot').forEach((card) => card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', e.clientX - r.left + 'px');
    card.style.setProperty('--y', e.clientY - r.top + 'px');
  }));
  if (!reduceMotion) $$('.magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1, .4)' }));
  });
}

// ─── Toast + copy email ────────────────────────────────────
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}
async function copyEmail() {
  const email = $('#copyEmail').dataset.email;
  try { await navigator.clipboard.writeText(email); toast('✓ Email copied to clipboard'); }
  catch (e) { location.href = 'mailto:' + email; } // clipboard blocked: fall back to mail client
}
$('#copyEmail').addEventListener('click', copyEmail);

// ─── Command palette (⌘K / Ctrl+K / "/") ───────────────────
(function commandPalette() {
  const wrap = $('#cmdk'), input = $('#cmdkInput'), list = $('#cmdkList');
  const go = (id) => () => goTo(id);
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
    { g: 'Actions', label: 'Re-run the test suite', icon: 'fa-rotate-right', run: () => { goTo('#about'); window.runTests(); } },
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
      li.className = 'cmdk-item'; li.id = 'cmd-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === sel);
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
  function show() { lastFocus = document.activeElement; wrap.hidden = false; input.value = ''; sel = 0; render(); requestAnimationFrame(() => input.focus()); }
  function close() { wrap.hidden = true; if (lastFocus) lastFocus.focus(); }

  $('#cmdkOpen').addEventListener('click', show);
  wrap.addEventListener('click', (e) => { if (e.target.hasAttribute('data-close')) close(); });
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (filtered.length) { sel = (sel + 1) % filtered.length; mark(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (filtered.length) { sel = (sel - 1 + filtered.length) % filtered.length; mark(); } }
    else if (e.key === 'Enter') { e.preventDefault(); exec(sel); }
    else if (e.key === 'Tab') { e.preventDefault(); } // keep focus inside the dialog
  });
  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && wrap.hidden)) { e.preventDefault(); wrap.hidden ? show() : close(); }
    else if (e.key === 'Escape' && !wrap.hidden) close();
  });
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$('kbd').forEach((k) => { if (k.textContent === '⌘K') k.textContent = 'Ctrl K'; });
})();
