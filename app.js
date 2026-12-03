(() => {
  "use strict";
  const G = window.GIFT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem("bread_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("bread_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const params = new URLSearchParams(location.search);
  const preview = params.has("preview");
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // fill names
  $("#heroName").textContent = G.toName;
  $("#envTo").textContent = G.toName;
  $$(".fromName").forEach(e => e.textContent = G.fromName);

  /* ================= audio ================= */
  let ctx;
  const ac = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());
  function tone(freq, start, dur, type = "triangle", vol = 0.18) {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    o.connect(g).connect(a.destination); o.start(start); o.stop(start + dur + 0.05);
  }
  function bell() {
    try { const t = ac().currentTime; tone(1568, t, 1.2, "sine", .2); tone(2093, t + .12, 1.4, "sine", .16); tone(3136, t + .12, .6, "sine", .05); } catch (e) {}
  }
  function chime() {
    try { const t = ac().currentTime; [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * .07, .6, "sine", .12)); } catch (e) {}
  }
  function happyBirthday() {
    try {
      const n = { G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
      const song = [["G4",.75],["G4",.25],["A4",1],["G4",1],["C5",1],["B4",2],
                    ["G4",.75],["G4",.25],["A4",1],["G4",1],["D5",1],["C5",2],
                    ["G4",.75],["G4",.25],["G5",1],["E5",1],["C5",1],["B4",1],["A4",2],
                    ["F5",.75],["F5",.25],["E5",1],["C5",1],["D5",1],["C5",2.5]];
      const beat = .4; let t = ac().currentTime + .2;
      duck(true);
      song.forEach(([k, d]) => { tone(n[k], t, d * beat * 1.1, "triangle", .16); tone(n[k] * 2, t, d * beat * .6, "sine", .03); t += d * beat; });
      setTimeout(() => duck(false), (t - ac().currentTime) * 1000 + 300);
    } catch (e) {}
  }

  const bgm = $("#bgm"); bgm.volume = .45;
  const musicBtn = $("#musicBtn");
  let musicWanted = true;
  function playBgm() { bgm.play().then(() => musicBtn.classList.add("on")).catch(() => musicBtn.classList.remove("on")); }
  function duck(on) { bgm.volume = on ? .08 : .45; }
  musicBtn.addEventListener("click", () => {
    if (bgm.paused) { musicWanted = true; playBgm(); } else { musicWanted = false; bgm.pause(); musicBtn.classList.remove("on"); }
  });

  /* ================= confetti ================= */
  const cv = $("#confetti"), cx = cv.getContext("2d");
  let parts = [], raf = 0;
  function confetti(n = 120, gold = false) {
    cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
    const cols = gold ? ["#f2c45a", "#ffe39a", "#ff9b5c", "#fff"] : ["#e8964a", "#f3c7c2", "#d9545a", "#f2c45a", "#9fb7c9", "#fff"];
    for (let i = 0; i < n; i++) parts.push({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .4,
      vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, c: cols[i % cols.length], bread: Math.random() < .08
    });
    if (!raf) loop();
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    const d = devicePixelRatio;
    parts.forEach(p => {
      p.x += p.vx * d; p.y += p.vy * d; p.r += p.vr; p.vy += .03;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      if (p.bread) { cx.font = `${18 * d}px serif`; cx.fillText("🍞", 0, 0); }
      else { cx.fillStyle = p.c; cx.fillRect(-p.w * d / 2, -p.h * d / 2, p.w * d, p.h * d); }
      cx.restore();
    });
    parts = parts.filter(p => p.y < cv.height + 40);
    raf = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  /* ================= flow: lock → door → intro → main ================= */
  const unlockAt = new Date(G.unlockAt).getTime();
  function show(id) { ["lock", "door", "intro"].forEach(s => $("#" + s).hidden = s !== id); }

  function startLock() {
    show("lock");
    const els = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    const tick = () => {
      let left = Math.max(0, unlockAt - Date.now());
      if (left <= 0) { clearInterval(iv); startDoor(); return; }
      const s = Math.floor(left / 1000);
      els.d.textContent = Math.floor(s / 86400);
      els.h.textContent = String(Math.floor(s % 86400 / 3600)).padStart(2, "0");
      els.m.textContent = String(Math.floor(s % 3600 / 60)).padStart(2, "0");
      els.s.textContent = String(s % 60).padStart(2, "0");
    };
    const iv = setInterval(tick, 1000); tick();
  }

  function startDoor() {
    show("door");
    const door = $("#door");
    $("#doorBtn").addEventListener("click", async () => {
      bell(); playBgm();
      door.classList.add("open");
      await sleep(1100);
      startIntro();
    }, { once: true });
  }

  let introDone = false;
  function startIntro() {
    show("intro");
    const npc = $("#npc"), txt = $("#dialogText");
    G.intro.forEach(l => { const i = new Image(); i.src = `assets/img/npc_${l.face}.webp`; });
    let i = -1, typing = null, full = "";
    const next = () => {
      if (typing) { clearInterval(typing); typing = null; txt.textContent = full; return; }
      i++;
      if (i >= G.intro.length) return finishIntro();
      const l = G.intro[i];
      npc.src = `assets/img/npc_${l.face}.webp`;
      npc.classList.remove("pop"); void npc.offsetWidth; npc.classList.add("pop");
      full = l.text; let k = 0; txt.textContent = "";
      typing = setInterval(() => {
        txt.textContent = full.slice(0, ++k);
        if (k >= full.length) { clearInterval(typing); typing = null; }
      }, 45);
    };
    $("#intro").addEventListener("click", e => { if (e.target.id !== "skipIntro") next(); });
    $("#skipIntro").addEventListener("click", finishIntro);
    next();
  }
  function finishIntro() {
    if (introDone) return; introDone = true;
    show(null);
    $("#main").hidden = false;
    window.scrollTo(0, 0);
    chime();
    setTimeout(() => confetti(90), 200);
    store.set("visited", true);
  }

  if (!preview && Date.now() < unlockAt) startLock(); else startDoor();

  /* ================= reveal on scroll ================= */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ================= cake ================= */
  const candlesEl = $("#candles");
  const N_CANDLES = 5;
  for (let i = 0; i < N_CANDLES; i++) {
    const c = document.createElement("div");
    c.className = "candle"; c.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
    c.addEventListener("click", () => blowOut(c));
    candlesEl.appendChild(c);
  }
  let celebrated = false;
  function blowOut(c) {
    if (c.classList.contains("out")) return;
    c.classList.add("out");
    try { const t = ac().currentTime; tone(220, t, .25, "sine", .05); } catch (e) {}
    if ($$(".candle:not(.out)").length === 0) celebrate();
  }
  function celebrate() {
    stopMic();
    if (celebrated) { confetti(80); return; }
    celebrated = true;
    $("#cakeHint").innerHTML = "愿望已经收到啦！";
    confetti(180); happyBirthday();
    $("#wishBox").hidden = false; $("#relightBtn").hidden = false; $("#micBtn").hidden = true;
    const w = store.get("wish", "");
    if (w) { $("#wishInput").value = w; }
  }
  $("#relightBtn").addEventListener("click", () => {
    $$(".candle").forEach(c => c.classList.remove("out"));
    $("#micBtn").hidden = false;
    $("#cakeHint").innerHTML = "蜡烛重新点好了，再吹一次吧";
  });
  $("#wishSave").addEventListener("click", () => {
    store.set("wish", $("#wishInput").value.trim());
    $("#wishSaved").hidden = false; chime();
  });

  let micStream = null, micRaf = 0;
  $("#micBtn").addEventListener("click", async () => {
    if (micStream) return;
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      $("#cakeHint").innerHTML = "没法使用麦克风也没关系，<br>直接点一下每根蜡烛就能吹灭它 🕯️";
      return;
    }
    const a = ac(); if (a.state === "suspended") a.resume();
    const src = a.createMediaStreamSource(micStream), an = a.createAnalyser();
    an.fftSize = 512; src.connect(an);
    const buf = new Uint8Array(an.fftSize);
    $("#micBtn").textContent = "🌬️ 对着手机用力吹～";
    $("#cakeHint").innerHTML = "对着麦克风吹气，吹得越久灭得越多";
    let strong = 0;
    const check = () => {
      an.getByteTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / buf.length);
      if (rms > .16) { strong++; if (strong % 7 === 0) { const lit = $$(".candle:not(.out)"); if (lit.length) blowOut(lit[Math.floor(Math.random() * lit.length)]); } }
      else strong = Math.max(0, strong - 1);
      if (micStream) micRaf = requestAnimationFrame(check);
    };
    check();
  });
  function stopMic() {
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; cancelAnimationFrame(micRaf); $("#micBtn").textContent = "🎤 用麦克风吹蜡烛"; }
  }

  /* ================= letter ================= */
  const env = $("#envelope"), overlay = $("#letterOverlay");
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let letterRead = false, letterSkip = false;
  async function openLetter() {
    env.classList.add("open"); chime();
    await sleep(1000);
    overlay.hidden = false; document.body.style.overflow = "hidden";
    const L = G.letter;
    $("#letterGreet").textContent = L.greeting;
    const body = $("#letterBody"); body.innerHTML = "";
    $("#letterSign").textContent = ""; $("#letterDate").textContent = "";
    letterSkip = letterRead;
    for (const para of L.paragraphs) {
      const p = document.createElement("p"); body.appendChild(p);
      const html = esc(para).replace(/\[\[(.+?)\]\]/g, '<span class="sticker">$1</span>');
      if (letterSkip) { p.innerHTML = html; continue; }
      // type plain text, then swap in html with stickers
      const plain = para.replace(/\[\[(.+?)\]\]/g, "$1");
      p.classList.add("caret");
      for (let k = 1; k <= plain.length; k++) {
        if (letterSkip) break;
        p.textContent = plain.slice(0, k);
        await sleep(/[，。！？、；…]/.test(plain[k - 1]) ? 220 : 70);
      }
      p.classList.remove("caret"); p.innerHTML = html;
      if (!letterSkip) await sleep(300);
    }
    $("#letterSign").textContent = L.sign; $("#letterDate").textContent = L.date;
    letterRead = true;
  }
  env.addEventListener("click", openLetter);
  env.addEventListener("keydown", e => { if (e.key === "Enter") openLetter(); });
  $("#paper").addEventListener("click", e => {
    const s = e.target.closest(".sticker");
    if (s) {
      const r = s.getBoundingClientRect();
      ["🍞", "🥐", "🧸", "✨"].forEach((em, i) => {
        const b = document.createElement("span"); b.className = "pop-bread"; b.textContent = em;
        b.style.left = (r.left + r.width / 2 - 14 + (i - 1.5) * 18) + "px"; b.style.top = (r.top - 10) + "px";
        b.style.animationDelay = i * 60 + "ms";
        document.body.appendChild(b); setTimeout(() => b.remove(), 1300);
      });
      try { const t = ac().currentTime; tone(880 + Math.random() * 400, t, .2, "sine", .1); } catch (er) {}
      return;
    }
    letterSkip = true;
  });
  $("#closeLetter").addEventListener("click", () => {
    letterSkip = true; overlay.hidden = true; document.body.style.overflow = ""; env.classList.remove("open");
  });

  /* ================= carousel ================= */
  const car = $("#carousel"), dots = $("#dots");
  G.illustrations.forEach((it, i) => {
    const f = document.createElement("figure"); f.className = "polaroid"; f.style.margin = "0";
    f.innerHTML = `<img src="${it.src}" alt="${esc(it.caption)}" loading="lazy"><p>${esc(it.caption)}</p>`;
    f.addEventListener("click", () => lightbox(it.src, it.caption));
    car.appendChild(f);
    const d = document.createElement("i"); if (!i) d.className = "on"; dots.appendChild(d);
  });
  car.addEventListener("scroll", () => {
    const w = car.firstElementChild.getBoundingClientRect().width + 14;
    const idx = Math.round(car.scrollLeft / w);
    $$("i", dots).forEach((d, i) => d.classList.toggle("on", i === idx));
  }, { passive: true });
  function lightbox(src, cap) { $("#lightImg").src = src; $("#lightCap").textContent = cap; $("#lightbox").hidden = false; }
  $("#lightbox").addEventListener("click", () => $("#lightbox").hidden = true);

  /* ================= gacha ================= */
  const cards = G.cards.map((c, i) => ({ ...c, id: i }));
  const ur = cards.find(c => c.rarity === "UR");
  const rest = cards.filter(c => c !== ur);
  let order = store.get("order", null);
  if (!order || order.length !== rest.length) {
    order = rest.map(c => c.id).sort(() => Math.random() - .5);
    // make sure pack 2 has the SSR so both packs feel special
    const ssr = rest.find(c => c.rarity === "SSR");
    if (ssr) { order = order.filter(x => x !== ssr.id); order.splice(4 + Math.floor(Math.random() * 5), 0, ssr.id); }
    store.set("order", order);
  }
  const packs = [order.slice(0, 4).concat(ur.id), order.slice(4)];
  let packIdx = store.get("packIdx", 0);
  let owned = store.get("owned", []);
  const pack = $("#pack"), draw = $("#draw");

  function resetPackUI() {
    pack.classList.remove("torn", "gone"); pack.hidden = false;
    $("#packCount").textContent = `第 ${packIdx + 1} / ${packs.length} 包`;
    $("#packHint").hidden = false; $("#packHint").textContent = "点击卡包，撕开它";
    draw.hidden = true; draw.innerHTML = "";
    $("#nextPack").hidden = true;
  }
  if (packIdx >= packs.length) {
    pack.hidden = true; $("#packHint").textContent = "卡包已经全部开完啦";
    $("#albumBtn").hidden = false; $("#nextPack").hidden = false; $("#nextPack").textContent = "重新开包，再体验一次";
  } else resetPackUI();
  if (owned.length) $("#albumBtn").hidden = false;

  let opening = false;
  async function openPack() {
    if (opening || pack.classList.contains("torn")) return; opening = true;
    pack.classList.add("torn");
    try { const t = ac().currentTime; for (let i = 0; i < 6; i++) tone(300 + Math.random() * 900, t + i * .03, .08, "sawtooth", .03); } catch (e) {}
    await sleep(500); pack.classList.add("gone"); $("#packHint").hidden = true;
    await sleep(450); pack.hidden = true;
    draw.hidden = false;
    let flipped = 0;
    packs[packIdx].forEach((id, i) => {
      const c = cards[id];
      const el = document.createElement("div");
      el.className = "card"; el.dataset.r = c.rarity; el.style.animationDelay = i * 0.12 + "s";
      el.innerHTML = c.rarity === "UR"
        ? `<div class="face back">🍞</div><div class="face front"><img src="${c.img}" alt=""><span class="rar">UR</span><span class="urcap">${esc(c.name)} · ${esc(c.title)}</span></div>`
        : `<div class="face back">🍞</div><div class="face front"><span class="rar">${c.rarity}</span><span class="glyph">${esc(c.glyph)}</span><span class="cname">${esc(c.name)}</span><span class="ctitle">${esc(c.title)}</span><span class="ccoupon">${esc(c.coupon)}</span></div>`;
      el.addEventListener("click", () => {
        if (el.classList.contains("flip")) { if (c.rarity === "UR") bigReveal(c); return; }
        el.classList.add("flip"); flipped++;
        if (!owned.includes(id)) { owned.push(id); store.set("owned", owned); }
        if (c.rarity === "UR") setTimeout(() => bigReveal(c), 650);
        else if (c.rarity === "SSR") { setTimeout(() => confetti(70, true), 300); chime(); }
        else { try { const t = ac().currentTime; tone(c.rarity === "SR" ? 990 : 700, t, .3, "sine", .1); } catch (e) {} }
        if (flipped === packs[packIdx].length) packDone();
      });
      draw.appendChild(el);
    });
    opening = false;
  }
  function packDone() {
    packIdx++; store.set("packIdx", packIdx);
    $("#albumBtn").hidden = false;
    if (packIdx < packs.length) { $("#nextPack").hidden = false; $("#nextPack").textContent = "再开一包"; }
    else { $("#nextPack").hidden = false; $("#nextPack").textContent = "重新开包，再体验一次"; }
  }
  pack.addEventListener("click", openPack);
  pack.addEventListener("keydown", e => { if (e.key === "Enter") openPack(); });
  $("#nextPack").addEventListener("click", () => {
    if (packIdx >= packs.length) { packIdx = 0; store.set("packIdx", 0); }
    resetPackUI();
    pack.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  function bigReveal(c) {
    const o = document.createElement("div"); o.className = "reveal-card";
    o.innerHTML = `<div class="rays"></div><span class="tag">UR · 隐藏款 · 出现概率 千亿分之一</span>
      <div class="big"><img src="${c.img}" alt=""></div>
      <h3>${esc(c.name)} · ${esc(c.coupon)}</h3><p>${esc(c.desc)}</p>
      <button class="btn small">收下这张卡</button>`;
    document.body.appendChild(o);
    confetti(200, true);
    try { const t = ac().currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .09, .9, "triangle", .12)); } catch (e) {}
    o.querySelector("button").addEventListener("click", () => o.remove());
  }

  $("#albumBtn").addEventListener("click", () => {
    const grid = $("#albumGrid"); grid.innerHTML = "";
    const list = cards.filter(c => owned.includes(c.id)).sort((a, b) => "UR SSR SR R".split(" ").indexOf(a.rarity) - "UR SSR SR R".split(" ").indexOf(b.rarity));
    list.forEach(c => {
      const d = document.createElement("div"); d.className = "coupon"; d.dataset.r = c.rarity;
      d.innerHTML = `<span class="g">${esc(c.glyph)}</span><div><b>${esc(c.coupon)}</b><em>${c.rarity}</em><small>${esc(c.name)} · ${esc(c.desc)}</small></div>`;
      grid.appendChild(d);
    });
    if (!list.length) grid.innerHTML = "<p>还没有抽到券哦</p>";
    $("#album").hidden = false; document.body.style.overflow = "hidden";
  });
  $("#closeAlbum").addEventListener("click", () => { $("#album").hidden = true; document.body.style.overflow = ""; });

  /* ================= photos ================= */
  const ph = $("#photos");
  G.photos.forEach(p => {
    const f = document.createElement("figure"); f.className = "polaroid"; f.style.margin = "0";
    f.innerHTML = `<img src="${p.src}" alt="${esc(p.caption)}" loading="lazy"><p>${esc(p.caption)}</p>`;
    f.addEventListener("click", () => lightbox(p.src, p.caption));
    ph.appendChild(f);
  });
  const next = new Date("2027-12-05T00:00:00+08:00").getTime();
  const days = Math.max(0, Math.ceil((next - Date.now()) / 86400000));
  $("#nextBday").textContent = days > 0 ? `距离解锁还有 ${days} 天` : "已经可以更新啦";

  /* ================= poster ================= */
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  $("#posterBtn").addEventListener("click", async () => {
    const btn = $("#posterBtn"); btn.textContent = "正在烤海报……"; btn.disabled = true;
    try {
      try { await document.fonts.load('80px "ZCOOL KuaiLe"', "生日快乐"); await document.fonts.load('60px "Long Cang"', "千亿分之一的你"); } catch (e) {}
      const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d");
      x.fillStyle = "#f8efe1"; x.fillRect(0, 0, W, H);
      const img = await loadImg("assets/img/ill6_poster.webp");
      // photo frame
      const fx = 70, fy = 70, fw = W - 140, fh = 1360;
      x.save(); x.shadowColor = "rgba(74,50,38,.25)"; x.shadowBlur = 40; x.shadowOffsetY = 14;
      x.fillStyle = "#fff"; rr(x, fx - 20, fy - 20, fw + 40, fh + 200, 18); x.fill(); x.restore();
      x.save(); rr(x, fx, fy, fw, fh, 10); x.clip();
      const s = Math.max(fw / img.width, fh / img.height);
      x.drawImage(img, fx + (fw - img.width * s) / 2, fy, img.width * s, img.height * s);
      x.restore();
      // caption on polaroid
      x.fillStyle = "#4a3226"; x.textAlign = "center";
      x.font = '64px "Long Cang", "KaiTi", cursive';
      x.fillText("千亿分之一的你", W / 2, fy + fh + 115);
      // title
      x.font = '108px "ZCOOL KuaiLe", "PingFang SC", sans-serif';
      x.fillStyle = "#4a3226"; x.fillText(`生日快乐，${G.toName}`, W / 2, 1720);
      x.font = '36px "PingFang SC", "Microsoft YaHei", sans-serif';
      x.fillStyle = "#e8964a"; x.fillText("HAPPY BIRTHDAY · 2026.12.05", W / 2, 1790);
      x.fillStyle = "#8a7464"; x.font = '28px "PingFang SC", "Microsoft YaHei", sans-serif';
      x.fillText(`Bread Café 特别营业 · from ${G.fromName}`, W / 2, 1850);
      const url = c.toDataURL("image/png");
      $("#posterImg").src = url; $("#posterDl").href = url;
      $("#posterOut").hidden = false; confetti(80);
      btn.textContent = "再生成一次";
    } catch (e) {
      btn.textContent = "生成失败了，再试一次";
    }
    btn.disabled = false;
  });
})();
