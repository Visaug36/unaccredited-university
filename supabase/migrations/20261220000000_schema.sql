-- =====================================================================
--  Unaccredited University: schema, Row Level Security, realtime, storage
--  One migration for a fresh Supabase project.
--
--  Security model in one paragraph:
--  - Every table has RLS on. Anonymous visitors get nothing.
--  - Students read and write only their own progress rows.
--  - One site admin (public.admins, max one row, no write policy) manages
--    invite codes and accounts. The only way in is an invite with
--    grants_admin = true, redeemed by the redeem-invite Edge Function.
--  - The public demo account (profiles.is_demo = true) can read like a
--    student but every write policy refuses it: public.is_demo().
-- =====================================================================

-- ---------- profiles ----------------------------------------------------
create sequence if not exists public.student_no_seq;

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (username ~ '^[a-z0-9_.]{3,20}$'),
  display_name text not null check (char_length(display_name) between 1 and 40),
  nickname     text check (char_length(nickname) <= 40),
  title        text check (char_length(title) <= 80),
  avatar_url   text,
  role         text not null default 'student' check (role in ('director', 'faculty', 'student', 'bot')),
  lore_key     text,                         -- links an account to a character in src/data/lore.js
  is_demo      boolean not null default false,
  student_no   text unique default ('UU-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.student_no_seq')::text, 4, '0')),
  created_at   timestamptz not null default now()
);

-- ---------- courses (catalogue mirror, used for the instructor check) ----
create table public.courses (
  code           text primary key,
  slug           text not null unique,
  title          text not null,
  instructor_key text not null,
  credits        int not null default 0
);

-- ---------- admin + invite codes ------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create unique index admins_only_one on public.admins ((true));

create table public.invite_codes (
  code         text primary key,
  role         text not null default 'student' check (role in ('director', 'faculty', 'student')),
  lore_key     text,
  title        text,
  note         text,
  reusable     boolean not null default false,
  grants_admin boolean not null default false,
  expires_at   timestamptz,
  revoked_at   timestamptz,
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  used_by      uuid references public.profiles (id) on delete set null,
  used_at      timestamptz
);

create table public.invite_uses (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  code    text not null references public.invite_codes (code) on delete cascade,
  used_at timestamptz not null default now()
);

-- ---------- progress -----------------------------------------------------
create table public.enrollments (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  course_code text not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, course_code)
);

create table public.activity_completions (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  course_code text not null,
  activity_id text not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, activity_id)
);

create table public.quiz_attempts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  course_code text not null,
  quiz_id     text not null,
  kind        text not null default 'quiz' check (kind in ('quiz', 'pop', 'midterm', 'final')),
  score       int not null check (score >= 0),
  total       int not null check (total > 0 and score <= total),
  answers     jsonb not null default '[]'::jsonb,
  seconds     int,
  created_at  timestamptz not null default now()
);

create table public.assignment_submissions (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  course_code   text not null,
  assignment_id text not null,
  content       text not null check (char_length(content) between 1 and 5000),
  score         int check (score between 0 and 100),
  kind          text not null default 'text',
  created_at    timestamptz not null default now()
);

create table public.course_completions (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  course_code  text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_code)
);

create table public.course_grades (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  course_code text not null,
  percent     numeric(5, 2) not null check (percent between 0 and 100),
  letter      text not null,
  breakdown   jsonb not null default '{}'::jsonb,
  finished    boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (user_id, course_code)
);

create table public.badges (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  badge_id    text not null,
  course_code text,
  earned_at   timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- ---------- forums & messages ---------------------------------------------
create table public.forum_posts (
  id          bigint generated always as identity primary key,
  course_code text not null,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  parent_id   bigint references public.forum_posts (id) on delete cascade,
  kind        text not null default 'post' check (kind in ('post', 'announcement')),
  body        text not null check (char_length(body) between 1 and 4000),
  created_at  timestamptz not null default now()
);

create table public.messages (
  id           bigint generated always as identity primary key,
  sender_id    uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid references public.profiles (id) on delete cascade,  -- null = campus-wide room
  body         text not null check (char_length(body) between 1 and 2000),
  created_at   timestamptz not null default now(),
  seen_at      timestamptz
);

-- ---------- indexes ---------------------------------------------------------
create index on public.enrollments (course_code);
create index on public.activity_completions (user_id, course_code);
create index on public.quiz_attempts (user_id, course_code);
create index on public.quiz_attempts (user_id, quiz_id);
create index on public.assignment_submissions (course_code);
create index on public.assignment_submissions (user_id, assignment_id);
create index on public.forum_posts (course_code, created_at);
create index on public.forum_posts (user_id);
create index on public.forum_posts (parent_id);
create index on public.messages (recipient_id, created_at);
create index on public.messages (sender_id, created_at);
create index on public.invite_codes (created_by);
create index on public.invite_codes (used_by);
create index on public.invite_uses (code);

-- =====================================================================
--  Helper functions
-- =====================================================================
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- true for the shared read-only demo account
create or replace function public.is_demo()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select is_demo from public.profiles where id = (select auth.uid())), false);
$$;

