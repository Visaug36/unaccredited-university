// Course engine: ids, unlocking, completion and weighted grading.
// Pure functions over a course definition + the user's progress state.

export const WEIGHTS = { quizzes: 20, assignments: 30, midterm: 20, final: 30 };
export const FINISH_PERCENT = 50;

export const GRADE_SCALE = [
  { min: 90, letter: 'A', points: 4, label: 'Actually Learned It' },
  { min: 80, letter: 'B', points: 3, label: 'Basically There' },
  { min: 70, letter: 'C', points: 2, label: 'Compiled With Warnings' },
  { min: 60, letter: 'D', points: 1, label: 'Debugging' },
  { min: 0, letter: 'F', points: 0, label: 'Five Minutes Away' },
];
export const letterFor = (pct) => GRADE_SCALE.find((g) => pct >= g.min) || GRADE_SCALE[GRADE_SCALE.length - 1];

const GRADED = new Set(['assign', 'code', 'lab']);

// Adds stable ids to modules, items, quizzes and exams. Idempotent.
export function normalize(course) {
  if (course._norm) return course;
  const slug = course.slug;
  course.modules.forEach((m, i) => {
    m.id = `${slug}-m${i + 1}`;
    m.index = i;
    m.items.forEach((it, j) => { it.id = `${slug}-m${i + 1}-${j + 1}`; it.module = i; });
    if (m.surprise?.type === 'pop' && m.surprise.quiz) {
      m.surprise.quiz.id = `${slug}-m${i + 1}-pop`;
      m.surprise.quiz.kind = 'pop';
      m.surprise.quiz.module = i;
    }
  });
  const n = course.modules.length;
  if (course.midterm) {
    course.midterm.id = `${slug}-midterm`;
    course.midterm.kind = 'midterm';
    course.midterm.after = course.midterm.after ?? Math.max(1, Math.floor(n / 2));
  }
  if (course.final) { course.final.id = `${slug}-final`; course.final.kind = 'final'; }
  course._norm = true;
  return course;
}

export const allItems = (c) => normalize(c).modules.flatMap((m) => m.items);
export const quizzesOf = (c) => {
  normalize(c);
  const out = [];
  c.modules.forEach((m) => {
    m.items.filter((it) => it.t === 'quiz').forEach((q) => out.push(q));
    if (m.surprise?.type === 'pop' && m.surprise.quiz) out.push(m.surprise.quiz);
  });
  return out;
};
export const gradedItemsOf = (c) => allItems(c).filter((it) => GRADED.has(it.t));

// state: { completions:Set(ids), attempts:[{quiz_id,score,total}], subs:[{assignment_id,score}] }
export function bestPct(state, quizId) {
  let best = null;
  for (const a of state.attempts) if (a.quiz_id === quizId) { const p = (a.score * 100) / a.total; if (best === null || p > best) best = p; }
  return best === null ? null : Math.round(best);
}
export const attemptsOf = (state, quizId) => state.attempts.filter((a) => a.quiz_id === quizId).length;
export function bestSub(state, itemId) {
  let best = null;
  for (const s of state.subs) if (s.assignment_id === itemId) { const v = s.score ?? 0; if (best === null || v > best) best = v; }
  return best;
}

// A quiz is done once it is PASSED, or once every attempt is used up (the best score counts).
export function quizDone(state, q) {
  const n = attemptsOf(state, q.id);
  if (!n) return false;
  return (bestPct(state, q.id) ?? 0) >= (q.pass ?? 70) || n >= (q.tries ?? 2);
}

export function itemDone(state, it) {
  if (it.t === 'quiz') return quizDone(state, it);
  if (GRADED.has(it.t)) return bestSub(state, it.id) !== null;
  return state.completions.has(it.id);
}

export function moduleDone(state, m) {
  const pop = m.surprise?.type === 'pop' && m.surprise.quiz;
  return m.items.every((it) => itemDone(state, it)) && (!pop || quizDone(state, pop));
}

export function unlocked(state, c, i, unlockAll = false) {
  normalize(c);
  if (unlockAll || i === 0) return true;
  if (!moduleDone(state, c.modules[i - 1])) return false;
  if (c.midterm && i === c.midterm.after && attemptsOf(state, c.midterm.id) === 0) return false;
  return true;
}
export const midtermOpen = (state, c, unlockAll) => !!c.midterm && (unlockAll || c.modules.slice(0, c.midterm.after).every((m) => moduleDone(state, m)));
export const finalOpen = (state, c, unlockAll) => !!c.final && (unlockAll || (c.modules.every((m) => moduleDone(state, m)) && (!c.midterm || attemptsOf(state, c.midterm.id) > 0)));

export function progress(state, c) {
  normalize(c);
  const items = allItems(c);
  const done = items.filter((it) => itemDone(state, it)).length;
  const modsDone = c.modules.filter((m) => moduleDone(state, m)).length;
  const exams = [c.midterm, c.final].filter(Boolean);
  const examsDone = exams.filter((e) => attemptsOf(state, e.id) > 0).length;
  const total = items.length + exams.length;
  return { done: done + examsDone, total, pct: total ? Math.round(((done + examsDone) * 100) / total) : 0, modsDone, mods: c.modules.length };
}

// Weighted grade. "final" counts everything not attempted as 0; "sofar" only what was attempted.
export function grade(state, c) {
  normalize(c);
  const cat = {
    quizzes: quizzesOf(c).map((q) => bestPct(state, q.id)),
    assignments: gradedItemsOf(c).map((it) => bestSub(state, it.id)),
    midterm: c.midterm ? [bestPct(state, c.midterm.id)] : [],
    final: c.final ? [bestPct(state, c.final.id)] : [],
  };
  const avg = (arr, zero) => {
    const vals = arr.map((v) => (v === null ? (zero ? 0 : null) : v)).filter((v) => v !== null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };
  const calc = (zero) => {
    let sw = 0, s = 0;
    const parts = {};
    for (const [k, w] of Object.entries(WEIGHTS)) {
      if (!cat[k].length) continue;
      const a = avg(cat[k], zero);
      parts[k] = a === null ? null : Math.round(a * 10) / 10;
      if (a === null) continue;
      sw += w; s += w * a;
    }
    return { percent: sw ? Math.round((s / sw) * 10) / 10 : 0, parts };
  };
  const full = calc(true);
  const sofar = calc(false);
  const p = progress(state, c);
  const finished = p.modsDone === p.mods && (!c.midterm || attemptsOf(state, c.midterm.id) > 0) && (!c.final || attemptsOf(state, c.final.id) > 0) && full.percent >= FINISH_PERCENT;
  return { percent: full.percent, sofar: sofar.percent, parts: full.parts, sofarParts: sofar.parts, letter: letterFor(full.percent).letter, finished, counts: { quizzes: cat.quizzes.length, assignments: cat.assignments.length } };
}

// Auto-grade a text assignment: base 60, +20 for reaching the word minimum, +20 spread over keywords.
export function gradeText(textValue, { min = 40, keywords = [] } = {}) {
  const words = String(textValue).trim().split(/\s+/).filter(Boolean).length;
  let score = 60 + (words >= min ? 20 : Math.round((20 * words) / Math.max(1, min)));
  if (keywords.length) {
    const low = textValue.toLowerCase();
    const hit = keywords.filter((k) => low.includes(String(k).toLowerCase())).length;
    score += Math.round((20 * hit) / keywords.length);
  } else score += words >= min ? 20 : 10;
  return { score: Math.min(100, score), words };
}
