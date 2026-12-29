// The animal generator. A seed picks a kind and a coat, then either a costume or
// a hat and something for the neck, and something to hold, then draws the lot in pen and marker as a die-cut
// sticker. Same seed, same animal, forever.
//
// Everything is drawn front-on on a 200×220 sheet, centred on x = 100. Shapes
// go through `put`, which also collects outlines for the white sticker edge.
// To add an animal, add an entry to KINDS.
//
// Rules that keep them from looking wrong:
//   - one light, from the top left: both eyes get their glint on that side,
//     never mirrored (mirrored glints look cross-eyed)
//   - a held thing goes in front of the arm and behind the paw, and the paw is
//     always on it: see props.js
//   - hats wrap the head: the edge curves with it and sits below the top of it
//   - where two colours meet there's a line, and nothing is worn twice (no
//     second tail, no fringe poking out from under a hat)
//   - whatever is worn or held stands out from the fur
//   - nothing covers an eye, and mouths stay above the chin (y = 124)
import { rng, hash, through, n1 } from './ink.js';
import { apart, C, INK, WHITE } from './palette.js';
import { COSTUMES } from './costumes.js';
import { PROPS, PROP_COLOR, propsFor } from './props.js';
import { NAMES } from './words.js';

// ---------- drawing ----------
export function sheet(R) {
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
    pen(d, { mirror = false, line = 3, color = INK, edge = false, cap = 'round' } = {}) {
      parts.push(both(path(d, `fill="none" stroke="${color}" stroke-width="${line}"${cap === 'round' ? '' : ` stroke-linecap="${cap}"`}`), mirror));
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
    svg(cls, box = '-6 -8 212 234', rim = 16) {
      const e = edges.join('');
      return `<svg class="${cls}" viewBox="${box}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">`
        + `<g transform="translate(${n1(rim * 0.16)} ${n1(rim * 0.25)})" fill="#b9c8d8" stroke="#b9c8d8" stroke-width="${rim + 1}" opacity=".55">${e}</g>`
        + `<g fill="#fff" stroke="#fff" stroke-width="${rim}">${e}</g>${parts.join('')}</svg>`;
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
const whiskers = (s) => s.pen('M52 95L35 91M52 101L36 103', { mirror: true, line: 2 });
const beak = (color, w, y, h) => (s) => s.put(`M${100 - w} ${y}Q100 ${y - h} ${100 + w} ${y}Q${100 + w * 0.4} ${y + h} 100 ${y + h * 1.15}Q${100 - w * 0.4} ${y + h} ${100 - w} ${y}Z`, color, { edge: false, line: 2.6 });

const KINDS = {
  cat: {
    coats: [[C.orange, C.cream], [C.grey, WHITE], [C.cream, C.pink], [C.dark, C.slate], [WHITE, C.pink]],
    tail: (s, [a]) => s.put('M134 182C160 188 172 168 164 148C161 139 150 143 154 151C160 166 150 174 132 168Z', a),
    ears: pointEars(8),
    face(s, c, R, covered) { muzzle(17, 11)(s, [0, c[1] === C.pink ? '#f6ece2' : c[1]]); if (R() < 0.6 && !covered) s.pen('M100 42V54M90 43L92 53M110 43L108 53', { line: 3 }); whiskers(s); nose(s, 95, 5); },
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
      s.put(flop ? through([[74, 44], [54, 36], [36, 48], [28, 76], [35, 102], [50, 98], [58, 70]], true) : through([[66, 52], [58, 24], [62, -2], [76, -4], [86, 20], [88, 48]], true), a, { mirror: true });
      if (!flop) s.dab(through([[72, 44], [67, 24], [69, 7], [75, 7], [80, 24], [80, 42]], true), b, true);
    },
    face(s) { s.dab(s.oval(100, 101, 15, 10), WHITE); nose(s, 95, 5); },
  },
  fox: {
    coats: [[C.orange, WHITE], [C.red, C.cream], [WHITE, C.blue], [C.slate, WHITE]],
    tail(s, [a, b]) { s.put('M130 186C162 196 186 172 176 134C170 148 146 146 142 162C140 172 136 172 130 172Z', a); s.put('M176 134C170 148 160 146 151 151C158 158 170 162 178 156C180 149 179 142 176 134Z', b === C.cream ? b : WHITE); },
    ears: pointEars(16, 2),
    face(s, [a, b]) { s.dab('M53 90C66 88 84 92 100 102C116 92 134 88 147 90C144 114 122 126 100 126C78 126 56 114 53 90Z', a === WHITE ? '#eaf3fb' : b); nose(s, 98, 6); },
  },
  frog: {
    coats: [[C.green, C.cream], [C.leaf, C.yellow], [C.blue, WHITE], [C.yellow, C.cream]], eyes: [70, 48], grin: true, mouth: 88, hats: ['leaf', 'orange'],
    ears: (s, [a]) => s.put(s.oval(70, 48, 19, 19), a, { mirror: true }),
    face(s) { s.dab(s.oval(70, 48, 12, 12), WHITE, true); s.pen('M94 78h.1M106 78h.1', { line: 3.4 }); },
  },
  penguin: {
    coats: [[C.dark, WHITE], [C.sky, WHITE], [C.slate, WHITE]], limbs: C.orange, wings: true, blush: [70, 102],
    face(s, [, b]) { s.dab('M100 66C86 50 58 60 60 90C62 112 80 124 100 124C120 124 138 112 140 90C142 60 114 50 100 66Z', b); beak(C.orange, 10, 95, 7)(s); }, mouth: null,
  },
  duck: {
    coats: [[C.yellow, C.cream], [WHITE, C.yellow], [C.cream, WHITE]], limbs: C.orange, wings: true, mouth: null, tuft: true,
    ears: (s) => s.pen('M98 44C94 32 88 30 84 32M101 44C101 30 106 26 111 28', { edge: true }),
    face(s) { s.put('M80 97C86 88 114 88 120 97C124 103 116 110 100 110C84 110 76 103 80 97Z', C.orange, { edge: false }); s.pen('M84 101Q100 105 116 101', { line: 2.4 }); s.pen('M96 94h.1M104 94h.1', { line: 2.6 }); },
  },
  pig: {
    coats: [[C.pink, C.rose], [C.cream, C.pink], [C.pink, C.dark]],
    tail: (s) => s.pen('M136 176C152 182 164 166 154 160C144 157 144 174 170 164', { edge: true, line: 3.4 }),
    ears: (s, [a, b]) => { s.put(through([[60, 66], [48, 44], [56, 34], [76, 38], [88, 50]]) + 'Z', a, { mirror: true }); s.dab(through([[62, 56], [54, 43], [60, 40], [72, 45]], true), b, true); },
    face(s, [, b]) { s.put(s.oval(100, 94, 15, 10), b === C.dark ? C.rose : b, { edge: false }); s.pen('M94.5 92.5v3M105.5 92.5v3', { line: 3.6 }); }, mouth: 106,
  },
  mouse: {
    coats: [[C.grey, C.pink], [WHITE, C.pink], [C.sand, C.rose]],
    tail: (s) => s.pen('M134 182C156 192 166 174 158 162C154 154 166 146 174 154', { edge: true, line: 3.4 }),
    ears: roundEars(27, 50, 44), face(s, c) { whiskers(s); s.put(s.oval(100, 96, 5, 4), C.rose, { edge: false, line: 2.4 }); },
  },
  koala: {
    coats: [[C.grey, WHITE], [C.slate, C.cream]],
    ears(s, [a, b]) { s.put(through([[62, 44], [44, 34], [28, 40], [20, 56], [24, 72], [32, 86], [50, 88], [60, 76]], true), a, { mirror: true }); s.dab(through([[54, 52], [40, 48], [32, 60], [38, 76], [52, 76]], true), b, true); },
    face(s) { s.put(s.oval(100, 88, 9, 13), C.dark, { edge: false, line: 2.6 }); }, mouth: 103,
  },
  owl: {
    coats: [[C.brown, C.cream], [C.slate, WHITE], [C.lilac, C.cream], [C.cocoa, C.sand]], limbs: C.orange, wings: true, mouth: null, eyes: [79, 84], blush: [69, 111],
    ears: (s, [a]) => s.put('M52 66C44 50 42 38 46 30C56 38 70 42 84 44Z', a, { mirror: true }),
    face(s, [, b]) { s.put(s.oval(79, 84, 21, 21), b, { mirror: true, edge: false, line: 2.6 }); beak(C.orange, 7, 97, 6)(s); },
    chest: (s) => s.pen('M84 152q5 5 10 0M106 152q5 5 10 0M95 164q5 5 10 0M84 176q5 5 10 0M106 176q5 5 10 0', { line: 2.2 }),
  },
  hedgehog: {
    coats: [[C.cream, C.cocoa], [C.sand, C.dark], [WHITE, C.brown]], tummy: '#fff6e6', hats: ['leaf', 'flower', 'party', 'crown', 'tophat', 'beanie', 'orange'],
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
    face(s, [, b]) { s.dab(s.oval(100, 103, 27, 18, 0.06), b); s.pen('M93 93l3 3M107 93l-3 3', { line: 3.2 }); }, mouth: 102,
  },
  cow: {
    coats: [[WHITE, C.dark], [WHITE, C.brown], [C.cocoa, C.cream]], hats: ['leaf', 'flower', 'party', 'orange'],
    tail: (s, [a, b]) => { s.pen('M134 176C152 176 160 164 160 150', { edge: true, line: 3.4 }); s.put(s.oval(160, 146, 6, 9), b); },
    ears(s, [a]) { s.put('M74 46C66 38 64 28 68 20C76 26 84 34 88 44Z', C.cream, { mirror: true }); s.put(through([[58, 60], [40, 48], [24, 54], [34, 70], [54, 74]], true), a, { mirror: true }); },
    face(s, [, b], R) { s.dab(R() < 0.5 ? 'M106 42C126 42 146 58 147 78C140 92 116 90 110 76C104 64 108 54 106 42Z' : 'M94 42C74 42 54 58 53 78C60 92 84 90 90 76C96 64 92 54 94 42Z', b); s.put(s.oval(100, 104, 26, 17, 0.04), C.pink, { edge: false }); s.pen('M89 97v2.5M111 97v2.5', { line: 3.8 }); }, mouth: 102,
  },
  elephant: {
    coats: [[C.blue, C.pink], [C.grey, C.pink], [C.lilac, C.pink]], mouth: null,
    ears(s, [a, b]) { s.put(through([[62, 54], [40, 34], [14, 42], [8, 70], [18, 98], [40, 108], [60, 96]], true), a, { mirror: true }); s.dab(through([[56, 62], [38, 48], [22, 54], [20, 74], [30, 92], [46, 94]], true), b, true); },
    face(s, [a]) { s.put('M89 93C88 104 88 118 96 128C106 138 122 132 121 120C119 114 112 115 111 120C108 121 109 106 111 93', a, { edge: false }); s.pen('M91 101Q99 104 108 101M91 110Q99 113 107 110', { line: 2.2 }); },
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
  mushroom(s) { s.put('M58 50C58 10 142 10 142 50Q100 42 58 50Z', C.red); for (const [x, y, r] of [[77, 35, 5.5], [102, 30, 6.5], [125, 36, 5]]) s.dab(s.oval(x, y, r, r * 0.9), WHITE); },
  nightcap(s) { s.put('M68 44C76 12 120 2 150 34C152 40 146 42 142 38C134 32 132 40 131 45Z', C.lilac); s.put('M64 40Q100 31 135 40L134 51Q100 43 66 51Z', WHITE); s.put(s.oval(149, 40, 7, 7), WHITE); },
  beret(s) { s.put('M62 47C54 26 90 14 116 18C146 22 150 44 135 49Q98 41 62 47Z', C.sky); s.pen('M102 17Q102 10 107 8', { edge: true, line: 4 }); },
  tophat(s) { s.put('M80 40L78 8Q101 2 122 8L120 40Z', C.dark); s.put('M79 30Q100 25 121 30L120 40Q100 35 80 40Z', C.red, { line: 2.4 }); s.put('M66 43Q100 32 134 43Q133 50 126 49Q100 41 74 49Q67 50 66 43Z', C.dark); },
};
// Only for heads they fit on.
const ROUND = ['fox', 'bear', 'panda', 'pig', 'penguin', 'duck', 'capybara'];
const PLAIN_EYES = ['cat', 'dog', 'bear', 'bunny', 'fox', 'penguin', 'duck', 'pig', 'mouse', 'hedgehog', 'axolotl'];
Object.assign(HATS, {
  bow(s) { s.put('M124 42C112 28 102 30 103 42C104 53 114 53 124 44C134 53 145 53 146 42C146 30 136 28 124 42Z', C.rose); s.put(s.oval(124, 43, 6, 6), C.red, { line: 2.6 }); },
  headphones: Object.assign((s) => { s.pen('M49 80C44 24 156 24 151 80', { line: 10, edge: true }); s.pen('M49 80C44 24 156 24 151 80', { line: 4.6, color: C.red }); s.put(s.oval(49, 84, 9, 15, 0.05), C.red, { mirror: true }); }, { fits: ROUND }),
  glasses: Object.assign((s) => { s.pen(s.oval(78, 84, 13, 13, 0, 0.01), { mirror: true, line: 3.2 }); s.pen('M91 82Q100 77 109 82M65 82L53 79M135 82L147 79', { line: 3.2 }); }, { fits: PLAIN_EYES }),
});
const HAT_COLOR = { party: C.sky, beanie: C.red, leaf: C.leaf, flower: C.pink, crown: C.yellow, mushroom: C.red, nightcap: C.lilac, beret: C.sky, tophat: C.dark, bow: C.rose, headphones: C.red, glasses: INK, orange: C.orange };
const hatsFor = (kind) => [...(KINDS[kind].hats || Object.keys(HATS).filter((h) => !HATS[h].fits)), ...Object.keys(HATS).filter((h) => HATS[h].fits?.includes(kind))];
const orange = (s) => { s.put(s.oval(100, 30, 15, 13), C.orange); s.put('M100 18C104 8 114 6 120 9C117 17 109 20 100 18Z', C.leaf, { line: 2.4 }); };
const NECKS = {
  scarf(s, c) {
    // the hanging end first, with stripes and a fringe, then the thick wrap and its knot
    s.pen('M116 168v7M122 168v7M128 167v7', { line: 2.6, edge: true });
    s.put('M111 138L128 136L132 167Q122 171 113 169Z', c);
    s.pen('M114 157L130 155M114 162L131 160', { line: 2.6, color: WHITE });
    s.put('M64 121C58 126 59 138 67 141Q100 155 133 141C141 138 142 126 136 121Q100 138 64 121Z', c);
    s.pen('M76 133L73 142M88 137L86 147', { line: 2.6, color: WHITE });
    s.put(s.oval(119, 141, 9.5, 9), c);
  },
  bowtie(s, c) { s.put('M100 134L82 125Q78 134 82 144L100 136L118 144Q122 134 118 125Z', c); s.put(s.oval(100, 135, 5, 5), c, { line: 2.4 }); },
  bandana(s, c) { s.put('M66 125Q100 140 134 125L132 133Q118 138 100 158Q82 138 68 133Z', c); s.dab(s.oval(88, 139, 2.4, 2.4), WHITE); s.dab(s.oval(100, 145, 2.4, 2.4), WHITE); s.dab(s.oval(112, 139, 2.4, 2.4), WHITE); },
};
const NECK_COLORS = [C.sky, C.red, C.yellow, C.leaf, C.lilac];

// ---------- putting one together ----------
export function animal(seed) {
  const R = rng(hash(`animal${seed}`));
  const pick = (list) => list[Math.floor(R() * list.length)];
  const kind = pick(KIND_NAMES), coat = pick(KINDS[kind].coats);
  const fur = coat[0], paw = KINDS[kind].limbs && !KINDS[kind].wings ? KINDS[kind].limbs : fur;
  const maybe = (chance, list) => { const roll = R(); return roll < chance && list.length ? pick(list) : null; };
  const costume = maybe(0.45, Object.keys(COSTUMES).filter((c) => { const { suit, sleeves, hat } = COSTUMES[c]; return !(c === 'bee' && kind === 'bunny') /* feelers and tall ears tangle */ && apart(suit, fur) && apart(sleeves, paw) && (KINDS[kind].hats || apart(hat, fur)); }));
  // The rest is for animals without a costume.
  const hats = [...(KINDS[kind].fruit ? ['orange', 'orange', 'orange'] : []), ...hatsFor(kind)];
  const hat = costume ? null : maybe(0.65, hats.filter((h) => apart(HAT_COLOR[h], fur)));
  let neck = costume ? null : maybe(0.5, Object.keys(NECKS));
  const hold = maybe(0.75, (costume ? COSTUMES[costume].props : propsFor(kind, hat)).filter((p) => apart(PROP_COLOR[p], paw)));
  if (hold && PROPS[hold].paws.length === 2) neck = null; // half hidden, it only looks like a collar
  return { seed, kind, coat, costume, hat, neck, hold, neckColor: pick(NECK_COLORS.filter((c) => coat.every((x) => apart(c, x)))), mood: pick(['open', 'open', 'happy', 'wink']), tongue: R() < 0.18, tilt: n1((R() - 0.5) * 12), name: pick(NAMES[kind]) };
}
// Only read aloud by screen readers, for people who can't see the drawing.
export const title = (a) => `${a.name} the ${a.kind}`;

export function drawAnimal(a, { happy = false, cls = 'animal' } = {}) {
  const R = rng(hash(`draw${a.seed}`)), k = KINDS[a.kind], s = sheet(R), c = a.coat, [main, second] = c;
  const limbs = k.limbs || main, wide = k.wide || 1;
  const suit = COSTUMES[a.costume];
  if (!suit?.tail) k.tail?.(s, c);
  suit?.back?.(s);
  // body
  const feet = suit?.boots || limbs;
  if (k.limbs === C.orange && !suit) s.put('M72 204C66 192 92 188 94 198C95 206 78 208 72 204Z', limbs, { mirror: true });
  s.put(s.oval(100, 162, 40, 37, 0.05), suit?.suit || k.belly || main);
  if (suit) suit.front(s);
  else {
    s.dab(s.oval(100, 168, 25, 26), k.tummy || k.belly || (main === WHITE ? '#f3f6fa' : second === C.dark ? main : second === C.rose ? C.cream : second));
    k.chest?.(s, c);
  }
  if (k.limbs !== C.orange || suit) s.put(s.oval(76, 193, 17, 11), feet, { mirror: true });
  // Arms are thick strokes from (75, 146). On a body of the same colour the outline
  // is cut square at the shoulder, so the arm grows out of it; otherwise there's a seam.
  const hold = a.hold && PROPS[a.hold], paws = hold ? hold.paws : [], armColor = k.wings ? main : limbs, sleeve = suit?.sleeves || armColor, seam = sleeve !== (suit?.suit || k.belly || main);
  const arm = (d, x, y, mirror) => {
    s.pen(d, { line: 23, edge: true, mirror, cap: seam ? 'round' : 'butt' });
    s.pen(`M${x} ${y}h.1`, { line: 23, edge: true, mirror });
    // the colour starts a touch inside the body, so no hairline shows at the join
    s.pen(seam ? d : d.replace(/^M([\d.]+) [\d.]+/, (m0, sx) => `M${sx < 100 ? 76 : 124} 145.5L${m0.slice(1)}`), { line: 17, color: sleeve, mirror, cap: seam ? 'round' : 'butt' });
    s.pen(`M${x} ${y}h.1`, { line: 17, color: sleeve, mirror });
    if (suit) s.put(s.oval(x, y + 3, 10, 9, 0, 0.01), armColor, { mirror }); // a bare paw at the end of the sleeve
  };
  const wings = k.wings && !suit;
  const flip = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${200 - x} ${y}`);
  const wing = 'M70 138C50 142 40 160 45 177C58 175 72 166 76 150Z', rest = 'M75 146C64 150 58 158 58 168';
  if (paws.length === 2) arm(`M75 146C60 150 58 160 ${paws[0][0]} ${paws[0][1]}`, ...paws[0], true);
  else {
    if (wings) s.put(flip(wing), armColor); else arm(flip(rest), 142, 168);
    if (paws.length) arm('M75 146C66 148 58 152 51 157', 51, 157);
    else if (wings) s.put(wing, armColor); else arm(rest, 58, 168);
  }
  suit?.over?.(s);
  if (a.neck) NECKS[a.neck](s, a.neckColor);
  // head
  if (!(k.tuft && (a.hat || suit?.head))) k.ears?.(s, c, R);
  s.put(s.oval(100, 84, 51 * wide, 43, 0.045, 0.012), main);
  k.face?.(s, c, R, a.hat || suit?.head);
  // eyes
  const [ex, ey] = k.eyes || [78, 84], ink = k.eye || INK, mood = happy ? 'happy' : k.sleepy ? 'sleepy' : a.mood;
  const smile = `M${ex - 6} ${ey + 2}Q${ex} ${ey - 7} ${ex + 6} ${ey + 2}`;
  if (mood === 'happy') s.pen(smile, { mirror: true, line: 3.6, color: ink });
  else if (mood === 'sleepy') s.pen(`M${ex - 6} ${ey - 1}Q${ex} ${ey + 4} ${ex + 6} ${ey - 1}`, { mirror: true, line: 3.6, color: ink });
  else {
    const eye = (x) => {
      if (k.eye) s.dab(s.oval(x, ey, 7.5, 8.5, 0, 0), k.eye);
      s.dab(s.oval(x, ey, 5, 6, 0, 0), INK);
      s.dab(s.oval(x - 1.6, ey - 2.2, 1.9, 1.9, 0, 0), WHITE);
    };
    eye(ex);
    if (mood === 'wink') s.pen(`M${194 - ex} ${ey + 2}Q${200 - ex} ${ey - 6} ${206 - ex} ${ey + 2}`, { line: 3.6, color: ink });
    else eye(200 - ex);
  }
  const [bx, by] = k.blush || [63, 100];
  s.dab(s.oval(bx, by, 7, 4.5), 'rgba(240,120,130,.5)', true);
  // mouth
  if (k.mouth !== null) {
    const y = k.mouth || 102;
    if (k.grin) s.pen(`M76 ${y}Q100 ${y + 20} 124 ${y}`, { line: 3 });
    else if (happy) s.put(`M90 ${y + 1}Q100 ${y + 4} 110 ${y + 1}Q109 ${y + 14} 100 ${y + 14}Q91 ${y + 14} 90 ${y + 1}Z`, C.red, { edge: false, line: 2.6 });
    else { if (a.tongue) s.put(`M95 ${y + 5}V${y + 11}Q100 ${y + 17} 105 ${y + 11}V${y + 5}Z`, C.rose, { edge: false, line: 2.2 }); s.pen(`M89 ${y + 1}Q94 ${y + 8} 100 ${y + 2}Q106 ${y + 8} 111 ${y + 1}`, { line: 2.8 }); }
  }
  k.over?.(s, c);
  if (!k.hats) suit?.head?.(s);
  if (a.hat) (a.hat === 'orange' ? orange : HATS[a.hat])(s);
  // What it's holding, then the paws round it.
  if (hold) {
    hold.draw(s);
    for (const [x, y] of paws) {
      s.put(s.oval(x, y, 10.5, 9.5, 0, 0.01), armColor);
      const to = x < 100 ? 1 : -1; // little fingers, on the side that's wrapped round
      if (armColor !== C.dark) s.pen(`M${x + to * 3} ${y - 3}h${to * 4}M${x + to * 3} ${y + 2.5}h${to * 4}`, { line: 2 });
    }
  }
  return s.svg(cls);
}

// A fresh seed whose animal is a kind, and in a costume, not seen lately.
export function freshSeed(recent, random = Math.random) {
  const old = recent.map(animal), kinds = new Set(old.map((a) => a.kind)), worn = new Set(old.map((a) => a.costume).filter(Boolean));
  for (;;) {
    const seed = Math.floor(random() * 2 ** 31), a = animal(seed);
    if (!kinds.has(a.kind) && !worn.has(a.costume)) return seed;
  }
}
