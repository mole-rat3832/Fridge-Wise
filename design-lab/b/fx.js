// Direction B effects: scrambled heading, barcodes, beams from receipt lines to bins, console keys,
// LED-style bars and an LCD calculator. Reduced motion shows final states.
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // Text scramble (21st.dev "Hyper text"): letters settle left to right.
  document.querySelectorAll('[data-scramble]').forEach((el) => {
    if (reduce) return;
    const final = el.textContent;
    const glyphs = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    let frame = 0;
    const tick = () => {
      const done = Math.floor(frame / 1.4);
      el.textContent = [...final].map((c, i) => (i < done || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
      frame++;
      if (done < final.length) requestAnimationFrame(tick);
      else el.textContent = final;
    };
    tick();
  });

  // Barcodes
  const barcode = (svg) => {
    if (!svg) return;
    let x = 0, out = '';
    while (x < 200) { const w = 1 + Math.floor(rnd() * 3); if (rnd() > 0.45) out += `<rect x="${x}" width="${w}" height="100" />`; x += w + 1; }
    svg.setAttribute('viewBox', '0 0 200 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.innerHTML = `<g fill="currentColor">${out}</g>`;
    svg.style.width = '100%';
  };
  barcode(document.getElementById('bar'));
  barcode(document.getElementById('bar2'));

  // Beams: a curve from each read receipt line to the item it became.
  const machine = document.getElementById('machine');
  const beams = document.getElementById('beams');
  const drawBeams = () => {
    if (!machine || !beams) return;
    const m = machine.getBoundingClientRect();
    beams.setAttribute('viewBox', `0 0 ${m.width} ${m.height}`);
    beams.innerHTML = [...machine.querySelectorAll('.rl[data-to]')].map((row, i) => {
      const to = document.getElementById(row.dataset.to);
      if (!to) return '';
      const a = row.getBoundingClientRect(), b = to.getBoundingClientRect();
      const x1 = a.right - m.left, y1 = a.top + a.height / 2 - m.top;
      const x2 = b.left - m.left, y2 = b.top + b.height / 2 - m.top;
      const mx = (x1 + x2) / 2;
      const d = `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
      return `<path d="${d}"/>${reduce ? '' : `<path class="flow" d="${d}" style="animation-delay:${-i * 0.4}s"/>`}<circle cx="${x2}" cy="${y2}" r="3" fill="var(--ink)"/>`;
    }).join('');
  };
  if (machine) { const beamObs = new ResizeObserver(drawBeams); beamObs.observe(machine); }
  window.addEventListener('load', drawBeams);

  // Scanning beam travels down the receipt.
  const beam = document.querySelector('.beam');
  if (beam && !reduce) beam.animate([{ top: '14%' }, { top: '78%' }, { top: '14%' }], { duration: 4200, iterations: Infinity, easing: 'ease-in-out' });

  // Bins: ✓ marks used
  document.querySelectorAll('.bin li button').forEach((b) => b.addEventListener('click', () => { b.closest('li').style.opacity = 0.4; b.style.background = 'var(--lime)'; }));

  // Console keys
  const keys = [...document.querySelectorAll('.key')];
  const pick = (k) => {
    keys.forEach((x) => x.setAttribute('aria-selected', String(x.dataset.k === k)));
    document.querySelectorAll('.panel').forEach((p) => (p.hidden = p.dataset.k !== k));
  };
  keys.forEach((k) => k.addEventListener('click', () => pick(k.dataset.k)));
  window.addEventListener('keydown', (e) => { const k = keys[+e.key - 1]; if (k && !e.target.closest('input')) pick(k.dataset.k); });

  const cols = document.getElementById('cols');
  if (cols) cols.innerHTML = [[40, 12], [48, 10], [44, 14], [60, 6], [58, 9], [70, 4], [76, 5], [88, 2]].map(([u, w]) => `<div><i class="w" style="height:${w}%"></i><i style="height:${u}%"></i></div>`).join('');

  // Calculator with a 40-segment meter.
  const $ = (id) => document.getElementById(id);
  const segs = $('segs');
  if (segs) segs.innerHTML = '<i></i>'.repeat(40);
  const calc = () => {
    const ppl = +$('ppl').value, spend = +$('spend').value, pct = +$('pct').value;
    $('o-ppl').textContent = ppl; $('o-spend').textContent = '$' + spend; $('o-pct').textContent = pct + '%';
    $('money').textContent = '$' + Math.round(spend * 52 * pct / 100).toLocaleString('en-US');
    $('kgout').textContent = ppl * 79 + ' kg';
    [...segs.children].forEach((s, i) => s.classList.toggle('on', i < pct));
  };
  if ($('ppl')) { ['ppl', 'spend', 'pct'].forEach((id) => $(id).addEventListener('input', calc)); calc(); }
}
