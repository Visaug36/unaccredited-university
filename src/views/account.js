import { supabase } from '../lib/supabase.js';
import { S, refreshProfiles, isAdmin, isDemo, profileName, profileColor, roleLabel, courseByCode } from '../lib/store.js';
import { PEOPLE, COURSES, SITE } from '../data/lore.js';
import { esc, avatar, toast, modal, timeAgo, $ } from '../lib/util.js';
import { setCrumbs } from '../app.js';
import { certificate } from './course.js';

// ===================== My profile =====================
export async function profile(page) {
  setCrumbs([['My profile']]);
  const me = S.me;
  const done = COURSES.filter((c) => S.courseDone.has(c.code));
  page.innerHTML = `
  <h1>My profile</h1>
  <div class="profile-grid">
    <div class="card center">
      <div id="av-preview">${avatar({ name: profileName(me), photo: me.avatar_url, color: profileColor(me), size: 120 })}</div>
      <label class="btn">Upload avatar<input type="file" id="av-file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label>
      ${me.avatar_url ? '<button class="btn btn-link small" id="av-remove">Remove photo</button>' : ''}
      <p class="small muted">PNG/JPG/WebP/GIF, up to 2 MB.</p>
      <table class="table small"><tr><th>Username</th><td>${esc(me.username)}</td></tr><tr><th>Role</th><td>${esc(roleLabel(me))}</td></tr>
      <tr><th>Student ID</th><td>${esc(me.student_no || '')}</td></tr><tr><th>Character</th><td>${me.lore_key && PEOPLE[me.lore_key] ? esc(PEOPLE[me.lore_key].name) : '—'}</td></tr></table>
    </div>
    <div class="card">
      ${isDemo() ? '<div class="alert alert-info">This is the shared read-only demo account, so profile changes, avatars and passwords are switched off here.</div>' : ''}
      <form id="prof-form" class="form">
        <label>Display name<input name="display_name" required maxlength="40" value="${esc(me.display_name)}"></label>
        <label>Nickname<input name="nickname" maxlength="40" value="${esc(me.nickname || '')}" placeholder="e.g. The Night Owl"></label>
        <label>Funny title<input name="title" maxlength="80" value="${esc(me.title || '')}" placeholder="e.g. Professor of Arriving Early"></label>
        <button class="btn btn-primary">Save profile</button>
      </form>
      <h2>🔑 Change password</h2>
      <form id="pw-form" class="form-inline"><input type="password" name="pw" minlength="8" maxlength="72" required placeholder="New password" autocomplete="new-password"><input type="password" name="pw2" minlength="8" maxlength="72" required placeholder="Repeat" autocomplete="new-password"><button class="btn">Change</button></form>
      <h2>🎓 My certificates</h2>
      ${done.length ? `<ul class="cert-list">${done.map((c) => `<li><span>${esc(c.code)}: ${esc(c.title)}</span><button class="btn btn-small btn-gold" data-cert="${esc(c.slug)}">Download</button></li>`).join('')}</ul>` : '<p class="muted">No certificates yet. Finish a course (every module, the midterm and the final).</p>'}
    </div>
  </div>`;
  if (isDemo()) page.querySelectorAll('#prof-form input, #prof-form button, #pw-form input, #pw-form button, #av-file').forEach((el) => { el.disabled = true; });
  $('#prof-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const { error } = await supabase.from('profiles').update({ display_name: f.display_name.trim(), nickname: f.nickname.trim() || null, title: f.title.trim() || null }).eq('id', me.id);
    if (error) return toast(error.message, 'err');
    await refreshProfiles();
    toast('Profile saved. ADVISOR-9000 has read it ✓✓', 'ok');
    profile(page);
  });
  $('#pw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (f.pw !== f.pw2) return toast('Passwords don\'t match', 'err');
    const { error } = await supabase.auth.updateUser({ password: f.pw });
    if (error) return toast(error.message, 'err');
    e.target.reset(); toast('Password changed', 'ok');
  });
  $('#av-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast('Max 2 MB. Even the Dean\'s portrait is smaller.', 'err');
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `${me.id}/avatar-${Date.now()}.${ext}`;
    const up = await supabase.storage.from('avatars').upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) return toast(up.error.message, 'err');
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    const { error } = await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', me.id);
    if (error) return toast(error.message, 'err');
    await refreshProfiles();
    toast('Avatar updated', 'ok');
    profile(page);
  });
  $('#av-remove')?.addEventListener('click', async () => {
    await supabase.from('profiles').update({ avatar_url: null }).eq('id', me.id);
    await refreshProfiles(); profile(page);
  });
  page.querySelectorAll('[data-cert]').forEach((b) => b.addEventListener('click', () => certificate(COURSES.find((c) => c.slug === b.dataset.cert))));
}

