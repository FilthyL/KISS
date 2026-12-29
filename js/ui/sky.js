// The little sun and moon at the top of today's page. It crosses the paper with
// the clock: the sun from 6 to 19, the moon from 19 to 6. The hours are fixed,
// because real sunrise times would mean asking where you are.
import { rng } from './ink.js';
import { sheet } from './animals.js';
import { C, INK, WHITE } from './palette.js';

// t runs from 0 (just up) to 1 (about to set).
export function skyAt(date) {
  const h = date.getHours() + date.getMinutes() / 60;
  const day = h >= 6 && h < 19;
  const t = day ? (h - 6) / 13 : ((h + 5) % 24) / 11;
  const look = !day ? (h >= 19 && h < 22 ? 'moon' : 'night') : h < 8 ? 'sunrise' : h < 11 ? 'sun' : h < 15 ? 'noon' : h < 17 ? 'sun' : 'sunset';
  return { look, t };
}
const SAY = { sunrise: 'The sun is coming up', sun: 'The sun is out', noon: 'The sun is high up', sunset: 'The sun is going down', moon: 'The moon is out', night: 'The moon is asleep' };

function draw(look) {
  const s = sheet(rng(7)), eyes = (y, d) => s.pen(`M${32 - d} ${y}h.1M${32 + d} ${y}h.1`, { line: 4.2 });
  const sun = (y, body, ray, r = 14) => {
    const pts = Array.from({ length: 20 }, (_, i) => { const a = (i * Math.PI) / 10, k = i % 2 ? r + 2 : r + 10; return `${(32 + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; });
    s.put(`M${pts.join('L')}Z`, ray, { line: 2 });
    s.put(s.oval(32, y, r, r, 0, 0.01), body, { line: 2 });
  };
  const cheeks = (y) => s.dab(s.oval(23, y, 2.6, 1.8, 0, 0) + s.oval(41, y, 2.6, 1.8, 0, 0), C.red);
  const cloud = (color) => s.put('M8 56C2 54 4 45 11 46C13 39 23 39 25 44C31 38 41 40 42 45C50 42 58 46 56 52C55 56 52 57 48 57H12Z', color, { line: 2 });
  if (look === 'moon' || look === 'night') {
    s.put('M38 7C22 5 8 17 8 33C8 48 20 58 34 58C44 58 52 53 56 45C42 49 28 42 27 28C26 19 31 11 38 7Z', C.yellow, { line: 2 });
    s.pen(look === 'moon' ? 'M16 34h.1M24.5 38h.1' : 'M13.5 33.500Q16 36 18.5 33.500M22 38Q24.5 40.5 27 38', { line: look === 'moon' ? 4 : 2 });
    s.pen('M17 43Q19.5 46 23 45', { line: 2 });
    if (look === 'moon') { s.put('M47 14L49.5 20L56 21L51 25L52.5 31.500L47 28L41.5 31.500L43 25L38 21L44.5 20Z', WHITE, { line: 2 }); }
    else { s.pen('M41 26H48L41 34H48M50 11H59L50 21H59', { line: 2.4, edge: true }); }
  } else if (look === 'sunrise' || look === 'sunset') {
    const down = look === 'sunset';
    sun(33, down ? C.orange : C.yellow, down ? C.red : C.orange);
    if (down) s.pen('M24 28Q26.5 30.5 29 28M35 28Q37.5 30.5 40 28', { line: 2 }); else eyes(28, 5);
    s.pen('M29 33Q32 36 35 33', { line: 2 });
    cloud(down ? C.pink : WHITE);
  } else {
    sun(32, C.yellow, C.orange, 15);
    if (look === 'noon') { s.put('M20 26H44V29C44 35 34 35 33 29H31C30 35 20 35 20 29Z', INK, { line: 1.6, edge: false }); s.pen('M24 29l2 -1.500M37 29l2 -1.5', { line: 1.6, color: WHITE }); } else { eyes(30, 5.5); cheeks(35); }
    s.pen('M27 37Q32 42 37 37', { line: 2 });
  }
  return s.svg('sun', '-3 -3 71 71', 6);
}

const drawings = {};
export function sky(date) {
  const { look, t } = skyAt(date);
  const lift = Math.sin(Math.PI * t); // highest in the middle
  return { label: SAY[look], style: `--t:${t.toFixed(3)};--lift:${lift.toFixed(3)}`, svg: (drawings[look] ||= draw(look)), look };
}
