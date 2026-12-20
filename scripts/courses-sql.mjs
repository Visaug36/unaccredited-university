// Prints SQL that mirrors the courses in src/data/courses/full.js into the `courses` table.
// Only needed so faculty accounts can see submissions for the courses they teach.
// Usage: npm run seed:sql   (writes supabase/seed_courses.sql, paste it in the SQL editor)
import { COURSES } from '../src/data/courses/full.js';

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const rows = COURSES.map((c) => `  (${q(c.code)}, ${q(c.slug)}, ${q(c.title)}, ${q(c.instructor)}, ${Number(c.credits) || 0})`);
console.log(`insert into public.courses (code, slug, title, instructor_key, credits) values
${rows.join(',\n')}
on conflict (code) do update set slug = excluded.slug, title = excluded.title,
  instructor_key = excluded.instructor_key, credits = excluded.credits;`);