// ===================== Admin (one admin only) =====================
// The page is only a view. Every read and write here is checked again by the database
// (RLS policies use public.is_admin(), which reads the admins table) and the password reset
// by the admin-tools edge function. A non-admin who opens #/admin sees the page below and
// would get nothing from the database even if they forced the page to load.
const genCode = (prefix) => {
  const part = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const p = (prefix || 'UU').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'UU';
  return `${p}-${part()}-${part()}`;
};

export function accessDenied(page) {
  setCrumbs([['Access denied']]);
  page.innerHTML = `<div class="denied card">
    <div class="denied-chat">
      <div class="denied-head"><span class="denied-av">A</span><div><strong>ADVISOR-9000</strong><div class="small muted">online</div></div></div>
      <div class="denied-bubble">can I open the admin page please 🙏</div>
      <div class="denied-seen">Read ✓✓</div>
    </div>
    <h1>🚫 Access denied</h1>
    <p class="denied-sub">ADVISOR-9000 has left you on read.</p>
    <p class="muted">This page is for the one site admin. Not the Dean, not faculty, not Prof. Pocketson (he tried, politely, with a lock pick).</p>
    <a class="btn btn-primary" href="#/home">Back to the dashboard</a>
  </div>`;
}

const inviteStatus = (i) => {
  if (i.revoked_at) return 'revoked';
  if (i.reusable && !i.grants_admin) return 'active';
  if (i.used_at && i.used_by) return 'used';
  return 'unused';
};
const STATUS_LABEL = { active: '🟢 Active (reusable)', unused: '🟡 One-time, unused', used: '✅ One-time, used', revoked: '⛔ Revoked' };
const inviteMessage = (i) => `Welcome to ${SITE.full} 🎓 ${SITE.slogan}
1. Open ${location.origin}
2. Tap "First time here? Use your invite code"
3. Code: ${i.code}
4. Pick your own username and password
${i.reusable ? 'Keep this code inside the group.' : 'One-time code, don\'t share it.'}`;
const copy = async (text, what) => {
  try { await navigator.clipboard.writeText(text); toast(`${what} copied`, 'ok'); }
  catch { modal({ title: `Copy the ${what.toLowerCase()}`, body: `<pre class="code">${esc(text)}</pre>` }); }
};

