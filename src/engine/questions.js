// Mixed-format questions: render, read answer, grade, feedback.
import { esc, md } from '../lib/util.js';

const shuffle = (arr, seed) => {
  const a = arr.map((v, i) => [v, i]);
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.;]+$/, '');

export const TYPE_LABEL = { mcq: 'Multiple choice', tf: 'True / False', fill: 'Fill in the blank', match: 'Matching', order: 'Ordering', out: 'What is the output?' };

export function render(q, i, seed) {
  const head = `<legend><span class="qn">${i + 1}.</span> <span class="qtype">${TYPE_LABEL[q.type]}</span> ${md(q.q).replace(/^<p>|<\/p>$/g, '')}</legend>`;
  let body = '';
  if (q.type === 'mcq') body = shuffle(q.options, seed + i * 13).map(([o, j]) => `<label class="opt"><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join('');
  if (q.type === 'tf') body = `<label class="opt"><input type="radio" name="q${i}" value="true"> True</label><label class="opt"><input type="radio" name="q${i}" value="false"> False</label>`;
  if (q.type === 'fill') body = `<input class="fill-in" name="q${i}" autocomplete="off" placeholder="Type your answer">`;
  if (q.type === 'out') body = `<pre class="code">${esc(q.code)}</pre><textarea class="fill-in mono" name="q${i}" rows="2" placeholder="Type the exact output"></textarea>`;
  if (q.type === 'match') {
    const rights = shuffle(q.pairs.map((p) => p[1]), seed + i);
    body = `<div class="match-grid">${q.pairs.map(([l], j) => `<div class="match-row"><span class="match-l">${esc(l)}</span><select name="q${i}-${j}"><option value="">— pick —</option>${rights.map(([r]) => `<option>${esc(r)}</option>`).join('')}</select></div>`).join('')}</div>`;
  }
  if (q.type === 'order') {
    const items = shuffle(q.items, seed + i * 7);
    body = `<ol class="order-list" data-q="${i}">${items.map(([v, k]) => `<li draggable="true" data-k="${k}"><span class="drag">⠿</span><span class="ord-t">${esc(v)}</span><span class="ord-btns"><button type="button" class="btn btn-small" data-up>▲</button><button type="button" class="btn btn-small" data-down>▼</button></span></li>`).join('')}</ol>`;
  }
  return `<fieldset class="q" data-q="${i}">${head}${body}<div class="q-feedback" hidden></div></fieldset>`;
}

// enable drag + up/down on ordering lists
export function bindOrdering(root) {
  root.querySelectorAll('.order-list').forEach((ol) => {
    let dragged = null;
    ol.addEventListener('click', (e) => {
      const li = e.target.closest('li'); if (!li) return;
      if (e.target.closest('[data-up]') && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling);
      if (e.target.closest('[data-down]') && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li);
    });
    ol.addEventListener('dragstart', (e) => { dragged = e.target.closest('li'); dragged?.classList.add('dragging'); });
    ol.addEventListener('dragend', () => { dragged?.classList.remove('dragging'); dragged = null; });
    ol.addEventListener('dragover', (e) => {
      e.preventDefault();
      const over = e.target.closest('li');
      if (!dragged || !over || over === dragged) return;
      const r = over.getBoundingClientRect();
      ol.insertBefore(dragged, e.clientY > r.top + r.height / 2 ? over.nextSibling : over);
    });
  });
}

export function read(q, i, form) {
  const fd = new FormData(form);
  if (q.type === 'mcq') return fd.get(`q${i}`) === null ? null : +fd.get(`q${i}`);
  if (q.type === 'tf') return fd.get(`q${i}`) === null ? null : fd.get(`q${i}`) === 'true';
  if (q.type === 'fill' || q.type === 'out') return String(fd.get(`q${i}`) ?? '');
  if (q.type === 'match') return q.pairs.map((_, j) => fd.get(`q${i}-${j}`) || '');
  if (q.type === 'order') return [...form.querySelectorAll(`.order-list[data-q="${i}"] li`)].map((li) => +li.dataset.k);
  return null;
}

// Returns a score between 0 and 1. "key" is the (possibly deliberately wrong) answer key used for grading.
export function grade(q, given) {
  if (given === null || given === undefined) return 0;
  if (q.type === 'mcq') return given === (q.key ?? q.answer) ? 1 : 0;
  if (q.type === 'tf') return given === q.answer ? 1 : 0;
  if (q.type === 'fill') return q.answers.some((a) => norm(a) === norm(given)) ? 1 : 0;
  if (q.type === 'out') return [q.answer, ...(q.answers || [])].some((a) => norm(a).replace(/\s/g, '') === norm(given).replace(/\s/g, '')) ? 1 : 0;
  if (q.type === 'match') { const ok = q.pairs.filter((p, j) => given[j] === p[1]).length; return ok / q.pairs.length; }
  if (q.type === 'order') { const ok = given.filter((k, pos) => k === pos).length; return ok === given.length ? 1 : ok / given.length / 2; }
  return 0;
}

export function correctText(q) {
  if (q.type === 'mcq') return q.options[q.key ?? q.answer];
  if (q.type === 'tf') return q.answer ? 'True' : 'False';
  if (q.type === 'fill') return q.answers[0];
  if (q.type === 'out') return q.answer;
  if (q.type === 'match') return q.pairs.map((p) => `${p[0]} → ${p[1]}`).join(' · ');
  if (q.type === 'order') return q.items.join(' → ');
  return '';
}

export function feedback(q, score, reveal = true) {
  const right = score >= 0.999;
  const partial = !right && score > 0;
  const key = q.key !== undefined && q.key !== q.answer;
  return `${right ? '✅ Correct' : partial ? `🟡 Partly right (${Math.round(score * 100)}%)` : '❌ Wrong'}.
    ${!right && reveal ? `<span>${key ? 'Answer key says' : 'Answer'}: <strong>${esc(correctText(q))}</strong>.</span>` : ''}
    ${reveal && q.explain ? `<span>${md(q.explain).replace(/^<p>|<\/p>$/g, '')}</span>` : ''}
    ${q.fix ? `<button type="button" class="btn btn-small" data-fix-q>🔧 TA Fixwell's correction</button>` : ''}`;
}
