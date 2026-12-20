import { loadCourse } from '../data/courses/index.js';
import { coverUrl } from '../data/assets.js';
import { supabase } from '../lib/supabase.js';
import {
  S, courseBySlug, person, enroll, drop, setActivity, submitWork, mySubmission, bestSub, attemptsOf, bestPct,
  forumPosts, addForumPost, deleteForumPost, profileName, profileColor, participantLabel, isAdmin, teachesCourse,
  progress, gradeOf, unlockAll, state, M, afterProgress, badgeById,
} from '../lib/store.js';
import { EXCUSES, PEOPLE } from '../data/lore.js';
import { esc, md, text, avatar, timeAgo, toast, modal, fixPopup, pick, $, $$ } from '../lib/util.js';
import { runCpp, normalize as normOut, staticCheck } from '../lib/cpp.js';
import { runPy } from '../lib/py.js';
import { downloadCertificate } from '../lib/certificate.js';
import { runQuiz } from '../engine/quiz.js';
import { LABS } from '../engine/labs/index.js';
import { renderAnim, initAnims } from '../engine/anims.js';
import { setCrumbs } from '../app.js';

const ICON = { lecture: '📄', read: '📖', slides: '🖼', video: '🎬', anim: '✨', photo: '📷', diagram: '📐', assign: '📝', forum: '💬', code: '💻', download: '⬇️', lab: '🧪', quiz: '❓' };
const MANUAL = new Set(['lecture', 'read', 'slides', 'video', 'anim', 'photo', 'diagram', 'forum', 'download']);
const TABS = [['', 'Course'], ['announcements', 'Announcements'], ['forum', 'Forum'], ['grades', 'Grades'], ['participants', 'Participants']];
const shownFix = new Set();
let openId = null;

export async function course(page, [slug, tab = '']) {
  const c = courseBySlug(slug);
  if (!c) { page.innerHTML = '<div class="card empty"><h1>Course not found</h1><p>Prof. Pocketson may have "borrowed" it.</p></div>'; return; }
  if (c._outline) {
    page.innerHTML = '<div class="loading">Opening the course… (TA Fixwell is carrying the slides up the stairs)</div>';
    await loadCourse(c);
    if (!location.hash.includes(`/course/${slug}`)) return; // they navigated away meanwhile
  }
  localStorage.setItem(`az-last-${c.code}`, Date.now());
  setCrumbs([['Course overview', '#/courses'], [c.code, `#/course/${c.slug}`], ...(tab ? [[TABS.find((t) => t[0] === tab)?.[1] || 'Instructor view']] : [])]);
  const ins = person(c.instructor);
  const tabs = [...TABS];
  if (teachesCourse(c) || isAdmin()) tabs.push(['teach', 'Instructor view']);
  page.innerHTML = `
  <div class="course-banner${coverUrl(c) ? ' cb-img' : ''}" style="background:${coverUrl(c) ? `linear-gradient(rgba(0,0,0,.05),rgba(0,0,0,.6)), url('${coverUrl(c)}') center/cover` : esc(c.banner)}">
    <div class="cb-inner">
      <div class="cb-code">${esc(c.code)} · ${c.credits} credits · ${esc(c.category)}${c.prereq ? ` · Prereq: ${esc(c.prereq)}` : ''}</div>
      <h1>${esc(c.title)}</h1>
    </div>
  </div>
  <div class="course-top card">
    <a class="instructor-card" href="#/person/${c.instructor}">
      ${avatar({ name: ins.name, photo: ins.photo, color: ins.color, size: 56 })}
      <div><div class="small muted">Instructor${c.ta ? ` · TA: ${esc(PEOPLE[c.ta]?.name)} (standing by)` : ''}${c.co ? ` · with ${c.co.map((k) => esc(PEOPLE[k].name)).join(', ')}` : ''}</div>
      <strong>${esc(ins.name)}</strong> <span class="muted">"${esc(ins.nick)}"</span><div class="small">${esc(ins.title)}</div></div>
    </a>
    <div class="enroll-box" id="enroll-box"></div>
  </div>
  ${c.excuseGenerator ? excuseBox() : ''}
  <nav class="tabs">${tabs.map(([k, l]) => `<a href="#/course/${c.slug}${k ? '/' + k : ''}" class="${k === tab ? 'active' : ''}">${esc(l)}</a>`).join('')}</nav>
  <div id="tab-body"></div>`;
  renderEnrollBox(c);
  if (c.excuseGenerator) bindExcuse();
  const fn = { '': tabCourse, announcements: tabAnnouncements, forum: tabForum, grades: tabGrades, participants: tabParticipants, teach: tabTeach, quiz: tabCourse }[tab] || tabCourse;
  await fn($('#tab-body'), c);
}

// ---------------- enroll & progress box ----------------
function renderEnrollBox(c) {
  const box = $('#enroll-box');
  if (!box) return;
  const enrolled = S.enrollments.has(c.code);
  if (!enrolled) {
    box.innerHTML = `<button class="btn btn-primary btn-lg" id="enroll-btn">Enroll me</button><div class="small muted">${c.modules.length} modules${c.midterm ? ' · midterm' : ''}${c.final ? ' · final' : ''}. Enrolling always works. Usually.</div>`;
    $('#enroll-btn').onclick = () => doEnroll(c);
    return;
  }
  const p = progress(c);
  const g = gradeOf(c);
  box.innerHTML = `
    <div class="small"><strong>${p.modsDone}/${p.mods}</strong> modules · <strong>${p.pct}%</strong> done · grade so far <strong>${g.sofar}%</strong></div>
    <div class="progress"><div style="width:${p.pct}%"></div></div>
    ${S.courseDone.has(c.code) ? '<button class="btn btn-gold" id="cert-btn">🎓 Download certificate</button>' : ''}
    <div class="enroll-links">${isAdmin() ? `<label class="small"><input type="checkbox" id="unlock-all" ${unlockAll() ? 'checked' : ''}> Admin preview: unlock all</label>` : ''}${c.kind === 'core' ? '<span class="small muted">Mandatory core course: no unenrolling (even Prof. Later is enrolled).</span>' : '<button class="btn btn-link small" id="drop-btn">Unenroll</button>'}</div>`;
  if ($('#drop-btn')) $('#drop-btn').onclick = async () => {
    const ok = await modal({ title: 'Unenroll?', body: `<p>Leave ${esc(c.code)}? Your progress is kept, in case you come back (Prof. Later says he always does).</p>`, buttons: [{ label: 'Stay', value: false }, { label: 'Unenroll', value: true, danger: true }] });
    if (!ok) return;
    try { await drop(c.code); toast('Unenrolled. Very decisive of you.'); renderEnrollBox(c); rerender(c); } catch (e) { toast(e.message, 'err'); }
  };
  $('#cert-btn')?.addEventListener('click', () => certificate(c));
  $('#unlock-all')?.addEventListener('change', (e) => { sessionStorage.setItem('az-unlock-all', e.target.checked ? '1' : '0'); rerender(c); });
}

