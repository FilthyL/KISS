import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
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
    if (a.hold === 'balloon') assert.ok(!['elephant', 'koala', 'axolotl', 'mouse', 'hedgehog'].includes(a.kind));
  }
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
