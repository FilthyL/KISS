// The animal generator. A seed picks a kind, a coat, a hat, something for the
// neck and something to hold, then draws the lot in pen and marker as a die-cut
// sticker. Same seed, same animal, forever.
//
// Everything is drawn front-on on a 200×220 sheet, centred on x = 100. Shapes
// go through `put`, which also collects outlines for the white sticker edge.
// To add an animal, add an entry to KINDS.
import { rng, hash, through, n1 } from './ink.js';
import { NAMES } from './words.js';

const INK = '#23305a';
const WHITE = '#fffefb';
const C = { cream: '#fbe8c6', orange: '#f6b26b', brown: '#c8976a', cocoa: '#a5795a', grey: '#c6ccd6', slate: '#8f9bb0', dark: '#4d5673', pink: '#f9c3cb', rose: '#f29aa8',
  green: '#a9d59a', leaf: '#7fbf7a', yellow: '#fbdc74', blue: '#a8d3f0', sky: '#6fb1e4', red: '#ee7c6d', lilac: '#cdb9ea', sand: '#e6cda4' };

// ---------- drawing ----------
function sheet(R) {
  const parts = [], edges = [];
  const path = (d, a) => `<path d="${d}" ${a}/>`;
  const both = (s, mirror) => (mirror ? s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>` : s);
  const api = {
    // A filled, outlined shape. mirror draws its twin on the other side.
    put(d, fill, { mirror = false, edge = true, line = 3 } = {}) {
      parts.push(both(path(d, `fill="${fill}"${line ? ` stroke="${INK}" stroke-width="${line}"` : ''}`), mirror));
      if (edge) edges.push(both(path(d, ''), mirror));
    },
    // Colour with no outline, inside another shape.
    dab(d, fill, mirror = false) { api.put(d, fill, { mirror, edge: false, line: 0 }); },
    // Just pen.
    pen(d, { mirror = false, line = 3, color = INK, edge = false } = {}) {
      parts.push(both(path(d, `fill="none" stroke="${color}" stroke-width="${line}"`), mirror));
      if (edge) edges.push(both(path(d, ''), mirror));
    },
    // A hand-drawn oval; sq > 0 makes it boxier.
    oval(cx, cy, rx, ry, sq = 0, wobble = 0.018) {
      const n = 12, off = R() * 0.4, pts = [];
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * Math.PI * 2, k = 1 + (R() - 0.5) * 2 * wobble + sq * Math.sin(2 * a) ** 2;
        pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
      }
      return through(pts, true);
    },
    svg(cls) {
      const e = edges.join('');
      return `<svg class="${cls}" viewBox="-6 -8 212 234" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">`
        + `<g transform="translate(2.5 4)" fill="#b9c8d8" stroke="#b9c8d8" stroke-width="17" opacity=".55">${e}</g>`
        + `<g fill="#fff" stroke="#fff" stroke-width="16">${e}</g>${parts.join('')}</svg>`;
    },
  };
  return api;
}

// ---------- the animals ----------
// coats: [main, second]. tail, ears, face and over (on top of the head) each draw
// a part. eyes and mouth say where those go; mouth: null means the face has its own.
const roundEars = (r, x, y, inner = true) => (s, [a, b]) => { s.put(s.oval(x, y, r, r), a, { mirror: true }); if (inner) s.dab(s.oval(x + 1, y + 2, r * 0.55, r * 0.55), b, true); };
const pointEars = (h, w = 0) => (s, [a, b]) => {
  s.put(through([[54 - w, 72], [52 - w, 56 - h / 2], [55 - w, 38 - h], [72, 40 - h / 3], [88, 48]]) + 'Z', a, { mirror: true });
  s.dab(through([[60 - w / 2, 60], [58 - w / 2, 48 - h / 2], [61 - w / 2, 45 - h * 0.8], [70, 48 - h / 4], [76, 52]]) + 'Z', b, true);
};
const muzzle = (rx, ry, y = 102) => (s, [, b]) => s.dab(s.oval(100, y, rx, ry), b);
const nose = (s, y = 95, w = 6) => s.put(`M${100 - w} ${y - 3}Q100 ${y - 6} ${100 + w} ${y - 3}Q${100 + w * 0.7} ${y + 4} 100 ${y + 5}Q${100 - w * 0.7} ${y + 4} ${100 - w} ${y - 3}Z`, INK, { edge: false, line: 1 });
const whiskers = (s) => s.pen('M58 96L40 92M58 102L41 104', { mirror: true, line: 2 });
const beak = (color, w, y, h) => (s) => s.put(`M${100 - w} ${y}Q100 ${y - h} ${100 + w} ${y}Q${100 + w * 0.4} ${y + h} 100 ${y + h * 1.15}Q${100 - w * 0.4} ${y + h} ${100 - w} ${y}Z`, color, { edge: false, line: 2.6 });

