// ネットなしで起動するためのキャッシュ．内容を更新したら CACHE の番号を上げる
const CACHE = 'sokutei-v1.3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
const OPT = { ignoreSearch: true, ignoreVary: true };

self.addEventListener('install', (e) => {
  // ブラウザの一時保存を通さず，最新のファイルを取りに行く
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    // ページを開くとき：URLの末尾の「/」の有無や「?…」に関係なく，保存したアプリを出す
    e.respondWith(
      caches.match('./index.html', OPT)
        .then((r) => r || caches.match('./', OPT))
        .then((r) => r || fetch(req))
    );
    return;
  }
  e.respondWith(caches.match(req, OPT).then((r) => r || fetch(req)));
});
