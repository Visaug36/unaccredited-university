import { coverUrl } from '../data/assets.js';
import { supabase } from '../lib/supabase.js';
import { S, progress, courseByCode, person, leaderboard, profileName, profileColor, profileStatus, mySubmission, gradeOf, M } from '../lib/store.js';
import { COURSES, SITE, PEOPLE, EVENTS } from '../data/lore.js';
import { esc, avatar, timeAgo, modal, $, pick } from '../lib/util.js';
import { setCrumbs } from '../app.js';

// ---------- course cards (portal style) ----------
const hashN = (str) => [...String(str)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
export const TERM = 'Fall 2026-2027';
export const sectionOf = (c) => 'ABCDEFR'[hashN(c.code) % 7];
export const insInitials = (c) => { const w = person(c.instructor).name.split(/\s+/); return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : w[0].slice(0, 2)).toUpperCase(); };
export const portalTitle = (c) => `${c.title} - Section ${sectionOf(c)} - ${insInitials(c)}`;
const starred = () => new Set(JSON.parse(localStorage.getItem('az-starred') || '[]'));
const hidden = () => new Set(JSON.parse(localStorage.getItem('az-hidden') || '[]'));
const saveSet = (k, set) => localStorage.setItem(k, JSON.stringify([...set]));
export function cover(c) {
  const h = hashN(c.code);
  const waves = [0, 1, 2].map((i) => `<path d="M${-20 + i * 30} 140 C ${60 + i * 25} ${20 + ((h >> i) % 40)}, ${150 - i * 10} ${10 + i * 20}, 340 ${30 + i * 25}" stroke="rgba(255,255,255,${0.18 + i * 0.07})" stroke-width="${18 - i * 5}" fill="none"/>`).join('');
  const img = coverUrl(c, true);
  if (img) return `<div class="cc-cover cc-img" style="background:url('${img}') center/cover, ${esc(c.banner)}"><span class="cc-chip">${esc(c.code)}<small>SECTION ${sectionOf(c)}</small></span></div>`;
  return `<div class="cc-cover" style="background:${esc(c.banner)}"><svg viewBox="0 0 320 140" preserveAspectRatio="none" aria-hidden="true">${waves}</svg><span class="cc-chip">${esc(c.code)}<small>SECTION ${sectionOf(c)}</small></span></div>`;
}
export function courseCard(c, { view = 'card' } = {}) {
  const p = progress(c);
  const enrolled = S.enrollments.has(c.code);
  const star = starred().has(c.code);
  const done = S.courseDone.has(c.code);
  const meta = `<div class="cc-term">${TERM}</div>${enrolled ? `<div class="progress thin"><div style="width:${p.pct}%"></div></div><div class="small muted">${p.pct}% complete${done ? ' · 🎓 finished' : ''}</div>` : '<div class="small muted">Not enrolled</div>'}`;
  return `<div class="course-card ${view}" data-code="${esc(c.code)}">
    ${view !== 'list' ? `<a href="#/course/${c.slug}" class="cc-img" tabindex="-1">${cover(c)}</a>` : ''}
    <button class="cc-star ${star ? 'on' : ''}" data-star="${esc(c.code)}" aria-label="${star ? 'Unstar' : 'Star'} this course" aria-pressed="${star}">${star ? '★' : '☆'}</button>
    <div class="cc-body">
      <a class="cc-title" href="#/course/${c.slug}">${esc(portalTitle(c))}</a>
      ${meta}
      ${view === 'summary' ? `<p class="small">${esc(c.description)}</p>` : ''}
      <div class="cc-more"><button class="cc-dots" data-dots="${esc(c.code)}" aria-label="Course actions">⋮</button>
        <div class="cc-menu" hidden><button data-star="${esc(c.code)}">${star ? 'Unstar this course' : 'Star this course'}</button><button data-hide="${esc(c.code)}">${hidden().has(c.code) ? 'Restore to view' : 'Remove from view'}</button><a href="#/course/${c.slug}/grades">Grades</a></div></div>
    </div></div>`;
}

function visitorCount() {
  const k = 'az-visits';
  const n = (+localStorage.getItem(k) || 0) + 1;
  localStorage.setItem(k, n);
  return String(1337420 + n * 7 + Math.floor(Math.random() * 50)).padStart(8, '0');
}