const KINDS = {
  cat: {
    coats: [[C.orange, C.cream], [C.grey, WHITE], [C.cream, C.pink], [C.dark, C.slate], [WHITE, C.pink]],
    tail: (s, [a]) => s.put('M134 182C160 188 172 168 164 148C161 139 150 143 154 151C160 166 150 174 132 168Z', a),
    ears: pointEars(8),
    face(s, c, R) { muzzle(17, 11)(s, [0, c[1] === C.pink ? '#f6ece2' : c[1]]); if (R() < 0.6) s.pen('M100 42V54M90 43L92 53M110 43L108 53', { line: 3 }); whiskers(s); nose(s, 95, 5); },
  },
  dog: {
    coats: [[C.sand, C.cocoa], [WHITE, C.brown], [C.brown, C.cream], [C.cream, C.orange], [C.grey, C.dark]],
    tail: (s, [a]) => s.put('M134 176C150 172 158 158 156 146C164 146 172 170 136 188Z', a),
    face(s, [a, b], R) { if (R() < 0.6) s.dab(s.oval(121, 78, 17, 19), b); s.dab(s.oval(100, 102, 21, 14), a === WHITE ? '#f4efe6' : WHITE); nose(s, 94, 8); },
    over: (s, [, b]) => s.put(through([[66, 46], [48, 46], [36, 66], [36, 92], [44, 104], [56, 94], [60, 72]], true), b, { mirror: true }),
  },
  bear: {
    coats: [[C.brown, C.cream], [C.cocoa, C.sand], [WHITE, C.blue], [C.sand, WHITE]],
    ears: roundEars(16, 60, 48), face(s, c) { s.dab(s.oval(100, 102, 20, 14), c[0] === WHITE ? '#eef3f8' : c[1]); nose(s, 95, 8); },
  },
  panda: {
    coats: [[WHITE, C.dark]], limbs: C.dark, belly: WHITE,
    ears: (s, [, b]) => roundEars(16, 59, 47, false)(s, [b]),
    face(s, [, b]) { s.dab('M66 84C64 72 76 66 86 72C92 78 88 92 78 96C70 98 66 92 66 84Z', b, true); nose(s, 98, 6); }, eye: WHITE,
  },
  bunny: {
    coats: [[WHITE, C.pink], [C.sand, C.pink], [C.grey, C.pink], [C.lilac, WHITE]],
    ears(s, [a, b], R) {
      const flop = R() < 0.4;
      s.put(flop ? through([[70, 50], [58, 22], [40, 14], [26, 30], [30, 54], [42, 58], [50, 42], [58, 56]], true) : through([[66, 52], [58, 24], [62, -2], [76, -4], [86, 20], [88, 48]], true), a, { mirror: true });
      if (!flop) s.dab(through([[72, 44], [67, 24], [69, 7], [75, 7], [80, 24], [80, 42]], true), b, true);
    },
    face(s) { s.dab(s.oval(100, 101, 15, 10), WHITE); nose(s, 95, 5); s.put('M96 107H104V113Q100 115 96 113Z', WHITE, { edge: false, line: 2 }); },
  },
  fox: {
    coats: [[C.orange, WHITE], [C.red, C.cream], [WHITE, C.blue], [C.slate, WHITE]],
    tail(s, [a, b]) { s.put('M130 186C162 196 186 172 176 134C170 148 146 146 142 162C140 172 136 172 130 172Z', a); s.put('M176 134C170 148 160 146 151 151C158 158 170 162 178 156C180 149 179 142 176 134Z', b === C.cream ? b : WHITE); },
    ears: pointEars(16, 2),
    face(s, [a, b]) { s.dab('M53 90C66 88 84 92 100 102C116 92 134 88 147 90C144 114 122 126 100 126C78 126 56 114 53 90Z', a === WHITE ? '#eaf3fb' : b); nose(s, 98, 6); },
  },
  frog: {
    coats: [[C.green, C.cream], [C.leaf, C.yellow], [C.blue, WHITE], [C.yellow, C.cream]], eyes: [70, 48], grin: true, mouth: 88,
    ears: (s, [a]) => s.put(s.oval(70, 48, 19, 19), a, { mirror: true }),
    face(s) { s.dab(s.oval(70, 48, 12, 12), WHITE, true); s.pen('M94 78h.1M106 78h.1', { line: 3.4 }); },
  },
  penguin: {
    coats: [[C.dark, WHITE], [C.sky, WHITE], [C.slate, WHITE]], limbs: C.orange, wings: true,
    face(s, [, b]) { s.dab('M100 66C86 50 58 60 60 90C62 112 80 124 100 124C120 124 138 112 140 90C142 60 114 50 100 66Z', b); beak(C.orange, 10, 95, 7)(s); }, mouth: null,
  },
  duck: {
    coats: [[C.yellow, C.cream], [WHITE, C.yellow], [C.cream, WHITE]], limbs: C.orange, wings: true, mouth: null,
    ears: (s) => s.pen('M98 44C94 32 88 30 84 32M101 44C101 30 106 26 111 28', { edge: true }),
    face(s) { s.put('M80 97C86 88 114 88 120 97C124 103 116 110 100 110C84 110 76 103 80 97Z', C.orange, { edge: false }); s.pen('M84 101Q100 105 116 101', { line: 2.4 }); s.pen('M96 94h.1M104 94h.1', { line: 2.6 }); },
  },
  pig: {
    coats: [[C.pink, C.rose], [C.cream, C.pink], [C.pink, C.dark]],
    tail: (s) => s.pen('M136 176C152 182 164 166 154 160C144 157 144 174 170 164', { edge: true, line: 3.4 }),
    ears: (s, [a, b]) => { s.put(through([[60, 66], [48, 44], [56, 34], [76, 38], [88, 50]]) + 'Z', a, { mirror: true }); s.dab(through([[62, 56], [54, 43], [60, 40], [72, 45]], true), b, true); },
    face(s, [, b]) { s.put(s.oval(100, 97, 16, 11), b === C.dark ? C.rose : b, { edge: false }); s.pen('M94.5 95v3.5M105.5 95v3.5', { line: 3.6 }); }, mouth: 114,
  },
  mouse: {
    coats: [[C.grey, C.pink], [WHITE, C.pink], [C.sand, C.rose]],
    tail: (s) => s.pen('M134 182C156 192 166 174 158 162C154 154 166 146 174 154', { edge: true, line: 3.4 }),
    ears: roundEars(27, 50, 44), face(s, c) { whiskers(s); s.put(s.oval(100, 96, 5, 4), C.rose, { edge: false, line: 2.4 }); },
  },
  koala: {
    coats: [[C.grey, WHITE], [C.slate, C.cream]],
    ears(s, [a, b]) { s.put(through([[62, 44], [44, 34], [28, 40], [20, 56], [24, 72], [32, 86], [50, 88], [60, 76]], true), a, { mirror: true }); s.dab(through([[54, 52], [40, 48], [32, 60], [38, 76], [52, 76]], true), b, true); },
    face(s) { s.put(s.oval(100, 92, 10, 15), C.dark, { edge: false, line: 2.6 }); }, mouth: 112,
  },
  owl: {
    coats: [[C.brown, C.cream], [C.slate, WHITE], [C.lilac, C.cream], [C.cocoa, C.sand]], limbs: C.orange, wings: true, mouth: null, eyes: [79, 84],
    ears: (s, [a]) => s.put('M52 66C44 50 42 38 46 30C56 38 70 42 84 44Z', a, { mirror: true }),
    face(s, [, b]) { s.put(s.oval(79, 84, 21, 21), b, { mirror: true, edge: false, line: 2.6 }); beak(C.orange, 7, 97, 6)(s); },
    chest: (s) => s.pen('M84 152q5 5 10 0M106 152q5 5 10 0M95 164q5 5 10 0M84 176q5 5 10 0M106 176q5 5 10 0', { line: 2.2 }),
  },
  hedgehog: {
    coats: [[C.cream, C.cocoa], [C.sand, C.dark], [WHITE, C.brown]],
    ears(s, [a, b], R) {
      const pts = [], n = 21;
      for (let i = 0; i <= n * 2; i++) { const t = 0.32 - (i / (n * 2)) * (Math.PI + 0.64), r = i % 2 ? 75 + R() * 5 : 59; pts.push(`${n1(100 + Math.cos(t) * r)} ${n1(92 + Math.sin(t) * r * 0.92)}`); }
      s.put(`M${pts.join('L')}Z`, b); s.put(s.oval(57, 66, 11, 11), a, { mirror: true });
    },
    face: (s) => nose(s, 97, 7),
  },
  axolotl: {
    coats: [[C.pink, C.rose], [C.lilac, C.rose], [C.cream, C.orange], [C.blue, C.lilac]], grin: true, mouth: 96, wide: 1.06,
    tail: (s, [a, b]) => s.put('M130 184C156 192 178 176 180 152C164 146 146 154 134 168Z', b),
    ears(s, [, b]) { for (const [x, y] of [[36, 44], [20, 74], [30, 106]]) { const mx = (x + 62) / 2, my = (y + 80) / 2, nx = (y - 80) * 0.16, ny = (62 - x) * 0.16; s.put(`M62 ${76 + (y - 74) * 0.3}Q${n1(mx + nx * 2)} ${n1(my + ny * 2)} ${x} ${y}Q${n1(mx - nx * 2)} ${n1(my - ny * 2)} 62 ${84 + (y - 74) * 0.3}Z`, b, { mirror: true }); } },
  },
  capybara: {
    coats: [[C.brown, C.cocoa], [C.sand, C.brown]], wide: 1.04, sleepy: true, fruit: true,
    ears: roundEars(9, 60, 46, false),
    face(s, [, b]) { s.dab(s.oval(100, 103, 27, 18, 0.06), b); s.pen('M93 95l3 3M107 95l-3 3', { line: 3.2 }); }, mouth: 108,
  },
  cow: {
    coats: [[WHITE, C.dark], [WHITE, C.brown], [C.cocoa, C.cream]],
    tail: (s, [a, b]) => { s.pen('M134 176C152 176 160 164 160 150', { edge: true, line: 3.4 }); s.put(s.oval(160, 146, 6, 9), b); },
    ears(s, [a]) { s.put('M74 46C66 38 64 28 68 20C76 26 84 34 88 44Z', C.cream, { mirror: true }); s.put(through([[58, 60], [40, 48], [24, 54], [34, 70], [54, 74]], true), a, { mirror: true }); },
    face(s, [, b], R) { s.dab(R() < 0.5 ? 'M106 42C126 42 146 58 147 78C140 92 116 90 110 76C104 64 108 54 106 42Z' : 'M94 42C74 42 54 58 53 78C60 92 84 90 90 76C96 64 92 54 94 42Z', b); s.put(s.oval(100, 105, 25, 15, 0.05), C.pink, { edge: false }); s.pen('M90 101v2.5M110 101v2.5', { line: 3.8 }); }, mouth: 108,
  },
  elephant: {
    coats: [[C.blue, C.pink], [C.grey, C.pink], [C.lilac, C.pink]], mouth: null,
    ears(s, [a, b]) { s.put(through([[62, 54], [40, 34], [14, 42], [8, 70], [18, 98], [40, 108], [60, 96]], true), a, { mirror: true }); s.dab(through([[56, 62], [38, 48], [22, 54], [20, 74], [30, 92], [46, 94]], true), b, true); },
    face(s, [a]) { s.put('M89 88C88 104 88 118 96 128C106 138 122 132 121 120C119 114 112 115 111 120C108 121 109 106 111 88', a, { edge: false }); s.pen('M91 101Q99 104 108 101M91 110Q99 113 107 110', { line: 2.2 }); },
  },
};
export const KIND_NAMES = Object.keys(KINDS);

