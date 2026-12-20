// Draws every picture on the site as original SVG cartoons (no image model, no photos).
// Writes art/cast/<key>.svg (512x512 avatars) and art/covers/<slug>.svg (1600x900 course covers).
// Render them to WebP with any SVG renderer, e.g. sharp:  see scripts/render-art.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const INK = '#1B1F2A', TEAL = '#0F4C5C', TANG = '#E36414', MUST = '#F6AA1C', CREAM = '#FBF5E6', SAGE = '#7FB685', PLUM = '#5C5470';
const S = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const s = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- shared avatar parts ----------
const frame = (bg, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs><clipPath id="c"><circle cx="256" cy="256" r="256"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="512" height="512" fill="${bg}"/>${inner}</g></svg>`;
const body = (c, extra = '') => `<path d="M76 540 C76 430 160 392 256 392 C352 392 436 430 436 540 Z" fill="${c}" ${S}/>${extra}`;
const neck = (skin) => `<path d="M222 330 L222 400 Q256 418 290 400 L290 330 Z" fill="${skin}" ${S}/>`;
const ears = (skin) => `<ellipse cx="156" cy="262" rx="20" ry="26" fill="${skin}" ${S}/><ellipse cx="356" cy="262" rx="20" ry="26" fill="${skin}" ${S}/>`;
const head = (skin, rx = 100, ry = 112, cy = 250) => `<ellipse cx="256" cy="${cy}" rx="${rx}" ry="${ry}" fill="${skin}" ${S}/>`;
const eyes = (o = {}) => {
  const y = o.y ?? 248, dx = o.dx ?? 38, look = o.look ?? 0;
  let h = '';
  for (const x of [256 - dx, 256 + dx]) {
    h += `<ellipse cx="${x}" cy="${y}" rx="17" ry="${o.wide ? 22 : 19}" fill="#fff" ${s(5)}/><circle cx="${x + look}" cy="${y + 2}" r="${o.wide ? 7 : 9}" fill="${INK}"/><circle cx="${x + look + 3}" cy="${y - 2}" r="3" fill="#fff"/>`;
    if (o.tired) h += `<path d="M${x - 19} ${y - 4} Q${x} ${y - 10} ${x + 19} ${y - 4} L${x + 19} ${y - 24} L${x - 19} ${y - 24} Z" fill="${o.skin}"/><path d="M${x - 19} ${y - 4} Q${x} ${y - 10} ${x + 19} ${y - 4}" fill="none" ${s(5)}/><path d="M${x - 14} ${y + 26} Q${x} ${y + 32} ${x + 14} ${y + 26}" fill="none" stroke="#9b6b5a" stroke-width="4" stroke-linecap="round"/>`;
  }
  return h;
};
const brows = (y = 214, tilt = 0, dx = 38, w = 6) => `<path d="M${256 - dx - 20} ${y + tilt} Q${256 - dx} ${y - 8} ${256 - dx + 20} ${y - tilt}" fill="none" ${s(w)}/><path d="M${256 + dx - 20} ${y - tilt} Q${256 + dx} ${y - 8} ${256 + dx + 20} ${y + tilt}" fill="none" ${s(w)}/>`;
const nose = (y = 282) => `<path d="M256 ${y - 18} Q246 ${y} 258 ${y + 2}" fill="none" ${s(5)}/>`;
const mouth = {
  smile: (y = 316) => `<path d="M222 ${y} Q256 ${y + 30} 290 ${y}" fill="none" ${s(6)}/>`,
  grin: (y = 312) => `<path d="M218 ${y} Q256 ${y + 44} 294 ${y} Z" fill="#fff" ${s(6)}/>`,
  smirk: (y = 318) => `<path d="M230 ${y + 4} Q262 ${y + 14} 292 ${y - 8}" fill="none" ${s(6)}/>`,
  flat: (y = 320) => `<path d="M232 ${y} L282 ${y}" ${s(6)}/>`,
  o: (y = 320) => `<ellipse cx="256" cy="${y}" rx="14" ry="18" fill="#7a2e2e" ${s(5)}/>`,
};
const glassesRound = (y = 248, dx = 38) => `<circle cx="${256 - dx}" cy="${y}" r="28" fill="rgba(255,255,255,.25)" ${s(6)}/><circle cx="${256 + dx}" cy="${y}" r="28" fill="rgba(255,255,255,.25)" ${s(6)}/><path d="M${256 - dx + 28} ${y} L${256 + dx - 28} ${y}" ${s(6)}/>`;
const glassesRect = (y = 248, dx = 38) => `<rect x="${256 - dx - 30}" y="${y - 20}" width="60" height="40" rx="8" fill="rgba(255,255,255,.25)" ${s(6)}/><rect x="${256 + dx - 30}" y="${y - 20}" width="60" height="40" rx="8" fill="rgba(255,255,255,.25)" ${s(6)}/><path d="M${256 - dx + 30} ${y} L${256 + dx - 30} ${y}" ${s(6)}/>`;
const cheeks = () => `<ellipse cx="196" cy="296" rx="14" ry="8" fill="#f08c7a" opacity=".45"/><ellipse cx="316" cy="296" rx="14" ry="8" fill="#f08c7a" opacity=".45"/>`;
const dots = (n, color, seed = 1) => { let h = '', r = seed; for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; const x = (r / 233280) * 512; r = (r * 9301 + 49297) % 233280; const y = (r / 233280) * 512; h += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="5" fill="${color}" opacity=".35"/>`; } return h; };

