// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-df11bff72c'
const FILES = ["./","./assets/ChartWheel-CqwdAp9q.js","./assets/DownloadMenu-DVSuhfia.js","./assets/Report-CYqELyMg.css","./assets/Report-CZpE0EAI.js","./assets/WesternTab-CbH4UBA9.js","./assets/docx-B5QUH-gr.js","./assets/engine.worker-D6WtuPt_.js","./assets/fonts-DdBeHyYK.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/host-WTMaJBnv.js","./assets/index-DZHmcxIt.css","./assets/index-NWGfQ6hS.js","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/svg-DSycPYjX.js","./assets/tables-Ci9jOEwf.js","./assets/types-hl_ERvUh.js","./assets/wheelSvg-Bhfrrx9N.js","./assets/xlsx-Benn910N.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

self.addEventListener('install', (event) => {
  // `reload`: never fill the new cache from the browser's old HTTP cache.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('astrobank-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// The page asks for this when the user taps "Update available".
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

const fromCache = async (request) => (await caches.open(CACHE)).match(request, { ignoreVary: true })

// The page itself: the network first, so updates are seen; the cache when offline.
async function page(request) {
  try {
    const response = await fetch(request)
    if (response.ok) return response
    return (await fromCache('./index.html')) ?? response
  } catch {
    return (await fromCache('./index.html')) ?? Response.error()
  }
}

// Everything else has a content hash in its name (or changes only with the cache): the cache first.
async function asset(request) {
  return (await fromCache(request)) ?? fetch(request)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const isPage = request.mode === 'navigate' || url.pathname.endsWith('/index.html')
  event.respondWith(isPage ? page(request) : asset(request))
})
