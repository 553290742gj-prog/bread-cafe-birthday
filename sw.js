/* Bread Café offline cache.
 * Bump VERSION whenever site files change so phones pick up the new copy. */
const VERSION = "bread-winter26-v24";
const CORE = [
  // The light front-desk artwork also serves as the offline fallback. Full scenes and sound load on demand.
  "daily/window/window.css?v=20270101seat1",
  "daily/window/landscape.js?v=20270101seat1",
  "daily/window/player.js?v=20270101seat1",
  "daily/window/seat.js?v=20270101seat1",
  "daily/window/art/canton-sun-mini.webp",
  "daily/window/art/canton-dusk-mini.webp",
  "daily/window/art/canton-night-mini.webp",
  "daily/window/art/canton-mist-mini.webp",
  "daily/window/art/tokyo-sun-mini.webp",
  "daily/window/art/tokyo-dusk-mini.webp",
  "daily/window/art/tokyo-night-mini.webp",
  "daily/window/art/tokyo-mist-mini.webp",
  "daily/window/art/writing-mini.webp",
  "daily/window/art/canton-rain-mini.webp",
  "daily/window/art/tokyo-rain-mini.webp",
  // Cache the counter and everyday interactions. Larger outfits and the terrace load when selected.
  "daily/cafe.css?v=20270101shop1", "daily/shelf.js?v=20270101seat1", "daily/daily.js?v=20270101shop1",
  "daily/atelier.js?v=20270101seat1", "daily/souvenir.js?v=20270101shop1", "daily/art/tea-mini-1.webp",
  "daily/art/lamb-mini-1.webp", "daily/art/holiday-mini-1.webp", "daily/art/tools-mini-1.webp",
  "daily/art/pinboard-2.webp", "daily/art/counter-1.webp", "daily/art/biscuit-2.webp",
  "daily/art/lamb-1.webp", "daily/art/holiday-1.webp", "daily/art/tea-1.webp",
  "daily/art/tools-1.webp", "daily/art/seals-1.webp",
  "newyear/", "newyear/index.html", "newyear/art/moon.svg",
  "newyear/cafe.css?v=g8", "newyear/rail.css?v=r4", "newyear/panorama.js?v=g5",
  "newyear/room.js?v=g8", "newyear/journey.js?v=g8", "newyear/scenery.js?v=r5",
  "newyear/night.css?v=2", "newyear/night.js?v=2",
  "newyear/rail-fx.js?v=r8", "newyear/rail.js?v=r8",
  "newyear/plans.js?v=1", "newyear/art/lamb-1.webp", "newyear/art/sister-2.webp",
  "newyear/art/souvenirs-1.webp", "newyear/art/pearl-depth-2.webp",
  "newyear/art/pearl-1.webp", "newyear/art/counter-1.webp", "newyear/art/counter-join-2.webp",
  "winter/eve27.css", "winter/eve27.js", "winter/media/walnut27.webp",
  "winter/noel26.css", "winter/noel26.js", "winter/media/cheeks26.webp",
  "winter/media/city23-e579bb9de9.webp", "winter/media/porch23-d443b3b66c.webp",
  "winter/media/sleigh21-843e28c82d.webp",
  "winter/", "winter/index.html", "winter/media/friends20-342acd7e73.webp", "winter/media/guests-7a7a30686f.webp", "winter/media/poster-56101a20a3.webp", "winter/media/hearth13-4c7a601fe8.webp",
  "./", "index.html", "home.css?v=20270101lamb", "home-config.js?v=20261214s", "manifest.webmanifest", "assets/img/xiaomianbao.webp", "assets/img/xiaomianbao-lamb-1.webp",
  "2026/", "2026/index.html", "2026/style.css", "2026/app.js", "2026/config.js",
  "2026/assets/img/cafe_bg.webp",
  "2026/assets/img/cake.webp",
  "2026/assets/img/cardback.webp",
  "2026/assets/img/envelope.webp",
  "2026/assets/img/giftbox.webp",
  "2026/assets/img/globe.webp",
  "2026/assets/img/holly.webp",
  "2026/assets/img/icon-180.png",
  "2026/assets/img/icon-192.png",
  "2026/assets/img/icon-512.png",
  "2026/assets/img/icon-64.png",
  "2026/assets/img/ill1_cake.webp",
  "2026/assets/img/ill2_bake.webp",
  "2026/assets/img/ill3_gift.webp",
  "2026/assets/img/ill4_window.webp",
  "2026/assets/img/ill5_card.webp",
  "2026/assets/img/ill6_poster.webp",
  "2026/assets/img/lights.webp",
  "2026/assets/img/model.webp",
  "2026/assets/img/npc_default.webp",
  "2026/assets/img/npc_encouragement.webp",
  "2026/assets/img/npc_help.webp",
  "2026/assets/img/npc_listening.webp",
  "2026/assets/img/npc_not_ready.webp",
  "2026/assets/img/npc_restart.webp",
  "2026/assets/img/npc_wait.webp",
  "2026/assets/img/orn_g.webp",
  "2026/assets/img/orn_g_s.webp",
  "2026/assets/img/orn_off.webp",
  "2026/assets/img/orn_off_s.webp",
  "2026/assets/img/orn_r.webp",
  "2026/assets/img/orn_r_s.webp",
  "2026/assets/img/orn_y.webp",
  "2026/assets/img/orn_y_s.webp",
  "2026/assets/img/photo_cap.webp",
  "2026/assets/img/photo_instax.webp",
  "2026/assets/img/photo_shelf.webp",
  "2026/assets/img/share.jpg",
  "2026/assets/img/xmas_street.webp",
  "2026/assets/img/xmas_tokyo.webp"
];
const MUSIC = "assets/audio/bgm.mp3";

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // Reuse unchanged event assets when moving from the New Year homepage.
    const existing = await caches.keys();
    const previous = ["bread-winter26-v23", "bread-winter26-v22", "bread-winter26-v21", "bread-winter26-v20", "bread-winter26-v19", "bread-winter26-v18", "bread-winter26-v17"].find(k => existing.includes(k));
    const prior = previous ? await caches.open(previous) : null;
    await Promise.all(CORE.map(async u => {
      try {
        const reusable = /^(?:2026|winter|assets)\//.test(u) || (["bread-winter26-v21", "bread-winter26-v22", "bread-winter26-v23"].includes(previous) && u.startsWith("newyear/")) || (["bread-winter26-v22", "bread-winter26-v23"].includes(previous) && (u.startsWith("daily/") || u.startsWith("home.css?")));
        const old = prior && reusable && await prior.match(u);
        if (old) await c.put(u, old);
        else await c.add(new Request(u, { cache: "reload" }));
      } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (/^bread-(?:v[123]|winter26-v(?:[1-9]|1[0-9]))$/.test(k)) await caches.delete(k);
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

  // Seat tracks have independent keys. Never return the Christmas soundtrack for a window loop.
  // 'postmark' still passes through on devices controlled by the former service worker.
  const seatPrefix = new URL('daily/window/audio/', self.registration.scope).pathname;
  if (url.pathname.startsWith(seatPrefix) && url.pathname.endsWith('.mp3')) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION).catch(() => null);
      const cached = c && await c.match(req.url).catch(() => null);
      if (cached) {
        const range = req.headers.get("range");
        if (range && !/^bytes=\d+-\d*$/.test(range)) return fetch(req);
        return range ? rangeFrom(cached, range) : cached;
      }
      const r = await fetch(req);
      if (c && r.status === 200 && !req.headers.has("range")) {
        const copy = r.clone();
        e.waitUntil(c.put(req.url, copy).catch(() => {}));
      }
      return r;
    })());
    return;
  }

  // A cached HTTP date must never be used for the Christmas seal. Let the browser handle streaming ranges.
  if (url.searchParams.has("postmark") || /\.(mp4|wav)$/.test(url.pathname)) return;

  // Only the legacy event soundtrack uses the MUSIC cache key.
  if (url.pathname === new URL(MUSIC, self.registration.scope).pathname) {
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
      if (r.ok && r.status === 200) c.put(req, r.clone()).catch(() => {});
      return r;
    } catch (err) {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode !== "navigate") return Response.error();
      const page = url.pathname.endsWith("/newyear/") ? "newyear/index.html" :
        url.pathname.endsWith("/winter/") ? "winter/index.html" :
        url.pathname.includes("/2026/") ? "2026/index.html" : "index.html";
      return (await c.match(page)) || Response.error();
    }
  })());
});
