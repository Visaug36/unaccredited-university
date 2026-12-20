// Generic "type it right" lab: each task shows a prompt and an input; the course's own check
// function says whether the answer meets the rules, live as you type.
// cfg = { title, tasks: [{ title, text, placeholder?, multiline?, before?, check: (value) => [ok, why] | { ok, why, rules: [[ok, label]] }, hint }] }
import { esc } from '../../lib/util.js';

const norm = (r) => (Array.isArray(r) ? { ok: r[0], why: r[1] } : r);

export function mount(box, cfg, done) {
  const tasks = cfg.tasks;
  const passed = tasks.map(() => false);
  const vals = tasks.map((t) => t.start || '');
  let cur = 0;
  const draw = () => {
    const t = tasks[cur];
    box.innerHTML = `<div class="lab textlab"><div class="lab-head">✍ ${esc(cfg.title || 'Write it right')} · ${cur + 1}/${tasks.length}: ${esc(t.title)}</div>
      <p>${esc(t.text)}</p>
      ${t.before ? `<div class="tl-before"><span class="small muted">Before</span><code>${esc(t.before)}</code></div>` : ''}
      ${t.multiline ? `<textarea data-v rows="5" placeholder="${esc(t.placeholder || '')}" spellcheck="true">${esc(vals[cur])}</textarea>` : `<input data-v type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t.placeholder || '')}" value="${esc(vals[cur])}">`}
      <ul class="calc-checks" data-rules></ul>
      <div class="lab-readout" data-read></div>
      ${t.hint ? '<button class="btn btn-small" data-hint>💡 Hint</button><div class="lab-hint small" data-hinttext hidden>' + esc(t.hint) + '</div>' : ''}
      <div class="lab-nav"><button class="btn" data-prev-t ${cur === 0 ? 'disabled' : ''}>← Previous</button><span class="small" data-count></span>
      ${cur < tasks.length - 1 ? '<button class="btn" data-next>Next →</button>' : '<button class="btn btn-primary" data-finish>Submit lab</button>'}</div></div>`;
    const inp = box.querySelector('[data-v]');
    const update = () => {
      vals[cur] = inp.value;
      let r;
      try { r = norm(t.check(inp.value.trim())); } catch { r = { ok: false, why: '' }; }
      if (r.ok) passed[cur] = true;
      box.querySelector('[data-rules]').innerHTML = (r.rules || []).map(([ok, label]) => `<li>${ok ? '✅' : '⬜'} ${esc(label)}</li>`).join('');
      const rd = box.querySelector('[data-read]');
      rd.className = `lab-readout ${r.ok ? 'ok' : ''}`;
      rd.textContent = r.ok ? '✅ That works!' : (inp.value.trim() ? (r.why || 'Not yet.') : 'Type your answer above.');
      box.querySelector('[data-count]').textContent = `${passed.filter(Boolean).length}/${tasks.length} done`;
    };
    inp.addEventListener('input', update);
    update();
    box.querySelector('[data-hint]')?.addEventListener('click', () => { box.querySelector('[data-hinttext]').hidden = false; });
    box.querySelector('[data-prev-t]')?.addEventListener('click', () => { cur--; draw(); });
    box.querySelector('[data-next]')?.addEventListener('click', () => { cur++; draw(); });
    box.querySelector('[data-finish]')?.addEventListener('click', () => {
      const n = passed.filter(Boolean).length;
      done(Math.round((n * 100) / tasks.length), `Done ${n}/${tasks.length}: ${tasks.map((x, i) => `${x.title} ${passed[i] ? '✓' : '✗'}`).join(', ')}`);
    });
  };
  draw();
}
