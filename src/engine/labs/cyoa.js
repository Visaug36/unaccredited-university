// Choose-your-own-adventure engine. cfg = { start, nodes: { id: { text, art?, choices: [{ label, to, pts?, note? }], end?: true } } }
import { esc, md } from '../../lib/util.js';

export function mount(box, cfg, done) {
  let node = cfg.start;
  let pts = 0;
  let max = 0;
  const path = [];
  const draw = (note) => {
    const n = cfg.nodes[node];
    box.innerHTML = `<div class="lab cyoa"><div class="lab-head">📖 ${esc(cfg.title || 'Choose your path')}</div>
      ${n.art ? `<div class="cyoa-art">${n.art}</div>` : ''}
      ${note ? `<div class="cyoa-note">${md(note)}</div>` : ''}
      <div class="cyoa-text">${md(n.text)}</div>
      ${n.end ? `<div class="lab-readout ok">The end. Score: ${scoreNow()}/100</div><button class="btn btn-primary" data-fin>Submit</button> <button class="btn" data-restart>Play again</button>`
        : `<div class="cyoa-choices">${n.choices.map((c, i) => `<button class="btn" data-c="${i}">${esc(c.label)}</button>`).join('')}</div>`}</div>`;
    box.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      const c = n.choices[+b.dataset.c];
      pts += c.pts || 0;
      max += Math.max(0, ...n.choices.map((x) => x.pts || 0));
      path.push(c.label);
      node = c.to;
      draw(c.note);
    }));
    box.querySelector('[data-restart]')?.addEventListener('click', () => { node = cfg.start; pts = 0; max = 0; path.length = 0; draw(); });
    box.querySelector('[data-fin]')?.addEventListener('click', () => done(scoreNow(), `Path: ${path.join(' → ')}`));
  };
  const scoreNow = () => (max ? Math.max(0, Math.min(100, Math.round((pts * 100) / max))) : 100);
  draw();
}
