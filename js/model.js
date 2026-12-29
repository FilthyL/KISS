// The book itself, as plain data and pure functions. Nothing here touches the
// page, the clock (dates are passed in) or storage, so all of it is testable.
//
//   habits     what's on the list. A habit belongs to every day from `from`
//              up to, not including, `until`. Taking one off sets `until`, so
//              pages already written keep it. "Just today" is until tomorrow.
//   days       one entry per page: { done: { habitId: count }, animal: seed }
//   reminders  see reminders.js
//   sound      whether the pen can be heard
import { DAY_STARTS_AT, FIRST_HABITS, FIRST_REMINDERS, MAX_TIMES } from './config.js';

const pad = (n) => String(n).padStart(2, '0');
const isDay = (k) => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k);
const isTime = (t) => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const clamp = (n, lo, hi, or) => (Number.isFinite(+n) ? Math.min(hi, Math.max(lo, Math.round(+n))) : or);
const text = (s, max) => (typeof s === 'string' ? s.trim().slice(0, max) : '');
export const newId = () => Math.random().toString(36).slice(2, 10);

// ---------- days ----------
export const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dateOf = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = (now = new Date()) => { const d = new Date(now); d.setHours(d.getHours() - DAY_STARTS_AT); return keyOf(d); };
export const shift = (key, n) => { const d = dateOf(key); d.setDate(d.getDate() + n); return keyOf(d); };
export const pageNumber = (book, key) => Math.round((dateOf(key) - dateOf(book.started)) / 864e5) + 1;
export const daysInMonth = (key) => { const d = dateOf(key); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };

// ---------- opening a book ----------
export const makeHabit = (h, day) => ({
  id: h.id || newId(), name: text(h.name, 80), note: text(h.note, 160), times: clamp(h.times ?? 1, 1, MAX_TIMES, 1), from: day, until: null,
});
export const makeReminder = (r) => {
  const every = clamp(r.every ?? 0, 0, 720, 0);
  return {
    id: r.id || newId(), text: text(r.text, 80), on: r.on !== false, from: isTime(r.from) ? r.from : '09:00',
    to: isTime(r.to) ? r.to : '20:00', every: every && Math.max(15, every), sleep: r.sleep ? clamp(r.sleep, 4, 12, 8) : 0,
  };
};
export const newBook = (day) => ({
  v: 1, started: day, habits: FIRST_HABITS.map((h) => makeHabit(h, day)), days: {}, reminders: FIRST_REMINDERS.map(makeReminder), sound: true,
});

// Reads anything that claims to be a book (storage, a pasted copy) and
// returns a well-formed one, or null if it isn't one at all.
export function normalize(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.habits) || !isDay(raw.started)) return null;
  const habits = raw.habits.filter((h) => h && text(h.name, 80)).map((h) => ({
    ...makeHabit({ ...h, id: String(h.id || newId()) }, isDay(h.from) ? h.from : raw.started), until: isDay(h.until) ? h.until : null,
  }));
  const days = {};
  for (const [key, d] of Object.entries(raw.days || {})) {
    if (!isDay(key) || !d) continue;
    const done = Object.fromEntries(Object.entries(d.done || {}).map(([id, n]) => [id, clamp(n, 0, MAX_TIMES, 0)]).filter(([, n]) => n));
    days[key] = { done, ...(Number.isInteger(d.animal) ? { animal: d.animal } : {}) };
  }
  const reminders = Array.isArray(raw.reminders) ? raw.reminders.filter((r) => r && text(r.text, 80)).map(makeReminder) : FIRST_REMINDERS.map(makeReminder);
  return { v: 1, started: raw.started, habits, days, reminders, sound: raw.sound !== false };
}

// ---------- reading a page ----------
export const habitsOn = (book, key) => book.habits.filter((h) => h.from <= key && (!h.until || key < h.until));
export const countOn = (book, key, h) => Math.min(h.times, book.days[key]?.done[h.id] || 0);
export const isDone = (book, key, h) => countOn(book, key, h) >= h.times;
export const pageDone = (book, key) => { const list = habitsOn(book, key); return list.length > 0 && list.every((h) => isDone(book, key, h)); };

// Habits that appear anywhere in a month, with a count for each day in it
// (null where the habit wasn't on the list, or the day hasn't come yet).
export function monthOf(book, key, now) {
  const n = daysInMonth(key), prefix = key.slice(0, 8);
  const keys = Array.from({ length: n }, (_, i) => prefix + pad(i + 1));
  return book.habits.map((h) => {
    const days = keys.map((k) => (k >= h.from && (!h.until || k < h.until) && k <= now ? countOn(book, k, h) : null));
    return { habit: h, days, full: days.filter((c) => c >= h.times).length };
  }).filter((row) => row.days.some((c) => c !== null) && (!row.habit.until || shift(row.habit.from, 1) < row.habit.until));
}

// ---------- writing ----------
const withDay = (book, key, patch) => ({ ...book, days: { ...book.days, [key]: { done: {}, ...book.days[key], ...patch } } });
export const setCount = (book, key, id, n) => {
  const h = book.habits.find((x) => x.id === id);
  if (!h) return book;
  const done = { ...book.days[key]?.done };
  const c = clamp(n, 0, h.times, 0);
  if (c) done[id] = c; else delete done[id];
  return withDay(book, key, { done });
};
export const setAnimal = (book, key, seed) => withDay(book, key, { animal: seed });
export const addHabit = (book, h, day, justToday = false) => {
  const made = makeHabit(h, day);
  if (!made.name) return book;
  if (justToday) made.until = shift(day, 1);
  return { ...book, habits: [...book.habits, made] };
};
export const editHabit = (book, id, patch) => ({
  ...book, habits: book.habits.map((h) => (h.id === id ? { ...makeHabit({ ...h, ...patch, name: text(patch.name, 80) || h.name }, h.from), until: h.until } : h)),
});
// Off the list from `day` on. One that was only written today leaves no trace.
export const dropHabit = (book, id, day) => ({
  ...book, habits: book.habits.flatMap((h) => (h.id !== id ? [h] : h.from >= day ? [] : [{ ...h, until: day }])),
});
// Swap with the nearest neighbour that's also on that day's page.
export const moveHabit = (book, id, step, day) => {
  const list = habitsOn(book, day), other = list[list.findIndex((h) => h.id === id) + step];
  if (!other) return book;
  const habits = [...book.habits], a = habits.findIndex((h) => h.id === id), b = habits.indexOf(other);
  [habits[a], habits[b]] = [habits[b], habits[a]];
  return { ...book, habits };
};
export const putReminder = (book, r) => {
  const made = makeReminder(r);
  if (!made.text) return book;
  const has = book.reminders.some((x) => x.id === made.id);
  return { ...book, reminders: has ? book.reminders.map((x) => (x.id === made.id ? made : x)) : [...book.reminders, made] };
};
export const dropReminder = (book, id) => ({ ...book, reminders: book.reminders.filter((r) => r.id !== id) });
