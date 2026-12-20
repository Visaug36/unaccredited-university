// The deliberately clunky old-school Student Information System.
import { supabase } from '../lib/supabase.js';
import { S, enroll, drop, gradeOf, progress, M, advisorBot, sendMessage, profileName, roleLabel } from '../lib/store.js';
import { COURSES, SIS, PEOPLE, SITE } from '../data/lore.js';
import { esc, money, modal, toast, pick, clock, $ } from '../lib/util.js';
import { setCrumbs } from '../app.js';

const TABS = [['profile', 'Student Profile'], ['register', 'Registration (Add/Drop)'], ['schedule', 'Weekly Schedule'], ['transcript', 'Transcript & GPA'], ['finance', 'Financial / Tuition'], ['requests', 'Requests']];
let expiredShown = false;

function seeded(n) { // stable pseudo-random per user
  let h = 0; for (const ch of S.user.id) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return (h + n * 2654435761) >>> 0;
}
const myHolds = () => {
  const extra = JSON.parse(localStorage.getItem(`az-holds-${S.user.id}`) || '[]');
  return [...new Set([SIS.holds[seeded(1) % SIS.holds.length], SIS.holds[seeded(2) % SIS.holds.length], ...extra])];
};

export async function sis(page, [tab = 'profile']) {
  setCrumbs([['SIS', '#/sis/profile'], [TABS.find((t) => t[0] === tab)?.[1] || 'SIS']]);
  page.innerHTML = `
  <div class="sis">
    <div class="sis-top"><span class="sis-logo">${esc(SITE.name)} SIS</span> <span>Student Information System v1.0.3 · Best viewed in Internet Explorer 6 at 800×600</span>
      <span class="sis-user">User: ${esc(S.me.username)} | <a href="#/dashboard">Exit SIS</a></span></div>
    <table class="sis-frame"><tr>
      <td class="sis-menu">${TABS.map(([k, l]) => `<div><a href="#/sis/${k}" class="${k === tab ? 'on' : ''}">» ${esc(l)}</a></div>`).join('')}
        <hr><div class="sis-tiny">Server time: ${new Date().toLocaleString()}<br>Session: ${Math.floor(Math.random() * 900 + 100)} sec left</div></td>
      <td class="sis-content" id="sis-content"></td>
    </tr></table>
    <div class="sis-foot">© ${esc(SITE.full)} Registrar · Do not press Back · Do not press Refresh · Do not press</div>
  </div>`;
  const box = $('#sis-content');
  await ({ profile, register, schedule, transcript, finance, requests }[tab] || profile)(box);
  if (!expiredShown && Math.random() < 0.5) {
    expiredShown = true;
    setTimeout(() => {
      if (!location.hash.startsWith('#/sis')) return;
      modal({ title: '⚠ Session Expired', cls: 'sis-modal', body: `<p>${esc(pick(SIS.sessionExpiredMessages))}</p><p class="small">Error code: SIS-${Math.floor(Math.random() * 9000 + 1000)}</p>`, buttons: [{ label: 'OK', value: true, primary: true }] });
    }, 4000 + Math.random() * 8000);
  }
}

async function profile(box) {
  const lore = S.me.lore_key ? PEOPLE[S.me.lore_key] : null;
  box.innerHTML = `
  <h3 class="sis-h">Student Profile</h3>
  <table class="sis-table">
    <tr><th>Student ID</th><td>${esc(S.me.student_no || 'pending')}</td></tr>
    <tr><th>Name</th><td>${esc(profileName(S.me))}${S.me.nickname ? ` ("${esc(S.me.nickname)}")` : ''}</td></tr>
    <tr><th>Username</th><td>${esc(S.me.username)}</td></tr>
    <tr><th>Classification</th><td>${esc(roleLabel(S.me))}</td></tr>
    <tr><th>Major</th><td>${esc(lore?.major || 'Undeclared (ADVISOR-9000 will decide)')}</td></tr>
    <tr><th>Academic Advisor</th><td>ADVISOR-9000 (last reply: never)</td></tr>
    <tr><th>Academic Standing</th><td class="sis-red">${esc(SIS.standing)}</td></tr>
    <tr><th>Title</th><td>${esc(S.me.title || '—')}</td></tr>
    <tr><th>Enrolled courses</th><td>${S.enrollments.size}</td></tr>
    <tr><th>Holds</th><td>${myHolds().map((h) => `<div class="sis-red">${esc(h)}</div>`).join('')}</td></tr>
    <tr><th>Admitted</th><td>${new Date(S.me.created_at).toLocaleDateString()}</td></tr>
  </table>
  <p class="sis-tiny">To change your information, submit a request. It will be seen.</p>`;
}

