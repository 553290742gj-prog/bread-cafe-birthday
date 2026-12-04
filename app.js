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
  $("#pcTo").textContent = G.toName;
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
    bell() { const t = now(); tone(1568, t, 1.2, "sine", .2); tone(2093, t + .12, 1.4, "sine", .16); tone(2637, t + .24, 1.4, "sine", .08); },
    chime() { const t = now(); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * .07, .6, "sine", .12)); },
    jingle() { const t = now(); for (let i = 0; i < 6; i++) { tone(2400 + Math.random() * 900, t + i * .05, .18, "sine", .05); } },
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
  let fadeIv = 0;
  function fadeVol(to, ms = 800) {
    clearInterval(fadeIv);
    const from = bgm.volume, t0 = performance.now();
    fadeIv = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); bgm.volume = from + (to - from) * k; if (k >= 1) clearInterval(fadeIv); }, 30);
  }
  function playBgm() { bgm.volume = 0; bgm.play().then(() => { musicBtn.classList.add("on"); fadeVol(.4, 2500); }).catch(() => musicBtn.classList.remove("on")); }
  function duck(on) { fadeVol(on ? .06 : .4, on ? 500 : 1500); }
  musicBtn.addEventListener("click", () => { if (bgm.paused) playBgm(); else { bgm.pause(); musicBtn.classList.remove("on"); } });

  /* ================= snow ================= */
  const sn = $("#snow"), sx = sn.getContext("2d");
  let flakes = [];
  function sizeSnow() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    sn.width = innerWidth * d; sn.height = innerHeight * d;
    const n = Math.round(Math.min(50, innerWidth / 8));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * sn.width, y: Math.random() * sn.height, r: (.8 + Math.random() * 2.2) * d, v: (.3 + Math.random() * .8) * d, a: Math.random() * 6.28, o: .35 + Math.random() * .5 }));
  }
  function snowLoop() {
    if (document.hidden) { setTimeout(snowLoop, 500); return; }
    sx.clearRect(0, 0, sn.width, sn.height);
    for (const f of flakes) {
      f.y += f.v; f.a += .01; f.x += Math.sin(f.a) * .4;
      if (f.y > sn.height + 5) { f.y = -5; f.x = Math.random() * sn.width; }
      sx.globalAlpha = f.o; sx.fillStyle = "#fff";
      sx.beginPath(); sx.arc(f.x, f.y, f.r, 0, 6.283); sx.fill();
    }
    sx.globalAlpha = 1;
    requestAnimationFrame(snowLoop);
  }
  sizeSnow(); addEventListener("resize", sizeSnow); snowLoop();

  /* ================= confetti ================= */
  const cv = $("#confetti"), cx = cv.getContext("2d");
  let parts = [], raf = 0;
  function confetti(n = 120, gold = false) {
    const d = devicePixelRatio || 1;
    cv.width = innerWidth * d; cv.height = innerHeight * d;
    const cols = gold ? ["#f2c45a", "#ffe39a", "#e8c67a", "#fff"] : ["#b3303c", "#e2434f", "#2e5a48", "#3fae7c", "#e8c67a", "#fff"];
    for (let i = 0; i < n; i++) parts.push({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .4,
      vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, c: cols[i % cols.length], em: Math.random() < .08 ? ["🍞", "❄️", "⭐"][i % 3] : ""
    });
    if (!raf) loop();
  }
  function loop() {
    const d = devicePixelRatio || 1;
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => {
      p.x += p.vx * d; p.y += p.vy * d; p.r += p.vr; p.vy += .03;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      if (p.em) { cx.font = `${18 * d}px serif`; cx.fillText(p.em, 0, 0); }
      else { cx.fillStyle = p.c; cx.fillRect(-p.w * d / 2, -p.h * d / 2, p.w * d, p.h * d); }
      cx.restore();
    });
    parts = parts.filter(p => p.y < cv.height + 40);
    raf = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  /* ================= helpers ================= */
  async function steps(el, gap = 380, sel = ".step") {
    for (const s of $$(sel, el)) { if (!s.closest("[hidden]") && !s.classList.contains("show")) { s.classList.add("show"); await sleep(gap); } }
  }
  function resetSteps(el) { $$(".step", el).forEach(s => s.classList.remove("show")); }
  async function typeInto(el, text, speed = 60) {
    el.textContent = "";
    const chars = Array.from(text);
    for (let k = 1; k <= chars.length; k++) { el.textContent = chars.slice(0, k).join(""); await sleep(speed); }
  }
  const buzz = p => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  function restartAnim(el) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
  function lightbox(src, cap) { $("#lightImg").src = src; $("#lightCap").textContent = cap; $("#lightbox").hidden = false; }
  $("#lightbox").addEventListener("click", () => $("#lightbox").hidden = true);

  /* ================= NPC talk ================= */
  const talkEl = $("#talk"), npcWrap = $("#npcWrap"), npc = $("#npc"), dlg = $("#dialogText");
  const FACES = ["default", "encouragement", "help", "listening", "wait", "not_ready", "restart"];
  FACES.forEach(f => { const i = new Image(); i.src = `assets/img/npc_${f}.webp`; });
  ["orn_r", "orn_g", "orn_y", "cake"].forEach(f => { const i = new Image(); i.src = `assets/img/${f}.webp`; });
  function talk(lines, solid = false) {
    return new Promise(resolve => {
      if (!lines || !lines.length) return resolve();
      talkEl.classList.toggle("solid", solid);
      talkEl.hidden = false;
      restartAnim(npcWrap);
      let i = -1, typing = null, full = [], done = false;
      const finish = () => {
        if (done) return; done = true;
        clearInterval(typing);
        talkEl.removeEventListener("click", onClick); $("#skipTalk").removeEventListener("click", onSkip);
        talkEl.classList.add("leaving");
        setTimeout(() => { talkEl.hidden = true; talkEl.classList.remove("leaving"); resolve(); }, 220);
      };
      const next = () => {
        if (typing) { clearInterval(typing); typing = null; dlg.textContent = full.join(""); return; }
        i++;
        if (i >= lines.length) return finish();
        const l = lines[i], face = FACES.includes(l.face) ? l.face : "default";
        const src = `assets/img/npc_${face}.webp`;
        if (!npc.src.endsWith(src)) { npc.src = src; npcWrap.classList.remove("pop"); void npcWrap.offsetWidth; npcWrap.classList.add("pop"); }
        full = Array.from(l.text); let k = 0; dlg.textContent = "";
        sfx.blip(700 + Math.random() * 200);
        typing = setInterval(() => {
          dlg.textContent = full.slice(0, ++k).join("");
          if (k >= full.length) { clearInterval(typing); typing = null; }
        }, 30);
      };
      const onClick = e => { if (e.target.id !== "skipTalk") next(); };
      const onSkip = e => { e.stopPropagation(); finish(); };
      talkEl.addEventListener("click", onClick); $("#skipTalk").addEventListener("click", onSkip);
      next();
    });
  }

  /* ================= chapters ================= */
  const CH = [
    { id: "profile", icon: "📋", name: "店长档案",   sub: "Who's the manager?", enter: enterProfile },
    { id: "cake",    icon: "🎂", name: "圣诞蛋糕",   sub: "Make a wish",        enter: enterCake },
    { id: "letter",  icon: "💌", name: "一封信",     sub: "A letter for you",   enter: enterLetter },
    { id: "tokyo",   icon: "🗼", name: "云过东京圣诞", sub: "Christmas in Tokyo", enter: enterTokyo },
    { id: "diary",   icon: "📖", name: "生日日记",   sub: "Birthday diary",     enter: enterDiary },
    { id: "gacha",   icon: "🎁", name: "圣诞卡包",   sub: "Gifts from Santa",   enter: enterGacha },
    { id: "photos",  icon: "📷", name: "我们的存档", sub: "Our memories",       enter: enterPhotos },
    { id: "end",     icon: "⭐", name: "最后的礼物", sub: "One more gift",      enter: enterEnd }
  ];
  const NUM = ["一", "二", "三", "四", "五", "六", "七", "八"];
  let maxCh = Math.min(store.get("maxCh", 0), CH.length - 1);
  let cur = -1, busy = false;
  const prog = $("#progress");
  CH.forEach((c, i) => {
    const b = document.createElement("button");
    b.textContent = c.icon; b.setAttribute("aria-label", c.name);
    b.addEventListener("click", () => { if (i <= maxCh && i !== cur && !busy) goTo(i, false); });
    prog.appendChild(b);
  });
  function paintProgress() {
    $$("button", prog).forEach((b, i) => { b.classList.toggle("done", i < maxCh && i !== cur); b.classList.toggle("now", i === cur); });
  }
  const stageOf = i => $("#ch-" + CH[i].id);

  async function goTo(i, showTitle = true) {
    busy = true;
    const iris = $("#iris");
    iris.classList.add("cover"); sfx.whoosh();
    await sleep(470);
    $$(".stage").forEach(s => s.classList.remove("active"));
    const st = stageOf(i);
    st.classList.add("active");
    const nb = $(".next-btn", st); if (nb) nb.hidden = true;
    cur = i; paintProgress();
    window.scrollTo({ top: 0 });
    resetSteps(st);
    iris.classList.remove("cover");
    if (showTitle) {
      const tc = $("#titlecard");
      tc.classList.remove("g", "y"); if (i % 3 === 1) tc.classList.add("g"); if (i % 3 === 2) tc.classList.add("y");
      $("#tcNo").textContent = `第 ${NUM[i]} 章`; $("#tcName").textContent = CH[i].name; $("#tcIcon").textContent = CH[i].icon; $("#tcSub").textContent = CH[i].sub;
      tc.hidden = false; restartAnim(tc);
      $$("#tcIcon, #tcNo, #tcName, #tcSub, #titlecard .line").forEach(restartAnim);
      sfx.jingle();
      await sleep(1650);
      tc.hidden = true;
    } else await sleep(300);
    busy = false;
    CH[i].enter(st);
  }
  function complete(i) {
    if (maxCh < i + 1) { maxCh = Math.min(i + 1, CH.length - 1); store.set("maxCh", maxCh); }
    paintProgress();
    const st = stageOf(i), nb = $(".next-btn", st);
    if (!nb || i >= CH.length - 1 || cur !== i) return;
    nb.hidden = false; sfx.pop(); buzz(15);
    setTimeout(() => { const r = nb.getBoundingClientRect(); if (r.bottom > innerHeight - 20) nb.scrollIntoView({ behavior: "smooth", block: "center" }); }, 250);
  }
  $$(".stage .next-btn").forEach(nb => nb.addEventListener("click", async () => {
    if (busy) return;
    nb.hidden = true;
    await talk(G.interludes[cur]);
    goTo(cur + 1);
  }));

  /* ---------- 1 profile ---------- */
  async function enterProfile(st) {
    const stamp = $("#stamp"), dd = $$(".file-info dd", st).pop(), folder = $(".folder", st);
    stamp.classList.remove("slam"); dd.textContent = "？？？";
    await sleep(200);
    for (const s of $$(".step:not(.file-note)", st)) { s.classList.add("show"); sfx.blip(500 + Math.random() * 300); await sleep(320); }
    await sleep(500);
    dd.textContent = "……";
    await sleep(700);
    stamp.classList.add("slam");
    await sleep(330);
    sfx.thump(); folder.classList.add("shake"); setTimeout(() => folder.classList.remove("shake"), 400);
    dd.textContent = "就是你！";
    await sleep(600);
    $(".file-note", st).classList.add("show");
    await sleep(900);
    complete(0);
  }

  /* ---------- 2 cake ---------- */
  const candlesEl = $("#candles");
  // candle bases sit on the back half of the cake top (ellipse in the 320px cake photo)
  const CANDLE_POS = [200, 235, 270, 305, 340].map(a => { const r = a * Math.PI / 180; return [160 + 86 * Math.cos(r), 125 + 40 * Math.sin(r)]; });
  CANDLE_POS.forEach(([x, y]) => {
    const c = document.createElement("div");
    c.className = "candle"; c.style.left = (x - 3.5) + "px"; c.style.top = (y - 38) + "px"; c.style.zIndex = Math.round(y);
    c.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
    c.addEventListener("click", () => blowOut(c));
    candlesEl.appendChild(c);
  });
  let cakeDone = store.get("cakeDone", false), celebrated = false, candlesReady = false;
  async function enterCake(st) {
    const cake = $("#cake"), hint = $("#cakeHint");
    $("#wishBox").hidden = true; $("#wishSaved").hidden = true; $("#cakeActions").hidden = false; celebrated = false; candlesReady = false;
    $$(".candle").forEach(c => c.classList.remove("lit", "out"));
    cake.classList.remove("in"); void cake.offsetWidth;
    hint.textContent = "生日蛋糕来咯——";
    await steps(st, 300, ".stage-ttl, #cakeHint");
    cake.classList.add("in");
    await sleep(700); sfx.thump();
    await sleep(500);
    hint.textContent = "点上蜡烛……";
    for (const [k, c] of $$(".candle").entries()) { c.classList.add("lit"); tone(660 + k * 110, now(), .3, "sine", .1); await sleep(380); }
    candlesReady = true;
    await sleep(400);
    hint.textContent = "先闭上眼睛许个愿，然后吹灭蜡烛";
    $("#cakeActions").classList.add("show");
    if (cakeDone) complete(1);
  }
  function blowOut(c) {
    if (!candlesReady || !c.classList.contains("lit") || c.classList.contains("out")) return;
    c.classList.add("out"); tone(220, now(), .25, "sine", .05); buzz(12);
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
    env.classList.remove("in", "open", "pull"); $("#ch-letter").classList.remove("opening"); void env.offsetWidth;
    await steps(st, 300, ".kicker, .stage-ttl");
    env.classList.add("in"); sfx.whoosh();
    await sleep(1100);
    $("#envHint").classList.add("show");
    if (letterRead) complete(2);
  }
  async function openLetter() {
    if (letterOpening || !env.classList.contains("in")) return; letterOpening = true;
    $("#ch-letter").classList.add("opening"); env.classList.add("open"); sfx.chime();
    await sleep(1150);
    env.classList.add("pull"); sfx.page();
    await sleep(450);
    overlay.hidden = false; overlay.scrollTop = 0; document.body.style.overflow = "hidden";
    $("#closeLetter").hidden = true;
    const L = G.letter, body = $("#letterBody");
    body.innerHTML = ""; $("#letterSign").textContent = ""; $("#letterDate").textContent = "";
    letterSkip = false;
    restartAnim($("#paper"));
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
        await sleep(/[，。！？、；…]/.test(plain[k - 1]) ? 220 : 55);
        if (k % 12 === 0) { const r = p.getBoundingClientRect(); if (r.bottom > innerHeight - 80) overlay.scrollBy({ top: r.bottom - innerHeight + 120, behavior: "smooth" }); }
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
    const pops = /太阳/.test(s.textContent) ? ["☀️", "🌅", "✨", "🌻"] : ["🍞", "🎂", "🎄", "✨"];
    pops.forEach((em, i) => {
      const b = document.createElement("span"); b.className = "pop-bread"; b.textContent = em;
      b.style.left = (r.left + r.width / 2 - 14 + (i - 1.5) * 18) + "px"; b.style.top = (r.top - 10) + "px";
      b.style.animationDelay = i * 60 + "ms";
      document.body.appendChild(b); setTimeout(() => b.remove(), 1300);
    });
    sfx.blip(880 + Math.random() * 400);
  });
  $("#closeLetter").addEventListener("click", () => {
    overlay.hidden = true; document.body.style.overflow = ""; env.classList.remove("open", "pull"); $("#ch-letter").classList.remove("opening");
    $("#envHint").textContent = "想再读一遍，就再点一下信封";
    letterRead = true; store.set("letterRead", true);
    complete(2);
  });

  /* ---------- 4 tokyo ---------- */
  const T = G.tokyo, postcard = $("#postcard"), spotsEl = $("#spots"), tkText = $("#tkText"), pcImg = $("#pcImg");
  let lit = [], tokyoBusy = false;
  function paintTokyo() {
    const k = lit.length;
    pcImg.style.filter = k >= T.spots.length ? "none" : `grayscale(${.85 - k * .28}) brightness(${.45 + k * .18})`;
    $("#pcStamps").innerHTML = lit.map(i => `<span>${T.spots[i].icon}</span>`).join("");
    $$("button", spotsEl).forEach((b, i) => b.classList.toggle("on", lit.includes(i)));
  }
  async function enterTokyo(st) {
    postcard.classList.remove("flip");
    lit = store.get("tokyoLit", []);
    spotsEl.innerHTML = T.spots.map(s => `<button><b>${s.icon}</b>${esc(s.name)}</button>`).join("");
    $$("button", spotsEl).forEach((b, i) => b.addEventListener("click", () => lightSpot(i)));
    $("#pcMsg").innerHTML = "";
    paintTokyo();
    tkText.textContent = T.intro;
    await steps(st, 450);
    if (lit.length >= T.spots.length) { await sleep(400); flipPostcard(true); }
  }
  async function lightSpot(i) {
    if (tokyoBusy || lit.includes(i)) { tkText.innerHTML = `<em>${esc(T.spots[i].icon + " " + T.spots[i].name)}</em><br>${esc(T.spots[i].text)}`; return; }
    lit.push(i); store.set("tokyoLit", lit); buzz(15);
    sfx.jingle(); tone(880 + lit.length * 220, now() + .1, .5, "sine", .1);
    paintTokyo();
    tkText.innerHTML = `<em>${esc(T.spots[i].icon + " " + T.spots[i].name)}</em><br>${esc(T.spots[i].text)}`;
    if (lit.length >= T.spots.length) {
      tokyoBusy = true;
      await sleep(1600);
      confetti(90, true);
      await flipPostcard(false);
      tokyoBusy = false;
    }
  }
  async function flipPostcard(instant) {
    postcard.classList.add("flip"); sfx.whoosh();
    tkText.textContent = "一张来自东京的明信片 · 轻点可以翻面";
    const msg = $("#pcMsg");
    if (instant) msg.innerHTML = esc(T.postcard) + `<span class="sg">${esc(T.postcardSign)}</span>`;
    else {
      await sleep(900);
      msg.textContent = "";
      const chars = Array.from(T.postcard);
      for (let k = 1; k <= chars.length; k++) { msg.textContent = chars.slice(0, k).join(""); await sleep(/[，。——\n]/.test(chars[k - 1]) ? 220 : 75); }
      msg.innerHTML = esc(T.postcard) + `<span class="sg">${esc(T.postcardSign)}</span>`;
      await sleep(600);
    }
    complete(3);
  }
  postcard.addEventListener("click", () => { if (lit.length >= T.spots.length && !tokyoBusy) { postcard.classList.toggle("flip"); sfx.page(); } });

  /* ---------- 5 diary ---------- */
  let page = 0;
  const diary = $("#diary");
  function renderPage(i) {
    const it = G.illustrations[i];
    const el = document.createElement("figure"); el.className = "page";
    el.innerHTML = `<span class="day">DAY ${i + 1}</span><img src="${it.src}" alt="${esc(it.caption)}"><p></p>`;
    el.querySelector("img").addEventListener("click", () => lightbox(it.src, it.caption));
    diary.appendChild(el);
    $("#diaryCount").textContent = `${i + 1} / ${G.illustrations.length}`;
    setTimeout(() => typeInto(el.querySelector("p"), it.caption, 90), 500);
  }
  async function enterDiary(st) {
    diary.innerHTML = ""; page = 0;
    G.illustrations.forEach(it => { const i = new Image(); i.src = it.src; });
    $("#diaryNext").hidden = false;
    $(".diary-head", st).classList.add("show");
    await sleep(300);
    renderPage(0);
    await sleep(1400);
    $("#diaryNext").classList.add("show");
  }
  let tx0 = null;
  diary.addEventListener("touchstart", e => { tx0 = e.touches[0].clientX; }, { passive: true });
  diary.addEventListener("touchend", e => {
    if (tx0 == null) return; const dx = e.changedTouches[0].clientX - tx0; tx0 = null;
    if (dx < -45 && !$("#diaryNext").hidden && $("#diaryNext").classList.contains("show")) $("#diaryNext").click();
  }, { passive: true });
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
      complete(4);
    }
  });

  /* ---------- 6 gacha ---------- */
  const cards = G.cards.map((c, i) => ({ ...c, id: i }));
  const ur = cards.find(c => c.rarity === "UR");
  const rest = cards.filter(c => c !== ur);
  let order = store.get("order", null);
  if (!order || order.length !== rest.length || order.some(id => !rest.find(c => c.id === id))) {
    order = rest.map(c => c.id).sort(() => Math.random() - .5);
    const ssr = rest.find(c => c.rarity === "SSR");
    if (ssr) { order = order.filter(x => x !== ssr.id); order.splice(4 + Math.floor(Math.random() * (order.length - 3)), 0, ssr.id); }
    store.set("order", order);
  }
  const packs = [order.slice(0, 4).concat(ur.id), order.slice(4)];
  let packIdx = store.get("packIdx", 0);
  let owned = store.get("owned", []).filter(id => cards[id]);
  const pack = $("#pack"), draw = $("#draw");
  function resetPackUI() {
    pack.classList.remove("torn", "gone"); pack.hidden = false;
    $("#packCount").textContent = `FOR ${G.toName} · ${packIdx + 1} / ${packs.length}`;
    $("#packHint").hidden = false; $("#packHint").textContent = "点一下礼物，拉开丝带";
    draw.hidden = true; draw.innerHTML = ""; $("#flipHint").hidden = true;
    $("#nextPack").hidden = true;
  }
  async function enterGacha(st) {
    $("#albumBtn").hidden = !owned.length;
    if (packIdx >= packs.length) {
      pack.hidden = true; $("#packHint").hidden = false; $("#packHint").textContent = "两包礼物都拆完啦";
      $("#nextPack").hidden = false; $("#nextPack").textContent = "重新拆包，再玩一次";
      draw.hidden = true; $("#flipHint").hidden = true;
      await steps(st);
      complete(5);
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
    pack.classList.add("torn"); sfx.jingle(); buzz([20, 40, 20]);
    const t = now(); for (let i = 0; i < 6; i++) tone(300 + Math.random() * 900, t + i * .03, .08, "sawtooth", .03);
    await sleep(700); pack.classList.add("gone"); $("#packHint").hidden = true;
    await sleep(450); pack.hidden = true;
    draw.hidden = false; $("#flipHint").hidden = false;
    let flipped = 0;
    const list = packs[packIdx];
    list.forEach((id, i) => {
      const c = cards[id];
      const el = document.createElement("div");
      el.className = "card"; el.dataset.r = c.rarity; el.style.animationDelay = i * 0.15 + "s";
      const front = c.rarity === "UR"
        ? `<div class="in"><img src="${c.img}" alt=""><span class="rar">UR</span><span class="urcap">${esc(c.name)} · ${esc(c.title)}</span></div>`
        : `<div class="in"><span class="rar">${c.rarity}</span><span class="glyph">${esc(c.glyph)}</span><span class="cname">${esc(c.name)}</span><span class="ctitle">${esc(c.title)}</span><span class="ccoupon">${esc(c.coupon)}</span><span class="hol">❄️</span></div>`;
      el.innerHTML = `<div class="face back">🎁</div><div class="face front">${front}</div>`;
      setTimeout(() => sfx.blip(500 + i * 80), i * 150);
      el.addEventListener("click", () => {
        if (el.classList.contains("flip")) { if (c.rarity === "UR") bigReveal(c); return; }
        el.classList.add("flip"); flipped++; buzz(c.rarity === "R" ? 10 : 25);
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
    if (packIdx < packs.length) $("#nextPack").textContent = "再拆一包";
    else { $("#nextPack").textContent = "重新拆包，再玩一次"; setTimeout(() => complete(5), 1200); }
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
      <button class="gbtn small">收下这张卡</button>`;
    document.body.appendChild(o);
    confetti(200, true); sfx.fanfare();
    const close = () => { if (o.classList.contains("bye")) return; o.classList.add("bye"); setTimeout(() => o.remove(), 250); };
    o.querySelector("button").addEventListener("click", e => { e.stopPropagation(); close(); });
    setTimeout(() => o.addEventListener("click", close), 1200);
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

  /* ---------- 7 photos ---------- */
  const photosEl = $("#photos");
  const nextBday = new Date("2027-12-05T00:00:00+08:00").getTime();
  function placeGarland() {
    const third = photosEl.children[2];
    if (third) photosEl.style.setProperty("--row2", (third.offsetTop - 30) + "px");
  }
  addEventListener("resize", placeGarland);
  async function enterPhotos(st) {
    photosEl.innerHTML = ""; $("#tbc").hidden = true; $("#tbcText").textContent = "";
    $(".stage-hint", st).classList.add("show");
    let developed = 0;
    G.photos.forEach((p, i) => {
      const f = document.createElement("figure"); f.className = "photo raw";
      f.style.animationDelay = (0.3 + i * 0.35) + "s";
      f.innerHTML = `<span class="pin"></span><div class="film"><img src="${p.src}" alt="${esc(p.caption)}"></div><p></p>`;
      const img = f.querySelector("img");
      const fit = () => { if (img.naturalWidth) { f.style.setProperty("--ar", `${img.naturalWidth}/${img.naturalHeight}`); placeGarland(); } };
      if (img.complete) fit(); else img.addEventListener("load", fit);
      f.addEventListener("click", () => {
        if (!f.classList.contains("raw")) { lightbox(p.src, p.caption); return; }
        f.classList.remove("raw"); sfx.chime(); buzz(12);
        setTimeout(() => typeInto(f.querySelector("p"), p.caption, 90).then(placeGarland), 1600);
        developed++;
        if (developed === G.photos.length) setTimeout(afterPhotos, 3200);
      });
      photosEl.appendChild(f);
    });
    requestAnimationFrame(placeGarland);
  }
  async function afterPhotos() {
    const tbc = $("#tbc"); tbc.hidden = false;
    const days = Math.max(0, Math.ceil((nextBday - Date.now()) / 86400000));
    $("#nextBday").textContent = days > 0 ? `距离解锁还有 ${days} 天` : "已经可以更新啦";
    restartAnim($(".drop", tbc));
    tbc.scrollIntoView({ behavior: "smooth", block: "center" });
    sfx.thump();
    await sleep(1300);
    await typeInto($("#tbcText"), "To be continued…", 110);
    await steps(tbc, 500);
    await sleep(600);
    complete(6);
  }

  /* ---------- 8 end ---------- */
  let posterUrl = "";
  async function enterEnd(st) {
    const t = $("#endTitle");
    const txt = ["生", "日", "快", "乐", "<br>", ...Array.from(G.toName).map(ch => "*" + ch)];
    t.innerHTML = txt.map((ch, i) => ch === "<br>" ? "<br>" : `<span class="${ch[0] === "*" ? "hl" : ""}" style="animation-delay:${i * .12}s">${esc(ch.replace(/^\*/, ""))}</span>`).join("");
    sfx.fanfare();
    await sleep(1400);
    confetti(150);
    await steps(st, 450);
    complete(7);
    makePoster().then(u => posterUrl = u).catch(() => {});
  }
  $("#eglobe").addEventListener("click", () => {
    const g = $("#eglobe"); g.classList.remove("shake-it"); void g.offsetWidth; g.classList.add("shake-it");
    sfx.jingle(); confetti(40, true);
  });
  $("#posterBtn").addEventListener("click", async () => {
    const b = $("#posterBtn"); b.textContent = "正在生成……";
    try { if (!posterUrl) posterUrl = await makePoster(); }
    catch (e) { b.textContent = "生成失败，再试一次"; return; }
    b.textContent = "再看一次海报";
    $("#posterFull").src = posterUrl; $("#posterDl").href = posterUrl;
    $("#posterOverlay").hidden = false; document.body.style.overflow = "hidden";
    restartAnim($("#posterFull"));
    sfx.chime();
  });
  $("#closePoster").addEventListener("click", () => { $("#posterOverlay").hidden = true; document.body.style.overflow = ""; });

  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  async function makePoster() {
    try {
      await Promise.all([
        document.fonts.load('900 100px "Noto Sans SC"', "生日快乐，" + G.toName + "千亿分之一的你"),
        document.fonts.load('300 60px "Noto Sans SC"', "MERRY CHRISTMAS & HAPPY BIRTHDAY"),
        document.fonts.load('400 40px "Noto Sans SC"', "—— Bread Café 圣诞季特别营业 · from " + G.fromName + "2026 · 12 · 05八十亿人里，千亿分之一的你")
      ]);
    } catch (e) {}
    const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    // night sky
    let g = x.createRadialGradient(W / 2, 0, 50, W / 2, 300, 1500);
    g.addColorStop(0, "#2a3a6e"); g.addColorStop(.55, "#141b33"); g.addColorStop(1, "#0c1124");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // snow
    for (let i = 0; i < 160; i++) { x.globalAlpha = .25 + Math.random() * .6; x.fillStyle = "#fff"; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, 1.5 + Math.random() * 4, 0, 6.283); x.fill(); }
    x.globalAlpha = 1;
    // string lights
    x.strokeStyle = "#3a3326"; x.lineWidth = 4; x.beginPath(); x.moveTo(-20, 40);
    for (let k = 0; k < 6; k++) x.quadraticCurveTo(k * 200 + 100, 130, k * 200 + 200, 50);
    x.stroke();
    const bulbs = ["#f2c45a", "#e2434f", "#3fae7c"];
    for (let k = 0; k < 12; k++) {
      const bx = 40 + k * 90, by = 62 + Math.abs(Math.sin((bx / 200) * Math.PI)) * 34;
      const bg = x.createRadialGradient(bx, by, 0, bx, by, 34); bg.addColorStop(0, "#fff"); bg.addColorStop(.35, bulbs[k % 3]); bg.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = bg; x.beginPath(); x.arc(bx, by, 34, 0, 6.283); x.fill();
    }
    x.textAlign = "center";
    x.fillStyle = "#e8c67a"; x.font = '300 34px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'; x.letterSpacing = "6px";
    x.fillText("MERRY CHRISTMAS & HAPPY BIRTHDAY", W / 2, 240); x.letterSpacing = "0px";
    // globe
    const cxp = W / 2, cyp = 760, R = 410;
    x.save(); x.shadowColor = "rgba(232,198,122,.45)"; x.shadowBlur = 90;
    x.fillStyle = "#1a2347"; x.beginPath(); x.arc(cxp, cyp, R, 0, 6.283); x.fill(); x.restore();
    const img = await loadImg("assets/img/xmas_tokyo.webp");
    x.save(); x.beginPath(); x.arc(cxp, cyp, R, 0, 6.283); x.clip();
    const s = Math.max(2 * R / img.width, 2 * R / img.height);
    x.drawImage(img, cxp - img.width * s / 2, cyp - R - (img.height * s - 2 * R) * .2, img.width * s, img.height * s);
    for (let i = 0; i < 60; i++) { x.globalAlpha = .5 + Math.random() * .5; x.fillStyle = "#fff"; x.beginPath(); x.arc(cxp - R + Math.random() * 2 * R, cyp - R + Math.random() * 2 * R, 2 + Math.random() * 4, 0, 6.283); x.fill(); }
    x.globalAlpha = 1;
    g = x.createRadialGradient(cxp - 140, cyp - 200, 10, cxp - 140, cyp - 200, 220);
    g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(cxp - R, cyp - R, 2 * R, 2 * R);
    x.restore();
    x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 6; x.beginPath(); x.arc(cxp, cyp, R, 0, 6.283); x.stroke();
    // wooden base
    const by0 = cyp + R - 70, bw = 600, bh = 150;
    g = x.createLinearGradient(0, by0, 0, by0 + bh); g.addColorStop(0, "#7a4b2e"); g.addColorStop(1, "#4b2c1a");
    x.save(); x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 40; x.shadowOffsetY = 20;
    x.fillStyle = g; rr(x, cxp - bw / 2, by0, bw, bh, 34); x.fill(); x.restore();
    x.strokeStyle = "#b8924a"; x.lineWidth = 3; rr(x, cxp - bw / 2 + 44, by0 + 36, bw - 88, bh - 72, 12); x.stroke();
    x.fillStyle = "#e8c67a"; x.font = '700 38px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'; x.fillText("2026 · 12 · 05", cxp, by0 + 89);
    // titles
    x.fillStyle = "#fff"; x.font = '900 116px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    x.fillText("生日快乐", W / 2, 1480);
    x.fillStyle = "#e8c67a"; x.font = '900 100px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    x.fillText(G.toName, W / 2, 1610);
    x.fillStyle = "rgba(232,198,122,.7)"; x.fillRect(W / 2 - 120, 1660, 240, 2);
    x.fillStyle = "#c9cde0"; x.font = '400 40px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    x.fillText("八十亿人里，千亿分之一的你", W / 2, 1740);
    x.fillStyle = "#e8c67a"; x.font = '400 34px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    x.fillText(`—— Bread Café 圣诞季特别营业 · from ${G.fromName}`, W / 2, 1830);
    return c.toDataURL("image/png");
  }

  // credits
  $("#creditsBtn").addEventListener("click", () => {
    const cr = $("#credits"), roll = $("#roll");
    roll.innerHTML = `<h3>Bread Café<br>圣诞季 · 生日特别营业</h3>` +
      G.credits.map(([k, v]) => `<dl><dt>${esc(k)}</dt><dd>${esc(v)}</dd></dl>`).join("") +
      `<p class="fin">Happy Birthday<small>生日快乐，${esc(G.toName)}</small></p>`;
    restartAnim(roll);
    cr.hidden = false; $(".end-card", cr)?.remove();
    const end = () => {
      if ($(".end-card", cr)) return;
      roll.style.animation = "none"; roll.innerHTML = "";
      const e = document.createElement("div"); e.className = "end-card";
      e.innerHTML = `<div class="tbc-big">To be continued…</div><p>下一次更新：2027.12.05</p><p>Bread Café 今日营业结束，谢谢光临 🎄</p><button class="gbtn small">回到店里</button>`;
      cr.appendChild(e);
      e.querySelector("button").addEventListener("click", () => { cr.hidden = true; });
    };
    roll.onanimationend = end;
    $("#skipCredits").onclick = end;
  });

  /* ================= flow: lock → door → intro → chapters ================= */
  const unlockAt = new Date(G.unlockAt).getTime();
  function show(id) { ["lock", "door"].forEach(s => $("#" + s).hidden = s !== id); }
  /* snow globe on the lock screen: snow falls onto Tokyo Tower and piles up */
  function startGlobe() {
    const cvg = $("#globeCv"), g = cvg.getContext("2d"), S = 230, D = Math.min(devicePixelRatio || 1, 3);
    cvg.width = S * D; cvg.height = S * D; g.scale(D, D);
    const GY = 178;                        // ground line
    const pile = new Float32Array(S);       // snow height per column
    for (let i = 0; i < S; i++) pile[i] = 2 + Math.sin(i / 9) * 1.2;
    // ledges flakes can rest on: [x1, x2, y]
    const ledges = [[100, 130, 128], [107, 123, 93], [49, 61, 145], [45, 65, 157], [158, 192, 158]];
    const ledgeSnow = ledges.map(([a, b]) => new Float32Array(b - a));
    const lights = Array.from({ length: 26 }, () => ({ x: Math.random() * S, y: 120 + Math.random() * 55, r: 2 + Math.random() * 5, c: ["255,214,140", "255,170,120", "190,210,255", "255,240,200"][Math.floor(Math.random() * 4)], p: Math.random() * 6 }));
    const mk = (top) => ({ x: Math.random() * S, y: top ? -5 - Math.random() * 60 : Math.random() * S, vx: 0, vy: .25 + Math.random() * .35, r: .8 + Math.random() * 1.6, w: Math.random() * 6.28 });
    let flakes = Array.from({ length: 110 }, () => mk(false)), t = 0, swirl = 0;
    function tower() {
      g.save();
      g.shadowColor = "rgba(255,140,60,.9)"; g.shadowBlur = 14;
      g.strokeStyle = "#ff6a3d"; g.lineWidth = 2.2; g.lineJoin = "round";
      g.beginPath();
      g.moveTo(92, GY); g.quadraticCurveTo(106, 140, 111, 95); g.lineTo(113.5, 60);
      g.moveTo(138, GY); g.quadraticCurveTo(124, 140, 119, 95); g.lineTo(116.5, 60);
      g.stroke();
      g.lineWidth = 1; g.strokeStyle = "rgba(255,150,90,.85)"; g.beginPath();
      for (let y = 66; y < GY; y += 9) {
        const k = (y - 60) / (GY - 60), half = 1.5 + Math.pow(k, 2.2) * 22.5;
        const k2 = (y + 9 - 60) / (GY - 60), half2 = 1.5 + Math.pow(k2, 2.2) * 22.5;
        g.moveTo(115 - half, y); g.lineTo(115 + half2, y + 9); g.moveTo(115 + half, y); g.lineTo(115 - half2, y + 9);
      }
      g.stroke();
      g.shadowBlur = 10; g.shadowColor = "rgba(255,230,180,.9)";
      g.fillStyle = "#fff3dc"; g.fillRect(100, 128, 30, 6); g.fillRect(107, 93, 16, 4);
      g.fillStyle = "#ff8a5c"; g.fillRect(113.5, 40, 3, 20);
      g.fillStyle = (Math.floor(t / 40) % 2) ? "#ff3b3b" : "#ffb0a0"; g.beginPath(); g.arc(115, 39, 1.8, 0, 6.28); g.fill();
      g.restore();
    }
    function tree(x, y) {
      g.fillStyle = "#4a2d1c"; g.fillRect(x - 3, y - 10, 6, 10);
      g.fillStyle = "#1f4a3a";
      [[y - 8, 20, 24], [y - 22, 16, 20], [y - 34, 11, 17]].forEach(([base, w, h]) => { g.beginPath(); g.moveTo(x, base - h); g.lineTo(x - w, base); g.lineTo(x + w, base); g.fill(); });
      const pts = [[-10, -14], [8, -12], [-4, -20], [12, -10], [3, -28], [-8, -30], [5, -38], [-2, -44], [-14, -10]];
      pts.forEach(([dx, dy], i) => { const on = (t / 25 + i) % 3 < 1.6; g.fillStyle = ["#ffd56b", "#ff6b6b", "#8fe3b5"][i % 3]; g.globalAlpha = on ? 1 : .4; g.beginPath(); g.arc(x + dx, y + dy, 1.5, 0, 6.28); g.fill(); });
      g.globalAlpha = 1;
      g.fillStyle = "#ffe08a"; g.font = "10px serif"; g.textAlign = "center"; g.fillText("★", x, y - 49);
    }
    function house() {
      g.fillStyle = "#3a2a3e"; g.fillRect(160, 158, 30, 22);
      g.fillStyle = "#5a3040"; g.beginPath(); g.moveTo(156, 159); g.lineTo(175, 144); g.lineTo(194, 159); g.fill();
      g.fillStyle = "#ffcf7a"; g.shadowColor = "#ffb84d"; g.shadowBlur = 8; g.fillRect(165, 164, 7, 7); g.fillRect(178, 164, 7, 7); g.shadowBlur = 0;
    }
    function frame() {
      if ($("#lock").hidden) return;
      t++;
      let sky = g.createLinearGradient(0, 0, 0, S);
      sky.addColorStop(0, "#0e1530"); sky.addColorStop(.6, "#26386e"); sky.addColorStop(1, "#3b4f8c");
      g.fillStyle = sky; g.fillRect(0, 0, S, S);
      for (const l of lights) { const a = .35 + .25 * Math.sin(t / 30 + l.p); const rg = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r); rg.addColorStop(0, `rgba(${l.c},${a})`); rg.addColorStop(1, `rgba(${l.c},0)`); g.fillStyle = rg; g.beginPath(); g.arc(l.x, l.y, l.r, 0, 6.28); g.fill(); }
      tower(); tree(55, 178); house();
      // ground + pile
      g.fillStyle = "#eef2ff"; g.beginPath(); g.moveTo(0, S);
      for (let x = 0; x < S; x++) g.lineTo(x, GY - pile[x]);
      g.lineTo(S, S); g.fill();
      g.fillStyle = "#fff";
      ledges.forEach(([a, b, y], k) => { for (let i = 0; i < b - a; i++) if (ledgeSnow[k][i] > .3) g.fillRect(a + i, y - ledgeSnow[k][i], 1.2, ledgeSnow[k][i]); });
      // flakes
      swirl *= .985;
      g.fillStyle = "#fff";
      for (const f of flakes) {
        f.w += .03;
        if (swirl > .05) { f.vx += (Math.random() - .5) * swirl * .6; f.vy += (Math.random() - .62) * swirl * .5; }
        f.vx *= .96; f.vy += (.3 + f.r * .12 - f.vy) * .04;
        f.x += f.vx + Math.sin(f.w) * .25; f.y += f.vy;
        if (f.x < 0) f.x += S; if (f.x > S) f.x -= S;
        let landed = false;
        const cx = Math.floor(f.x);
        if (f.vy > 0 && f.y >= GY - pile[cx]) { if (pile[cx] < 12) for (let d = -2; d <= 2; d++) { const c = cx + d; if (c >= 0 && c < S) pile[c] += .1 * (3 - Math.abs(d)) / 3; } landed = true; }
        else if (f.vy > 0) ledges.forEach(([a, b, y], k) => { if (!landed && f.x >= a && f.x < b && f.y >= y - ledgeSnow[k][Math.floor(f.x - a)] - 1 && f.y <= y + 1) { const i = Math.floor(f.x - a); if (ledgeSnow[k][i] < 3.5) ledgeSnow[k][i] += .5; landed = true; } });
        if (landed) Object.assign(f, mk(true));
        g.globalAlpha = .9; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.28); g.fill();
      }
      g.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    $("#globeBall").addEventListener("click", () => {
      const gl = $(".globe"); gl.classList.remove("shake-it"); void gl.offsetWidth; gl.classList.add("shake-it");
      swirl = 2.2;
      // kick the settled snow back into the water
      for (let x = 0; x < S; x += 3) if (pile[x] > 3) flakes.push({ x, y: GY - pile[x], vx: (Math.random() - .5) * 2, vy: -1.5 - Math.random() * 2, r: .8 + Math.random() * 1.4, w: 0 });
      for (let x = 0; x < S; x++) pile[x] = Math.min(pile[x], 3);
      ledgeSnow.forEach(a => a.fill(0));
      flakes.forEach(f => { f.vy -= Math.random() * 2.5; f.vx += (Math.random() - .5) * 3; });
      setTimeout(() => { flakes = flakes.slice(0, 160); }, 6000);
      try { ac().resume(); sfx.jingle(); } catch (e) {}
    });
    frame();
  }
  function startLock() {
    show("lock");
    startGlobe();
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
      $("#door").classList.add("enter");
      await sleep(1200);
      show(null);
      $("#app").hidden = false;
      if (maxCh > 0) {
        await talk([{ face: "encouragement", text: `欢迎回来！上次你走到了「${CH[maxCh].name}」，我们接着来～` }], true);
        goTo(maxCh);
      } else {
        await talk(G.intro, true);
        goTo(0);
      }
    }, { once: true });
  }
  paintProgress();
  if (!preview && Date.now() < unlockAt) startLock(); else startDoor();
})();
