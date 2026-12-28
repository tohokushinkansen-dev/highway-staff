/**
 * 高速道路 運転時刻表（電子スタフ） Service Worker
 * Version: 0.82
 *
 * 【キャッシュ戦略】
 *   - 必須アセット（index.html / routes_db.js / manifest.json）:
 *       Network First（オンライン時は最新版を優先取得してキャッシュ更新、
 *       トンネルや山間部などの圏外・オフライン時はキャッシュへフォールバック）
 *   - 任意アセット（DiaPro フォント等）:
 *       Cache First（未配置でも install を失敗させない安全設計）
 *   - 旧バージョンのキャッシュ（v080 / v080a / v081 等）は activate 時に自動削除
 */

const CACHE_NAME = 'highway-staff-v082';

// 必須キャッシュ対象（GitHub Pages ルート相対パス）
const CORE_ASSETS = [
  './',
  './index.html',
  './routes_db.js',
  './manifest.json'
];

// 任意キャッシュ対象（未配置でもエラーにしない）
const OPTIONAL_ASSETS = [
  './DiaPro-Regular.woff',
  './DiaPro-Regular.ttf',
  './DiaPro-Bold.ttf'
];

// インストール時：必須・任意アセットを安全に事前キャッシュ
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        // 必須アセットのキャッシュ
        await Promise.allSettled(
          CORE_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
          )
        );
        // 任意アセット（フォント等）のキャッシュ
        await Promise.allSettled(
          OPTIONAL_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
          )
        );
      } catch (err) {
        // キャッシュ初期化失敗時もインストール自体は継続
      } finally {
        await self.skipWaiting();
      }
    })()
  );
});

// アクティベート時：旧バージョンのキャッシュを削除し即時制御開始
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key.startsWith('highway-staff-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        );
      } catch (err) {
        // 削除失敗時はスキップ
      } finally {
        await self.clients.claim();
      }
    })()
  );
});

// フェッチ時：同一オリジン GET リクエストに対してオフライン対応
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // 外部CDN（Tailwind等）は通常ネットワーク優先＋失敗時キャッシュ参照
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // フォントファイルは Cache First
  const isFont = /\.(woff2?|ttf|otf)$/i.test(url.pathname);
  if (isFont) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // HTML / JS / JSON 等は Network First（圏外時はキャッシュへフォールバック）
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        // ナビゲーション要求時は index.html へフォールバック
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      })
  );
});