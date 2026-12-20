// Delivery route planner: tap the stops in the order you would ride them, back to the depot.
// cfg = { title, help, depot: { name, x, y }, stops: [{ name, x, y }], kmPerUnit, speedKmh, stopMin }
// Coordinates are on a 0..100 grid. Score = optimal distance / your distance.
import { esc } from '../../lib/util.js';

const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
export const routeLen = (depot, stops, order) => { let p = depot, t = 0; order.forEach((i) => { t += d(p, stops[i]); p = stops[i]; }); return t + d(p, depot); };
export function optimal(depot, stops) {
  let best = Infinity, bo = null;
  perms(stops.map((_, i) => i)).forEach((o) => { const l = routeLen(depot, stops, o); if (l < best) { best = l; bo = o; } });
  return { len: best, order: bo };
}

export function mount(box, cfg, done) {
  const { depot, stops } = cfg;
  const k = cfg.kmPerUnit || 0.1;
  const opt = optimal(depot, stops);
  let order = [];
  let shown = false;
  const draw = () => {
    const full = order.length === stops.length;
    const len = full ? routeLen(depot, stops, order) : null;
    const score = full ? Math.min(100, Math.round((opt.len * 100) / len)) : 0;
    const pts = [depot, ...order.map((i) => stops[i]), ...(full ? [depot] : [])];
    const km = (u) => (u * k).toFixed(1);
    const mins = (u) => Math.round(((u * k) / (cfg.speedKmh || 25)) * 60 + stops.length * (cfg.stopMin || 3));
    box.innerHTML = `<div class="lab route"><div class="lab-head">🏍 ${esc(cfg.title || 'Plan the route')}</div>
      <p>${esc(cfg.help || 'Tap the stops in the order you would ride them. The route goes back to the depot at the end.')}</p>
      <svg viewBox="-6 -6 112 112" class="route-map">
        ${pts.length > 1 ? `<polyline points="${pts.map((p) => `${p.x},${p.y}`).join(' ')}" class="route-line"/>` : ''}
        ${shown ? `<polyline points="${[depot, ...opt.order.map((i) => stops[i]), depot].map((p) => `${p.x},${p.y}`).join(' ')}" class="route-opt"/>` : ''}
        <rect x="${depot.x - 3}" y="${depot.y - 3}" width="6" height="6" class="route-depot"/><text x="${depot.x}" y="${depot.y - 5}" text-anchor="middle" class="route-t">${esc(depot.name)}</text>
        ${stops.map((s, i) => { const n = order.indexOf(i); return `<g data-s="${i}" class="route-stop ${n >= 0 ? 'done' : ''}"><circle cx="${s.x}" cy="${s.y}" r="4"/><text x="${s.x}" y="${s.y + 1.6}" text-anchor="middle" class="route-n">${n >= 0 ? n + 1 : ''}</text><text x="${s.x}" y="${s.y + 9}" text-anchor="middle" class="route-t">${esc(s.name)}</text></g>`; }).join('')}
      </svg>
      <div class="lab-readout ${full && score >= 95 ? 'ok' : ''}">${full ? `Your route: <strong>${km(len)} km</strong>, about ${mins(len)} min with stops · best possible: ${km(opt.len)} km · score ${score}/100` : `${order.length}/${stops.length} stops planned`}</div>
      <div class="lab-nav"><button class="btn" data-undo ${order.length ? '' : 'disabled'}>↶ Undo</button><button class="btn" data-reset>↺ Reset</button>
        ${full ? `<button class="btn" data-show>${shown ? 'Hide' : 'Show'} the best route</button><button class="btn btn-primary" data-fin>Submit (${score}/100)</button>` : ''}</div></div>`;
    box.querySelectorAll('[data-s]').forEach((g) => g.addEventListener('click', () => { const i = +g.dataset.s; if (!order.includes(i)) { order.push(i); draw(); } }));
    box.querySelector('[data-undo]')?.addEventListener('click', () => { order.pop(); draw(); });
    box.querySelector('[data-reset]').addEventListener('click', () => { order = []; shown = false; draw(); });
    box.querySelector('[data-show]')?.addEventListener('click', () => { shown = !shown; draw(); });
    box.querySelector('[data-fin]')?.addEventListener('click', () => done(score, `Route ${order.map((i) => stops[i].name).join(' → ')}: ${km(len)} km (best ${km(opt.len)} km)`));
  };
  draw();
}
