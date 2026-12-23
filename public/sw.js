// Service worker: lets the installed app open and work offline (e.g. on the flight line).
// Pages: network first, falling back to the cached copy. Built assets (hashed filenames): cache first.
const CACHE = 'cb-calc-v7'
// Paths are relative to this file, so the app works at a site's root or in a sub-folder (GitHub Pages).
const SHELL = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png']
const INDEX = new URL('./index.html', self.location).href

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Only a good, same-origin page may become the offline copy (not a 404/500 or captive-portal page).
          if (res.ok && res.type === 'basic' && !res.redirected) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(INDEX, copy))
          }
          return res
        })
        .catch(() => caches.match(INDEX)),
    )
    return
  }

  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})
