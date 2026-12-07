// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-2d8148e380'
const FILES = ["./","./assets/ChartWheel-CLALwqR7.js","./assets/DownloadMenu-BhsMM4k3.js","./assets/FloorPlan-C_tuUwxN.js","./assets/Report-B6cIyXSL.js","./assets/Report-fpZz0sGs.js","./assets/Vastu-xmBAZbxm.js","./assets/WesternTab-BtrFb3F_.js","./assets/booklet-CYqELyMg.css","./assets/docx-CEFScBr5.js","./assets/engine.worker-Cd9blHE8.js","./assets/fonts-BFfdnTHk.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/host-CCyG1nsL.js","./assets/index-CV_YcNAl.js","./assets/index-T2_BcwFZ.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/plot-weLTm-1G.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-D5HEsAmA.js","./assets/svg-D70vpqw4.js","./assets/tables-CQ3Pv5aI.js","./assets/types-hl_ERvUh.js","./assets/wheelSvg-Bs2dZ-ka.js","./assets/xlsx-D8EczFZ3.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
