// The logged-in portal: layout, router, realtime presence & unread badge.
import { supabase } from './lib/supabase.js';
import { S, loadAll, countUnread, roleLabel, profileName, profileColor, isAdmin, isDemo, enroll } from './lib/store.js';
import { SITE, COURSES, prefetchCourses } from './data/lore.js';
import { esc, avatar, toast, initials, $ } from './lib/util.js';
import { bindA11y } from './views/auth.js';
import * as V from './views/index.js';

let root, presence, msgChannel, onHash;

const NAV = [
  ['home', '🏛', 'Site home'],
  ['dashboard', '🏠', 'Dashboard'],
  ['courses', '📚', 'Course overview'],
  ['calendar', '📅', 'Calendar'],
  ['faculty', '🎓', 'Faculty'],
  ['advisor', '📵', 'Advisor\'s Office'],
  ['events', '🎤', 'Events'],
  ['admissions', '📨', 'Admissions'],
  ['messages', '💬', 'Messages'],
  ['sis/profile', '🗄', 'Student Information System'],
  ['leaderboard', '🏆', 'Leaderboard'],
  ['profile', '👤', 'My profile'],
];

// user dropdown, grouped like the portal's menu but only with our own pages
const MENU = [
  [['profile', 'Profile'], ['sis/transcript', 'Grades'], ['calendar', 'Calendar'], ['messages', 'Messages'], ['advisor', 'Advisor\'s Office'], ['leaderboard', 'Reports (Leaderboard)']],
  [['courses', 'My Courses'], ['sis/profile', 'Student Information System'], ['events', 'Events']],
  [['dashboard', 'Dashboard'], ['courses?all=1', 'Course catalogue'], ['admissions', 'Admissions']],
  [['profile#prefs', 'Preferences']],
];

const ICONS = {
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3a1.5 1.5 0 0 0-3 0v1.16A7 7 0 0 0 5 11v5l-2 2v1h18v-1Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  a11y: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><circle cx="12" cy="6.3" r="1.7" fill="#fff"/><path d="M6.5 9.2l5.5 1.1 5.5-1.1M12 10.3v4.2l-2.6 4.6M12 14.5l2.6 4.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
  reader: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><circle cx="16" cy="7" r="4"/><path d="M4 15l12 4 12-4v10l-12 4-12-4z"/><path d="M16 19v10"/><path d="M10 13.5l6 2 6-2"/></svg>',
};

export async function start(r, session) {
  root = r;
  try {
    await loadAll(session.user);
  } catch (e) {
    root.innerHTML = `<div class="boot"><h2>Couldn't load your file</h2><p>${esc(e.message)}</p><button class="btn" id="lo">Log out</button></div>`;
    $('#lo').onclick = () => supabase.auth.signOut();
    return;
  }
  if (!S.me) {
    root.innerHTML = `<div class="boot"><h2>No profile found</h2><p>Your account exists but has no student profile yet. Ask the admin for a new invite code.</p><button class="btn" id="lo">Log out</button></div>`;
    $('#lo').onclick = () => supabase.auth.signOut();
    return;
  }
  // Core courses (TIME 101) are mandatory: everyone is enrolled automatically.
  for (const c of COURSES.filter((x) => x.kind === 'core' && !S.enrollments.has(x.code))) {
    try { await enroll(c.code); } catch { /* try again next login */ }
  }
  renderShell();
  // Background downloads wait until the page is idle, and are skipped on data saver / 2G.
  const net = navigator.connection || {};
  if (!net.saveData && !/2g/.test(net.effectiveType || '')) {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
    idle(() => { V.prefetchViews(); prefetchCourses(COURSES.filter((c) => S.enrollments.has(c.code)).slice(0, window.matchMedia?.('(max-width: 760px)').matches ? 3 : 6)); });
  }
  startRealtime();
  refreshUnread();
  onHash = () => route();
  window.addEventListener('hashchange', onHash);
  route();
}

export function stop() {
  window.removeEventListener('hashchange', onHash);
  if (presence) supabase.removeChannel(presence);
  if (msgChannel) supabase.removeChannel(msgChannel);
  supabase.removeAllChannels(); // room and forum feeds too
  presence = msgChannel = null;
  S.online.clear();
}

