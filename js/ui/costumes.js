// Full outfits. Each is drawn over whichever animal is wearing it:
//   suit, sleeves, boots   colours for the body, arms and feet
//   hat                    the hat's main colour, so it's never worn on matching fur
//   props                  what would make sense to hold (none is fine)
//   tail                   true if it brings its own tail, in place of the animal's
//   back                   behind the body (a cape, wings)
//   front                  details on the suit, between y = 128 and 196, under the arms
//   over                   collars and capes, over the shoulders
//   head                   what's on the head, sitting at about y = 44. Animals
//                          with something else up there (KINDS.hats) go without.
// Nothing here may touch the face.
import { C, INK, WHITE } from './palette.js';

const buttons = (s, ys, color = INK) => { for (const y of ys) s.dab(s.oval(100, y, 2.8, 2.8, 0, 0), color); };
const star = (x, y, r) => `M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.45 : r; return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join('L')}Z`;
const belt = (s, color, buckle) => { s.put('M61 168Q100 178 139 168L138 178Q100 188 62 178Z', color, { edge: false, line: 2.4 }); s.put('M93 171H107V183H93Z', buckle, { edge: false, line: 2.4 }); };
const collar = (s, color) => s.put('M72 128Q100 142 128 128L122 146L100 138L78 146Z', color, { edge: false, line: 2.6 });

