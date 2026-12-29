// Pen marks. Each is drawn from a seed, so a box or an x always looks the same
// when it's redrawn but no two on a page match.

export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const n1 = (v) => Math.round(v * 10) / 10;

// A smooth line through points (Catmull-Rom as béziers).
export function through(pts, closed = false) {
  const at = (i) => (closed ? pts[(i + pts.length) % pts.length] : pts[Math.max(0, Math.min(pts.length - 1, i))]);
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < (closed ? pts.length : pts.length - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return closed ? d + 'Z' : d;
}

const near = (R, v, by) => v + (R() - 0.5) * 2 * by;
const svg = (cls, box, d, extra = '') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" ${extra}>${d.map((p) => `<path pathLength="1" d="${p}"/>`).join('')}</svg>`;

// A checkbox: one stroke round four corners that overshoots where it started.
export function box(seed) {
  const R = rng(hash(`box${seed}`)), j = (v) => near(R, v, 1.1);
  const c = [[j(5), j(5)], [j(27), j(5)], [j(27), j(27)], [j(5), j(27)]];
  const side = (a, b) => `Q${n1(near(R, (a[0] + b[0]) / 2, 0.8))} ${n1(near(R, (a[1] + b[1]) / 2, 0.8))} ${n1(b[0])} ${n1(b[1])}`;
  return svg('box', '0 0 32 32', [`M${n1(c[0][0])} ${n1(c[0][1])}${side(c[0], c[1])}${side(c[1], c[2])}${side(c[2], c[3])}${side(c[3], [c[0][0] + 0.8, c[0][1] - 2.2])}`]);
}

// An x: two quick strokes that don't care about the edges of the box.
export function kiss(seed, cls = '') {
  const R = rng(hash(`x${seed}`)), j = (v) => near(R, v, 1.8);
  const stroke = (x1, y1, x2, y2) => through([[j(x1), j(y1)], [near(R, (x1 + x2) / 2, 1.6), near(R, 16, 1.4)], [j(x2), j(y2)]]);
  return svg(`kiss ${cls}`, '0 0 32 32', [stroke(6, 4, 27, 29), stroke(29, 2, 4, 28)]);
}

// Half an x, for a day that got part of the way.
export const half = (seed) => { const R = rng(hash(`h${seed}`)); return svg('kiss half', '0 0 32 32', [through([[near(R, 26, 1.5), near(R, 5, 1.5)], [near(R, 16, 1), 16], [near(R, 6, 1.5), near(R, 27, 1.5)]])]); };

// Tally marks: four strokes, then one across.
export function tally(n, seed) {
  const R = rng(hash(`t${seed}`)), d = [];
  let x = 5;
  for (let i = 1; i <= n; i++) {
    if (i % 5) { d.push(through([[near(R, x + 1, 1), near(R, 6, 1.6)], [near(R, x, 0.5), 15], [near(R, x - 1, 1), near(R, 26, 1.6)]])); x += 7; }
    else { d.push(through([[x - 32, near(R, 21, 2)], [x - 18, near(R, 16, 1)], [x - 3, near(R, 9, 2)]])); x += 5; }
  }
  return svg('tally', `0 0 ${x} 32`, d, `style="width:${n1(x * 0.8)}px"`);
}

// A loop drawn round a word.
export function loop(seed) {
  const R = rng(hash(`o${seed}`)), pts = [];
  for (let i = 0; i <= 13; i++) {
    const a = -2.2 + (i / 13) * 6.75, k = 1 + (i / 13) * 0.07;
    pts.push([50 + Math.cos(a) * near(R, 45, 1.2) * k, 20 + Math.sin(a) * near(R, 15.5, 0.8) * k]);
  }
  return svg('loop', '0 0 100 40', [through(pts)], 'preserveAspectRatio="none"');
}

export const arrow = (dir) => svg('arrow', '0 0 32 32', dir < 0 ? ['M27 16.5C20 15.4 13 16.8 5.5 16', 'M13 8.5C10 11.5 8 13.6 5 16C8.4 18 10.6 20.4 13.6 24'] : ['M5 16.5C12 15.4 19 16.8 26.5 16', 'M19 8.5C22 11.5 24 13.6 27 16C23.6 18 21.4 20.4 18.4 24']);
export const dots = () => '<svg class="dots" viewBox="0 0 32 32" aria-hidden="true"><path d="M8 16.2h.1M16 15.8h.1M24 16.3h.1"/></svg>';