// ---------- the cast ----------
const cast = {};

cast.dean = () => { const sk = '#F2C9A0'; return frame(MUST, dots(18, '#fff', 3) + body(TEAL, `<path d="M226 396 L256 460 L286 396 Z" fill="#fff" ${S}/><path d="M232 420 L256 432 L280 420 L280 444 L256 432 L232 444 Z" fill="${TANG}" ${s(5)}/><path d="M200 410 L236 470 M312 410 L276 470" ${s(6)}/>`)
  + neck(sk) + ears(sk) + head(sk) + `<path d="M160 240 Q150 190 176 176 Q168 214 180 236 Z M352 240 Q362 190 336 176 Q344 214 332 236 Z" fill="#d7d7d7" ${s(5)}/>`
  + `<path d="M150 150 L256 106 L362 150 L256 194 Z" fill="${INK}" ${s(5)}/><rect x="196" y="150" width="120" height="34" fill="${INK}"/><path d="M362 150 L374 210" stroke="${MUST}" stroke-width="6"/><circle cx="374" cy="216" r="9" fill="${MUST}" ${s(4)}/>`
  + eyes() + glassesRound() + brows(206, 4) + nose() + cheeks() + mouth.grin()); };

cast.advisor = () => frame('#D9D3E8', dots(16, PLUM, 5) + body(PLUM, `<rect x="206" y="420" width="100" height="70" rx="10" fill="#9AA5B1" ${S}/><circle cx="232" cy="446" r="9" fill="${TANG}" ${s(4)}/><circle cx="262" cy="446" r="9" fill="${SAGE}" ${s(4)}/><circle cx="292" cy="446" r="9" fill="${MUST}" ${s(4)}/>`)
  + `<rect x="232" y="340" width="48" height="60" fill="#7d8792" ${S}/><path d="M256 118 L256 70" ${S}/><circle cx="256" cy="62" r="14" fill="${TANG}" ${S}/>`
  + `<rect x="140" y="118" width="232" height="232" rx="44" fill="#B8C1CB" ${S}/><rect x="168" y="152" width="176" height="150" rx="22" fill="${INK}"/>`
  + `<path d="M190 222 L206 240 L236 200 M218 222 L234 240 L264 200" fill="none" stroke="#4FC3F7" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M254 222 L270 240 L300 200 M282 222 L298 240 L328 200" fill="none" stroke="#4FC3F7" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`
  + `<path d="M214 274 L298 274" stroke="#4FC3F7" stroke-width="7" stroke-linecap="round"/><circle cx="140" cy="236" r="16" fill="#9AA5B1" ${S}/><circle cx="372" cy="236" r="16" fill="#9AA5B1" ${S}/>`);

cast.pocketson = () => { const sk = '#D9A273'; return frame('#FBD3B5', dots(14, TANG, 7) + body(TANG, `<path d="M206 396 L256 500 L306 396 Z" fill="#fff" ${S}/><path d="M214 414 L298 414 M222 438 L290 438 M232 462 L280 462" stroke="${INK}" stroke-width="10"/><rect x="330" y="444" width="54" height="40" rx="6" fill="#8B5A2B" ${S}/><path d="M330 456 L384 456" ${s(4)}/>`)
  + neck(sk) + ears(sk) + head(sk)
  + `<path d="M170 168 L342 168 L330 70 L182 70 Z" fill="${INK}" ${S}/><rect x="176" y="134" width="160" height="22" fill="${TANG}"/><path d="M130 176 Q256 150 382 176 Q256 196 130 176 Z" fill="${INK}" ${S}/>`
  + `<path d="M168 236 Q212 210 256 236 Q300 210 344 236 L336 270 Q300 284 256 262 Q212 284 176 270 Z" fill="${INK}"/>`
  + `<ellipse cx="218" cy="248" rx="15" ry="11" fill="#fff"/><ellipse cx="294" cy="248" rx="15" ry="11" fill="#fff"/><circle cx="224" cy="249" r="6" fill="${INK}"/><circle cx="300" cy="249" r="6" fill="${INK}"/>`
  + brows(214, -8) + nose(290) + `<path d="M204 306 Q228 296 256 304 Q284 296 308 306 Q318 296 314 288 M204 306 Q194 296 198 288" fill="none" ${s(6)}/>` + mouth.smirk(326)); };

