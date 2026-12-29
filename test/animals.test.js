import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { COSTUMES } from '../js/ui/costumes.js';
import { apart } from '../js/ui/palette.js';
import { PROPS, PROP_COLOR, propsFor } from '../js/ui/props.js';
import { skyAt } from '../js/ui/sky.js';
import { NAMES } from '../js/ui/words.js';
import { animal, drawAnimal, freshSeed, KIND_NAMES } from '../js/ui/animals.js';

test('the same seed is always the same animal', () => {
  assert.deepEqual(animal(5), animal(5));
  assert.equal(drawAnimal(animal(5)), drawAnimal(animal(5)));
});

test('every kind turns up and every drawing is clean', () => {
  const kinds = new Set();
  for (let s = 0; s < 1500; s++) {
    const a = animal(s);
    kinds.add(a.kind);
    assert.doesNotMatch(drawAnimal(a, { happy: s % 2 === 0 }), /NaN|undefined|Infinity/, `seed ${s}, ${a.kind}`);
  }
  assert.deepEqual([...kinds].sort(), [...KIND_NAMES].sort());
});

test('eyes agree, eyes stay uncovered and held things are gripped', () => {
  for (let s = 0; s < 1500; s++) {
    const a = animal(s), svg = drawAnimal({ ...a, mood: 'open' });
    // An eye is an ink oval directly followed by its white glint.
    const eyes = [...svg.matchAll(/<path d="M([\d.]+) ([\d.]+)[^"]*" fill="#23305a"\/><path d="M([\d.]+) ([\d.]+)[^"]*" fill="#fffefb"\/>/g)].slice(-2).map((m) => m.slice(1).map(Number));
    if (a.kind !== 'capybara') {
      assert.equal(eyes.length, 2, `seed ${s}`);
      for (const [x, , gx] of eyes) assert.ok(gx < x, `seed ${s}: a glint is on the wrong side`);
    }
    if (a.kind === 'frog') assert.ok([null, 'leaf', 'orange'].includes(a.hat), `seed ${s}: a frog's hat would cover its eyes`);
  }
});

test('clothes stand out from the fur', () => {
  const worn = new Set();
  for (let s = 0; s < 6000; s++) {
    const a = animal(s);
    if (a.neck) assert.ok(a.neckColor, `seed ${s}: no colour left for ${a.kind}`);
    if (!a.costume) continue;
    worn.add(a.costume);
    assert.ok(apart(COSTUMES[a.costume].suit, a.coat[0]), `seed ${s}: ${a.costume} on a ${a.kind}`);
  }
  assert.equal(worn.size, Object.keys(COSTUMES).length);
});

test('what they hold makes sense', () => {
  for (let s = 0; s < 3000; s++) {
    const a = animal(s);
    if (!a.hold) continue;
    const ok = a.costume ? COSTUMES[a.costume].props : propsFor(a.kind, a.hat);
    assert.ok(ok.includes(a.hold), `seed ${s}: ${a.costume || a.hat} with a ${a.hold}`);
    if (a.costume) assert.ok(!a.hat && !a.neck);
    if (a.kind !== 'panda') assert.ok(apart(PROP_COLOR[a.hold], a.coat[0]), `seed ${s}: the ${a.hold} blends in`);
  }
  for (const c of Object.values(COSTUMES)) for (const p of c.props) assert.ok(PROPS[p], p);
});

test('the sun is up by day and the moon by night', () => {
  const look = (h, m = 0) => skyAt(new Date(2026, 5, 1, h, m)).look;
  assert.deepEqual([5, 6, 9, 12, 16, 18, 19, 23, 2].map((h) => look(h)), ['night', 'sunrise', 'sun', 'noon', 'sun', 'sunset', 'moon', 'night', 'night']);
  for (let h = 0; h < 24; h++) { const { t } = skyAt(new Date(2026, 5, 1, h, 59)); assert.ok(t >= 0 && t <= 1, `${h}: ${t}`); }
});

test('no two kinds share a name, and names are only words', () => {
  assert.deepEqual(Object.keys(NAMES).sort(), [...KIND_NAMES].sort());
  const all = Object.values(NAMES).flat();
  assert.equal(new Set(all).size, all.length);
  for (const n of all) assert.match(n, /^[A-Z][A-Za-z ]+$/);
});

test('no kind repeats within eight days', () => {
  const seeds = [];
  for (let i = 0; i < 60; i++) seeds.push(freshSeed(seeds.slice(-8)));
  const kinds = seeds.map((s) => animal(s).kind);
  kinds.forEach((k, i) => assert.ok(!kinds.slice(Math.max(0, i - 8), i).includes(k)));
});

test('the offline list has every file the app loads', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const dir of ['js', 'js/ui', 'js/views', 'css', 'fonts']) for (const f of readdirSync(new URL(`../${dir}`, import.meta.url))) if (/\.(js|css|woff2)$/.test(f)) assert.ok(sw.includes(`'${dir}/${f}'`), `${dir}/${f} is missing from sw.js`);
});
