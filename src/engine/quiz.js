// Timed, mixed-format quiz / exam runner with limited attempts.
import { S, saveAttempt, attemptsOf, bestPct } from '../lib/store.js';
import { esc, md, modal, fixPopup, pick, toast } from '../lib/util.js';
import * as Q from './questions.js';
import { hardFor } from '../data/hard/index.js';

const rnd = (seed) => { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const shuffled = (arr, r) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// The questions for one sitting: the quiz's own questions, that module's extra-hard ones, and
// a couple of questions from EARLIER modules thrown in without warning. Exams draw from the
// hard pool too. Everything is shuffled, and so are the answer options.
async function questionSet(course, quiz, seed) {
  const hard = await hardFor(course.slug);
  const r = rnd(seed);
  const kind = quiz.kind || 'quiz';
  const modQuizQs = (k) => course.modules[k].items.filter((x) => x.t === 'quiz').flatMap((x) => x.questions);
  const hardOf = (k) => hard[k + 1] || [];
  let qs = [...quiz.questions];
  if (kind === 'quiz' || kind === 'pop') {
    const m = quiz.module ?? 0;
    if (kind === 'quiz') qs.push(...hardOf(m));
    const earlier = [];
    for (let k = 0; k < m; k++) earlier.push(...modQuizQs(k), ...hardOf(k));
    qs.push(...shuffled(earlier, r).slice(0, 2));
  } else {
    const upto = kind === 'midterm' ? (quiz.after ?? course.modules.length) : course.modules.length;
    const pool = [];
    for (let k = 0; k < upto; k++) pool.push(...hardOf(k));
    qs.push(...shuffled(pool, r).slice(0, kind === 'final' ? 8 : 5), ...(hard[kind] || []));
  }
  // drop exact duplicates (an exam can already contain a module question)
  const seen = new Set();
  qs = qs.filter((q) => { const k = q.q + '|' + q.type; if (seen.has(k)) return false; seen.add(k); return true; });
  return shuffled(qs, r);
}

const KIND = { quiz: 'Weekly quiz', pop: '⚡ POP QUIZ', midterm: '📝 Midterm exam', final: '🎓 Final exam' };
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function quizIntro(course, quiz) {
  const used = attemptsOf(quiz.id);
  const best = bestPct(quiz.id);
  const left = quiz.tries - used;
  const kind = quiz.kind || 'quiz';
  return `<div class="quiz-intro ${kind}">
    <div class="qi-kind">${KIND[kind]}</div>
    <h3>${esc(quiz.title)}</h3>
    <div class="qi-facts"><span>❓ ${quiz.questions.length}+ questions (shuffled, with curveballs)</span><span>⏱ ${fmt(quiz.time)}</span><span>🔁 ${Math.max(0, left)} of ${quiz.tries} attempts left</span><span>🎯 pass ${quiz.pass}%</span>${best !== null ? `<span>🏅 best ${best}%</span>` : ''}</div>
    ${kind === 'midterm' || kind === 'final' ? '<div class="proctor-watch">👁 ADVISOR-9000 is proctoring. It has read your answers already.</div>' : ''}
    ${quiz.badKey ? '<div class="alert alert-warn small">⚠ The answer key was written by the instructor. TA Fixwell has notes.</div>' : ''}
  </div>`;
}

export function runQuiz(box, course, quiz, onDone) {
  const kind = quiz.kind || 'quiz';
  const enrolled = S.enrollments.has(course.code);
  const left = quiz.tries - attemptsOf(quiz.id);
  box.innerHTML = `${quizIntro(course, quiz)}
    <div class="qi-actions">${!enrolled ? '<div class="alert alert-warn">Enroll to take this.</div>' : left <= 0 ? '<div class="alert alert-info">No attempts left. Your best score counts.</div>' : `<button class="btn btn-primary btn-lg" data-start>Start ${kind === 'quiz' ? 'quiz' : kind === 'pop' ? 'pop quiz' : 'exam'} (timer starts)</button>`}</div>`;
  box.querySelector('[data-start]')?.addEventListener('click', () => start(box, course, quiz, onDone));
}

async function start(box, course, quiz, onDone) {
  const seed = Math.floor(Math.random() * 100000) + 1;
  box.innerHTML = '<div class="spinner"></div>';
  const qs = await questionSet(course, quiz, seed);
  const extra = Math.max(0, qs.length - quiz.questions.length);
  const time = quiz.time + extra * 45;
  const t0 = Date.now();
  let remaining = time;
  box.innerHTML = `
    <div class="timer-bar"><span class="timer-label">⏱ <strong data-time>${fmt(remaining)}</strong></span><div class="timer-track"><div data-fill style="width:100%"></div></div>${quiz.kind === 'midterm' || quiz.kind === 'final' ? '<span class="small">👁 ADVISOR-9000 is proctoring</span>' : ''}</div>
    <form class="quiz-form">${qs.map((q, i) => Q.render(q, i, seed)).join('')}
      <button class="btn btn-primary btn-lg" type="submit">Submit answers</button></form>
    <div class="quiz-result"></div>`;
  const form = box.querySelector('form');
  Q.bindOrdering(form);
  const timeEl = box.querySelector('[data-time]');
  const fill = box.querySelector('[data-fill]');
  let done = false;
  const timer = setInterval(() => {
    if (!document.body.contains(box)) { clearInterval(timer); return; }
    remaining -= 1;
    timeEl.textContent = fmt(Math.max(0, remaining));
    fill.style.width = `${Math.max(0, (remaining / time) * 100)}%`;
    if (remaining <= 30) box.querySelector('.timer-bar').classList.add('hurry');
    if (remaining <= 0) { toast('⏱ Time is up! Submitting… (ADVISOR-9000 moved the deadline to now)'); submit(); }
  }, 1000);
  const submit = async () => {
    if (done) return; done = true; clearInterval(timer);
    const answers = qs.map((q, i) => Q.read(q, i, form));
    const scores = qs.map((q, i) => Q.grade(q, answers[i]));
    const raw = scores.reduce((a, b) => a + b, 0);
    const score = Math.round(raw * 10) / 10;
    const total = qs.length;
    const pct = Math.round((raw * 100) / total);
    const pass = pct >= quiz.pass;
    // Correct answers are only shown once you pass or run out of attempts, so a retake is a real test.
    const reveal = pass || attemptsOf(quiz.id) + 1 >= quiz.tries;
    qs.forEach((q, i) => {
      const fb = form.querySelector(`fieldset[data-q="${i}"] .q-feedback`);
      fb.hidden = false;
      fb.className = `q-feedback ${scores[i] >= 0.999 ? 'right' : scores[i] > 0 ? 'partial' : 'wrong'}`;
      fb.innerHTML = Q.feedback(q, scores[i], reveal);
      fb.querySelector('[data-fix-q]')?.addEventListener('click', () => fixPopup(q.fix));
    });
    form.querySelectorAll('input,select,textarea,button').forEach((el) => { if (!el.hasAttribute('data-fix-q')) el.disabled = true; });
    const line = pass ? pick(['Fake degree, real skills.', 'TA Fixwell nods quietly.', 'ADVISOR-9000 read your score ✓✓', 'Dr. Blankstare stared at your answers. He blinked. That has never happened.', 'Prof. Later would congratulate you in person. He is five minutes away.'])
      : pick(['Not yet. That is what retakes are for.', 'Have you tried turning your brain off and on again?', 'Gary has opened a ticket for this quiz.', 'Dr. Nullptr has seen worse. Not much worse.', 'ADVISOR-9000 read your score. No comment.']);
    const res = box.querySelector('.quiz-result');
    res.innerHTML = `<div class="quiz-score ${pass ? 'pass' : 'fail'}"><div class="big">${score}/${total} · ${pct}%</div><div>${pass ? 'PASSED' : 'NOT PASSED'} · ${esc(line)}</div><div class="small">Saving…</div></div>`;
    res.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    try {
      // store integer score/total with partial credit kept to one decimal by scaling by 10
      const finished = await saveAttempt(course, quiz, Math.round(raw * 10), total * 10, answers, Math.round((Date.now() - t0) / 1000));
      const left = quiz.tries - attemptsOf(quiz.id);
      res.querySelector('.small').innerHTML = `Saved. Attempts left: ${Math.max(0, left)}.${!reveal ? ' Answers stay hidden until you pass or use your last attempt.' : ''} ${left > 0 ? '<button class="btn btn-small" data-retake>Retake</button>' : 'Best score counts.'} <button class="btn btn-small" data-back>Back to the course</button>`;
      res.querySelector('[data-retake]')?.addEventListener('click', () => runQuiz(box, course, quiz, onDone));
      res.querySelector('[data-back]')?.addEventListener('click', () => onDone?.({ finished: false, back: true }));
      const corrections = qs.filter((q) => q.fix);
      if (corrections.length && quiz.badKey) await fixPopup(`This answer key was written by the instructor and **${corrections.length}** of its answers are wrong. You were graded by the wrong key anyway, because the instructor insisted. Tap "TA Fixwell's correction" under each question for the real answer, and remember the real one for the final.`);
      onDone?.({ finished, pct });
    } catch (e) {
      res.querySelector('.small').textContent = `Score not saved: ${e.message}`;
    }
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
}

export async function confirmLeave() {
  return modal({ title: 'Leave the exam?', body: '<p>The timer keeps running. ADVISOR-9000 is watching.</p>', buttons: [{ label: 'Stay', value: false, primary: true }, { label: 'Leave', value: true }] });
}
export { md };