-- "director" is an in-world title (Dean) with no powers; admin powers use is_admin().
create or replace function public.is_director()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'director');
$$;

create or replace function public.teaches(course text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.courses c
    join public.profiles p on p.lore_key = c.instructor_key
    where c.code = course and p.id = (select auth.uid()) and p.role in ('faculty', 'director')
  );
$$;

-- Only the admin may change role, character link, username, student number or the demo flag.
create or replace function public.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then return new; end if;       -- service role / SQL editor
  if public.is_admin() then
    if new.is_demo is distinct from old.is_demo then raise exception 'The demo flag is set in SQL only.'; end if;
    return new;
  end if;
  if new.role is distinct from old.role
     or new.lore_key is distinct from old.lore_key
     or new.username is distinct from old.username
     or new.student_no is distinct from old.student_no
     or new.is_demo is distinct from old.is_demo then
    raise exception 'Only the admin can change that. (ADVISOR-9000 has read your request.)';
  end if;
  return new;
end $$;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Through the API only revoked_at may change on an invite code.
create or replace function public.protect_invite_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then return new; end if;  -- service role (redeem-invite)
  if new.code is distinct from old.code or new.role is distinct from old.role or new.lore_key is distinct from old.lore_key
     or new.used_by is distinct from old.used_by or new.used_at is distinct from old.used_at
     or new.grants_admin is distinct from old.grants_admin or new.created_by is distinct from old.created_by
     or new.reusable is distinct from old.reusable or new.title is distinct from old.title
     or new.expires_at is distinct from old.expires_at then
    raise exception 'Only revoking is allowed here.';
  end if;
  return new;
end $$;
create trigger invite_codes_protect before update on public.invite_codes
  for each row execute function public.protect_invite_fields();

-- Messages to the advisor bot are read instantly. Replies: never.
create or replace function public.bot_seen_instantly()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.recipient_id is not null
     and exists (select 1 from public.profiles where id = new.recipient_id and role = 'bot') then
    new.seen_at := now();
  else
    new.seen_at := null;
  end if;
  return new;
end $$;
create trigger messages_bot_seen before insert on public.messages
  for each row execute function public.bot_seen_instantly();

-- Leaderboard: aggregates only, so progress rows stay private.
create or replace function public.leaderboard()
returns table (
  user_id uuid, username text, display_name text, avatar_url text, lore_key text,
  enrolled int, finished int, best_avg numeric, attempts int, avg_grade numeric, badges int
) language sql stable security definer set search_path = '' as $$
  select p.id, p.username, p.display_name, p.avatar_url, p.lore_key,
    (select count(*) from public.enrollments e where e.user_id = p.id)::int,
    (select count(*) from public.course_completions c where c.user_id = p.id)::int,
    (select round(avg(b.best), 1) from (
        select max(q.score * 100.0 / q.total) as best
        from public.quiz_attempts q where q.user_id = p.id group by q.quiz_id) b),
    (select count(*) from public.quiz_attempts q where q.user_id = p.id)::int,
    (select round(avg(g.percent), 1) from public.course_grades g where g.user_id = p.id),
    (select count(*) from public.badges b where b.user_id = p.id)::int
  from public.profiles p
  where p.role <> 'bot' and (select auth.uid()) is not null;
$$;

revoke execute on function public.leaderboard(), public.is_admin(), public.is_demo(), public.is_director(), public.teaches(text) from public, anon;
grant execute on function public.leaderboard(), public.is_admin(), public.is_demo(), public.is_director(), public.teaches(text) to authenticated;
revoke execute on function public.protect_profile_fields(), public.protect_invite_fields(), public.bot_seen_instantly() from public, anon, authenticated;

-- =====================================================================
--  Row Level Security
-- =====================================================================
alter table public.profiles               enable row level security;
alter table public.courses                enable row level security;
alter table public.admins                 enable row level security;
alter table public.invite_codes           enable row level security;
alter table public.invite_uses            enable row level security;
alter table public.enrollments            enable row level security;
alter table public.activity_completions   enable row level security;
alter table public.quiz_attempts          enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.course_completions     enable row level security;
alter table public.course_grades          enable row level security;
alter table public.badges                 enable row level security;
alter table public.forum_posts            enable row level security;
alter table public.messages               enable row level security;

-- profiles: everyone logged in can see the campus; you edit yourself, the admin edits anyone
create policy "profiles: read" on public.profiles for select to authenticated using (true);
create policy "profiles: update self or admin" on public.profiles for update to authenticated
  using ((id = (select auth.uid()) and not public.is_demo()) or public.is_admin())
  with check ((id = (select auth.uid()) and not public.is_demo()) or public.is_admin());

create policy "courses: read" on public.courses for select to authenticated using (true);

-- admins: you may see your own row (so the app shows the Admin menu); nothing else, ever
create policy "admins: read own" on public.admins for select to authenticated using (user_id = (select auth.uid()));

