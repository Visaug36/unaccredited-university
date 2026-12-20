// Monthly budget builder (50/30/20 rule + emergency fund). cfg = { income, fixed: [{name, amount, kind}], goal }
import { esc, money } from '../../lib/util.js';

export function mount(box, cfg, done) {
  const cats = cfg.categories; // [{ id, name, kind: 'need'|'want'|'save', min, max, value }]
  const st = Object.fromEntries(cats.map((c) => [c.id, c.value]));
  const draw = () => {
    const sum = (k) => cats.filter((c) => c.kind === k).reduce((a, c) => a + st[c.id], 0);
    const needs = sum('need'), wants = sum('want'), save = sum('save');
    const total = needs + wants + save;
    const left = cfg.income - total;
    const pct = (v) => Math.round((v * 100) / cfg.income);
    const checks = [
      [left === 0, `Every dollar has a job (left over: ${money(left)})`],
      [pct(needs) <= 55, `Needs ≈ 50% (now ${pct(needs)}%)`],
      [pct(wants) <= 30, `Wants ≤ 30% (now ${pct(wants)}%)`],
      [pct(save) >= 20, `Savings & debt ≥ 20% (now ${pct(save)}%)`],
      [cats.every((c) => st[c.id] >= (c.min || 0)), 'No essential bill is underpaid'],
    ];
    const score = Math.round((checks.filter((c) => c[0]).length * 100) / checks.length);
    box.innerHTML = `<div class="lab budget"><div class="lab-head">💸 ${esc(cfg.title || 'Build your budget')} · income ${money(cfg.income)}/month</div>
      <p class="small">${esc(cfg.help || '')}</p>
      ${cats.map((c) => `<div class="bud-row"><span class="bud-name">${esc(c.name)} <span class="pill">${c.kind}</span></span><input type="range" min="0" max="${c.max}" step="${cfg.step || 10}" value="${st[c.id]}" data-c="${c.id}"><span class="bud-val">${money(st[c.id])}</span></div>`).join('')}
      <div class="bud-bars"><div style="flex:${needs}" class="bb-need">Needs ${pct(needs)}%</div><div style="flex:${wants}" class="bb-want">Wants ${pct(wants)}%</div><div style="flex:${save}" class="bb-save">Save ${pct(save)}%</div>${left > 0 ? `<div style="flex:${left}" class="bb-left">?</div>` : ''}</div>
      <ul class="checks">${checks.map(([ok, t]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${esc(t)}</li>`).join('')}</ul>
      ${left < 0 ? '<div class="alert alert-danger">You are spending more than you earn. Prof. Pocketson didn\'t even have to take it.</div>' : ''}
      <button class="btn btn-primary" data-fin>Submit budget (${score}/100)</button></div>`;
    box.querySelectorAll('[data-c]').forEach((r) => r.addEventListener('input', () => { st[r.dataset.c] = +r.value; draw(); box.querySelector(`[data-c="${r.dataset.c}"]`)?.focus(); }));
    box.querySelector('[data-fin]').addEventListener('click', () => done(score, `Needs ${pct(needs)}% · Wants ${pct(wants)}% · Save ${pct(save)}% · left ${money(left)}`));
  };
  draw();
}