// ---------- dressing up ----------
// Hats sit on the head at about y = 44.
const HATS = {
  party(s) { s.put('M82 46L102 4L120 45Q101 52 82 46Z', C.sky); s.pen('M90 32L114 38M96 19L108 24', { line: 3, color: WHITE }); s.put(s.oval(102, 4, 6, 6), C.yellow); },
  beanie(s) { s.put('M68 44C68 14 132 14 132 44Z', C.red); s.put('M64 40Q100 32 136 40L135 52Q100 44 65 52Z', WHITE); s.put(s.oval(100, 17, 9, 8), WHITE); s.pen('M78 38v11M89 36v11M100 35.5v11M111 36v11M122 38v11', { line: 2 }); },
  leaf(s) { s.put('M100 44C92 26 104 12 126 12C126 32 116 42 100 44Z', C.leaf); s.pen('M100 45C104 34 112 24 120 18', { line: 2.4 }); },
  flower(s) { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; s.put(s.oval(128 + Math.cos(a) * 9, 44 + Math.sin(a) * 9, 7.5, 7.5), C.pink, { line: 2.6 }); } s.put(s.oval(128, 44, 5.5, 5.5), C.yellow, { line: 2.4 }); },
  crown(s) { s.put('M74 48L70 20L86 33L100 14L114 33L130 20L126 48Q100 42 74 48Z', C.yellow); s.dab(s.oval(100, 37, 4, 4), C.red); },
  mushroom(s) { s.put('M58 46C58 10 142 10 142 46Q100 36 58 46Z', C.red); for (const [x, y, r] of [[78, 32, 6], [102, 23, 7], [124, 34, 5]]) s.dab(s.oval(x, y, r, r * 0.9), WHITE); },
  nightcap(s) { s.put('M68 44C76 12 120 2 150 34C152 40 146 42 142 38C134 32 132 40 131 45Z', C.lilac); s.put('M64 40Q100 31 135 40L134 51Q100 43 66 51Z', WHITE); s.put(s.oval(149, 40, 7, 7), WHITE); },
  beret(s) { s.put('M62 42C56 24 90 14 116 18C144 22 148 40 134 44Q98 34 62 42Z', C.sky); s.pen('M102 17Q102 10 107 8', { edge: true, line: 4 }); },
  tophat(s) { s.put('M80 40L78 8Q101 2 122 8L120 40Z', C.dark); s.put('M79 30Q100 25 121 30L120 40Q100 35 80 40Z', C.red, { line: 2.4 }); s.put('M66 43Q100 32 134 43Q133 50 126 49Q100 41 74 49Q67 50 66 43Z', C.dark); },
};
const orange = (s) => { s.put(s.oval(100, 30, 15, 13), C.orange); s.put('M100 18C104 8 114 6 120 9C117 17 109 20 100 18Z', C.leaf, { line: 2.4 }); };
const NECKS = {
  scarf(s, c) { s.put('M66 124Q100 142 134 124L136 136Q100 154 64 136Z', c); s.put('M116 138L128 134L134 162L120 165Z', c); s.pen('M121 156L133 153', { line: 2.2 }); },
  bowtie(s, c) { s.put('M100 134L82 125Q78 134 82 144L100 136L118 144Q122 134 118 125Z', c); s.put(s.oval(100, 135, 5, 5), c, { line: 2.4 }); },
  bandana(s, c) { s.put('M66 125Q100 140 134 125L132 133Q118 138 100 158Q82 138 68 133Z', c); s.dab(s.oval(88, 139, 2.4, 2.4), WHITE); s.dab(s.oval(100, 145, 2.4, 2.4), WHITE); s.dab(s.oval(112, 139, 2.4, 2.4), WHITE); },
};
// Held in the paw on the left of the picture, around (56, 152).
const HOLDS = {
  mug(s) { s.pen('M40 146C26 144 26 164 41 162', { edge: true, line: 4 }); s.put('M38 138Q54 142 70 138L67 168Q54 172 41 168Z', C.sky); s.pen('M48 130C45 124 52 122 49 116M59 130C56 124 63 122 60 116', { line: 2.2 }); },
  book(s) { s.put('M26 142L54 136L70 142L70 172L52 167L28 173Z', C.red); s.put('M30 140L52 133L68 139L68 167L52 162L31 168Z', WHITE); s.pen('M52 133V162M36 146L46 143M36 153L46 150M57 144L64 147M57 151L64 154', { line: 2.2 }); },
  pawn(s) { s.put('M24 176L27 166C38 158 37 146 34 134H56C53 146 52 158 63 166L66 176Q45 181 24 176Z', C.cream); s.put('M31 134Q45 129 59 134Q58 140 45 140Q32 140 31 134Z', C.cream, { line: 2.6 }); s.put(s.oval(45, 121, 12, 12), C.cream); },
  flower(s) { s.pen('M52 178C52 164 54 152 50 138', { edge: true, line: 3.4, color: '#4f9455' }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; s.put(s.oval(49 + Math.cos(a) * 9.5, 130 + Math.sin(a) * 9.5, 6.5, 6.5), WHITE, { line: 2.4 }); } s.put(s.oval(49, 130, 6, 6), C.yellow, { line: 2.4 }); },
  pencil(s) { s.put('M46 176L34 130L46 127L58 173Z', C.yellow); s.put('M34 130L35 115L46 127Z', C.cream); s.dab('M34.500 121L35 115L40 120Z', INK); s.put('M46 176L58 173L60 181L48 184Z', C.rose); },
  brush(s) { s.put('M48 180L42 124L50 123L57 179Z', C.sky); s.put('M42 124L34 125L32 108L41 107L42 112L48 112L50 123Z', WHITE); s.pen('M33 113L40 112M33 119L41 118', { line: 2 }); },
  heart(s) { s.put('M52 170C30 156 28 138 42 136C48 135 51 140 52 144C54 139 59 135 65 137C78 142 72 158 52 170Z', C.red); },
  fish(s) { s.put('M34 146L22 136Q19 150 24 162Z', C.blue); s.put('M32 149C42 132 62 134 72 149C62 164 42 166 32 149Z', C.blue); s.pen('M61 146h.1', { line: 4 }); s.pen('M52 141Q48 149 52 157', { line: 2.2 }); },
  balloon(s) { s.pen('M54 170C46 140 36 120 31 92', { edge: true, line: 2.4 }); s.put('M28 88C12 84 6 66 12 52C20 36 42 40 45 58C47 74 40 86 32 88L34 94H26Z', C.red); s.pen('M19 58Q21 51 27 50', { line: 3, color: WHITE }); },
};
const NECK_COLORS = [C.sky, C.red, C.yellow, C.leaf, C.lilac];

