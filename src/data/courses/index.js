// Courses for the app. At login only the small OUTLINE is loaded (catalog data and the
// shape of every course, enough for cards, progress, grades and the SIS). A course's
// full content (lectures, quizzes, labs) is downloaded the first time someone opens it.
// Regenerate the outline with `node scripts/build-outline.mjs` (runs before every build).
import { OUTLINE } from './outline.js';

export const COURSES = OUTLINE;

const files = import.meta.glob(['./*.js', '!./index.js', '!./outline.js', '!./full.js']);
const pending = new Map();

// Fills the outline object with the full course, in place, so every reference stays valid.
export function loadCourse(c) {
  if (!c || !c._outline) return Promise.resolve(c);
  if (!pending.has(c.slug)) {
    const load = files[`./${c.slug}.js`];
    pending.set(c.slug, (load ? load() : Promise.reject(new Error(`No course file for ${c.slug}`))).then((mod) => {
      const full = mod.default;
      Object.assign(c, full);
      c._outline = false;
      c._norm = false; // ids and placed photos are added again on the full content
      return c;
    }).catch((e) => { pending.delete(c.slug); throw e; }));
  }
  return pending.get(c.slug);
}

// Warm the cache for courses someone is likely to open (their enrolled courses), when idle.
export function prefetchCourses(list) {
  const go = () => list.forEach((c, i) => setTimeout(() => loadCourse(c).catch(() => {}), i * 400));
  if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
}
