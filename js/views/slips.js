// The slips of paper that pop up to change something. Each `open…` fills the one
// <dialog> and calls back when it's saved; closing it any other way changes nothing.
import { MAX_TIMES } from '../config.js';
import { downloadUrl } from '../update.js';
import * as m from '../model.js';
import { $, html, raw, longDate, toast } from '../ui/dom.js';
import { loop } from '../ui/ink.js';
import { animal, drawAnimal } from '../ui/animals.js';

const slip = () => $('#slip');
export const closeSlip = () => { if (slip().open) slip().close(); };
const main = (label) => html`<button type="submit" class="main">${label}${raw(loop(label))}</button>`;

function open(content, { submit, act = {} } = {}) {
  const el = slip();
  el.innerHTML = html`<form class="slip" method="dialog" novalidate>${content}</form>`;
  el.onclick = (e) => {
    if (e.target === el) return el.close(); // the backdrop
    const b = e.target.closest('[data-do]');
    if (b) act[b.dataset.do]?.(b);
  };
  $('form', el).onsubmit = (e) => { e.preventDefault(); if (submit?.(Object.fromEntries(new FormData(e.target)), e.target) !== false) el.close(); };
  if (!el.open) el.showModal();
  return el;
}

const stepper = (name, value, show = value) => html`<span class="step"><button type="button" data-do="less" data-for="${name}" aria-label="Fewer">−</button><output>${show}</output><button type="button" data-do="plus" data-for="${name}" aria-label="More">+</button><input type="hidden" name="${name}" value="${value}"></span>`;
// Steppers share two actions; `ranges` says how far each goes and how it reads.
const stepping = (ranges) => {
  const step = (dir) => (b) => {
    const r = ranges[b.dataset.for], wrap = b.parentElement, input = $('input', wrap);
    const at = r.values.indexOf(+input.value), next = r.values[Math.max(0, Math.min(r.values.length - 1, (at < 0 ? 0 : at) + dir))];
    input.value = next;
    $('output', wrap).textContent = r.show ? r.show(next) : next;
  };
  return { less: step(-1), plus: step(1) };
};
const upTo = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

export function openHabit(store, id, day) {
  const h = store.book.habits.find((x) => x.id === id);
  if (!h) return;
  const move = (by) => () => store.change((b) => m.moveHabit(b, id, by, day));
  open(html`
    <div class="field"><label for="f-name">What</label><input id="f-name" name="name" maxlength="80" autocomplete="off" value="${h.name}"></div>
    <div class="field"><label for="f-note">Note</label><input id="f-note" name="note" maxlength="160" autocomplete="off" value="${h.note}" placeholder="${/goal/i.test(h.name) ? 'what is the goal?' : 'optional'}"></div>
    <div class="field"><span class="label">Times a day</span>${stepper('times', h.times)}</div>
    <div class="acts"><button type="button" class="link" data-do="up">Move up</button><button type="button" class="link" data-do="down">Move down</button></div>
    <div class="acts"><button type="button" class="link" data-do="drop">Remove</button>${main('Save')}</div>`, {
    submit: (f) => store.change((b) => m.editHabit(b, id, f)),
    act: {
      ...stepping({ times: { values: upTo(1, MAX_TIMES) } }), up: move(-1), down: move(1),
      drop() { const { habits } = store.book; store.change((b) => m.dropHabit(b, id, day)); closeSlip(); toast(`Removed “${h.name}”.`, () => store.change((b) => ({ ...b, habits }))); },
    },
  });
}

