// فقط ظاهر اپ ذخیره می‌شود؛ اطلاعات همیشه آنلاین از گوگل‌شیت خوانده و نوشته می‌شود.
const CACHE = 'lilizi-v10';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // درخواست‌های گوگل دست نمی‌خورند
  // اول از شبکه (تا نسخهٔ جدید همیشه برسد)، اگر اینترنت نبود از حافظه
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'})
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
