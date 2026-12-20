import { supabase } from '../lib/supabase.js';
import { S, advisorBot, sendMessage, profileName } from '../lib/store.js';
import { ADVISOR, EVENTS, PEOPLE, COURSES, SITE } from '../data/lore.js';
import { esc, avatar, modal, toast, pick, clock, $ } from '../lib/util.js';
import { setCrumbs } from '../app.js';

// ===================== Advisor's Office =====================
export async function advisor(page) {
  setCrumbs([['Advisor\'s Office']]);
  const o = PEOPLE.advisor;
  page.innerHTML = `
  <h1>📵 Advisor's Office</h1>
  <div class="card advisor-top">
    ${avatar({ name: o.name, photo: o.photo, color: o.color, size: 80 })}
    <div><strong>${esc(o.name)}</strong> · ${esc(o.title)}<p>${esc(ADVISOR.intro)}</p>
    <div class="small muted">Office hours: whenever it feels like it. Status: ${esc(o.status)}</div></div>
  </div>
  <div class="advisor-grid">
    <div class="card">
      <h2>🗓 Generate My Schedule</h2>
      <form id="sched-form" class="form-inline">
        <label>Your major <select name="major">${ADVISOR.majors.map((m, i) => `<option value="${i}">${esc(m.name)}</option>`).join('')}</select></label>
        <button class="btn btn-primary">Generate My Schedule</button>
      </form>
      <div id="sched-out"></div>
    </div>
    <div class="card">
      <h2>💬 Message ADVISOR-9000</h2>
      <p class="small muted">Opens ReadReceipt™, our parody messenger. Messages really go to the advisor bot's inbox (real Supabase rows). It will read them.</p>
      <button class="btn btn-primary" id="open-chat">Message the Advisor</button>
    </div>
  </div>`;
  $('#sched-form').addEventListener('submit', (e) => { e.preventDefault(); renderSchedule(+new FormData(e.target).get('major')); });
  $('#open-chat').onclick = () => openWhatsSeen();
}