// The registrar's joke rejection still shows sometimes, but you are enrolled right after it.
async function doEnroll(c) {
  const key = `az-rej-${c.code}`;
  if (!sessionStorage.getItem(key) && Math.random() < 0.3) {
    sessionStorage.setItem(key, '1');
    await modal({ title: '❌ Enrollment rejected', body: `<p>${esc(c.rejection)}</p><p class="small muted">Signed, ADVISOR-9000, Office of the Registrar. TA Fixwell overruled it.</p>`, buttons: [{ label: 'Enroll anyway', value: true, primary: true }] });
  }
  try { await enroll(c.code); toast(`Enrolled in ${c.code}. Your progress now counts. ADVISOR-9000 has read it ✓✓`, 'ok'); renderEnrollBox(c); rerender(c); } catch (e) { toast(e.message, 'err'); }
}

function rerender(c) {
  const tab = location.hash.split('/')[3] || '';
  if (tab === '' || tab === 'quiz') tabCourse($('#tab-body'), c);
  if (tab === 'grades') tabGrades($('#tab-body'), c);
  if (tab === 'participants') tabParticipants($('#tab-body'), c);
}

export function certificate(c) {
  if (!S.courseDone.has(c.code)) return toast('Finish every module, the midterm and the final first.', 'err');
  downloadCertificate({
    name: S.me.display_name,
    course: c,
    grade: gradeOf(c),
    date: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }),
    serial: `AZ-${c.slug.toUpperCase()}-${S.me.student_no || '0000'}`,
  });
}

async function celebrate(c) {
  renderEnrollBox(c);
  const r = await modal({
    title: '🎓 Course finished!',
    body: `<p>You completed <strong>${esc(c.code)}: ${esc(c.title)}</strong> with <strong>${gradeOf(c).percent}%</strong>.</p><p>Your certificate has been approved by ADVISOR-9000 (read, no reply).</p>`,
    buttons: [{ label: 'Later', value: false }, { label: 'Download certificate', value: true, primary: true }],
  });
  if (r) certificate(c);
}

// ---------------- excuse generator (TIME 101: Prof. Later's excuses) ----------------
const excuseBox = () => `
  <div class="excuse-gen card">
    <div><strong>🏃 Prof. Later's Official Excuse Generator</strong> <span class="small muted">every one of these has been used</span></div>
    <div class="excuse-out" id="excuse-out">Press the button. Arrive with confidence (eventually).</div>
    <button class="btn btn-primary" id="excuse-btn">Generate excuse</button> <button class="btn" id="excuse-copy">Copy</button>
    <div class="small muted">Real-skill version: the course teaches you to plan so you never need one. This box is for comedy only.</div>
  </div>`;
function bindExcuse() {
  $('#excuse-btn').onclick = () => {
    const m = [...EXCUSES.middles].sort(() => Math.random() - 0.5);
    $('#excuse-out').textContent = `${pick(EXCUSES.openers)} ${m[0]} and ${m[1]}, ${pick(EXCUSES.closers)} 🙏`;
  };
  $('#excuse-copy').onclick = () => { navigator.clipboard?.writeText($('#excuse-out').textContent); toast('Copied. Prof. Later sends his 4 minutes before.'); };
}