cast.nullptr = () => { const sk = '#A86B45'; return frame('#CFE3E6', dots(10, TEAL, 11)
  + `<g opacity=".5"><circle cx="404" cy="96" r="30" fill="#bfc6c9"/><circle cx="436" cy="70" r="22" fill="#bfc6c9"/><circle cx="378" cy="70" r="18" fill="#bfc6c9"/></g>`
  + body(TEAL, `<text x="256" y="478" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="54" font-weight="700" fill="${MUST}">{ }</text><path d="M196 400 Q206 440 196 470 M316 400 Q306 440 316 470" fill="none" ${s(5)}/>`)
  + neck(sk) + `<circle cx="256" cy="112" r="56" fill="#2a1d17" ${S}/><path d="M220 76 L290 140 M296 70 L232 134" stroke="${MUST}" stroke-width="12" stroke-linecap="round"/><path d="M220 76 L290 140 M296 70 L232 134" fill="none" ${s(3)}/>`
  + ears(sk) + head(sk) + `<path d="M154 250 Q146 150 256 140 Q366 150 358 250 Q340 190 256 186 Q172 190 154 250 Z" fill="#2a1d17" ${S}/>`
  + `<g transform="rotate(-18 314 196)"><rect x="282" y="184" width="64" height="24" rx="10" fill="#f3e1c7" ${s(4)}/><path d="M306 186 L306 206 M322 186 L322 206" stroke="#c9b294" stroke-width="3"/></g>`
  + eyes({ wide: true }) + glassesRect() + brows(212, 6) + nose() + mouth.flat(318) + `<path d="M280 312 L292 304" ${s(5)}/>`); };

cast.registra = () => frame('#E5E0EE', dots(14, PLUM, 13) + body(MUST, `<path d="M226 392 L256 500 L286 392" fill="#d9cfc0" ${S}/><circle cx="200" cy="452" r="7" fill="${INK}"/><circle cx="312" cy="452" r="7" fill="${INK}"/><path d="M160 420 L190 500 M352 420 L322 500" ${s(6)}/>`)
  + `<rect x="226" y="330" width="60" height="70" fill="#8d7f70" ${S}/><path d="M232 350 L280 350 M232 370 L280 370" ${s(4)}/>`
  + `<rect x="146" y="128" width="220" height="210" rx="30" fill="#B7A99A" ${S}/><path d="M146 170 L366 170" ${s(5)}/>`
  + [166, 346].map((x) => [150, 314].map((y) => `<circle cx="${x}" cy="${y}" r="6" fill="${INK}"/>`).join('')).join('')
  + `<circle cx="212" cy="232" r="24" fill="#fff" ${S}/><circle cx="212" cy="234" r="9" fill="${INK}"/><circle cx="302" cy="232" r="34" fill="#fff" ${S}/><circle cx="302" cy="234" r="11" fill="${INK}"/><circle cx="302" cy="232" r="42" fill="none" stroke="${MUST}" stroke-width="7"/><path d="M340 254 Q360 300 342 340" fill="none" stroke="${MUST}" stroke-width="4"/>`
  + `<rect x="200" y="288" width="112" height="26" rx="6" fill="${INK}"/>` + [214, 236, 258, 280, 302].map((x) => `<rect x="${x - 6}" y="292" width="10" height="18" fill="#e8e0d2"/>`).join('')
  + `<path d="M180 128 L180 96 M332 128 L332 96" ${S}/><circle cx="180" cy="90" r="9" fill="${SAGE}" ${s(4)}/><circle cx="332" cy="90" r="9" fill="${TANG}" ${s(4)}/><path d="M186 200 Q212 190 238 200 M270 192 Q302 180 334 192" fill="none" ${s(6)}/>`);

cast.sudo = () => { const sk = '#F7D8B8'; return frame(INK,
  [70, 130, 190, 400, 450].map((y, i) => `<text x="${i % 2 ? 360 : 24}" y="${y}" font-family="DejaVu Sans Mono, monospace" font-size="26" fill="${SAGE}" opacity=".55">${['$ sudo !!', '010110', 'rm -i *', 'chmod 600', 'ls -la'][i]}</text>`).join('')
  + body('#2c3242', `<path d="M226 400 L226 500 M286 400 L286 500" stroke="#9AA5B1" stroke-width="6"/><circle cx="226" cy="504" r="7" fill="#9AA5B1"/><circle cx="286" cy="504" r="7" fill="#9AA5B1"/>`)
  + `<path d="M136 400 Q120 160 256 120 Q392 160 376 400 Z" fill="#2c3242" ${S}/>` + neck(sk) + head(sk, 92, 104, 262)
  + `<path d="M170 210 Q256 150 342 210 Q300 186 256 190 Q212 186 170 210 Z" fill="#3b2a1f"/>`
  + `<path d="M176 240 L336 240 L330 262 Q318 290 284 286 Q266 282 260 262 L252 262 Q246 282 228 286 Q194 290 182 262 Z" fill="${INK}" ${s(4)}/><path d="M196 250 L222 250 M286 250 L312 250" stroke="${SAGE}" stroke-width="5" stroke-linecap="round"/>`
  + nose(304) + mouth.smirk(328) + `<path d="M162 232 Q150 160 256 150 Q362 160 350 232" fill="none" stroke="#2c3242" stroke-width="16"/>`); };

