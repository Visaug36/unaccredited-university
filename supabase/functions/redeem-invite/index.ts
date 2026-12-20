// First login = account setup.
// Takes { code, username, password, display_name }, checks the invite,
// creates the auth user (username@students.unaccredited.local, nobody needs a real email),
// creates the profile with the invite's role, and records who used the code.
// Reusable codes (all codes made on the admin page) work for any number of people
// until they are revoked or deleted, and only make student accounts.
// One-time codes (including the single admin code) are burnt on use.
// Revoked codes are refused. Only an invite with grants_admin = true
// adds its owner to public.admins.
// Deployed with verify_jwt = false because the person has no account yet;
// the invite code is the authentication.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

export const EMAIL_DOMAIN = 'students.unaccredited.local';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }

  const code = String(input.code ?? '').trim().toUpperCase();
  const username = String(input.username ?? '').trim().toLowerCase();
  const password = String(input.password ?? '');
  const displayName = String(input.display_name ?? '').trim().slice(0, 40) || username;

  if (!/^[A-Z0-9-]{6,40}$/.test(code)) return json({ error: 'That invite code looks wrong. Ask the admin for a new one.' }, 400);
  if (!/^[a-z0-9_.]{3,20}$/.test(username)) return json({ error: 'Username: 3 to 20 characters, only a-z, 0-9, dot and underscore.' }, 400);
  if (password.length < 8 || password.length > 72) return json({ error: 'Password must be 8 to 72 characters.' }, 400);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1) find the invite; one-time codes are claimed atomically, reusable ones stay open
  const { data: found, error: findErr } = await admin.from('invite_codes').select('*').eq('code', code).is('revoked_at', null).maybeSingle();
  if (findErr) return json({ error: 'Server error (Gary is turning it off and on again).' }, 500);
  if (!found) return json({ error: 'Invite code not found, or it was revoked. Ask the admin for a new one.' }, 400);
  const reusable = found.reusable === true && found.grants_admin !== true;

  let invite = found;
  if (!reusable) {
    const { data: claimed, error: claimErr } = await admin
      .from('invite_codes')
      .update({ used_at: new Date().toISOString() })
      .eq('code', code)
      .is('used_at', null)
      .is('revoked_at', null)
      .select()
      .maybeSingle();
    if (claimErr) return json({ error: 'Server error (Gary is turning it off and on again).' }, 500);
    if (!claimed) return json({ error: 'That one-time code was already used.' }, 400);
    invite = claimed;
  }
  const release = async () => { if (!reusable) await admin.from('invite_codes').update({ used_at: null, used_by: null }).eq('code', code); };

  // 2) username free?
  const { data: taken } = await admin.from('profiles').select('id').eq('username', username).maybeSingle();
  if (taken) { await release(); return json({ error: 'That username is taken. Prof. Pocketson probably "borrowed" it.' }, 409); }

  // 3) create the auth user
  const { data: created, error: userErr } = await admin.auth.admin.createUser({
    email: `${username}@${EMAIL_DOMAIN}`,
    password,
    email_confirm: true,
    user_metadata: { username, display_name: displayName },
  });
  if (userErr || !created?.user) {
    await release();
    return json({ error: userErr?.message ?? 'Could not create the account.' }, 400);
  }

  // 4) profile
  const { error: profErr } = await admin.from('profiles').insert({
    id: created.user.id,
    username,
    display_name: displayName,
    role: reusable ? 'student' : invite.role,
    lore_key: reusable ? null : invite.lore_key,
    title: reusable ? null : invite.title,
  });
  if (profErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    await release();
    return json({ error: 'Could not create the profile: ' + profErr.message }, 400);
  }

  // 5) the one admin code makes its owner the site admin. The admins table
  //    allows a single row, so this can never create a second admin.
  if (!reusable && invite.grants_admin) {
    const { error: admErr } = await admin.from('admins').insert({ user_id: created.user.id });
    if (admErr) console.error('admin grant failed', admErr.message);
  }

  await admin.from('invite_uses').insert({ user_id: created.user.id, code });
  if (!reusable) await admin.from('invite_codes').update({ used_by: created.user.id }).eq('code', code);
  return json({ ok: true, email: `${username}@${EMAIL_DOMAIN}` });
});