export function onlinePanel() {
  const list = [...S.online.values()];
  if (!list.length) return '<div class="muted small">Nobody is online. Prof. Later is five minutes away.</div>';
  return list.map((o) => {
    const p = S.profiles.get(o.user_id) || { id: o.user_id, display_name: o.display_name, lore_key: o.lore_key };
    return `<div class="online-item">${avatar({ name: profileName(p), photo: p.avatar_url, color: profileColor(p), size: 34 })}<span class="dot big"></span>
      <div><a href="#/messages/${esc(p.id)}"><strong>${esc(profileName(p))}</strong></a><div class="small muted">${esc(profileStatus(p))}</div></div></div>`;
  }).join('');
}

export async function dashboard(page) {
  setCrumbs([['Dashboard']]);
  const mine = COURSES.filter((c) => S.enrollments.has(c.code));
  const deadlines = [{ title: 'Plan your week (Prof. Later will not)', course: 'TIME 101', slug: 'time101', when: 'due 8:00 AM' }];
  const times = ['due 8:00 AM', 'due 5:00 PM', 'due 7:00 PM'];
  mine.forEach((c, i) => {
    const a = M.gradedItemsOf(c).find((x) => !mySubmission(x.id));
    if (a) deadlines.push({ title: a.title, course: c.code, slug: c.slug, when: times[i % 3] });
  });
  deadlines.push({ title: 'Get a reply from ADVISOR-9000', course: 'Registrar', when: 'due never' });
  const sotm = PEOPLE[SITE.studentOfTheMonth.who];

  page.innerHTML = `
  <div class="marquee" aria-hidden="true"><div class="marquee-inner">${esc(SITE.marquee)} &nbsp;&nbsp;&nbsp; ${esc(SITE.marquee)}</div></div>
  <section class="vibe-hero">
    <h1 class="glow">Welcome back, ${esc(profileName(S.me))} 👋</h1>
    <p>${esc(SITE.slogan)} · You are currently: <strong>${esc(S.me.title || 'Student (provisionally)')}</strong></p>
  </section>
  <div class="dash-grid">
    <div class="dash-main">
      <div class="card">
        <div class="card-head"><h2>My courses</h2><a href="#/courses?all=1" class="small">Browse all ${COURSES.length} courses →</a></div>
        ${mine.length ? `<div class="course-grid">${mine.map((c) => courseCard(c)).join('')}</div>`
          : `<div class="empty">You are not enrolled in anything. TIME 101 is mandatory for everyone. <a class="btn btn-primary" href="#/course/time101">Go to TIME 101</a></div>`}
      </div>
      <div class="card">
        <h2>🏆 Leaderboard</h2>
        <div id="leaderboard" class="lb-grid"><div class="loading">Counting trophies…</div></div>
      </div>
      <div class="card">
        <h2>Recent activity</h2>
        <div id="activity-feed"><div class="loading">Loading the gossip…</div></div>
      </div>
      <div class="card news-card">
        <div class="card-head"><h2>📰 The Overdue Gazette</h2><span class="small muted">Campus news · this week</span></div>
        <ul class="gazette">${NEWS.map(([h, b]) => `<li><strong>${esc(h)}</strong><div class="small muted">${esc(b)}</div></li>`).join('')}</ul>
      </div>
      <div class="construction">🚧 Under construction since forever 🚧<div class="small">This section will contain the Alumni Network once someone graduates. Building A is also under construction.</div></div>
    </div>
    <aside class="dash-side">
      <div class="card">
        <h2>Upcoming deadlines</h2>
        <ul class="deadlines">${deadlines.slice(0, 7).map((d) => `<li><span class="dl-icon">⏰</span><div>${d.slug ? `<a href="#/course/${d.slug}">${esc(d.title)}</a>` : `<strong>${esc(d.title)}</strong>`}<div class="small muted">${esc(d.course)} — ${esc(d.when)}</div></div></li>`).join('')}</ul>
      </div>
      <div class="card">
        <h2>🟢 Online now</h2>
        <div id="online-panel">${onlinePanel()}</div>
      </div>
      <div class="sotm">
        <div class="sotm-title">⭐ STUDENT OF THE MONTH ⭐</div>
        ${avatar({ name: sotm.name, photo: sotm.photo, color: sotm.color, size: 64, cls: 'sotm-pic' })}
        <div class="sotm-name">${esc(sotm.name)}</div>
        <div class="sotm-why">${esc(SITE.studentOfTheMonth.reason)}</div>
      </div>
      <div class="sponsor-card"><span class="s3-k">Sponsored by</span><strong>Forklift Express</strong><span class="s3-en">One van. Every address. Eventually.</span></div>
      <div class="visitor">You are visitor number<div class="counter">${visitorCount().split('').map((d) => `<span>${d}</span>`).join('')}</div><div class="small">since the website was built at 3 AM</div></div>
    </aside>
  </div>`;

  const onOnline = () => { const el = $('#online-panel'); if (el) el.innerHTML = onlinePanel(); else document.removeEventListener('az:online', onOnline); };
  document.addEventListener('az:online', onOnline);
  renderLeaderboard();
  renderFeed();
}

