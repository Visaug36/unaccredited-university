// =====================================================================
//  Course authoring kit. Small helpers so course files stay readable.
//  Text uses the mini-markup described in the src/data/lore.js header.
// =====================================================================

// ---------- questions ----------
// mcq: one right option (index). tf: true/false. fill: typed answer (any of answers, case-insensitive).
// match: pairs [[left, right], ...] (shuffled on screen). order: items in the CORRECT order (shuffled on screen).
// out: show code, type its exact output. Any question can carry { fix: '...' } (TA Fixwell's correction) for a bad-key correction,
// and mcq can carry { key: wrongIndex } when the instructor's answer key is deliberately wrong.
export const mcq = (q, options, answer, explain = '', extra = {}) => ({ type: 'mcq', q, options, answer, explain, ...extra });
export const tf = (q, answer, explain = '', extra = {}) => ({ type: 'tf', q, answer, explain, ...extra });
export const fill = (q, answers, explain = '', extra = {}) => ({ type: 'fill', q, answers: [].concat(answers), explain, ...extra });
export const match = (q, pairs, explain = '', extra = {}) => ({ type: 'match', q, pairs, explain, ...extra });
export const order = (q, items, explain = '', extra = {}) => ({ type: 'order', q, items, explain, ...extra });
export const out = (q, code, answer, explain = '', extra = {}) => ({ type: 'out', q, code, answer, explain, ...extra });

// ---------- lesson items ----------
export const lec = (title, body, extra = {}) => ({ t: 'lecture', title, body, ...extra });
export const read = (title, body, extra = {}) => ({ t: 'read', title, body, ...extra });
// slides: [[heading, body, optionalSvg], ...]
export const slides = (title, deck, extra = {}) => ({ t: 'slides', title, slides: deck.map(([h, b, art]) => ({ h, b, art })), ...extra });
// video: a REAL YouTube video id that was checked to exist and match the topic
export const video = (title, yt, caption = '', extra = {}) => ({ t: 'video', title, yt, caption, ...extra });
// anim: a named animated explainer from src/engine/anims.js
export const anim = (title, name, caption = '', cfg = {}) => ({ t: 'anim', title, anim: name, caption, cfg });
// photo: Unsplash (or similar) photo with credit { name, link }
export const photo = (title, src, credit, caption = '', extra = {}) => ({ t: 'photo', title, src, credit, caption, ...extra });
// diagram: inline SVG string (keep viewBox, no fixed colors needed)
export const diagram = (title, svg, caption = '', extra = {}) => ({ t: 'diagram', title, svg, caption, ...extra });
// assignment: text answer, auto-graded on length + keywords, then "read ✓✓ by ADVISOR-9000"
export const assign = (title, body, { min = 40, keywords = [], ...extra } = {}) => ({ t: 'assign', title, body, min, keywords, ...extra });
// C++ exercise (CPP 210 style)
export const code = (title, body, starter, solution, expect, checks = [], extra = {}) => ({ t: 'code', title, body, starter, solution, expect, checks, ...extra });
// lab: an interactive simulation from src/engine/labs (cyoa, sorter, budget, schedule, rv, calc, route, shell, textcheck)
export const lab = (title, kind, cfg, body = '', extra = {}) => ({ t: 'lab', title, lab: kind, cfg, body, ...extra });
export const download = (title, href, body = '') => ({ t: 'download', title, href, body });
export const forum = (title, body) => ({ t: 'forum', title, body });

// ---------- assessments ----------
// time in seconds, tries = total attempts allowed, pass = percent
export const quiz = (title, questions, { time = 300, tries = 2, pass = 70, ...extra } = {}) => ({ t: 'quiz', title, questions, time, tries, pass, ...extra });
export const exam = (title, questions, { time = 1200, tries = 2, pass = 70, ...extra } = {}) => ({ title, questions, time, tries, pass, ...extra });

// ---------- structure ----------
// surprise: { type: 'pop' | 'stolen' | 'noshow' | 'moved7pm' | 'note', text, quiz?, item? }
export const module = (title, summary, items, extra = {}) => ({ title, summary, items, ...extra });
export const badge = (id, icon, name, desc, on) => ({ id, icon, name, desc, on });
