// Direction C effects: working phone tiles, slider fills, a bin that fills up, and the compare slider.
{
  const $ = (id) => document.getElementById(id);

  // Phone tiles: ✓ adds to the saved total.
  let saved = 0;
  document.querySelectorAll('.tile').forEach((t) => {
    const [used, tossed] = t.querySelectorAll('button');
    used?.addEventListener('click', () => { if (t.classList.contains('used')) return; t.classList.add('used'); saved += +t.dataset.p; $('saved').textContent = '$' + (saved / 100).toFixed(2) + ' saved'; });
    tossed?.addEventListener('click', () => t.classList.add('used'));
  });

  // Range tracks show their fill.
  const paint = (r) => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
  document.querySelectorAll('input[type=range]').forEach((r) => { paint(r); r.addEventListener('input', () => paint(r)); });

  // Calculator + the bin fills with the share you throw away.
  const calc = () => {
    const ppl = +$('ppl').value, spend = +$('spend').value, pct = +$('pct').value;
    $('o-ppl').textContent = ppl; $('o-spend').textContent = '$' + spend; $('o-pct').textContent = pct + '%';
    $('money').textContent = '$' + Math.round(spend * 52 * pct / 100).toLocaleString('en-US');
    $('kgout').textContent = ppl * 79 + ' kg';
    const h = 130 * Math.min(1, pct / 40);
    $('fill').setAttribute('y', 164 - h); $('fill').setAttribute('height', h + 10);
  };
  if ($('ppl')) { ['ppl', 'spend', 'pct'].forEach((id) => $(id).addEventListener('input', calc)); calc(); }

  // Compare slider (drag, or arrow keys on the handle).
  const cmp = $('compare'), handle = $('handle');
  if (cmp) {
    const set = (x) => { x = Math.max(4, Math.min(96, x)); cmp.style.setProperty('--x', x + '%'); handle.setAttribute('aria-valuenow', Math.round(x)); };
    let on = false;
    cmp.addEventListener('pointerdown', (e) => { on = true; cmp.setPointerCapture(e.pointerId); const r = cmp.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); });
    cmp.addEventListener('pointermove', (e) => { if (!on) return; const r = cmp.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); });
    cmp.addEventListener('pointerup', () => (on = false));
    handle.addEventListener('keydown', (e) => { const v = +handle.getAttribute('aria-valuenow'); if (e.key === 'ArrowLeft') set(v - 5); if (e.key === 'ArrowRight') set(v + 5); });
  }
}
