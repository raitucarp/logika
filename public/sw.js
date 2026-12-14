/*
 * Logika's service worker. GitHub Pages sends `Cache-Control: max-age=600` for every file and offers no
 * way to change it, so the worker decides how long each kind of file lives:
 *
 * - static: `/_next/static/` names carry a hash of their contents, so a stored copy is good forever
 *   (cache first).
 * - media: images, social previews and icons keep their name when the art changes, so the stored copy
 *   shows at once and a fresh one is fetched behind it for the next visit (stale-while-revalidate).
 * - pages: HTML and RSC payloads always come from the network first; the stored copy is for offline.
 *
 * Each cache keeps only its newest entries. Bump VERSION to drop every cache on the next visit.
 */
const VERSION = "v3";

const CACHES = {
  static: { name: `logika-static-${VERSION}`, max: 400 },
  media: { name: `logika-media-${VERSION}`, max: 250 },
  pages: { name: `logika-pages-${VERSION}`, max: 120 },
};

const MEDIA = /^\/(?:images|og|icons)\/|\.(?:webp|jpe?g|png|svg|ico)$/;

const kindOf = ({ pathname }) =>
  pathname.startsWith("/_next/static/") ? "static" : MEDIA.test(pathname) ? "media" : "pages";

// Pages are stored without their query: the RSC request's `_rsc` token changes, its payload does not.
const keyOf = (url, kind) => (kind === "pages" ? url.origin + url.pathname : url.href);

const cached = (kind, key) => caches.match(key, { cacheName: CACHES[kind].name });

/** Drops the oldest entries (keys come back in insertion order) once a cache passes its limit. */
const trim = async (cache, max) => {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
};

const store = async (kind, key, response) => {
  if (response.status !== 200 || response.type !== "basic") return;
  const cache = await caches.open(CACHES[kind].name);
  await cache.put(key, response);
  await trim(cache, CACHES[kind].max);
};

/** Fetches, and keeps a copy once it arrives, without holding the page's response back. */
const fromNetwork = (event, kind, key) => {
  const fetched = fetch(event.request);
  event.waitUntil(fetched.then((response) => store(kind, key, response.clone())).catch(() => {}));
  return fetched;
};

const STRATEGIES = {
  static: (event, kind, key) => cached(kind, key).then((hit) => hit || fromNetwork(event, kind, key)),
  media: (event, kind, key) => {
    const fresh = fromNetwork(event, kind, key);
    fresh.catch(() => {});
    return cached(kind, key).then((hit) => hit || fresh);
  },
  pages: (event, kind, key) =>
    fromNetwork(event, kind, key).catch(() => cached(kind, key).then((hit) => hit || Response.error())),
};

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  const current = new Set(Object.values(CACHES).map(({ name }) => name));
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => !current.has(name)).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Only plain GETs of this site; a ranged request answers with a part (206), which a cache cannot hold.
  if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;
  const kind = kindOf(url);
  event.respondWith(STRATEGIES[kind](event, kind, keyOf(url, kind)));
});