// ---------------- Course tab ----------------
async function tabCourse(body, c) {
  const st = state();
  const enrolled = S.enrollments.has(c.code);
  const ua = unlockAll();
  const mods = c.modules.map((m, i) => {
    const open = M.unlocked(st, c, i, ua);
    const done = M.moduleDone(st, m);
    const items = [...(m.surprise?.type === 'pop' && m.surprise.quiz ? [{ ...m.surprise.quiz, t: 'quiz', pop: true }] : []), ...m.items];
    const count = items.filter((it) => M.itemDone(st, it)).length;
    let html = `<details class="week card ${open ? '' : 'locked'} ${done ? 'mod-done' : ''}" data-mod="${i}" ${open && (!done || i === 0) && enrolled ? 'open' : ''}>
      <summary><span class="week-title">${open ? '' : '🔒 '}Module ${i + 1} · ${esc(m.title)}</span><span class="week-count small muted">${done ? '✅' : `${count}/${items.length}`}</span></summary>
      ${open ? `<div class="mod-body">${m.summary ? `<p class="mod-summary">${md(m.summary)}</p>` : ''}${surpriseBanner(c, m)}
        <ul class="acts">${items.map((it) => activityRow(c, it, enrolled)).join('')}</ul></div>`
        : `<div class="mod-body"><p class="muted small">${lockReason(st, c, i)}</p></div>`}
    </details>`;
    if (c.midterm && i === c.midterm.after - 1) html += examBlock(c, c.midterm, st, ua);
    return html;
  }).join('');
  body.innerHTML = `
    <div class="card"><p>${esc(c.description)}</p>
    ${c.skill ? `<div class="skill-box"><strong>🎯 Real skill you'll learn:</strong> ${md(c.skill).replace(/^<p>|<\/p>$/g, '')}</div>` : ''}
    ${c.kind === 'bad' ? '<div class="alert alert-warn">⚠ Taught by someone who is bad at the subject. Every mistake is fixed by a <strong>Correction by TA Fixwell</strong>, so you still learn the real thing.</div>' : ''}
    <div class="grading small muted">Grading: weekly quizzes 20% · assignments & labs 30% · midterm 20% · final 30%. Modules unlock one after another.</div>
    ${!enrolled ? '<div class="enroll-banner"><div><strong>Enroll to track your progress.</strong><div class="small">You can read Module 1, but ticks, labs, quizzes and grades only count once you enroll.</div></div><button class="btn btn-primary" data-enroll-now>Enroll now</button></div>' : ''}
    </div>
    ${mods}
    ${c.final ? examBlock(c, c.final, st, ua) : ''}`;
  body.querySelector('[data-enroll-now]')?.addEventListener('click', () => doEnroll(c));
  bindActivities(body, c);
  initAnims(body);
  if (openId) { const b = body.querySelector(`[data-open="${CSS.escape(openId)}"]`); if (b) { b.click(); b.scrollIntoView?.({ block: 'center' }); } openId = null; }
}

function lockReason(st, c, i) {
  if (c.midterm && i === c.midterm.after && M.moduleDone(st, c.modules[i - 1]) && attemptsOf(c.midterm.id) === 0) return 'Locked until you sit the midterm. ADVISOR-9000 insists.';
  return `Locked. Finish Module ${i} first (every item, and attempt its quiz). WE DO WHAT WE TEACH.`;
}

function examBlock(c, ex, st, ua) {
  const open = ex.kind === 'midterm' ? M.midtermOpen(st, c, ua) : M.finalOpen(st, c, ua);
  const tried = attemptsOf(ex.id);
  const best = bestPct(ex.id);
  return `<div class="card exam-block ${ex.kind} ${open ? '' : 'locked'}">
    <div class="exam-head"><div><div class="qi-kind">${ex.kind === 'midterm' ? '📝 MIDTERM' : '🎓 FINAL EXAM'}</div><strong>${esc(ex.title)}</strong>
    <div class="small muted">${ex.questions.length} questions · ${Math.round(ex.time / 60)} min · ${ex.tries} attempts · ${ex.kind === 'midterm' ? '20%' : '30%'} of your grade${best !== null ? ` · best ${best}%` : ''}</div></div>
    ${open ? `<button class="btn ${tried ? '' : 'btn-primary'}" data-exam="${ex.kind}">${tried ? 'Review / retake' : 'Open exam'}</button>` : `<span class="small muted">🔒 ${ex.kind === 'midterm' ? `Opens after Module ${ex.after}` : 'Opens after every module and the midterm'}</span>`}</div>
    <div class="exam-body" hidden></div></div>`;
}

function surpriseBanner(c, m) {
  const s = m.surprise;
  if (!s) return '';
  if (s.type === 'moved7pm' && !localStorage.getItem(`az-7pm-${m.id}`)) return `<div class="surprise moved7pm"><strong>📵 ADVISOR-9000 moved this module to 7:00 PM.</strong> ${esc(s.text || 'Reason: none given.')}<br><button class="btn btn-small" data-7pm="${m.id}">⏩ Wait until 7 PM</button></div>`;
  if (s.type === 'pop') return `<div class="surprise pop">⚡ <strong>POP QUIZ!</strong> ${esc(s.text || 'Nobody warned you. That was the point.')}</div>`;
  if (s.type === 'note') return `<div class="surprise note">${md(s.text)}</div>`;
  if (s.type === 'noshow') return `<div class="surprise noshow">🟡 ${esc(s.text || `${PEOPLE[c.instructor].name} said they'd be here in 5 minutes.`)}</div>`;
  if (s.type === 'stolen') return `<div class="surprise stolen">🦹 ${esc(s.text || 'One of this week\'s slides was "borrowed" by Prof. Pocketson.')}</div>`;
  return '';
}

function activityRow(c, it, enrolled) {
  const st = state();
  const done = M.itemDone(st, it);
  const manual = MANUAL.has(it.t);
  let right = '';
  if (manual) right = `<label class="act-check ${done ? 'done' : ''}" title="${enrolled ? 'Mark as done' : 'Enroll first'}"><input type="checkbox" data-tick="${esc(it.id)}" ${done ? 'checked' : ''} ${enrolled ? '' : 'disabled'}><span class="sr">Done</span></label>`;
  else if (it.t === 'quiz') { const b = bestPct(it.id); right = `<span class="act-check ${done ? 'done' : ''}">${b !== null ? `${b}%` : ''} ${done ? '✅' : '⬜'}</span>`; }
  else { const b = bestSub(it.id); right = `<span class="act-check ${done ? 'done' : ''}">${b !== null ? `${b}/100` : ''} ${done ? '✅' : '⬜'}</span>`; }
  return `<li class="act ${it.pop ? 'act-pop' : ''}" data-id="${esc(it.id)}">
    <div class="act-row"><span class="act-icon">${ICON[it.t] || '📄'}</span>
      <button class="act-title linklike" data-open="${esc(it.id)}">${esc(it.title)}</button>
      ${it.fix ? '<span class="pill pill-fix" title="Has a Correction by TA Fixwell">🔧 Fixwell</span>' : ''}${it.t === 'quiz' ? `<span class="pill">${Math.round(it.time / 60)} min · ${it.tries} tries</span>` : ''}${it.t === 'lab' ? '<span class="pill pill-lab">LAB</span>' : ''}
      ${right}</div>
    <div class="act-body" hidden></div></li>`;
}

function findItem(c, id) {
  for (const m of c.modules) {
    if (m.surprise?.quiz?.id === id) return { ...m.surprise.quiz, t: 'quiz', pop: true, module: m.index };
    const it = m.items.find((x) => x.id === id);
    if (it) return it;
  }
  return null;
}

function bindActivities(body, c) {
  $$('[data-open]', body).forEach((btn) => btn.addEventListener('click', () => {
    const li = btn.closest('.act');
    const box = li.querySelector('.act-body');
    const it = findItem(c, btn.dataset.open);
    if (!box.hidden) { box.hidden = true; return; }
    box.hidden = false;
    renderItem(box, c, it);
    if (it.fix && !shownFix.has(it.id)) { shownFix.add(it.id); setTimeout(() => fixPopup(it.fix), 600); }
  }));
  $$('[data-tick]', body).forEach((cb) => cb.addEventListener('change', async () => {
    cb.disabled = true;
    try {
      const finished = await setActivity(c, cb.dataset.tick, cb.checked);
      cb.closest('.act-check').classList.toggle('done', cb.checked);
      renderEnrollBox(c);
      if (finished) celebrate(c);
      const mod = cb.closest('[data-mod]');
      if (cb.checked && mod && M.moduleDone(state(), c.modules[+mod.dataset.mod])) { openId = null; toast('✅ Module complete. The next one is unlocked.'); tabCourse(body, c); return; }
    } catch (e) { cb.checked = !cb.checked; toast(e.message, 'err'); }
    cb.disabled = false;
  }));
  $$('[data-exam]', body).forEach((b) => b.addEventListener('click', () => {
    const ex = b.dataset.exam === 'midterm' ? c.midterm : c.final;
    const eb = b.closest('.exam-block').querySelector('.exam-body');
    eb.hidden = !eb.hidden;
    if (!eb.hidden) runQuiz(eb, c, ex, (r) => onGraded(c, r, ex.id, !!r?.back));
  }));
  $$('[data-7pm]', body).forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    const banner = b.closest('.surprise');
    let h = new Date().getHours();
    const tick = setInterval(() => { h = (h + 1) % 24; b.textContent = `🕖 ${String(h).padStart(2, '0')}:00…`; if (h === 19) { clearInterval(tick); localStorage.setItem(`az-7pm-${b.dataset['7pm']}`, '1'); banner.innerHTML = '✅ It is now 7:00 PM. Class is in session. (ADVISOR-9000 is not here. It never is.)'; } }, 140);
  }));
}

async function onGraded(c, r, id, back) {
  renderEnrollBox(c);
  if (r?.finished) await celebrate(c);
  if (back) { openId = id; tabCourse($('#tab-body'), c); }
}

async function markDone(c, it) {
  if (M.itemDone(state(), it) || !S.enrollments.has(c.code)) return;
  const finished = await setActivity(c, it.id, true);
  const cb = document.querySelector(`[data-tick="${CSS.escape(it.id)}"]`);
  if (cb) { cb.checked = true; cb.closest('.act-check').classList.add('done'); }
  renderEnrollBox(c);
  if (finished) celebrate(c);
}

// ---------------- item renderers ----------------
function renderItem(box, c, it) {
  const m = c.modules[it.module];
  const s = m?.surprise;
  // surprise gates
  if (s?.type === 'stolen' && (s.item ?? 0) === m.items.indexOf(it) && !localStorage.getItem(`az-stolen-${it.id}`)) {
    box.innerHTML = `<div class="stolen-slide">🦹 <strong>This content was "borrowed" by Prof. Pocketson.</strong><br>Only a polite thank-you note remains.<br><button class="btn btn-primary" data-recover>Ask TA Fixwell to recover it</button></div>`;
    box.querySelector('[data-recover]').onclick = () => {
      box.innerHTML = '<div class="spinner"></div><p class="center small">TA Fixwell is checking Prof. Pocketson\'s coat pockets…</p>';
      setTimeout(() => { localStorage.setItem(`az-stolen-${it.id}`, '1'); toast('🔧 TA Fixwell recovered the slide (it was in his coat, next to three wallets).'); renderItem(box, c, it); }, 1800);
    };
    return;
  }
  if (s?.type === 'noshow' && m.items.indexOf(it) === (s.item ?? 0) && !localStorage.getItem(`az-noshow-${it.id}`)) {
    let waits = 0;
    const draw = () => {
      box.innerHTML = `<div class="noshow-box">🟡 <strong>${esc(PEOPLE[c.instructor].name)}:</strong> "${pick(['Five minutes, start without me.', 'I am literally at the door.', 'Basically there. The elevator had a meeting.'])}"<br><span class="small muted">Waited ${waits * 5} minutes.</span><br>
        ${waits < 3 ? '<button class="btn" data-wait>Wait 5 more minutes</button>' : '<button class="btn btn-primary" data-cover>TA Fixwell offers to cover the lecture</button>'}</div>`;
      box.querySelector('[data-wait]')?.addEventListener('click', () => { waits++; draw(); });
      box.querySelector('[data-cover]')?.addEventListener('click', () => { localStorage.setItem(`az-noshow-${it.id}`, '1'); toast('🔧 TA Fixwell is covering. Of course she is.'); renderItem(box, c, it); });
    };
    draw();
    return;
  }
  if (s?.type === 'moved7pm' && !localStorage.getItem(`az-7pm-${m.id}`)) { box.innerHTML = '<div class="alert alert-warn">📵 This module was moved to 7:00 PM. Use the "Wait until 7 PM" button above.</div>'; return; }

  const enrolled = S.enrollments.has(c.code);
  const lesson = it.body ? `<div class="lesson">${md(it.body)}</div>` : '';
  const fixBtn = it.fix ? `<div class="fix-inline"><button class="btn btn-small" data-fix>🔧 Show Correction by TA Fixwell</button></div><div class="fix-box">${md(it.fix)}</div>` : '';
  let html = '';
  switch (it.t) {
    case 'lecture': case 'read': html = lesson + mediaBlock(it) + fixBtn; break;
    case 'slides': html = slidesHtml(it) + fixBtn; break;
    case 'video': html = `${videoHtml(it)}${lesson}<button class="btn btn-small" data-watched>✓ I watched it</button>`; break;
    case 'anim': html = `${renderAnim(it.anim, it.cfg)}${it.caption ? `<p class="small muted">${esc(it.caption)}</p>` : ''}${lesson}`; break;
    case 'photo': html = photoHtml(it) + lesson; break;
    case 'diagram': html = `<figure class="diagram">${it.svg}${it.caption ? `<figcaption>${esc(it.caption)}</figcaption>` : ''}</figure>${lesson}`; break;
    case 'forum': html = `${lesson}<a class="btn" href="#/course/${c.slug}/forum">Go to the course forum →</a>`; break;
    case 'download': html = `${lesson}<a class="btn btn-primary" href="${esc(it.href)}" download>⬇ Download ${esc(it.href.split('/').pop())}</a> <button class="btn" data-viewfile="${esc(it.href)}">View file</button><pre class="code file-view" hidden></pre>`; break;
    case 'assign': html = lesson + mediaBlock(it) + assignHtml(it, enrolled); break;
    case 'code': html = lesson + codeHtml(it); break;
    case 'lab': html = `${lesson}<div class="lab-mount"></div>${labResult(it)}`; break;
    case 'quiz': html = '<div class="quiz-mount"></div>'; break;
    default: html = lesson;
  }
  box.innerHTML = html;
  initAnims(box);
  box.querySelector('[data-fix]')?.addEventListener('click', () => box.querySelector('.fix-box').classList.toggle('show'));
  if (it.t === 'slides') bindSlides(box, c, it);
  box.querySelector('[data-watched]')?.addEventListener('click', () => markDone(c, it).then(() => toast('Marked as watched.')));
  if (it.t === 'download') {
    box.querySelector('[data-viewfile]')?.addEventListener('click', async (e) => {
      const pre = box.querySelector('.file-view');
      if (!pre.hidden) { pre.hidden = true; return; }
      pre.textContent = await (await fetch(e.target.dataset.viewfile)).text();
      pre.hidden = false;
      markDone(c, it).catch(() => {});
    });
    box.querySelector('a[download]')?.addEventListener('click', () => markDone(c, it).catch(() => {}));
  }
  if (it.t === 'assign') bindAssign(box, c, it);
  if (it.t === 'code') bindCode(box, c, it);
  if (it.t === 'lab') mountLab(box, c, it);
  if (it.t === 'quiz') runQuiz(box.querySelector('.quiz-mount'), c, { ...it, kind: it.pop ? 'pop' : 'quiz' }, (r) => onGraded(c, r, it.id, !!r?.back));
}

function mediaBlock(it) {
  let h = '';
  if (it.svg) h += `<figure class="diagram">${it.svg}${it.caption ? `<figcaption>${esc(it.caption)}</figcaption>` : ''}</figure>`;
  if (it.anim) h += renderAnim(it.anim, it.cfg);
  if (it.yt) h += videoHtml(it);
  if (it.photo) h += photoHtml(it.photo);
  return h;
}
// Click-to-play: show YouTube's thumbnail first and load the heavy player only when pressed.
const videoHtml = (it) => `<div class="video lite-yt" data-yt="${esc(it.yt)}" data-start="${it.start ? +it.start : ''}" data-title="${esc(it.title || 'Video')}"><img src="https://i.ytimg.com/vi/${esc(it.yt)}/hqdefault.jpg" alt="${esc(it.title || 'Video')}" loading="lazy"><button class="lite-play" aria-label="Play ${esc(it.title || 'video')}">▶</button></div>${it.caption ? `<p class="small muted">${esc(it.caption)}</p>` : ''}`;
if (typeof document !== 'undefined' && !window.__liteYt) {
  window.__liteYt = true;
  document.addEventListener('click', (e) => {
    const box = e.target.closest?.('.lite-yt');
    if (!box || box.querySelector('iframe')) return;
    const q = new URLSearchParams({ autoplay: '1', rel: '0' });
    if (box.dataset.start) q.set('start', box.dataset.start);
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(box.dataset.yt)}?${q}" title="${box.dataset.title.replace(/"/g, '&quot;')}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  });
}
const photoHtml = (p) => `<figure class="photo"><img src="${esc(p.src)}" alt="${esc(p.caption || p.title || '')}" loading="lazy"><figcaption>${p.caption ? `${esc(p.caption)} · ` : ''}Photo by <a href="${esc(p.credit?.link || '#')}" target="_blank" rel="noopener">${esc(p.credit?.name || 'Unknown')}</a> on <a href="https://unsplash.com/?utm_source=unaccredited_university&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a></figcaption></figure>`;

function slidesHtml(it) {
  return `<div class="slides" data-i="0">${it.slides.map((s, i) => `<div class="slide" ${i ? 'hidden' : ''}><div class="slide-n">${i + 1}/${it.slides.length}</div><h3>${esc(s.h)}</h3>${s.art ? `<div class="slide-art">${s.art}</div>` : ''}<div class="slide-b">${md(s.b)}</div></div>`).join('')}
    <div class="slide-nav"><button class="btn" data-sp>←</button><span class="slide-dots">${it.slides.map((_, i) => `<span class="${i ? '' : 'on'}"></span>`).join('')}</span><button class="btn btn-primary" data-sn>→</button></div></div>`;
}
function bindSlides(box, c, it) {
  const deck = box.querySelector('.slides');
  const go = (d) => {
    let i = +deck.dataset.i + d;
    i = Math.max(0, Math.min(it.slides.length - 1, i));
    deck.dataset.i = i;
    deck.querySelectorAll('.slide').forEach((s, k) => { s.hidden = k !== i; });
    deck.querySelectorAll('.slide-dots span').forEach((s, k) => s.classList.toggle('on', k === i));
    if (i === it.slides.length - 1) markDone(c, it).catch(() => {});
  };
  deck.querySelector('[data-sp]').onclick = () => go(-1);
  deck.querySelector('[data-sn]').onclick = () => go(1);
}

function assignHtml(it, enrolled) {
  const sub = mySubmission(it.id);
  return `${sub ? `<div class="submission"><div class="small muted">Submitted ${timeAgo(sub.created_at)} · Score <strong>${sub.score ?? '–'}/100</strong> · read ✓✓ by ADVISOR-9000</div><div class="sub-text">${text(sub.content)}</div><button class="btn btn-small" data-resubmit>Improve & resubmit</button></div>` : ''}
    <form class="assign-form" ${sub ? 'hidden' : ''}><textarea required maxlength="5000" rows="6" placeholder="${enrolled ? `Your answer (at least ${it.min} words)…` : 'Enroll to submit'}" ${enrolled ? '' : 'disabled'}></textarea>
    <div class="small muted">Auto-graded on effort and on covering the key ideas${it.keywords?.length ? '' : ''}. Best submission counts.</div>
    <button class="btn btn-primary" ${enrolled ? '' : 'disabled'}>Submit assignment</button></form>`;
}
function bindAssign(box, c, it) {
  const form = box.querySelector('.assign-form');
  box.querySelector('[data-resubmit]')?.addEventListener('click', () => { form.hidden = false; });
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = form.querySelector('textarea').value.trim();
    if (!content) return;
    const { score, words } = M.gradeText(content, it);
    form.querySelector('button').disabled = true;
    try {
      const finished = await submitWork(c, it, content, score, 'text');
      toast(`Submitted: ${score}/100 (${words} words). ADVISOR-9000 has read it ✓✓`, 'ok');
      renderEnrollBox(c);
      renderItem(box, c, it);
      if (finished) celebrate(c);
    } catch (err) { toast(err.message, 'err'); form.querySelector('button').disabled = false; }
  });
}

