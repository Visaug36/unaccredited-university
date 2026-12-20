// Admin-only account tools (the admin is whoever is in public.admins; one row at most).
//   { action: 'reset_password', user_id, password }
// The caller's JWT is checked, and the caller must be in public.admins.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: who, error: whoErr } = await admin.auth.getUser(token);
  if (whoErr || !who?.user) return json({ error: 'Not logged in.' }, 401);

  const { data: me } = await admin.from('admins').select('user_id').eq('user_id', who.user.id).maybeSingle();
  if (!me) return json({ error: 'Access denied. ADVISOR-9000 has left you on read. ✓✓' }, 403);

  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }

  if (input.action === 'reset_password') {
    const userId = String(input.user_id ?? '');
    const password = String(input.password ?? '');
    if (!/^[0-9a-f-]{36}$/.test(userId)) return json({ error: 'Bad user id' }, 400);
    if (password.length < 8 || password.length > 72) return json({ error: 'Password must be 8 to 72 characters.' }, 400);
    const { data: target } = await admin.from('profiles').select('role, is_demo').eq('id', userId).maybeSingle();
    if (!target || target.role === 'bot') return json({ error: 'No such student.' }, 404);
    if (target.is_demo) return json({ error: 'The demo account resets its own password at every demo login.' }, 400);
    const { error } = await admin.auth.admin.updateUserById(userId, { password });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: 'Unknown action' }, 400);
});
