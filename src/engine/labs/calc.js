// Generic "what if" calculator lab: sliders in, live numbers and checks out.
// cfg = { title, help, inputs: [{ id, label, min, max, step, value, unit, pre }], calc: (v) => ({ rows: [[label, text]], checks: [[ok, text]] }) }
import { esc } from '../../lib/util.js';

export function mount(box, cfg, done) {
  const v = Object.fromEntries(cfg.inputs.map((i) => [i.id, i.value]));
  const fmt = (i) => `${i.pre || ''}${v[i.id]}${i.unit || ''}`;
  box.innerHTML = `<div class="lab calc"><div class="lab-head">🧮 ${esc(cfg.title || 'Calculator')}</div>
    ${cfg.help ? `<p>${esc(cfg.help)}</p>` : ''}
    <div class="calc-inputs">${cfg.inputs.map((i) => `<label class="calc-in"><span>${esc(i.label)}</span><input type="range" min="${i.min}" max="${i.max}" step="${i.step || 1}" value="${v[i.id]}" data-i="${i.id}"><b data-v="${i.id}"></b></label>`).join('')}</div>
    <div data-out></div></div>`;
  const out = box.querySelector('[data-out]');
  let score = 0, ok = 0, n = 0;
  const update = () => {
    cfg.inputs.forEach((i) => { box.querySelector(`[data-v="${i.id}"]`).textContent = fmt(i); });
    const r = cfg.calc(v);
    ok = r.checks.filter(([c]) => c).length; n = r.checks.length;
    score = Math.round((ok * 100) / n);
    out.innerHTML = `<table class="calc-out">${r.rows.map(([l, t]) => `<tr><td>${esc(l)}</td><td><b>${esc(t)}</b></td></tr>`).join('')}</table>
      <ul class="calc-checks">${r.checks.map(([c, t]) => `<li class="${c ? 'ok' : ''}">${c ? '✅' : '⬜'} ${esc(t)}</li>`).join('')}</ul>
      <div class="lab-nav"><span class="small">${ok}/${n} checks met</span><button class="btn btn-primary" data-fin>Submit (${score}/100)</button></div>`;
    out.querySelector('[data-fin]').addEventListener('click', () => done(score, `Met ${ok}/${n} checks with ${cfg.inputs.map((i) => `${i.label} ${fmt(i)}`).join(', ')}`));
  };
  box.querySelectorAll('[data-i]').forEach((el) => el.addEventListener('input', () => { v[el.dataset.i] = +el.value; update(); }));
  update();
}
