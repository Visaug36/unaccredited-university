// Splash + login + first-login account setup + the public "Try the demo" button.
// Styled after a Moodle-style campus portal, but every screen clearly says it is a parody.
import { supabase, usernameToEmail } from '../lib/supabase.js';
import { $, toast } from '../lib/util.js';
import { SITE } from '../data/lore.js';

const SEAL = '/brand/seal-256.webp';
const SEAL_BIG = '/brand/seal-512.webp';
const DISCLAIMER = 'A parody university and a portfolio demo. Every character is fictional and not affiliated with any real university. The art and the look are kept simple on purpose: the point of this demo is the functionality. Never use a real password here.';
const TAGLINES = ['Fake degree. Real skills.', 'Your campus, now with 99+ notifications', 'Your 8 AM, 5 PM and 7 PM, all in one day', 'Your advisor has read this ✓✓'];

const a11yBtn = () => '<button class="a11y-btn floating" data-a11y aria-label="Accessibility: bigger text and higher contrast" title="Bigger text / higher contrast">♿</button>';

export function bindA11y(root) {
  if (localStorage.getItem('az-a11y') === '1') document.body.classList.add('a11y');
  root.querySelectorAll('[data-a11y]').forEach((b) => b.addEventListener('click', () => {
    const on = document.body.classList.toggle('a11y');
    localStorage.setItem('az-a11y', on ? '1' : '0');
  }));
}

// Landing screen: seal, loading ring, name, two buttons (both lead to our own login).
export function renderSplash(root) {
  root.innerHTML = `
  <div class="swoosh-page splash">
    <img class="corner-seal" src="${SEAL}" alt="${SITE.full} seal">
    <div class="splash-tag" aria-hidden="true"><span>${TAGLINES[0]}</span></div>
    <div class="ring-loader" role="status" aria-label="Loading"></div>
    <div class="splash-bottom">
      <h1>${SITE.full}</h1>
      <p class="splash-sub">${SITE.slogan}</p>
      <button class="btn-outline-white btn-demo" data-demo>👀 Try the demo (no sign-up)</button>
      <button class="btn-outline-white" data-next="#/dashboard">Student log in</button>
      <button class="btn-outline-white" data-next="#/sis/profile">Student Information System</button>
      <p class="parody-note">${DISCLAIMER}</p>
    </div>
    ${a11yBtn()}
  </div>`;
  let i = 0;
  const tag = $('.splash-tag span', root);
  const t = setInterval(() => {
    if (!document.body.contains(tag)) return clearInterval(t);
    i = (i + 1) % TAGLINES.length;
    tag.classList.remove('slide'); void tag.offsetWidth; tag.textContent = TAGLINES[i]; tag.classList.add('slide');
  }, 3200);
  tag.classList.add('slide');
  setTimeout(() => $('.ring-loader', root)?.classList.add('done'), 1400);
  root.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => {
    sessionStorage.setItem('az-next', b.dataset.next);
    renderAuth(root, 'login');
  }));
  root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => startDemo(b)));
  bindA11y(root);
}

// Logs in as the shared read-only demo student. The demo-login Edge Function resets the
// demo account's password to a server-side secret and returns a session, so the password
// is never shipped to the browser and nobody can lock the demo out by changing it.
export async function startDemo(btn) {
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Opening the demo campus…';
  try {
    const { data, error } = await supabase.functions.invoke('demo-login', { body: {} });
    if (error || !data?.access_token) throw new Error(data?.error || error?.message || 'The demo is resting. Try again in a minute.');
    sessionStorage.setItem('az-next', '#/dashboard');
    const { error: e2 } = await supabase.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token });
    if (e2) throw e2;
  } catch (e) {
    btn.disabled = false; btn.textContent = label;
    toast(e.message, 'err');
  }
}

