// Redraws every picture in the repo from the app itself and icons/logo.svg:
// the icons, the banner, the social card and the README screenshots.
//   node tools/pictures.mjs      (needs Playwright with Chromium)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import * as m from '../js/model.js';
import { freshSeed, animal } from '../js/ui/animals.js';
import { rng } from '../js/ui/ink.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  try { const body = await readFile(join(root, path === '/' ? 'index.html' : path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'text/html' }).end(body); } catch { res.writeHead(404).end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();

// ---------- icons ----------
const logo = await readFile(join(root, 'icons/logo.svg'), 'utf8');
const markOnly = logo.replace(/<rect[^>]*>/, '');
async function picture(file, width, height, body, transparent = false) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url + 'fonts/OFL.txt');
  await page.setContent(`<style>@font-face{font-family:K;src:url(${url}fonts/zen-kurenaido-latin-400-normal.woff2)}*{margin:0}body{overflow:hidden;font-family:K;color:#1f2a4d}svg{display:block}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(root, file), omitBackground: transparent });
  await page.close();
}
const tile = (px, scale = 1, svg = logo) => `<div style="width:${px}px;height:${px}px;background:${svg === logo ? '#fefefc' : 'none'};display:grid;place-items:center"><div style="width:${px * scale}px">${svg}</div></div>`;
const rounded = (px) => `<div style="border-radius:22%;overflow:hidden;box-shadow:inset 0 0 0 ${px / 100}px #d8e6f1;width:${px}px">${logo}</div>`;
await picture('icons/icon-192.png', 192, 192, rounded(192), true);
await picture('icons/icon-512.png', 512, 512, rounded(512), true);
await picture('icons/icon-1024.png', 1024, 1024, tile(1024));
await picture('icons/apple-touch-icon.png', 180, 180, tile(180));
// Maskable and Android icons get cropped to a circle, so the mark is smaller and the rules run past the edge.
const small = logo.replace('<g id="mark">', '<g id="mark" transform="translate(256 256) scale(.74) translate(-256 -256)">');
await picture('icons/maskable-512.png', 512, 512, tile(512, 1, small));
await picture('icons/android-foreground.png', 432, 432, tile(432, 1, markOnly.replace('<g id="mark">', '<g id="mark" transform="translate(256 256) scale(.56) translate(-256 -256)">').replace('stroke-width="7"', 'stroke-width="5"')), true);

// ---------- a book that's been used for a while ----------
const DAY = '2026-06-18', R = rng(12);
let book = m.newBook(m.shift(DAY, -40));
const note = (name, text) => { const h = book.habits.find((x) => x.name.includes(name)); book = m.editHabit(book, h.id, { note: text }); };
note('Long-term', 'learn to draw hands'); note('Short-term', 'finish the first chapter');
let recent = [];
for (let i = -40; i <= 0; i++) {
  const key = m.shift(DAY, i), seed = freshSeed(recent, R);
  recent = [...recent, seed].slice(-8);
  book = m.setAnimal(book, key, seed);
  book.habits.forEach((h, j) => { const odds = [0.93, 0.95, 0.9, 0.85, 0.6, 0.72, 0.66, 0.6, 0.78][j]; if (i ? R() < odds : j < 4) book = m.setCount(book, key, h.id, i || j !== 3 ? h.times : 1); });
}
const zoo = []; for (let s = 1; zoo.length < 4; s++) { const a = animal(s), want = ['fox', 'capybara', 'frog', 'bunny'][zoo.length]; if (a.kind === want && a.hat && a.hold) zoo.push(s); }

async function open(size, hash = '') {
  const context = await browser.newContext({ ...size, serviceWorkers: 'block', locale: 'en-GB', permissions: ['notifications'] });
  const page = await context.newPage();
  page.on('pageerror', (e) => { throw e; });
  await page.clock.setFixedTime(new Date(`${DAY}T10:20:00`));
  await page.addInitScript((b) => { localStorage.setItem('kiss.v1', b); Object.defineProperty(Notification, 'permission', { value: 'granted' }); }, JSON.stringify(book));
  await page.goto(url + hash);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  return page;
}
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
for (const name of ['today', 'month', 'stickers', 'reminders']) await (await open(phone, `#${name}`)).screenshot({ path: join(root, `docs/${name}-phone.png`) });
await (await open({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 })).screenshot({ path: join(root, 'docs/desktop.png') });

// ---------- banner and social card ----------
const { drawAnimal } = await import('../js/ui/animals.js');
const banner = `<div style="width:1280px;height:640px;position:relative;background:repeating-linear-gradient(#fefefc 0 77px,#c6e0f3 77px 80px)">
  <div style="position:absolute;left:120px;top:120px;width:300px">${markOnly.replace(/<g id="rules".*?<\/g>/s, '')}</div>
  <h1 style="position:absolute;left:452px;top:170px;font-weight:400;font-size:220px;line-height:240px;-webkit-text-stroke:3px">KISS</h1>
  <p style="position:absolute;left:462px;top:400px;font-size:44px;line-height:80px;-webkit-text-stroke:.6px">keep it simple, stupid.</p>
  ${zoo.map((s, i) => `<div style="position:absolute;width:${[190, 170, 170, 180][i]}px;left:${[960, 1080, 96, 262][i]}px;top:${[60, 392, 430, 440][i]}px;transform:rotate(${[6, -5, -6, 5][i]}deg)">${drawAnimal(animal(s), { happy: i === 0 })}</div>`).join('')}
</div>`;
await picture('docs/banner.png', 1280, 640, banner);
await picture('icons/social.png', 1280, 640, banner);
await browser.close();
server.close();
