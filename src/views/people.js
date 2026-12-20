import { PEOPLE, COURSES, SITE } from '../data/lore.js';
import { S, coursesBy, profileName } from '../lib/store.js';
import { esc, avatar } from '../lib/util.js';
import { courseCard } from './main.js';
import { setCrumbs } from '../app.js';

const card = (k, big = false) => {
  const p = PEOPLE[k];
  const n = coursesBy(k).length;
  return `<a class="person-card ${big ? 'hero' : ''}" href="#/person/${k}" style="--pc:${esc(p.color)}">
    ${avatar({ name: p.name, photo: p.photo, color: p.color, size: big ? 110 : 64 })}
    <div class="pc-body"><div class="pc-role">${esc(p.role)}</div><div class="pc-name">${esc(p.name)}</div><div class="pc-nick">"${esc(p.nick)}"</div>
    <div class="pc-title small">${esc(p.title)}</div>${big ? `<p>${esc(p.bio)}</p>` : ''}<div class="small muted">${n} course${n === 1 ? '' : 's'}</div></div></a>`;
};

export async function faculty(page) {
  setCrumbs([['Faculty']]);
  const keys = Object.keys(PEOPLE);
  page.innerHTML = `
  <h1>About ${esc(SITE.full)} · Faculty & Staff</h1>
  <section class="vibe-hero"><h2 class="glow">The Dean</h2><p>One dean. One vision. Zero buildings named A.</p></section>
  <div class="hero-cards">${keys.filter((k) => PEOPLE[k].group === 'director').map((k) => card(k, true)).join('')}</div>
  <h2>Staff</h2>
  <div class="person-grid">${keys.filter((k) => PEOPLE[k].group === 'staff').map((k) => card(k)).join('')}</div>
  <h2>Faculty</h2>
  <div class="person-grid">${keys.filter((k) => PEOPLE[k].group === 'faculty').map((k) => card(k)).join('')}</div>
  ${keys.some((k) => PEOPLE[k].group === 'crew') ? `<h2>Crew & students</h2>
  <div class="person-grid">${keys.filter((k) => PEOPLE[k].group === 'crew').map((k) => card(k)).join('')}</div>` : ''}`;
}

export async function personPage(page, [key]) {
  const p = PEOPLE[key];
  if (!p) { page.innerHTML = '<div class="card empty">Person not found. They are probably five minutes away.</div>'; return; }
  setCrumbs([['Faculty', '#/faculty'], [p.name]]);
  const taught = new Set(coursesBy(key).map((c) => c.slug));
  const featured = (p.courses || []).map((s) => COURSES.find((c) => c.slug === s)).filter((c) => c && !taught.has(c.slug));
  const account = [...S.profiles.values()].find((u) => u.lore_key === key && u.role !== 'bot');
  const bot = [...S.profiles.values()].find((u) => u.lore_key === key && u.role === 'bot');
  const msgTarget = account || bot;
  page.innerHTML = `
  <div class="card person-page" style="--pc:${esc(p.color)}">
    ${avatar({ name: p.name, photo: p.photo, color: p.color, size: 120 })}
    <div>
      <div class="pc-role">${esc(p.role)} · ${esc(p.major)}</div>
      <h1>${esc(p.name)} <span class="muted">"${esc(p.nick)}"</span></h1>
      <div class="pc-title">${esc(p.title)}</div>
      <p>${esc(p.bio)}</p>
      ${p.quote ? `<blockquote>${esc(p.quote)}</blockquote>` : ''}
      ${p.catchphrases?.length ? `<div class="catchphrases"><strong>Catchphrases:</strong> ${p.catchphrases.map((c) => `<span class="pill">“${esc(c)}”</span>`).join(' ')}</div>` : ''}
      ${p.status ? `<div class="small">Status: ${esc(p.status)}</div>` : ''}
      ${msgTarget ? `<a class="btn btn-primary" href="#/messages/${esc(msgTarget.id)}">💬 Message ${esc(profileName(msgTarget))}</a>` : '<div class="small muted">Not signed in to campus yet.</div>'}
    </div>
  </div>
  ${coursesBy(key).length || p.group !== 'crew' ? `<h2>Courses taught</h2>
  <div class="course-grid">${coursesBy(key).map((c) => courseCard(c)).join('') || '<div class="muted">None. Very busy with administration.</div>'}</div>` : ''}
  ${featured.length ? `<h2>Featured in</h2><div class="course-grid">${featured.map((c) => courseCard(c)).join('')}</div>` : ''}`;
}
