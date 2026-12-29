import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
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
