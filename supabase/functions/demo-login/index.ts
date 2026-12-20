// Public "Try the demo" login.
// Returns a session for the shared read-only demo student (profiles.is_demo = true).
// Each call sets a fresh random password with the service role and signs in with it,
// so no password ever reaches the browser, and nobody can lock the demo out by
// changing it. The database refuses every write from the demo account (public.is_demo()).
// Deployed with verify_jwt = false: visitors have no account.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const randomPassword = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  const anon = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: demo, error } = await admin.from('profiles').select('id').eq('is_demo', true).limit(1).maybeSingle();
  if (error || !demo) return json({ error: 'The demo account is not set up yet.' }, 503);

  const { data: user, error: uErr } = await admin.auth.admin.getUserById(demo.id);
  if (uErr || !user?.user?.email) return json({ error: 'The demo account is not set up yet.' }, 503);

  // Two visitors can arrive at the same moment and rotate each other's password,
  // so try a few times before giving up.
  for (let attempt = 0; attempt < 3; attempt++) {
    const password = randomPassword();
    const { error: pErr } = await admin.auth.admin.updateUserById(demo.id, { password });
    if (pErr) continue;
    const { data: session } = await anon.auth.signInWithPassword({ email: user.user.email, password });
    if (session?.session) return json({ access_token: session.session.access_token, refresh_token: session.session.refresh_token });
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 400));
  }
  return json({ error: 'The demo is busy. Try again in a minute.' }, 503);
});