cast.gary = () => { const sk = '#F2C9A0'; return frame('#DCEBDD', dots(14, SAGE, 17) + body(SAGE, `<path d="M220 396 L256 430 L292 396" fill="#fff" ${S}/><path d="M236 420 L256 470 L276 420" fill="none" stroke="${TANG}" stroke-width="6"/><rect x="242" y="468" width="28" height="36" rx="4" fill="#fff" ${s(4)}/>`)
  + neck(sk) + ears(sk) + head(sk)
  + `<path d="M156 228 Q150 140 256 134 Q366 140 356 228 Q340 176 300 172 L310 150 L282 172 L280 146 L254 172 L240 148 L232 174 Q176 180 156 228 Z" fill="#6b4a2e" ${S}/>`
  + `<path d="M148 250 Q150 120 256 116 Q362 120 364 250" fill="none" ${s(10)}/><rect x="134" y="236" width="30" height="50" rx="10" fill="${INK}"/><rect x="348" y="236" width="30" height="50" rx="10" fill="${INK}"/><path d="M150 284 Q164 338 222 330" fill="none" ${s(6)}/><circle cx="226" cy="330" r="8" fill="${INK}"/>`
  + eyes({ tired: true, skin: sk }) + brows(214, 8) + nose() + mouth.flat(322)
  + `<rect x="330" y="400" width="80" height="88" rx="10" fill="#fff" ${S}/><path d="M410 420 Q440 424 438 446 Q436 466 410 466" fill="none" ${S}/><text x="370" y="456" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="26" font-weight="700" fill="${TEAL}">IT</text><path d="M352 388 Q342 370 354 354 M378 388 Q368 368 380 350" fill="none" stroke="#9aa" stroke-width="5" stroke-linecap="round"/>`); };

cast.later = () => { const sk = '#C68A5E'; return frame('#FDE8BE',
  `<circle cx="256" cy="230" r="230" fill="#fff6dc" stroke="${MUST}" stroke-width="10"/>` + Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return `<path d="M${256 + 200 * Math.sin(a)} ${230 - 200 * Math.cos(a)} L${256 + 220 * Math.sin(a)} ${230 - 220 * Math.cos(a)}" stroke="${MUST}" stroke-width="8" stroke-linecap="round"/>`; }).join('')
  + `<path d="M256 230 L256 40 M256 230 L420 190" stroke="${TANG}" stroke-width="10" stroke-linecap="round" opacity=".6"/>`
  + body(MUST, `<path d="M226 396 L256 430 L286 396" fill="#fff" ${S}/><path d="M140 470 Q180 420 214 400" fill="none" ${s(6)}/>`)
  + neck(sk) + ears(sk) + head(sk)
  + `<path d="M156 226 Q140 160 190 138 Q200 110 240 122 Q270 96 300 120 Q350 116 352 160 Q372 190 356 226 Q340 180 300 176 Q250 186 210 174 Q170 184 156 226 Z" fill="${INK}" ${S}/>`
  + eyes({ wide: true, look: 6 }) + brows(206, -10) + nose() + mouth.o(322)
  + `<path d="M362 186 Q376 206 362 220 Q348 206 362 186 Z" fill="#8fd3f4" ${s(4)}/><path d="M150 196 Q140 214 150 226" fill="none" stroke="#8fd3f4" stroke-width="6" stroke-linecap="round"/>`); };

cast.forklift = () => { const sk = '#D9A273'; return frame('#FFE2CC', dots(14, TANG, 19) + body(TANG, `<path d="M176 420 L196 512 M336 420 L316 512" stroke="${MUST}" stroke-width="18"/><path d="M150 460 L362 460" stroke="#e8e8e8" stroke-width="14"/><path d="M226 396 L256 440 L286 396" fill="${TEAL}" ${S}/>`)
  + `<path d="M340 160 Q420 200 400 300 Q390 340 360 330 Q380 260 330 210 Z" fill="#4a2c1c" ${S}/>`
  + neck(sk) + ears(sk) + head(sk)
  + `<path d="M156 210 Q170 150 256 146 Q342 150 356 210 Q300 196 256 198 Q212 196 156 210 Z" fill="#4a2c1c"/>`
  + `<path d="M140 196 Q150 92 256 88 Q362 92 372 196 Z" fill="${MUST}" ${S}/><path d="M118 196 L394 196 Q394 216 256 214 Q118 216 118 196 Z" fill="${MUST}" ${S}/><path d="M256 92 L256 192" ${s(5)}/><rect x="226" y="120" width="60" height="30" rx="6" fill="#fff" ${s(4)}/><text x="256" y="143" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="20" font-weight="700" fill="${TANG}">FX</text>`
  + eyes() + brows(220, 2) + nose() + cheeks() + mouth.grin()); };

