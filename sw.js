// AstroBank service worker. The build replaces the two placeholders (see scripts/sw-plugin.mjs).
const CACHE = 'astrobank-1.0.0-f291e03929'
const FILES = ["./","./assets/ChartWheel-Bv9uuvIn.js","./assets/DownloadMenu-BDeaEBID.js","./assets/FloorPlan-BNnwmHeP.js","./assets/LearnCard-y0kq0kA-.js","./assets/ModuleCards-Byq_hP9w.js","./assets/Numerology-Dri3Am0h.js","./assets/Palm-BbZkhWWs.js","./assets/Report-DEwpiCjq.js","./assets/Report-DUaj26mg.js","./assets/Report-DZjXr-L_.js","./assets/Report-LPFLYNa3.js","./assets/Today-qne2E3wU.js","./assets/Vastu-C1gsO4aZ.js","./assets/WesternTab-DAUpFQPf.js","./assets/all-outputs-BvTLrRl6.js","./assets/ask-Dbs8YKik.js","./assets/ask-sUYHH4bH.js","./assets/booklet-DbofmBcZ.css","./assets/chart-general-26yqx7Br.js","./assets/docx-C4jJmlqh.js","./assets/engine.worker-D3wID_Q6.js","./assets/fonts-CJp9EdPv.js","./assets/fonts-inline-B5GlSQ6g.js","./assets/glance-DxtgW_lE.js","./assets/glossary-BY6-PL3Z.js","./assets/host-DpZmEFzy.js","./assets/image-DuEy2NlJ.js","./assets/index-CgtEk-PC.js","./assets/index-DGdI-Z5g.css","./assets/instrument-serif-latin-400-italic-DKMiL14s.woff2","./assets/noto-sans-devanagari-devanagari-400-normal-BlDd6KY1.woff2","./assets/noto-sans-devanagari-devanagari-600-normal-BeyktMLo.woff2","./assets/numbers-card-DU-WFUG0.js","./assets/planCanvas-CyY6aqSX.js","./assets/planets-DZAlwT94.js","./assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2","./assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2","./assets/report-BLB7nuvp.js","./assets/report-DLXHp6Vj.js","./assets/report-jNvieiJE.js","./assets/svg-C75TKCXz.js","./assets/tables-CQ3Pv5aI.js","./assets/tools-VL9fxjis.js","./assets/types-hl_ERvUh.js","./assets/useAsk-BVVXUpku.js","./assets/wheelSvg-Dl4zYWuq.js","./assets/xlsx-Ct010Z_r.js","./icons/favicon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/og.png","./index.html","./manifest.webmanifest","./robots.txt"]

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
