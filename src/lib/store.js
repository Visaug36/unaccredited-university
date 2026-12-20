// App state + every Supabase read/write in one place.
import { supabase } from './supabase.js';
import { COURSES, PEOPLE, EXTRA_PARTICIPANTS, DEFAULT_STATUSES, BADGES } from '../data/lore.js';
import { pick, toast } from './util.js';
import * as M from '../engine/model.js';

export const S = {
  user: null,          // auth user
  me: null,            // my profile row
  profiles: new Map(), // id -> profile
  enrollments: new Set(),     // course codes
  completions: new Set(),     // activity ids
  attempts: [],               // my quiz attempts
  courseDone: new Set(),      // finished course codes
  submissions: [],            // my assignment submissions
  grades: new Map(),          // course_code -> course_grades row
  badges: new Set(),          // badge ids
  online: new Map(),          // user_id -> presence payload
  unread: 0,
};

// progress state in the shape the engine expects
export const state = () => ({ completions: S.completions, attempts: S.attempts, subs: S.submissions });

// ---------- lore helpers ----------
COURSES.forEach(M.normalize);
export const courseBySlug = (slug) => COURSES.find((c) => c.slug === slug);
export const courseByCode = (code) => COURSES.find((c) => c.code === code);
export const person = (key) => PEOPLE[key];
export const coursesBy = (key) => COURSES.filter((c) => c.instructor === key || (c.co || []).includes(key));
export const participantLabel = (key) => PEOPLE[key]?.name || EXTRA_PARTICIPANTS[key] || key;
export const allBadges = () => [...BADGES, ...COURSES.flatMap((c) => (c.badges || []).map((b) => ({ ...b, course: c.code })))];
export const badgeById = (id) => allBadges().find((b) => b.id === id);

export const roleLabel = (p) => (p?.is_demo ? 'Demo Student (read-only)' : ({ director: 'Dean', faculty: 'Faculty', student: 'Student', bot: 'Advisor (bot)' })[p?.role] || 'Student');
export function profileName(p) { return p?.display_name || p?.username || 'Unknown'; }
export function profileStatus(p) {
  if (p?.lore_key && PEOPLE[p.lore_key]) return PEOPLE[p.lore_key].status;
  return DEFAULT_STATUSES[Math.abs([...String(p?.id || '')].reduce((a, c) => a + c.charCodeAt(0), 0)) % DEFAULT_STATUSES.length];
}
export function profileColor(p) { return (p?.lore_key && PEOPLE[p.lore_key]?.color) || null; }

// ---------- loading ----------
export async function loadAll(user) {
  S.user = user;
  const uid = user.id;
  const [me, profiles, enr, comp, att, done, subs, grades, badges, adm] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
    supabase.from('profiles').select('*').order('display_name'),
    supabase.from('enrollments').select('course_code').eq('user_id', uid),
    supabase.from('activity_completions').select('activity_id').eq('user_id', uid),
    supabase.from('quiz_attempts').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
    supabase.from('course_completions').select('course_code').eq('user_id', uid),
    supabase.from('assignment_submissions').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
    supabase.from('course_grades').select('*').eq('user_id', uid),
    supabase.from('badges').select('badge_id').eq('user_id', uid),
    supabase.from('admins').select('user_id').eq('user_id', uid).maybeSingle(),
  ]);
  if (me.error) throw me.error;
  S.me = me.data;
  S.profiles = new Map((profiles.data || []).map((p) => [p.id, p]));
  S.enrollments = new Set((enr.data || []).map((r) => r.course_code));
  S.completions = new Set((comp.data || []).map((r) => r.activity_id));
  S.attempts = att.data || [];
  S.courseDone = new Set((done.data || []).map((r) => r.course_code));
  S.submissions = subs.data || [];
  S.grades = new Map((grades.data || []).map((g) => [g.course_code, g]));
  S.badges = new Set((badges.data || []).map((b) => b.badge_id));
  // The admin flag only shows or hides the Admin menu. Every admin action is checked
  // again by the database (RLS: public.is_admin()) and by the admin-tools function.
  S.isAdmin = !!adm.data;
}

