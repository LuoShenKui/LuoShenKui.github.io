// 预缓存核心资源，仅在网络不可用时回退
const CACHE_NAME = 'site-cache-v3';
const PRECACHE_ASSETS = [
  '/',
  // 关键 CSS（根据主题配置 libs.css）
  '/libs/materialize/materialize.min.css',
  '/css/matery.css',
  // 关键 JS（根据主题配置 libs.js）
  '/libs/jquery/jquery.min.js',
  '/js/matery.js',
  // 可选：首屏常用第三方库
  '/libs/aos/aos.js',
  '/libs/lightGallery/js/lightgallery-all.min.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([caches.delete('site-cache-v2'), self.clients.claim()])
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!PRECACHE_ASSETS.includes(path) && req.mode !== 'navigate') return;

  event.respondWith(fetch(req, { cache: req.mode === 'navigate' ? 'no-cache' : 'default' }).catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    return cache.match(PRECACHE_ASSETS.includes(path) ? path : '/');
  }));
});