function labResult(it) {
  const sub = mySubmission(it.id);
  return sub ? `<div class="small muted lab-last">Best score so far: <strong>${bestSub(it.id)}/100</strong> · last: ${esc(sub.content).slice(0, 160)}</div>` : '';
}
function mountLab(box, c, it) {
  const mount = box.querySelector('.lab-mount');
  const L = LABS[it.lab];
  if (!L) { mount.innerHTML = `<div class="alert alert-danger">Lab "${esc(it.lab)}" not found.</div>`; return; }
  L.mount(mount, it.cfg, async (score, summary) => {
    if (!S.enrollments.has(c.code)) { toast(`Score ${score}/100. Enroll to save it.`); return; }
    try {
      const finished = await submitWork(c, it, summary, score, 'lab');
      toast(`🧪 Lab submitted: ${score}/100`, 'ok');
      renderEnrollBox(c);
      openId = it.id;
      if (finished) await celebrate(c);
      tabCourse($('#tab-body'), c);
    } catch (e) { toast(e.message, 'err'); }
  });
}

function codeHtml(it) {
  return `<div class="code-ex">
      <div class="code-head"><span>${it.lang === 'py' ? 'main.py' : 'main.cpp'}</span><span class="small muted">Ctrl+Enter to run · ${it.lang === 'py' ? 'real Python (Pyodide) in your browser' : 'real g++ 13 via Compiler Explorer'}</span></div>
      <textarea class="code-editor" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(localStorage.getItem(`az-code-${it.id}`) ?? it.starter)}</textarea>
      <div class="code-actions"><button class="btn btn-primary" data-run>▶ Run & check</button><button class="btn" data-reset>Reset</button><button class="btn" data-solution>Show solution</button>${bestSub(it.id) !== null ? `<span class="small">best: ${bestSub(it.id)}/100</span>` : ''}</div>
      <pre class="code-out" hidden></pre></div>`;
}
function bindCode(box, c, it) {
  const ed = box.querySelector('.code-editor');
  const out = box.querySelector('.code-out');
  let usedSolution = false;
  const save = () => localStorage.setItem(`az-code-${it.id}`, ed.value);
  ed.addEventListener('input', save);
  ed.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); const s = ed.selectionStart; ed.setRangeText('    ', s, ed.selectionEnd, 'end'); save(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
  });
  box.querySelector('[data-reset]').onclick = () => { ed.value = it.starter; save(); };
  box.querySelector('[data-solution]').onclick = async () => {
    const ok = await modal({ title: 'Show the solution?', body: '<p>Running the shown solution only scores 60/100. The instructor promised to explain it in office hours. (Nobody saw them there.)</p>', buttons: [{ label: 'No', value: false }, { label: 'Show solution', value: true, primary: true }] });
    if (ok) { ed.value = it.solution; usedSolution = true; save(); }
  };
  const show = (cls, html) => { out.hidden = false; out.className = `code-out ${cls}`; out.innerHTML = html; };
  const pass = async (score, note) => {
    if (!S.enrollments.has(c.code)) return toast('Enroll to save your score.');
    try { const finished = await submitWork(c, it, ed.value, score, 'code'); renderEnrollBox(c); toast(`💻 ${note} ${score}/100`, 'ok'); if (finished) celebrate(c); } catch (e) { toast(e.message, 'err'); }
  };
  const run = async () => {
    const btn = box.querySelector('[data-run]');
    const py = it.lang === 'py';
    btn.disabled = true; btn.textContent = py ? '⏳ Running…' : '⏳ Compiling (Prof. Later said 5 minutes)…';
    try {
      const r = py ? await runPy(ed.value, { onLoading: () => { btn.textContent = '⏳ Loading Python (first run takes a few seconds)…'; } }).then((x) => (x.ok ? { compiled: true, stdout: x.stdout, stderr: '' } : x.error && !x.stdout && /^Stopped after/.test(x.error) ? { compiled: false, stderr: x.error } : { compiled: true, stdout: x.stdout, stderr: x.error, pyError: true })) : await runCpp(ed.value);
      if (r.pyError) { show('err', `<strong>Python error</strong>${r.stdout ? `\n<span class="small">Output before the error:</span>\n${esc(r.stdout)}` : ''}\n${esc(r.stderr)}`); return; }
      if (!r.compiled) { show('err', `<strong>${py ? 'Stopped' : 'Compile error'}</strong>\n${esc(r.stderr)}`); return; }
      if (normOut(r.stdout) === normOut(it.expect)) {
        show('ok', `<strong>✅ Output matches! ${pick(py ? ['TA Fixwell approves.', 'Already better than the instructor.', 'First try.'] : ['No segfault. Dr. Nullptr exhales.', 'Compiled AND worked. Rare.', 'Dr. Nullptr is proud (she will not tell you).'])}</strong>\n${esc(r.stdout)}`);
        await pass(usedSolution || ed.value.trim() === it.solution.trim() ? 60 : 100, 'Exercise passed.');
      } else {
        show('warn', `<strong>Ran, but the output is different.</strong>\n<span class="small">Your output:</span>\n${esc(r.stdout || '(nothing)')}${r.stderr ? `\n<span class="small">stderr:</span>\n${esc(r.stderr)}` : ''}\n<span class="small">Expected:</span>\n${esc(it.expect)}`);
      }
    } catch (err) {
      const s = staticCheck(ed.value, it.checks);
      if (s.pass) { show('warn', `<strong>Couldn't reach the ${py ? 'Python runtime' : 'online compiler'}</strong> (${esc(err.message)}). Static check passed. Saved as 80/100; run it again later for full marks.`); await pass(80, 'Static check.'); }
      else show('err', `<strong>Couldn't reach the ${py ? 'Python runtime' : 'online compiler'}</strong> (${esc(err.message)}), and the static check is missing: ${s.missing.map((x) => `<code>${esc(x)}</code>`).join(', ')}`);
    } finally { btn.disabled = false; btn.textContent = '▶ Run & check'; }
  };
  box.querySelector('[data-run]').onclick = run;
}