cast.blankstare = () => { const sk = '#F2C9A0'; return frame('#E9E4F2', dots(10, PLUM, 23)
  + `<rect x="30" y="80" width="56" height="400" fill="#f4f1ea" ${S}/><path d="M44 80 L44 480 M58 80 L58 480 M72 80 L72 480" stroke="#cfc8b8" stroke-width="4"/><rect x="20" y="64" width="76" height="22" fill="#f4f1ea" ${S}/>`
  + body('#f6f3ec', `<path d="M150 410 Q256 520 380 408 L410 470 Q300 540 170 480 Z" fill="${PLUM}" ${S}/>`)
  + neck(sk) + ears(sk) + head(sk)
  + `<path d="M150 250 Q130 200 160 180 Q150 150 180 156 M362 250 Q382 200 352 180 Q362 150 332 156" fill="#fff" ${s(5)}/><circle cx="150" cy="220" r="18" fill="#fff" ${s(5)}/><circle cx="362" cy="220" r="18" fill="#fff" ${s(5)}/>`
  + `<path d="M168 270 Q160 380 256 420 Q352 380 344 270 Q320 300 256 296 Q192 300 168 270 Z" fill="#fff" ${S}/><path d="M216 310 Q256 326 296 310" fill="none" ${s(5)}/><path d="M210 350 Q220 380 240 392 M300 350 Q292 380 272 392" fill="none" stroke="#d7d7d7" stroke-width="5" stroke-linecap="round"/>`
  + `<path d="M196 238 L240 238 M272 238 L316 238" ${s(6)}/><circle cx="218" cy="250" r="6" fill="${INK}"/><circle cx="294" cy="250" r="6" fill="${INK}"/>` + nose(284)
  + `<rect x="352" y="50" width="130" height="70" rx="20" fill="#fff" ${S}/><path d="M380 120 L372 146 L400 120" fill="#fff" ${S}/><circle cx="392" cy="86" r="8" fill="${INK}"/><circle cx="418" cy="86" r="8" fill="${INK}"/><circle cx="444" cy="86" r="8" fill="${INK}"/>`); };

cast.fixwell = () => { const sk = '#A86B45'; return frame('#E2F0E3', dots(14, SAGE, 29) + body(SAGE, `<path d="M226 396 L256 450 L286 396" fill="#fff" ${S}/><circle cx="330" cy="446" r="26" fill="#fff" ${S}/><path d="M318 446 L328 456 L344 436" fill="none" stroke="${TEAL}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`)
  + neck(sk) + `<path d="M330 180 Q408 200 404 300 Q400 336 370 330 Q384 250 330 220 Z" fill="#1d120c" ${S}/>` + ears(sk) + head(sk)
  + `<path d="M154 240 Q144 150 256 138 Q368 150 358 240 Q330 182 236 178 Q190 190 154 240 Z" fill="#1d120c" ${S}/>`
  + `<g transform="rotate(-30 372 230)"><rect x="352" y="160" width="16" height="110" rx="4" fill="#d62f2f" ${s(4)}/><path d="M352 270 L360 292 L368 270 Z" fill="#f3e1c7" ${s(4)}/></g>`
  + eyes() + brows(214, 2) + nose() + cheeks() + mouth.smile()); };