function renderShell() {
  const me = S.me;
  const navItems = [...NAV];
  const menu = MENU.map((g) => [...g]);
  if (isAdmin()) { navItems.push(['admin', '🛠', 'Admin']); menu[3].push(['admin', 'Admin']); }
  const wide = window.matchMedia?.('(min-width: 1100px)').matches;
  const drawerOpen = localStorage.getItem('az-drawer') ? localStorage.getItem('az-drawer') === '1' : !!wide;
  root.innerHTML = `
  <header class="topbar">
    <a class="tb-brand" href="#/home" aria-label="${esc(SITE.full)} home"><img src="/brand/seal-256.webp" alt="${esc(SITE.full)} seal"><span class="tb-name">${esc(SITE.name)}</span></a>
    <div class="tb-right">
      <div class="user-menu">
        <button class="user-btn" aria-haspopup="true" aria-expanded="false" title="${esc(profileName(me))} · ${esc(roleLabel(me))}">
          ${me.avatar_url ? avatar({ name: profileName(me), photo: me.avatar_url, size: 46 }) : `<span class="ini-av">${esc(initials(profileName(me)))}</span>`}<span class="caret" aria-hidden="true">⌄</span>
        </button>
        <div class="dropdown" role="menu" hidden>
          <div class="dd-who">Logged in as <strong>${esc(profileName(me))}</strong>, ${esc(roleLabel(me))}</div>
          ${menu.map((g) => `<div class="dd-group">${g.map(([k, l]) => `<a role="menuitem" href="#/${k}">${esc(l)}${k === 'messages' ? ' <span class="dd-count" id="dd-unread" hidden></span>' : ''}</a>`).join('')}</div>`).join('')}
          <div class="dd-group"><a role="menuitem" href="#" id="logout">Log out</a></div>
        </div>
      </div>
      <button class="bell-btn" title="Notifications" aria-label="Notifications">${ICONS.bell}<span class="bell-count">99+</span></button>
      <button class="a11y-btn" data-a11y aria-label="Accessibility: bigger text and higher contrast" title="Bigger text / higher contrast">${ICONS.a11y}</button>
    </div>
  </header>
  ${isDemo() ? '<div class="demo-bar" role="status">👀 You are exploring the <strong>read-only demo</strong>. Quizzes and labs work, but nothing you do is saved. <a href="#" id="demo-exit">Leave the demo</a></div>' : ''}
  <div class="shell ${drawerOpen ? 'drawer-open' : ''}" id="shell">
    <main class="main">
      <nav class="breadcrumbs" id="crumbs"></nav>
      <div id="page"></div>
      <footer class="footer">
        <img class="footer-seal" src="/brand/seal-64.png" alt="${esc(SITE.full)} seal" width="48" height="48">
        <div class="accred">${SITE.accreditations.map((a) => `<span class="accred-logo">🏅 ${esc(a)}</span>`).join('')}</div>
        <div>© ${esc(SITE.full)} · ${esc(SITE.slogan)} · a parody university. Every character is fictional; every skill is real.</div>
        <div class="zero-sleep">${esc(SITE.footer)}</div>
      </footer>
    </main>
    <aside class="drawer" id="drawer" aria-label="Site menu">
      <button class="drawer-strip" aria-label="Open the menu" data-drawer>${ICONS.reader}</button>
      <div class="drawer-panel">
        <div class="drawer-head"><span>${ICONS.reader}</span><strong>Menu</strong><button class="drawer-x" data-drawer aria-label="Close the menu">✕</button></div>
        <nav>${navItems.map(([k, i, l]) => `<a href="#/${k}" data-nav="${k.split('/')[0]}"><span class="ni">${i}</span>${esc(l)}${k === 'messages' ? '<span class="badge inline" id="unread-badge" hidden></span>' : ''}</a>`).join('')}</nav>
        <div class="sidebar-online"><div class="side-title">🟢 Online now <span id="online-count">0</span></div><div id="online-mini"></div></div>
      </div>
    </aside>
    <button class="drawer-toggle" data-drawer aria-label="Toggle the menu">›</button>
  </div>
  <button class="to-top" aria-label="Scroll to top" hidden>↑</button>`;
  $('#logout').onclick = (e) => { e.preventDefault(); supabase.auth.signOut(); };
  $('#demo-exit')?.addEventListener('click', (e) => { e.preventDefault(); supabase.auth.signOut(); });
  const um = $('.user-menu'), ub = $('.user-btn'), dd = $('.dropdown');
  const closeDd = () => { dd.hidden = true; ub.setAttribute('aria-expanded', 'false'); };
  ub.onclick = (e) => { e.stopPropagation(); dd.hidden = !dd.hidden; ub.setAttribute('aria-expanded', String(!dd.hidden)); };
  document.addEventListener('click', (e) => { if (!um.contains(e.target)) closeDd(); });
  dd.addEventListener('click', (e) => { if (e.target.closest('a')) closeDd(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDd(); if (!wideNow()) setDrawer(false); } });
  root.querySelectorAll('[data-drawer]').forEach((b) => b.addEventListener('click', () => setDrawer(!$('#shell').classList.contains('drawer-open'), true)));
  $('.bell-btn').onclick = () => V.notifications();
  const top = $('.to-top');
  top.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  window.addEventListener('scroll', () => { top.hidden = window.scrollY < 500; }, { passive: true });
  bindA11y(root);
  updateUnreadBadge();
}