async function renderLeaderboard() {
  const box = $('#leaderboard');
  let rows;
  try { rows = await leaderboard(); } catch (e) { if (box) box.innerHTML = `<div class="alert alert-danger">${esc(e.message)}</div>`; return; }
  if (!box) return;
  const row = (r, val) => {
    const p = S.profiles.get(r.user_id) || r;
    return `<li>${avatar({ name: profileName(p), photo: p.avatar_url, color: profileColor(p), size: 26 })}<span class="lb-name">${esc(profileName(p))}</span><span class="lb-val">${esc(val)}</span></li>`;
  };
  const finished = [...rows].filter((r) => r.finished > 0).sort((a, b) => b.finished - a.finished).slice(0, 5);
  const quiz = [...rows].filter((r) => (r.avg_grade ?? r.best_avg) !== null).sort((a, b) => (b.avg_grade ?? b.best_avg) - (a.avg_grade ?? a.best_avg)).slice(0, 5);
  const badges = [...rows].filter((r) => r.badges > 0).sort((a, b) => b.badges - a.badges).slice(0, 5);
  const ghosts = [...rows].filter((r) => r.enrolled > 0 && r.finished === 0).sort((a, b) => b.enrolled - a.enrolled).slice(0, 5);
  box.innerHTML = `
    <div class="lb"><h3>🎓 Most courses finished</h3><ol>${finished.map((r) => row(r, `${r.finished} done`)).join('') || '<li class="muted">Nobody finished anything yet.</li>'}</ol></div>
    <div class="lb"><h3>🧠 Best average grade</h3><ol>${quiz.map((r) => row(r, `${Math.round(r.avg_grade ?? r.best_avg)}%`)).join('') || '<li class="muted">No grades yet.</li>'}</ol></div>
    <div class="lb"><h3>🏅 Most badges</h3><ol>${badges.map((r) => row(r, `${r.badges} badges`)).join('') || '<li class="muted">No badges yet.</li>'}</ol></div>
    <div class="lb lb-ghost"><h3>👻 Add/Drop Award</h3><ol>${ghosts.map((r) => row(r, `${r.enrolled} enrolled, 0 finished`)).join('') || '<li class="muted">Everyone who enrolled finished something. Suspicious.</li>'}</ol><div class="small muted">Enrolled, then vanished. Prof. Later presents this award (remotely).</div></div>`;
}

async function renderFeed() {
  const box = $('#activity-feed');
  const [done, posts] = await Promise.all([
    supabase.from('course_completions').select('*').order('completed_at', { ascending: false }).limit(8),
    supabase.from('forum_posts').select('id, course_code, user_id, created_at, kind').order('created_at', { ascending: false }).limit(8),
  ]);
  if (!box) return;
  const items = [
    ...(done.data || []).map((d) => ({ at: d.completed_at, html: `🎓 <strong>${esc(profileName(S.profiles.get(d.user_id)))}</strong> finished <a href="#/course/${courseByCode(d.course_code)?.slug || ''}">${esc(d.course_code)}</a>` })),
    ...(posts.data || []).map((d) => ({ at: d.created_at, html: `💬 <strong>${esc(profileName(S.profiles.get(d.user_id)))}</strong> ${d.kind === 'announcement' ? 'made an announcement' : 'posted'} in <a href="#/course/${courseByCode(d.course_code)?.slug || ''}/forum">${esc(d.course_code)}</a>` })),
    { at: new Date(Date.now() - 3600e3).toISOString(), html: '🦹 <strong>Prof. Pocketson</strong> "found" a charger in the library' },
    { at: new Date(Date.now() - 7200e3).toISOString(), html: '📵 <strong>ADVISOR-9000</strong> left 14 students on read' },
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 12);
  box.innerHTML = `<ul class="feed">${items.map((i) => `<li>${i.html}<span class="small muted"> · ${timeAgo(i.at)}</span></li>`).join('')}</ul>`;
}

