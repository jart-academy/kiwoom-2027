// 오프라인에서도 열리도록 앱 파일을 저장해 둡니다.
// 파일을 고친 뒤 배포할 때는 VERSION 숫자를 올려 주세요.
const VERSION = 'v18';
const CACHE = `heroes2027-${VERSION}`;
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './games.js', './schedule.js', './store.js', './config.js',
  './manifest.webmanifest', './icons/favicon-64.png', './icons/emblem.png', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  ...['kia', 'lg', 'doosan', 'ssg', 'nc', 'lotte', 'hanwha', 'kt', 'samsung'].map(t => `./icons/teams/${t}.svg`),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('heroes2027-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 네트워크 우선(최신 경기 결과), 오프라인이면 저장본
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
