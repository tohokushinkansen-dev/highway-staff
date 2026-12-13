/**
 * 高速道路 運転時刻表（電子スタフ） Ver 0.80 Service Worker
 * 静的アセットの事前キャッシュ＆オフラインフォールバック
 */
const CACHE_NAME = 'hwy-staff-v080-cache-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './routes_db.js',
  './manifest.json'
];
const OPTIONAL_ASSETS = [
  './DiaPro-Regular.woff',
  './DiaPro-Bold.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      try {
        await cache.addAll(CORE_ASSETS);
      } catch (err) {
        console.warn('Core cache partial error:', err);
      }
      // 任意フォント等は存在する場合のみベストエフォートでキャッシュ
      await Promise.all(
        OPTIONAL_ASSETS.map(async (url) => {
          try {
            const res = await fetch(url);
            if (res.ok) await cache.put(url, res);
          } catch (_) {}
        })
      );
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);

  // 同一オリジンまたはCDNリソースに対して Cache-First + Network更新（Stale-While-Revalidate風）
  if (reqUrl.origin === self.location.origin || reqUrl.hostname.includes('cdn.tailwindcss.com')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});