async function register(box) {
  const render = () => {
    box.innerHTML = `
    <h3 class="sis-h">Registration · Add / Drop</h3>
    <p class="sis-tiny">Every add requires advisor approval. Approval status updates in real time (it does not).</p>
    <div class="sis-holds">${myHolds().map((h) => `<div>⚠ ${esc(h)}</div>`).join('')}</div>
    <div class="table-wrap"><table class="sis-table sis-grid">
      <tr><th>Code</th><th>Title</th><th>Cr</th><th>Instructor</th><th>Status</th><th>Action</th></tr>
      ${COURSES.map((c) => {
        const on = S.enrollments.has(c.code);
        return `<tr><td>${esc(c.code)}</td><td><a href="#/course/${c.slug}">${esc(c.title)}</a></td><td>${c.credits}</td><td>${esc(PEOPLE[c.instructor].name)}</td>
          <td>${on ? '<span class="sis-green">Registered</span><br><span class="sis-red sis-tiny">Pending advisor approval (ADVISOR-9000, forever)</span>' : '—'}</td>
          <td><button class="sis-btn" data-code="${esc(c.code)}">${on ? 'Drop' : 'Add'}</button></td></tr>`;
      }).join('')}
    </table></div>`;
    box.querySelectorAll('[data-code]').forEach((b) => b.addEventListener('click', async () => {
      const code = b.dataset.code;
      b.disabled = true; b.textContent = 'Processing…';
      await new Promise((r) => setTimeout(r, 700 + Math.random() * 900)); // authentic SIS slowness
      try {
        if (S.enrollments.has(code)) { await drop(code); toast(`Dropped ${code}. ADVISOR-9000 has read it ✓✓`); }
        else {
          await enroll(code);
          const hold = pick(SIS.holds);
          const key = `az-holds-${S.user.id}`;
          const extra = JSON.parse(localStorage.getItem(key) || '[]');
          if (!extra.includes(hold)) localStorage.setItem(key, JSON.stringify([...extra, hold].slice(-3)));
          toast(`Added ${code}. Pending advisor approval. New hold: ${hold}`);
        }
      } catch (e) { toast(e.message, 'err'); }
      render();
    }));
  };
  render();
}

function schedule(box) {
  const mine = COURSES.filter((c) => S.enrollments.has(c.code));
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const slots = ['08:00', '17:00', '19:00'];
  const grid = {};
  mine.forEach((c, i) => {
    // worst possible: every course on the same 2 days, first at 8am, then a 9-hour gap
    const d = days[(i % 2) * 2 + (i >= 6 ? 1 : 0)];
    const s = slots[i % 3];
    (grid[`${d}|${s}`] ||= []).push(c);
  });
  if (mine.length) (grid['Sat|08:00'] ||= []).push({ code: 'LAB 000', slug: '' });
  box.innerHTML = `
  <h3 class="sis-h">Weekly Schedule (optimized by ADVISOR-9000)</h3>
  ${!mine.length ? '<p class="sis-red">You are not registered in any course. Go to Registration.</p>' : ''}
  <div class="table-wrap"><table class="sis-table sis-grid"><tr><th>Time</th>${days.map((d) => `<th>${d}</th>`).join('')}</tr>
  ${slots.map((s) => `<tr><th>${s}</th>${days.map((d) => `<td>${(grid[`${d}|${s}`] || []).map((c) => (c.slug ? `<a href="#/course/${c.slug}">${esc(c.code)}</a>` : esc(c.code))).join('<br>')}</td>`).join('')}</tr>`).join('')}
  </table></div>
  <p class="sis-tiny">Gap between 08:00 and 17:00: 9 hours (Golden Gap™). Lunch: not scheduled. Saturday lab: mandatory "for balance".</p>`;
}