// ---------- putting one together ----------
export function animal(seed) {
  const R = rng(hash(`animal${seed}`));
  const pick = (list) => list[Math.floor(R() * list.length)];
  const kind = pick(KIND_NAMES), coat = pick(KINDS[kind].coats);
  const hat = R() < 0.62 ? (KINDS[kind].fruit && R() < 0.6 ? 'orange' : pick(Object.keys(HATS))) : null;
  const neck = R() < 0.5 ? pick(Object.keys(NECKS)) : null;
  let hold = R() < 0.72 ? pick(Object.keys(HOLDS)) : null;
  if (hold === 'balloon' && ['elephant', 'koala', 'axolotl', 'mouse'].includes(kind)) hold = 'heart'; // big ears, no room
  return { seed, kind, coat, hat, neck, hold, neckColor: pick(NECK_COLORS), mood: pick(['open', 'open', 'happy', 'wink']), tongue: R() < 0.18, tilt: n1((R() - 0.5) * 12), name: pick(NAMES) };
}
export const title = (a) => `${a.name} the ${a.kind}`;

export function drawAnimal(a, { happy = false, cls = 'animal' } = {}) {
  const R = rng(hash(`draw${a.seed}`)), k = KINDS[a.kind], s = sheet(R), c = a.coat, [main, second] = c;
  const limbs = k.limbs || main, wide = k.wide || 1;
  k.tail?.(s, c);
  // body
  if (k.limbs === C.orange) s.put('M72 204C66 192 92 188 94 198C95 206 78 208 72 204Z', limbs, { mirror: true });
  s.put(s.oval(100, 162, 40, 37, 0.05), k.belly || main);
  s.dab(s.oval(100, 168, 25, 26), k.belly || (main === WHITE ? '#f3f6fa' : second === C.dark ? main : second === C.rose ? C.cream : second));
  k.chest?.(s, c);
  if (k.limbs !== C.orange) s.put(s.oval(76, 193, 17, 11), limbs, { mirror: true });
  // arms, one of which may be holding something
  const arm = k.wings ? 'M66 138C48 142 40 160 46 176C58 174 68 164 70 152Z' : 'M68 138C52 142 46 154 52 164C60 170 70 162 73 152Z';
  const right = arm.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${200 - x} ${y}`), armColor = k.wings ? main : limbs;
  s.put(right, armColor);
  if (a.hold) HOLDS[a.hold](s);
  s.put(a.hold ? 'M72 140C62 143 54 149 53 158C56 166 68 164 75 154Z' : arm, armColor);
  // head
  k.ears?.(s, c, R);
  s.put(s.oval(100, 84, 51 * wide, 43, 0.045, 0.012), main);
  k.face?.(s, c, R);
  // eyes
  const [ex, ey] = k.eyes || [78, 84], ink = k.eye || INK, mood = happy ? 'happy' : k.sleepy ? 'sleepy' : a.mood;
  const smile = `M${ex - 6} ${ey + 2}Q${ex} ${ey - 7} ${ex + 6} ${ey + 2}`;
  if (mood === 'happy') s.pen(smile, { mirror: true, line: 3.6, color: ink });
  else if (mood === 'sleepy') s.pen(`M${ex - 6} ${ey - 1}Q${ex} ${ey + 4} ${ex + 6} ${ey - 1}`, { mirror: true, line: 3.6, color: ink });
  else {
    const dot = s.oval(ex, ey, 5, 6), glint = s.oval(ex + 1.6, ey - 2.2, 1.8, 1.8);
    const shine = k.eye ? INK : WHITE;
    if (mood === 'wink') { s.dab(dot, ink); s.dab(glint, shine); s.pen(`M${194 - ex} ${ey + 1}Q${200 - ex} ${ey - 6} ${206 - ex} ${ey + 1}`, { line: 3.6, color: ink }); }
    else { s.dab(dot, ink, true); s.dab(glint, shine, true); }
  }
  s.dab(s.oval(k.eyes && ey < 60 ? 64 : 63, 99, 7, 4.5), 'rgba(240,120,130,.5)', true);
  // mouth
  if (k.mouth !== null) {
    const y = k.mouth || 102;
    if (k.grin) s.pen(`M76 ${y}Q100 ${y + 20} 124 ${y}`, { line: 3 });
    else if (happy) s.put(`M90 ${y + 1}Q100 ${y + 4} 110 ${y + 1}Q109 ${y + 14} 100 ${y + 14}Q91 ${y + 14} 90 ${y + 1}Z`, C.red, { edge: false, line: 2.6 });
    else { if (a.tongue) s.put(`M95 ${y + 5}V${y + 11}Q100 ${y + 17} 105 ${y + 11}V${y + 5}Z`, C.rose, { edge: false, line: 2.2 }); s.pen(`M89 ${y + 1}Q94 ${y + 8} 100 ${y + 2}Q106 ${y + 8} 111 ${y + 1}`, { line: 2.8 }); }
  }
  k.over?.(s, c);
  if (a.neck) NECKS[a.neck](s, a.neckColor);
  if (a.hat) (a.hat === 'orange' ? orange : HATS[a.hat])(s);
  return s.svg(cls);
}

// A fresh seed whose animal isn't one of the kinds seen lately.
export function freshSeed(recent, random = Math.random) {
  const seen = new Set(recent.map((x) => animal(x).kind));
  for (;;) { const seed = Math.floor(random() * 2 ** 31); if (!seen.has(animal(seed).kind)) return seed; }
}
