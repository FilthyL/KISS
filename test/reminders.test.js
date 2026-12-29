import test from 'node:test';
import assert from 'node:assert/strict';
import { makeReminder, newBook } from '../js/model.js';
import { plan, ringsAt, schedule, wakeTime } from '../js/reminders.js';

test('once a day rings once', () => assert.deepEqual(ringsAt(makeReminder({ text: 'x', from: '07:30' })), [450]));

test('all day long rings from start to end', () => {
  assert.deepEqual(ringsAt(makeReminder({ text: 'x', from: '10:00', to: '20:00', every: 120 })).map((m) => m / 60), [10, 12, 14, 16, 18, 20]);
  assert.deepEqual(ringsAt(makeReminder({ text: 'x', from: '22:00', to: '01:00', every: 60 })).map((m) => m / 60), [22, 23, 0, 1]);
});

test('bedtime says when you’ll be up', () => {
  const r = makeReminder({ text: 'Sleep', from: '23:30', sleep: 8 });
  assert.equal(wakeTime(r), '07:30');
  assert.equal(plan([r])[0].body, '8 hours from now is 07:30.');
});

test('a new book reminds you to open it, drink and sleep', () => {
  const rings = plan(newBook('2026-06-18').reminders);
  assert.equal(rings.length, 8);
  assert.deepEqual(rings.map((r) => r.id), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(rings.at(-1), { id: 8, hour: 23, minute: 0, title: 'Go to sleep', body: '8 hours from now is 07:00.' });
});

test('ones that are off stay quiet', () => assert.deepEqual(plan([makeReminder({ text: 'x', on: false })]), []));

test('on Android, old alarms are cleared and new ones repeat daily', async () => {
  const calls = [];
  globalThis.Capacitor = { Plugins: { LocalNotifications: {
    checkPermissions: async () => ({ display: 'granted' }), getPending: async () => ({ notifications: [{ id: 7, title: 'old' }] }),
    cancel: async (o) => calls.push(['cancel', o]), createChannel: async () => {}, schedule: async (o) => calls.push(['schedule', o]),
  } } };
  await schedule([makeReminder({ text: 'Water', from: '10:00' })]);
  delete globalThis.Capacitor;
  assert.deepEqual(calls[0], ['cancel', { notifications: [{ id: 7 }] }]);
  const [n] = calls[1][1].notifications;
  assert.equal(n.title, 'Water');
  assert.deepEqual(n.schedule, { on: { hour: 10, minute: 0, second: 0 }, allowWhileIdle: true });
});
