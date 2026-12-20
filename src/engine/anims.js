// Animated explainers (SVG/CSS + a little JS). Each: { html(cfg) -> string, init?(el, cfg) }.
// Generic ones ("flow", "steps", "bars", "timeline") take their content from the course file's cfg.
import { esc } from '../lib/util.js';

const svg = (vb, inner, cls = '') => `<svg viewBox="${vb}" class="anim-svg ${cls}" role="img">${inner}</svg>`;

export const ANIMS = {
  // ---------- generic ----------
  // cfg: { nodes: ['Device', 'Router', 'DNS', 'Server'], label?: 'packet' }
  flow: {
    html: (c) => {
      const n = c.nodes.length, w = 120 * n;
      const boxes = c.nodes.map((t, i) => `<g><rect x="${i * 120 + 10}" y="30" width="100" height="44" rx="10" class="an-box an-c${i % 5}"/><text x="${i * 120 + 60}" y="57" text-anchor="middle" class="an-t">${esc(t)}</text></g>`).join('');
      const arrows = c.nodes.slice(1).map((_, i) => `<path d="M${i * 120 + 110} 52 H${i * 120 + 130}" class="an-arrow" marker-end="url(#ah)"/>`).join('');
      return svg(`0 0 ${w} 110`, `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="an-head"/></marker></defs>${boxes}${arrows}
        <circle r="7" class="an-dot"><animateMotion dur="${c.speed || 3}s" repeatCount="indefinite" path="M20 52 H${w - 20}"/></circle>
        ${c.label ? `<text x="${w / 2}" y="100" text-anchor="middle" class="an-s">${esc(c.label)}</text>` : ''}`);
    },
  },
  // cfg: { steps: ['…', '…'] } -> reveals one step at a time, loops
  steps: {
    html: (c) => `<ol class="an-steps">${c.steps.map((s, i) => `<li style="animation-delay:${i * 1.2}s">${esc(s)}</li>`).join('')}</ol><button class="btn btn-small" data-replay>↻ Replay</button>`,
    init: (el) => el.querySelector('[data-replay]')?.addEventListener('click', () => { const ol = el.querySelector('.an-steps'); ol.replaceWith(ol.cloneNode(true)); }),
  },
  // cfg: { bars: [['Label', value], ...], unit: '%', max }
  bars: {
    html: (c) => {
      const max = c.max || Math.max(...c.bars.map((b) => b[1]));
      return `<div class="an-bars">${c.bars.map(([l, v], i) => `<div class="an-bar-row"><span class="an-bl">${esc(l)}</span><div class="an-bar"><div class="an-fill an-c${i % 5}" style="--w:${(v * 100) / max}%;animation-delay:${i * 0.25}s"></div></div><span class="an-bv">${esc(String(v))}${esc(c.unit || '')}</span></div>`).join('')}</div>`;
    },
  },
  // cfg: { events: [['8:00', 'Class'], ...] }
  timeline: {
    html: (c) => `<div class="an-timeline">${c.events.map(([t, e], i) => `<div class="an-ev" style="animation-delay:${i * 0.6}s"><span class="an-evt">${esc(t)}</span><span class="an-evd"></span><span>${esc(e)}</span></div>`).join('')}</div>`,
  },

  // ---------- electronics ----------
  ohm: {
    html: () => `<div class="an-ohm"><div class="an-ctrls"><label>Voltage V <input type="range" min="1" max="12" value="9" data-v> <b data-vv>9 V</b></label><label>Resistance R <input type="range" min="100" max="2000" step="100" value="1000" data-r> <b data-rv>1000 Ω</b></label></div>
      ${svg('0 0 300 120', `<path d="M30 30 H270 V90 H30 Z" class="an-wire"/><rect x="130" y="20" width="60" height="20" class="an-res"/><rect x="18" y="45" width="24" height="30" rx="3" class="an-batt"/>
        ${[0, 1, 2, 3, 4, 5].map((k) => `<circle r="4" class="an-e"><animateMotion data-e dur="3s" begin="${k * 0.5}s" repeatCount="indefinite" path="M30 30 H270 V90 H30 Z"/></circle>`).join('')}`)}
      <div class="an-out">I = V / R = <b data-i>9.0 mA</b></div></div>`,
    init: (el) => {
      const v = el.querySelector('[data-v]'), r = el.querySelector('[data-r]');
      const upd = () => {
        const I = v.value / r.value;
        el.querySelector('[data-vv]').textContent = `${v.value} V`;
        el.querySelector('[data-rv]').textContent = `${r.value} Ω`;
        el.querySelector('[data-i]').textContent = `${(I * 1000).toFixed(1)} mA`;
        const dur = Math.max(0.4, Math.min(8, 0.03 / I));
        el.querySelectorAll('[data-e]').forEach((a) => a.setAttribute('dur', `${dur}s`));
      };
      v.addEventListener('input', upd); r.addEventListener('input', upd); upd();
    },
  },
  rc: {
    html: () => svg('0 0 320 160', `<path d="M30 140 H300 M30 140 V10" class="an-axis"/><text x="300" y="155" class="an-s" text-anchor="end">time (τ = RC)</text><text x="34" y="18" class="an-s">V across C</text>
      ${[1, 2, 3, 4, 5].map((k) => `<path d="M${30 + k * 54} 140 V136" class="an-axis"/><text x="${30 + k * 54}" y="152" class="an-s" text-anchor="middle">${k}τ</text>`).join('')}
      <path d="M30 140 ${Array.from({ length: 55 }, (_, i) => { const t = i / 54 * 5; return `L${30 + i * 5} ${140 - 120 * (1 - Math.exp(-t))}`; }).join(' ')}" class="an-curve"/>
      <path d="M30 20 H300" class="an-dash"/><text x="300" y="16" class="an-s" text-anchor="end">Vsupply</text><text x="84" y="58" class="an-s">63% at 1τ</text>`),
  },

  // ---------- computing ----------
  registers: {
    html: () => `<div class="an-regs"><div class="an-cpu">${['zero (x0) = 0', 't0 (x5)', 't1 (x6)', 't2 (x7)'].map((r, i) => `<div class="an-reg" data-reg="${i}"><span>${r}</span><b>${i === 0 ? '0' : '?'}</b></div>`).join('')}</div>
      <div class="an-prog">${['addi t0, zero, 5', 'addi t1, zero, 3', 'add  t2, t0, t1'].map((l, i) => `<div data-line="${i}"><code>${l}</code></div>`).join('')}</div><button class="btn btn-small" data-step>▶ Step</button> <button class="btn btn-small" data-reset>↺</button></div>`,
    init: (el) => {
      const vals = [[1, 5], [2, 3], [3, 8]];
      let pc = 0;
      const reset = () => { pc = 0; el.querySelectorAll('[data-reg] b').forEach((b, i) => { b.textContent = i === 0 ? '0' : '?'; }); el.querySelectorAll('[data-line]').forEach((l) => l.classList.remove('on')); };
      el.querySelector('[data-step]').addEventListener('click', () => {
        if (pc >= 3) return;
        el.querySelectorAll('[data-line]').forEach((l, i) => l.classList.toggle('on', i === pc));
        const [r, v] = vals[pc];
        const b = el.querySelector(`[data-reg="${r}"] b`); b.textContent = v; b.parentElement.classList.add('flash'); setTimeout(() => b.parentElement.classList.remove('flash'), 600);
        pc++;
      });
      el.querySelector('[data-reset]').addEventListener('click', reset);
    },
  },
  pointer: {
    html: () => svg('0 0 360 140', `${[0, 1, 2, 3].map((i) => `<rect x="${20 + i * 80}" y="30" width="70" height="40" class="an-box an-c${i === 2 ? 1 : 0}"/><text x="${55 + i * 80}" y="56" text-anchor="middle" class="an-t">${['7', '42', 'cups=2', '0x2a8'][i]}</text><text x="${55 + i * 80}" y="88" text-anchor="middle" class="an-s">0x2a${i * 4}</text>`).join('')}
      <path d="M295 70 C 295 120, 215 120, 215 74" class="an-arrow an-draw" marker-end="url(#ah2)"/><defs><marker id="ah2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="an-head"/></marker></defs>
      <text x="295" y="20" text-anchor="middle" class="an-s">Coffee* p</text><text x="215" y="20" text-anchor="middle" class="an-s">Coffee c</text>`),
  },
  restart: {
    html: () => `<div class="an-ram"><div class="small">RAM in use</div><div class="an-ram-bar"><div class="an-ram-fill"></div></div><div class="an-ram-cap small">programs leak memory → slow → <b>restart</b> → clean</div></div>`,
  },
  seen: {
    html: () => `<div class="an-seen"><div class="an-bub">Hello, my schedule is 8 AM, 5 PM, 7 PM 🙏<span class="an-ticks"><span class="t1">✓</span><span class="t2">✓</span></span></div><div class="an-typing">ADVISOR-9000 is typing<span>.</span><span>.</span><span>.</span></div></div>`,
  },
  neuron: {
    html: () => svg('0 0 340 140', `<circle cx="60" cy="70" r="26" class="an-box an-c2"/><circle cx="280" cy="70" r="26" class="an-box an-c3"/><text x="60" y="74" text-anchor="middle" class="an-t">A</text><text x="280" y="74" text-anchor="middle" class="an-t">B</text>
      <path d="M86 70 H254" class="an-syn"/><circle r="6" class="an-dot"><animateMotion dur="1.6s" repeatCount="indefinite" path="M86 70 H254"/></circle>
      <text x="170" y="120" text-anchor="middle" class="an-s">practice → the A→B connection thickens (neuroplasticity)</text>`),
  },
  // ---------- money ----------
  compound: {
    html: () => `<div class="an-comp"><label>Save per month <input type="range" min="10" max="300" step="10" value="100" data-m> <b data-mv>$100</b></label><label>Yearly return <input type="range" min="0" max="10" step="1" value="5" data-r> <b data-rv>5%</b></label><div class="an-comp-bars" data-bars></div><div class="an-out" data-out></div></div>`,
    init: (el) => {
      const m = el.querySelector('[data-m]'), r = el.querySelector('[data-r]');
      const upd = () => {
        const yrs = [1, 3, 5, 10, 20];
        const fv = (y) => { const i = r.value / 100 / 12, n = y * 12; return i ? m.value * ((Math.pow(1 + i, n) - 1) / i) : m.value * n; };
        const max = fv(20);
        el.querySelector('[data-mv]').textContent = `$${m.value}`; el.querySelector('[data-rv]').textContent = `${r.value}%`;
        el.querySelector('[data-bars]').innerHTML = yrs.map((y) => `<div class="an-cb"><div style="height:${(fv(y) * 100) / max}%"></div><span>${y}y</span></div>`).join('');
        el.querySelector('[data-out]').innerHTML = `After 20 years: <b>$${Math.round(fv(20)).toLocaleString()}</b> (you put in $${(m.value * 240).toLocaleString()})`;
      };
      m.addEventListener('input', upd); r.addEventListener('input', upd); upd();
    },
  },
  // ---------- optics & geometry ----------
  reflection: {
    html: () => svg('0 0 320 170', `<path d="M40 140 H280" class="an-mirror"/><path d="M160 140 V20" class="an-dash"/><text x="164" y="30" class="an-s">normal</text>
      <path d="M60 40 L160 140" class="an-ray an-draw"/><path d="M160 140 L260 40" class="an-ray an-draw2"/><text x="96" y="110" class="an-s">θi</text><text x="210" y="110" class="an-s">θr</text><text x="160" y="160" text-anchor="middle" class="an-s">angle in = angle out</text>`),
  },
  drift: {
    html: () => svg('0 0 320 180', `<text x="70" y="16" text-anchor="middle" class="an-s">sun visible</text><text x="230" y="16" text-anchor="middle" class="an-s">cloudy or blindfolded</text>
      <path d="M70 165 V30" class="an-dash"/><path d="M70 165 C66 130 74 95 70 30" class="an-ray"/><circle r="5" class="an-dot"><animateMotion dur="4s" repeatCount="indefinite" path="M70 165 C66 130 74 95 70 30"/></circle>
      <path d="M230 165 C232 120 200 95 205 70 C210 40 265 35 270 70 C275 105 225 120 200 105 C175 90 190 55 215 52" class="an-ray"/><circle r="5" class="an-dot"><animateMotion dur="6s" repeatCount="indefinite" path="M230 165 C232 120 200 95 205 70 C210 40 265 35 270 70 C275 105 225 120 200 105 C175 90 190 55 215 52"/></circle>
      <text x="160" y="178" text-anchor="middle" class="an-s">no landmark to aim at: small errors add up into loops</text>`),
  },
  circle: {
    html: () => svg('0 0 320 160', `<circle cx="80" cy="80" r="55" class="an-box an-c4"/><path d="M80 80 H135" class="an-axis"/><text x="105" y="74" class="an-s">r</text>
      <path d="M180 135 L300 135 L180 25 Z" class="an-box an-c1 an-grow"/><text x="240" y="152" text-anchor="middle" class="an-s">base = 2πr</text><text x="170" y="80" text-anchor="end" class="an-s">height r</text>
      <text x="240" y="20" text-anchor="middle" class="an-s">unroll the rings: area = ½·2πr·r = πr²</text>`),
  },
};

export function renderAnim(name, cfg = {}) {
  const a = ANIMS[name];
  if (!a) return `<div class="muted small">(animation "${esc(name)}" missing)</div>`;
  return `<div class="anim" data-anim="${esc(name)}">${a.html(cfg)}</div>`;
}
export function initAnims(root, lookup) {
  root.querySelectorAll('.anim[data-anim]').forEach((el) => { if (el.dataset.ready) return; el.dataset.ready = '1'; const a = ANIMS[el.dataset.anim]; a?.init?.(el, lookup?.(el) || {}); });
}
