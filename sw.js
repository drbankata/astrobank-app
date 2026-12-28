// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-80930d4674'
const FILES = ["./","./assets/ChartWheel-Dun0R6CS.js","./assets/DownloadMenu-CiafPUOY.js","./assets/FloorPlan-CqcU1AVX.js","./assets/LearnCard-DpitotKY.js","./assets/ModuleCards-ket6M0yO.js","./assets/Numerology-DEsM_0DT.js","./assets/Palm-CY1A360L.js","./assets/Report-DXLsklDT.js","./assets/Report-dSyc0GLi.js","./assets/Report-pzVg5N_W.js","./assets/Report-xSK_xXMS.js","./assets/Today-Dkkp8DWZ.js","./assets/Vastu-BQy1vYvC.js","./assets/WesternTab-Bc3OJFcU.js","./assets/all-outputs-Cn4Q1sIk.js","./assets/ask-BMIfGUG3.js","./assets/ask-BsuBK0h6.js","./assets/booklet-DbofmBcZ.css","./assets/chart-general-DoHbi0-i.js","./assets/docx-Cl3bwMHi.js","./assets/engine.worker-6JsPTgOY.js","./assets/fonts-DHgHTpIe.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/glance-UOZaRwo6.js","./assets/glossary-Dd57VVx2.js","./assets/host-BDIytW2x.js","./assets/image-CELOkx3o.js","./assets/index-CGekb8fe.js","./assets/index-DGdI-Z5g.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/numbers-card-CuvfPJyY.js","./assets/planCanvas-CyY6aqSX.js","./assets/planets-l8b9NrN6.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-Ds1FIgNT.js","./assets/report-DyswlL3L.js","./assets/report-NDNkBIai.js","./assets/svg-BgQQp9Td.js","./assets/tables-CQ3Pv5aI.js","./assets/tools-C3jbMZ7a.js","./assets/types-hl_ERvUh.js","./assets/useAsk-BX7U1273.js","./assets/wheelSvg-CYH1jWwf.js","./assets/xlsx-CuQ2PEL7.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