export async function siteHome(page) {
  setCrumbs([['Site home']]);
  page.innerHTML = `
  <section class="home-hero"><img src="/img/hero.svg" alt="A graduate throwing caps into the sky"><div class="hero-label">${esc(SITE.full)} · ${esc(SITE.slogan)}</div></section>
  <section class="home-intro">
    <h2 class="home-kicker">Your Digital Campus at ${esc(SITE.full)}</h2>
    <p class="home-lead">Access your courses, academic resources, learning activities and university services through one connected digital learning environment. Built at 3 AM, reviewed by your advisor (read ✓✓).</p>
  </section>
  <div class="feature-cards">
    ${[
      ['📚', 'Learn', `Access course materials, lectures, assignments and quizzes for all ${COURSES.length} courses, from C++ with a professor who fears pointers to scam awareness with a reformed thief. Fake degree, real skills.`, '#/courses?all=1'],
      ['🤝', 'Connect', 'Chat with classmates, post in the forums and message your advisor in real time. ADVISOR-9000 reads everything. It answers nothing.', '#/messages'],
      ['🏆', 'Achieve', 'Track your activities, earn badges, climb the leaderboard and stay focused on reaching your academic goals. Or at least on enrolling in them.', '#/leaderboard'],
    ].map(([i, t, d, h]) => `<a class="feature-card" href="${h}"><span class="fc-icon">${i}</span><h3>${t}</h3><div class="fc-box">${esc(d)}</div></a>`).join('')}
  </div>
  <p class="home-foot"><span>Learn • Connect • Achieve</span> — Your ${esc(SITE.name)} learning experience, all in one place.</p>`;
}

const YEARS = [['all', 'All years'], ['1', 'Year 1 (100s)'], ['2', 'Year 2 (200s)'], ['3', 'Year 3 (300s)'], ['g', 'Graduate (400+)'], ['x', 'Cursed (000, 666, 999)']];
const yearOf = (c) => { const n = +(c.code.match(/\d+/) || [0])[0]; if ([0, 666, 999].includes(n)) return 'x'; if (n >= 400) return 'g'; return String(Math.max(1, Math.floor(n / 100))); };
const SHOWS = [['enrolled', 'My courses'], ['all', 'All courses'], ['starred', 'Starred'], ['hidden', 'Removed from view']];
const PROGS = [['all', 'All'], ['notstarted', 'Not started'], ['inprogress', 'In progress'], ['completed', 'Completed']];
const SORTS = [['name', 'Sort by course name'], ['code', 'Sort by course code'], ['last', 'Sort by last accessed']];
const VIEWS = [['card', 'Card'], ['list', 'List'], ['summary', 'Summary']];

