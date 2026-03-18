/* 肥森大冒險 - Service Worker */

const CACHE_NAME = 'fat-sam-adventure-v1.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/main.js',
  '/game.js',
  '/ui.js',
  '/audio.js',
  '/manifest.json',
  '/assets/player-head.png',
  '/assets/jump.mp3',
  '/assets/score.mp3',
  '/assets/hit.mp3'
];

// 安裝 Service Worker
self.addEventListener('install', event => {
  console.log('Service Worker 安裝中...');

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('快取檔案:', urlsToCache);
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('所有資源已快取');
        return self.skipWaiting();
      })
  );
});

// 啟動 Service Worker
self.addEventListener('activate', event => {
  console.log('Service Worker 啟動中...');

  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('刪除舊快取:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker 已啟動');
      return self.clients.claim();
    })
  );
});

// 攔截請求
self.addEventListener('fetch', event => {
  // 只處理 GET 請求
  if (event.request.method !== 'GET') return;

  // 對於音訊請求，使用 network-first 策略
  if (event.request.url.includes('.mp3')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // 成功取得網路回應，更新快取
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
          return response;
        })
        .catch(() => {
          // 網路失敗，嘗試從快取取得
          return caches.match(event.request);
        })
    );
    return;
  }

  // 對於其他資源，使用 cache-first 策略
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          // 從快取返回
          return cachedResponse;
        }

        // 不在快取中，從網路取得
        return fetch(event.request)
          .then(networkResponse => {
            // 檢查是否為有效回應
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }

            // 複製回應以存入快取
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return networkResponse;
          })
          .catch(error => {
            console.log('取得資源失敗:', event.request.url, error);
            // 可以返回自訂的離線頁面
            if (event.request.headers.get('accept').includes('text/html')) {
              return caches.match('/index.html');
            }
          });
      })
  );
});

// 後台同步（如果支援）
self.addEventListener('sync', event => {
  if (event.tag === 'sync-highscore') {
    console.log('後台同步高分數');
    event.waitUntil(syncHighScore());
  }
});

// 推送通知（如果支援）
self.addEventListener('push', event => {
  console.log('收到推送通知:', event);

  const options = {
    body: '肥森需要你！快來挑戰更高分數！',
    icon: 'assets/icon-192.png',
    badge: 'assets/icon-192.png',
    vibrate: [100, 50, 100],
    data: {
      url: '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification('肥森大冒險', options)
  );
});

self.addEventListener('notificationclick', event => {
  console.log('通知被點擊');
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then(clientList => {
        for (const client of clientList) {
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
  );
});

// 後台同步高分數的範例函數
function syncHighScore() {
  // 這裡可以實作將高分數同步到伺服器的邏輯
  return Promise.resolve();
}