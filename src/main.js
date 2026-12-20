// Entry point. Only the login / account-setup screens live in this bundle.
// The whole portal (courses, SIS, chat, admin) is loaded AFTER login, from ./app.js.
import './styles.css';
import { supabase, configured } from './lib/supabase.js';
import { renderSplash, renderAuth } from './views/auth.js';

const root = document.getElementById('app');
let appModule = null;
let currentUserId = null;

async function showApp(session) {
  if (currentUserId === session.user.id) return;
  currentUserId = session.user.id;
  root.innerHTML = '<div class="swoosh-page boot-page"><img class="corner-seal" src="/brand/seal-256.webp" alt="Unaccredited University seal"><div class="ring-loader" role="status" aria-label="Loading"></div><p class="boot-note">Loading campus…</p></div>';
  const next = sessionStorage.getItem('az-next');
  if (next) { sessionStorage.removeItem('az-next'); history.replaceState(null, '', next); }
  appModule = await import('./app.js');
  await appModule.start(root, session);
}

function showLogin() {
  currentUserId = null;
  if (appModule) appModule.stop();
  appModule = null;
  renderSplash(root);
}

if (!configured) {
  root.innerHTML = `<div class="boot"><h2>The campus is not configured yet</h2><p>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (see README).</p></div>`;
} else if (['login', 'splash'].includes(new URLSearchParams(location.search).get('screen'))) {
  // Preview of the public screens (for screenshots) without touching the current session.
  if (new URLSearchParams(location.search).get('screen') === 'login') renderAuth(root, 'login'); else renderSplash(root);
} else {
  const { data } = await supabase.auth.getSession();
  if (data.session) showApp(data.session); else showLogin();
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session) { if (currentUserId) showLogin(); return; }
    if (event === 'SIGNED_IN') showApp(session);
  });
}