export async function myCourses(page) {
  setCrumbs([['Course overview']]);
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const saved = JSON.parse(localStorage.getItem('az-overview') || '{}');
  const st = { show: q.get('all') ? 'all' : (saved.show || (S.enrollments.size ? 'enrolled' : 'all')), year: saved.year || 'all', prog: saved.prog || 'all', sort: saved.sort || 'name', view: saved.view || 'card', text: '' };
  const label = (list, v) => list.find((x) => x[0] === v)[1];
  const dd = (key, list, short) => `<div class="ov-dd"><button class="btn-outline" data-dd="${key}" aria-haspopup="true">${esc(short ? short(st[key]) : label(list, st[key]))} <span class="caret">⌄</span></button>
    <div class="ov-menu" hidden>${list.map(([v, l]) => `<button data-set="${key}" data-v="${v}" class="${st[key] === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div></div>`;
  const draw = () => {
    localStorage.setItem('az-overview', JSON.stringify({ show: st.show, year: st.year, prog: st.prog, sort: st.sort, view: st.view }));
    const star = starred(), hid = hidden();
    let list = COURSES.filter((c) => {
      if (st.show === 'hidden') { if (!hid.has(c.code)) return false; } else if (hid.has(c.code)) return false;
      if (st.show === 'enrolled' && !S.enrollments.has(c.code)) return false;
      if (st.show === 'starred' && !star.has(c.code)) return false;
      if (st.year !== 'all' && yearOf(c) !== st.year) return false;
      const p = progress(c);
      if (st.prog === 'completed' && !S.courseDone.has(c.code)) return false;
      if (st.prog === 'notstarted' && (p.done > 0 || S.courseDone.has(c.code))) return false;
      if (st.prog === 'inprogress' && (p.done === 0 || S.courseDone.has(c.code))) return false;
      if (st.text) { const hay = `${c.code} ${c.title} ${c.description} ${person(c.instructor).name}`.toLowerCase(); if (!hay.includes(st.text)) return false; }
      return true;
    });
    const last = (c) => +localStorage.getItem(`az-last-${c.code}`) || 0;
    list.sort((a, b) => (st.sort === 'code' ? a.code.localeCompare(b.code) : st.sort === 'last' ? last(b) - last(a) : a.title.replace(/^\W+/, '').localeCompare(b.title.replace(/^\W+/, ''))));
    list.sort((a, b) => star.has(b.code) - star.has(a.code));
    page.querySelector('#ov-filters').innerHTML = `${dd('show', SHOWS, (v) => (v === 'all' ? 'All' : label(SHOWS, v)))}${dd('year', YEARS, (v) => (v === 'all' ? 'Year' : label(YEARS, v)))}${dd('prog', PROGS, (v) => (v === 'all' ? 'Progress' : label(PROGS, v)))}`;
    page.querySelector('#ov-sort').innerHTML = dd('sort', SORTS) + dd('view', VIEWS);
    page.querySelector('#ov-list').className = `ov-list view-${st.view}`;
    page.querySelector('#ov-list').innerHTML = list.map((c) => courseCard(c, { view: st.view })).join('')
      || `<div class="empty">No courses match. ${st.show === 'enrolled' ? '<button class="btn-link" data-set="show" data-v="all">Show all courses</button>' : ''}</div>`;
    page.querySelector('#ov-count').textContent = `${list.length} course${list.length === 1 ? '' : 's'}`;
  };
  page.innerHTML = `
  <div class="overview">
    <div class="ov-head"><h1>Course overview</h1></div>
    <div class="ov-controls">
      <div class="ov-row" id="ov-filters"></div>
      <input class="ov-search" id="ov-search" type="search" placeholder="Search" aria-label="Search courses">
      <div class="ov-row" id="ov-sort"></div>
    </div>
    <div class="ov-body"><div class="small muted" id="ov-count"></div><div id="ov-list"></div></div>
  </div>`;
  draw();
  page.querySelector('#ov-search').addEventListener('input', (e) => { st.text = e.target.value.trim().toLowerCase(); draw(); });
  page.querySelector('.overview').addEventListener('click', (e) => {
    const t = e.target.closest('button');
    page.querySelectorAll('.ov-menu, .cc-menu').forEach((m) => { if (!t || m.previousElementSibling !== t) m.hidden = true; });
    if (!t) return;
    if (t.dataset.dd) { const m = t.nextElementSibling; m.hidden = !m.hidden; return; }
    if (t.dataset.dots) { const m = t.nextElementSibling; m.hidden = !m.hidden; return; }
    if (t.dataset.set) { st[t.dataset.set] = t.dataset.v; draw(); return; }
    if (t.dataset.star) { const s2 = starred(); s2.has(t.dataset.star) ? s2.delete(t.dataset.star) : s2.add(t.dataset.star); saveSet('az-starred', s2); draw(); return; }
    if (t.dataset.hide) { const h = hidden(); h.has(t.dataset.hide) ? h.delete(t.dataset.hide) : h.add(t.dataset.hide); saveSet('az-hidden', h); draw(); }
  });
}

export async function leaderboardPage(page) {
  setCrumbs([['Reports'], ['Leaderboard']]);
  page.innerHTML = '<div class="card"><h1>🏆 Leaderboard</h1><p class="small muted">Live from everyone\'s grades, quizzes and finished courses. The Add/Drop Award is presented with love.</p><div id="leaderboard" class="lb-grid"><div class="loading">Counting trophies…</div></div></div>';
  await renderLeaderboard();
}