function renderSchedule(mi) {
  const major = ADVISOR.majors[mi];
  const credits = pick([9, 24]);
  const pool = COURSES.filter((c) => S.enrollments.has(c.code));
  const courses = (pool.length >= 3 ? pool : [...COURSES].sort(() => Math.random() - 0.5)).slice(0, credits === 9 ? 3 : 8);
  const days = major.engineering ? ADVISOR.days : ADVISOR.days.slice(0, 5);
  const grid = {};
  courses.forEach((c, i) => {
    const d = days[i % days.length];
    const slot = ADVISOR.slots[i % 3];
    (grid[`${d}|${slot}`] ||= []).push(c.code);
  });
  if (major.engineering) (grid['Saturday|8:00 AM'] ||= []).push('LAB 000 (for balance)');
  const notes = [...ADVISOR.notes].sort(() => Math.random() - 0.5).slice(0, 3).map((n) => n.replace('{credits}', credits));
  if (major.engineering) notes.unshift(...ADVISOR.hellNotes);
  $('#sched-out').innerHTML = `
    <div class="sched ${major.engineering ? 'hell' : ''}">
      <div class="sched-head"><strong>${esc(major.name)}</strong> · <strong>${credits} credits</strong> (never in between) ${major.engineering ? '<span class="pill pill-hot">PREMIUM SCHEDULE 🔥</span>' : ''}</div>
      <div class="table-wrap"><table class="table sched-table"><thead><tr><th></th>${days.map((d) => `<th>${d.slice(0, 3)}</th>`).join('')}</tr></thead>
      <tbody>${ADVISOR.slots.map((s) => `<tr><th>${s}</th>${days.map((d) => `<td>${(grid[`${d}|${s}`] || []).map((x) => `<span class="sched-pill">${esc(x)}</span>`).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <ul class="small">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
      <div class="small muted">Approved by ADVISOR-9000 ✓✓ · Changes: send a message (it will read it).</div>
    </div>`;
}

async function openWhatsSeen() {
  const bot = advisorBot();
  const wrap = document.createElement('div');
  wrap.className = 'modal-back';
  wrap.innerHTML = `
  <div class="ws-phone" role="dialog" aria-label="ReadReceipt parody chat">
    <div class="ws-top"><button class="ws-back" aria-label="Close">←</button>${avatar({ name: PEOPLE.advisor.name, photo: PEOPLE.advisor.photo, color: PEOPLE.advisor.color, size: 36 })}
      <div><div class="ws-name">ADVISOR-9000 (Advisor)</div><div class="ws-status" id="ws-status">online</div></div></div>
    <div class="ws-banner">ReadReceipt™ · a parody messenger · replies sent so far: 0</div>
    <div class="ws-body" id="ws-body"><div class="ws-sys">${esc(ADVISOR.whatsappBio)}</div></div>
    <form class="ws-input" id="ws-form"><input maxlength="500" placeholder="Type a message to the advisor…" required><button aria-label="Send">➤</button></form>
  </div>`;
  document.body.appendChild(wrap);
  const close = () => { clearInterval(timer); wrap.remove(); };
  wrap.querySelector('.ws-back').onclick = close;
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  const body = $('#ws-body');
  const bubble = (m) => `<div class="ws-msg"><div>${esc(m.body)}</div><div class="ws-meta">${clock(m.created_at)} <span class="ticks seen">✓✓</span></div></div>`;
  if (bot) {
    const { data } = await supabase.from('messages').select('*').eq('sender_id', S.user.id).eq('recipient_id', bot.id).order('created_at').limit(50);
    body.insertAdjacentHTML('beforeend', (data || []).map(bubble).join(''));
    body.scrollTop = body.scrollHeight;
  }
  const status = $('#ws-status');
  const timer = setInterval(() => { status.textContent = pick(ADVISOR.whatsappAutoLines); }, 2500);
  $('#ws-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const v = input.value.trim(); if (!v) return;
    input.value = '';
    try {
      const m = bot ? await sendMessage(v, bot.id) : { body: v, created_at: new Date().toISOString() };
      body.insertAdjacentHTML('beforeend', bubble(m));
      body.scrollTop = body.scrollHeight;
      status.textContent = 'typing…';
      setTimeout(() => { status.textContent = 'Read ✓✓'; }, 1800);
    } catch (err) { toast(err.message, 'err'); }
  });
}

// ===================== Events =====================
export async function events(page) {
  setCrumbs([['Events']]);
  page.innerHTML = `
  <h1>🎤 Events</h1>
  ${EVENTS.map((ev) => {
    const h = PEOPLE[ev.host];
    return `<div class="card event ${ev.status === 'cancelled' ? 'cancelled' : ''}">
      <div class="event-head">${avatar({ name: h.name, photo: h.photo, color: h.color, size: 48 })}<div><h2>${esc(ev.title)}</h2>
      <div class="small muted">Hosted by ${esc(h.name)} · ${esc(ev.when)} · ${esc(ev.where)}</div></div></div>
      ${ev.status === 'cancelled' ? `<div class="cancel-stamp">CANCELLED</div><div class="alert alert-danger">${esc(ev.cancelReason)}</div>` : ''}
      <p>${esc(ev.body)}</p>
      ${ev.demo === 'stare' ? '<button class="btn btn-primary btn-lg" id="stare-demo">👁 Watch the staring contest live</button>' : ''}
      ${ev.status !== 'cancelled' ? `<button class="btn rsvp" data-ev="${esc(ev.id)}">RSVP</button>` : ''}
    </div>`;
  }).join('')}
  <div class="card ads-card"><h2>Sponsored</h2><div class="ads-grid">${ADS.map(([t, d]) => `<div class="ad-tile"><strong>${esc(t)}</strong><div class="small">${esc(d)}</div></div>`).join('')}</div><div class="small muted">All sponsors are fictional, like the accreditation.</div></div>`;
  $('#stare-demo')?.addEventListener('click', stareDemo);
  page.querySelectorAll('.rsvp').forEach((b) => b.addEventListener('click', () => { b.textContent = '✓ Going (unlike Prof. Later)'; b.disabled = true; }));
}

const ADS = [
  ['Forklift Express', 'One van. Every address. Eventually.'],
  ['Gary\'s Coffee Fund', 'Every donation keeps one laptop on (and then off and on again).'],
  ['Pocketson Wallet Chains', 'Designed by the only man who knows exactly how wallets leave pockets.'],
  ['Building A', 'Coming soon. Has been coming soon since founding day.'],
];

function stareDemo() {
  const steps = [
    'AI answer loaded: "The capital of the moon is Lunaville." Confidence: 99%.',
    'Dr. Blankstare is staring… (0 blinks)',
    'Dr. Blankstare: "But how do you KNOW?"',
    'The answer adds a source. The source is another AI answer.',
    'Dr. Blankstare: "And how does IT know?"',
    'The answer revises itself: "The moon has no capital. It has no cities."',
    'Dr. Blankstare blinks once, slowly. This counts as applause.',
  ];
  const wrap = document.createElement('div');
  wrap.className = 'modal-back';
  wrap.innerHTML = `<div class="modal asi"><div class="modal-head"><h3>👁 LIVE: Staring Contest vs. an AI Answer</h3></div>
    <div class="modal-body"><div class="spinner"></div><ol id="stare-steps" class="asi-steps"></ol><div id="stare-out"></div></div>
    <div class="modal-foot"><button class="btn" id="stare-close">Leave the event</button></div></div>`;
  document.body.appendChild(wrap);
  let i = 0, dead = false;
  $('#stare-close').onclick = () => { dead = true; wrap.remove(); };
  const next = () => {
    if (dead) return;
    if (i < steps.length) { $('#stare-steps').insertAdjacentHTML('beforeend', `<li>${esc(steps[i++])}</li>`); setTimeout(next, 1300 + Math.random() * 700); return; }
    wrap.querySelector('.spinner').remove();
    $('#stare-out').innerHTML = '<div class="alert alert-info"><strong>Real lesson (PHIL 210):</strong> a confident answer is not a correct one. Ask where it came from, check one primary source, and try to explain it in your own words before you rely on it.</div>';
  };
  setTimeout(next, 600);
}

// ===================== Admissions =====================
export async function admissions(page) {
  setCrumbs([['Admissions']]);
  page.innerHTML = `
  <h1>📨 Admissions</h1>
  <section class="vibe-hero"><h2 class="glow">Apply to ${esc(SITE.full)}</h2><p>Acceptance rate: 100%. Schedule satisfaction rate: 0%.</p></section>
  <div class="card">
    <form id="adm-form" class="form">
      <label>Full name<input name="name" required maxlength="60" value="${esc(profileName(S.me))}"></label>
      <label>Intended major<select name="major">${ADVISOR.majors.map((m) => `<option>${esc(m.name)}</option>`).join('')}</select></label>
      <label>Why do you want a fake degree with real skills? (min. 1 sentence)<textarea name="why" required maxlength="600" rows="3"></textarea></label>
      <label>How punctual are you? <select name="punctual"><option>Very</option><option>Mostly</option><option>Five minutes away</option></select></label>
      <label class="check"><input type="checkbox" required> I understand ADVISOR-9000 will design my schedule</label>
      <button class="btn btn-primary btn-lg">Submit application</button>
    </form>
    <div id="adm-out"></div>
  </div>`;
  $('#adm-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    f.hidden = true;
    const out = $('#adm-out');
    out.innerHTML = '<div class="spinner"></div><p class="center">Reviewing your application… ADVISOR-9000 is reading it… Read ✓✓…</p>';
    setTimeout(() => {
      out.innerHTML = `<div class="accepted"><div class="acc-big">🎉 Accepted.</div><div class="acc-sched">Your schedule: <strong>8am, 5pm, 7pm.</strong></div>
        <p class="small muted">${esc(SITE.slogan)} · Tuition will be calculated in the SIS (sit down first).</p>
        <button class="btn" id="again">Apply again (same result)</button></div>`;
      $('#again').onclick = () => { f.hidden = false; out.innerHTML = ''; };
    }, 2600);
  });
}