function letter(pct) { return SIS.grades.find((g) => pct >= g.min) || SIS.grades[SIS.grades.length - 1]; }
const POINTS = Object.fromEntries(M.GRADE_SCALE.map((g) => [g.letter, g.points]));

function transcript(box) {
  const rows = COURSES.filter((c) => S.enrollments.has(c.code) || S.courseDone.has(c.code)).map((c) => {
    const gr = gradeOf(c);
    const p = progress(c);
    const done = S.courseDone.has(c.code);
    const started = gr.sofar > 0 || p.done > 0;
    const g = started ? letter(done ? gr.percent : gr.sofar) : null;
    return { c, gr, p, done, g };
  });
  const graded = rows.filter((r) => r.g);
  const credits = graded.reduce((a, r) => a + Math.max(1, r.c.credits), 0);
  const gpa = credits ? graded.reduce((a, r) => a + POINTS[r.g.letter] * Math.max(1, r.c.credits), 0) / credits : 0;
  box.innerHTML = `
  <h3 class="sis-h">Unofficial Transcript</h3>
  <table class="sis-table"><tr><th>Student</th><td>${esc(profileName(S.me))} (${esc(S.me.student_no || '')})</td></tr><tr><th>Standing</th><td class="sis-red">${esc(SIS.standing)}</td></tr></table>
  <div class="table-wrap"><table class="sis-table sis-grid">
    <tr><th>Course</th><th>Title</th><th>Cr</th><th>Progress</th><th>Grade %</th><th>Grade</th></tr>
    ${rows.map((r) => `<tr><td>${esc(r.c.code)}</td><td>${esc(r.c.title)}</td><td>${r.c.credits}</td><td>${r.p.modsDone}/${r.p.mods} modules${r.done ? ' 🎓' : ''}</td><td>${r.g ? (r.done ? r.gr.percent : r.gr.sofar) + '%' : '—'}</td>
      <td>${r.g ? `<strong>${r.g.letter}</strong> <span class="sis-tiny">(${esc(r.g.label)})</span>` : '<span class="sis-tiny">IP (In Progress, like Prof. Later)</span>'}</td></tr>`).join('') || '<tr><td colspan="6">No courses on record.</td></tr>'}
  </table></div>
  <p><strong>Cumulative GPA: ${gpa.toFixed(2)} / 4.00</strong> <span class="sis-tiny">(weighted: quizzes 20%, assignments & labs 30%, midterm 20%, final 30%; unfinished courses use the grade so far. 0-credit courses count as 1 because ADVISOR-9000 said so.)</span></p>
  <p class="sis-tiny">Grade scale: ${SIS.grades.map((g) => `${g.letter} = ${esc(g.label)} (${g.min}+)`).join(' · ')}</p>
  <button class="sis-btn" onclick="window.print()">Print transcript</button>`;
}

