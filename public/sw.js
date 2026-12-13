const CACHE = 'proplayer-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('fetch', e => {
  if (e.request.url.includes('/api/tracks') || e.request.destination === 'audio' || e.request.destination === 'video') {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => {
      c.put(e.request, res.clone()); return res;
    }))));
  }
});
