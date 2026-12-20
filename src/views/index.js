// Views. The dashboard is in the first download; every other area is fetched the first
// time it is opened (and then cached), so a phone on a slow connection logs in faster.
export { dashboard, siteHome, calendar, myCourses, notFound, notifications, leaderboardPage, bsod } from './main.js';

const lazy = (load, name) => async (...args) => (await load())[name](...args);
const courseJs = () => import('./course.js');
const peopleJs = () => import('./people.js');
const specialJs = () => import('./special.js');
const accountJs = () => import('./account.js');

export const course = lazy(courseJs, 'course');
export const faculty = lazy(peopleJs, 'faculty');
export const personPage = lazy(peopleJs, 'personPage');
export const advisor = lazy(specialJs, 'advisor');
export const events = lazy(specialJs, 'events');
export const admissions = lazy(specialJs, 'admissions');
export const sis = lazy(() => import('./sis.js'), 'sis');
export const messages = lazy(() => import('./messages.js'), 'messages');
export const profile = lazy(accountJs, 'profile');
export const admin = lazy(accountJs, 'admin');

// Warm the course page in the background once the dashboard is up.
export const prefetchViews = () => { courseJs().catch(() => {}); };
