// Direction D effects: scroll-lit words, spotlight cards, slider fill + ring, tracing beam.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll-lit paragraph: each word lights up as the line passes the middle of the screen.
  const lit = document.getElementById('lit');
  if (lit) {
    const hi = (lit.dataset.hi || '').split(',').map((s) => s.trim()).filter(Boolean);
    const words = lit.textContent.trim().split(/\s+/);
    lit.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w' + (hi.some((h) => w.replace(/[.,:]$/, '') === h) ? ' hi' : '');
      s.textContent = w;
      lit.append(s, i < words.length - 1 ? ' ' : '');
    });
    const spans = [...lit.querySelectorAll('.w')];
    const paint = () => {
      const r = lit.getBoundingClientRect();
      const vh = innerHeight;
      const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    };
    paint();
    if (!reduce) addEventListener('scroll', paint, { passive: true });
  }

  // Spotlight cards follow the pointer.
  document.querySelectorAll('.spot').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Calculator.
  const $ = (id) => document.getElementById(id);
  const ppl = $('ppl'), spend = $('spend'), pct = $('pct');
  if (ppl) {
    const fill = (el) => el.style.setProperty('--p', `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
    const calc = () => {
      [ppl, spend, pct].forEach(fill);
      $('o-ppl').textContent = ppl.value;
      $('o-spend').textContent = `$${spend.value}`;
      $('o-pct').textContent = `${pct.value}%`;
      const money = Math.round(spend.value * 52 * (pct.value / 100));
      $('money').textContent = `$${money.toLocaleString('en-US')}`;
      $('kgout').textContent = `${Math.round(ppl.value * 79)} kg`;
      $('arc').setAttribute('stroke-dashoffset', String(440 - 440 * (pct.value / 40)));
      $('ringt').textContent = `${pct.value}%`;
    };
    [ppl, spend, pct].forEach((el) => el.addEventListener('input', calc));
    calc();
  }

  // Tracing beam grows with scroll.
  const trace = $('trace');
  if (trace) {
    const beam = trace.querySelector('.beam');
    const draw = () => {
      const r = trace.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      beam.style.setProperty('--t', `${Math.max(0, p * (r.height - 16))}px`);
    };
    draw();
    if (!reduce) addEventListener('scroll', draw, { passive: true });
  }
})();
