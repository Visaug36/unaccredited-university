// Parody diploma, drawn on a canvas and downloaded as a PNG.
import { SITE } from '../data/lore.js';
export function makeCertificate({ name, course, date, serial, seal }) {
  const W = 1600, H = 1130;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');

  // parchment
  const g = x.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 900);
  g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f1e2bf');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // borders
  x.strokeStyle = '#0F4C5C'; x.lineWidth = 18; x.strokeRect(30, 30, W - 60, H - 60);
  x.strokeStyle = '#E36414'; x.lineWidth = 4; x.strokeRect(62, 62, W - 124, H - 124);
  x.setLineDash([6, 10]); x.strokeStyle = '#b08d57'; x.strokeRect(80, 80, W - 160, H - 160); x.setLineDash([]);

  const center = (txt, y, font, color = '#1b1b1b') => { x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.fillText(txt, W / 2, y); };
  const fit = (txt, maxW, size, family, weight = '') => {
    let s = size;
    do { x.font = `${weight} ${s}px ${family}`; s -= 2; } while (x.measureText(txt).width > maxW && s > 18);
    return x.font;
  };

  if (seal) { x.drawImage(seal, 110, 100, 190, 190); x.drawImage(seal, W - 300, 100, 190, 190); }
  center(SITE.full.toUpperCase(), 200, fit(SITE.full.toUpperCase(), 1000, 72, 'Georgia, serif', 'bold'), '#0F4C5C');
  center(SITE.motto.toUpperCase(), 250, '600 26px Georgia, serif', '#E36414');
  center('Office of the Dean', 290, 'italic 24px Georgia, serif', '#555');
  center('hereby certifies that', 380, 'italic 34px Georgia, serif', '#333');
  center(name, 480, fit(name, 1200, 84, '"Brush Script MT", "Segoe Script", cursive', 'bold'), '#0F4C5C');
  x.strokeStyle = '#b08d57'; x.lineWidth = 2; x.beginPath(); x.moveTo(400, 505); x.lineTo(1200, 505); x.stroke();
  center('has completed', 570, 'italic 32px Georgia, serif', '#333');
  center(`${course.code}: ${course.title}`, 640, fit(`${course.code}: ${course.title}`, 1300, 46, 'Georgia, serif', 'bold'), '#1b1b1b');
  center(`— ${SITE.slogan} —`, 710, 'bold 30px Georgia, serif', '#E36414');
  center(`with all the rights, privileges and skills pertaining thereto · ${date}`, 760, 'italic 22px Georgia, serif', '#555');

  // signatures
  const sig = (cx, who, role) => {
    x.font = 'italic 46px "Brush Script MT", "Segoe Script", cursive'; x.fillStyle = '#123'; x.textAlign = 'center';
    x.fillText(who, cx, 900);
    x.strokeStyle = '#333'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 190, 915); x.lineTo(cx + 190, 915); x.stroke();
    x.font = '22px Georgia, serif'; x.fillStyle = '#333'; x.fillText(role, cx, 948);
  };
  sig(380, 'Ollie Overbudget', 'Dean');
  sig(1220, 'T. Fixwell', 'Teaching Assistant (who taught you)');

  // Registrar stamp
  x.save(); x.translate(W / 2, 905); x.rotate(-0.18);
  x.strokeStyle = 'rgba(201,42,42,.85)'; x.fillStyle = 'rgba(201,42,42,.85)';
  x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 120, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 104, 0, Math.PI * 2); x.stroke();
  x.textAlign = 'center';
  x.font = 'bold 26px Georgia, serif'; x.fillText('APPROVED', 0, -28);
  x.font = 'bold 18px Georgia, serif'; x.fillText('BY ADVISOR-9000', 0, 2);
  x.font = 'italic 18px Georgia, serif'; x.fillText('(read, no reply)', 0, 28);
  x.font = 'bold 30px Arial, sans-serif'; x.fillStyle = 'rgba(28,126,214,.9)'; x.fillText('✓✓', 0, 64);
  x.restore();

  x.font = '16px monospace'; x.fillStyle = '#7a6a4a'; x.textAlign = 'left';
  x.fillText(`Certificate No. ${serial} · Verify by messaging ADVISOR-9000 (it will read it) · Not a real degree; the skills are real`, 110, H - 100);
  return c;
}

const loadSeal = () => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/brand/seal-256.webp'; });

export async function downloadCertificate(opts) {
  const canvas = makeCertificate({ ...opts, seal: await loadSeal() });
  const a = document.createElement('a');
  a.download = `UnaccreditedU-${opts.course.code.replace(/\s+/g, '')}-certificate.png`;
  a.href = canvas.toDataURL('image/png');
  document.body.appendChild(a); a.click(); a.remove();
  return canvas;
}