-- invite codes: admin only (redeeming happens in the redeem-invite Edge Function)
create policy "invites: admin read" on public.invite_codes for select to authenticated using (public.is_admin());
create policy "invites: admin create" on public.invite_codes for insert to authenticated
  with check (public.is_admin() and created_by = (select auth.uid()) and grants_admin = false
    and role = 'student' and (reusable = false or lore_key is null)
    and used_at is null and used_by is null and revoked_at is null and expires_at is null);
create policy "invites: admin revoke" on public.invite_codes for update to authenticated
  using (public.is_admin() and grants_admin = false) with check (public.is_admin() and grants_admin = false);
create policy "invites: admin delete" on public.invite_codes for delete to authenticated
  using (public.is_admin() and grants_admin = false);
create policy "invite uses: admin read" on public.invite_uses for select to authenticated using (public.is_admin());

-- enrollments: visible to everyone (Participants lists), written by the owner
create policy "enrollments: read" on public.enrollments for select to authenticated using (true);
create policy "enrollments: insert own" on public.enrollments for insert to authenticated with check (user_id = (select auth.uid()) and not public.is_demo());
create policy "enrollments: delete own" on public.enrollments for delete to authenticated using (user_id = (select auth.uid()) and not public.is_demo());

-- private progress: owner, admin and the course instructor read; owner writes
create policy "completions: read" on public.activity_completions for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin() or public.teaches(course_code));
create policy "completions: insert own" on public.activity_completions for insert to authenticated with check (user_id = (select auth.uid()) and not public.is_demo());
create policy "completions: delete own" on public.activity_completions for delete to authenticated using (user_id = (select auth.uid()) and not public.is_demo());

create policy "quiz: read" on public.quiz_attempts for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin() or public.teaches(course_code));
create policy "quiz: insert own" on public.quiz_attempts for insert to authenticated with check (user_id = (select auth.uid()) and not public.is_demo());

create policy "submissions: read" on public.assignment_submissions for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin() or public.teaches(course_code));
create policy "submissions: insert own" on public.assignment_submissions for insert to authenticated with check (user_id = (select auth.uid()) and not public.is_demo());
create policy "submissions: delete own" on public.assignment_submissions for delete to authenticated using (user_id = (select auth.uid()) and not public.is_demo());

create policy "grades: read" on public.course_grades for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin() or public.teaches(course_code));
create policy "grades: insert own" on public.course_grades for insert to authenticated with check (user_id = (select auth.uid()) and not public.is_demo());
create policy "grades: update own" on public.course_grades for update to authenticated
  using (user_id = (select auth.uid()) and not public.is_demo()) with check (user_id = (select auth.uid()));

-- certificates and badges are public to logged-in users (leaderboard, activity feed)
create policy "course completions: read" on public.course_completions for select to authenticated using (true);
create policy "course completions: insert own" on public.course_completions for insert to authenticated with check (user_id = (select auth.uid()) and not public.is_demo());
create policy "course completions: delete own" on public.course_completions for delete to authenticated using (user_id = (select auth.uid()) and not public.is_demo());
create policy "badges: read" on public.badges for select to authenticated using (true);
create policy "badges: insert own" on public.badges for insert to authenticated with check (user_id = (select auth.uid()) and not public.is_demo());

-- forums: everyone reads; students post; announcements only by the instructor or the admin
create policy "forum: read" on public.forum_posts for select to authenticated using (true);
create policy "forum: insert" on public.forum_posts for insert to authenticated
  with check (user_id = (select auth.uid()) and not public.is_demo() and (kind = 'post' or public.is_admin() or public.teaches(course_code)));
create policy "forum: delete own or admin" on public.forum_posts for delete to authenticated
  using ((user_id = (select auth.uid()) and not public.is_demo()) or public.is_admin());

-- messages: the campus room is public to members; DMs only to the two people in them
create policy "messages: read" on public.messages for select to authenticated
  using (recipient_id is null or sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));
create policy "messages: send as self" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and not public.is_demo());
create policy "messages: recipient marks seen" on public.messages for update to authenticated
  using (recipient_id = (select auth.uid()) and not public.is_demo()) with check (recipient_id = (select auth.uid()));
create policy "messages: delete own" on public.messages for delete to authenticated using (sender_id = (select auth.uid()) and not public.is_demo());

-- only seen_at can be updated on messages
revoke update on public.messages from authenticated;
grant update (seen_at) on public.messages to authenticated;

-- nothing for anonymous visitors
revoke all on all tables in schema public from anon;

-- =====================================================================
--  Realtime (live chat + forums). "Online now" uses Realtime Presence.
-- =====================================================================
alter publication supabase_realtime add table public.messages, public.forum_posts;

-- =====================================================================
--  Storage: avatars (public read, each user writes their own folder)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy "avatars: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and not public.is_demo());
create policy "avatars: update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and not public.is_demo());
create policy "avatars: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and not public.is_demo());