// ---------- course covers (1600x900) ----------
const cover = (bg, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><rect width="1600" height="900" fill="${bg}"/>${inner}</svg>`;
const blobs = (c1, c2) => `<circle cx="1420" cy="140" r="260" fill="${c1}" opacity=".35"/><circle cx="160" cy="820" r="300" fill="${c2}" opacity=".3"/>`;
const covers = {};

covers.time101 = () => cover('#FDE8BE', blobs(MUST, TANG)
  + `<rect x="160" y="190" width="640" height="520" rx="30" fill="#fff" ${s(8)}/><rect x="160" y="190" width="640" height="110" rx="30" fill="${TANG}" ${s(8)}/><rect x="160" y="270" width="640" height="30" fill="${TANG}"/>`
  + Array.from({ length: 20 }, (_, i) => `<rect x="${196 + (i % 5) * 118}" y="${330 + Math.floor(i / 5) * 92}" width="96" height="70" rx="10" fill="${[2, 6, 13, 17].includes(i) ? MUST : i === 9 ? SAGE : '#f4efe2'}" ${s(4)}/>`).join('')
  + `<path d="M226 366 L246 384 L276 346" fill="none" ${s(7)}/>`
  + `<circle cx="1110" cy="470" r="250" fill="#fff" ${s(10)}/>` + Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return `<path d="M${1110 + 205 * Math.sin(a)} ${470 - 205 * Math.cos(a)} L${1110 + 230 * Math.sin(a)} ${470 - 230 * Math.cos(a)}" ${s(10)}/>`; }).join('')
  + `<path d="M1110 470 L1110 300 M1110 470 L1230 530" stroke="${TANG}" stroke-width="16" stroke-linecap="round"/><circle cx="1110" cy="470" r="16" fill="${INK}"/><path d="M930 250 L880 200 M1290 250 L1340 200" ${s(12)}/><circle cx="870" cy="190" r="30" fill="${MUST}" ${s(8)}/><circle cx="1350" cy="190" r="30" fill="${MUST}" ${s(8)}/>`);

covers.fin101 = () => cover('#FBD3B5', blobs(TANG, MUST)
  + `<path d="M260 380 L800 380 Q840 380 840 420 L840 700 Q840 740 800 740 L260 740 Q220 740 220 700 L220 420 Q220 380 260 380 Z" fill="#8B5A2B" ${s(8)}/><path d="M220 470 L840 470" ${s(6)}/><rect x="660" y="500" width="180" height="110" rx="20" fill="#a86f3a" ${s(6)}/><circle cx="712" cy="555" r="20" fill="${MUST}" ${s(5)}/>`
  + `<rect x="300" y="300" width="300" height="180" rx="18" fill="${TEAL}" ${s(7)}/><rect x="300" y="340" width="300" height="34" fill="${INK}"/><rect x="330" y="410" width="60" height="40" rx="6" fill="${MUST}" ${s(4)}/>`
  + [[960, 640], [1040, 600], [1000, 690], [1100, 680]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="60" ry="22" fill="${MUST}" ${s(6)}/>`).join('')
  + `<path d="M1180 60 L1180 380 Q1180 470 1110 470 Q1040 470 1040 400" fill="none" ${s(10)}/><path d="M1040 400 L1010 430 M1040 400 L1070 430" ${s(10)}/>`
  + `<rect x="1210" y="280" width="250" height="360" rx="30" fill="${INK}" ${s(8)}/><rect x="1230" y="320" width="210" height="270" rx="10" fill="#fff"/><rect x="1246" y="340" width="178" height="96" rx="16" fill="#ffe1e1" stroke="#d62f2f" stroke-width="5"/><text x="1335" y="396" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="40" font-weight="700" fill="#d62f2f">!!</text><path d="M1260 470 L1410 470 M1260 500 L1380 500 M1260 530 L1400 530" stroke="#bbb" stroke-width="10" stroke-linecap="round"/>`);

covers.cpp210 = () => cover('#CFE3E6', blobs(TEAL, SAGE)
  + `<rect x="140" y="140" width="900" height="620" rx="26" fill="${INK}" ${s(8)}/><rect x="140" y="140" width="900" height="60" rx="26" fill="#2c3242"/><circle cx="190" cy="170" r="12" fill="${TANG}"/><circle cx="226" cy="170" r="12" fill="${MUST}"/><circle cx="262" cy="170" r="12" fill="${SAGE}"/>`
  + ['#include &lt;iostream&gt;', '', 'int main() {', '  int* p = nullptr;', '  std::cout &lt;&lt; *p;', '  return 0;', '}'].map((l, i) => `<text x="190" y="${270 + i * 64}" font-family="DejaVu Sans Mono, monospace" font-size="40" fill="${['#c792ea', '', '#82aaff', '#f6aa1c', '#ff6b6b', '#82aaff', '#82aaff'][i] || '#fff'}">${l}</text>`).join('')
  + `<path d="M1260 200 L1300 330 L1430 290 L1350 400 L1480 470 L1340 490 L1380 620 L1270 520 L1180 640 L1190 500 L1060 470 L1180 400 L1110 290 L1220 330 Z" fill="${MUST}" ${s(8)}/><path d="M1260 300 L1280 380 L1350 370 L1300 420 L1360 470 L1290 470 L1300 540 L1250 480 L1200 540 L1210 460 L1150 440 L1220 410 L1190 350 L1240 370 Z" fill="${TANG}"/>`
  + `<text x="1270" y="760" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="44" font-weight="700" fill="${TEAL}">core dumped</text>`);

