// Extra-hard questions per course, kept out of the course files so the outline stays small.
// src/data/hard/<slug>.js exports default { 1: [...], 2: [...], ..., midterm: [...], final: [...] }
// where the numbers are module numbers. They are mixed into that module's quiz, and the
// midterm and final draw from all of them. Write them with the helpers in ../kit.js.
const files = import.meta.glob('./*.js');
const cache = new Map();

export async function hardFor(slug) {
  if (!cache.has(slug)) {
    const load = files[`./${slug}.js`];
    cache.set(slug, load ? load().then((m) => m.default || {}).catch(() => ({})) : Promise.resolve({}));
  }
  return cache.get(slug);
}
