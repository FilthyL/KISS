// The three quieter pages: the month so far, the stickers, the reminders.
import * as m from '../model.js';
import { wakeTime } from '../reminders.js';
import { html, raw, monthName, niceTime, shortDate } from '../ui/dom.js';
import { arrow, box, dots, half, kiss, loop } from '../ui/ink.js';
import { animal, drawAnimal, title } from '../ui/animals.js';

export function monthView(book, { month, now }) {
  const rows = m.monthOf(book, month, now), n = m.daysInMonth(month), current = month.slice(0, 7) === now.slice(0, 7);
  const today = current ? m.dateOf(now).getDate() : 0;
  const mark = (h, c, i) => {
    if (c === null) return html`<i class="${i + 1 === today ? 'now' : ''}"></i>`;
    return html`<i class="${c ? '' : 'blank'} ${i + 1 === today ? 'now' : ''}">${c >= h.times ? raw(kiss(`${month}${h.id}${i}`)) : c > 0 && raw(half(`${month}${h.id}${i}`))}</i>`;
  };
  return html`
  <header class="head">
    <h1>${monthName(month).replace(/\s*\d{4}\s*/, ' ')}</h1>
    <p class="sub">
      <button class="turn" data-act="turn-month" data-by="-1" aria-label="The month before" ${month.slice(0, 7) <= book.started.slice(0, 7) && raw('disabled')}>${raw(arrow(-1))}</button>
      <span>${month.slice(0, 4)}</span>
      <button class="turn" data-act="turn-month" data-by="1" aria-label="The month after" ${current && raw('disabled')}>${raw(arrow(1))}</button>
      <span class="note">x = a day you did it</span>
    </p>
  </header>
  <div class="ruled"><div class="log">
    <div class="days numbers" style="--n:${n}" aria-hidden="true">${Array.from({ length: n }, (_, i) => html`<i class="${i + 1 === today ? 'now' : ''}" style="font-style:normal">${(i + 1) % 5 === 0 || i === 0 ? i + 1 : ''}</i>`)}</div>
    ${rows.length ? rows.map(({ habit: h, days, full }) => html`<section>
      <h2 class="name"><span>${h.name}</span><span>${full} ${full === 1 ? 'day' : 'days'}</span></h2>
      <div class="days" style="--n:${n}" aria-hidden="true">${days.map((c, i) => mark(h, c, i))}</div></section>`) : html`<p class="note">Nothing written this month.</p>`}
  </div></div>`;
}

export function stickersView(book, { now }) {
  const all = Object.entries(book.days).filter(([k, d]) => d.animal !== undefined && k <= now).sort(([a], [b]) => (a < b ? 1 : -1));
  return html`
  <header class="head"><h1>Stickers</h1><p class="note">You get a new animal every day you open KISS. ${all.length} so far.</p></header>
  <div class="ruled wide"><div class="sheet">${all.map(([k, d]) => {
    const a = animal(d.animal);
    return html`<button data-act="sticker" data-key="${k}" style="--tilt:${a.tilt}deg" aria-label="${title(a)}, ${shortDate(k)}">${raw(drawAnimal(a, { happy: m.pageDone(book, k) }))}<span>${shortDate(k)}</span></button>`;
  })}</div></div>`;
}

const span = (min) => (min % 60 ? (min < 60 ? `${min} minutes` : `${Math.floor(min / 60)} h ${min % 60} min`) : min === 60 ? 'hour' : `${min / 60} hours`);
export const whenText = (r) => (r.every ? `every ${span(r.every)}, ${niceTime(r.from)} to ${niceTime(r.to)}` : r.sleep ? `${niceTime(r.from)}, for ${r.sleep} hours, up at ${niceTime(wakeTime(r))}` : niceTime(r.from));

export function remindersView(book, { permission, app, update }) {
  const ask = {
    prompt: html`<p class="note">Reminders are off.</p><p><button class="main" data-act="allow">Turn them on${raw(loop('allow'))}</button></p>`,
    denied: html`<p class="note">Notifications are blocked. Turn them on for KISS in your ${app ? 'phone’s app settings' : 'browser’s site settings'}.</p>`,
    none: html`<p class="note">This browser can’t show notifications. On an iPhone, add KISS to your home screen first.</p>`,
  }[permission];
  return html`
  <header class="head"><h1>Reminders</h1><p class="note">Tap a box to turn one on or off. Tap the words to change it.</p></header>
  <div class="ruled margin">
    <ul>${book.reminders.map((r) => html`<li class="row ${r.on ? '' : 'off'}">
      <span class="boxes"><button class="tick" data-act="ring" data-id="${r.id}" aria-pressed="${String(r.on)}" aria-label="${r.text}">${raw(box(r.id))}${r.on && raw(kiss(r.id))}</button></span>
      <button class="say" data-act="edit-reminder" data-id="${r.id}" tabindex="-1"><span>${r.text}</span><span class="note">${whenText(r)}</span></button>
      <button class="more" data-act="edit-reminder" data-id="${r.id}" aria-label="Change ${r.text}">${raw(dots())}</button></li>`)}</ul>
    <button class="write" style="width:100%" data-act="edit-reminder"><span class="plus" aria-hidden="true">+</span><span style="padding-left:12px;color:var(--print)">another reminder…</span></button>
    <div style="padding:var(--l) 18px 0 calc(var(--margin) + 12px)">
      ${update && html`<p><button class="link" data-act="update">Get the new KISS</button></p>`}
      ${ask}
      ${!app && permission === 'granted' && html`<p class="note">Keep KISS open to get these. The Android app reminds you even when it’s closed.</p>`}
      <p><button class="link" data-act="sound">Turn pen sounds ${book.sound ? 'off' : 'on'}</button></p>
      <p class="note">Only you can see your book.</p>
      <p><button class="link" data-act="copy">Back up my book</button></p>
    </div>
  </div>`;
}