export async function refreshProfiles() {
  const { data } = await supabase.from('profiles').select('*').order('display_name');
  S.profiles = new Map((data || []).map((p) => [p.id, p]));
  S.me = S.profiles.get(S.user.id) || S.me;
}

export const advisorBot = () => [...S.profiles.values()].find((p) => p.role === 'bot' && p.lore_key === 'advisor');

// ---------- read-only demo ----------
// The public demo account can click everything, but nothing is written to the database:
// every write below updates the local state only. The database refuses demo writes too
// (RLS: public.is_demo()), so this is a courtesy, not the security boundary.
export const isDemo = () => !!S.me?.is_demo;
let demoSeq = 0;
const demoRow = (row) => ({ id: `demo-${++demoSeq}`, created_at: new Date().toISOString(), ...row });

// ---------- badges ----------
export async function award(id, courseCode = null) {
  if (S.badges.has(id)) return false;
  const b = badgeById(id);
  if (!b) return false;
  S.badges.add(id);
  if (isDemo()) { toast(`${b.icon} Badge unlocked: ${b.name} (demo, not saved)`, 'ok'); return true; }
  const { error } = await supabase.from('badges').insert({ user_id: S.user.id, badge_id: id, course_code: courseCode });
  if (error && error.code !== '23505') { S.badges.delete(id); return false; }
  toast(`${b.icon} Badge unlocked: ${b.name}`, 'ok');
  return true;
}
// fire a trigger: site-wide badges with that "on", plus course badges with that "on"
export async function trigger(on, course = null) {
  const list = [...BADGES.filter((b) => b.on === on), ...(course?.badges || []).filter((b) => b.on === on)];
  for (const b of list) await award(b.id, course?.code || null);
}

// ---------- enrollments ----------
export async function enroll(code) {
  if (isDemo()) { S.enrollments.add(code); return; }
  const { error } = await supabase.from('enrollments').insert({ user_id: S.user.id, course_code: code });
  if (error && error.code !== '23505') throw error;
  S.enrollments.add(code);
}
export async function drop(code) {
  if (isDemo()) { S.enrollments.delete(code); trigger('drop'); return; }
  const { error } = await supabase.from('enrollments').delete().eq('user_id', S.user.id).eq('course_code', code);
  if (error) throw error;
  S.enrollments.delete(code);
  trigger('drop');
}

// ---------- activity completion ----------
export async function setActivity(course, activityId, done) {
  if (isDemo()) { if (done) S.completions.add(activityId); else S.completions.delete(activityId); return afterProgress(course); }
  if (done) {
    const { error } = await supabase.from('activity_completions').insert({ user_id: S.user.id, course_code: course.code, activity_id: activityId });
    if (error && error.code !== '23505') throw error;
    S.completions.add(activityId);
  } else {
    const { error } = await supabase.from('activity_completions').delete().eq('user_id', S.user.id).eq('activity_id', activityId);
    if (error) throw error;
    S.completions.delete(activityId);
  }
  return afterProgress(course);
}

// ---------- quizzes & exams ----------
export async function saveAttempt(course, quiz, score, total, answers, seconds) {
  const row = { user_id: S.user.id, course_code: course.code, quiz_id: quiz.id, kind: quiz.kind || 'quiz', score, total, answers, seconds };
  const { data, error } = isDemo() ? { data: demoRow(row) }
    : await supabase.from('quiz_attempts').insert(row).select().single();
  if (error) throw error;
  S.attempts.unshift(data);
  if (score === total) await trigger('perfect', course);
  if (quiz.kind === 'midterm') await trigger('midterm', course);
  if (quiz.kind === 'final') await trigger('final', course);
  await trigger(`perfect:${quiz.id}`, course);
  return afterProgress(course);
}
export const attemptsOf = (quizId) => M.attemptsOf(state(), quizId);
export const bestPct = (quizId) => M.bestPct(state(), quizId);