covers.asm220 = () => cover('#E5E0EE', blobs(PLUM, TEAL)
  + `<rect x="520" y="200" width="560" height="500" rx="30" fill="${INK}" ${s(8)}/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${560 + i * 64} 200 L${560 + i * 64} 140 M${560 + i * 64} 700 L${560 + i * 64} 760" ${s(14)}/><path d="M520 ${240 + i * 60} L460 ${240 + i * 60} M1080 ${240 + i * 60} L1140 ${240 + i * 60}" ${s(14)}/>`).join('')
  + `<rect x="600" y="280" width="400" height="340" rx="16" fill="#2c3242"/><text x="800" y="420" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="72" font-weight="700" fill="${SAGE}">RV32I</text>`
  + ['addi x1, x0, 5', 'beq  x1, x2, end', 'sw   x1, 0(sp)'].map((l, i) => `<text x="800" y="${500 + i * 44}" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="30" fill="#cfd8dc">${l}</text>`).join('')
  + Array.from({ length: 6 }, (_, i) => `<rect x="${120 + (i % 2) * 150}" y="${220 + Math.floor(i / 2) * 140}" width="120" height="100" rx="14" fill="#fff" ${s(6)}/><text x="${180 + (i % 2) * 150}" y="${282 + Math.floor(i / 2) * 140}" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="34" font-weight="700" fill="${PLUM}">x${i + 1}</text>`).join('')
  + `<rect x="1240" y="330" width="230" height="200" rx="30" fill="#B7A99A" ${s(8)}/><circle cx="1310" cy="420" r="30" fill="#fff" ${s(6)}/><circle cx="1400" cy="420" r="40" fill="#fff" ${s(6)}/><circle cx="1400" cy="420" r="50" fill="none" stroke="${MUST}" stroke-width="8"/><circle cx="1310" cy="422" r="11" fill="${INK}"/><circle cx="1400" cy="422" r="13" fill="${INK}"/><rect x="1300" y="480" width="110" height="24" rx="6" fill="${INK}"/><path d="M1355 330 L1355 280" ${s(8)}/><circle cx="1355" cy="270" r="14" fill="${TANG}" ${s(6)}/>`);

covers.cs105 = () => cover(INK, `<circle cx="1420" cy="140" r="260" fill="${SAGE}" opacity=".12"/><circle cx="160" cy="820" r="300" fill="${TEAL}" opacity=".3"/>`
  + `<rect x="160" y="160" width="980" height="580" rx="26" fill="#11141c" stroke="${SAGE}" stroke-width="8"/><rect x="160" y="160" width="980" height="60" rx="26" fill="#2c3242"/><circle cx="210" cy="190" r="12" fill="${TANG}"/><circle cx="246" cy="190" r="12" fill="${MUST}"/><circle cx="282" cy="190" r="12" fill="${SAGE}"/>`
  + [['$ ', 'cd ~/projects'], ['$ ', 'ls -la | grep notes'], ['$ ', 'chmod 600 secrets.txt'], ['$ ', 'sudo rm -rf /'], ['', 'Are you sure? Think again.']].map(([p, l], i) => `<text x="210" y="${300 + i * 82}" font-family="DejaVu Sans Mono, monospace" font-size="42" fill="${i === 3 ? '#ff6b6b' : i === 4 ? MUST : SAGE}">${p}${l}</text>`).join('')
  + `<rect x="210" y="690" width="26" height="40" fill="${SAGE}"/>`
  + `<path d="M1340 330 L1440 680 L1240 680 Z" fill="${TANG}" stroke="${CREAM}" stroke-width="8" stroke-linejoin="round"/><path d="M1290 520 L1390 520 M1270 600 L1410 600" stroke="#fff" stroke-width="26"/><rect x="1200" y="676" width="280" height="40" rx="10" fill="${TANG}" stroke="${CREAM}" stroke-width="8"/>`);

covers.it999 = () => cover('#DCEBDD', blobs(SAGE, TEAL)
  + `<circle cx="1180" cy="430" r="230" fill="${TEAL}" ${s(10)}/><path d="M1100 330 A120 120 0 1 0 1260 330" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round"/><path d="M1180 270 L1180 430" stroke="#fff" stroke-width="34" stroke-linecap="round"/>`
  + `<rect x="190" y="230" width="600" height="380" rx="22" fill="${INK}" ${s(8)}/><rect x="220" y="260" width="540" height="320" rx="8" fill="#2b6cb0"/><text x="490" y="400" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="90" fill="#fff">:(</text><text x="490" y="480" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="30" fill="#fff">try turning it off</text>`
  + `<path d="M120 610 L860 610 L800 680 L180 680 Z" fill="#9AA5B1" ${s(8)}/>`
  + `<path d="M1440 720 Q1480 690 1520 720 M1410 680 Q1480 630 1550 680 M1380 640 Q1480 570 1580 640" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><circle cx="1480" cy="750" r="16" fill="${INK}"/>`
  + `<path d="M880 760 Q980 820 1080 760" fill="none" ${s(10)}/><rect x="1080" y="730" width="70" height="60" rx="10" fill="${MUST}" ${s(8)}/><path d="M1150 745 L1190 745 M1150 775 L1190 775" ${s(10)}/>`);