const EVERY = [30, 45, 60, 90, 120, 180, 240];
const everyText = (n) => (n < 60 ? `${n} min` : `${n / 60} h`);
export function openReminder(store, id) {
  const old = store.book.reminders.find((r) => r.id === id);
  const r = old || m.makeReminder({ from: '18:00' });
  const repeats = r.every > 0;
  const time = (name, label, v) => html`<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" type="time" name="${name}" value="${v}" required></div>`;
  open(html`
    <div class="field"><label for="f-text">Remind me to</label><input id="f-text" name="text" maxlength="80" autocomplete="off" value="${r.text}" placeholder="stretch"></div>
    ${!r.sleep && html`<div class="acts" style="justify-content:flex-start"><button type="button" class="pick" data-do="once">once a day${raw(loop('once'))}</button><button type="button" class="pick" data-do="many">all day${raw(loop('many'))}</button></div>`}
    <div class="field"><label for="f-from" id="l-from"></label><input id="f-from" type="time" name="from" value="${r.from}" required></div>
    ${!r.sleep && html`<div id="many">${time('to', 'Until', r.to)}<div class="field"><span class="label">Every</span>${stepper('every', repeats ? r.every : 120, everyText(repeats ? r.every : 120))}</div></div>`}
    ${r.sleep > 0 && html`<div class="field"><span class="label">Hours of sleep</span>${stepper('sleep', r.sleep)}</div>`}
    <div class="acts">${old ? html`<button type="button" class="link" data-do="drop">Remove</button>` : html`<button type="button" class="link" data-do="never">Never mind</button>`}${main('Save')}</div>`, {
    submit(f, form) {
      if (!f.text.trim()) { toast('What should I remind you about?'); form.elements.text.focus(); return false; }
      if (!f.from || (many && !f.to)) { toast('Pick a time.'); return false; }
      store.change((b) => m.putReminder(b, { ...r, ...f, on: old ? r.on : true, every: many ? f.every : 0 }));
    },
    act: {
      ...stepping({ every: { values: EVERY, show: everyText }, sleep: { values: upTo(4, 12) } }),
      once: () => mode(false), many: () => mode(true), never: closeSlip,
      drop() { const { reminders } = store.book; store.change((b) => m.dropReminder(b, id)); closeSlip(); toast(`Removed “${r.text}”.`, () => store.change((b) => ({ ...b, reminders }))); },
    },
  });
  let many = repeats;
  function mode(on) {
    many = on;
    $('#l-from').textContent = on ? 'From' : 'At';
    if (r.sleep) return;
    $('#many').hidden = !on;
    for (const [name, sel] of [['once', !on], ['many', on]]) { const b = $(`[data-do=${name}]`, slip()); b.setAttribute('aria-pressed', sel); $('svg', b).style.opacity = sel ? 1 : 0; }
  }
  mode(many);
}

export function openSticker(book, key, swap) {
  const a = animal(book.days[key].animal);
  open(html`<div class="portrait">${raw(drawAnimal(a, { happy: true }))}<h2>${a.name}</h2><p class="note">${longDate(key)}</p></div>
    <div class="acts">${swap ? html`<button type="button" class="link" data-do="swap">Get another</button>` : html`<span></span>`}${main('Close')}</div>`, { act: { swap } });
}

export function openUpdate({ version, notes }) {
  open(html`<h2 tabindex="-1" autofocus>There’s a new KISS</h2>
    ${notes.length > 0 && html`<ul class="news">${notes.map((n) => html`<li>${n}</li>`)}</ul>`}
    <p class="note">Tap Get it, then open the file when it’s downloaded. Your book stays as it is.</p>
    <div class="acts stay"><button type="submit" class="link">Later</button><a class="main" href="${downloadUrl(version)}" target="_blank" rel="noopener">Get it${raw(loop('get'))}</a></div>`);
}

export function openCopy(store) {
  const el = open(html`
    <h2>Save a copy</h2>
    <p class="note">Copy your book, then paste it into a note or a message to yourself.</p>
    <textarea readonly id="out" class="sr" tabindex="-1" aria-hidden="true">${JSON.stringify(store.book)}</textarea>
    <div class="acts"><button type="button" class="link" data-do="copy">Copy my book</button></div>
    <h2>Use a saved copy</h2>
    <textarea id="in" aria-label="Paste a copy here" placeholder="paste your copy here"></textarea>
    <p class="note">It takes the place of the book on this phone or computer.</p>
    <div class="acts"><button type="button" class="link" data-do="restore">Use this copy</button>${main('Close')}</div>`, {
    act: {
      async copy() {
        const out = $('#out', el);
        try { await navigator.clipboard.writeText(out.value); } catch { out.select(); document.execCommand('copy'); }
        toast('Copied. Now paste it somewhere safe.');
      },
      restore() {
        let next = null;
        try { next = m.normalize(JSON.parse($('#in', el).value)); } catch { /* not JSON: handled below */ }
        if (!next) return toast('That doesn’t look like a copy of your book.');
        store.change(() => next);
        closeSlip();
        toast('Your book is back.');
      },
    },
  });
}
