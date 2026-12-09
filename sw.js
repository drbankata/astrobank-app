// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-830119c2c9'
const FILES = ["./","./assets/ChartWheel-C8aUfG5j.js","./assets/DownloadMenu-32eQ8j_D.js","./assets/FloorPlan-BfslvUIR.js","./assets/LearnCard-B1BTPvLd.js","./assets/ModuleCards-XYxFxMFt.js","./assets/Numerology-CnEXJFSl.js","./assets/Palm-r8ZRMd94.js","./assets/Report-B3-KzLPg.js","./assets/Report-BcH0GsnA.js","./assets/Report-C4xWbNZ-.js","./assets/Report-DKcDtJiD.js","./assets/Today-B6sL5new.js","./assets/Vastu-Z9iWHkPX.js","./assets/WesternTab-THxWaE1H.js","./assets/ask-BGS9L7p7.js","./assets/ask-DpHGNTsE.js","./assets/booklet-DbofmBcZ.css","./assets/docx-w6wo_F-4.js","./assets/engine.worker-DgJlaNRZ.js","./assets/fonts-DnI5UTEK.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/glance-B1dvfF1V.js","./assets/glossary-CWfTkjl1.js","./assets/host-DEruSTPs.js","./assets/image-DCTxqIbw.js","./assets/index-AsOhkHds.js","./assets/index-CO0RbpGG.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/numbers-card-bcKqVFh8.js","./assets/planCanvas-CyY6aqSX.js","./assets/planets-BuWm8w0q.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-CXQ2ZeEE.js","./assets/svg-DQAdt3jZ.js","./assets/tables-CQ3Pv5aI.js","./assets/tools-DuyQ2u7z.js","./assets/types-hl_ERvUh.js","./assets/useAsk-BdhQqWLz.js","./assets/wheelSvg-BG-BU7vL.js","./assets/words-B9Wouan9.js","./assets/xlsx-DtCZZfwH.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
