// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-882334a4da'
const FILES = ["./","./assets/ChartWheel-C2b3cvtn.js","./assets/DownloadMenu-BEhL4l2g.js","./assets/FloorPlan-C7JyRwSo.js","./assets/Report-BfowmUWh.js","./assets/Report-CaM6bUGW.js","./assets/Vastu-CWCUlCb2.js","./assets/WesternTab-BRwowzOP.js","./assets/booklet-CYqELyMg.css","./assets/docx-BlQR17_J.js","./assets/engine.worker-DId3SXuw.js","./assets/fonts-3XYfUin8.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/host-Bjnnnr_h.js","./assets/index-CBFAhQFN.js","./assets/index-DKuhsWGn.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/plot-DAc81gQa.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report--24FOeYx.js","./assets/svg-CjQdqWbx.js","./assets/tables-CQ3Pv5aI.js","./assets/types-hl_ERvUh.js","./assets/wheelSvg-DbD9zU-Q.js","./assets/xlsx-CRCf-MDx.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
