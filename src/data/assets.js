// Public images. Every picture on the site is original cartoon art drawn in code for this
// project (scripts/draw-art.mjs -> art/*.svg -> public/img/cast, public/covers); no photos of real people.

// public/covers/<slug>.webp (and <slug>-sm.webp, 640 px wide, for cards and phones)
export const COVERS = ['time101', 'fin101', 'cpp210', 'asm220', 'cs105', 'it999', 'log250', 'phil210'];
const narrow = () => typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
export const coverUrl = (c, small = false) => (COVERS.includes(c.slug) ? `/covers/${c.slug}${small || narrow() ? '-sm' : ''}.webp` : '');
