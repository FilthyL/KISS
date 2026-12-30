// Puts the pages on screen and turns taps into changes to the book.
import * as m from './model.js';
import { IDEAS } from './config.js';
import { openStore } from './store.js';
import * as rem from './reminders.js';
import { findUpdate, markSeen } from './update.js';
import { $, html, niceTime, raw } from './ui/dom.js';
import { loop } from './ui/ink.js';
import { sounds } from './ui/sound.js';
import { freshSeed } from './ui/animals.js';
import { skyView, todayView } from './views/today.js';
import { monthView, remindersView, stickersView } from './views/pages.js';
import { closeSlip, openCopy, openHabit, openReminder, openSticker, openUpdate } from './views/slips.js';

const TABS = [['today', 'Today'], ['month', 'Month'], ['stickers', 'Stickers'], ['reminders', 'Reminders']];
const wide = matchMedia('(min-width: 960px)');
const store = openStore();

// What's on screen, as opposed to what's in the book.
let now = m.today();
const ui = { key: now, month: now, fresh: null, justToday: false, tap: 0, permission: 'granted', update: null };

// Everyone who opens the book today finds an animal they haven't seen lately.
function meetAnimal(again = false) {
  const { book } = store;
  if (!again && book.days[now]?.animal !== undefined) return;
  const recent = Object.keys(book.days).sort().slice(-8).map((k) => book.days[k].animal).filter((s) => s !== undefined);
  store.change((b) => m.setAnimal(b, now, freshSeed(recent)));
}

// ---------- drawing ----------
const views = {
  today: () => todayView(store.book, { ...ui, now }),
  month: () => monthView(store.book, { month: ui.month, now }),
  stickers: () => stickersView(store.book, { now }),
  reminders: () => remindersView(store.book, { permission: ui.permission, app: rem.isApp(), update: ui.update }),
};
const here = () => { const h = location.hash.slice(1); return views[h] ? h : 'today'; };
const showing = () => { const p = here(); return wide.matches ? ['today', p === 'today' ? 'month' : p] : [p]; };

function draw() {
  const pages = showing();
  // Redrawing replaces what had focus, so remember it and give it back.
  const a = document.activeElement, had = a?.dataset?.act && [a.dataset.act, a.dataset.id, a.dataset.n, a.tabIndex];
  const input = $('#write input'), typed = input?.value, typing = input && a === input, openUnder = $('#under')?.hidden === false;
  for (const [id] of TABS) {
    const el = $(`#${id}`);
    el.hidden = !pages.includes(id);
    if (!el.hidden) el.innerHTML = views[id]();
  }
  for (const link of $('#tabs').children) {
    const on = link.hash.slice(1) === (wide.matches ? pages[1] : pages[0]);
    if (on) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  }
  if ($('#write') && openUnder) { $('#under').hidden = false; $('#write input').value = typed; if (typing) $('#write input').focus(); }
  if (had && !typing) [...document.querySelectorAll(`[data-act="${had[0]}"]`)].find((el) => el.dataset.id === had[1] && el.dataset.n === had[2] && el.tabIndex === had[3])?.focus({ preventScroll: true });
}

function goTo(key) { ui.key = key; ui.fresh = null; ui.tap = 0; draw(); if (!wide.matches) scrollTo(0, 0); }
const wiggle = (cls) => { const s = $('.stuck'); s?.classList.remove('arrive', 'wiggle'); void s?.offsetWidth; s?.classList.add(cls); };

