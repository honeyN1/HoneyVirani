/* Case pages: header pill follows the section you're reading, and the menu. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pill = document.querySelector('.chrome .pixel-pill');
  if (!pill) return;
  const first = pill.textContent;
  let current = first;
  const set = (t) => {
    if (!t || t === current) return;
    current = t;
    if (reduce) { pill.textContent = t; return; }
    pill.classList.add('swap');
    setTimeout(() => { pill.textContent = t; pill.classList.remove('swap'); }, 200);
  };
  const secs = [...document.querySelectorAll('main > section')];
  const titleOf = (s) => {
    const l = s.querySelector('.cs-label');
    if (l) return l.textContent.replace(/^\s*\d+\s*·\s*/, '').trim();
    if (s.classList.contains('cs-next')) return 'Next case study';
    return first;
  };
  const onScroll = () => {
    const y = innerHeight * 0.35;
    let pick = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top <= y) pick = s;
    set(titleOf(pick));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const close = () => { btn.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); };
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
    if (open) menu.querySelector('a').focus({ preventScroll: true });
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target) && !btn.contains(e.target)) close(); });
})();