export function renderAuth(root, mode = 'login') {
  root.innerHTML = `
  <div class="swoosh-page">
    <img class="corner-seal" src="${SEAL}" alt="${SITE.full} seal">
    <div class="login-card">
      <img class="login-seal" src="${SEAL_BIG}" alt="${SITE.full}">
      <h1 class="sr">${SITE.full} log in</h1>
      ${mode === 'login' ? loginForm() : setupForm()}
      <div id="auth-error" class="alert alert-danger" hidden></div>
      <div class="login-switch">${mode === 'login'
        ? '<button class="btn-link" data-mode="setup">First time here? Use your invite code</button>'
        : '<button class="btn-link" data-mode="login">Already have an account? Log in</button>'}
        · <button class="btn-link" data-splash>Back</button></div>
      <button class="btn btn-block btn-demo-light" data-demo>👀 No invite? Try the read-only demo</button>
      <p class="parody-note dark">${DISCLAIMER}</p>
    </div>
    ${a11yBtn()}
  </div>`;
  root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => renderAuth(root, b.dataset.mode)));
  $('[data-splash]', root).onclick = () => renderSplash(root);
  root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => startDemo(b)));
  root.querySelectorAll('[data-eye]').forEach((b) => b.addEventListener('click', () => {
    const inp = b.previousElementSibling;
    inp.type = inp.type === 'password' ? 'text' : 'password';
    b.setAttribute('aria-pressed', inp.type === 'text');
  }));
  $('[data-forgot]', root)?.addEventListener('click', (e) => {
    e.preventDefault();
    showError(root, 'No email resets here. Ask the admin: they can reset your password from the Admin page, then you log in and change it.', 'info');
  });
  if (mode === 'login') bindLogin(root); else bindSetup(root);
  bindA11y(root);
}

const pw = (name, ph, ac) => `<div class="pw-wrap"><input name="${name}" type="password" placeholder="${ph}" aria-label="${ph}" autocomplete="${ac}" required minlength="8" maxlength="72"><button type="button" class="eye-btn" data-eye aria-label="Show password">👁</button></div>`;

const loginForm = () => `
  <p class="req-note">* indicates a required field</p>
  <form id="login-form" class="login-form" autocomplete="on">
    <input name="username" placeholder="Username*" aria-label="Username" autocomplete="username" required minlength="3" maxlength="20" autocapitalize="none">
    ${pw('password', 'Password*', 'current-password')}
    <a href="#" class="forgot" data-forgot>Forgotten your username or password?</a>
    <button class="btn btn-primary btn-block btn-login" type="submit">Log in</button>
  </form>`;

const setupForm = () => `
  <p class="req-note">First login · * indicates a required field</p>
  <form id="setup-form" class="login-form" autocomplete="off">
    <input name="code" required placeholder="Invite code*" aria-label="Invite code" autocapitalize="characters">
    <input name="username" required pattern="[a-z0-9_.]{3,20}" maxlength="20" placeholder="Choose a username* (lowercase)" aria-label="Choose a username" autocomplete="username" autocapitalize="none">
    <input name="display_name" required maxlength="40" placeholder="Display name*" aria-label="Display name">
    ${pw('password', 'Choose a password*', 'new-password')}
    ${pw('password2', 'Repeat password*', 'new-password')}
    <button class="btn btn-primary btn-block btn-login" type="submit">Create my account</button>
    <p class="muted small">No email needed. You will log in with this username and password from now on.</p>
  </form>`;

function showError(root, msg, kind = 'danger') {
  const box = $('#auth-error', root);
  box.className = `alert alert-${kind}`;
  box.textContent = msg; box.hidden = false;
}

function bindLogin(root) {
  $('#login-form', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const btn = e.target.querySelector('.btn-login'); btn.disabled = true; btn.textContent = 'Logging in…';
    const { error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(String(f.get('username')).trim().toLowerCase()), password: f.get('password') });
    btn.disabled = false; btn.textContent = 'Log in';
    if (error) showError(root, error.message === 'Invalid login credentials' ? 'Wrong username or password.' : error.message);
  });
}

function bindSetup(root) {
  $('#setup-form', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    f.username = String(f.username).trim().toLowerCase();
    if (f.password !== f.password2) return showError(root, 'The two passwords don\'t match.');
    const btn = e.target.querySelector('.btn-login'); btn.disabled = true; btn.textContent = 'Creating your account…';
    const { data, error } = await supabase.functions.invoke('redeem-invite', {
      body: { code: f.code.trim(), username: f.username, display_name: f.display_name, password: f.password },
    });
    if (error || !data?.ok) {
      let msg = data?.error;
      if (!msg && error?.context?.json) { try { msg = (await error.context.json()).error; } catch { /* ignore */ } }
      btn.disabled = false; btn.textContent = 'Create my account';
      return showError(root, msg || error?.message || 'Something went wrong.');
    }
    const { error: loginErr } = await supabase.auth.signInWithPassword({ email: usernameToEmail(f.username), password: f.password });
    if (loginErr) { btn.disabled = false; btn.textContent = 'Create my account'; showError(root, `Account created, but login failed: ${loginErr.message}`); }
  });
}
