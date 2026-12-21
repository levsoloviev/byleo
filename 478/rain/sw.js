// 4-7-8 · rain: only for the daily reminder (Leo 2026-12-21). No caching.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('Time for today’s leaf 🍃', {
  body: 'A minute of 4-7-8 is waiting for you.', icon: 'icon478-192.png', badge: 'icon478-192.png', tag: 'daily-478', renotify: true,
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
