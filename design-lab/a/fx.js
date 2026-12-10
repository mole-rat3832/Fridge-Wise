// Direction A effects: draggable magnet letters, receipt being "read", a working kitchen card,
// a unit chart, sticky-scroll features and the notepad calculator. Everything lands in its final
// state when reduced motion is on (screenshots use that).
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = (c) => '$' + (c / 100).toFixed(2);

  // Magnet letters, laid out in rows, then free to drag around the door.
  const board = document.getElementById('board');
  if (board) {
    const colors = ['var(--tomato)', 'var(--leaf)', '#e0b400', 'var(--ink)', 'var(--sprout)', 'var(--steel)'];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const rows = board.dataset.phrase.split('|');
    const place = () => {
      board.innerHTML = '';
      const units = (row) => [...row].reduce((n, ch) => n + (ch === 'I' ? 0.55 : ch === ' ' ? 0.5 : 1), 0.4);
      const w = Math.min(62, Math.floor(board.clientWidth / Math.max(...rows.map(units))));
      const h = Math.round(w * 1.35);
      rows.forEach((row, r) => {
        let x = r === 1 ? w * 0.4 : 0;
        [...row].forEach((ch) => {
          const cw = ch === 'I' ? w * 0.55 : ch === ' ' ? w * 0.5 : w;
          if (ch === ' ') { x += cw; return; }
          const m = document.createElement('span');
          m.className = 'mag';
          m.textContent = ch;
          m.style.setProperty('--c', colors[Math.floor(rnd() * colors.length)]);
          m.style.setProperty('--r', (rnd() * 14 - 7).toFixed(1) + 'deg');
          m.style.left = x + 'px';
          m.style.width = w + 2 + 'px';
          m.style.height = Math.round(h * 0.86) + 'px';
          m.style.fontSize = Math.round(w * 1.1) + 'px';
          x += cw;
          m.style.top = r * h + 'px';
          board.append(m);
        });
      });
      board.style.minHeight = rows.length * h + 20 + 'px';
    };
    place();
    let lastW = board.clientWidth;
    addEventListener('resize', () => { if (board.clientWidth !== lastW) { lastW = board.clientWidth; place(); } });
    let drag = null;
    board.addEventListener('pointerdown', (e) => {
      const m = e.target.closest('.mag');
      if (!m) return;
      drag = { m, x: e.clientX - m.offsetLeft, y: e.clientY - m.offsetTop };
      m.classList.add('drag');
      m.setPointerCapture(e.pointerId);
    });
    board.addEventListener('pointermove', (e) => {
      if (!drag) return;
      drag.m.style.left = e.clientX - drag.x + 'px';
      drag.m.style.top = e.clientY - drag.y + 'px';
    });
    const drop = () => { if (drag) drag.m.classList.remove('drag'); drag = null; };
    board.addEventListener('pointerup', drop);
    board.addEventListener('pointercancel', drop);
  }

  // Receipt: the highlighter sweeps each line in turn.
  if (!reduce) {
    const css = document.createElement('style');
    css.textContent = '@keyframes read{from{background-size:0 100%}to{background-size:100% 100%}}@keyframes tag{from{opacity:0;translate:-6px -50%}to{opacity:1;translate:0 -50%}}.r-row.read{animation:read .6s var(--d) both ease-out}.r-row.read .r-tag{animation:tag .4s calc(var(--d) + .5s) both}';
    document.head.append(css);
  }

  // Kitchen card: ✓ adds to "saved", bin crosses it out.
  const card = document.getElementById('kcard');
  if (card) {
    let saved = 0;
    card.addEventListener('click', (e) => {
      const b = e.target.closest('.ib');
      if (!b) return;
      const row = b.closest('.item');
      if (row.classList.contains('gone')) return;
      const used = b.getAttribute('aria-label').startsWith('Mark');
      row.classList.add('gone');
      if (used) { b.classList.add('done'); saved += Number(row.dataset.price); }
      document.getElementById('saved').textContent = 'Saved ' + money(saved);
    });
  }

  // 100 squares, 60 filled.
  const kg = document.getElementById('kg');
  if (kg) kg.innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < 60 ? 'on' : ''}"></i>`).join('');

  // Sticky-scroll features: whichever story is in the middle of the screen drives the pinned screen.
  const feats = [...document.querySelectorAll('.feat')];
  const show = (k) => {
    feats.forEach((f) => f.classList.toggle('on', f.dataset.k === k));
    document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.dataset.k !== k));
  };
  if (feats.length && 'IntersectionObserver' in window) {
    const featObs = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(e.target.dataset.k)), { rootMargin: '-45% 0px -45% 0px' });
    feats.forEach((f) => featObs.observe(f));
    feats.forEach((f) => f.addEventListener('click', () => show(f.dataset.k)));
  }

  // Calculator
  const $ = (id) => document.getElementById(id);
  const calc = () => {
    const ppl = +$('ppl').value, spend = +$('spend').value, pct = +$('pct').value;
    $('o-ppl').textContent = ppl;
    $('o-spend').textContent = '$' + spend;
    $('o-pct').textContent = pct + '%';
    $('money').firstChild.textContent = '$' + Math.round(spend * 52 * pct / 100).toLocaleString('en-US');
    $('kgout').textContent = ppl * 79 + ' kg';
  };
  if ($('ppl')) ['ppl', 'spend', 'pct'].forEach((id) => $(id).addEventListener('input', calc));
}
