/* =========================================================
   Header: active section indicator in the nav pill
   ========================================================= */
(() => {
  const nav = document.querySelector('.nav');
  const indicator = nav.querySelector('.nav-indicator');
  const links = [...nav.querySelectorAll('a')];

  const setActive = (link) => {
    links.forEach((l) => {
      l.classList.toggle('active', l === link);
      if (l === link) l.setAttribute('aria-current', 'location');
      else l.removeAttribute('aria-current');
    });
    if (!link) { indicator.style.opacity = 0; return; }
    indicator.style.opacity = 1;
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  };

  const sections = links
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    const mid = innerHeight * 0.45;
    let current = null;
    sections.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) current = s;
    });
    setActive(current ? links.find((l) => l.getAttribute('href') === '#' + current.id) : null);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();

/* =========================================================
   Header: mobile / tablet menu (≤ 860px)
   ========================================================= */
(() => {
  const header = document.querySelector('.site-header');
  const btn = header.querySelector('.menu-btn');
  const nav = header.querySelector('.nav');
  const links = [...nav.querySelectorAll('a')];
  const collapsed = matchMedia('(max-width: 860px)');

  const setOpen = (open, { focusButton = false } = {}) => {
    header.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) links[0].focus({ preventScroll: true });
    else if (focusButton) btn.focus();
  };
  const isOpen = () => header.classList.contains('menu-open');

  btn.addEventListener('click', () => setOpen(!isOpen()));
  links.forEach((l) => l.addEventListener('click', () => { if (collapsed.matches) setOpen(false); }));

  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { setOpen(false, { focusButton: true }); return; }
    // arrow keys move between menu links
    const i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links[next].focus();
    }
  });
  // close when tapping outside or tabbing out of the header
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !header.contains(e.target)) setOpen(false); });
  header.addEventListener('focusout', (e) => { if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false); });
  // back to desktop layout: reset
  collapsed.addEventListener('change', () => { if (!collapsed.matches) setOpen(false); });
})();

/* =========================================================
   Header: copy email
   ========================================================= */
(() => {
  const btn = document.querySelector('.email');
  const label = btn.querySelector('.email-copy');
  const status = document.querySelector('[data-email-status]');
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.email); } catch {}
    btn.classList.add('copied');
    label.textContent = 'Copied ✓';
    if (status) status.textContent = 'Email address copied';
    setTimeout(() => {
      btn.classList.remove('copied'); label.textContent = 'Copy';
      if (status) status.textContent = '';
    }, 1600);
  });
})();

/* =========================================================
   Hero: scroll progress (--p) + mouse parallax (--mx/--my)
   ========================================================= */
