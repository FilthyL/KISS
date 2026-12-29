// The one copy of the book. It's kept on this device and nowhere else.
import { STORE_KEY } from './config.js';
import { newBook, normalize, today } from './model.js';

function read() {
  try { return normalize(JSON.parse(localStorage.getItem(STORE_KEY))); } catch { return null; }
}

export function openStore() {
  let book = read() || newBook(today());
  const subs = new Set();
  const tell = () => subs.forEach((f) => f(book));
  // Another tab wrote in the book.
  addEventListener('storage', (e) => { if (e.key === STORE_KEY) { book = read() || book; tell(); } });
  return {
    get book() { return book; },
    subscribe(f) { subs.add(f); },
    // change(fn): fn takes the book and returns the next one.
    change(fn) {
      const next = fn(book);
      if (next === book) return;
      book = next;
      localStorage.setItem(STORE_KEY, JSON.stringify(book));
      tell();
    },
  };
}