export async function calendar(page) {
  setCrumbs([['Calendar']]);
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const first = new Date(y, m, 1);
  const days = new Date(y, m + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7; // Monday first
  const mine = COURSES.filter((c) => S.enrollments.has(c.code));
  const evs = {};
  const add = (d, html) => { (evs[d] ||= []).push(html); };
  for (let d = 1; d <= days; d++) {
    const dow = new Date(y, m, d).getDay();
    if (dow === 0) continue;
    if (d % 7 === 1) add(d, '<span class="ev ev-advisor">8:00 Weekly plan due</span>');
    mine.forEach((c, i) => { if ((d + i) % 5 === 0) add(d, `<a class="ev" href="#/course/${c.slug}">${['8:00', '17:00', '19:00'][i % 3]} ${esc(c.code)}</a>`); });
  }
  add(Math.min(13, days), '<span class="ev ev-cancel">09:00 Punctuality keynote (POSTPONED)</span>');
  add(Math.min(18, days), '<span class="ev">17:00 Scam Clinic</span>');
  add(Math.min(20, days), '<span class="ev">10:00 Fleet Day (one van)</span>');
  add(now.getDate(), '<span class="ev ev-today">Today: ADVISOR-9000 read your message</span>');
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push('<div class="cal-cell empty"></div>');
  for (let d = 1; d <= days; d++) cells.push(`<div class="cal-cell ${d === now.getDate() ? 'today' : ''}"><div class="cal-d">${d}</div>${(evs[d] || []).join('')}</div>`);
  page.innerHTML = `
  <h1>Calendar · ${now.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</h1>
  <div class="card"><p class="muted small">Every class is at 8:00, 17:00 or 19:00. ADVISOR-9000 designed this calendar. Events: ${EVENTS.length}. Events Prof. Later attended: 0.</p>
  <div class="cal-head">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<div>${d}</div>`).join('')}</div>
  <div class="cal-grid">${cells.join('')}</div></div>`;
}

export async function notFound(page) {
  setCrumbs([['404']]);
  page.innerHTML = `<div class="card empty"><h1>404</h1><p>This page was "borrowed" by Prof. Pocketson. He says he will return it.</p><a class="btn" href="#/dashboard">Back to the Dashboard</a></div>`;
}

const NOTIFS = [
  'ADVISOR-9000 has read your message ✓✓',
  'Prof. Later is five minutes away',
  'Prof. Pocketson has "found" your notification',
  'Gary turned your notifications off and on again',
  'Dr. Nullptr found a memory leak in your inbox',
  'Duke Sudo ran sudo on the notification server',
  'Dr. Blankstare asks: but how do you KNOW this is a notification?',
  'Madame Forklift says your notification is out for delivery',
  'Your tuition went up',
];
export function notifications() {
  const list = [...NOTIFS].sort(() => Math.random() - 0.5).slice(0, 6);
  modal({ title: '🔔 Notifications (99+)', body: `<ul class="notif-list">${list.map((n) => `<li>${esc(n)}<span class="small muted"> · just now</span></li>`).join('')}</ul><p class="small muted">Showing 6 of 99+. The other 93 are ADVISOR-9000 reading your messages.</p>`, buttons: [{ label: 'Mark all as read (they come back)', value: true, primary: true }] });
}
export { pick };

const NEWS = [
  ['Building A fundraiser passes $12', 'The Dean thanked donors and raised tuition to cover the rest.'],
  ['Prof. Later "basically at the door" for 11th week running', 'Security confirms the door has not seen him.'],
  ['Gary closes ticket #1', 'It was opened in a previous semester. The fix: turning it off and on again.'],
  ['Wallet-return program a success', 'Prof. Pocketson returned 40 wallets this term. Owners are asking how he had them.'],
  ['Dr. Blankstare has not blinked since Tuesday', 'Optometry students have formed a study group.'],
]; 

// The custom error page: a parody blue screen. Used when a page crashes, and at #/bsod.
export function bsod(page, err) {
  setCrumbs([['Something broke']]);
  const msg = err?.message ? String(err.message).slice(0, 160) : 'gary_needs_coffee.sys';
  page.innerHTML = `<div class="bsod" role="alert">
    <div class="bsod-text">
      <div class="bsod-face" aria-hidden="true">:(</div>
      <h1>Your campus session ran into a problem and needs to restart.</h1>
      <p>We're just collecting some error info. Gary has opened ticket #4,814 and is walking over with a fresh coffee.</p>
      <p class="small">Stop code: <code>PROFESSOR_LATER_NOT_FOUND</code></p>
      <p class="small">What failed: <code>${esc(msg)}</code></p>
      <p class="small">What to do: reload the page. If it happens again, turn it off and on again (Gary's official fix).</p>
      <button class="btn" onclick="location.reload()">↻ Restart (reload the page)</button>
      <a class="btn" href="#/dashboard">Back to the dashboard</a>
    </div>
  </div>`;
}