// ---------- assignments, code, labs ----------
export async function submitWork(course, item, content, score, kind = item.t) {
  const row = { user_id: S.user.id, course_code: course.code, assignment_id: item.id, content: String(content).slice(0, 5000) || '(no text)', score, kind };
  const { data, error } = isDemo() ? { data: demoRow(row) }
    : await supabase.from('assignment_submissions').insert(row).select().single();
  if (error) throw error;
  S.submissions.unshift(data);
  if (item.t === 'lab') await trigger('lab', course);
  await trigger(`lab:${item.id}`, course);
  return afterProgress(course);
}
export const mySubmission = (itemId) => S.submissions.find((s) => s.assignment_id === itemId);
export const bestSub = (itemId) => M.bestSub(state(), itemId);

// ---------- progress & grade ----------
export const progress = (course) => M.progress(state(), course);
export const gradeOf = (course) => M.grade(state(), course);

// After anything graded or ticked: badges, stored grade, completion. Returns true if the course was JUST finished.
export async function afterProgress(course) {
  const st = state();
  course.modules.forEach((m, i) => { if (M.moduleDone(st, m)) { trigger('module', course); trigger(`module:${i + 1}`, course); } });
  const g = M.grade(st, course);
  const row = { user_id: S.user.id, course_code: course.code, percent: g.percent, letter: g.letter, breakdown: g.parts, finished: g.finished, updated_at: new Date().toISOString() };
  const prev = S.grades.get(course.code);
  if (!prev || +prev.percent !== g.percent || prev.finished !== g.finished) {
    S.grades.set(course.code, row);
    if (!isDemo()) supabase.from('course_grades').upsert(row).then(({ error }) => { if (error) console.warn(error); });
  }
  if (g.finished && !S.courseDone.has(course.code)) {
    const { error } = isDemo() ? {} : await supabase.from('course_completions').insert({ user_id: S.user.id, course_code: course.code });
    if (error && error.code !== '23505') throw error;
    S.courseDone.add(course.code);
    await trigger('finish', course);
    if (S.courseDone.size >= 5) await trigger('finish5');
    return true;
  }
  return false;
}

// ---------- forums ----------
export async function forumPosts(code) {
  const { data, error } = await supabase.from('forum_posts').select('*').eq('course_code', code).order('created_at');
  if (error) throw error;
  return data;
}
export async function addForumPost(code, body, parentId = null, kind = 'post') {
  if (isDemo()) throw new Error('The demo account is read-only. Ask for an invite code to post.');
  const { error } = await supabase.from('forum_posts').insert({ course_code: code, user_id: S.user.id, body, parent_id: parentId, kind });
  if (error) throw error;
  if (kind === 'post') trigger('forum');
}
export async function deleteForumPost(id) {
  if (isDemo()) throw new Error('The demo account is read-only.');
  const { error } = await supabase.from('forum_posts').delete().eq('id', id);
  if (error) throw error;
}

// ---------- messages ----------
export async function sendMessage(body, recipientId = null) {
  if (isDemo()) throw new Error('The demo account is read-only, so it cannot send messages. Everything else still works.');
  const { data, error } = await supabase.from('messages').insert({ sender_id: S.user.id, recipient_id: recipientId, body }).select().single();
  if (error) throw error;
  if (recipientId === null) trigger('room');
  else if (S.profiles.get(recipientId)?.role === 'bot') trigger('msg-advisor');
  return data;
}
export async function countUnread() {
  const { count } = await supabase.from('messages').select('id', { count: 'exact', head: true })
    .eq('recipient_id', S.user.id).is('seen_at', null);
  S.unread = count || 0;
  return S.unread;
}

export async function leaderboard() {
  const { data, error } = await supabase.rpc('leaderboard');
  if (error) throw error;
  return data || [];
}

export const isDirector = () => S.me?.role === 'director'; // in-world title (Dean) only, no powers
export const isAdmin = () => !!S.isAdmin;
export const teachesCourse = (course) => S.me?.lore_key && (course.instructor === S.me.lore_key || (course.co || []).includes(S.me.lore_key)) && ['faculty', 'director'].includes(S.me.role);
export const unlockAll = () => isAdmin() && sessionStorage.getItem('az-unlock-all') === '1';

export { pick, M };
