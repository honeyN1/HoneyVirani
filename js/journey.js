/* Homepage behavior for the journey theme. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- header pill follows the section you're in ---------- */
  const pill = $('.chrome .pixel-pill');
  let current = pill.textContent;
  const setTitle = (t) => {
    if (!t || t === current) return;
    current = t;
    if (reduce) { pill.textContent = t; return; }
    pill.classList.add('swap');
    setTimeout(() => { pill.textContent = t; pill.classList.remove('swap'); }, 200);
  };
  const sections = $$('[data-title]');
  const onScroll = () => {
    const y = innerHeight * 0.35;
    let pick = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= y) pick = s;
    setTitle(pick.dataset.title);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- menu ---------- */
  const btn = $('.menu-btn'), menu = $('#menu');
  const close = () => { btn.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); };
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
    if (open) $('a', menu).focus({ preventScroll: true });
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target) && !btn.contains(e.target)) close(); });

  /* ---------- reveals ---------- */
  const rv = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    rv.forEach((e) => io.observe(e));
  }

  /* ---------- treasure map: put each stop on the trail ---------- */
  const path = $('#trail-path'), box = $('.map-box');
  const place = () => {
    if (!path || !box) return;
    const desktop = innerWidth > 760;
    const L = path.getTotalLength();
    const vb = path.ownerSVGElement.viewBox.baseVal;
    $$('.stop', box).forEach((li) => {
      if (!desktop) { li.style.left = li.style.top = ''; return; }
      const p = path.getPointAtLength(L * parseFloat(li.dataset.at));
      li.style.left = (p.x / vb.width * 100) + '%';
      li.style.top = (p.y / vb.height * 100) + '%';
    });
  };
  place();
  addEventListener('resize', place);

  /* ---------- copy email ---------- */
  const status = $('[data-email-status]');
  $$('[data-email]').forEach((b) => {
    const label = b.textContent;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.email); } catch {}
      b.textContent = 'Copied ✓';
      if (status) status.textContent = 'Email address copied';
      setTimeout(() => { b.textContent = label; }, 1600);
    });
  });
})();
