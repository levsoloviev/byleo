// 4-7-8 Breath App: only for the daily reminder (Leo 2026-12-21). No offline caching.
// Caring lines instead of one fixed text (Leo 2026-12-22): like a friend, never about how hard the day was.
const DAY = [
  'Drop your shoulders. They’ve been up there all day.', // only from noon
  'Unclench your jaw. Better, isn’t it?',
  'Make yourself a tea. Breathe while it cools.',
  'You look after everyone. Now it’s your turn.',
  'That message can wait a minute. You come first.',
  'Come and sit down. Nothing will fall apart in a minute.',
  'Talk to yourself today the way you’d talk to a friend.',
  'You’re doing more than you give yourself credit for.',
  'Look out of the window for a moment. Then come and breathe.',
];
const EVENING = [ // 18:00 to 5:00
  'Get under the blanket. I’ll do the counting.',
  'Today was a lot. Be nice to yourself tonight.',
  'No more fixing things tonight. Come and rest.',
  'You don’t have to go over it all again tonight.',
  'If sleep doesn’t come, don’t fight it. Just rest.',
  'Tomorrow can look after itself. You look after you.',
  'One minute with me, then put the phone away.',
  'Whatever happened today, you still deserve a quiet minute.',
];
const MISSED = 'Missed a few days? There’s nothing to catch up on.'; // once per break, after 2 full days without a practice
// a tiny note kept on the phone: { last: last practice day (the page writes it), day/eve: next line, told: the break already mentioned }
const NOTE = 'care-478', at = k => new URL('__care/' + k, self.registration.scope).href;
async function get(k) { try { const r = await (await caches.open(NOTE)).match(at(k)); return r ? await r.text() : ''; } catch (e) { return ''; } }
async function put(k, v) { try { await (await caches.open(NOTE)).put(at(k), new Response(String(v))); } catch (e) {} }
async function careLine(now) {
  const d = new Date(now - 4 * 3600e3), last = await get('last'), m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(last); // a day ends at 4 a.m., as in the app
  const gap = m ? Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(+m[1], m[2] - 1, +m[3])) / 864e5) : 0;
  if (gap >= 3 && await get('told') !== last) { await put('told', last); return MISSED; }
  const h = new Date(now).getHours(), eve = h >= 18 || h < 5, set = eve ? EVENING : DAY, k = eve ? 'eve' : 'day';
  let i = (parseInt(await get(k), 10) || 0) % set.length, skip = !eve && i === 0 && h < 12;
  if (skip) i = 1; // "all day" makes no sense in the morning
  await put(k, i + 1);
  return set[i];
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil(careLine(Date.now()).catch(() => DAY[3]).then(body => self.registration.showNotification('A minute for you 🍃', {
  body, icon: 'icon478-192.png', badge: 'icon478-192.png', tag: 'daily-478', renotify: true,
}))));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
