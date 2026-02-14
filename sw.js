const CACHE_NAME = "focus-offline-v1"; // Updated cache name for "True Offline" reboot

// STRICTLY LOCAL ASSETS - No external dependencies
const ASSETS = [
    "/",
    "/index.html",
    "/styles.css",
    "/settings.html",
    "/app.js",
    "/offline.html"
];

// Install: Cache everything or fail
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log("[Service Worker] Caching all local assets");
            return cache.addAll(ASSETS);
        })
    );
    self.skipWaiting();
});

// Activate: Delete old caches immediately
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(k => k !== CACHE_NAME)
                    .map(k => {
                        console.log("[Service Worker] Removing old cache:", k);
                        return caches.delete(k);
                    })
            )
        )
    );
    self.clients.claim();
});

// Fetch: Cache First Strategy with Offline Fallback
self.addEventListener("fetch", event => {
    const url = new URL(event.request.url);

    // API Handling (Network First, then Cache, then Fallback if applicable)
    // Even though we don't have local API, if Groq was used, this pattern protects it.
    if (url.pathname.includes('/api/')) {
        event.respondWith(
            fetch(event.request)
                .then(res => {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                    return res;
                })
                .catch(() => caches.match(event.request))
        );
        return;
    }

    // Static Assets & Navigation: Cache First
    event.respondWith(
        caches.match(event.request).then(cached => {
            if (cached) {
                return cached;
            }
            // Network fallback
            return fetch(event.request)
                .catch(() => {
                    // Start of Offline Page Logic
                    if (event.request.mode === 'navigate') {
                        return caches.match("/offline.html");
                    }
                });
        })
    );
});