// ---------- taps ----------
const hear = (name) => { if (store.book.sound) sounds[name](); };
const acts = {
  tick({ id, n }) {
    const h = store.book.habits.find((x) => x.id === id), was = m.countOn(store.book, ui.key, h), wasDone = m.pageDone(store.book, ui.key);
    // A box sets the count to itself, or steps back if it was the last one ticked.
    // The words (and a tally's one box) add one, and start again once full.
    const next = n ? (+n === was ? was - 1 : +n) : was >= h.times ? 0 : was + 1;
    ui.fresh = { id, up: next > was };
    hear(next < was ? 'undo' : next >= h.times ? 'xAndStrike' : h.times > 2 ? 'tally' : 'x');
    ui.tap = 0;
    if ($('#under') && !$('#write input').value) $('#under').hidden = true; // done writing, back to ticking
    store.change((b) => m.setCount(b, ui.key, id, next));
    ui.fresh = null;
    if (!wasDone && m.pageDone(store.book, ui.key)) wiggle('wiggle');
  },
  turn: ({ by }) => goTo(m.shift(ui.key, +by)),
  'turn-month'({ by }) { const d = m.dateOf(ui.month); ui.month = m.keyOf(new Date(d.getFullYear(), d.getMonth() + +by, 1)); draw(); },
  poke() { ui.tap++; draw(); wiggle('wiggle'); },
  'edit-habit': ({ id }) => openHabit(store, id, now),
  'edit-reminder': ({ id }) => openReminder(store, id),
  'how-often'({ just }) { ui.justToday = !!just; draw(); $('#write input').focus(); },
  idea({ name }) { add(IDEAS.find((i) => i.name === name)); },
  sticker({ key }) { openSticker(store.book, key, key === now && (() => { meetAnimal(true); acts.sticker({ key }); })); },
  ring({ id }) { hear(store.book.reminders.find((x) => x.id === id).on ? 'undo' : 'x'); store.change((b) => { const r = b.reminders.find((x) => x.id === id); return m.putReminder(b, { ...r, on: !r.on }); }); },
  async allow() { ui.permission = await rem.askPermission(); draw(); rem.schedule(store.book.reminders, niceTime); },
  sound() { store.change((b) => ({ ...b, sound: !b.sound })); hear('xAndStrike'); },
  update: () => openUpdate(ui.update),
  copy: () => openCopy(store),
};
function add(h) { store.change((b) => m.addHabit(b, h, now, ui.justToday)); $('#write input').value = ''; }

$('#book').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b) acts[b.dataset.act](b.dataset);
});
$('#book').addEventListener('focusin', (e) => { if (e.target.closest('#write')) $('#under').hidden = false; });
$('#book').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = e.target.elements.name.value.trim();
  if (!name) return e.target.elements.name.blur();
  add({ name });
  $('#write input').value = '';
});

// ---------- staying current ----------
let lastRings = '';
function ringAgain() {
  const rings = JSON.stringify(store.book.reminders);
  if (rings === lastRings) return;
  lastRings = rings;
  rem.schedule(store.book.reminders, niceTime);
}
store.subscribe(() => { draw(); ringAgain(); });

// Mentions a new version once. After that it waits on the Reminders page.
async function lookForUpdate() {
  ui.update = await findUpdate(now);
  if (!ui.update) return;
  draw();
  if (ui.update.first && !$('#slip').open && !$('#write input')?.value) { markSeen(ui.update.version); openUpdate(ui.update); }
}

// Coming back to the app, or leaving it open past 4 am, turns to the new page.
async function wake() {
  const day = m.today();
  if (day !== now) { now = day; closeSlip(); ui.month = day; ui.key = day; ui.justToday = false; meetAnimal(); draw(); wiggle('arrive'); scrollTo(0, 0); lookForUpdate(); }
  const s = $('#sky');
  if (s) s.outerHTML = skyView(new Date());
  const p = await rem.permission();
  if (p !== ui.permission) { ui.permission = p; lastRings = ''; draw(); ringAgain(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
setInterval(wake, 30000);
addEventListener('hashchange', () => { closeSlip(); if (!wide.matches) { ui.key = now; scrollTo(0, 0); } draw(); });
wide.addEventListener('change', draw);

// Android's back button: close the slip, then go to Today, then leave.
const App = globalThis.Capacitor?.Plugins?.App;
App?.addListener('backButton', () => { if ($('#slip').open) closeSlip(); else if (here() !== 'today') location.hash = 'today'; else if (ui.key !== now) goTo(now); else App.minimizeApp(); });

// ---------- opening the book ----------
$('#tabs').innerHTML = TABS.map(([id, label]) => html`<a href="#${id}">${label}${raw(loop(id))}</a>`).join('');
const firstLook = store.book.days[now]?.animal === undefined;
meetAnimal();
draw();
if (firstLook) wiggle('arrive');
rem.permission().then(async (p) => {
  ui.permission = p;
  if (p === 'prompt' && rem.isApp()) ui.permission = await rem.askPermission(); // the app asks once, on first open
  draw();
  ringAgain();
  lookForUpdate();
});
if (!rem.isApp()) {
  navigator.serviceWorker?.register('sw.js');
  navigator.storage?.persist?.();
}
