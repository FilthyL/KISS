// Things to hold, and who would really be holding them.
//
// `paws` is where a thing is gripped, and each is drawn so that spot is really on
// it. One paw: a stick through (50, 157), out to the side. Two paws: hugged in
// front of the tummy, between the chin and the feet.
import { C, INK, WHITE } from './palette.js';

const ONE = [[50, 157]];
const two = (reach, y) => [[100 - reach, y], [100 + reach, y]];

// Sticks lean out a little. `at` measures along one: up from the paw, and across.
const at = (up, across = 0) => [50 - 0.257 * up + 0.966 * across, 157 - 0.966 * up - 0.257 * across];
const shape = (pts, close = true) => `M${pts.map(([u, w]) => at(u, w).map((v) => v.toFixed(1)).join(' ')).join('L')}${close ? 'Z' : ''}`;
const bar = (from, to, w) => shape([[from, -w], [to, -w], [to, w], [from, w]]);
const round = (s, up, r, color, across = 0) => s.put(s.oval(...at(up, across), r, r, 0, 0.01), color, { line: 2.8 });
const thin = { line: 2.6 };

export const PROPS = {
  // ---------- everyday ----------
  flower: { paws: ONE, draw(s) { s.pen('M55 180C53 170 51 160 46 128', { edge: true, line: 3.6, color: '#4f9455' }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; s.put(s.oval(44 + Math.cos(a) * 9.5, 122 + Math.sin(a) * 9.5, 6.5, 6.5), WHITE, { line: 2.4 }); } s.put(s.oval(44, 122, 6, 6), C.yellow, { line: 2.4 }); } },
  pencil: { paws: ONE, draw(s) { s.put(bar(-22, 28, 6), C.yellow); s.put(shape([[28, -6], [43, 0], [28, 6]]), C.cream); s.dab(shape([[37, -2], [43, 0], [37, 2]]), INK); s.put(bar(-30, -22, 6), C.rose); } },
  brush: { paws: ONE, draw(s) { s.put('M33.6 110L42.4 107.8L60.9 178.5L52.1 180.7Z', C.sky); s.put('M33.6 110L37 123L27.6 125.5L24.2 112.5Z', WHITE); s.pen('M25.5 116.8L35 114.3M26.5 121L36 118.5', { line: 1.8 }); } },
  balloon: { paws: ONE, draw(s) { s.pen('M54 182C56 170 51 162 48 148C44 126 34 112 31 94', { edge: true, line: 2.4 }); s.put('M28 88C12 84 6 66 12 52C20 36 42 40 45 58C47 74 40 86 32 88L34 94H26Z', C.red); s.pen('M19 58Q21 51 27 50', { line: 3, color: WHITE }); } },
  pawn: { paws: ONE, draw(s) { s.put('M30 184L33 176C41 169 43 156 40 140H58C55 156 57 169 65 176L68 184Q49 188 30 184Z', C.cream); s.put('M35 139Q49 135 63 139Q62 145 49 145Q36 145 35 139Z', C.cream, thin); s.put(s.oval(49, 126, 11, 11), C.cream); } },
  book: { paws: two(33, 166), draw(s) { s.put('M69 141Q86 134 100 142Q114 134 131 141V172H69Z', WHITE); s.put('M65 146Q84 139 100 147Q116 139 135 146V181Q116 174 100 182Q84 174 65 181Z', C.red); s.pen('M100 147V182', thin); s.dab(s.oval(117, 158, 6, 5), C.cream); } },
  heart: { paws: two(21, 166), draw(s) { s.put('M100 186C70 168 72 140 88 140C95 140 99 145 100 150C101 145 105 140 112 140C128 140 130 168 100 186Z', C.red); s.pen('M84 152Q84 147 88 146', { line: 3, color: WHITE }); } },
  mug: { paws: two(24, 169), draw(s) { s.pen('M124 150C141 147 141 174 122 174', { line: 4.4 }); s.put('M73 142Q100 147 127 142L123 181Q100 186 77 181Z', C.sky); s.dab('M100 165C92 160 92 153 96 153C98 153 100 155 100 157C100 155 102 153 104 153C108 153 108 160 100 165Z', WHITE); } },
  fish: { paws: two(15, 174), draw(s) { s.put('M62 161C73 143 104 143 119 158L137 146Q132 161 137 176L119 165C104 180 73 179 62 161Z', C.blue); s.pen('M75 158h.1', { line: 4.6 }); s.pen('M87 152Q82 161 87 170', { line: 2.4 }); } },
  // ---------- for costumes ----------
  flag: { paws: ONE, draw(s) { s.pen(shape([[-24, 0], [50, 0]], false), { line: 4, edge: true }); s.put('M35 110C27 104 20 114 8 108L13 130C24 136 31 126 40 131Z', C.sky); s.pen('M19 114L28 125M29 113L18 126', { line: 3.2, color: WHITE }); } },
  spyglass: { paws: ONE, draw(s) { s.put(bar(-16, 12, 5), C.cocoa); s.put(bar(10, 36, 7), C.brown); s.put(bar(33, 40, 8.5), C.yellow, thin); s.put(bar(8, 13, 7.5), C.yellow, thin); } },
  wand: { paws: ONE, draw(s) { s.put(bar(-22, 32, 2.6), C.cocoa, thin); const [x, y] = at(40); s.put(`M${Array.from({ length: 10 }, (_, i) => { const a = -1.83 + (i * Math.PI) / 5, r = i % 2 ? 6.5 : 14; return `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z`, C.yellow); } },
  spoon: { paws: ONE, draw(s) { s.put(bar(-24, 26, 3), C.brown, thin); s.put(s.oval(...at(36), 9.5, 12.5, 0, 0.01), C.brown); s.dab(s.oval(...at(37), 5, 7.5, 0, 0.01), C.cocoa); } },
  sword: { paws: ONE, draw(s) { s.put(shape([[10, -5], [42, -5], [51, 0], [42, 5], [10, 5]]), C.grey); s.put(bar(-12, 10, 3), C.cocoa, thin); s.put(bar(9, 15, 13), C.yellow, thin); round(s, -15, 4.5, C.yellow); } },
  magnifier: { paws: ONE, draw(s) { s.put(bar(-20, 20, 3.6), C.cocoa, thin); s.put(s.oval(...at(33), 14, 14, 0, 0.01), '#dcedf9', { line: 4.6 }); s.pen(`M${at(35, -7).join(' ')}Q${at(42, -6).join(' ')} ${at(42, 0).join(' ')}`, { line: 2.8, color: WHITE }); } },
  carrot: { paws: ONE, draw(s) { s.pen(`M${at(24).join(' ')}L${at(40, -8).join(' ')}M${at(24).join(' ')}L${at(43).join(' ')}M${at(24).join(' ')}L${at(39, 8).join(' ')}`, { line: 7, edge: true, color: '#4f9455' }); s.put(shape([[26, -6], [28, 0], [26, 6], [18, 9], [-24, 1.5], [-26, 0], [-24, -1.5], [18, -9]]), C.orange); s.pen(`M${at(18, -8).join(' ')}L${at(17, -2).join(' ')}M${at(12, 7).join(' ')}L${at(12.5, 2).join(' ')}`, { line: 2.2 }); } },
  umbrella: { paws: ONE, draw(s) { s.pen(shape([[-18, 0], [14, 0]], false), { line: 5, edge: true }); s.pen(`M${at(-16).join(' ')}Q${at(-27, 1).join(' ')} ${at(-25, 9).join(' ')}`, { line: 5, edge: true }); s.pen(shape([[44, 0], [51, 0]], false), { line: 4, edge: true }); s.put(shape([[47, 0], [13, -14], [18, -7], [12, 0], [18, 7], [13, 14]]), C.sky); s.pen(shape([[43, 0], [15, 0]], false), { line: 2.2 }); } },
  lollipop: { paws: ONE, draw(s) { s.put(bar(-24, 24, 2.2), WHITE, { line: 2.4 }); const [x, y] = at(35); s.put(s.oval(x, y, 14, 14, 0, 0.01), C.rose); s.pen(`M${x} ${y}q5 -4 5 2q-1 7 -8 5q-7 -4 -3 -11q6 -7 13 -2`, { line: 2.8, color: WHITE }); } },
  paintbrush: { paws: ONE, draw(s) { s.put(bar(-26, 24, 2.8), C.cocoa, thin); s.put(shape([[33, -5], [40, -5.5], [49, 0], [40, 5.5], [33, 5]]), C.red); s.put(bar(23, 33, 4.4), C.grey, thin); } },
};

// Main colours, so nothing is held by a paw it would vanish into.
export const PROP_COLOR = {
  flower: WHITE, pencil: C.yellow, brush: C.sky, balloon: C.red, pawn: C.cream, book: C.red, heart: C.red, mug: C.sky, fish: C.blue, flag: C.sky,
  spyglass: C.brown, wand: C.yellow, spoon: C.brown, sword: C.grey, magnifier: C.cocoa, carrot: C.orange, umbrella: C.sky, lollipop: C.rose, paintbrush: C.cocoa,
};

// ---------- who holds what ----------
// Something in the paws should go with what's on the head.
const WITH = {
  party: ['balloon'], nightcap: ['mug', 'book', 'brush'], beret: ['pencil', 'book'], beanie: ['mug', 'heart'], crown: ['pawn', 'heart'], tophat: ['flower', 'pawn', 'heart'],
  leaf: ['flower', 'book'], flower: ['flower', 'heart'], mushroom: ['flower'], orange: ['mug', 'book'], headphones: ['mug', 'book', 'pencil'], glasses: ['book', 'pencil', 'pawn', 'mug'], bow: ['flower', 'heart', 'balloon'],
};
const ANY = ['flower', 'pencil', 'brush', 'balloon', 'pawn', 'book', 'heart', 'mug'];
const EATS_FISH = ['cat', 'bear', 'penguin'];
const NO_ROOM_FOR_BALLOON = ['elephant', 'koala', 'axolotl', 'mouse', 'hedgehog'];
export const propsFor = (kind, hat) => [...(WITH[hat] || ANY), ...(!hat && EATS_FISH.includes(kind) ? ['fish'] : [])].filter((p) => p !== 'balloon' || !NO_ROOM_FOR_BALLOON.includes(kind));
