// Order alerts for the owner of TREGU. The push that arrives is empty: no customer, number or price is in it, and the words are the ones below
const TEST = '/alerts/test-until', BOX = 'tregu-alerts';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let test = false;
  try { const c = await caches.open(BOX), t = await c.match(TEST); if (t) { test = Date.now() < Number(await t.text()); await c.delete(TEST); } } catch (err) {}
  await self.registration.showNotification(test ? 'الإشعارات شغالة' : 'طلب من الموقع مستني سعر', {
    body: test ? 'ده إشعار تجربة. أي طلب من الموقع هيوصلك كده.' : 'دوس علشان تفتحه في البرنامج.',
    icon: '/icon-192.png', badge: '/favicon.png', lang: 'ar', dir: 'rtl', tag: test ? 'test' : 'order-' + Date.now(), data: { test }
  });
  if (!test && self.navigator.setAppBadge) try { await self.navigator.setAppBadge(); } catch (err) {}
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const to = e.notification.data && e.notification.data.test ? '/alerts/' : '/alerts/?n=1';
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window' })).find(c => new URL(c.url).pathname.startsWith('/alerts'));
    if (open) { open.postMessage(to); return open.focus(); }
    return self.clients.openWindow(to);
  })());
});
