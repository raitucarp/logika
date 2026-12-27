/*
 * Logika's service worker. GitHub Pages sends `Cache-Control: max-age=600` for every file and offers no
 * way to change it, so the worker decides how long each kind of file lives:
 *
 * - static: `/_next/static/` names carry a hash of their contents, so a stored copy is good forever
 *   (cache first).
 * - textures: `/images/tekstur/` maps are derived once and never edited in place, so they are cache first
 *   too. Revalidating them sent every 3D scene's maps (0.6 to 6.6 MB) down again on each return visit.
 *   Bump TEXTURES_VERSION whenever a map is derived again under the same name.
 * - media: images, social previews and icons keep their name when the art changes, so the stored copy
 *   shows at once and a fresh one is fetched behind it for the next visit (stale-while-revalidate).
 * - pages: HTML and RSC payloads always come from the network first; the stored copy is for offline.
 *
 * Each cache keeps only its newest entries. Bump VERSION to drop every cache on the next visit.
 */
// v4 drops the v3 media cache, which mixed textures with pictures and kept evicting both.
const VERSION = "v4";
const TEXTURES_VERSION = "1";

/*
 * Limits, counted in files:
 * - textures: the runtime library is 379 full and 378 small AVIF maps plus the paper (about 29 MB), and
 *   /lembar-gaya alone asks for about 194. 800 holds the whole library, so a scene's maps are never
 *   evicted by another scene's; the limit only guards against the library growing.
 * - media: without the textures, the largest sets a reader can browse are the dictionary (122), badges
 *   (100), chapter covers (51), ornaments (42) and the home art (34); 400 keeps them all.
 */
const CACHES = {
  static: { name: `logika-static-${VERSION}`, max: 400 },
  textures: { name: `logika-textures-${VERSION}-${TEXTURES_VERSION}`, max: 800 },
  media: { name: `logika-media-${VERSION}`, max: 400 },
  pages: { name: `logika-pages-${VERSION}`, max: 120 },
};

const MEDIA = /^\/(?:images|og|icons)\/|\.(?:webp|jpe?g|png|svg|ico)$/;

const kindOf = ({ pathname }) => {
  if (pathname.startsWith("/_next/static/")) return "static";
  if (pathname.startsWith("/images/tekstur/")) return "textures";
  return MEDIA.test(pathname) ? "media" : "pages";
};

// Pages are stored without their query: the RSC request's `_rsc` token changes, its payload does not.
const keyOf = (url, kind) => (kind === "pages" ? url.origin + url.pathname : url.href);

const cached = (kind, key) => caches.match(key, { cacheName: CACHES[kind].name });

/** Drops the oldest entries (keys come back in insertion order) once a cache passes its limit. */
const trim = async (cache, max) => {
  const keys = await cache.keys();
  const deleteOldestEntry = (key) => cache.delete(key);
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map(deleteOldestEntry));
};

const store = async (kind, key, response) => {
  if (response.status !== 200 || response.type !== "basic") return;
  const cache = await caches.open(CACHES[kind].name);
  await cache.put(key, response);
  await trim(cache, CACHES[kind].max);
};

const ignoreStoreFailure = () => {};

/** Fetches, and keeps a copy once it arrives, without holding the page's response back. */
const fromNetwork = (event, kind, key) => {
  const fetched = fetch(event.request);
  const storeResponse = (response) => store(kind, key, response.clone());
  event.waitUntil(fetched.then(storeResponse).catch(ignoreStoreFailure));
  return fetched;
};

const answerCachedOrError = (hit) => hit || Response.error();

/** Answers from the cache when it can, and only goes to the network for a file it has never stored. */
const cacheFirst = (event, kind, key) => {
  const preferCachedCopy = (hit) => hit || fromNetwork(event, kind, key);
  return cached(kind, key).then(preferCachedCopy);
};

const STRATEGIES = {
  static: cacheFirst,
  textures: cacheFirst,
  media: (event, kind, key) => {
    const fresh = fromNetwork(event, kind, key);
    fresh.catch(ignoreStoreFailure);
    const preferCachedOverFresh = (hit) => hit || fresh;
    return cached(kind, key).then(preferCachedOverFresh);
  },
  pages: (event, kind, key) => {
    const fallBackToCache = () => cached(kind, key).then(answerCachedOrError);
    return fromNetwork(event, kind, key).catch(fallBackToCache);
  },
};

const activateImmediately = () => {
  self.skipWaiting();
};

self.addEventListener("install", activateImmediately);

const readName = ({ name }) => name;
const deleteName = (name) => caches.delete(name);
const claimOpenPages = () => self.clients.claim();
const cleanCachesOnActivate = (event) => {
  const current = new Set(Object.values(CACHES).map(readName));
  const deleteOutdatedCaches = (names) => {
    const isOutdatedCache = (name) => !current.has(name);
    return Promise.all(names.filter(isOutdatedCache).map(deleteName));
  };
  event.waitUntil(
    caches
      .keys()
      .then(deleteOutdatedCaches)
      .then(claimOpenPages)
  );
};

self.addEventListener("activate", cleanCachesOnActivate);

const respondFromStrategy = (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Only plain GETs of this site; a ranged request answers with a part (206), which a cache cannot hold.
  if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;
  const kind = kindOf(url);
  event.respondWith(STRATEGIES[kind](event, kind, keyOf(url, kind)));
};

self.addEventListener("fetch", respondFromStrategy);
