// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-6949e66ba1'
const FILES = ["./","./assets/ChartWheel-B-cEzH2u.js","./assets/DownloadMenu-Bjeh02oG.js","./assets/FloorPlan-CGqPZSQR.js","./assets/LearnCard-BN7g-mAk.js","./assets/ModuleCards-Cf7Tn5vC.js","./assets/Numerology-DJLV4M5u.js","./assets/Palm-CVnoxkNh.js","./assets/Report-C-qD0G8T.js","./assets/Report-CDXOEJEN.js","./assets/Report-Cf8PJdf3.js","./assets/Report-DFS_CyhZ.js","./assets/Today-C_EtiVh7.js","./assets/Vastu-DcJ0Q0jW.js","./assets/WesternTab-CPg5X5Vr.js","./assets/all-outputs-z7AWLhsb.js","./assets/ask-DAA0D19X.js","./assets/ask-vD_Z8vPL.js","./assets/booklet-DbofmBcZ.css","./assets/chart-general-B5iMcfLz.js","./assets/docx-CA34dxOY.js","./assets/engine.worker-C4UyqXWZ.js","./assets/fonts-DWBSf4UH.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/glance-4OlvlZrM.js","./assets/glossary-CejPSTpD.js","./assets/host-DSDFB2HD.js","./assets/image-MCVm3XJm.js","./assets/index-D8CsJZ4F.js","./assets/index-bin7xgzc.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/numbers-card-Bg6jFGpv.js","./assets/planCanvas-CyY6aqSX.js","./assets/planets-C_3fIezD.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-BbjpxPq0.js","./assets/report-BtNlM8kX.js","./assets/report-D9tU-YU4.js","./assets/svg-DbCjPoeU.js","./assets/tables-CQ3Pv5aI.js","./assets/tools-HO-A1Pjv.js","./assets/types-hl_ERvUh.js","./assets/useAsk-C_6ybcdm.js","./assets/wheelSvg-CZtIcv8o.js","./assets/xlsx-QLBarczX.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
