// Today's page (or any earlier one): the list, the line to write on, the animal.
import { IDEAS } from '../config.js';
import * as m from '../model.js';
import { html, raw, weekday, longDate } from '../ui/dom.js';
import { arrow, box, dots, hash, kiss, loop, tally } from '../ui/ink.js';
import { animal, drawAnimal, title } from '../ui/animals.js';
import { sky } from '../ui/sky.js';
import { DONE_LINES, FIRST_LINES, LINES } from '../ui/words.js';

export const lineFor = (key, done, tap = 0) => { const list = done ? DONE_LINES : LINES; return list[(hash(key) + tap) % list.length]; };

function row(book, key, h, fresh) {
  const n = m.countOn(book, key, h), done = n >= h.times, isFresh = fresh?.id === h.id;
  // One or two boxes fit beside the margin. More than that and it's a tally.
  const single = h.times > 2, boxes = single ? 1 : h.times;
  const ticks = Array.from({ length: boxes }, (_, i) => {
    const on = single ? done : i < n, id = `${key}${h.id}${i}`;
    const label = boxes > 1 ? `${h.name}, ${i + 1} of ${boxes}` : h.name;
    return html`<button class="tick" data-act="tick" data-id="${h.id}" data-n="${single ? '' : i + 1}" aria-pressed="${String(on)}" aria-label="${label}">${raw(box(h.id + i))}${on && raw(kiss(id, isFresh && (single || i === n - 1) && fresh.up ? 'fresh' : ''))}</button>`;
  });
  return html`<li class="row ${done ? 'done' : ''} ${done && isFresh && fresh.up ? 'just-done' : ''}">
    <span class="boxes">${ticks}</span>
    <button class="say" data-act="tick" data-id="${h.id}" tabindex="-1"><span class="name">${h.name}</span>${single && html`${n > 0 && raw(tally(n, h.id + key))}<span class="of">${n} of ${h.times}</span>`}${h.note && html`<span class="note">${h.note}</span>`}</button>
    <button class="more" data-act="edit-habit" data-id="${h.id}" aria-label="Change ${h.name}">${raw(dots())}</button></li>`;
}

export const skyView = (date) => { const k = sky(date); return html`<div class="sky" id="sky" data-look="${k.look}" role="img" aria-label="${k.label}" style="${k.style}">${raw(k.svg)}</div>`; };

export function todayView(book, { key, now, fresh, justToday, tap }) {
  const habits = m.habitsOn(book, key), done = m.pageDone(book, key), isToday = key === now;
  const seed = book.days[key]?.animal, a = seed === undefined ? null : animal(seed);
  const have = new Set(habits.map((h) => h.name.toLowerCase()));
  const ideas = IDEAS.filter((i) => !have.has(i.name.toLowerCase())).slice(0, 5);
  const hint = key === book.started && isToday && !done && !tap && FIRST_LINES[Object.keys(book.days[key]?.done || {}).length];
  return html`
  <header class="head">
    <p class="printed">Page <b>${m.pageNumber(book, key)}</b></p>
    <h1>${weekday(key)}</h1>
    <p class="sub">
      <button class="turn" data-act="turn" data-by="-1" aria-label="The day before" ${key <= book.started && raw('disabled')}>${raw(arrow(-1))}</button>
      <span>${longDate(key)}</span>
      <button class="turn" data-act="turn" data-by="1" aria-label="The day after" ${isToday && raw('disabled')}>${raw(arrow(1))}</button>
    </p>
    ${isToday && skyView(new Date())}
    ${a && html`<button class="stuck" data-act="poke" style="--tilt:${a.tilt}deg" aria-label="${title(a)}. Tap to hear something nice.">${raw(drawAnimal(a, { happy: done }))}</button>`}
  </header>
  <div class="ruled margin">
    ${a && html`<p class="finale note">${a.name}: ${hint || lineFor(key, done, tap)}</p>`}
    <ul>${habits.map((h) => row(book, key, h, fresh))}</ul>
    ${isToday && html`<form class="write" id="write">
      <span class="plus" aria-hidden="true">+</span>
      <input name="name" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="add something…" aria-label="Add something to the list">
      <div class="under" id="under" hidden>
        <button type="submit" class="main">Add${raw(loop('Add'))}</button>
        <button type="button" class="pick" data-act="how-often" data-just="" aria-pressed="${String(!justToday)}">every day${!justToday && raw(loop('every'))}</button>
        <button type="button" class="pick" data-act="how-often" data-just="1" aria-pressed="${String(justToday)}">just today${justToday && raw(loop('just'))}</button>
        ${ideas.length > 0 && html`<span class="lead">or one of these:</span>${ideas.map((i) => html`<button type="button" class="link" data-act="idea" data-name="${i.name}">${i.name.toLowerCase()}</button>`)}`}
      </div>
    </form>`}
  </div>`;
}
