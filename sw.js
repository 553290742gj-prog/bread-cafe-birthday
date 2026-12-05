/* Bread Café offline cache.
 * Bump VERSION whenever site files change so phones pick up the new copy. */
const VERSION = "bread-v1";
const CORE = [
  "./", "index.html", "style.css", "app.js", "config.js", "manifest.webmanifest",
  "assets/img/cafe_bg.webp", "assets/img/cake.webp", "assets/img/cardback.webp", "assets/img/envelope.webp",
  "assets/img/giftbox.webp", "assets/img/globe.webp", "assets/img/holly.webp",
  "assets/img/icon-180.png", "assets/img/icon-192.png", "assets/img/icon-512.png", "assets/img/icon-64.png",
  "assets/img/ill1_cake.webp", "assets/img/ill2_bake.webp", "assets/img/ill3_gift.webp", "assets/img/ill4_window.webp",
  "assets/img/ill5_card.webp", "assets/img/ill6_poster.webp", "assets/img/lights.webp", "assets/img/model.webp",
  "assets/img/npc_default.webp", "assets/img/npc_encouragement.webp", "assets/img/npc_help.webp", "assets/img/npc_listening.webp",
  "assets/img/npc_not_ready.webp", "assets/img/npc_restart.webp", "assets/img/npc_wait.webp",
  "assets/img/orn_g.webp", "assets/img/orn_g_s.webp", "assets/img/orn_off.webp", "assets/img/orn_off_s.webp",
  "assets/img/orn_r.webp", "assets/img/orn_r_s.webp", "assets/img/orn_y.webp", "assets/img/orn_y_s.webp",
  "assets/img/photo_cap.webp", "assets/img/photo_instax.webp", "assets/img/photo_shelf.webp",
  "assets/img/xmas_street.webp", "assets/img/xmas_tokyo.webp"
];
const MUSIC = "assets/audio/bgm.mp3";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
    // music is big: fetched after everything else, in the background
    const c = await caches.open(VERSION);
    if (!(await c.match(MUSIC))) { try { const r = await fetch(MUSIC, { cache: "reload" }); if (r.ok && r.status === 200) await c.put(MUSIC, r); } catch (err) {} }
  })());
});

// serve a byte range out of the cached full mp3 (Safari asks for audio in ranges)
async function rangeFrom(cached, range) {
  const buf = await cached.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": cached.headers.get("Content-Type") || "audio/mpeg",
    "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Google Fonts: use the cached copy, refresh it in the background
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // music: cached full file, sliced for range requests; otherwise straight to the network
  if (url.pathname.endsWith(".mp3")) {
    e.respondWith((async () => {
      const hit = await caches.match(MUSIC);
      if (hit) return req.headers.get("range") ? rangeFrom(hit, req.headers.get("range")) : hit;
      return fetch(req);
    })());
    return;
  }

  // images: cache first
  if (/\.(webp|png|jpg|jpeg|svg)$/.test(url.pathname)) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
      return r;
    })));
    return;
  }

  // pages, scripts, styles: network first (so updates show up), cache when offline
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(req, { signal: ctl.signal }); clearTimeout(t);
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      return (await c.match(req, { ignoreSearch: true })) || (req.mode === "navigate" ? c.match("index.html") : Response.error());
    }
  })());
});