// ---------------- Announcements ----------------
async function tabAnnouncements(body, c) {
  const canPost = teachesCourse(c) || isAdmin();
  const { data } = await supabase.from('forum_posts').select('*').eq('course_code', c.code).eq('kind', 'announcement').order('created_at', { ascending: false });
  const dbPosts = (data || []).map((p) => {
    const u = S.profiles.get(p.user_id);
    return `<article class="post">${avatar({ name: profileName(u), photo: u?.avatar_url, color: profileColor(u), size: 40 })}<div class="post-main"><div class="post-head"><strong>${esc(profileName(u))}</strong> <span class="small muted">${timeAgo(p.created_at)}</span></div><div>${text(p.body)}</div></div></article>`;
  }).join('');
  body.innerHTML = `
    <div class="card">
      <h2>📢 Announcements</h2>
      ${canPost ? '<form id="ann-form" class="post-form"><textarea required maxlength="4000" rows="3" placeholder="Post an announcement as the instructor…"></textarea><button class="btn btn-primary">Post announcement</button></form>' : ''}
      ${dbPosts}
      ${c.announcements.map((a, i) => {
        const p = PEOPLE[a.by];
        return `<article class="post ${a.title.includes('stolen') ? 'stolen' : ''}">${avatar({ name: p.name, photo: p.photo, color: p.color, size: 40 })}
          <div class="post-main"><div class="post-head"><strong>${esc(p.name)}</strong> <span class="small muted">· ${esc(p.role)} · ${i + 2} days ago</span></div>
          <h3>${esc(a.title)}</h3>${md(a.body)}
          ${a.left ? `<div class="left-chat">— ${esc(p.name)} has left the chat —</div>` : ''}</div></article>`;
      }).join('')}
    </div>`;
  $('#ann-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = e.target.querySelector('textarea').value.trim();
    try { await addForumPost(c.code, v, null, 'announcement'); toast('Announcement posted'); tabAnnouncements(body, c); } catch (err) { toast(err.message, 'err'); }
  });
}

