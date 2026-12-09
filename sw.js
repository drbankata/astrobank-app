// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-904a557655'
const FILES = ["./","./assets/ChartWheel-D_yVYhQt.js","./assets/DownloadMenu-BB50BzKL.js","./assets/FloorPlan-B6jPsxGC.js","./assets/LearnCard-BPzHD-Kc.js","./assets/ModuleCards-8IjN3KRn.js","./assets/Numerology-5jijaaQT.js","./assets/Palm-CrwKTlLa.js","./assets/Report-DhILH4rm.js","./assets/Report-Di1F_RTW.js","./assets/Report-DwRfYHC3.js","./assets/Report-RYfpslRV.js","./assets/Today-DTaMKTwT.js","./assets/Vastu-h_fH3TVT.js","./assets/WesternTab-qUsr2BBy.js","./assets/ask-ByzYuE9A.js","./assets/ask-DnV4hnzb.js","./assets/booklet-DbofmBcZ.css","./assets/docx-CttLev-x.js","./assets/engine.worker-CS-xyNK9.js","./assets/fonts-5Oi0XH45.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/glance-BvGEPTOC.js","./assets/glossary-C3cP1_pd.js","./assets/host-ChDcEt2J.js","./assets/image-6fIKiapj.js","./assets/index-CO0RbpGG.css","./assets/index-DaJ9m3J7.js","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/numbers-card-Croc0DP4.js","./assets/planCanvas-CyY6aqSX.js","./assets/planets-OtoZWcqn.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-NWS3n4W8.js","./assets/svg-BNxQs0my.js","./assets/tables-CQ3Pv5aI.js","./assets/tools-Ccm_lWI9.js","./assets/types-hl_ERvUh.js","./assets/useAsk-DcqFOi3-.js","./assets/wheelSvg-VFLC08cL.js","./assets/words-Crcmw21k.js","./assets/xlsx-BIFrQvcp.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
