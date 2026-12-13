/* Bread Café offline cache.
 * Bump VERSION whenever site files change so phones pick up the new copy. */
const VERSION = "bread-v4";
const CORE = [
  "./", "index.html", "home.css", "home.js", "home-config.js", "manifest.webmanifest", "assets/img/xiaomianbao.webp", "assets/img/xmas_cabin.webp",
  "xmas/", "xmas/index.html", "xmas/cabin.css", "xmas/cabin.js", "xmas/config.js",
  "xmas/lib/three.module.min.js", "xmas/lib/three.core.min.js",
  "xmas/lib/jsm/postprocessing/EffectComposer.js", "xmas/lib/jsm/postprocessing/RenderPass.js", "xmas/lib/jsm/postprocessing/UnrealBloomPass.js",
  "xmas/lib/jsm/postprocessing/OutputPass.js", "xmas/lib/jsm/postprocessing/ShaderPass.js", "xmas/lib/jsm/postprocessing/MaskPass.js", "xmas/lib/jsm/postprocessing/Pass.js",
  "xmas/lib/jsm/shaders/CopyShader.js", "xmas/lib/jsm/shaders/LuminosityHighPassShader.js", "xmas/lib/jsm/shaders/OutputShader.js",
  "xmas/lib/jsm/geometries/RoundedBoxGeometry.js",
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
      return (await c.match(req, { ignoreSearch: true })) || (req.mode === "navigate" ? (url.pathname.includes("/2026/") ? c.match("2026/index.html") : url.pathname.includes("/xmas/") ? c.match("xmas/index.html") : c.match("index.html")) : Response.error());
    }
  })());
});