export async function admin(page, filter = 'all') {
  setCrumbs([['Admin']]);
  if (!isAdmin()) return accessDenied(page);
  await refreshProfiles();
  const [{ data: invites, error }, { data: uses }] = await Promise.all([
    supabase.from('invite_codes').select('*').order('created_at', { ascending: false }),
    supabase.from('invite_uses').select('*').order('used_at', { ascending: false }),
  ]);
  if (error) return accessDenied(page);
  const usesOf = (code) => (uses || []).filter((u) => u.code === code);
  const all = (invites || []).map((i) => ({ ...i, status: inviteStatus(i), uses: usesOf(i.code) }));
  const KINDS = ['active', 'unused', 'used', 'revoked'];
  const counts = Object.fromEntries(KINDS.map((k) => [k, all.filter((i) => i.status === k).length]));
  const shown = filter === 'all' ? all : all.filter((i) => i.status === filter);
  const loreOpts = (sel) => `<option value="">— none —</option>${Object.entries(PEOPLE).filter(([k]) => k !== 'advisor').map(([k, p]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${esc(p.name)} (${esc(p.nick)})</option>`).join('')}`;
  const users = [...S.profiles.values()].filter((p) => p.role !== 'bot');
  const who = (id) => { const u = S.profiles.get(id); return u ? `${esc(profileName(u))} <span class="small muted">@${esc(u.username)}</span>` : '<span class="muted">deleted account</span>'; };
  const joined = (i) => (i.uses.length ? `<details class="inv-uses"><summary>${i.uses.length} joined</summary><ul>${i.uses.map((u) => `<li>${who(u.user_id)} · <span class="small muted">${new Date(u.used_at).toLocaleString()}</span></li>`).join('')}</ul></details>` : '<div class="small muted">Nobody yet</div>');
  page.innerHTML = `
  <h1>🛠 Admin</h1>
  <p class="muted small">Only you can see this page. The database checks it too.</p>
  <div class="card">
    <h2>Make an invite code</h2>
    <p class="small muted">Codes never expire. A one-time code makes one account and then stops working; a reusable code works for as many friends as you like until you revoke or delete it. Everyone who joins gets a student account; you can change their role or character link in the Students table below.</p>
    <form id="inv-form" class="form-grid">
      <fieldset class="inv-kind"><legend>Kind</legend>
        <label class="radio"><input type="radio" name="kind" value="once" checked> One-time (one friend)</label>
        <label class="radio"><input type="radio" name="kind" value="reusable"> Reusable (many friends)</label>
      </fieldset>
      <label>Label (optional)<input name="note" maxlength="60" placeholder="for Wren"></label>
      <label id="inv-lore">Link to a character (one-time only)<select name="lore_key">${loreOpts('')}</select></label>
      <button class="btn btn-primary">Generate invite code</button>
    </form>
    <div id="inv-new"></div>
  </div>
  <div class="card">
    <h2>Invite codes</h2>
    <div class="seg" role="tablist">${[...KINDS, 'all'].map((k) => `<button class="btn btn-small ${filter === k ? 'btn-primary' : ''}" data-filter="${k}">${k === 'all' ? `All (${all.length})` : `${STATUS_LABEL[k]} (${counts[k]})`}</button>`).join('')}</div>
    <div class="table-wrap"><table class="table">
      <thead><tr><th>Code</th><th>Label</th><th>Who joined with it</th><th>Status</th><th></th></tr></thead>
      <tbody>${shown.map((i) => `<tr>
        <td><code>${esc(i.code)}</code><div class="small muted">made ${timeAgo(i.created_at)}</div></td>
        <td>${esc(i.note || '—')}${i.lore_key ? `<div class="small muted">${esc(PEOPLE[i.lore_key]?.name || i.lore_key)}</div>` : ''}${i.grants_admin ? '<div class="small">🛠 your admin code</div>' : ''}</td>
        <td>${joined(i)}</td>
        <td>${STATUS_LABEL[i.status]}${i.status === 'revoked' ? `<div class="small muted">${timeAgo(i.revoked_at)}</div>` : ''}</td>
        <td class="nowrap">${['active', 'unused'].includes(i.status) ? `<button class="btn btn-small" data-copy="${esc(i.code)}">Copy code</button> <button class="btn btn-small" data-msg="${esc(i.code)}">Copy invite message</button>` : ''}${i.grants_admin ? '' : `${i.status !== 'revoked' ? ` <button class="btn btn-small btn-danger" data-revoke="${esc(i.code)}">Revoke</button>` : ''} <button class="btn btn-small" data-del="${esc(i.code)}">Delete</button>`}</td></tr>`).join('') || `<tr><td colspan="5" class="muted">No ${filter === 'all' ? '' : 'codes like that'}.</td></tr>`}</tbody>
    </table></div>
  </div>
  <div class="card">
    <h2>Students (${users.length})</h2>
    <div class="table-wrap"><table class="table">
      <thead><tr><th></th><th>Name / username</th><th>Role</th><th>Character</th><th>Joined</th><th></th></tr></thead>
      <tbody>${users.map((u) => `<tr data-uid="${esc(u.id)}">
        <td>${avatar({ name: profileName(u), photo: u.avatar_url, color: profileColor(u), size: 30 })}</td>
        <td><strong>${esc(profileName(u))}</strong><div class="small muted">@${esc(u.username)} · ${esc(u.student_no || '')}${u.id === S.user.id ? ' · 🛠 you (admin)' : ''}</div></td>
        <td><select data-field="role" ${u.id === S.user.id ? 'disabled title="You can\'t change your own role"' : ''}>${['student', 'faculty', 'director'].map((r) => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></td>
        <td><select data-field="lore_key">${loreOpts(u.lore_key)}</select></td>
        <td class="small">${timeAgo(u.created_at)}</td>
        <td><button class="btn btn-small" data-save>Save</button> ${u.id === S.user.id ? '' : '<button class="btn btn-small" data-reset>Reset password</button>'}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>`;


  const byCode = (c) => all.find((i) => i.code === c);
  page.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => admin(page, b.dataset.filter)));
  const loreBox = $('#inv-lore');
  page.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener('change', () => { loreBox.hidden = r.value === 'reusable' && r.checked; }));
  $('#inv-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const reusable = f.kind === 'reusable';
    const lore = !reusable && f.lore_key ? f.lore_key : null;
    const code = genCode(f.note?.replace(/^for\s+(the\s+)?/i, '') || (lore && PEOPLE[lore]?.name.split(' ').pop()) || 'student');
    const row = { code, role: 'student', reusable, lore_key: lore, note: f.note || (lore ? `for ${PEOPLE[lore]?.name.split(' ')[0]}` : null), created_by: S.user.id };
    const { error: insErr } = await supabase.from('invite_codes').insert(row);
    if (insErr) return toast(insErr.message, 'err');
    await admin(page, reusable ? 'active' : 'unused');
    $('#inv-new').innerHTML = `<div class="alert alert-ok"><strong>New code${row.note ? ` (${esc(row.note)})` : ''}:</strong> <code class="big-code">${esc(code)}</code>
      <div class="inv-actions"><button class="btn btn-small" id="nc-copy">Copy code</button> <button class="btn btn-small btn-primary" id="nc-msg">Copy invite message</button></div>
      <pre class="code small">${esc(inviteMessage(row))}</pre></div>`;
    $('#nc-copy').onclick = () => copy(code, 'Code');
    $('#nc-msg').onclick = () => copy(inviteMessage(row), 'Message');
  });
  page.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy, 'Code')));
  page.querySelectorAll('[data-msg]').forEach((b) => b.addEventListener('click', () => copy(inviteMessage(byCode(b.dataset.msg)), 'Message')));
  page.querySelectorAll('[data-revoke]').forEach((b) => b.addEventListener('click', async () => {
    const i = byCode(b.dataset.revoke);
    const ok = await modal({ title: 'Revoke this code?', body: `<p><code>${esc(i.code)}</code>${i.note ? ` (${esc(i.note)})` : ''} will stop working for new sign-ups. The ${i.uses.length} account(s) already made with it stay as they are.</p>`, buttons: [{ label: 'Keep it', value: false }, { label: 'Revoke', value: true, danger: true }] });
    if (!ok) return;
    const { error: rErr } = await supabase.from('invite_codes').update({ revoked_at: new Date().toISOString() }).eq('code', i.code);
    if (rErr) return toast(rErr.message, 'err');
    toast('Code revoked', 'ok');
    admin(page, filter);
  }));
  page.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    const i = byCode(b.dataset.del);
    const ok = await modal({ title: 'Delete this code?', body: `<p><code>${esc(i.code)}</code> will be deleted and stop working. Its join history goes with it. The ${i.uses.length} account(s) made with it stay as they are.</p>`, buttons: [{ label: 'Keep it', value: false }, { label: 'Delete code', value: true, danger: true }] });
    if (!ok) return;
    const { error: dErr } = await supabase.from('invite_codes').delete().eq('code', i.code);
    if (dErr) return toast(dErr.message, 'err');
    toast('Code deleted', 'ok');
    admin(page, filter);
  }));
  page.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', async () => {
    const tr = b.closest('tr');
    const upd = { role: tr.querySelector('[data-field="role"]').value, lore_key: tr.querySelector('[data-field="lore_key"]').value || null };
    if (tr.dataset.uid === S.user.id) delete upd.role;
    const { error: uErr } = await supabase.from('profiles').update(upd).eq('id', tr.dataset.uid);
    if (uErr) return toast(uErr.message, 'err');
    toast('Saved', 'ok'); await refreshProfiles();
  }));
  page.querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', async () => {
    const tr = b.closest('tr');
    const u = S.profiles.get(tr.dataset.uid);
    const r = await modal({
      collect: true,
      title: `Reset password for ${esc(profileName(u))}`,
      body: `<p>Set a temporary password and send it to them privately. They can change it from <em>My profile</em> after logging in.</p><input id="new-pw" type="text" minlength="8" maxlength="72" value="${esc(genCode('tmp').toLowerCase())}" class="full">`,
      buttons: [{ label: 'Cancel', value: null }, { label: 'Reset password', value: 'go', danger: true }],
    });
    const pw = r?.value ? r.fields['new-pw'] : null;
    if (!pw) return;
    if (pw.length < 8) return toast('At least 8 characters.', 'err');
    const { data, error: fErr } = await supabase.functions.invoke('admin-tools', { body: { action: 'reset_password', user_id: u.id, password: pw } });
    if (fErr || !data?.ok) {
      let msg = data?.error;
      if (!msg && fErr?.context?.json) { try { msg = (await fErr.context.json()).error; } catch { /* ignore */ } }
      return toast(msg || fErr?.message || 'Reset failed', 'err');
    }
    modal({ title: 'Password reset ✅', body: `<p>New password for <strong>@${esc(u.username)}</strong>:</p><pre class="code">${esc(pw)}</pre><p class="small muted">Send it to them privately. They can change it in My profile.</p>` });
  }));
}
