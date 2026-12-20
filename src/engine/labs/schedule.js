// Weekly schedule builder: place sessions into time slots, meet real planning rules.
// cfg = { slots: ['8:00', ...], days: ['Mon', ...], items: [{ id, name, hours, fixed? }], rules: ['noBackToBack', 'restDay', 'maxPerDay:3', 'lunch'] }
import { esc } from '../../lib/util.js';

export function mount(box, cfg, done) {
  const place = {}; // item index -> "day|slot"
  let picked = null;
  const ruleChecks = () => {
    const byDay = {};
    Object.entries(place).forEach(([i, k]) => { const [d, s] = k.split('|'); (byDay[d] ||= []).push(cfg.slots.indexOf(s)); });
    const out = [];
    out.push([Object.keys(place).length === cfg.items.length, 'Every session is placed']);
    if (cfg.rules.includes('restDay')) out.push([cfg.days.some((d) => !byDay[d]), 'At least one full rest day']);
    const max = +(cfg.rules.find((r) => r.startsWith('maxPerDay'))?.split(':')[1] || 99);
    out.push([Object.values(byDay).every((a) => a.length <= max), `No more than ${max} sessions in one day`]);
    if (cfg.rules.includes('noBackToBack')) out.push([Object.values(byDay).every((a) => { const s = [...a].sort((x, y) => x - y); return s.every((v, j) => j === 0 || v - s[j - 1] > 1 || cfg.slots.length < 4); }), 'A free slot between any two sessions']);
    if (cfg.rules.includes('noLate')) out.push([Object.values(place).every((k) => !k.endsWith(`|${cfg.slots[cfg.slots.length - 1]}`)), `Nothing in the last slot (${cfg.slots[cfg.slots.length - 1]})`]);
    return out;
  };
  const draw = () => {
    const checks = ruleChecks();
    const score = Math.round((checks.filter((c) => c[0]).length * 100) / checks.length);
    const cell = (d, s) => { const k = `${d}|${s}`; const i = Object.keys(place).find((x) => place[x] === k); return `<td data-cell="${k}" class="${i !== undefined ? 'full' : ''}">${i !== undefined ? `<span class="sched-pill">${esc(cfg.items[i].name)}</span>` : ''}</td>`; };
    box.innerHTML = `<div class="lab schedule"><div class="lab-head">🗓 ${esc(cfg.title || 'Build the week')}</div><p class="small">${esc(cfg.help || 'Tap a session, then tap a slot. Tap a placed session to remove it.')}</p>
      <div class="sort-pool">${cfg.items.map((it, i) => (place[i] ? '' : `<div class="sort-card ${picked === i ? 'picked' : ''}" data-it="${i}">${esc(it.name)}</div>`)).join('')}</div>
      <div class="table-wrap"><table class="table sched-table"><thead><tr><th></th>${cfg.days.map((d) => `<th>${d}</th>`).join('')}</tr></thead><tbody>${cfg.slots.map((s) => `<tr><th>${s}</th>${cfg.days.map((d) => cell(d, s)).join('')}</tr>`).join('')}</tbody></table></div>
      <ul class="checks">${checks.map(([ok, t]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${esc(t)}</li>`).join('')}</ul>
      <button class="btn btn-primary" data-fin>Submit schedule (${score}/100)</button> <span class="small muted">${esc(cfg.note || 'ADVISOR-9000 will approve it either way (read ✓✓).')}</span></div>`;
    box.querySelectorAll('[data-it]').forEach((el) => el.addEventListener('click', () => { picked = +el.dataset.it; draw(); }));
    box.querySelectorAll('[data-cell]').forEach((el) => el.addEventListener('click', () => {
      const k = el.dataset.cell; const i = Object.keys(place).find((x) => place[x] === k);
      if (i !== undefined) delete place[i]; else if (picked !== null) { place[picked] = k; picked = null; }
      draw();
    }));
    box.querySelector('[data-fin]').addEventListener('click', () => done(score, checks.map(([ok, t]) => `${ok ? '✓' : '✗'} ${t}`).join('; ')));
  };
  draw();
}