const wideNow = () => !!window.matchMedia?.('(min-width: 1100px)').matches;
function setDrawer(open, remember = false) {
  const sh = $('#shell'); if (!sh) return;
  sh.classList.toggle('drawer-open', open);
  if (remember) localStorage.setItem('az-drawer', open ? '1' : '0');
}

export function setCrumbs(parts) {
  const html = [['Home', '#/home'], ...parts]
    .map(([label, href], i, a) => (i === a.length - 1 || !href ? `<span>${esc(label)}</span>` : `<a href="${href}">${esc(label)}</a>`))
    .join('<span class="sep">›</span>');
  const el = $('#crumbs'); if (el) el.innerHTML = html;
}

async function route() {
  if (!wideNow()) setDrawer(false);
  const dd = $('.dropdown'); if (dd && !dd.hidden) { dd.hidden = true; $('.user-btn')?.setAttribute('aria-expanded', 'false'); }
  const hash = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0] || 'home';
  const [name, ...rest] = hash.split('/');
  const page = $('#page');
  if (!page) return;
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === name || (name === 'course' && a.dataset.nav === 'courses')));
  document.body.classList.toggle('sis-mode', name === 'sis');
  const views = {
    dashboard: V.dashboard, home: V.siteHome, calendar: V.calendar, courses: V.myCourses, course: V.course,
    faculty: V.faculty, person: V.personPage, advisor: V.advisor, events: V.events, admissions: V.admissions,
    messages: V.messages, sis: V.sis, profile: V.profile, admin: (p) => V.admin(p), leaderboard: V.leaderboardPage, bsod: (p) => V.bsod(p),
  };
  const view = views[name] || V.notFound;
  page.innerHTML = '<div class="loading">Loading… (Gary is turning it off and on again)</div>';
  window.scrollTo(0, 0);
  try {
    await view(page, rest.map(decodeURIComponent));
  } catch (e) {
    console.error(e);
    V.bsod(page, e);
  }
}

// ---------------- realtime ----------------
function startRealtime() {
  const me = S.me;
  presence = supabase.channel('online-now', { config: { presence: { key: me.id } } });
  presence
    .on('presence', { event: 'sync' }, () => {
      const state = presence.presenceState();
      S.online = new Map(Object.entries(state).map(([k, v]) => [k, v[0]]));
      renderOnlineMini();
      document.dispatchEvent(new CustomEvent('az:online'));
    })
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presence.track({ user_id: me.id, display_name: profileName(me), lore_key: me.lore_key || null, avatar_url: me.avatar_url || null, at: new Date().toISOString() });
      }
    });

  // Only the events this person needs: DMs sent to them, and "seen" updates on DMs they sent.
  // The campus room and course forums subscribe on their own pages only (see messages.js and
  // course.js), so a busy room does not wake every phone on the site.
  msgChannel = supabase.channel(`my-messages-${me.id}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `recipient_id=eq.${me.id}` }, (payload) => {
      const m = payload.new;
      document.dispatchEvent(new CustomEvent('az:message', { detail: m }));
      if (m.recipient_id === me.id && !m.seen_at) {
        const onChat = location.hash.startsWith(`#/messages/${m.sender_id}`);
        if (!onChat) {
          S.unread += 1; updateUnreadBadge();
          const from = S.profiles.get(m.sender_id);
          toast(`💬 ${profileName(from)}: ${m.body.slice(0, 60)}`);
        }
      }
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: `sender_id=eq.${me.id}` }, (payload) => {
      document.dispatchEvent(new CustomEvent('az:message-update', { detail: payload.new }));
    })
    .subscribe();

  // Phones pause pages in the background: catch up on unread messages when it comes back.
  if (!onVisible) {
    onVisible = () => { if (document.visibilityState === 'visible' && S.user) refreshUnread(); };
    document.addEventListener('visibilitychange', onVisible);
  }
}
let onVisible;

export function updateUnreadBadge() {
  ['#unread-badge', '#dd-unread'].forEach((id) => {
    const b = $(id);
    if (!b) return;
    b.hidden = S.unread <= 0;
    b.textContent = S.unread > 99 ? '99+' : String(S.unread);
  });
}
export async function refreshUnread() { await countUnread(); updateUnreadBadge(); }

function renderOnlineMini() {
  const box = $('#online-mini'); const count = $('#online-count');
  if (!box) return;
  const list = [...S.online.values()];
  count.textContent = list.length;
  box.innerHTML = list.slice(0, 12).map((o) => {
    const p = S.profiles.get(o.user_id) || { display_name: o.display_name, lore_key: o.lore_key };
    return `<a class="online-row" href="#/messages/${esc(o.user_id)}" title="Message">${avatar({ name: profileName(p), photo: p.avatar_url, color: profileColor(p), size: 22 })}<span class="dot"></span><span class="online-name">${esc(profileName(p))}</span></a>`;
  }).join('') || '<div class="muted small">Nobody yet. Prof. Later is five minutes away.</div>';
}

