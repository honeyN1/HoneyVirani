/* Homepage behavior: header, reveals, copy email, and the
   sunset-over-the-ocean scenes (sun glints on water + birds). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header ---------- */
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveals ---------- */
  const rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach((e) => io.observe(e));
  }

  /* ---------- copy email ---------- */
  const status = document.querySelector('[data-email-status]');
  document.querySelectorAll('[data-email]').forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.email); } catch {}
      btn.textContent = 'Copied ✓';
      if (status) status.textContent = 'Email address copied';
      setTimeout(() => { btn.textContent = original; }, 1600);
    });
  });

  /* ---------- scenes ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);

  function makeBirds(n, w, h, band) {
    const lead = { x: rand(-0.3, 0.2) * w, y: rand(band[0], band[1]) * h };
    return Array.from({ length: n }, (_, i) => ({
      x: lead.x - i * rand(18, 34),
      y: lead.y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * rand(8, 16) + rand(-4, 4),
      s: rand(5, 9),
      v: rand(14, 22),
      f: rand(5, 7),
      p: rand(0, Math.PI * 2),
      bob: rand(0, Math.PI * 2),
    }));
  }

  function drawBird(c, b, t, color) {
    const flap = Math.sin(t * b.f + b.p);
    const wy = flap * b.s * 0.55;
    const y = b.y + Math.sin(t * 0.7 + b.bob) * 3;
    c.strokeStyle = color;
    c.lineWidth = Math.max(1, b.s / 5);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(b.x - b.s, y - wy);
    c.quadraticCurveTo(b.x - b.s * 0.45, y - b.s * 0.35 - wy * 0.3, b.x, y);
    c.quadraticCurveTo(b.x + b.s * 0.45, y - b.s * 0.35 - wy * 0.3, b.x + b.s, y - wy);
    c.stroke();
  }

  function Scene(canvas, opts) {
    const c = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, glints = [], flock = [], t0 = performance.now(), last = t0, running = false, raf = 0;
    const horizonAt = opts.horizon ?? 0.58;

    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (opts.sea) {
        const n = Math.round(Math.min(900, w * h / 900));
        glints = Array.from({ length: n }, () => ({
          x: Math.random(), d: Math.pow(Math.random(), 1.5),
          p: rand(0, Math.PI * 2), s: rand(1.2, 3.2), l: rand(3, 9),
        }));
      }
      flock = makeBirds(opts.birds, w, h, opts.band);
      draw(reduce ? 6 : (performance.now() - t0) / 1000, 0);
    }

    function draw(t, dt) {
      c.clearRect(0, 0, w, h);
      const hy = h * horizonAt;
      const sx = w * (opts.sunX ?? 0.62);
      const sr = Math.min(w, h) * (opts.sunR ?? 0.08);

      if (opts.sea) {
        // sky
        const sky = c.createLinearGradient(0, 0, 0, hy);
        sky.addColorStop(0, '#2a2330');
        sky.addColorStop(0.42, '#6b2d2a');
        sky.addColorStop(0.78, '#c25f2e');
        sky.addColorStop(1, '#efa85b');
        c.fillStyle = sky; c.fillRect(0, 0, w, hy + 1);
        // glow
        const g = c.createRadialGradient(sx, hy, 0, sx, hy, Math.max(w, h) * 0.55);
        g.addColorStop(0, 'rgba(255, 200, 120, .55)');
        g.addColorStop(0.25, 'rgba(240, 140, 70, .22)');
        g.addColorStop(1, 'rgba(240, 140, 70, 0)');
        c.fillStyle = g; c.fillRect(0, 0, w, hy);
        // sun, sinking behind the horizon
        c.save(); c.beginPath(); c.rect(0, 0, w, hy); c.clip();
        c.fillStyle = '#ffd9a0';
        c.beginPath(); c.arc(sx, hy + sr * 0.3, sr, 0, Math.PI * 2); c.fill();
        c.restore();
        // sea
        const sea = c.createLinearGradient(0, hy, 0, h);
        sea.addColorStop(0, '#c9773f');
        sea.addColorStop(0.18, '#6a3123');
        sea.addColorStop(0.6, '#2a1f22');
        sea.addColorStop(1, '#1d1a20');
        c.fillStyle = sea; c.fillRect(0, hy, w, h - hy);
        // soft reflection column
        c.save();
        c.beginPath(); c.rect(0, hy, w, h - hy); c.clip();
        c.translate(sx, hy); c.scale(0.32, 1);
        const col = c.createRadialGradient(0, 0, 0, 0, 0, (h - hy) * 1.1);
        col.addColorStop(0, 'rgba(255, 205, 140, .5)');
        col.addColorStop(0.4, 'rgba(240, 150, 80, .16)');
        col.addColorStop(1, 'rgba(240, 150, 80, 0)');
        c.fillStyle = col;
        c.fillRect(-w * 3, 0, w * 6, h - hy);
        c.restore();
        // sparkles
        for (const q of glints) {
          const y = hy + 2 + q.d * (h - hy - 2);
          const spread = sr * 1.2 + q.d * w * 0.3;
          const x0 = q.x * w + Math.sin(t * 0.5 + q.p) * (2 + q.d * 6);
          const near = Math.exp(-Math.pow((x0 - sx) / spread, 2));
          const tw = Math.pow(0.5 + 0.5 * Math.sin(t * q.s + q.p), 8);
          const a = tw * (0.08 + 0.92 * near);
          if (a < 0.03) continue;
          const len = q.l * (0.35 + q.d * 1.8);
          c.fillStyle = `rgba(255, ${226 - Math.round(near * 20)}, ${170 - Math.round(near * 40)}, ${a.toFixed(3)})`;
          c.fillRect(x0 - len / 2, y, len, q.d > 0.5 ? 1.6 : 1);
        }
      }

      // birds
      for (const b of flock) {
        b.x += b.v * dt;
        drawBird(c, b, t, opts.birdColor);
      }
      if (flock.length && flock.every((b) => b.x - b.s > w + 20)) {
        flock = makeBirds(opts.birds, w, h, opts.band);
        flock.forEach((b) => { b.x -= w * rand(0.1, 0.6); });
      }
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      draw((now - t0) / 1000, dt);
      if (running) raf = requestAnimationFrame(loop);
    }

    size();
    new ResizeObserver(size).observe(canvas);
    if (!reduce) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
        else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
      }).observe(canvas);
    }
  }

  const q = (s) => document.querySelector(s);
  if (q('#sky-birds')) Scene(q('#sky-birds'), { sea: false, birds: 4, band: [0.12, 0.3], birdColor: 'rgba(23, 21, 19, .55)' });
  if (q('#sea-tile')) Scene(q('#sea-tile'), { sea: true, birds: 3, band: [0.14, 0.32], horizon: 0.56, sunX: 0.5, sunR: 0.085, birdColor: 'rgba(28, 18, 22, .85)' });
  if (q('#sunset')) Scene(q('#sunset'), { sea: true, birds: 5, band: [0.12, 0.3], horizon: 0.5, sunX: 0.68, sunR: 0.07, birdColor: 'rgba(28, 18, 22, .85)' });
})();
