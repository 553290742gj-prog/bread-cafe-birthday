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
  if (params.has("bg")) document.body.classList.add("bg-cafe");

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
  // everything not needed for the first screen: fetched quietly after the loader finishes
  const WARM = [...FACES.map(f => `npc_${f}`), "orn_r", "orn_g", "orn_y", "orn_r_s", "orn_g_s", "orn_y_s", "orn_off_s", "cake", "envelope", "giftbox", "cardback", "xmas_tokyo"].map(f => `assets/img/${f}.webp`);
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
  // one NPC line with answer buttons; resolves with the picked index
  function ask(face, text, options) {
    return new Promise(resolve => {
      talkEl.classList.add("solid", "asking"); talkEl.hidden = false; restartAnim(npcWrap);
      npc.src = `assets/img/npc_${face}.webp`;
      const box = $("#choices"); box.innerHTML = ""; box.hidden = true;
      const full = Array.from(text); let k = 0; dlg.textContent = ""; sfx.blip(760);
      const iv = setInterval(() => { dlg.textContent = full.slice(0, ++k).join(""); if (k >= full.length) { clearInterval(iv); box.hidden = false; } }, 30);
      $("#skipTalk").hidden = true;
      options.forEach((label, idx) => {
        const b = document.createElement("button"); b.className = "choice"; b.textContent = label;
        b.addEventListener("click", e => {
          e.stopPropagation(); sfx.blip(900);
          talkEl.classList.add("leaving");
          setTimeout(() => { talkEl.hidden = true; talkEl.classList.remove("leaving", "asking"); box.hidden = true; $("#skipTalk").hidden = false; resolve(idx); }, 220);
        });
        box.appendChild(b);
      });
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
    await sleep(800);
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
      $("#tcNo").textContent = `第 ${NUM[i]} 章`; $("#tcName").textContent = CH[i].name; $("#tcIcon").innerHTML = `<img src="assets/img/orn_${["r", "g", "y"][i % 3]}.webp" alt="">`; $("#tcSub").textContent = CH[i].sub;
      tc.hidden = false; restartAnim(tc);
      $$("#tcIcon, #tcNo, #tcName, #tcSub, #titlecard .line").forEach(restartAnim);
      sfx.jingle();
      await sleep(2550);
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
    try { micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { $("#cakeHint").textContent = "没法用麦克风也没关系，点一下蜡烛就能吹灭它"; return; }
    const a = ac(); if (a.state === "suspended") a.resume();
    const src = a.createMediaStreamSource(micStream), an = a.createAnalyser();
    an.fftSize = 512; src.connect(an);
    const mute = a.createGain(); mute.gain.value = 0; an.connect(mute); mute.connect(a.destination); // keeps iOS pulling mic data
    const buf = new Uint8Array(an.fftSize);
    $("#micBtn").textContent = "🌬️ 对着手机轻轻吹一下～";
    let strong = 0, floor = .01, frames = 0;
    const check = () => {
      an.getByteTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / buf.length); frames++;
      if (frames < 15) floor = Math.min(.035, Math.max(floor, rms)); // brief calibration of room noise
      if (frames > 15 && rms > Math.max(.018, floor * 1.6)) { strong++; if (strong % 2 === 0) { const lit = $$(".candle.lit:not(.out)"); if (lit.length) blowOut(lit[Math.floor(Math.random() * lit.length)]); } }
      else strong = 0;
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
    $("#packHint").hidden = false; $("#packHint").textContent = "点一下，拆开礼物";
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
        document.fonts.load('400 40px "Noto Sans SC"', "Bread Café 圣诞季特别营业八十亿人里，千亿分之一的你")
      ]);
    } catch (e) {}
    const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    // night sky
    let g = x.createRadialGradient(W / 2, 0, 50, W / 2, 300, 1500);
    g.addColorStop(0, "#2a3a6e"); g.addColorStop(.55, "#141b33"); g.addColorStop(1, "#0c1124");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const [cafe, ornR, ornG, ornY] = await Promise.all(["cafe_bg", "orn_r", "orn_g", "orn_y"].map(n => loadImg(`assets/img/${n}.webp`).catch(() => null)));
    // blurred cafe interior under the night tint
    if (cafe) {
      const cs = Math.max(W / cafe.width, H / cafe.height);
      x.save(); x.filter = "blur(6px)"; x.globalAlpha = .38; x.drawImage(cafe, (W - cafe.width * cs) / 2, (H - cafe.height * cs) / 2, cafe.width * cs, cafe.height * cs); x.restore();
      g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(20,28,60,.55)"); g.addColorStop(.45, "rgba(16,22,48,.35)"); g.addColorStop(.68, "rgba(12,16,36,.75)"); g.addColorStop(1, "rgba(10,13,30,.95)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    // warm bokeh
    for (let i = 0; i < 26; i++) {
      const bx = Math.random() * W, by = 200 + Math.random() * 1100, br = 14 + Math.random() * 40, hue = ["255,200,120", "255,140,110", "150,220,170", "255,225,160"][i % 4];
      const bg = x.createRadialGradient(bx, by, 0, bx, by, br); bg.addColorStop(0, `rgba(${hue},.35)`); bg.addColorStop(1, `rgba(${hue},0)`);
      x.fillStyle = bg; x.beginPath(); x.arc(bx, by, br, 0, 6.283); x.fill();
    }
    // gold double frame
    x.strokeStyle = "rgba(232,198,122,.75)"; x.lineWidth = 3; rr(x, 34, 34, W - 68, H - 68, 28); x.stroke();
    x.strokeStyle = "rgba(232,198,122,.35)"; x.lineWidth = 1.5; rr(x, 48, 48, W - 96, H - 96, 20); x.stroke();
    // snow
    for (let i = 0; i < 160; i++) { x.globalAlpha = .25 + Math.random() * .6; x.fillStyle = "#fff"; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, 1.5 + Math.random() * 4, 0, 6.283); x.fill(); }
    x.globalAlpha = 1;
    // string lights
    const lt = await loadImg("assets/img/lights.webp"); x.drawImage(lt, -20, 0, W + 40, lt.height * (W + 40) / lt.width);
    x.textAlign = "center";
    x.fillStyle = "#e8c67a"; x.font = '300 40px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'; x.letterSpacing = "14px";
    x.fillText("HAPPY BIRTHDAY", W / 2 + 7, 240); x.letterSpacing = "0px";
    // 3D snow globe with the Tokyo illustration inside
    const gimg = await loadImg("assets/img/globe.webp"), img = await loadImg("assets/img/xmas_tokyo.webp");
    const gs = 760 / gimg.width, gx = (W - 760) / 2, gy = 320;
    const cxp = gx + 319 * gs, cyp = gy + 297 * gs, R = 236 * gs;
    x.save(); x.shadowColor = "rgba(232,198,122,.45)"; x.shadowBlur = 120; x.drawImage(gimg, gx, gy, 760, gimg.height * gs); x.restore();
    // photo on an offscreen canvas: circle-clipped, faded out above the base, vignetted rim
    const D = Math.ceil(2 * R), oc = document.createElement("canvas"); oc.width = oc.height = D; const o = oc.getContext("2d");
    const pr = R * .93, s = Math.max(2 * pr / img.width, 2 * pr / img.height);
    o.beginPath(); o.arc(R, R, pr, 0, 6.283); o.clip();
    o.drawImage(img, R - img.width * s / 2, R - pr - (img.height * s - 2 * pr) * .2, img.width * s, img.height * s);
    let og = o.createRadialGradient(R, R * .9, pr * .55, R, R, pr);
    og.addColorStop(0, "rgba(10,14,30,0)"); og.addColorStop(1, "rgba(10,14,30,.55)");
    o.fillStyle = og; o.fillRect(0, 0, D, D);
    o.globalCompositeOperation = "destination-in";
    og = o.createLinearGradient(0, 0, 0, D); og.addColorStop(0, "#000"); og.addColorStop(.82, "#000"); og.addColorStop(.9, "rgba(0,0,0,0)"); og.addColorStop(1, "rgba(0,0,0,0)");
    o.fillStyle = og; o.fillRect(0, 0, D, D);
    o.globalCompositeOperation = "destination-in"; og = o.createRadialGradient(R, R, pr * .9, R, R, pr);
    og.addColorStop(0, "#000"); og.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = og; o.fillRect(0, 0, D, D);
    x.save(); x.beginPath(); x.arc(cxp, cyp, R - 4, 0, 6.283); x.clip();
    x.globalAlpha = 1; x.drawImage(oc, cxp - R, cyp - R); x.globalAlpha = 1;
    for (let i = 0; i < 50; i++) { x.globalAlpha = .5 + Math.random() * .5; x.fillStyle = "#fff"; x.beginPath(); x.arc(cxp - R + Math.random() * 2 * R, cyp - R + Math.random() * 2 * R, 2 + Math.random() * 3.5, 0, 6.283); x.fill(); }
    x.globalAlpha = 1;
    g = x.createRadialGradient(cxp - R * .35, cyp - R * .5, 10, cxp - R * .35, cyp - R * .5, R * .6);
    g.addColorStop(0, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(cxp - R, cyp - R, 2 * R, 2 * R);
    x.restore();
    x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 4; x.beginPath(); x.arc(cxp, cyp, R - 2, 0, 6.283); x.stroke();
    // snowy ground under the globe
    const baseB = gy + gimg.height * gs - 40;
    g = x.createRadialGradient(W / 2, baseB, 20, W / 2, baseB, 470); g.addColorStop(0, "rgba(235,242,255,.55)"); g.addColorStop(.5, "rgba(220,230,255,.18)"); g.addColorStop(1, "rgba(220,230,255,0)");
    x.save(); x.translate(0, baseB); x.scale(1, .16); x.translate(0, -baseB); x.fillStyle = g; x.fillRect(0, baseB - 470, W, 940); x.restore();
    // hanging baubles beside the globe
    const hang = (im, hx, len, w) => {
      if (!im) return; const h = im.height * w / im.width;
      x.strokeStyle = "rgba(232,198,122,.7)"; x.lineWidth = 2; x.beginPath(); x.moveTo(hx, 70); x.lineTo(hx, 70 + len); x.stroke();
      x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 24; x.shadowOffsetY = 10; x.drawImage(im, hx - w / 2, 70 + len - 6, w, h); x.restore();
    };
    hang(ornR, 105, 330, 104); hang(ornG, 985, 420, 96); hang(ornY, 190, 520, 74); hang(ornY, 900, 280, 70);
    // gold sparkles
    const spark = (sx, sy, r) => {
      x.save(); x.translate(sx, sy); x.fillStyle = "#ffe7a6"; x.shadowColor = "rgba(255,215,130,.9)"; x.shadowBlur = 18;
      x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rad = k % 2 ? r * .22 : r; x.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } x.closePath(); x.fill(); x.restore();
    };
    [[230, 420, 22], [850, 380, 28], [300, 860, 16], [800, 900, 20], [170, 1350, 18], [920, 1400, 22], [540, 300, 14], [120, 1700, 14], [965, 1660, 16]].forEach(p => spark(...p));
    // titles
    x.textAlign = "center"; x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 20;
    x.fillStyle = "#fff"; x.font = '900 116px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    x.fillText("生日快乐", W / 2, 1460);
    x.fillStyle = "#e8c67a"; x.font = '900 100px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    x.fillText(G.toName, W / 2, 1585); x.shadowBlur = 0;
    // ornament divider
    x.fillStyle = "rgba(232,198,122,.7)"; x.fillRect(W / 2 - 190, 1632, 160, 2); x.fillRect(W / 2 + 30, 1632, 160, 2);
    x.save(); x.translate(W / 2, 1633); x.rotate(Math.PI / 4); x.fillStyle = "#e8c67a"; x.fillRect(-9, -9, 18, 18); x.restore();
    x.fillStyle = "#d4d8ea"; x.font = '400 40px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    x.fillText("八十亿人里，千亿分之一的你", W / 2, 1710);
    x.fillStyle = "#e8c67a"; x.font = '400 32px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    const ft = "Bread Café 圣诞季特别营业", fw = x.measureText(ft).width;
    x.fillText(ft, W / 2, 1790);
    x.fillRect(W / 2 - fw / 2 - 86, 1779, 66, 2); x.fillRect(W / 2 + fw / 2 + 20, 1779, 66, 2);
    x.fillStyle = "rgba(232,198,122,.6)"; x.font = '300 26px "Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'; x.letterSpacing = "8px";
    x.fillText("2026 · 12 · 05", W / 2, 1838); x.letterSpacing = "0px";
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
  const unlockAt = params.has("t") ? Date.now() + (+params.get("t") || 12) * 1000 : new Date(G.unlockAt).getTime(); // ?t=12 rehearses the midnight moment
  function show(id) { ["lock", "door"].forEach(s => $("#" + s).hidden = s !== id); }
  /* 3D snow globe on the lock screen: drag / tilt to look around, tap to shake the snow */
  function startGlobe() {
    const box = $("#globe3d"), gw = $(".gw", box), cvg = $("#globeCv"), g = cvg.getContext("2d");
    const D = Math.min(devicePixelRatio || 1, 2.5);
    let S = 0;
    const size = () => { S = cvg.clientWidth || 180; cvg.width = S * D; cvg.height = S * D; g.setTransform(D, 0, 0, D, 0, 0); };
    size(); addEventListener("resize", size);
    const R = () => S / 2, FLOOR = .7;                  // snow ground inside the sphere (fraction of radius below centre)
    const mk = top => { const r = R(); return { x: r + (Math.random() * 2 - 1) * r * .8, y: top ? r * .2 - Math.random() * r * .3 : Math.random() * S, vx: 0, vy: .15 + Math.random() * .3, s: .7 + Math.random() * 1.5, w: Math.random() * 6.28, rest: 0 }; };
    let flakes = Array.from({ length: 90 }, () => mk(false)), swirl = 0, tiltX = 0, tiltY = 0, tx = 0, ty = 0;
    const inside = (x, y) => { const r = R(), dx = x - r, dy = y - r; return dx * dx + dy * dy < (r - 3) * (r - 3); };
    function frame() {
      if ($("#lock").hidden) return;
      const r = R();
      tiltX += (tx - tiltX) * .08; tiltY += (ty - tiltY) * .08;
      gw.style.transform = `rotateX(${tiltY * -10}deg) rotateY(${tiltX * 12}deg)`;
      box.style.setProperty("--hx", (35 + tiltX * 18) + "%"); box.style.setProperty("--hy", (25 + tiltY * 14) + "%");
      g.clearRect(0, 0, S, S);
      swirl *= .982;
      g.fillStyle = "#fff";
      for (const f of flakes) {
        if (f.rest) { f.rest--; g.globalAlpha = Math.min(.9, f.rest / 60); g.beginPath(); g.arc(f.x, f.y, f.s, 0, 6.283); g.fill(); if (!f.rest) Object.assign(f, mk(true)); continue; }
        f.w += .03;
        if (swirl > .05) { f.vx += (Math.random() - .5) * swirl * .5; f.vy += (Math.random() - .6) * swirl * .45; }
        f.vx += tiltX * .02; f.vx *= .96; f.vy += (.22 + f.s * .1 - f.vy) * .035;
        f.x += f.vx + Math.sin(f.w) * .2; f.y += f.vy;
        if (f.y > r + r * FLOOR - Math.abs(f.x - r) * .12) { f.y = r + r * FLOOR - Math.abs(f.x - r) * .12; f.rest = 120 + Math.random() * 160; f.vx = f.vy = 0; }
        if (!inside(f.x, f.y)) { const a = Math.atan2(f.y - r, f.x - r); f.x = r + Math.cos(a) * (r - 4); f.y = r + Math.sin(a) * (r - 4); f.vx *= -.4; f.vy *= -.4; }
        g.globalAlpha = .85; g.beginPath(); g.arc(f.x, f.y, f.s, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    // drag to tilt
    const point = e => { const b = box.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; tx = Math.max(-1, Math.min(1, ((p.clientX - b.left) / b.width - .5) * 2)); ty = Math.max(-1, Math.min(1, ((p.clientY - b.top) / b.height - .5) * 2)); };
    box.addEventListener("pointermove", point); box.addEventListener("touchmove", point, { passive: true });
    box.addEventListener("pointerleave", () => { tx = ty = 0; }); box.addEventListener("touchend", () => { tx = ty = 0; });
    const onTilt = e => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); };
    let tiltAsked = false;
    box.addEventListener("click", () => {
      box.classList.remove("shake-it"); void box.offsetWidth; box.classList.add("shake-it");
      swirl = 2.4;
      flakes.forEach(f => { f.rest = 0; f.vy -= 1 + Math.random() * 2.5; f.vx += (Math.random() - .5) * 3; });
      for (let i = 0; i < 40; i++) { const f = mk(false); f.y = R() * (1 + FLOOR) - 4; f.vy = -1.5 - Math.random() * 2.5; f.vx = (Math.random() - .5) * 3; flakes.push(f); }
      setTimeout(() => { flakes = flakes.slice(0, 130); }, 7000);
      try { ac().resume(); sfx.jingle(); } catch (e) {}
      buzz(20);
      if (!tiltAsked) {
        tiltAsked = true;
        const DOE = window.DeviceOrientationEvent;
        if (DOE && typeof DOE.requestPermission === "function") DOE.requestPermission().then(s => { if (s === "granted") addEventListener("deviceorientation", onTilt); }).catch(() => {});
        else if (DOE) addEventListener("deviceorientation", onTilt);
      }
    });
    frame();
  }
  function startLock() {
    show("lock");
    startGlobe();
    const els = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    const tick = () => {
      const left = unlockAt - Date.now();
      if (left <= 0) { clearInterval(iv); midnight(); return; }
      const s = Math.floor(left / 1000);
      if (s < 10 && s > 0) {  // last seconds: big centre digits, matching the cells
        const big = $("#finalCount"); big.hidden = false; $("#lock").classList.add("final");
        const v = String(s); if (big.textContent !== v) { big.textContent = v; big.classList.remove("go"); void big.offsetWidth; big.classList.add("go"); try { tone(s === 1 ? 1320 : 880, now(), .25, "sine", .12); } catch (e) {} buzz(15); }
      }
      const set = (el, v) => { if (el.textContent !== v) { el.textContent = v; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } };
      set(els.d, String(Math.floor(s / 86400)));
      set(els.h, String(Math.floor(s % 86400 / 3600)).padStart(2, "0"));
      set(els.m, String(Math.floor(s % 3600 / 60)).padStart(2, "0"));
      set(els.s, String(s % 60).padStart(2, "0"));
      const pct = Math.max(0, Math.min(100, 100 - left / 864000)); // last 24h = baking
      $("#bakeFill").style.width = pct + "%"; $("#bakeBread").style.left = pct + "%";
      $("#bakePct").textContent = pct.toFixed(pct < 99 ? 0 : 1) + "%";
    };
    const iv = setInterval(tick, 1000); tick();
  }
  /* the moment it turns midnight: fireworks + greeting, then the door */
  async function midnight() {
    $("#finalCount").hidden = true;
    const o = $("#midnight"); o.hidden = false;
    try { ac().resume(); sfx.bell(); setTimeout(() => sfx.chime(), 600); } catch (e) {}
    buzz([30, 60, 30, 60, 80]);
    const cv = $("#fwCv"), x = cv.getContext("2d"), D = Math.min(devicePixelRatio || 1, 2);
    const W = cv.width = innerWidth * D, H = cv.height = innerHeight * D;
    const parts = [], cols = ["#f2c45a", "#e2434f", "#3fae7c", "#ffffff", "#ffb3c1", "#7ad0ff"];
    const burst = () => {
      const bx = W * (.15 + Math.random() * .7), by = H * (.12 + Math.random() * .38), c = cols[Math.floor(Math.random() * cols.length)];
      for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, sp = (1.5 + Math.random() * 4.5) * D; parts.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 60 + Math.random() * 40, c }); }
      try { tone(180 + Math.random() * 120, now(), .3, "triangle", .05); } catch (e) {}
    };
    let t = 0, run = true;
    const loop = () => {
      if (!run) return;
      x.globalCompositeOperation = "destination-out"; x.fillStyle = "rgba(0,0,0,.22)"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      if (t % 28 === 0 && t < 260) burst(); t++;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.vx *= .975; p.vy = p.vy * .975 + .05 * D; p.x += p.vx; p.y += p.vy; p.life--;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        x.globalAlpha = Math.min(1, p.life / 40); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.2 * D, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1; requestAnimationFrame(loop);
    };
    burst(); loop();
    await sleep(5200);
    o.classList.add("bye"); await sleep(700); run = false; o.hidden = true;
    startDoor();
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
      const visits = store.get("visits", 0) + 1; store.set("visits", visits);
      if (maxCh > 0) {
        const after = Date.now() > unlockAt + 86400000;           // birthday (Beijing) is over
        const allSeen = maxCh >= CH.length - 1;
        const hello = after ? "叮铃——欢迎回来！生日过完了还回来坐坐，店里一直给你留着位置哦。"
          : allSeen ? "叮铃——欢迎回来！今晚的八道“菜”你都尝过啦。"
          : `叮铃——欢迎回来！上次你走到了「${CH[maxCh].name}」。`;
        await talk([{ face: "encouragement", text: hello }], true);
        const pick = await ask("help", "这次想从哪里开始？",
          allSeen ? ["直接去「最后的礼物」", "从头再逛一遍", "自己挑一章（点顶上的圣诞球）"]
                  : [`接着看「${CH[maxCh].name}」`, "从头再逛一遍"]);
        if (pick === 1) { await talk(G.intro.slice(-1), true); goTo(0); }
        else goTo(maxCh);
        if (pick === 2) setTimeout(() => $(".orn")?.classList.add("hint-pulse"), 2200);
      } else {
        await talk(G.intro, true);
        goTo(0);
      }
    }, { once: true });
  }
  paintProgress();
  // offline cache: once opened, the café still works with no signal
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("../sw.js", { scope: "../" }).catch(() => {}));
  /* loader: fetch what the first screens need (with progress), then warm the rest in the background */
  (async () => {
    const locked = !preview && Date.now() < unlockAt;
    const first = ["globe", "lights", "cafe_bg", "holly", "xmas_street", "npc_default"].map(f => `assets/img/${f}.webp`);
    let done = 0;
    const tick = () => { const p = Math.round(++done / first.length * 100); $("#ldFill").style.width = p + "%"; $("#ldPct").textContent = p + "%"; };
    const one = src => new Promise(res => { const i = new Image(); i.onload = i.onerror = () => { tick(); res(); }; i.src = src; });
    await Promise.race([Promise.all(first.map(one)), sleep(9000)]);
    await sleep(250);
    const ld = $("#loader"); ld.classList.add("bye"); setTimeout(() => ld.remove(), 700);
    if (locked) startLock(); else startDoor();
    const rest = [...new Set([...WARM, ...G.illustrations.map(i => i.src), ...G.photos.map(p => p.src), ...G.cards.filter(c => c.img).map(c => c.img)])];
    for (const src of rest) await new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = src; });
  })();
})();
