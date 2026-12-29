// Daily reminders. They ring at the same times every day whatever is or isn't
// ticked: nothing here looks at the page, so nothing can nag about a miss.
//
// On Android the phone's own alarm clock rings them, even with the app closed.
// In a browser they can only ring while the book is open.

const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const DAY = 1440;
const clock = (m) => ({ hour: Math.floor((m % DAY) / 60), minute: m % 60 });
const show = (m) => { const { hour, minute } = clock(m); return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`; };

export const wakeTime = (r) => show(mins(r.from) + r.sleep * 60);

// The times of day a reminder rings, as minutes after midnight.
export function ringsAt(r) {
  const from = mins(r.from);
  if (!r.every) return [from];
  const span = (mins(r.to) - from + DAY) % DAY; // "22:00 to 02:00" runs past midnight
  return Array.from({ length: Math.floor(span / r.every) + 1 }, (_, i) => (from + i * r.every) % DAY);
}

// Every ring of every reminder that's on. ids are 1, 2, 3… as Android wants numbers.
export function plan(reminders, format = (t) => t) {
  return reminders.filter((r) => r.on).flatMap((r) => ringsAt(r).map((m) => ({
    ...clock(m), title: r.text, body: r.sleep ? `${r.sleep} hours, up at ${format(wakeTime(r))}.` : '',
  }))).map((n, i) => ({ id: i + 1, ...n }));
}

// ---------- ringing ----------
const native = () => globalThis.Capacitor?.Plugins?.LocalNotifications;
export const isApp = () => !!native();

// 'granted', 'denied', 'prompt' or 'none' (this browser has no notifications)
export async function permission() {
  if (native()) { const p = (await native().checkPermissions()).display; return p.startsWith('prompt') ? 'prompt' : p; }
  if (!('Notification' in globalThis)) return 'none';
  return Notification.permission === 'default' ? 'prompt' : Notification.permission;
}
export async function askPermission() {
  if (native()) await native().requestPermissions();
  else if ('Notification' in globalThis) await Notification.requestPermission();
  return permission();
}

let queue = Promise.resolve();
let timer = 0;
export function schedule(reminders, format) {
  const rings = plan(reminders, format);
  if (native()) return (queue = queue.then(() => scheduleNative(rings)).catch((e) => console.warn('Reminders:', e)));
  clearTimeout(timer);
  ringWhileOpen(rings);
  return queue;
}

async function scheduleNative(rings) {
  const LN = native();
  const { notifications } = await LN.getPending();
  if (notifications.length) await LN.cancel({ notifications: notifications.map(({ id }) => ({ id })) });
  if (!rings.length || (await permission()) !== 'granted') return;
  await LN.createChannel({ id: 'daily', name: 'Daily reminders', importance: 4, visibility: 0 });
  await LN.schedule({
    notifications: rings.map(({ id, hour, minute, title, body }) => ({
      // Android only allows a white shape on one colour for the small icon, so the logo itself is the large one.
      id, title, body, channelId: 'daily', smallIcon: 'ic_stat_kiss', iconColor: '#1f2a4d', largeIcon: 'logo',
      schedule: { on: { hour, minute, second: 0 }, allowWhileIdle: true },
    })),
  });
}

function ringWhileOpen(rings) {
  const now = new Date();
  const next = 60000 - (now.getSeconds() * 1000 + now.getMilliseconds());
  timer = setTimeout(async () => {
    const t = new Date();
    ringWhileOpen(rings);
    if ((await permission()) !== 'granted') return;
    for (const r of rings.filter((x) => x.hour === t.getHours() && x.minute === t.getMinutes())) {
      const options = { body: r.body, icon: 'icons/icon-192.png', tag: `kiss-${r.id}` };
      const sw = await navigator.serviceWorker?.getRegistration();
      if (sw) sw.showNotification(r.title, options); else new Notification(r.title, options);
    }
  }, next + 50);
}
