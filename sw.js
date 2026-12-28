// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-1e1ff36dd8'
const FILES = ["./","./assets/ChartWheel-BySdK2kn.js","./assets/DownloadMenu-CM14YfVr.js","./assets/FloorPlan-D2FpK-Vo.js","./assets/LearnCard-BPGN5R_u.js","./assets/ModuleCards-CDcMe2-9.js","./assets/Numerology-DAD4SPwc.js","./assets/Palm-DfMJP3ZD.js","./assets/Report--i2jldwX.js","./assets/Report-BnXZTvea.js","./assets/Report-BnpNE1rS.js","./assets/Report-DdqwFVpz.js","./assets/Today-X0hWSVL3.js","./assets/Vastu-DpAemSQD.js","./assets/WesternTab-qpUbQIev.js","./assets/all-outputs-_0sWAjRT.js","./assets/ask-BmX5ZRUv.js","./assets/ask-DvjRvL-y.js","./assets/booklet-DbofmBcZ.css","./assets/chart-general-B7S5Qh4K.js","./assets/docx-DPQVAxnJ.js","./assets/engine.worker-B4ThRyUr.js","./assets/fonts-BaJxXzpN.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/glance-BxZ7doX2.js","./assets/glossary-d5iCeBhi.js","./assets/host-f0gbrZrC.js","./assets/image-ChOtPg1u.js","./assets/index-BasdtZcg.js","./assets/index-CX-rPD4u.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/numbers-card-DdXT5b9H.js","./assets/planCanvas-CyY6aqSX.js","./assets/planets-Bq2DKcQX.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-1s6iIkNC.js","./assets/report-bVS-kpsY.js","./assets/report-qOkiGYJX.js","./assets/svg-BjTwZUOT.js","./assets/tables-CQ3Pv5aI.js","./assets/tools-CRjs2dpX.js","./assets/types-hl_ERvUh.js","./assets/useAsk-CiG_Q4Pl.js","./assets/wheelSvg-CVmqXhdX.js","./assets/xlsx-CgFW6Iyw.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
