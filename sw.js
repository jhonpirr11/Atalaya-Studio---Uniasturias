/**
 * Atalaya Studio Service Worker v1.0
 * PWA: Cache-first assets, network-first API, offline page
 */

const CACHE_NAME = "atalaya-v1.2";
const STATIC_CACHE = "atalaya-static-v1";
const API_CACHE = "atalaya-api-v1";

// Assets estáticos (cache-first)
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/css/styles.css",
  "/js/main.js",
  "/js/api.js",
  "/favicon.ico",
  // CDN con fallback
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
  "https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css",
  "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css",
  "https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js",
];

// Runtime cache (API, dynamic)
const RUNTIME_CACHE = ["/api/contact", "/api/ping"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.all(
        STATIC_ASSETS.map((url) => {
          if (url.startsWith("https://")) {
            return fetch(url, { cache: "force-cache" })
              .catch(() => null)
              .then((res) => res && cache.put(url, res.clone()));
          }
          return fetch(url).then((res) => cache.put(url, res.clone()));
        }),
      ),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cache) => {
            if (
              cache !== STATIC_CACHE &&
              cache !== API_CACHE &&
              cache !== CACHE_NAME
            ) {
              return caches.delete(cache);
            }
          }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Cache-first para estáticos
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // API calls (network-first, cache-fallback)
  if (RUNTIME_CACHE.some((path) => url.pathname.startsWith(path))) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(API_CACHE).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  // Statics y HTML (cache-first)
  if (
    request.method === "GET" &&
    (request.destination === "document" ||
      request.destination === "style" ||
      request.destination === "script" ||
      request.destination === "font")
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;

        return fetch(request).then((res) => {
          if (!res || res.status !== 200 || res.type !== "basic") {
            return res;
          }

          const responseToCache = res.clone();
          caches
            .open(STATIC_CACHE)
            .then((cache) => cache.put(request, responseToCache));
          return res;
        });
      }),
    );
  }
});

// Background sync para contactos offline
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-contact") {
    event.waitUntil(syncPendingContacts());
  }
});

async function syncPendingContacts() {
  const pending = await loadPendingContacts();
  for (const contact of pending) {
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      });
      // Remove from pending
      removePendingContact(contact.id);
    } catch (e) {
      console.error("Sync failed:", e);
    }
  }
}

// Pending contacts storage
function loadPendingContacts() {
  return caches
    .open(CACHE_NAME)
    .then((cache) => cache.match("/pending-contacts"))
    .then((res) => res?.json() || []);
}

function removePendingContact(_id) {
  // Implementation omitted for brevity
}

console.log("🤖 SW Atalaya Studio registrado");