(() => {
  const hero = document.querySelector('.hero');
  const update = () => {
    const r = hero.getBoundingClientRect();
    const total = hero.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    hero.style.setProperty('--p', p.toFixed(4));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  addEventListener('pointermove', (e) => {
    hero.style.setProperty('--mx', ((e.clientX / innerWidth) - 0.5).toFixed(3));
    hero.style.setProperty('--my', ((e.clientY / innerHeight) - 0.5).toFixed(3));
  });

  // "Hi" sticker: a little confetti of characters
  const hi = document.querySelector('.hi');
  hi.addEventListener('click', () => {
    const glyphs = ['✦', '{ }', '♥', '</>', '★', '✓'];
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('span');
      s.textContent = glyphs[i % glyphs.length];
      const a = (Math.PI * 2 * i) / 10, d = 60 + Math.random() * 50;
      Object.assign(s.style, {
        position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none',
        fontFamily: 'var(--mono)', fontSize: '14px', color: i % 2 ? 'var(--brand)' : 'var(--pink)',
        transition: 'transform .8s cubic-bezier(.2,.8,.2,1), opacity .8s',
      });
      hi.appendChild(s);
      requestAnimationFrame(() => {
        s.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(${Math.random() * 90}deg)`;
        s.style.opacity = 0;
      });
      setTimeout(() => s.remove(), 900);
    }
  });
})();

/* =========================================================
   2 · Intro: split into words, reveal them as you scroll
   ========================================================= */
(() => {
  const section = document.querySelector('.intro');
  if (!section) return;
  const units = [];

  const wrap = (node) => {
    const span = document.createElement('span');
    span.className = 'rw';
    node.replaceWith(span);
    span.appendChild(node);
    units.push(span);
  };

  section.querySelectorAll('.reveal-words').forEach((el) => {
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const span = document.createElement('span');
          span.className = 'rw';
          span.textContent = part;
          frag.appendChild(span);
          units.push(span);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
        wrap(node);
      }
    });
  });
  // keep DOM order (wrap() and text splitting interleave correctly per element)
  units.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

  const counters = [...section.querySelectorAll('.count')];
  const countUp = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const to = +el.dataset.to, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 900);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPREAD = 3; // how many words fade at once

  const update = () => {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    const p = reduced ? 1 : Math.min(1, Math.max(0, (-r.top + innerHeight * 0.35) / (total + innerHeight * 0.35)));
    const t = Math.min(1, p / 0.8);               // finish revealing at 80% of the pin
    const pos = t * (units.length + SPREAD);
    units.forEach((u, i) => {
      const v = Math.min(1, Math.max(0, (pos - i) / SPREAD));
      u.style.setProperty('--r', v.toFixed(3));
      const on = v > 0.6;
      if (on !== u.classList.contains('on')) u.classList.toggle('on', on);
    });
    counters.forEach((c) => { if (c.closest('.rw')?.classList.contains('on')) countUp(c); });
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* =========================================================
   3 · Process: Listen → Think → Design & Code → Ship → Measure
   ========================================================= */
(() => {
  const section = document.querySelector('.process');
  if (!section) return;
  const win = section.querySelector('.win');
  const fit = section.querySelector('.proc-fit');
  const status = section.querySelector('.win-status');
  const merge = section.querySelector('.pr-merge');
  const steps = [...section.querySelectorAll('.stepper button')];
  const lines = [...section.querySelectorAll('.st-line')];
  const STAGES = 5;

  // [role, ask, kept?, result value, result label]
  // GO207 — [who asked, the ask, kept?, outcome, outcome label]
  // Based on the GO207 case study. Outcomes are product decisions, not invented metrics.
  const REQUESTS = [
    ['Founder · CAM Cultural', 'Maine’s cultural events are scattered. Bring them into one place.', 1, '1 calendar', 'for events across Maine'],
    ['Marketing',     'Make it feel like a tourism site. Big hero photos.',       0],
    ['Residents',     '“Show me things to do near me, on my dates.”',             1, '4 filters',  'location · date · category · format'],
    ['Dev',           'Build a fully custom app from scratch.',                   0],
    ['Founder',       'We need to understand Maine’s cultural landscape, not just list events.', 1, '1 dashboard', 'trends, seasons, search behavior'],
    ['Sponsor',       'Put our logo on every event card.',                        0],
    ['Local business','What’s happening around us, and who shows up?',           1, 'Reports',    'shareable insights for businesses'],
    ['Board member',  'Can we sell tickets too?',                                 0],
    ['Founder',       'No tech team after handover. I need to run this myself.',  1, 'Self-run',   'Squarespace + custom front end'],
    ['Advisor',       'Build a native app first.',                                0],
    ['Event data',    'Listings arrive messy and inconsistent.',                  1, 'AI',         'sorts events into categories'],
    ['Someone',       'Skip testing, we know what people want.',                  0],
  ];

  const reqs = section.querySelector('.reqs');
  let keptIndex = 0;
  const cards = REQUESTS.map(([role, ask, kept, val, label], i) => {
    const el = document.createElement('div');
    el.className = 'rq';
    el.innerHTML = `<span class="rq-role">${role}</span><p class="rq-ask">${ask}</p>` +
      (kept ? `<div class="rq-res"><b>${val}</b><span>${label}</span></div><span class="rq-check">✓</span>` : '');
    reqs.appendChild(el);
    const jitter = (n) => ((Math.sin(i * 12.9898 + n) * 43758.5453) % 1);
    return { el, i, kept: !!kept, k: kept ? keptIndex++ : -1, jitter, sx: 0, sy: 0, kx: 0, ky: 0, sr: jitter(3) * 7 };
  });

  // Card positions depend on the window: a 1000×600 design scaled on desktop,
  // real size on phones and small tablets (≤760px), where cards sit in two columns.
  const phoneMQ = matchMedia('(max-width: 760px)');
  let W = 1000;
  const layoutCards = () => {
    W = win.offsetWidth;
    if (phoneMQ.matches) {
      const H = win.offsetHeight, cw = (W - 36) / 2, rowH = (H - 60) / 6;
      cards.forEach((c) => {
        const col = c.i % 2, row = Math.floor(c.i / 2);
        c.sx = 12 + col * (cw + 12) + c.jitter(1) * 6;
        c.sy = 46 + row * rowH + c.jitter(2) * 8;
        c.kx = 12 + (c.k % 2) * (cw + 12);
        c.ky = 46 + Math.floor(c.k / 2) * Math.min(112, (H - 100) / 3);
        c.sr = c.jitter(3) * 3;
      });
      return;
    }
    const narrow = W < 700;
    cards.forEach((c) => {
      const cols = narrow ? 2 : 4, col = c.i % cols, row = Math.floor(c.i / cols);
      c.sx = narrow ? 14 + col * 272 + c.jitter(1) * 16 : 22 + col * 244 + c.jitter(1) * 24;
      c.sy = narrow ? 50 + row * 138 + c.jitter(2) * 24 : 64 + row * 172 + c.jitter(2) * 40;
      c.kx = narrow ? 14 + (c.k % 2) * 273 : 14;
      c.ky = narrow ? 588 + Math.floor(c.k / 2) * 98 : 70 + c.k * 86;
    });
  };

  section.querySelectorAll('.bars i').forEach((b, i) => b.style.setProperty('--i', i));

  const place = (c, x, y, r = 0, s = 1) => {
    c.el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`;
  };

  let lastStage = 0;
  const render = (stage, sp) => {
    // stepper
    steps.forEach((b, i) => {
      b.classList.toggle('active', i + 1 === stage);
      b.classList.toggle('done', i + 1 < stage);
    });
    lines.forEach((l, i) => l.style.setProperty('--f', i + 1 < stage ? 1 : i + 1 === stage ? Math.min(1, sp * 1.2) : 0));

    // cards
    const shown = stage === 1 ? Math.ceil(Math.min(1, sp * 1.6) * cards.length) : cards.length;
    cards.forEach((c, i) => {
      if (stage === 1) {
        c.el.classList.remove('kept', 'gone', 'result');
        const vis = i < shown;
        c.el.classList.toggle('in', vis);
        if (vis) place(c, c.sx, c.sy, c.sr);
        else place(c, c.sx + (c.sx > W / 2 - 50 ? 260 : -260), c.sy - 80, c.sr * 3, .9);
      } else if (c.kept) {
        c.el.classList.add('in', 'kept');
        c.el.classList.remove('gone');
        c.el.classList.toggle('result', stage === 5);
        place(c, c.kx, c.ky);
      } else {
        c.el.classList.add('gone');
        c.el.classList.remove('in');
        place(c, c.sx, c.sy + 160, c.sr * 4, .85);
      }
    });

    if (stage !== lastStage) {
      status.textContent = ['', '12 new requests', '6 that matter', 'designing in code…', '1 PR open', 'in final testing'][stage];
      merge.textContent = stage === 5 ? 'Merged ✓ now in final testing' : 'Merge → staging';
      section.dataset.stage = stage;
      lastStage = stage;
    }
  };

  const scaleWindow = () => {
    if (phoneMQ.matches) { win.style.setProperty('--scale', 1); return; }
    const avail = fit.clientHeight;
    const s = Math.min(1, (fit.clientWidth - 8) / win.offsetWidth, avail / win.offsetHeight);
    win.style.setProperty('--scale', s.toFixed(3));
  };

  const update = () => {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    const p = Math.min(0.9999, Math.max(0, -r.top / total));
    const stage = Math.floor(p * STAGES) + 1;
    render(stage, (p * STAGES) % 1);
  };

  steps.forEach((b) => b.addEventListener('click', () => {
    const total = section.offsetHeight - innerHeight;
    const i = +b.dataset.step - 1;
    scrollTo({ top: section.offsetTop + total * (i / STAGES + (i === 0 ? 0.12 : 0.04)), behavior: 'smooth' });
  }));

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', () => { layoutCards(); scaleWindow(); update(); });
  layoutCards();
  scaleWindow();
  update();
})();

/* =========================================================
   Shared: reveal elements when they scroll into view
   ========================================================= */
(() => {
  document.querySelectorAll('.art-synth i').forEach((n, i) => n.style.setProperty('--i', i));

  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      // count-up any numbers inside, e.g. "50 components"
      e.target.querySelectorAll('.count').forEach((el) => {
        const to = +el.dataset.to, t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 1000);
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame(step), 400);
      });
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
})();

/* =========================================================
   6 · Work: filter by role path
   ========================================================= */
(() => {
  const paths = document.querySelector('.path-grid');
  const items = document.querySelectorAll('.cases > li');
  if (!paths || !items.length) return;

  const apply = (path) => {
    paths.querySelectorAll('[data-path]').forEach((btn) => {
      const on = btn.dataset.path === path;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    items.forEach((li) => {
      const tags = (li.querySelector('.case')?.dataset.path || '').split(/\s+/).filter(Boolean);
      li.hidden = path !== 'all' && !tags.includes(path);
    });
  };

  paths.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-path]');
    if (!btn) return;
    apply(btn.dataset.path);
  });
})();

/* =========================================================
   6 · Work: hover preview that follows the cursor
   ========================================================= */
(() => {
  const list = document.querySelector('.cases');
  const card = document.querySelector('.case-preview');
  if (!list || !card || matchMedia('(hover: none)').matches) return;
  const [name, line, stack] = card.children;
  const tmp = document.createElement('textarea');
  const decode = (s) => { tmp.innerHTML = s; return tmp.value; };

  list.querySelectorAll('.case').forEach((row) => {
    row.addEventListener('pointerenter', () => {
      card.style.setProperty('--c', row.dataset.c);
      card.style.setProperty('--fg', row.dataset.fg);
      name.textContent = decode(row.dataset.name);
      line.textContent = decode(row.dataset.line);
      stack.textContent = decode(row.dataset.stack);
      card.classList.add('on');
    });
  });
  list.addEventListener('pointerleave', () => card.classList.remove('on'));
  list.addEventListener('pointermove', (e) => {
    card.style.setProperty('--px', e.clientX + 24 + 'px');
    card.style.setProperty('--py', e.clientY - 95 + 'px');
  });
})();

/* =========================================================
   6 · Work: draggable client stickers
   ========================================================= */
(() => {
  document.querySelectorAll('.cw-chip').forEach((chip) => {
    let sx, sy, ox = 0, oy = 0;
    chip.addEventListener('pointerdown', (e) => {
      chip.setPointerCapture(e.pointerId);
      chip.classList.add('dragging');
      sx = e.clientX - ox; sy = e.clientY - oy;
    });
    chip.addEventListener('pointermove', (e) => {
      if (!chip.classList.contains('dragging')) return;
      ox = e.clientX - sx; oy = e.clientY - sy;
      chip.style.setProperty('--dx', ox + 'px');
      chip.style.setProperty('--dy', oy + 'px');
    });
    const end = () => chip.classList.remove('dragging');
    chip.addEventListener('pointerup', end);
    chip.addEventListener('pointercancel', end);
  });
})();

/* =========================================================
   7 · Play: draggable toys, captions, tabs, auto layout
   ========================================================= */
(() => {
  const pg = document.querySelector('.playground');
  if (!pg) return;
  const canvas = pg.querySelector('.pg-canvas');
  const tip = pg.querySelector('.toy-tip');
  const toggle = pg.querySelector('.pg-toggle');
  const tabs = [...pg.querySelectorAll('.pg-tabs button')];

  // [set, emoji or app initials, label, caption, app color, app text color]
  const TOYS = [
    ['life', '📷', 'photography', 'Photography club. I notice light before I notice layouts.'],
    ['life', '🏐', 'volleyball', 'Volleyball, on the leadership side too. Good practice for team calls.'],
    ['life', '🇮🇳', 'gujarat', 'Grew up in Gujarat, India. English, Hindi and Gujarati.'],
    ['life', '✈️', 'india → maine', 'Moved across the world for a master’s at Northeastern.'],
    ['life', '🌲', 'portland, me', 'Home base now: Portland, Maine. Pine trees everywhere.'],
    ['life', '🌿', 'nature', 'A walk outside makes the day feel a little less busy. I want my designs to feel that way too.'],
    ['life', '🙏', 'namaste', 'Part of the Namaste student community.'],
    ['life', '🎓', 'ambassador', 'Northeastern student ambassador. 4.0 GPA, so far.'],
    ['life', '📊', 'ds4sg', 'Data Science for Social Good: organizing events and people.'],
    ['life', '🤖', 'ai for founders', 'Helping Maine founders and small businesses adopt AI tools.'],
    ['life', '✏️', 'sketches', 'Every project starts as a messy sketch.'],
    ['life', '🧠', 'hci phd', 'Next chapter, hopefully: a PhD in human-computer interaction.'],
    ['tools', 'Fi', 'figma', 'Where most projects start.', '#141414'],
    ['tools', 'Re', 'react', 'Where the prototypes become real.', '#61dafb', '#141414'],
    ['tools', 'Cu', 'cursor', 'AI pair-programming in my editor.', '#2b2b2b'],
    ['tools', 'Gh', 'github', 'PRs, reviews, history.', '#6e40c9'],
    ['tools', 'Py', 'python', 'Django and Flask backends, data wrangling.', '#ffd343', '#141414'],
    ['tools', 'D3', 'd3.js', 'For data that deserves better than a pie chart.', '#f68e3e'],
    ['tools', 'No', 'notion', 'Research notes and client briefs.', '#ffffff', '#141414'],
    ['tools', 'Gs', 'sheets', 'Lightweight data for small teams.', '#1fa463'],
    ['tools', 'Wp', 'wordpress', 'Client sites, WooCommerce stores.', '#21759b'],
    ['tools', 'Sq', 'squarespace', 'Small-business sites owners can edit.', '#141414'],
    ['tools', 'Ca', 'canva', 'Quick campaign graphics for nonprofits.', '#7d2ae8'],
    ['tools', 'Ts', 'typescript', 'Types, because future me will thank me.', '#3178c6'],
  ];

  let set = 'life';
  let auto = false;
  const rand = (i, n) => { const v = Math.sin(i * 91.7 + n * 13.3) * 10000; return v - Math.floor(v); };

  const toys = TOYS.map(([s, ico, label, caption, c, fg], i) => {
    const el = document.createElement('div');
    el.className = 'toy';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', label + ': ' + caption);
    el.innerHTML = (s === 'tools'
      ? `<span class="toy-app" aria-hidden="true" style="--c:${c};--fg:${fg || '#fff'}">${ico}</span>`
      : `<span class="toy-ico">${ico}</span>`) +
      `<span class="toy-label">${String((i % 12) + 1).padStart(2, '0')} ${label}</span>`;
    canvas.appendChild(el);
    return { el, set: s, label, caption, i, k: i % 12, free: null, x: 0, y: 0, r: 0 };
  });

  const apply = (t) => {
    t.el.style.setProperty('--tx', t.x + 'px');
    t.el.style.setProperty('--ty', t.y + 'px');
    t.el.style.setProperty('--tr', t.r + 'deg');
  };

  const layout = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    const size = toys[0].el.offsetWidth;
    const active = toys.filter((t) => t.set === set);
    if (auto) {
      const gap = 18, cell = size + gap;
      const cols = Math.max(2, Math.min(6, Math.floor((W - 40) / cell)));
      const rows = Math.ceil(active.length / cols);
      const ox = (W - (cols * cell - gap)) / 2, oy = Math.max(70, (H - (rows * cell - gap)) / 2 + 20);
      active.forEach((t, n) => { t.x = ox + (n % cols) * cell; t.y = oy + Math.floor(n / cols) * cell; t.r = 0; apply(t); });
    } else {
      // jittered grid scatter: 4 rows × 3 cols per set, kept off the toolbar
      active.forEach((t) => {
        if (!t.free) {
          const col = t.k % 4, row = Math.floor(t.k / 4);
          const cw = (W - size - 40) / 4, ch = (H - size - 90) / 3;
          t.free = {
            x: 20 + col * cw + rand(t.i, 1) * cw * .8,
            y: 70 + row * ch + rand(t.i, 2) * ch * .7,
            r: (rand(t.i, 3) - .5) * 24,
          };
        }
        Object.assign(t, t.free); apply(t);
      });
    }
    toys.forEach((t) => t.el.classList.toggle('hide', t.set !== set));
  };

  // caption bubble
  let tipTimer;
  const showTip = (t) => {
    tip.innerHTML = `<b>${t.label}</b>${t.caption}`;
    const W = pg.clientWidth;
    const x = Math.min(W - 270, Math.max(10, t.x + 20));
    const y = canvas.offsetTop + t.y - 10 - 56;
    tip.style.setProperty('--x', x + 'px');
    tip.style.setProperty('--y', Math.max(60, y) + 'px');
    tip.classList.add('on');
    t.el.classList.remove('pop'); void t.el.offsetWidth; t.el.classList.add('pop');
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => tip.classList.remove('on'), 3200);
  };

  // drag (click without moving = caption)
  toys.forEach((t) => {
    let sx, sy, bx, by, moved;
    t.el.addEventListener('pointerdown', (e) => {
      t.el.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY; bx = t.x; by = t.y; moved = false;
      t.el.classList.add('dragging');
    });
    t.el.addEventListener('pointermove', (e) => {
      if (!t.el.classList.contains('dragging')) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      if (!moved) return;
      t.x = bx + dx; t.y = by + dy; apply(t);
      tip.classList.remove('on');
    });
    t.el.addEventListener('pointerup', () => {
      t.el.classList.remove('dragging');
      if (moved) {
        t.free = { x: t.x, y: t.y, r: t.r };
        if (auto) { auto = false; toggle.checked = false; pg.classList.remove('auto'); }
      } else showTip(t);
    });
    t.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTip(t); } });
  });

  toggle.addEventListener('change', () => {
    auto = toggle.checked;
    pg.classList.toggle('auto', auto);
    tip.classList.remove('on');
    layout();
  });

  tabs.forEach((b) => b.addEventListener('click', () => {
    set = b.dataset.set;
    tabs.forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    tip.classList.remove('on');
    layout();
  }));

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { toys.forEach((t) => (t.free = null)); layout(); }, 150);
  });
  layout();
})();

