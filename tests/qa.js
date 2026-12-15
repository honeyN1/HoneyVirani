/* QA runner for the portfolio.
   Loads every page in an iframe at several viewport widths and checks:
   1. no horizontal overflow          2. no readable text under 11px
   3. every <img> has alt             4. every link/button has an accessible name
   5. one <h1>, no skipped heading levels   6. no duplicate ids
   7. WCAG AA text contrast (4.5:1 small, 3:1 large), solid backgrounds only
   Decorative content inside aria-hidden="true" is skipped, and so is contrast inside
   [data-qa-demo] (deliberate “before” examples). No dependencies. */
(() => {
  const PAGES = [
    '../index.html',
    '../case-studies/go207.html',
    '../case-studies/augmap.html',
    '../case-studies/hospital-quality-explorer.html',
    '../case-studies/quord.html',
    '../case-studies/ayryx.html',
  ];
  const WIDTHS = [375, 390, 720, 900, 1280];
  // Known false positives for the contrast heuristic, with the reason.
  const CONTRAST_IGNORE = [
    '.nav a.active',      // white text sits on the absolutely positioned blue indicator, not its parent
  ];

  const lum = (c) => {
    const m = c.match(/[\d.]+/g); if (!m) return null;
    const [r, g, b] = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return { L: 0.2126 * r + 0.7152 * g + 0.0722 * b, a: m[3] === undefined ? 1 : +m[3] };
  };
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const ownText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const label = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : ''} “${e.textContent.trim().slice(0, 28)}”`;

  function audit(d, w) {
    const W = w.innerWidth, issues = [];
    const add = (check, msg) => issues.push({ check, msg });
    const hidden = (e) => e.closest('[aria-hidden="true"]');
    const clipped = (e) => { for (let q = e.parentElement; q && q !== d.body; q = q.parentElement) if (/hidden|clip|auto|scroll/.test(w.getComputedStyle(q).overflowX)) return true; return false; };
    const bgOf = (e) => {
      for (let q = e; q; q = q.parentElement) {
        const c = w.getComputedStyle(q);
        if (c.backgroundImage !== 'none') return null; // image/gradient: can't judge reliably
        const l = lum(c.backgroundColor); if (l && l.a > 0.9) return l;
      }
      return lum('rgb(255,255,255)');
    };

    if (d.documentElement.scrollWidth > W) add('overflow', `page is ${d.documentElement.scrollWidth}px wide at ${W}px`);
    if (d.querySelectorAll('h1').length !== 1) add('headings', `${d.querySelectorAll('h1').length} h1 elements`);
    let last = 0;
    d.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((h) => { if (hidden(h)) return; const n = +h.tagName[1]; if (last && n > last + 1) add('headings', `${h.tagName} after H${last}: ${label(h)}`); last = n; });
    const ids = {}; d.querySelectorAll('[id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; });
    Object.keys(ids).filter((k) => ids[k] > 1).forEach((k) => add('ids', `duplicate id #${k}`));
    d.querySelectorAll('img').forEach((i) => { if (!i.hasAttribute('alt')) add('alt', `img without alt: ${i.getAttribute('src')}`); });
    d.querySelectorAll('a, button, [role="button"], [tabindex="0"]').forEach((e) => {
      if (hidden(e)) return;
      const name = (e.getAttribute('aria-label') || e.textContent || e.getAttribute('alt') || e.getAttribute('title') || e.querySelector('img[alt]')?.alt || '').trim();
      if (!name) add('names', `control without a name: ${e.outerHTML.slice(0, 60)}`);
    });

    for (const e of d.querySelectorAll('body *')) {
      if (hidden(e)) continue;
      const cs = w.getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = e.getBoundingClientRect(); if (!r.width) continue;
      if (cs.position !== 'fixed' && r.right > W + 1 && !clipped(e)) add('overflow', `${label(e)} ends at ${Math.round(r.right)}px`);
      if (!ownText(e)) continue;
      const fs = parseFloat(cs.fontSize);
      if (fs > 0 && fs < 11) add('text-size', `${fs}px: ${label(e)}`);
      if (+cs.opacity < 0.5 || e.closest('[data-qa-demo]') || CONTRAST_IGNORE.some((s) => e.matches(s))) continue;
      const fg = lum(cs.color), bg = bgOf(e);
      if (!fg || !bg || fg.a < 0.9) continue;
      const cr = ratio(fg.L, bg.L), large = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
      if (cr < (large ? 3 : 4.5)) add('contrast', `${cr.toFixed(2)}:1 (${fs}px): ${label(e)}`);
    }
    // collapse duplicates
    const seen = new Set();
    return issues.filter((i) => { const k = i.check + i.msg; if (seen.has(k)) return false; seen.add(k); return true; });
  }

  const load = (src, width) => new Promise((resolve) => {
    const f = document.createElement('iframe');
    f.className = 'qa-frame'; f.style.width = width + 'px';
    f.src = src + '?qa=' + Date.now();
    f.onload = async () => {
      const d = f.contentDocument, w = f.contentWindow;
      d.documentElement.style.scrollBehavior = 'auto';
      d.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'));
      await new Promise((r) => setTimeout(r, 1100)); // let reveal transitions finish
      const issues = audit(d, w);
      f.remove();
      resolve(issues);
    };
    document.getElementById('frames').appendChild(f);
  });

  async function run() {
    const btn = document.getElementById('run'), out = document.getElementById('results'), sum = document.getElementById('summary');
    btn.disabled = true; out.innerHTML = ''; sum.textContent = 'Running…';
    const t0 = performance.now(); let runs = 0, failed = 0;
    for (const page of PAGES) {
      for (const width of WIDTHS) {
        const issues = await load(page, width); runs++;
        if (issues.length) failed++;
        const row = document.createElement('details');
        row.className = issues.length ? 'fail' : 'pass';
        row.innerHTML = `<summary><b>${issues.length ? '✕' : '✓'}</b><span>${page.replace('../', '')}</span><em>${width}px</em><i>${issues.length ? issues.length + ' issue' + (issues.length > 1 ? 's' : '') : 'all checks pass'}</i></summary>` +
          (issues.length ? `<ul>${issues.map((i) => `<li><code>${i.check}</code> ${i.msg.replace(/</g, '&lt;')}</li>`).join('')}</ul>` : '');
        out.appendChild(row);
        sum.textContent = `${runs} / ${PAGES.length * WIDTHS.length} runs…`;
      }
    }
    sum.textContent = `${runs - failed} of ${runs} page × width runs pass all 7 checks · ${((performance.now() - t0) / 1000).toFixed(1)}s`;
    document.body.dataset.done = failed ? 'fail' : 'pass';
    btn.disabled = false;
  }
  document.getElementById('run').addEventListener('click', run);
  if (location.hash === '#auto') run();
})();
