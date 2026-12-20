// Small helpers shared by every view.

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Inline formatting on already-escaped text: **bold** and {{code}}
const inline = (s) =>
  s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\{\{(.+?)\}\}/g, '<code>$1</code>');

// Lore mini-markup -> HTML (see the header of src/data/lore.js). Always escapes first.
export function md(text) {
  const lines = String(text ?? '').split('\n');
  let out = '', para = [], list = [], code = null;
  const flushPara = () => { if (para.length) { out += `<p>${inline(esc(para.join(' ')))}</p>`; para = []; } };
  const flushList = () => { if (list.length) { out += `<ul>${list.map((l) => `<li>${inline(esc(l))}</li>`).join('')}</ul>`; list = []; } };
  for (const raw of lines) {
    if (raw.trim() === '~~~') {
      if (code === null) { flushPara(); flushList(); code = []; }
      else { out += `<pre class="code">${esc(code.join('\n'))}</pre>`; code = null; }
      continue;
    }
    if (code !== null) { code.push(raw); continue; }
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); continue; }
    if (line.startsWith('- ')) { flushPara(); list.push(line.slice(2)); continue; }
    flushList(); para.push(line);
  }
  if (code !== null) out += `<pre class="code">${esc(code.join('\n'))}</pre>`;
  flushPara(); flushList();
  return out;
}

// Plain user text -> HTML with line breaks
export const text = (s) => esc(s).replace(/\n/g, '<br>');

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function initials(name) {
  return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
}

export function hashColor(s) {
  let h = 0;
  for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return `hsl(${Math.abs(h) % 360} 55% 45%)`;
}

// Avatar: photo if present, otherwise an initials circle (drop real photos in later)
export function avatar({ name, photo, color, size = 36, cls = '' }) {
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px;`;
  if (photo && photo.startsWith('private:')) return `<img class="avatar ${cls}" style="${st}background:${esc(color || hashColor(name))}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" data-private="${esc(photo.slice(8))}" alt="${esc(name)}">`;
  if (photo) return `<img class="avatar ${cls}" style="${st}" src="${esc(photo)}" alt="${esc(name)}">`;
  return `<span class="avatar ${cls}" style="${st}background:${esc(color || hashColor(name))}">${esc(initials(name))}</span>`;
}

export function timeAgo(iso) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export const clock = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

export function toast(msg, kind = 'info') {
  let box = document.getElementById('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = `toast toast-${kind}`;
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3800);
  setTimeout(() => t.remove(), 4400);
}

// Simple modal. Returns a promise that resolves with the clicked button's value.
export function modal({ title, body, buttons = [{ label: 'OK', value: true, primary: true }], cls = '', collect = false }) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-back';
    wrap.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">
      <div class="modal-head"><h3>${title}</h3><button class="modal-x" aria-label="Close">×</button></div>
      <div class="modal-body">${body}</div>
      <div class="modal-foot">${buttons.map((b, i) => `<button class="btn ${b.primary ? 'btn-primary' : ''} ${b.danger ? 'btn-danger' : ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>
    </div>`;
    const close = (v) => {
      const fields = Object.fromEntries([...wrap.querySelectorAll('input[id],select[id],textarea[id]')].map((el) => [el.id, el.value]));
      wrap.remove();
      resolve(collect ? { value: v, fields } : v);
    };
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.classList.contains('modal-x')) close(null);
      const b = e.target.closest('[data-i]');
      if (b) close(buttons[+b.dataset.i].value);
    });
    document.body.appendChild(wrap);
    wrap.querySelector('.modal-foot .btn')?.focus();
  });
}

export function fixPopup(correction) {
  return modal({
    title: '🔧 Correction by TA Fixwell',
    cls: 'modal-fix',
    body: `<div class="fix-head">${avatar({ name: 'Tamsin Fixwell', photo: '/img/cast/fixwell.webp', color: '#7FB685', size: 44 })}<div><strong>TA Tamsin Fixwell</strong> · Teaching Assistant<br><small>Quietly correcting the lecture so you learn the real thing</small></div></div>${md(correction)}`,
    buttons: [{ label: 'Thanks, Fixwell 🙏', value: true, primary: true }],
  });
}

export function debounce(fn, ms = 300) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
