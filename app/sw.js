/* Nafas patient app service worker: offline shell + push notifications. */
const CACHE = 'nafas-app-v1';
const SHELL = ['./', './manifest.webmanifest', './icons/icon-192.png', './icons/badge-96.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.pathname.includes('/api/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put('./', c)); return res; })
      .catch(() => caches.match('./')));
  }
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'نَفَس';
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, {
      body: d.body || '',
      icon: './icons/icon-192.png',
      badge: './icons/badge-96.png',
      tag: d.tag || 'nafas',
      renotify: true,
      dir: d.lang === 'en' ? 'ltr' : 'rtl',
      lang: d.lang || 'ar',
      data: { url: d.url || './' }
    }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => ws.forEach(w => w.postMessage({ type: 'nafas-push' })))
  ]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) {
      if (w.url.startsWith(self.registration.scope) && 'focus' in w) { w.postMessage({ type: 'nafas-push' }); return w.focus(); }
    }
    return self.clients.openWindow(target);
  }));
});
