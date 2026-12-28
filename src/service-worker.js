// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Keeps the app's own files, so it starts without a connection. Music, lyrics and covers always come fresh.
const NAME = "lyrics-__STAMP__";
const IN = "lyrics-in"; // packs that somebody has shared with the app, until the page picks them up
const MORE = __MORE__;
// (asks the website whether a file has changed, and does not take what the browser still has from the version before)
const fresh = (f) => new Request(f, { cache: "no-cache" });
self.addEventListener("install", (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(["./", "index.html", "app.js", "mods.js", "icon-192.png"].map(fresh)).then(() => Promise.all(MORE.map((f) => c.add(fresh(f)).catch(() => {}))))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k !== NAME && k !== IN).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
const keep = async (request) => {
  const c = await caches.open(IN);
  let n = 0;
  for (const f of (await request.formData()).getAll("pack")) if (f && f.name) await c.put(`in/${Date.now()}-${n++}/${encodeURIComponent(f.name)}`, new Response(f));
  return Response.redirect("index.html", 303);
};
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.method === "POST" && u.search === "?in") return e.respondWith(keep(e.request));
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.status === 200) { const copy = r.clone(); caches.open(NAME).then((c) => c.put(e.request, copy)); }
    return r;
  })));
});