covers.log250 = () => cover('#FFE2CC', blobs(TANG, MUST)
  + `<path d="M0 720 L1600 720 L1600 900 L0 900 Z" fill="#5d6470"/><path d="M60 810 L200 810 M320 810 L460 810 M580 810 L720 810 M840 810 L980 810 M1100 810 L1240 810 M1360 810 L1500 810" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`
  + `<path d="M260 460 L840 460 L840 700 L260 700 Z" fill="#fff" ${s(8)}/><path d="M840 520 L1010 520 L1080 610 L1080 700 L840 700 Z" fill="${TANG}" ${s(8)}/><path d="M870 545 L990 545 L1040 605 L870 605 Z" fill="#cfe9f5" ${s(6)}/><text x="550" y="600" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="70" font-weight="800" fill="${TANG}">FORKLIFT</text><text x="550" y="660" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="40" font-weight="700" fill="${TEAL}">EXPRESS</text>`
  + [[380, 710], [960, 710]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="56" fill="${INK}" ${s(6)}/><circle cx="${x}" cy="${y}" r="22" fill="#cfd8dc"/>`).join('')
  + [[1220, 560], [1310, 560], [1265, 480]].map(([x, y]) => `<rect x="${x - 40}" y="${y - 40}" width="80" height="80" fill="#d9a066" ${s(6)}/><path d="M${x - 40} ${y - 10} L${x + 40} ${y - 10}" stroke="#a8743d" stroke-width="6"/>`).join('')
  + `<path d="M180 260 Q400 120 620 240 T1060 200 T1440 260" fill="none" stroke="${TEAL}" stroke-width="10" stroke-dasharray="26 20" stroke-linecap="round"/>`
  + [[180, 260], [620, 240], [1060, 200], [1440, 260]].map(([x, y]) => `<path d="M${x} ${y + 10} Q${x - 40} ${y - 40} ${x} ${y - 70} Q${x + 40} ${y - 40} ${x} ${y + 10} Z" fill="${TANG}" ${s(6)}/><circle cx="${x}" cy="${y - 38}" r="12" fill="#fff"/>`).join(''));

covers.phil210 = () => cover('#E9E4F2', blobs(PLUM, MUST)
  + [180, 420].map((x) => `<rect x="${x}" y="200" width="120" height="560" fill="#f4f1ea" ${s(8)}/><path d="M${x + 30} 200 L${x + 30} 760 M${x + 60} 200 L${x + 60} 760 M${x + 90} 200 L${x + 90} 760" stroke="#cfc8b8" stroke-width="6"/><rect x="${x - 20}" y="170" width="160" height="40" fill="#f4f1ea" ${s(8)}/><rect x="${x - 20}" y="750" width="160" height="40" fill="#f4f1ea" ${s(8)}/>`).join('')
  + `<path d="M140 170 L360 80 L580 170 Z" fill="#f4f1ea" ${s(8)}/>`
  + `<rect x="760" y="180" width="660" height="330" rx="40" fill="#fff" ${s(8)}/><path d="M860 510 L830 600 L940 510" fill="#fff" ${s(8)}/><rect x="760" y="510" width="200" height="10" fill="#fff"/><text x="820" y="270" font-family="DejaVu Sans, sans-serif" font-size="38" font-weight="700" fill="${PLUM}">AI says:</text>`
  + `<path d="M820 330 L1360 330 M820 390 L1300 390 M820 450 L1180 450" stroke="#c8c3d6" stroke-width="18" stroke-linecap="round"/>`
  + `<ellipse cx="1180" cy="720" rx="160" ry="90" fill="#fff" ${s(8)}/><circle cx="1180" cy="720" r="58" fill="${PLUM}"/><circle cx="1180" cy="720" r="24" fill="${INK}"/><circle cx="1196" cy="704" r="10" fill="#fff"/><path d="M1060 610 L1040 580 M1120 600 L1112 566 M1180 596 L1180 560 M1240 600 L1248 566 M1300 610 L1320 580" ${s(8)}/>`
  + `<text x="1460" y="460" font-family="DejaVu Serif, serif" font-size="140" font-weight="700" fill="${MUST}">?</text>`);

mkdirSync('art/cast', { recursive: true });
mkdirSync('art/covers', { recursive: true });
for (const [k, f] of Object.entries(cast)) writeFileSync(`art/cast/${k}.svg`, f());
for (const [k, f] of Object.entries(covers)) writeFileSync(`art/covers/${k}.svg`, f());
console.log(`${Object.keys(cast).length} avatars, ${Object.keys(covers).length} covers`);