// ---------------- Forum ----------------
async function tabForum(body, c) {
  const posts = await forumPosts(c.code).then((p) => p.filter((x) => x.kind === 'post'));
  const roots = posts.filter((p) => !p.parent_id);
  const replies = (id) => posts.filter((p) => p.parent_id === id);
  const postHtml = (p, isReply) => {
    const u = S.profiles.get(p.user_id);
    const mine = p.user_id === S.user.id || isAdmin();
    return `<article class="post ${isReply ? 'reply' : ''}" data-post="${p.id}">${avatar({ name: profileName(u), photo: u?.avatar_url, color: profileColor(u), size: isReply ? 30 : 40 })}
      <div class="post-main"><div class="post-head"><strong>${esc(profileName(u))}</strong> <span class="small muted">${timeAgo(p.created_at)}</span>
      ${mine ? `<button class="btn-link small" data-del="${p.id}">delete</button>` : ''}</div>
      <div>${text(p.body)}</div>
      ${!isReply ? `<button class="btn-link small" data-reply="${p.id}">Reply</button><form class="reply-form" data-for="${p.id}" hidden><textarea required maxlength="4000" rows="2" placeholder="Write a reply…"></textarea><button class="btn btn-small btn-primary">Reply</button></form>` : ''}
      ${!isReply ? replies(p.id).map((r) => postHtml(r, true)).join('') : ''}</div></article>`;
  };
  const prompts = c.modules.flatMap((m) => m.items.filter((it) => it.t === 'forum').map((it) => it.title));
  body.innerHTML = `
    <div class="card">
      <h2>💬 ${esc(c.code)} forum</h2>
      ${prompts.length ? `<div class="small muted">Discussion prompts this semester: ${prompts.map(esc).join(' · ')}</div>` : ''}
      <form id="new-post" class="post-form"><textarea required maxlength="4000" rows="3" placeholder="Start a discussion (be curious, be kind)…"></textarea><button class="btn btn-primary">Post to forum</button></form>
      <div id="posts">${roots.slice().reverse().map((p) => postHtml(p, false)).join('') || '<div class="empty">No posts yet. Be the first. Prof. Later will reply in five minutes.</div>'}</div>
    </div>`;
  $('#new-post').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = e.target.querySelector('textarea').value.trim();
    if (!v) return;
    try { await addForumPost(c.code, v); tabForum(body, c); } catch (err) { toast(err.message, 'err'); }
  });
  $$('[data-reply]', body).forEach((b) => b.addEventListener('click', () => { const f = body.querySelector(`.reply-form[data-for="${b.dataset.reply}"]`); f.hidden = !f.hidden; f.querySelector('textarea').focus(); }));
  $$('.reply-form', body).forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = f.querySelector('textarea').value.trim();
    try { await addForumPost(c.code, v, +f.dataset.for); tabForum(body, c); } catch (err) { toast(err.message, 'err'); }
  }));
  $$('[data-del]', body).forEach((b) => b.addEventListener('click', async () => {
    const ok = await modal({ title: 'Delete post?', body: '<p>Gone forever. Like Prof. Later after "5 minutes".</p>', buttons: [{ label: 'Keep', value: false }, { label: 'Delete', value: true, danger: true }] });
    if (!ok) return;
    try { await deleteForumPost(+b.dataset.del); tabForum(body, c); } catch (err) { toast(err.message, 'err'); }
  }));
  watchForum(body, c);
}

