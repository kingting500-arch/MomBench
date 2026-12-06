/* MomBench · 安孕工作台 Service Worker
 * - App shell: stale-while-revalidate (instant offline launch from the home screen)
 * - /audio/weeks/*.mp3: preserves native HTTP Range online (iOS Safari <audio>), falls back to mombench-audio-v1 offline with 206 Range slicing
 * - /api/*: network-first with 4s timeout, falls back to last cached GET (bootstrap, dictionary, meds, milestones…)
 * - Never caches POST/PATCH/PUT (those go through the IndexedDB outbox in the app)
 */
const VERSION = 'mombench-v2.2.0';
const SHELL_CACHE = `${VERSION}-shell`;
const API_CACHE = `${VERSION}-api`;
const AUDIO_CACHE = 'mombench-audio-v1';
const SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/apple-touch-icon.png',
  '/i18n/data-en.json',
  '/i18n/data-zh-HK.json',
  '/art/baby/01_sprout.webp',
  '/art/baby/02_berry.webp',
  '/art/baby/03_cherry.webp',
  '/art/baby/04_kumquat.webp',
  '/art/baby/05_lime.webp',
  '/art/baby/06_lemon.webp',
  '/art/baby/07_avocado.webp',
  '/art/baby/08_mango.webp',
  '/art/baby/09_corn.webp',
  '/art/baby/10_pumpkin.webp',
  '/art/baby/11_pineapple.webp',
  '/art/baby/12_watermelon.webp',
];

async function precacheBuildAssets(cache) {
  // Vite build manifest lists every hashed chunk (incl. lazy offline food dictionary) → full offline launch.
  const res = await fetch('/asset-manifest.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Missing offline asset manifest');
  const { files } = await res.json();
  if (!Array.isArray(files) || !files.length) throw new Error('Empty offline asset manifest');
  await cache.addAll(files);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        cache.addAll(SHELL_URLS).then(() => precacheBuildAssets(cache)),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('mombench-') && !k.startsWith(VERSION) && k !== AUDIO_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

async function serveCachedAudio(request, url) {
  const cache = await caches.open(AUDIO_CACHE);
  const cached =
    (await cache.match(url.pathname, { ignoreVary: true })) ||
    (await cache.match(request.url, { ignoreVary: true })) ||
    (await cache.match(request, { ignoreVary: true }));
  if (!cached) return null;

  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) return cached;

  const buf = await cached.arrayBuffer();
  const total = buf.byteLength;
  const match = /bytes=(\d*)-(\d*)/i.exec(rangeHeader);
  if (!match) return cached;

  let start = match[1] ? Number(match[1]) : 0;
  let end = match[2] ? Number(match[2]) : total - 1;
  if (!match[1] && match[2]) {
    start = Math.max(0, total - Number(match[2]));
    end = total - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= total || start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` },
    });
  }
  end = Math.min(end, total - 1);
  const slice = buf.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(slice.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

async function handleAudioRequest(request, url) {
  const hasRange = request.headers.has('range');
  try {
    // Online: preserve Range headers untouched so iOS Safari <audio> gets native 206 Partial Content.
    const res = await Promise.race([fetch(request), timeout(hasRange ? 8000 : 12000)]);
    if (res && res.status === 206) return res;
    if (res && res.ok) {
      if (!hasRange && res.status === 200) {
        const cache = await caches.open(AUDIO_CACHE);
        cache.put(url.pathname, res.clone()).catch(() => undefined);
      }
      return res;
    }
    const offlineHit = await serveCachedAudio(request, url);
    if (offlineHit) return offlineHit;
    return res;
  } catch {
    const offlineHit = await serveCachedAudio(request, url);
    if (offlineHit) return offlineHit;
    return new Response(null, {
      status: 503,
      headers: { 'X-MomBench-Offline': '1' },
    });
  }
}

async function networkFirstApi(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const res = await Promise.race([fetch(request), timeout(4000)]);
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(request);
    if (hit) return hit;
    return new Response(JSON.stringify({ offline: true, error: 'offline' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', 'X-MomBench-Offline': '1' },
    });
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(SHELL_CACHE);
  // The same public Vite chunk is fetched with different Origin headers during
  // precache and module loading. Fastify serves Vary: Origin on both responses.
  const pathname = new URL(request.url).pathname;
  const immutableAsset = pathname.startsWith('/assets/') || pathname.startsWith('/art/') || pathname.startsWith('/i18n/');
  const cached = await cache.match(request, { ignoreVary: immutableAsset });
  if (immutableAsset && cached) return cached;
  const network = fetch(request)
    .then((res) => {
      if (res && res.ok && res.type === 'basic') cache.put(request, res.clone());
      return res;
    })
    .catch(() => undefined);
  return cached || (await network) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/ws' || url.pathname.startsWith('/caldav')) return;
  if (url.pathname.startsWith('/api/cert/') || url.pathname === '/iphone.html') return;

  if (url.pathname.startsWith('/audio/weeks/')) {
    event.respondWith(handleAudioRequest(request, url));
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    // Health ping must reflect reality — never answer it from cache.
    if (url.pathname === '/api/health') return;
    event.respondWith(networkFirstApi(request));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await Promise.race([fetch(request), timeout(2500)]);
          const cache = await caches.open(SHELL_CACHE);
          if (res && res.ok) cache.put('/index.html', res.clone());
          return res;
        } catch (e) {
          const cache = await caches.open(SHELL_CACHE);
          return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error();
        }
      })(),
    );
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});
