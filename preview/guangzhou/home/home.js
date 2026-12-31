/* Bread Café · 店门口 */
(() => {
  const H = window.HOME, G = window.GIFT || { cards: [], photos: [] };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const store = {
    get(k, d) { try { const v = localStorage.getItem("bc1231.preview.home." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("bc1231.preview.home." + k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const fmt = d => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  const buzz = p => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); } catch (e) {} };
  const toast = t => { const el = document.createElement("div"); el.className = "toast"; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2200); };

  // ?date=2027-04-03 lets us rehearse any day
  const beijing = new Date(Date.now() + 8 * 3600000);
  const today = params.get("date") ? new Date(params.get("date") + "T12:00:00") :
    new Date(beijing.getUTCFullYear(), beijing.getUTCMonth(), beijing.getUTCDate(), 12);
  const md = `${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const ymd = `${today.getFullYear()}-${md}`;

  const trainDoor = $("#trainDoor");
  if (trainDoor) {
    const issue = Date.parse("2026-12-31T23:00:00+08:00");
    const depart = issue + 59 * 60000, midnight = depart + 60000;
    const demoDate = params.get("date") ? Date.parse(ymd + "T12:00:00+08:00") : null;
    let timer;
    function updateTrainDoor() {
      clearTimeout(timer);
      const now = demoDate ?? Date.now();
      const [label, action, next] = now < issue ? ["23:00 出票 · 23:59 发车", "进店", issue] :
        now < depart ? ["车票已寄达 · 23:59 发车", "取票", depart] :
        now < midnight ? ["列车正驶向新年", "上车", midnight] :
        ["01 号靠窗席 · 重温跨年夜", "重温", 0];
      trainDoor.querySelector("em").textContent = label;
      trainDoor.querySelector(".hero-go").textContent = action + " ›";
      if (demoDate === null && next) timer = setTimeout(updateTrainDoor, Math.min(next - now, 2147483647));
    }
    updateTrainDoor();
    addEventListener("pageshow", updateTrainDoor);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) updateTrainDoor(); });
  }

  const winterTag = $("#winterDoor .hero-txt em");
  if (winterTag) {
    const opening = Date.parse("2026-12-24T20:00:00+08:00");
    const rehearsal = params.get("date") ? Date.parse(ymd + "T12:00:00+08:00") : null;
    let doorTimer;
    function updateWinterDoor() {
      clearTimeout(doorTimer);
      const now = rehearsal ?? Date.now();
      const label = now < opening ? "平安夜惊喜 · 北京时间 20:00" : "去拆礼物 · 读便签 · 看合影";
      winterTag.textContent = label;
      $("#winterDoor").setAttribute("aria-label", "进入圣诞小屋，" + label);
      if (rehearsal === null && now < opening) {
        doorTimer = setTimeout(updateWinterDoor, Math.min(opening - now, 2147483647));
      }
    }
    updateWinterDoor();
    addEventListener("pageshow", updateWinterDoor);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) updateWinterDoor(); });
  }

  /* ---------- season ---------- */
  function season(date) {
    if (params.get("season")) return params.get("season");
    if (H.festivals.some(f => f.key === "cny" && date >= f.from && date <= f.to)) return "cny";
    const m = Number(date.slice(5, 7)), d = Number(date.slice(8));
    if (date >= "2026-12-29" && date <= "2026-12-31") return "newyear";
    if (m === 12) return "xmas";
    if (m === 1 && d <= 7) return "newyear";
    if (m <= 2) return "winter";
    if (m <= 5) return "spring";
    if (m <= 8) return "summer";
    return "autumn";
  }
  const SEASONS = {
    xmas:    { kicker: "CHRISTMAS SEASON", label: "圣诞季 · 营业中", fx: "snow" },
    newyear: { kicker: "HAPPY NEW YEAR",   label: "新年 · 营业中",   fx: "spark" },
    cny:     { kicker: "SPRING FESTIVAL",  label: "新春 · 营业中",   fx: "red" },
    winter:  { kicker: "WINTER",           label: "冬日 · 营业中",   fx: "snow" },
    spring:  { kicker: "SPRING",           label: "春日 · 营业中",   fx: "petal" },
    summer:  { kicker: "SUMMER",           label: "夏日 · 营业中",   fx: "firefly" },
    autumn:  { kicker: "AUTUMN",           label: "秋日 · 营业中",   fx: "leaf" }
  };
  const portrait = $("#hNpcImg");
  let S, SD;
  function showPortrait(newYear) {
    $("#hNpc").classList.toggle("with-lamb", newYear);
    $("#hNpc").setAttribute("aria-label", newYear ? "主包抱着红围巾小羊，轻点打个招呼" : "主包");
    portrait.src = newYear ? portrait.dataset.newyear : portrait.dataset.regular;
  }
  portrait.addEventListener("error", () => {
    if (portrait.getAttribute("src") === portrait.dataset.newyear) showPortrait(false);
  });
  function updateSeason(date) {
    const next = season(date);
    if (next !== S) {
      S = next;
      SD = SEASONS[S] || SEASONS.xmas;
      document.body.dataset.season = S;
      $("#hKicker").textContent = "BREAD CAFÉ · " + SD.kicker;
      showPortrait(S === "newyear");
    }
    $("#hSeason").textContent = S === "newyear" && date.slice(5, 7) === "12" ? "跨年季 · 营业中" : SD.label;
  }
  updateSeason(ymd);

  /* ---------- particles ---------- */
  (function fx() {
    const cv = $("#fx"), x = cv.getContext("2d"), D = Math.min(devicePixelRatio || 1, 1.5);
    let W, Hh;
    const size = () => { W = cv.width = innerWidth * D; Hh = cv.height = innerHeight * D; };
    size(); addEventListener("resize", size);
    let kind = SD.fx, N = kind === "firefly" ? 26 : 42;
    const mk = top => ({ x: Math.random() * W, y: top ? -20 : Math.random() * Hh, s: (kind === "snow" ? 1.2 + Math.random() * 2.6 : 3 + Math.random() * 4) * D,
      vy: (kind === "firefly" ? (Math.random() - .5) * .3 : .4 + Math.random() * .9) * D, vx: (Math.random() - .5) * .4 * D, r: Math.random() * 6.28, vr: (Math.random() - .5) * .04, t: Math.random() * 100,
      c: kind === "leaf" ? ["#e88a3a", "#d0603a", "#f2b04a", "#b8562e"][Math.floor(Math.random() * 4)] : kind === "red" ? ["#e2434f", "#f2c45a", "#ff8a6b"][Math.floor(Math.random() * 3)] : kind === "spark" ? ["#f2c45a", "#ffffff", "#ffd6e0"][Math.floor(Math.random() * 3)] : "#fff" });
    let ps = Array.from({ length: N }, () => mk(false));
    const burst = () => { for (let i = 0; i < 30; i++) { const p = mk(false); p.y = Math.random() * Hh * .5; p.vy = (Math.random() - .3) * 2 * D; p.vx = (Math.random() - .5) * 4 * D; ps.push(p); } setTimeout(() => ps = ps.slice(-N), 6000); };
    window.__fxBurst = burst;
    function draw() {
      if (!document.hidden) {
        if (kind !== SD.fx) {
          kind = SD.fx;
          N = kind === "firefly" ? 26 : 42;
          ps = Array.from({ length: N }, () => mk(false));
        }
        x.clearRect(0, 0, W, Hh);
        for (const p of ps) {
          p.t += .02; p.r += p.vr;
          if (kind === "firefly") { p.x += Math.sin(p.t) * .5 * D + p.vx; p.y += Math.cos(p.t * .8) * .4 * D + p.vy; if (p.y < 0 || p.y > Hh || p.x < 0 || p.x > W) Object.assign(p, mk(false)); }
          else { p.x += p.vx + Math.sin(p.t) * .4 * D; p.y += p.vy; if (p.y > Hh + 20) Object.assign(p, mk(true)); }
          x.save(); x.translate(p.x, p.y); x.rotate(p.r);
          if (kind === "snow") { x.globalAlpha = .8; x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, p.s, 0, 6.283); x.fill(); }
          else if (kind === "petal") { x.globalAlpha = .85; x.fillStyle = "#ffc9d6"; x.beginPath(); x.ellipse(0, 0, p.s, p.s * .55, 0, 0, 6.283); x.fill(); }
          else if (kind === "leaf") { x.globalAlpha = .9; x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.s * 1.2, p.s * .5, 0, 0, 6.283); x.fill(); }
          else if (kind === "firefly") { const a = .4 + .6 * Math.abs(Math.sin(p.t * 2)); const g = x.createRadialGradient(0, 0, 0, 0, 0, p.s * 2); g.addColorStop(0, `rgba(255,244,170,${a})`); g.addColorStop(1, "rgba(255,244,170,0)"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, p.s * 2, 0, 6.283); x.fill(); }
          else { x.globalAlpha = .9; x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
          x.restore();
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  })();

  /* ---------- greeting / 今日特供 ---------- */
  const visits = store.get("home_visits", 0) + 1; store.set("home_visits", visits);
  const dayNo = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 864e5);
  let line = H.special[md] || H.daily[dayNo % H.daily.length];
  if (S === "cny" && !H.special[md]) line = "新春快乐！今天店里供应汤圆和年糕面包，" + line.replace(/^今日特供：[^。]*。/, "");
  if ([10, 30, 50, 100, 200, 365].includes(visits)) line = `这是你第 ${visits} 次光临 Bread Café！店长默默记下来了。` ;
  $("#bDate").textContent = `${fmt(today)} · 今日特供`;
  const typeText = (el, t) => { clearInterval(el._iv); const a = Array.from(t); let k = 0; el.textContent = ""; el._iv = setInterval(() => { el.textContent = a.slice(0, ++k).join(""); if (k >= a.length) clearInterval(el._iv); }, 32); };
  // Keep the 2027 greeting tied to the Guangzhou day, including a return via Safari's page cache.
  const dayOne = Date.parse("2027-01-01T00:00:00+08:00");
  let greetingDate = "", specialTimer;
  function displaySpecial() {
    clearTimeout(specialTimer);
    const now = params.get("date") ? Date.parse(ymd + "T12:00:00+08:00") : Date.now();
    if (!Number.isFinite(now)) { typeText($("#bText"), line); return; }
    const date = new Date(now + 8 * 3600000).toISOString().slice(0,10);
    const first = date === "2027-01-01", shortcut = $("#trainShortcut");
    const plans = now >= dayOne && now < dayOne + 365 * 86400000;
    $("#homeStub").hidden = !first;
    const route="preview/guangzhou/?v=8.1"+(first&&params.get('date')?'&jan=1':date==='2026-12-31'&&params.get('date')?'&countdown=1':'');
    shortcut.href = route+(plans?'#plans':'');
    $('#homeStub').href=trainDoor.href=route;
    shortcut.textContent = plans ? "新年旅行清单　›" : "跨年车票　›";
    if (greetingDate !== date) {
      const mdNow = date.slice(5);
      const message = date === ymd ? line : H.special[mdNow] || H.daily[Math.floor((now + 8 * 3600000) / 86400000) % H.daily.length];
      $("#bDate").textContent = date.replaceAll("-", ".") + " · 今日特供";
      updateSeason(date);
      typeText($("#bText"), first ? "早呀，主包。昨晚那趟列车已经到站啦。今天是 2027 年的第一天，想从哪里开始呢？" : message);
      greetingDate = date;
    }
    if (!params.has("date")) specialTimer = setTimeout(displaySpecial, 86400000 - (now + 8 * 3600000) % 86400000 + 30);
  }
  displaySpecial();
  addEventListener("pageshow", displaySpecial);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) displaySpecial(); });
  $("#visitLine").textContent = `第 ${visits} 次光临`;
  if (md === "12-05") setTimeout(() => window.__fxBurst?.(), 600);

  // poke the NPC; lots of pokes = hidden line
  // her 立绘: tap for a little bounce and a line
  let pokes = 0;
  $("#hNpc").addEventListener("click", () => {
    pokes++;
    const n = $("#hNpc"); n.classList.remove("poke"); void n.offsetWidth; n.classList.add("poke"); buzz(10);
    $("#coverCap")?.classList.add("gone");
    const pb = $("#pokeBubble"); pb.hidden = false; pb.classList.remove("in"); void pb.offsetWidth; pb.classList.add("in");
    clearTimeout(pb._t); pb._t = setTimeout(() => pb.hidden = true, pokes === 12 ? 7000 : 3200);
    if (pokes === 12) { typeText(pb, H.secret); window.__fxBurst?.(); store.set("egg_secret", true); return; }
    typeText(pb, H.pokes[(pokes - 1) % H.pokes.length]);
  });
  // tap the title 5 times: a little burst of the season's particles
  let tt = 0, tTimer;
  $("#hTitle").addEventListener("click", () => { tt++; clearTimeout(tTimer); tTimer = setTimeout(() => tt = 0, 1500); if (tt === 5) { tt = 0; window.__fxBurst?.(); toast("✨ 店里下了一场" + ({ snow: "雪", petal: "花瓣雨", leaf: "落叶雨", firefly: "萤火", red: "红包雨", spark: "星星雨" }[SD.fx] || "雪")); buzz([15, 40, 15]); } });

  /* ---------- shelf: one volume per birthday ---------- */
  const CHN = ["店长档案", "圣诞蛋糕", "一封信", "云过东京圣诞", "生日日记", "圣诞卡包", "我们的存档", "最后的礼物"];
  function renderShelf() {
    const now = Date.now();
    $("#shelf").innerHTML = ""; $("#shelfLocked").innerHTML = "";
    H.volumes.forEach(v => {
      const open = !!v.url;
      if (open) {
        let sub = v.sub;
        if (v.year === 2026) { const m = store.get("maxCh", 0); sub = m >= CHN.length - 1 ? "已全部看完 · 随时可以重温" : m > 0 ? `上次看到「${CHN[m]}」` : v.sub; }
        const a = document.createElement("a"); a.className = "hero"; a.href = v.url;
        a.style.setProperty("--img", `url(/bread-cafe-birthday/${v.year}/assets/img/${v.cover || "xmas_street.webp"})`);
        a.innerHTML = `<span class="hero-tag">${v.year}.12.05</span><span class="hero-txt"><b>${esc(v.title)}</b><small>${esc(v.sub)}</small><em>${esc(sub === v.sub ? "点进去看看" : sub)}</em></span><span class="hero-go">进店 ›</span>`;
        $("#shelf").appendChild(a);
      } else {
        const days = Math.max(0, Math.ceil((new Date(v.date).getTime() - now) / 864e5));
        const d = document.createElement("div"); d.className = "next";
        d.innerHTML = `<span class="nx-l">🔒</span><span class="nx-m"><b>${esc(v.title)}</b><small>筹备中 · 敬请期待</small></span><span class="nx-r"><b>${days}</b><small>天后开门</small></span>`;
        $("#shelfLocked").appendChild(d);
      }
    });
  }
  renderShelf();

  /* ---------- sheets ---------- */
  const openSheet = id => { $("#" + id).hidden = false; document.body.style.overflow = "hidden"; };
  const closeSheet = el => { el.hidden = true; if (!$$(".sheet").some(s => !s.hidden)) document.body.style.overflow = ""; };
  $$(".sheet").forEach(s => s.addEventListener("click", e => { if (e.target === s || e.target.closest("[data-close]")) closeSheet(s); }));

  /* ---------- coupon wallet ---------- */
  // Use the original array indices for both the wallet and its redemption stamps.
  const cards = (G.cards || []).map((c, id) => {
    const item = { ...c, id };
    if (c.name === G.toName) item.name = H.toName;
    if (c.name === "乌萨奇") {
      item.coupon = "随心点单券";
      item.desc = "想吃的家乡零食，由你来点。叮当负责寄一箱。";
    }
    return item;
  });
  const rank = { UR: 0, SSR: 1, SR: 2, R: 3 };
  let used = store.get("used", {});
  function walletSub() {
    const owned = store.get("owned", []).filter(id => cards[id]);
    const u = owned.filter(id => used[id]).length;
    $("#walletSub").textContent = owned.length ? `已收集 ${owned.length}/${cards.length} · 已用 ${u} 张` : "还没有抽到券，去 2026 那一册拆卡包吧";
  }
  function renderWallet() {
    const owned = store.get("owned", []).filter(id => cards[id]).map(id => cards[id]).sort((a, b) => (used[a.id] ? 1 : 0) - (used[b.id] ? 1 : 0) || rank[a.rarity] - rank[b.rarity]);
    $("#coupons").innerHTML = owned.length ? "" : `<p class="sheet-tip" style="text-align:center">券夹还是空的～</p>`;
    owned.forEach(c => {
      const el = document.createElement("div"); el.className = "cp" + (used[c.id] ? " used" : ""); el.dataset.r = c.rarity;
      el.innerHTML = `<span class="cp-g">${esc(c.glyph)}</span><span class="cp-m"><b>${esc(c.coupon)}</b><span class="rar">${c.rarity}</span><small>${esc(c.name)} · ${esc(c.desc)}</small></span>` +
        (used[c.id] ? `<span class="cp-stamp">已兑换<small>${esc(used[c.id])}</small></span>` : `<button class="cp-use">使用</button>`);
      el.querySelector(".cp-use")?.addEventListener("click", () => askUse(c));
      if (used[c.id]) el.addEventListener("click", () => showVoucher(c));
      $("#coupons").appendChild(el);
    });
    const left = cards.length - owned.length;
    $("#walletMore").innerHTML = left > 0 ? `还有 ${left} 张没抽到，<a href="2026/">去 2026 那一册的卡包看看</a>` : "全部集齐啦！";
  }
  $("#openWallet").addEventListener("click", () => { renderWallet(); openSheet("wallet"); });
  let pending = null;
  function askUse(c) { pending = c; $("#cQ").textContent = `要使用「${c.coupon}」吗？`; openSheet("confirm"); }
  $("#cYes").addEventListener("click", () => {
    if (!pending) return;
    used[pending.id] = fmt(new Date()); store.set("used", used);
    closeSheet($("#confirm")); buzz([20, 40, 20]);
    renderWallet(); walletSub(); showVoucher(pending); pending = null;
  });

  // voucher image to save / send
  let vBlob = null;
  async function showVoucher(c) {
    const W = 1080, Hh = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = Hh; const x = cv.getContext("2d");
    try { await document.fonts.load('900 80px "Noto Sans SC"', c.coupon + "兑换凭证"); } catch (e) {}
    const F = (w, s) => `${w} ${s}px "Source Han Sans CN","Source Han Sans SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif`;
    const col = { R: "#6f8aa3", SR: "#7c56bd", SSR: "#c08a22", UR: "#c4303d" }[c.rarity];
    x.fillStyle = "#7a1c25"; x.fillRect(0, 0, W, Hh);
    x.fillStyle = "#fbf4e6"; rr(x, 50, 50, W - 100, Hh - 100, 36); x.fill();
    x.strokeStyle = "#d9b56a"; x.lineWidth = 4; x.setLineDash([16, 12]); rr(x, 80, 80, W - 160, Hh - 160, 26); x.stroke(); x.setLineDash([]);
    x.textAlign = "center"; x.fillStyle = "#7a1c25"; x.font = F(700, 34); x.fillText("BREAD CAFÉ · 生日券", W / 2, 190);
    x.fillStyle = "#3a2c22"; x.font = F(900, 64); x.fillText("兑 换 凭 证", W / 2, 280);
    x.beginPath(); x.arc(W / 2, 470, 110, 0, 6.283); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 8; x.strokeStyle = col; x.stroke();
    x.font = "120px sans-serif"; x.textBaseline = "middle"; x.fillText(c.glyph, W / 2, 478); x.textBaseline = "alphabetic";
    x.fillStyle = col; x.font = F(900, 40); x.fillText(`${c.rarity} · ${c.name}`, W / 2, 650);
    x.fillStyle = "#7a1c25"; x.font = F(900, 92); x.fillText(c.coupon, W / 2, 770);
    x.fillStyle = "#5a4a3a"; x.font = F(400, 38);
    wrap(x, c.desc, W / 2, 860, W - 280, 56);
    x.fillStyle = "#3a2c22"; x.font = F(500, 34); x.textAlign = "left";
    x.fillText(`持券人：${H.toName}`, 160, 1070); x.fillText(`使用日期：${used[c.id] || fmt(new Date())}`, 160, 1125);
    x.fillStyle = "#a09080"; x.font = F(400, 26); x.fillText(`No. 2026-${pad(c.id + 1)} · 本券由叮当负责兑现`, 160, 1180);
    x.save(); x.translate(W - 250, 1110); x.rotate(-.2); x.strokeStyle = "#c4303d"; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 95, 0, 6.283); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 80, 0, 6.283); x.stroke();
    x.fillStyle = "#c4303d"; x.textAlign = "center"; x.font = F(900, 44); x.fillText("已兑换", 0, 4); x.font = F(700, 20); x.fillText(used[c.id] || fmt(new Date()), 0, 40); x.restore();
    const url = cv.toDataURL("image/png"); $("#vImg").src = url;
    vBlob = await new Promise(r => cv.toBlob(r, "image/png"));
    const file = vBlob && new File([vBlob], "兑换凭证.png", { type: "image/png" });
    $("#vShare").hidden = !(file && navigator.canShare && navigator.canShare({ files: [file] }));
    $("#vShare").onclick = () => navigator.share({ files: [file], title: "兑换凭证" }).catch(() => {});
    openSheet("voucher");
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wrap(c, t, cx, y, mw, lh) { let line = ""; for (const ch of t) { if (c.measureText(line + ch).width > mw) { c.fillText(line, cx, y); line = ch; y += lh; } else line += ch; } if (line) c.fillText(line, cx, y); }

  /* ---------- archive ---------- */
  const photos = [...(G.photos || []).map(p => ({ src: "2026/" + p.src, caption: p.caption, date: "2026" })), ...(H.archive || [])];
  function renderArchive() {
    const box = $("#arch"); box.innerHTML = "";
    photos.forEach((p, i) => {
      const f = document.createElement("figure"); f.className = "ph"; f.style.setProperty("--rot", (i % 2 ? 1.5 : -1.5) + "deg");
      f.innerHTML = `<img src="${esc(p.src)}" alt="" loading="lazy"><figcaption>${esc(p.caption)}${p.date ? `<small>${esc(p.date)}</small>` : ""}</figcaption>`;
      f.addEventListener("click", () => { $("#lbImg").src = p.src; $("#lbCap").textContent = p.caption; openSheet("lightbox"); });
      box.appendChild(f);
    });
    const L = H.archiveLock, days = Math.ceil((new Date(L.date).getTime() - Date.now()) / 864e5);
    if (days > 0) { const f = document.createElement("div"); f.className = "ph lock"; f.innerHTML = `<span style="font-size:26px">🔒</span><b>${esc(L.label)}</b><small>未完待续 · 还有 ${days} 天</small>`; box.appendChild(f); }
  }
  $("#archiveSub").textContent = `${photos.length} 张 · 未完待续`;
  $("#archArt").innerHTML = photos.slice(0, 3).map(p => `<i style="background-image:url(${esc(p.src)})"></i>`).join("");
  $("#openArchive").addEventListener("click", () => { renderArchive(); openSheet("archive"); });

  walletSub();
  addEventListener("pageshow", () => { used = store.get("used", {}); renderShelf(); walletSub(); });

  // Preview pages do not install a worker.
})();
