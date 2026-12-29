import test from 'node:test';
import assert from 'node:assert/strict';
import { stroke } from '../js/ui/sound.js';
import { rng } from '../js/ui/ink.js';

const loud = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);

test('a pen stroke starts and ends in silence and never clips', () => {
  for (let s = 1; s < 40; s++) {
    const a = stroke(0.17, 48000, { random: rng(s), soft: s % 2 === 0 }), end = a.length;
    assert.equal(end, 8160);
    assert.ok(a.every((v) => Number.isFinite(v) && Math.abs(v) <= 0.91));
    const middle = loud(a.slice(end * 0.35, end * 0.65));
    assert.ok(loud(a.slice(0, 60)) < middle * 0.35 && loud(a.slice(-60)) < middle * 0.35, `seed ${s} clicks`);
    assert.ok(middle > 0.1, `seed ${s} is too quiet`);
  }
});

test('rubbing out is duller than writing', () => {
  // How often the wave crosses zero stands in for how bright it is.
  const bright = (soft) => { const a = stroke(0.2, 48000, { random: rng(3), soft }); let n = 0; for (let i = 1; i < a.length; i++) n += a[i - 1] * a[i] < 0; return n; };
  assert.ok(bright(false) > bright(true) * 1.4);
});