function finance(box) {
  const key = `az-tuition-${S.user.id}`;
  const mult = (+localStorage.getItem(key) || 1) * (1.03 + Math.random() * 0.06);
  localStorage.setItem(key, mult);
  const opens = Math.round(Math.log(mult) / Math.log(1.06));
  const credits = COURSES.filter((c) => S.enrollments.has(c.code)).reduce((a, c) => a + c.credits, 0) || 1;
  const lines = [
    { name: `Tuition: ${credits} credit${credits === 1 ? '' : 's'} × ${money(SIS.perCredit * mult)}`, amount: credits * SIS.perCredit * mult },
    ...SIS.fees.map((f) => ({ name: f.name, amount: f.amount * mult })),
  ];
  const total = lines.reduce((a, l) => a + l.amount, 0);
  box.innerHTML = `
  <h3 class="sis-h">Statement of Account</h3>
  <p class="sis-red sis-tiny">Notice: tuition has increased ${((mult - 1) * 100).toFixed(1)}% since your first visit to this page (${opens}+ views). Each view adjusts tuition. Please stop looking.</p>
  <table class="sis-table sis-grid"><tr><th>Item</th><th>Amount (USD)</th></tr>
    ${lines.map((l) => `<tr><td>${esc(l.name)}</td><td class="num">${money(l.amount)}</td></tr>`).join('')}
    <tr class="total"><th>TOTAL DUE</th><th class="num">${money(total)}</th></tr>
  </table>
  <p class="sis-tiny">Due date: 8:00 AM. Late fee: 5:00 PM. Second late fee: 7:00 PM.</p>
  <button class="sis-btn sis-pay" id="pay">Pay Now</button>`;
  $('#pay').onclick = async () => {
    const r = await modal({
      title: 'Payment options', cls: 'sis-modal',
      body: '<p>Available payment plans:</p><p class="small">(This is a parody. No payment details are collected, ever.)</p>',
      buttons: [{ label: 'Pay in owl pellets', value: 'owl' }, { label: 'Ask Prof. Pocketson for a loan', value: 'loan', primary: true }],
    });
    if (r === 'owl') modal({ title: 'Owl pellet plan', cls: 'sis-modal', body: '<p>Hoot Overdue has reviewed your offer and declined. Tuition: increased again.</p>' });
    if (r === 'loan') modal({ title: 'Pocketson Financing', cls: 'sis-modal', body: '<p>Prof. Pocketson offers a loan at "only" 4% per week. FIN 101, Module 4, explains why that is about 670% per year, compounded. Request declined, by you, wisely.</p><p>Balance remaining: unchanged. Tuition: increased again.</p>' });
  };
}

async function requests(box) {
  const bot = advisorBot();
  const load = async () => {
    if (!bot) return [];
    const { data } = await supabase.from('messages').select('*').eq('sender_id', S.user.id).eq('recipient_id', bot.id).like('body', '[SIS%').order('created_at', { ascending: false }).limit(30);
    return data || [];
  };
  const render = async () => {
    const mine = await load();
    box.innerHTML = `
    <h3 class="sis-h">Requests</h3>
    <form id="req-form"><table class="sis-table">
      <tr><th>Request type</th><td><select name="type">${SIS.requestTypes.map((t) => `<option>${esc(t)}</option>`).join('')}</select></td></tr>
      <tr><th>Details</th><td><textarea name="details" rows="3" maxlength="800" required></textarea></td></tr>
      <tr><th></th><td><button class="sis-btn">Submit request</button> <span class="sis-tiny">Routed to: ADVISOR-9000 (Head Advisor)</span></td></tr>
    </table></form>
    <h3 class="sis-h">My requests</h3>
    <table class="sis-table sis-grid"><tr><th>Submitted</th><th>Request</th><th>Status</th></tr>
      ${mine.map((m) => `<tr><td>${new Date(m.created_at).toLocaleDateString()} ${clock(m.created_at)}</td><td>${esc(m.body)}</td><td>Read ✓✓ ${m.seen_at ? clock(m.seen_at) : ''} — no reply</td></tr>`).join('') || '<tr><td colspan="3">No requests.</td></tr>'}
    </table>`;
    $('#req-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      if (!bot) return toast('The advisor bot is missing. (Ask the admin.)', 'err');
      try { await sendMessage(`[SIS request: ${f.get('type')}] ${f.get('details')}`, bot.id); toast('Request submitted. ADVISOR-9000 has read it ✓✓'); render(); } catch (err) { toast(err.message, 'err'); }
    });
  };
  await render();
}