export const COSTUMES = {
  astronaut: {
    props: ['flag'],
    hat: '#eef2f8', suit: '#eef2f8', sleeves: '#eef2f8', boots: C.slate,
    front(s) { s.put('M83 147H117V168H83Z', C.sky, { edge: false, line: 2.6 }); s.dab(s.oval(90, 157.5, 3.6, 3.6), C.red); s.dab(s.oval(100, 157.5, 3.6, 3.6), C.yellow); s.dab(s.oval(110, 157.5, 3.6, 3.6), C.leaf); s.pen('M66 180Q100 189 134 180', { line: 2.4 }); },
    head(s) { s.put('M60 50C58 4 142 4 140 50Q100 38 60 50Z', '#eef2f8'); s.put('M72 41C72 18 128 18 128 41Q100 34 72 41Z', C.sky, { line: 2.6 }); s.pen('M82 32Q86 26 94 25', { line: 3, color: WHITE }); },
  },
  pirate: {
    props: ['spyglass'],
    hat: C.dark, suit: WHITE, sleeves: WHITE, boots: C.dark,
    front(s) { for (const y of [142, 155, 187]) s.dab(`M${y > 180 ? 68 : 62} ${y}Q100 ${y + 8} ${y > 180 ? 132 : 138} ${y}V${y + 6}Q100 ${y + 14} ${y > 180 ? 68 : 62} ${y + 6}Z`, C.red); belt(s, C.dark, C.yellow); },
    head(s) { s.put('M54 48C60 34 68 34 74 22C84 8 116 8 126 22C132 34 140 34 146 48Q100 32 54 48Z', C.dark); s.pen('M93 18L107 31M107 18L93 31', { line: 3.6, color: WHITE }); },
  },
  wizard: {
    props: ['wand'],
    hat: C.lilac, suit: C.lilac, sleeves: C.lilac, boots: C.dark,
    front(s) { s.dab(star(84, 152, 6), C.yellow); s.dab(star(116, 160, 7), C.yellow); s.dab(star(92, 180, 5), C.yellow); },
    over(s) { collar(s, C.sky); },
    head(s) { s.put('M72 42C84 28 90 6 108 0C106 8 116 26 128 42Q100 34 72 42Z', C.lilac); s.put('M54 48Q100 26 146 48Q100 56 54 48Z', C.lilac); s.dab(star(100, 26, 7), C.yellow); },
  },
  chef: {
    props: ['spoon'],
    hat: WHITE, suit: WHITE, sleeves: WHITE, boots: C.dark,
    front(s) { for (const x of [90, 110]) for (const y of [156, 168, 180]) s.dab(s.oval(x, y, 2.6, 2.6, 0, 0), INK); },
    over(s) { s.put('M74 127Q100 141 126 127L122 138Q100 150 78 138Z', C.red, { edge: false, line: 2.6 }); },
    head(s) { s.put('M74 42C56 38 58 14 78 16C82 0 118 0 122 16C142 14 144 38 126 42Z', WHITE); s.put('M73 36Q100 29 127 36L126 50Q100 42 74 50Z', WHITE); s.pen('M88 28V20M112 28V20', { line: 2.2 }); },
  },
  superhero: {
    props: [],
    hat: C.sky, suit: C.sky, sleeves: C.sky, boots: C.red,
    back(s) { s.put('M70 134C46 150 38 178 36 200Q60 206 78 200H122Q140 206 164 200C162 178 154 150 130 134Z', C.red); },
    front(s) { s.put(s.oval(100, 153, 14, 12), C.yellow, { edge: false, line: 2.6 }); s.pen('M94 147L106 159M106 147L94 159', { line: 3.4, color: C.red }); belt(s, C.yellow, C.yellow); },
    over(s) { s.put('M70 128Q100 142 130 128L127 137Q100 151 73 137Z', C.red, { edge: false, line: 2.6 }); },
  },
  knight: {
    props: ['sword'],
    hat: C.grey, suit: C.grey, sleeves: C.grey, boots: C.slate,
    front(s) { s.put('M80 142Q100 150 120 142V164Q116 178 100 184Q84 178 80 164Z', C.red, { edge: false, line: 2.6 }); s.pen('M100 148V179M83 160H117', { line: 4, color: WHITE }); },
    head(s) { s.put('M104 14C108 0 128 -4 138 8C130 8 124 12 118 20Z', C.red); s.put('M60 50C58 6 142 6 140 50Q100 38 60 50Z', C.grey); s.pen('M100 14V38M78 32h.1M122 32h.1', { line: 3 }); },
  },
  detective: {
    props: ['magnifier'],
    hat: C.cocoa, suit: C.sand, sleeves: C.sand, boots: C.cocoa,
    front(s) { s.pen('M100 146V196', { line: 2.4 }); for (const x of [92, 108]) for (const y of [158, 186]) s.dab(s.oval(x, y, 2.6, 2.6, 0, 0), INK); belt(s, C.cocoa, C.yellow); },
    over(s) { s.put('M72 127L100 146L82 154Z', C.sand, { edge: false, line: 2.6 }); s.put('M128 127L100 146L118 154Z', C.sand, { edge: false, line: 2.6 }); },
    head(s) { s.put('M74 40C74 10 90 14 100 18C110 14 126 10 126 40Z', C.cocoa); s.put('M74 32Q100 25 126 32V42Q100 35 74 42Z', C.dark, { line: 2.4 }); s.put('M56 46Q100 28 144 46Q100 56 56 46Z', C.cocoa); },
  },
  sailor: {
    props: ['spyglass'],
    hat: WHITE, suit: WHITE, sleeves: WHITE, boots: C.sky,
    front(s) { s.dab('M62 176Q100 186 138 176Q136 198 100 199Q64 198 62 176Z', C.sky); s.pen('M62 175Q100 185 138 175', { line: 2.4 }); },
    over(s) { s.put('M66 126L100 154L134 126L130 146L100 160L70 146Z', C.sky, { edge: false, line: 2.6 }); s.put('M100 154L90 170L100 166L110 170Z', C.red, { edge: false, line: 2.4 }); },
    head(s) { s.put('M74 40C70 18 130 18 126 40Z', WHITE); s.put('M68 38Q100 29 132 38L130 50Q100 42 70 50Z', WHITE); s.dab('M69 42Q100 34 131 42V46Q100 38 69.5 46Z', C.sky); },
  },
  doctor: {
    props: [],
    hat: C.leaf, suit: WHITE, sleeves: WHITE, boots: C.leaf,
    front(s) { s.dab('M84 128L100 152L116 128Z', C.leaf); s.pen('M84 128L100 152L116 128M100 152V197', { line: 2.4 }); s.pen('M89 130C88 144 90 152 91 160M111 130C112 142 110 148 109 154', { line: 3, color: C.dark }); s.put(s.oval(91, 164, 5.5, 5.5), C.grey, { edge: false, line: 2.4 }); s.pen('M108 176h13M108 176v10h13v-10', { line: 2.2 }); },
    head(s) { s.put('M68 44C68 16 132 16 132 44Q100 34 68 44Z', C.leaf); s.dab('M100 38C90 32 91 24 96 24C98 24 100 26 100 28C100 26 102 24 104 24C109 24 110 32 100 38Z', WHITE); },
  },
  farmer: {
    props: ['carrot'],
    hat: C.yellow, suit: C.red, sleeves: C.red, boots: C.cocoa,
    front(s) { s.put('M80 150H120V166Q134 168 139 164Q142 196 100 199Q58 196 61 164Q66 168 80 166Z', C.sky, { edge: false, line: 2.6 }); s.put('M78 128L88 128L90 152H82Z', C.sky, { edge: false, line: 2.4 }); s.put('M122 128L112 128L110 152H118Z', C.sky, { edge: false, line: 2.4 }); s.dab(s.oval(86, 155, 2.8, 2.8, 0, 0), C.yellow); s.dab(s.oval(114, 155, 2.8, 2.8, 0, 0), C.yellow); s.pen('M90 166h20v10h-20z', { line: 2.2 }); },
    head(s) { s.put('M74 40C74 12 126 12 126 40Z', C.yellow); s.put('M74 31Q100 24 126 31V41Q100 34 74 41Z', C.red, { line: 2.4 }); s.put('M48 46Q100 26 152 46Q100 58 48 46Z', C.yellow); s.pen('M62 46l8 -3M130 43l8 3M88 48l8 -1', { line: 2 }); },
  },
  raincoat: {
    props: ['umbrella'],
    hat: C.yellow, suit: C.yellow, sleeves: C.yellow, boots: C.red,
    front(s) { s.pen('M100 140V198', { line: 2.4 }); buttons(s, [152, 166, 180], WHITE); s.pen('M72 174h14M114 174h14', { line: 2.6 }); },
    over(s) { collar(s, C.yellow); },
    head(s) { s.put('M70 44C70 10 130 10 130 44Z', C.yellow); s.put('M52 50C62 38 82 36 100 36C118 36 138 38 148 50Q100 40 52 50Z', C.yellow); s.pen('M100 16V32', { line: 2.4 }); },
  },
  bee: {
    props: ['flower'],
    hat: C.dark, suit: C.yellow, sleeves: C.yellow, boots: C.dark,
    back(s) { s.put('M66 146C40 118 14 128 20 148C26 166 50 166 66 158Z', '#e8f3fb', { mirror: true }); },
    front(s) { for (const y of [146, 164, 182]) s.dab(`M${y > 175 ? 66 : 61} ${y}Q100 ${y + 8} ${y > 175 ? 134 : 139} ${y}V${y + 8}Q100 ${y + 16} ${y > 175 ? 68 : 61} ${y + 8}Z`, C.dark); },
    head(s) { s.pen('M86 42C82 26 78 20 70 16M114 42C118 26 122 20 130 16', { edge: true }); s.put(s.oval(69, 14, 6.5, 6.5), C.yellow); s.put(s.oval(131, 14, 6.5, 6.5), C.yellow); s.pen('M70 45Q100 35 130 45', { line: 5, edge: true }); },
  },
  dinosaur: {
    props: [],
    hat: C.leaf, suit: C.leaf, sleeves: C.leaf, boots: C.leaf, tail: true,
    back(s) { s.put('M126 190C160 198 184 184 186 164C172 168 158 162 138 162Z', C.leaf); s.put('M160 164L166 150L172 165ZM174 165L183 154L186 166Z', C.yellow, { line: 2.6 }); },
    front(s) { s.dab(s.oval(100, 168, 25, 27), '#e4f3c4'); s.pen('M82 156Q100 162 118 156M78 168Q100 175 122 168M82 180Q100 187 118 180', { line: 2.2 }); },
    head(s) { s.put('M72 28L74 8L90 18ZM90 18L100 -2L110 18ZM110 18L126 8L128 28Z', C.yellow, { line: 2.8 }); s.put('M60 50C58 6 142 6 140 50Q100 38 60 50Z', C.leaf); s.pen('M84 28h.1M116 28h.1', { line: 6 }); },
  },
  pumpkin: {
    props: ['lollipop'],
    hat: C.leaf, suit: C.orange, sleeves: C.leaf, boots: C.leaf,
    front(s) { s.pen('M80 138Q66 168 84 197M120 138Q134 168 116 197', { line: 2.4 }); s.dab('M86 163L91 153L96 163ZM104 163L109 153L114 163Z', INK); s.pen('M88 171Q100 182 112 171', { line: 3.4 }); },
    over(s) { s.put('M74 127Q100 141 126 127L122 141L112 135L100 146L88 135L78 141Z', C.leaf, { edge: false, line: 2.6 }); },
    head(s) { s.put('M96 26C96 14 100 8 110 4L114 11C107 15 106 20 106 28Z', C.cocoa); s.put('M66 50C68 22 132 22 134 50L122 43L112 51L100 42L88 51L78 43Z', C.leaf); },
  },
  painter: {
    props: ['paintbrush'],
    hat: C.red, suit: C.cream, sleeves: C.sky, boots: C.cocoa,
    front(s) { for (const [x, y, r, c] of [[95, 155, 6, C.red], [111, 160, 5, C.leaf], [117, 175, 6, C.sky], [88, 176, 6, C.yellow], [102, 172, 4, C.lilac]]) s.dab(s.oval(x, y, r, r * 0.9, 0, 0.12), c); s.pen('M78 128L84 140M122 128L116 140M72 140Q100 146 128 140', { line: 2.4 }); },
    head(s) { s.put('M62 47C54 26 90 14 116 18C146 22 150 44 135 49Q98 41 62 47Z', C.red); s.pen('M102 17Q102 10 107 8', { edge: true, line: 4 }); },
  },
};
