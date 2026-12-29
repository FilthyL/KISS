// Small DOM helpers. `html` escapes every value put into it unless that value
// was itself built with `html` or wrapped in `raw`.
import { dateOf } from '../model.js';

export const $ = (sel, root = document) => root.querySelector(sel);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(String(s));
const show = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(show).join('') : v === false || v == null ? '' : String(v).replace(/[&<>"']/g, (c) => ESC[c]));
export const html = (strings, ...vals) => raw(strings.reduce((out, s, i) => out + show(vals[i - 1]) + s));

const fmt = (o) => { const f = new Intl.DateTimeFormat(undefined, o); return (key) => f.format(dateOf(key)); };
export const weekday = fmt({ weekday: 'long' });
export const longDate = fmt({ day: 'numeric', month: 'long' });
export const shortDate = fmt({ day: 'numeric', month: 'short' });
export const monthName = fmt({ month: 'long', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
export const niceTime = (hhmm) => { const [h, m] = hhmm.split(':'); return timeFmt.format(new Date(2000, 0, 1, h, m)); };

let timer = 0;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { el.hidden = true; }, 3600);
}
