/* Case study pages: reveal on scroll, nav indicator, filter demo */

// reveal elements as they scroll into view
(() => {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => io.observe(e));
})();

// sliding black pill in the nav follows the section you're reading
(() => {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const indicator = nav.querySelector('.nav-indicator');
  const links = [...nav.querySelectorAll('a')];
  const targets = links.map((l) => document.querySelector(l.getAttribute('href')));

  const update = () => {
    const mid = innerHeight * 0.4;
    let current = null;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= mid) current = links[i]; });
    links.forEach((l) => l.classList.toggle('active', l === current));
    if (!current) { indicator.style.opacity = 0; return; }
    indicator.style.opacity = 1;
    indicator.style.width = current.offsetWidth + 'px';
    indicator.style.transform = `translateX(${current.offsetLeft}px)`;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

// interactive filter demo
(() => {
  const demo = document.querySelector('.demo');
  if (!demo) return;
  const cards = [...demo.querySelectorAll('.demo-grid .ev')];
  const count = demo.querySelector('.demo-count');
  const state = { cat: 'all', fmt: 'all' };

  const apply = () => {
    let shown = 0;
    cards.forEach((c) => {
      const ok = (state.cat === 'all' || c.dataset.cat === state.cat) &&
                 (state.fmt === 'all' || c.dataset.fmt === state.fmt);
      const wasOut = c.classList.contains('out');
      c.classList.toggle('out', !ok);
      if (ok) {
        shown++;
        if (wasOut) { c.classList.remove('enter'); void c.offsetWidth; c.classList.add('enter'); }
      }
    });
    count.textContent = shown
      ? `Showing ${shown} of ${cards.length} events`
      : 'No events match. Try another filter.';
  };

  demo.querySelectorAll('.demo-group').forEach((g) => {
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      g.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      state[g.dataset.key] = b.dataset.v;
      apply();
    });
  });
  apply();
})();

// click a screenshot to view it full size
(() => {
  const imgs = document.querySelectorAll('.shot img');
  if (!imgs.length) return;
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<img alt="" /><button type="button" aria-label="Close">✕</button>';
  document.body.appendChild(box);
  const big = box.querySelector('img');
  const closeBtn = box.querySelector('button');
  let last = null;
  const close = () => { box.classList.remove('open'); if (last) last.focus(); };
  imgs.forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Enlarge: ${img.alt}`);
    const open = () => {
      last = img;
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      box.classList.add('open');
      closeBtn.focus();
    };
    img.addEventListener('click', open);
    img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  box.addEventListener('click', close);
  addEventListener('keydown', (e) => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); } // keep focus inside the dialog
  });
})();

// AugMap: chat-first vs itinerary-first, emphasised by the person's intention
(() => {
  const box = document.querySelector('.intent');
  if (!box) return;
  const note = box.querySelector('.intent-note');
  const notes = {
    explore: 'Exploring → conversation leads, the map supports it.',
    review: 'Reviewing → the plan leads, AI waits one tap away.',
  };
  const set = (v) => {
    box.dataset.intent = v;
    box.querySelectorAll('button[data-intent]').forEach((b) => b.classList.toggle('on', b.dataset.intent === v));
    note.textContent = notes[v];
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-intent]');
    if (b) set(b.dataset.intent);
  });
  set('explore');
})();

// Hospital Quality Explorer: card / list / map discovery views
(() => {
  const box = document.querySelector('.hq-views');
  if (!box) return;
  const intent = box.querySelector('.hq-views-intent');
  const intents = {
    card: 'Card → quick discovery and individual summaries',
    list: 'List → comparative analysis across hospitals',
    map: 'Map → geographic exploration',
  };
  const set = (v) => {
    box.dataset.view = v;
    box.querySelectorAll('button[data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === v));
    intent.textContent = intents[v];
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-view]');
    if (b) set(b.dataset.view);
  });
  set('card');
})();
