const CACHE_NAME = 'pictkit-pwa-v2'
const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg?v=peak2',
  '/icons/pwa-192x192.png?v=peak2',
  '/icons/pwa-512x512.png?v=peak2',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  // Only handle same-origin requests; leave AdSense / GA4 / external CDN requests untouched
  if (url.origin !== self.location.origin) return

  // HTML navigations: Network-first with offline cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {})
          }
          return response
        })
        .catch(async () => {
          const cached = await caches.match(request)
          if (cached) return cached
          const fallback = await caches.match('/en')
          return fallback || (await caches.match('/')) || Response.error()
        }),
    )
    return
  }

  // Static assets (_next/static, icons, tools, brand, images, manifest): Stale-while-revalidate
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/tools/') ||
    url.pathname.startsWith('/brand/') ||
    /\.(?:js|css|svg|png|jpg|jpeg|webp|ico|woff2|webmanifest)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request)
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) cache.put(request, response.clone()).catch(() => {})
            return response
          })
          .catch(() => cached)
        return cached || network
      }),
    )
  }
})