/* =========================================================
   8 · Contact: live world clocks + copy email
   ========================================================= */
(() => {
  const clocks = [...document.querySelectorAll('.clock')];
  if (clocks.length) {
    const status = (h) =>
      h < 7 ? 'sleeping' : h < 9 ? 'morning coffee' : h < 12 ? 'in the zone' :
      h < 13 ? 'lunch' : h < 18 ? 'working' : h < 22 ? 'offline' : 'winding down';
    const tick = () => {
      const now = new Date();
      clocks.forEach((c) => {
        const tz = c.dataset.tz;
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
        const h = +parts.find((p) => p.type === 'hour').value;
        const m = +parts.find((p) => p.type === 'minute').value;
        c.querySelector('.ck-time').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        const st = c.querySelector('.ck-status');
        if (!st.dataset.note) st.dataset.note = st.textContent;
        st.textContent = `${status(h)} · ${st.dataset.note}`;
        c.querySelector('.ck-now').style.setProperty('--now', ((h + m / 60) / 24).toFixed(4));
      });
    };
    tick();
    setInterval(tick, 30000);
  }

  const copy = document.querySelector('.ct-copy-email');
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.email); } catch {}
    copy.classList.add('copied');
    copy.textContent = 'Copied ✓';
    setTimeout(() => { copy.classList.remove('copied'); copy.textContent = 'Copy email'; }, 1600);
  });
})();
