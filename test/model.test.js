import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../js/model.js';

const D = '2026-06-18';
const book = () => m.newBook(D);
const find = (b, name) => b.habits.find((h) => h.name === name);

test('the page turns at 4 in the morning', () => {
  assert.equal(m.today(new Date(2026, 5, 19, 3, 59)), '2026-06-18');
  assert.equal(m.today(new Date(2026, 5, 19, 4, 0)), '2026-06-19');
  assert.equal(m.today(new Date(2027, 0, 1, 0, 30)), '2026-12-31');
});

test('days step over months, years and clock changes', () => {
  assert.equal(m.shift('2026-02-28', 1), '2026-03-01');
  assert.equal(m.shift('2027-01-01', -1), '2026-12-31');
  assert.equal(m.pageNumber({ started: '2026-01-01' }, '2026-12-31'), 365);
});

test('ticks stay between none and the number of boxes', () => {
  let b = book();
  const teeth = find(b, 'Brush my teeth');
  b = m.setCount(b, D, teeth.id, 1);
  assert.equal(m.isDone(b, D, teeth), false);
  b = m.setCount(b, D, teeth.id, 9);
  assert.equal(m.countOn(b, D, teeth), 2);
  assert.equal(m.isDone(b, D, teeth), true);
  b = m.setCount(b, D, teeth.id, 0);
  assert.deepEqual(b.days[D].done, {});
});

test('a page is done when everything on it is', () => {
  let b = book();
  for (const h of b.habits) { assert.equal(m.pageDone(b, D), false); b = m.setCount(b, D, h.id, h.times); }
  assert.equal(m.pageDone(b, D), true);
  assert.equal(m.pageDone({ ...b, habits: [] }, D), false);
});

test('taking a habit off keeps it on the pages already written', () => {
  const later = m.shift(D, 3);
  let b = book();
  const chess = find(b, 'Play chess');
  b = m.dropHabit(b, chess.id, later);
  assert.ok(m.habitsOn(b, D).some((h) => h.id === chess.id));
  assert.ok(!m.habitsOn(b, later).some((h) => h.id === chess.id));
  b = m.addHabit(b, { name: 'Oops' }, later);
  b = m.dropHabit(b, find(b, 'Oops').id, later);
  assert.equal(find(b, 'Oops'), undefined);
});

test('"just today" is gone tomorrow and stays out of the month', () => {
  const b = m.addHabit(book(), { name: 'Buy milk' }, D, true);
  assert.ok(m.habitsOn(b, D).some((h) => h.name === 'Buy milk'));
  assert.ok(!m.habitsOn(b, m.shift(D, 1)).some((h) => h.name === 'Buy milk'));
  assert.ok(!m.monthOf(b, D, D).some((r) => r.habit.name === 'Buy milk'));
});

test('editing changes what was asked and nothing else', () => {
  const b0 = book(), h = find(b0, 'Read a book');
  const b = m.editHabit(b0, h.id, { name: '  ', note: 'ten pages', times: '3' });
  assert.deepEqual(b.habits.find((x) => x.id === h.id), { ...h, note: 'ten pages', times: 3 });
});

test('moving swaps with the next one that shows, skipping retired ones', () => {
  let b = book();
  const [a, , c] = b.habits;
  b = m.dropHabit({ ...b, habits: b.habits.map((h) => ({ ...h, from: '2026-01-01' })) }, b.habits[1].id, D);
  b = m.moveHabit(b, a.id, 1, D);
  assert.deepEqual(m.habitsOn(b, D).slice(0, 2).map((h) => h.id), [c.id, a.id]);
  assert.equal(m.moveHabit(b, c.id, -1, D), b);
});

test('the month counts full days and leaves the future empty', () => {
  let b = book();
  const bed = find(b, 'Make my bed');
  b = m.setCount(b, D, bed.id, 1);
  const row = m.monthOf(b, D, m.shift(D, 1)).find((r) => r.habit.id === bed.id);
  assert.equal(row.days.length, 30);
  assert.deepEqual(row.days.slice(16, 20), [null, 1, 0, null]);
  assert.equal(row.full, 1);
});

test('a copy put back is the same book, and nonsense is refused', () => {
  let b = m.setAnimal(m.setCount(book(), D, book().habits[0].id, 1), D, 42);
  b = m.setCount(b, D, b.habits[0].id, 1);
  assert.deepEqual(m.normalize(JSON.parse(JSON.stringify(b))), b);
  for (const bad of [null, 1, 'x', {}, [], { habits: 'no', started: D }, { habits: [], started: 'yesterday' }]) assert.equal(m.normalize(bad), null);
  const odd = m.normalize({ started: D, habits: [{ name: 'x', times: 1e9 }, {}, null], days: { nope: 1, [D]: { done: { a: 'lots' } } }, reminders: [{ text: 'hi', from: '99:99' }] });
  assert.equal(odd.habits.length, 1);
  assert.equal(odd.habits[0].times, 12);
  assert.deepEqual(odd.days, { [D]: { done: {} } });
  assert.equal(odd.reminders[0].from, '09:00');
});
