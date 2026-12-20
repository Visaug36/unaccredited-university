// Sort cards into buckets (tap a card, then tap a bucket; or drag on desktop). cfg = { buckets: [..], cards: [{ text, bucket, why }] }
import { esc } from '../../lib/util.js';

export function mount(box, cfg, done) {
  const cards = cfg.cards.map((c, i) => ({ ...c, i, put: null })).sort(() => Math.random() - 0.5);
  let picked = null;
  let checked = false;
  const draw = () => {
    const loose = cards.filter((c) => c.put === null);
    box.innerHTML = `<div class="lab sorter"><div class="lab-head">🗂 ${esc(cfg.title || 'Sort them')}</div><p class="small">${esc(cfg.help || 'Tap a card, then tap the box it belongs in.')}</p>
      <div class="sort-pool">${loose.map((c) => `<div class="sort-card ${picked === c.i ? 'picked' : ''}" draggable="true" data-card="${c.i}">${esc(c.text)}</div>`).join('') || '<span class="muted small">All sorted.</span>'}</div>
      <div class="sort-buckets">${cfg.buckets.map((b, bi) => `<div class="sort-bucket" data-b="${bi}"><div class="sb-title">${esc(b)}</div>${cards.filter((c) => c.put === bi).map((c) => `<div class="sort-card in ${checked ? (c.bucket === bi ? 'right' : 'wrong') : ''}" data-card="${c.i}" title="${checked ? esc(c.why || '') : ''}">${esc(c.text)}${checked && c.why ? `<div class="small">${esc(c.why)}</div>` : ''}</div>`).join('')}</div>`).join('')}</div>
      ${checked ? `<div class="lab-readout ok">Score: ${score()}/100</div><button class="btn btn-primary" data-fin>Submit</button> <button class="btn" data-reset>Try again</button>` : `<button class="btn btn-primary" data-check ${loose.length ? 'disabled' : ''}>Check</button>`}</div>`;
    box.querySelectorAll('.sort-card').forEach((el) => {
      el.addEventListener('click', (e) => { e.stopPropagation(); if (checked) return; const c = cards.find((x) => x.i === +el.dataset.card); if (c.put !== null) { c.put = null; picked = null; } else picked = c.i; draw(); });
      el.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', el.dataset.card); });
    });
    box.querySelectorAll('.sort-bucket').forEach((el) => {
      const drop = (ci) => { const c = cards.find((x) => x.i === ci); if (c && !checked) { c.put = +el.dataset.b; picked = null; draw(); } };
      el.addEventListener('click', () => { if (picked !== null) drop(picked); });
      el.addEventListener('dragover', (e) => e.preventDefault());
      el.addEventListener('drop', (e) => { e.preventDefault(); drop(+e.dataTransfer.getData('text/plain')); });
    });
    box.querySelector('[data-check]')?.addEventListener('click', () => { checked = true; draw(); });
    box.querySelector('[data-reset]')?.addEventListener('click', () => { checked = false; cards.forEach((c) => { c.put = null; }); draw(); });
    box.querySelector('[data-fin]')?.addEventListener('click', () => done(score(), `Sorted ${cards.filter((c) => c.put === c.bucket).length}/${cards.length} correctly`));
  };
  const score = () => Math.round((cards.filter((c) => c.put === c.bucket).length * 100) / cards.length);
  draw();
}
