(() => {
  "use strict";
  const G = window.GIFT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("bread_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("bread_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const params = new URLSearchParams(location.search);
  if (params.has("reset")) { try { Object.keys(localStorage).filter(k => k.startsWith("bread_")).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
  const preview = params.has("preview") || params.has("reset");

  $("#envTo").textContent = G.toName;
  $$(".fromName").forEach(e => e.textContent = G.fromName);

  /* ================= audio ================= */
  let ctx;
  const ac = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());
  function tone(freq, start, dur, type = "triangle", vol = 0.18) {
    try {
      const a = ac(), o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      o.connect(g).connect(a.destination); o.start(start); o.stop(start + dur + 0.05);
    } catch (e) {}
  }
  const now = () => { try { return ac().currentTime; } catch (e) { return 0; } };
  const sfx = {
    bell() { const t = now(); tone(1568, t, 1.2, "sine", .2); tone(2093, t + .12, 1.4, "sine", .16); },
    chime() { const t = now(); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * .07, .6, "sine", .12)); },
    blip(f = 880) { tone(f, now(), .12, "sine", .08); },
    pop() { const t = now(); tone(600, t, .08, "square", .04); tone(900, t + .04, .1, "sine", .08); },
    thump() { const t = now(); tone(110, t, .25, "sine", .35); tone(70, t, .3, "triangle", .3); },
    whoosh() { const t = now(); for (let i = 0; i < 8; i++) tone(200 + i * 120, t + i * .02, .1, "sine", .03); },
    fanfare() { const t = now(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .09, .9, "triangle", .12)); },
    page() { const t = now(); for (let i = 0; i < 5; i++) tone(2000 + Math.random() * 2000, t + i * .03, .05, "sawtooth", .015); }
  };
  function happyBirthday() {
    const n = { G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
    const song = [["G4",.75],["G4",.25],["A4",1],["G4",1],["C5",1],["B4",2],["G4",.75],["G4",.25],["A4",1],["G4",1],["D5",1],["C5",2],
                  ["G4",.75],["G4",.25],["G5",1],["E5",1],["C5",1],["B4",1],["A4",2],["F5",.75],["F5",.25],["E5",1],["C5",1],["D5",1],["C5",2.5]];
    const beat = .4; let t = now() + .2;
    duck(true);
    song.forEach(([k, d]) => { tone(n[k], t, d * beat * 1.1, "triangle", .16); tone(n[k] * 2, t, d * beat * .6, "sine", .03); t += d * beat; });
    setTimeout(() => duck(false), (t - now()) * 1000 + 300);
  }
  const bgm = $("#bgm"); bgm.volume = .4;
  const musicBtn = $("#musicBtn");
  function playBgm() { bgm.play().then(() => musicBtn.classList.add("on")).catch(() => musicBtn.classList.remove("on")); }
  function duck(on) { bgm.volume = on ? .07 : .4; }
  musicBtn.addEventListener("click", () => { if (bgm.paused) playBgm(); else { bgm.pause(); musicBtn.classList.remove("on"); } });

  /* ================= confetti ================= */
  const cv = $("#confetti"), cx = cv.getContext("2d");
  let parts = [], raf = 0;
  function confetti(n = 120, gold = false) {
    const d = devicePixelRatio || 1;
    cv.width = innerWidth * d; cv.height = innerHeight * d;
    const cols = gold ? ["#f2c45a", "#ffe39a", "#ff9b5c", "#fff"] : ["#e8964a", "#f3c7c2", "#d9545a", "#f2c45a", "#9fb7c9", "#fff"];
    for (let i = 0; i < n; i++) parts.push({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .4,
      vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, c: cols[i % cols.length], bread: Math.random() < .08
    });
    if (!raf) loop();
  }
  function loop() {
    const d = devicePixelRatio || 1;
    cx.clearRect(0, 0, cv.width, cv.height);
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

  /* ================= helpers ================= */
  // reveal .step children of el one after another
  async function steps(el, gap = 380, sel = ".step") {
    for (const s of $$(sel, el)) { if (!s.closest("[hidden]")) { s.classList.add("show"); await sleep(gap); } }
  }
  function resetSteps(el) { $$(".step", el).forEach(s => s.classList.remove("show")); }
  async function typeInto(el, text, speed = 60) {
    el.textContent = "";
    const chars = Array.from(text);
    for (let k = 1; k <= chars.length; k++) { el.textContent = chars.slice(0, k).join(""); await sleep(speed); }
  }
  function lightbox(src, cap) { $("#lightImg").src = src; $("#lightCap").textContent = cap; $("#lightbox").hidden = false; }
  $("#lightbox").addEventListener("click", () => $("#lightbox").hidden = true);

  /* ================= NPC talk ================= */
  const talkEl = $("#talk"), npc = $("#npc"), dlg = $("#dialogText");
  ["default", "listening", "encouragement", "help", "wait", "not_ready", "restart"].forEach(f => { const i = new Image(); i.src = `assets/img/npc_${f}.webp`; });
  function talk(lines, solid = false) {
    return new Promise(resolve => {
      if (!lines || !lines.length) return resolve();
      talkEl.classList.toggle("solid", solid);
      talkEl.hidden = false;
      npc.style.animation = "none"; void npc.offsetWidth; npc.style.animation = "";
      let i = -1, typing = null, full = "", done = false;
      const finish = () => {
        if (done) return; done = true;
        clearInterval(typing);
        talkEl.removeEventListener("click", onClick); $("#skipTalk").removeEventListener("click", onSkip);
        talkEl.hidden = true; resolve();
      };
      const next = () => {
        if (typing) { clearInterval(typing); typing = null; dlg.textContent = full; return; }
        i++;
        if (i >= lines.length) return finish();
        const l = lines[i];
        const src = `assets/img/npc_${l.face || "default"}.webp`;
        if (!npc.src.endsWith(src)) { npc.src = src; npc.classList.remove("pop"); void npc.offsetWidth; npc.classList.add("pop"); }
        full = l.text; let k = 0; dlg.textContent = "";
        sfx.blip(700 + Math.random() * 200);
        typing = setInterval(() => {
          dlg.textContent = full.slice(0, ++k);
          if (k >= full.length) { clearInterval(typing); typing = null; }
        }, 42);
      };
      const onClick = e => { if (e.target.id !== "skipTalk") next(); };
      const onSkip = e => { e.stopPropagation(); finish(); };
      talkEl.addEventListener("click", onClick); $("#skipTalk").addEventListener("click", onSkip);
      next();
    });
  }

  /* ================= chapters ================= */
  const CH = [
    { id: "profile", icon: "📋", name: "店长档案", enter: enterProfile },
    { id: "cake",    icon: "🎂", name: "生日蛋糕", enter: enterCake },
    { id: "letter",  icon: "💌", name: "一封信",   enter: enterLetter },
    { id: "diary",   icon: "📖", name: "生日日记", enter: enterDiary },
    { id: "gacha",   icon: "🎴", name: "限定卡包", enter: enterGacha },
    { id: "photos",  icon: "📷", name: "我们的存档", enter: enterPhotos },
    { id: "end",     icon: "🎁", name: "最后的礼物", enter: enterEnd }
  ];
  const NUM = ["一", "二", "三", "四", "五", "六", "七"];
  let maxCh = store.get("maxCh", 0); // number of chapters completed
  let cur = -1, busy = false;
  const prog = $("#progress");
  CH.forEach((c, i) => {
    const b = document.createElement("button");
    b.textContent = c.icon; b.setAttribute("aria-label", c.name);
    b.addEventListener("click", () => { if (i <= maxCh && i !== cur && !busy) goTo(i, false); });
    prog.appendChild(b);
  });
  function paintProgress() {
    $$("button", prog).forEach((b, i) => { b.classList.toggle("done", i < maxCh); b.classList.toggle("now", i === cur); });
  }
  const stageOf = i => $("#ch-" + CH[i].id);

  async function goTo(i, showTitle = true) {
    busy = true;
    const iris = $("#iris");
    iris.classList.add("cover"); sfx.whoosh();
    await sleep(600);
    $$(".stage").forEach(s => s.classList.remove("active"));
    const st = stageOf(i);
    st.classList.add("active");
    const nb = $(".next-btn", st); if (nb) nb.hidden = true;
    cur = i; paintProgress();
    window.scrollTo(0, 0);
    resetSteps(st);
    iris.classList.remove("cover");
    if (showTitle) {
      const tc = $("#titlecard");
      $("#tcNo").textContent = `第 ${NUM[i]} 章`; $("#tcName").textContent = CH[i].name; $("#tcIcon").textContent = CH[i].icon;
      tc.hidden = false; tc.style.animation = "none"; void tc.offsetWidth; tc.style.animation = "";
      [$("#tcNo"), $("#tcName"), $("#tcIcon")].forEach(e => { e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; });
      sfx.chime();
      await sleep(1900);
      tc.hidden = true;
    } else await sleep(400);
    busy = false;
    CH[i].enter(st);
  }
  function complete(i) {
    if (maxCh < i + 1) { maxCh = i + 1; store.set("maxCh", maxCh); }
    paintProgress();
    const st = stageOf(i), nb = $(".next-btn", st);
    if (!nb || i >= CH.length - 1 || cur !== i) return;
    nb.hidden = false; sfx.pop();
  }
  $$(".stage .next-btn").forEach(nb => nb.addEventListener("click", async () => {
    if (busy) return;
    nb.hidden = true;
    await talk(G.interludes[cur]);
    goTo(cur + 1);
  }));

  /* ---------- 1 profile ---------- */
  let profileDone = false;
  async function enterProfile(st) {
    const stamp = $("#stamp"), dd = $$(".file-info dd", st).pop();
    stamp.classList.remove("slam"); dd.textContent = "？？？";
    await sleep(200);
    for (const s of $$(".step:not(.file-note)", st)) { s.classList.add("show"); sfx.blip(500 + Math.random() * 300); await sleep(420); }
    await sleep(500);
    dd.textContent = "……";
    await sleep(700);
    stamp.classList.add("slam");
    await sleep(330);
    sfx.thump(); $(".file", st).classList.add("shake"); setTimeout(() => $(".file", st).classList.remove("shake"), 400);
    dd.textContent = "就是你！";
    await sleep(600);
    $(".file-note", st).classList.add("show");
    await sleep(900);
    profileDone = true;
    complete(0);
  }

  /* ---------- 2 cake ---------- */
  const candlesEl = $("#candles");
  for (let i = 0; i < 5; i++) {
    const c = document.createElement("div");
    c.className = "candle"; c.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
    c.addEventListener("click", () => blowOut(c));
    candlesEl.appendChild(c);
  }
  let cakeDone = store.get("cakeDone", false), celebrated = false, candlesReady = false;
  async function enterCake(st) {
    const cake = $("#cake");
    $("#wishBox").hidden = true; $("#cakeActions").hidden = false; celebrated = false; candlesReady = false;
    $$(".candle").forEach(c => c.classList.remove("lit", "out"));
    cake.classList.remove("in"); void cake.offsetWidth;
    $("#cakeHint").textContent = "生日蛋糕来咯——";
    $("#cakeHint").classList.add("show");
    await sleep(300);
    cake.classList.add("in");
    await sleep(700); sfx.thump();
    await sleep(500);
    $("#cakeHint").textContent = "点上蜡烛……";
    for (const [k, c] of $$(".candle").entries()) { c.classList.add("lit"); tone(660 + k * 110, now(), .3, "sine", .1); await sleep(380); }
    candlesReady = true;
    await sleep(400);
    $("#cakeHint").textContent = "先闭上眼睛许个愿，然后吹灭蜡烛";
    $("#cakeActions").classList.add("show");
    if (cakeDone) complete(1);
  }
  function blowOut(c) {
    if (!candlesReady || !c.classList.contains("lit") || c.classList.contains("out")) return;
    c.classList.add("out"); tone(220, now(), .25, "sine", .05);
    if ($$(".candle:not(.out)").length === 0) celebrate();
  }
  async function celebrate() {
    stopMic();
    if (celebrated) return; celebrated = true;
    $("#cakeHint").textContent = "愿望已经收到啦！";
    $("#cakeActions").hidden = true;
    confetti(180); happyBirthday();
    await sleep(1200);
    $("#wishBox").hidden = false;
    $("#wishInput").value = store.get("wish", "");
    cakeDone = true; store.set("cakeDone", true);
    await sleep(1500);
    complete(1);
  }
  $("#wishSave").addEventListener("click", () => { store.set("wish", $("#wishInput").value.trim()); $("#wishSaved").hidden = false; sfx.chime(); });
  let micStream = null, micRaf = 0;
  $("#micBtn").addEventListener("click", async () => {
    if (micStream || !candlesReady) return;
    try { micStream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { $("#cakeHint").textContent = "没法用麦克风也没关系，点一下蜡烛就能吹灭它"; return; }
    const a = ac(); if (a.state === "suspended") a.resume();
    const src = a.createMediaStreamSource(micStream), an = a.createAnalyser();
    an.fftSize = 512; src.connect(an);
    const buf = new Uint8Array(an.fftSize);
    $("#micBtn").textContent = "🌬️ 对着手机用力吹～";
    let strong = 0;
    const check = () => {
      an.getByteTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      if (Math.sqrt(sum / buf.length) > .16) { strong++; if (strong % 7 === 0) { const lit = $$(".candle.lit:not(.out)"); if (lit.length) blowOut(lit[Math.floor(Math.random() * lit.length)]); } }
      else strong = Math.max(0, strong - 1);
      if (micStream) micRaf = requestAnimationFrame(check);
    };
    check();
  });
  function stopMic() {
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; cancelAnimationFrame(micRaf); }
    $("#micBtn").textContent = "🎤 对着麦克风吹蜡烛";
  }

  /* ---------- 3 letter ---------- */
  const env = $("#envelope"), overlay = $("#letterOverlay");
  let letterRead = store.get("letterRead", false), letterSkip = false, letterOpening = false;
  async function enterLetter(st) {
    env.classList.remove("in", "open"); void env.offsetWidth;
    $(".stage-hint", st).classList.add("show");
    await sleep(400);
    env.classList.add("in"); sfx.whoosh();
    await sleep(1100);
    $("#envHint").classList.add("show");
    if (letterRead) complete(2);
  }
  async function openLetter() {
    if (letterOpening || !env.classList.contains("in")) return; letterOpening = true;
    env.classList.add("open"); sfx.chime();
    await sleep(1100);
    overlay.hidden = false; document.body.style.overflow = "hidden";
    $("#closeLetter").hidden = true;
    const L = G.letter, body = $("#letterBody");
    body.innerHTML = ""; $("#letterSign").textContent = ""; $("#letterDate").textContent = "";
    letterSkip = false;
    await sleep(800);
    $("#letterGreet").textContent = "";
    if (L.greeting) await typeInto($("#letterGreet"), L.greeting, 90);
    for (const para of L.paragraphs) {
      const p = document.createElement("p"); body.appendChild(p);
      const html = esc(para).replace(/\[\[(.+?)\]\]/g, '<span class="sticker">$1</span>');
      if (letterSkip) { p.innerHTML = html; continue; }
      const plain = Array.from(para.replace(/\[\[(.+?)\]\]/g, "$1"));
      p.classList.add("caret");
      for (let k = 1; k <= plain.length; k++) {
        if (letterSkip) break;
        p.textContent = plain.slice(0, k).join("");
        await sleep(/[，。！？、；…]/.test(plain[k - 1]) ? 260 : 80);
      }
      p.classList.remove("caret"); p.innerHTML = html;
      if (!letterSkip) await sleep(400);
    }
    $("#letterSign").textContent = L.sign; $("#letterDate").textContent = L.date;
    await sleep(500);
    $("#closeLetter").hidden = false;
    letterOpening = false;
  }
  env.addEventListener("click", openLetter);
  env.addEventListener("keydown", e => { if (e.key === "Enter") openLetter(); });
  $("#paper").addEventListener("click", e => {
    const s = e.target.closest(".sticker");
    if (!s) { letterSkip = true; return; }
    const r = s.getBoundingClientRect();
    const pops = /太阳/.test(s.textContent) ? ["☀️", "🌅", "✨", "🌻"] : ["🍞", "🎂", "🧸", "✨"];
    pops.forEach((em, i) => {
      const b = document.createElement("span"); b.className = "pop-bread"; b.textContent = em;
      b.style.left = (r.left + r.width / 2 - 14 + (i - 1.5) * 18) + "px"; b.style.top = (r.top - 10) + "px";
      b.style.animationDelay = i * 60 + "ms";
      document.body.appendChild(b); setTimeout(() => b.remove(), 1300);
    });
    sfx.blip(880 + Math.random() * 400);
  });
  $("#closeLetter").addEventListener("click", () => {
    overlay.hidden = true; document.body.style.overflow = ""; env.classList.remove("open");
    $("#envHint").textContent = "想再读一遍，就再点一下信封";
    letterRead = true; store.set("letterRead", true);
    complete(2);
  });

  /* ---------- 4 diary ---------- */
  let page = 0;
  const diary = $("#diary");
  function renderPage(i) {
    const it = G.illustrations[i];
    const el = document.createElement("figure"); el.className = "page"; el.style.margin = "0";
    el.innerHTML = `<span class="day">DAY ${i + 1}</span><img src="${it.src}" alt="${esc(it.caption)}"><p></p>`;
    el.querySelector("img").addEventListener("click", () => lightbox(it.src, it.caption));
    diary.appendChild(el);
    $("#diaryCount").textContent = `${i + 1} / ${G.illustrations.length}`;
    setTimeout(() => typeInto(el.querySelector("p"), it.caption, 90), 500);
  }
  async function enterDiary(st) {
    diary.innerHTML = ""; page = 0;
    G.illustrations.forEach(it => { const i = new Image(); i.src = it.src; });
    $(".diary-head", st).classList.add("show");
    await sleep(300);
    renderPage(0);
    await sleep(1400);
    $("#diaryNext").hidden = false;
    $("#diaryNext").textContent = "翻到下一页 ›";
    $("#diaryNext").classList.add("show");
  }
  $("#diaryNext").addEventListener("click", async () => {
    if (page >= G.illustrations.length - 1) return;
    const old = $(".page:last-child", diary);
    old.classList.add("out"); sfx.page();
    page++;
    renderPage(page);
    setTimeout(() => old.remove(), 700);
    if (page === G.illustrations.length - 1) {
      $("#diaryNext").hidden = true;
      await sleep(1800);
      complete(3);
    }
  });

  /* ---------- 5 gacha ---------- */
  const cards = G.cards.map((c, i) => ({ ...c, id: i }));
  const ur = cards.find(c => c.rarity === "UR");
  const rest = cards.filter(c => c !== ur);
  let order = store.get("order", null);
  if (!order || order.length !== rest.length) {
    order = rest.map(c => c.id).sort(() => Math.random() - .5);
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
    draw.hidden = true; draw.innerHTML = ""; $("#flipHint").hidden = true;
    $("#nextPack").hidden = true;
  }
  async function enterGacha(st) {
    $("#albumBtn").hidden = !owned.length;
    if (packIdx >= packs.length) {
      pack.hidden = true; $("#packHint").hidden = false; $("#packHint").textContent = "两包都开完啦";
      $("#nextPack").hidden = false; $("#nextPack").textContent = "重新开包，再玩一次";
      await steps(st);
      complete(4);
      return;
    }
    resetPackUI();
    $("#packHint").hidden = true;
    await steps(st, 500);
    $("#packHint").hidden = false;
  }
  let opening = false;
  async function openPack() {
    if (opening || pack.classList.contains("torn")) return; opening = true;
    pack.classList.add("torn");
    const t = now(); for (let i = 0; i < 6; i++) tone(300 + Math.random() * 900, t + i * .03, .08, "sawtooth", .03);
    await sleep(500); pack.classList.add("gone"); $("#packHint").hidden = true;
    await sleep(450); pack.hidden = true;
    draw.hidden = false; $("#flipHint").hidden = false;
    let flipped = 0;
    const list = packs[packIdx];
    list.forEach((id, i) => {
      const c = cards[id];
      const el = document.createElement("div");
      el.className = "card"; el.dataset.r = c.rarity; el.style.animationDelay = i * 0.15 + "s";
      el.innerHTML = c.rarity === "UR"
        ? `<div class="face back">🍞</div><div class="face front"><img src="${c.img}" alt=""><span class="rar">UR</span><span class="urcap">${esc(c.name)} · ${esc(c.title)}</span></div>`
        : `<div class="face back">🍞</div><div class="face front"><span class="rar">${c.rarity}</span><span class="glyph">${esc(c.glyph)}</span><span class="cname">${esc(c.name)}</span><span class="ctitle">${esc(c.title)}</span><span class="ccoupon">${esc(c.coupon)}</span></div>`;
      setTimeout(() => sfx.blip(500 + i * 80), i * 150);
      el.addEventListener("click", () => {
        if (el.classList.contains("flip")) { if (c.rarity === "UR") bigReveal(c); return; }
        el.classList.add("flip"); flipped++;
        if (!owned.includes(id)) { owned.push(id); store.set("owned", owned); }
        if (c.rarity === "UR") setTimeout(() => bigReveal(c), 650);
        else if (c.rarity === "SSR") { setTimeout(() => confetti(70, true), 300); sfx.chime(); }
        else tone(c.rarity === "SR" ? 990 : 700, now(), .3, "sine", .1);
        if (flipped === list.length) packDone();
      });
      draw.appendChild(el);
    });
    opening = false;
  }
  function packDone() {
    packIdx++; store.set("packIdx", packIdx);
    $("#flipHint").hidden = true;
    $("#albumBtn").hidden = false;
    $("#nextPack").hidden = false;
    if (packIdx < packs.length) $("#nextPack").textContent = "再开一包";
    else { $("#nextPack").textContent = "重新开包，再玩一次"; setTimeout(() => complete(4), 1200); }
  }
  pack.addEventListener("click", openPack);
  pack.addEventListener("keydown", e => { if (e.key === "Enter") openPack(); });
  $("#nextPack").addEventListener("click", () => {
    if (packIdx >= packs.length) { packIdx = 0; store.set("packIdx", 0); }
    resetPackUI(); pack.classList.add("show");
    pack.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  function bigReveal(c) {
    const o = document.createElement("div"); o.className = "reveal-card";
    o.innerHTML = `<div class="rays"></div><span class="tag">UR · 隐藏款 · 出现概率 千亿分之一</span>
      <div class="big"><img src="${c.img}" alt=""></div>
      <h3>${esc(c.name)} · ${esc(c.coupon)}</h3><p>${esc(c.desc)}</p>
      <button class="btn small gold">收下这张卡</button>`;
    document.body.appendChild(o);
    confetti(200, true); sfx.fanfare();
    o.querySelector("button").addEventListener("click", () => o.remove());
  }
  $("#albumBtn").addEventListener("click", () => {
    const grid = $("#albumGrid"); grid.innerHTML = "";
    const rank = r => ["UR", "SSR", "SR", "R"].indexOf(r);
    const list = cards.filter(c => owned.includes(c.id)).sort((a, b) => rank(a.rarity) - rank(b.rarity));
    list.forEach(c => {
      const d = document.createElement("div"); d.className = "coupon"; d.dataset.r = c.rarity;
      d.innerHTML = `<span class="g">${esc(c.glyph)}</span><div><b>${esc(c.coupon)}</b><em>${c.rarity}</em><small>${esc(c.name)} · ${esc(c.desc)}</small></div>`;
      grid.appendChild(d);
    });
    if (!list.length) grid.innerHTML = "<p>还没有抽到券哦</p>";
    $("#album").hidden = false; document.body.style.overflow = "hidden";
  });
  $("#closeAlbum").addEventListener("click", () => { $("#album").hidden = true; document.body.style.overflow = ""; });

  /* ---------- 6 photos ---------- */
  const photosEl = $("#photos");
  const nextBday = new Date("2027-12-05T00:00:00+08:00").getTime();
  async function enterPhotos(st) {
    photosEl.innerHTML = ""; $("#tbc").hidden = true; $("#tbcText").textContent = "";
    $(".stage-hint", st).classList.add("show");
    let developed = 0;
    G.photos.forEach((p, i) => {
      const f = document.createElement("figure"); f.className = "polaroid photo raw"; f.style.margin = "0";
      f.style.animationDelay = (0.3 + i * 0.35) + "s";
      f.innerHTML = `<div class="film"><img src="${p.src}" alt="${esc(p.caption)}"></div><p></p>`;
      f.addEventListener("click", () => {
        if (!f.classList.contains("raw")) { lightbox(p.src, p.caption); return; }
        f.classList.remove("raw"); sfx.chime();
        setTimeout(() => typeInto(f.querySelector("p"), p.caption, 90), 1600);
        developed++;
        if (developed === G.photos.length) setTimeout(afterPhotos, 3200);
      });
      photosEl.appendChild(f);
    });
  }
  async function afterPhotos() {
    const tbc = $("#tbc"); tbc.hidden = false;
    const days = Math.max(0, Math.ceil((nextBday - Date.now()) / 86400000));
    $("#nextBday").textContent = days > 0 ? `距离解锁还有 ${days} 天` : "已经可以更新啦";
    $(".drop", tbc).style.animation = "none"; void tbc.offsetWidth; $(".drop", tbc).style.animation = "";
    tbc.scrollIntoView({ behavior: "smooth", block: "center" });
    sfx.thump();
    await sleep(1300);
    await typeInto($("#tbcText"), "未完待续……", 200);
    await steps(tbc, 500);
    await sleep(600);
    complete(5);
  }

  /* ---------- 7 end ---------- */
  let posterUrl = "";
  async function enterEnd(st) {
    const t = $("#endTitle");
    const txt = ["生", "日", "快", "乐", "<br>", ...[...G.toName].map(ch => `<b>${ch}</b>`)];
    t.innerHTML = txt.map((ch, i) => ch === "<br>" ? "<br>" : `<span class="${ch.startsWith("<b>") ? "hl" : ""}" style="animation-delay:${i * .12}s">${ch.replace(/<\/?b>/g, "")}</span>`).join("");
    sfx.fanfare();
    await sleep(1400);
    confetti(150);
    $(".end-sub", st).classList.add("show");
    await sleep(500);
    $("#printer").classList.add("show");
    $("#printerPaper").classList.remove("out");
    if (!posterUrl) posterUrl = await makePoster();
    $("#posterImg").src = posterUrl; $("#posterDl").href = posterUrl;
    await sleep(500);
    $("#printerPaper").classList.add("out");
    const tt = now(); for (let i = 0; i < 30; i++) tone(180 + (i % 2) * 40, tt + i * .1, .06, "square", .02);
    await sleep(3300);
    await steps(st, 400, "#posterTip, .end-actions");
    complete(6);
  }
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  async function makePoster() {
    try { await document.fonts.load('80px "ZCOOL KuaiLe"', "生日快乐" + G.toName); await document.fonts.load('60px "Long Cang"', "千亿分之一的你"); } catch (e) {}
    const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.fillStyle = "#f8efe1"; x.fillRect(0, 0, W, H);
    const img = await loadImg("assets/img/ill6_poster.webp");
    const fx = 70, fy = 70, fw = W - 140, fh = 1360;
    x.save(); x.shadowColor = "rgba(74,50,38,.25)"; x.shadowBlur = 40; x.shadowOffsetY = 14;
    x.fillStyle = "#fff"; rr(x, fx - 20, fy - 20, fw + 40, fh + 200, 18); x.fill(); x.restore();
    x.save(); rr(x, fx, fy, fw, fh, 10); x.clip();
    const s = Math.max(fw / img.width, fh / img.height);
    x.drawImage(img, fx + (fw - img.width * s) / 2, fy, img.width * s, img.height * s);
    x.restore();
    x.fillStyle = "#4a3226"; x.textAlign = "center";
    x.font = '64px "Long Cang", "KaiTi", cursive'; x.fillText("千亿分之一的你", W / 2, fy + fh + 115);
    x.font = '108px "ZCOOL KuaiLe", "PingFang SC", sans-serif'; x.fillText(`生日快乐，${G.toName}`, W / 2, 1720);
    x.font = '36px "PingFang SC", "Microsoft YaHei", sans-serif'; x.fillStyle = "#e8964a"; x.fillText("HAPPY BIRTHDAY · 2026.12.05", W / 2, 1790);
    x.fillStyle = "#8a7464"; x.font = '28px "PingFang SC", "Microsoft YaHei", sans-serif'; x.fillText(`Bread Café 特别营业 · from ${G.fromName}`, W / 2, 1850);
    return c.toDataURL("image/png");
  }

  // credits
  $("#creditsBtn").addEventListener("click", () => {
    const cr = $("#credits"), roll = $("#roll");
    roll.innerHTML = `<h3>Bread Café · 生日特别营业</h3>` +
      G.credits.map(([k, v]) => `<dl><dt>${esc(k)}</dt><dd>${esc(v)}</dd></dl>`).join("") +
      `<p class="fin">生日快乐，${esc(G.toName)}<small>THANK YOU FOR PLAYING</small></p>`;
    roll.style.animation = "none"; void roll.offsetWidth; roll.style.animation = "";
    cr.hidden = false; $(".end-card", cr)?.remove();
    const end = () => {
      if ($(".end-card", cr)) return;
      roll.style.animation = "none"; roll.innerHTML = "";
      const e = document.createElement("div"); e.className = "end-card";
      e.innerHTML = `<div class="tbc-big">To be continued……</div><p>下一次更新：2027.12.05</p><p>Bread Café 今日营业结束，谢谢光临</p><button class="btn small gold">回到店里</button>`;
      cr.appendChild(e);
      e.querySelector("button").addEventListener("click", () => { cr.hidden = true; });
    };
    roll.onanimationend = end;
    $("#skipCredits").onclick = end;
  });

  /* ================= flow: lock → door → intro → chapters ================= */
  const unlockAt = new Date(G.unlockAt).getTime();
  function show(id) { ["lock", "door"].forEach(s => $("#" + s).hidden = s !== id); }
  function startLock() {
    show("lock");
    const els = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    const tick = () => {
      const left = unlockAt - Date.now();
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
    $("#doorBtn").addEventListener("click", async () => {
      try { ac().resume(); } catch (e) {}
      sfx.bell(); playBgm();
      $("#door").classList.add("open");
      await sleep(1100);
      show(null);
      $("#app").hidden = false;
      if (maxCh > 0) {
        const at = Math.min(maxCh, CH.length - 1);
        await talk([{ face: "encouragement", text: `欢迎回来！上次你走到了「${CH[at].name}」，我们接着来～` }], true);
        goTo(at);
      } else {
        await talk(G.intro, true);
        goTo(0);
      }
    }, { once: true });
  }
  paintProgress();
  if (!preview && Date.now() < unlockAt) startLock(); else startDoor();
})();
