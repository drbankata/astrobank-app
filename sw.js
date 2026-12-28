// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-3e51bdfe50'
const FILES = ["./","./assets/ChartWheel-B85H8FhF.js","./assets/DownloadMenu-DzCRxpAC.js","./assets/FloorPlan-DI4LeW-d.js","./assets/LearnCard-DdH4Lp3t.js","./assets/ModuleCards-Bm7yyVWv.js","./assets/Numerology-DhpCA_HX.js","./assets/Palm-CkZZb5I4.js","./assets/Report-BJk3a-a_.js","./assets/Report-D3LAMOp-.js","./assets/Report-cIluThOR.js","./assets/Report-i-3R3Yxs.js","./assets/Today-BSQLUhio.js","./assets/Vastu-BT2Qqnw6.js","./assets/WesternTab-BhRhvxxo.js","./assets/all-outputs-X2irajy1.js","./assets/ask-gNSpW4D1.js","./assets/ask-il_3mJeL.js","./assets/booklet-DbofmBcZ.css","./assets/chart-general-CadK3N-A.js","./assets/docx-CHfAZ7yF.js","./assets/engine.worker-Bxn2paJ5.js","./assets/fonts-CLD34HP4.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/glance-Bi-SAWCl.js","./assets/glossary-Bg0UBASh.js","./assets/host-5SY0ZU3W.js","./assets/image-BRGUiGk0.js","./assets/index-BFsOZwAU.js","./assets/index-DGdI-Z5g.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/numbers-card-C2gqu6Sk.js","./assets/planCanvas-CyY6aqSX.js","./assets/planets-C0_yv_6V.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-BPYNOBze.js","./assets/report-CVU3XxBb.js","./assets/report-obWppbY0.js","./assets/svg-BYlqaTbE.js","./assets/tables-CQ3Pv5aI.js","./assets/tools-COA-AS7_.js","./assets/types-hl_ERvUh.js","./assets/useAsk-CR5BjMIQ.js","./assets/wheelSvg-B6Y0aGwF.js","./assets/xlsx-BREGkAuC.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