// Live forum updates only for the forum that is open, filtered to that course, and refreshed
// at most about once a second even if many people post at the same time.
let forumFeed = null; // { code, channel, timer }
function watchForum(body, c) {
  if (forumFeed?.code === c.code) { forumFeed.body = body; return; }
  if (forumFeed) supabase.removeChannel(forumFeed.channel);
  const feed = { code: c.code, body, timer: null };
  feed.channel = supabase.channel(`forum-${c.code}-${S.user.id}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'forum_posts', filter: `course_code=eq.${c.code}` }, (payload) => {
      if (!document.body.contains(feed.body) || !location.hash.includes(`/course/${c.slug}/forum`)) {
        supabase.removeChannel(feed.channel); if (forumFeed === feed) forumFeed = null; return;
      }
      if (payload.new?.user_id === S.user.id) return;
      clearTimeout(feed.timer);
      feed.timer = setTimeout(() => tabForum(feed.body, c), 900);
    })
    .subscribe();
  forumFeed = feed;
}

// ---------------- Grades ----------------
async function tabGrades(body, c) {
  const st = state();
  const g = gradeOf(c);
  const done = S.courseDone.has(c.code);
  const row = (label, val, extra = '') => `<tr><td>${label}</td><td>${val}</td><td>${extra}</td></tr>`;
  const quizzes = M.quizzesOf(c);
  const graded = M.gradedItemsOf(c);
  const exams = [c.midterm, c.final].filter(Boolean);
  const badges = (c.badges || []);
  body.innerHTML = `
    <div class="card">
      <h2>📊 Grades</h2>
      <div class="grade-hero"><div class="grade-letter">${esc(g.letter)}</div><div><strong>${g.percent}%</strong> overall (unfinished work counts as 0) · <strong>${g.sofar}%</strong> on what you've done so far
        <div>${esc(c.gradeFlavor?.comment || 'Graded by the instructor. Reviewed by ADVISOR-9000 (read ✓✓).')}</div><div class="small muted">Feeds your SIS transcript, GPA and the leaderboard.</div></div></div>
      <table class="table"><thead><tr><th>Category (weight)</th><th>Score</th><th>Counts</th></tr></thead><tbody>
        ${row(`Weekly quizzes (${M.WEIGHTS.quizzes}%)`, g.parts.quizzes ?? '–', `${quizzes.length} quizzes`)}
        ${row(`Assignments & labs (${M.WEIGHTS.assignments}%)`, g.parts.assignments ?? '–', `${graded.length} graded items`)}
        ${c.midterm ? row(`Midterm (${M.WEIGHTS.midterm}%)`, g.parts.midterm ?? '–') : ''}
        ${c.final ? row(`Final (${M.WEIGHTS.final}%)`, g.parts.final ?? '–') : ''}
      </tbody></table>
      <h3>Every graded item</h3>
      <div class="table-wrap"><table class="table"><thead><tr><th>Item</th><th>Best</th><th>Attempts</th></tr></thead><tbody>
        ${[...quizzes, ...exams].map((q) => row(`${q.kind === 'midterm' ? '📝' : q.kind === 'final' ? '🎓' : q.kind === 'pop' ? '⚡' : '❓'} ${esc(q.title)}`, M.bestPct(st, q.id) === null ? '–' : `${M.bestPct(st, q.id)}%`, `${M.attemptsOf(st, q.id)}/${q.tries}`)).join('')}
        ${graded.map((it) => row(`${ICON[it.t]} ${esc(it.title)}`, M.bestSub(st, it.id) === null ? '–' : `${M.bestSub(st, it.id)}/100`, S.submissions.filter((s) => s.assignment_id === it.id).length)).join('')}
      </tbody></table></div>
      ${badges.length ? `<h3>Course badges</h3><div class="badge-grid">${badges.map((b) => `<div class="badge-tile ${S.badges.has(b.id) ? 'earned' : ''}"><div class="bt-icon">${b.icon}</div><strong>${esc(b.name)}</strong><div class="small">${esc(b.desc)}</div></div>`).join('')}</div>` : ''}
      ${done ? '<button class="btn btn-gold" id="cert2">🎓 Download certificate</button>' : `<p class="small muted">Certificate: finish every module, sit the midterm and the final, and score at least ${M.FINISH_PERCENT}% overall.</p>`}
    </div>`;
  $('#cert2')?.addEventListener('click', () => certificate(c));
  if (S.enrollments.has(c.code)) afterProgress(c).then((f) => { if (f) celebrate(c); }).catch(() => {});
}

// ---------------- Participants ----------------
async function tabParticipants(body, c) {
  const { data } = await supabase.from('enrollments').select('user_id, created_at').eq('course_code', c.code);
  const real = (data || []).map((r) => S.profiles.get(r.user_id)).filter(Boolean);
  body.innerHTML = `
    <div class="card">
      <h2>👥 Participants</h2>
      <h3 class="small muted">Enrolled students (${real.length})</h3>
      <div class="people-list">${real.map((u) => `<a class="person-chip" href="#/messages/${esc(u.id)}">${avatar({ name: profileName(u), photo: u.avatar_url, color: profileColor(u), size: 32 })}<span>${esc(profileName(u))}${S.online.has(u.id) ? ' <span class="dot"></span>' : ''}<br><span class="small muted">${esc(u.title || 'Student')}</span></span></a>`).join('') || '<div class="muted">Nobody yet.</div>'}</div>
      <h3 class="small muted">Faculty & staff on this course</h3>
      <div class="people-list">${c.participants.map((k) => {
        const p = PEOPLE[k];
        const name = participantLabel(k);
        return `<a class="person-chip" href="${p ? `#/person/${k}` : '#/faculty'}">${avatar({ name, photo: p?.photo, color: p?.color || '#5C5470', size: 32 })}<span>${esc(name)}<br><span class="small muted">${esc(p ? p.role : 'Campus mascot')}</span></span></a>`;
      }).join('')}</div>
    </div>`;
}

// ---------------- Instructor view ----------------
async function tabTeach(body, c) {
  if (!(teachesCourse(c) || isAdmin())) { body.innerHTML = '<div class="alert alert-danger">Instructors only.</div>'; return; }
  const [subs, atts, grades] = await Promise.all([
    supabase.from('assignment_submissions').select('*').eq('course_code', c.code).order('created_at', { ascending: false }).limit(300),
    supabase.from('quiz_attempts').select('*').eq('course_code', c.code).order('created_at', { ascending: false }).limit(300),
    supabase.from('course_grades').select('*').eq('course_code', c.code),
  ]);
  const titleOf = (id) => findItem(c, id)?.title || (id.endsWith('midterm') ? 'Midterm' : id.endsWith('final') ? 'Final' : id);
  body.innerHTML = `
    <div class="card"><h2>🧑‍🏫 Instructor view</h2><p class="small muted">Only the instructor and the Directors see this.</p>
    <h3>Course grades (${grades.data?.length || 0})</h3>
    <table class="table"><thead><tr><th>Student</th><th>Grade</th><th>Finished</th></tr></thead><tbody>
    ${(grades.data || []).map((g) => `<tr><td>${esc(profileName(S.profiles.get(g.user_id)))}</td><td>${g.percent}% (${esc(g.letter)})</td><td>${g.finished ? '🎓' : ''}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">No grades yet.</td></tr>'}
    </tbody></table>
    <h3>Submissions (${subs.data?.length || 0})</h3>
    <div class="table-wrap"><table class="table"><thead><tr><th>Student</th><th>Item</th><th>Score</th><th>Answer</th><th>When</th></tr></thead><tbody>
    ${(subs.data || []).map((s) => `<tr><td>${esc(profileName(S.profiles.get(s.user_id)))}</td><td>${esc(titleOf(s.assignment_id))}</td><td>${s.score ?? '–'}</td><td class="sub-text">${text(String(s.content).slice(0, 400))}</td><td class="small">${timeAgo(s.created_at)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No submissions.</td></tr>'}
    </tbody></table></div>
    <h3>Quiz & exam attempts (${atts.data?.length || 0})</h3>
    <div class="table-wrap"><table class="table"><thead><tr><th>Student</th><th>Quiz</th><th>Score</th><th>When</th></tr></thead><tbody>
    ${(atts.data || []).map((a) => `<tr><td>${esc(profileName(S.profiles.get(a.user_id)))}</td><td>${esc(titleOf(a.quiz_id))}</td><td>${Math.round((a.score * 100) / a.total)}%</td><td class="small">${timeAgo(a.created_at)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No attempts.</td></tr>'}
    </tbody></table></div></div>`;
}

export { badgeById };
