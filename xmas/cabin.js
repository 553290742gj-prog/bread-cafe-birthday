/* 小面包的圣诞小屋 · three.js */
import * as THREE from "three";
import { EffectComposer } from "./lib/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "./lib/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./lib/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./lib/jsm/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "./lib/jsm/geometries/RoundedBoxGeometry.js";

const X = window.XMAS, G = window.GIFT || { photos: [] };
const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const store = {
  get(k, d) { try { const v = localStorage.getItem("bread_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("bread_" + k, JSON.stringify(v)); } catch (e) {} }
};
const S = Object.assign({ orn: null, gifts: {}, lights: 0, weather: 0, fire: true, lamp: true, stock: false, santa: false, vol: 0.55, visits: 0 }, store.get("xmas", {}));
S.visits++;
const save = () => store.set("xmas", S);
save();

/* ---------- time of year ---------- */
const nowDate = () => params.get("date") ? new Date(params.get("date")) : new Date();
function phase(d = nowDate()) {
  const m = d.getMonth(), day = d.getDate(), h = d.getHours();
  return { m, day, visited: (m === 11 && day >= 25) || m === 0, eve: m === 11 && ((day === 24 && h >= 18) || (day === 25 && h < 6)), left: m === 11 && day < 25 ? 25 - day : 0 };
}
let PH = phase();
function setDays() {
  const p = PH;
  $("#days").textContent = p.m === 11 && p.day === 24 ? "平安夜快乐 · 今晚会有客人来哦" : p.m === 11 && p.day === 25 ? "圣诞快乐！" : p.left ? `距离圣诞还有 ${p.left} 天` : "圣诞小屋 · 一直为你开着";
}
setDays();

/* ---------- renderer ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $("#cv"), antialias: false, powerPreference: "high-performance" }); }
catch (e) { $("#doorSub").textContent = "这台设备暂时打不开 3D 小屋，换个浏览器试试～"; throw e; }
const DPR = Math.min(devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060c);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 60);
camera.position.set(0, 1.48, 4.6);
camera.rotation.order = "YXZ";
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.45, 0.95);
composer.addPass(bloom);
composer.addPass(new OutputPass());
function resize() {
  const w = innerWidth, h = innerHeight, a = w / h;
  renderer.setSize(w, h, false); composer.setPixelRatio(DPR); composer.setSize(w, h);
  camera.aspect = a;
  // keep roughly 40-80 degrees across, whatever the phone's shape
  const hf = THREE.MathUtils.degToRad(a < 1 ? 42 : 78);
  camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) / a)), 48, 74);
  camera.updateProjectionMatrix();
}
resize(); addEventListener("resize", resize);

/* ---------- helpers ---------- */
let seed = 20261225;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + (b - a) * rnd();
const ANI = Math.min(4, renderer.capabilities.getMaxAnisotropy());
function ctex(w, h, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = ANI;
  return t;
}
const std = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
function add(geo, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const rbox = (w, h, d, r = 0.02, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2, h / 2, d / 2));
const clickables = [];
const clickable = (obj, act, data) => { obj.userData.act = act; obj.userData.data = data; clickables.push(obj); return obj; };

/* ---------- textures ---------- */
const wallpaper = () => ctex(256, 256, (g, w, h) => {
  g.fillStyle = "#20362b"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(200,175,110,.16)"; g.lineWidth = 2;
  for (let i = -1; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + 128, 128); g.lineTo(i * 128, 256); g.lineTo(i * 128 - 128, 128); g.closePath(); g.stroke(); }
  g.fillStyle = "rgba(220,185,105,.32)";
  for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  g.fillStyle = "rgba(220,185,105,.14)";
  for (const [x, y] of [[128, 0], [0, 128], [256, 128], [128, 256]]) { g.beginPath(); g.ellipse(x, y, 9, 17, 0, 0, 7); g.fill(); }
}, [1 / 0.62, 1 / 0.62]);
const wainscot = () => ctex(256, 256, (g, w, h) => {
  g.fillStyle = "#3b2416"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(0,0,0,${R(.05, .15)})`; g.beginPath(); const y = R(0, h); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R(-8, 8), w * .6, y + R(-8, 8), w, y + R(-6, 6)); g.stroke(); }
  g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 6; g.strokeRect(30, 34, w - 60, h - 78);
  g.strokeStyle = "rgba(255,210,160,.08)"; g.lineWidth = 3; g.strokeRect(36, 40, w - 72, h - 90);
}, [1 / 1.05, 1]);
const floorTex = ctex(512, 512, (g, w, h) => {
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = -R(0, w * .5);
    while (x < w) {
      const len = w * R(.35, .7), L = R(17, 26);
      g.fillStyle = `hsl(${R(20, 28)},${R(38, 50)}%,${L}%)`; g.fillRect(x, r * rh, len, rh);
      for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(0,0,0,${R(.05, .16)})`; g.lineWidth = R(.5, 1.5); g.beginPath(); const y = r * rh + R(3, rh - 3); g.moveTo(x, y); g.bezierCurveTo(x + len * .3, y + R(-3, 3), x + len * .7, y + R(-3, 3), x + len, y); g.stroke(); }
      g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(x, r * rh, 2, rh);
      x += len;
    }
    g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(0, r * rh, w, 2);
  }
}, [3.2, 3.2]);
const brickTex = ctex(256, 256, (g, w, h) => {
  g.fillStyle = "#2c1e18"; g.fillRect(0, 0, w, h);
  const bh = 32, bw = 64;
  for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) {
    const x = c * bw + (r % 2) * bw / 2;
    g.fillStyle = `hsl(${R(8, 16)},${R(35, 50)}%,${R(18, 30)}%)`; g.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
  }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,.1)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, [2, 1.5]);
const rugTex = ctex(512, 512, (g, w, h) => {
  const c = w / 2;
  g.fillStyle = "#5e0f18"; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  const ring = (r, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); };
  ring(c - 10, "#d4ad62", 6); ring(c - 26, "#2a4a34", 10); ring(c - 40, "#d4ad62", 3); ring(c * .42, "#d4ad62", 4); ring(c * .3, "#2a4a34", 8);
  g.fillStyle = "#d4ad62";
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.save(); g.translate(c + Math.cos(a) * (c - 70), c + Math.sin(a) * (c - 70)); g.rotate(a); g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 0); g.lineTo(0, 12); g.lineTo(-9, 0); g.fill(); g.restore(); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.save(); g.translate(c, c); g.rotate(a); g.fillStyle = "#8a1d29"; g.beginPath(); g.ellipse(0, -c * .62, 16, 46, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = "#f0d9a0"; g.beginPath(); g.arc(c, c, 12, 0, 7); g.fill();
}, [1, 1]);
rugTex.wrapS = rugTex.wrapT = THREE.ClampToEdgeWrapping;
const glowTex = ctex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.25, "rgba(255,240,210,.8)"); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const dotTex = ctex(32, 32, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.5, "rgba(255,255,255,.6)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const shadowTex = ctex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(0,0,0,.7)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const stripeTex = ctex(64, 16, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8102e"; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 8, 0); g.lineTo(i * 16 + 16, h); g.lineTo(i * 16 + 8, h); g.fill(); } }, [8, 1]);
const tartan = ctex(128, 128, (g, w, h) => {
  g.fillStyle = "#7a1622"; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(20,50,30,.75)"; g.fillRect(0, 40, w, 36); g.fillRect(40, 0, 36, h);
  g.fillStyle = "rgba(230,190,110,.6)"; g.fillRect(0, 56, w, 4); g.fillRect(56, 0, 4, h);
  g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 100, w, 12); g.fillRect(100, 0, 12, h);
}, [2, 2]);
function shadow(x, z, sx, sz, op = 0.55) {
  const m = add(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: op, depthWrite: false }), x, 0.012, z);
  m.rotation.x = -Math.PI / 2; return m;
}

/* ---------- room ---------- */
const W = 8.4, D0 = -3, D1 = 5.4, H = 3.0, WX = 2.55;
function archPath(cx, y0, w, hRect, Klass = THREE.Path) {
  const p = new Klass(), r = w / 2;
  p.moveTo(cx - r, y0); p.lineTo(cx + r, y0); p.lineTo(cx + r, y0 + hRect); p.absarc(cx, y0 + hRect, r, 0, Math.PI, false); p.lineTo(cx - r, y0);
  return p;
}
function wallGeo(w, y0, y1, holes = []) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, y0); s.lineTo(w / 2, y0); s.lineTo(w / 2, y1); s.lineTo(-w / 2, y1); s.closePath();
  holes.forEach(h => s.holes.push(h)); return new THREE.ShapeGeometry(s, 24);
}
const wallMat = () => std(0xffffff, 0.92, 0, { map: wallpaper() });
const wainMat = () => std(0xffffff, 0.7, 0, { map: wainscot() });
const trimMat = std(0x2a160c, 0.55);
// back wall (with the arched window)
add(wallGeo(W, 1.0, H, [archPath(WX, 1.05, 1.3, 1.0)]), wallMat(), 0, 0, D0);
add(wallGeo(W, 0, 1.0), wainMat(), 0, 0, D0 + 0.005);
// side + front walls
const sideLen = D1 - D0, sideZ = (D0 + D1) / 2;
for (const [x, ry] of [[-W / 2, Math.PI / 2], [W / 2, -Math.PI / 2]]) {
  add(wallGeo(sideLen, 1.0, H), wallMat(), x, 0, sideZ).rotation.y = ry;
  add(wallGeo(sideLen, 0, 1.0), wainMat(), x + (x < 0 ? .005 : -.005), 0, sideZ).rotation.y = ry;
  add(box(.06, .06, sideLen), trimMat, x + (x < 0 ? .03 : -.03), 1.0, sideZ);
  add(box(.04, .12, sideLen), trimMat, x + (x < 0 ? .02 : -.02), .06, sideZ);
  add(box(.08, .12, sideLen), trimMat, x + (x < 0 ? .04 : -.04), H - .06, sideZ);
}
add(wallGeo(W, 0, H), wallMat(), 0, 0, D1).rotation.y = Math.PI;
add(box(W, .06, .06), trimMat, 0, 1.0, D0 + .03);
add(box(W, .12, .04), trimMat, 0, .06, D0 + .02);
add(box(W, .12, .08), trimMat, 0, H - .06, D0 + .04);
// floor + ceiling + beams
const floor = add(new THREE.PlaneGeometry(W, sideLen), std(0xffffff, 0.62, 0, { map: floorTex }), 0, 0, sideZ);
floor.rotation.x = -Math.PI / 2;
const ceil = add(new THREE.PlaneGeometry(W, sideLen), std(0x24150d, 0.9), 0, H, sideZ); ceil.rotation.x = Math.PI / 2;
for (let z = D0 + .6; z < D1; z += 1.5) add(box(W, .16, .2), std(0x3a2214, 0.8), 0, H - .08, z);
// rug
const rug = add(new THREE.CircleGeometry(1.7, 64), std(0xffffff, 1, 0, { map: rugTex }), 0, .006, -.75); rug.rotation.x = -Math.PI / 2;

/* ---------- window + sky ---------- */
const frameMat = std(0xe8dfcb, 0.55);
{
  const outer = archPath(WX, .97, 1.46, 1.18, THREE.Shape); outer.holes.push(archPath(WX, 1.05, 1.3, 1.0));
  const fr = add(new THREE.ExtrudeGeometry(outer, { depth: .14, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2, curveSegments: 24 }), frameMat, 0, 0, D0 - .08);
  add(box(.045, 1.65, .05), frameMat, WX, 1.05 + 1.65 / 2, D0 - .01);
  add(box(1.3, .045, .05), frameMat, WX, 1.62, D0 - .01);
  add(box(1.62, .06, .24), frameMat, WX, 1.0, D0 + .07);
  add(box(1.36, .07, .3), std(0xeef3ff, 0.9), WX, 1.08, D0 - .2); // snow on the outside ledge
  const glass = add(new THREE.ShapeGeometry(archPath(WX, 1.05, 1.3, 1.0, THREE.Shape), 24), new THREE.MeshStandardMaterial({ color: 0xa8bcdc, roughness: .05, metalness: 0, transparent: true, opacity: .08, depthWrite: false }), 0, 0, D0 - .005);
  clickable(glass, "window");
  // curtains
  const cg = new THREE.PlaneGeometry(.5, 2.3, 24, 1), cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, .04 * Math.sin(cp.getX(i) / .5 * Math.PI * 6));
  cg.computeVertexNormals();
  const cm = std(0x7a1220, .95, 0, { side: THREE.DoubleSide });
  add(cg, cm, WX - .9, 1.7, D0 + .1); add(cg, cm, WX + .9, 1.7, D0 + .1);
  add(new THREE.CylinderGeometry(.02, .02, 2.1, 10), std(0xc9a24a, .3, .9), WX, 2.84, D0 + .12).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.TorusGeometry(.05, .016, 8, 20), std(0xc9a24a, .3, .9), WX + s * .9, 1.45, D0 + .17);
  // window seat she stands behind
  const seatW = std(0xe8dfcb, .6);
  add(rbox(1.3, .42, .36, .02), seatW, WX, .21, -2.42);
  add(rbox(1.24, .12, .34, .05), std(0x7a1622, .95, 0, { map: tartan }), WX, .48, -2.42);
  for (const [dx, c] of [[-.42, 0xf1e6cf]]) { const p = add(rbox(.3, .26, .1, .05), std(c, 1), WX + dx, .66, -2.52); p.rotation.set(-.2, dx > 0 ? -.3 : .3, dx > 0 ? .12 : -.12); }
  // wreath
  const wr = new THREE.TorusGeometry(.22, .07, 10, 48), wp = wr.attributes.position;
  for (let i = 0; i < wp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(wp, i); const n = 1 + .18 * Math.sin(v.x * 70 + v.y * 53) * Math.cos(v.y * 61 - v.z * 40); wp.setXYZ(i, v.x * n, v.y * n, v.z * (1 + .5 * (n - 1))); }
  wr.computeVertexNormals();
  const wg = new THREE.Group(); wg.position.set(WX, 2.44, D0 + .06); wg.scale.setScalar(.68); scene.add(wg);
  add(wr, std(0x1c4a2c, .85), 0, 0, 0, wg);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2; add(new THREE.SphereGeometry(.018, 8, 6), std(0xb3121f, .35), Math.cos(a) * .24, Math.sin(a) * .24, .06, wg); }
  const bowM = std(0xa3121e, .5);
  for (const s of [-1, 1]) { const b = add(new THREE.ConeGeometry(.05, .12, 10), bowM, s * .06, -.22, .07, wg); b.rotation.z = s * Math.PI / 2; }
  add(new THREE.SphereGeometry(.03, 10, 8), bowM, 0, -.22, .08, wg);
}
const sky = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, wS: { value: 1 }, wA: { value: 0 }, wT: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform float uTime,wS,wA,wT; varying vec2 vUv;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
    void main(){
      vec2 uv=vUv; float clear=max(wA,wT);
      vec3 col=mix(vec3(.03,.04,.1),vec3(.006,.008,.03),uv.y);
      vec2 g=uv*vec2(170.,120.); float s=hash(floor(g)); vec2 f=fract(g)-.5;
      float st=step(.982,s)*smoothstep(.25,.0,length(f))*(.55+.45*sin(uTime*1.7+s*60.));
      col+=vec3(1.,.97,.9)*st*(.2+1.1*clear)*smoothstep(.28,.5,uv.y)*1.6;
      float x=uv.x*2.6; vec3 aur=vec3(0.);
      for(int k=0;k<3;k++){ float fk=float(k);
        float c=.6+.07*fk+.06*sin(x*1.4+uTime*.12+fk*2.1)+.07*(fbm(vec2(x*1.7+uTime*.04,fk*3.))-.5);
        float d=uv.y-c; float band=exp(-d*d*260.);
        float rays=d<0.?exp(d*8.):0.;
        float fl=.5+.5*fbm(vec2(x*9.+fk*5.,uTime*.25));
        vec3 ac=mix(vec3(.15,1.,.55),vec3(.6,.35,1.),fk*.5);
        aur+=ac*(band*.9+rays*.32)*fl; }
      col+=aur*wA*smoothstep(.3,.5,uv.y);
      vec2 mp=(uv-vec2(.6,.8))*vec2(1.5,1.); float md=length(mp);
      col+=wT*(vec3(1.,.96,.85)*smoothstep(.042,.036,md)*2.4+vec3(.35,.42,.65)*exp(-md*8.)*.45);
      float cl=fbm(uv*vec2(3.,1.6)+vec2(uTime*.01,0.));
      col=mix(col,vec3(.12,.14,.22)*(.7+.5*cl),wS*smoothstep(.22,.75,uv.y)*.85);
      vec3 sf=mix(vec3(.16,.2,.32),vec3(.28,.34,.5),clear);
      float h1=.32+.05*sin(uv.x*4.+1.)+.025*sin(uv.x*11.);
      if(uv.y<h1) col=sf*(.75+.35*(uv.y/h1));
      vec2 vg=vec2(uv.x*70.,uv.y*140.);
      float base=.21+.03*sin(uv.x*6.);
      if(uv.y<h1&&uv.y>base&&hash(floor(vg))>.988) col+=vec3(1.,.68,.32)*.9;
      float cx=uv.x*34.; float r=hash(vec2(floor(cx),7.));
      float tri=base+(.05+.08*r)*max(0.,1.-abs(fract(cx)-.5)*2.4);
      if(r>.2&&uv.y<tri&&uv.y>base-.02) col=vec3(.025,.05,.05)+sf*.12;
      float h2=.19+.02*sin(uv.x*5.+2.);
      if(uv.y<h2) col=mix(vec3(.24,.29,.44),vec3(.4,.46,.64),clear)*(.8+.4*uv.y/h2);
      gl_FragColor=vec4(col,1.);
    }`
});
add(new THREE.PlaneGeometry(6, 4), sky, 4.4, 2.2, -8.5);
// a sleigh that crosses the sky on Christmas Eve
const sleighTex = ctex(256, 64, (g) => {
  g.fillStyle = "#0b0d16"; g.strokeStyle = "#0b0d16"; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const x = 20 + i * 38; g.beginPath(); g.ellipse(x, 30, 12, 6, -.1, 0, 7); g.fill(); g.beginPath(); g.arc(x + 12, 22, 4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 13, 18); g.lineTo(x + 16, 9); g.lineTo(x + 20, 11); g.moveTo(x + 15, 13); g.lineTo(x + 11, 8); g.stroke(); g.beginPath(); g.moveTo(x - 8, 34); g.lineTo(x - 11, 44); g.moveTo(x - 4, 35); g.lineTo(x - 2, 45); g.moveTo(x + 5, 35); g.lineTo(x + 8, 44); g.moveTo(x + 8, 34); g.lineTo(x + 12, 43); g.stroke(); }
  g.beginPath(); g.moveTo(160, 30); g.lineTo(190, 30); g.stroke();
  g.beginPath(); g.moveTo(190, 20); g.quadraticCurveTo(200, 42, 230, 40); g.lineTo(240, 22); g.lineTo(220, 22); g.lineTo(214, 30); g.lineTo(196, 22); g.closePath(); g.fill();
  g.beginPath(); g.arc(220, 16, 7, 0, 7); g.fill();
  g.beginPath(); g.moveTo(186, 44); g.quadraticCurveTo(215, 52, 246, 40); g.stroke();
});
const sleigh = add(new THREE.PlaneGeometry(1.6, .4), new THREE.MeshBasicMaterial({ map: sleighTex, transparent: true, depthWrite: false }), 0, 3.3, -8.3);
sleigh.visible = false;
// snow falling outside
const SNOW = 700, snowPos = new Float32Array(SNOW * 3), snowV = new Float32Array(SNOW);
for (let i = 0; i < SNOW; i++) { snowPos[i * 3] = R(1.4, 7); snowPos[i * 3 + 1] = R(0, 5); snowPos[i * 3 + 2] = R(-3.3, -8); snowV[i] = R(.35, .8); }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: .05, map: dotTex, color: 0xdfe8ff, transparent: true, opacity: .9, depthWrite: false }));
scene.add(snow);
let snowBoost = 0;

/* ---------- fireplace ---------- */
const marble = std(0xe6ddcb, .45), soot = std(0x15100d, 1);
add(rbox(.42, 1.2, .46, .02), marble, -.82, .6, D0 + .23);
add(rbox(.42, 1.2, .46, .02), marble, .82, .6, D0 + .23);
add(rbox(2.06, .36, .46, .02), marble, 0, 1.02, D0 + .23);
add(rbox(2.6, .1, .62, .03), std(0x3e2414, .5), 0, 1.25, D0 + .3);
add(rbox(2.5, .08, .74, .02), std(0x5b524d, .8), 0, .04, D0 + .37);
add(new THREE.PlaneGeometry(1.22, .84), std(0xffffff, .95, 0, { map: brickTex, color: 0x9a8a80 }), 0, .42, D0 + .02);
for (const s of [-1, 1]) { const p = add(new THREE.PlaneGeometry(.44, .84), std(0xffffff, .95, 0, { map: brickTex, color: 0x6a5a50 }), s * .61, .42, D0 + .22); p.rotation.y = -s * Math.PI / 2; }
add(new THREE.PlaneGeometry(1.22, .44), soot, 0, .84, D0 + .22).rotation.x = Math.PI / 2;
const logM = std(0x4a2c18, .95);
for (const [x, z, ry] of [[-.18, -.05, .35], [.18, -.02, -.35], [0, .06, 0]]) { const l = add(new THREE.CylinderGeometry(.065, .07, .72, 12), logM, x, .16 + (z > 0 ? .08 : 0), D0 + .26 + z); l.rotation.z = Math.PI / 2; l.rotation.y = ry; }
const ember = add(new THREE.PlaneGeometry(.8, .3), new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(3, .9, .25), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, .12, D0 + .32);
ember.rotation.x = -Math.PI / 2.4;
const grateM = std(0x111111, .5, .8);
for (let i = -3; i <= 3; i++) add(box(.02, .14, .02), grateM, i * .1, .08, D0 + .42);
add(box(.72, .02, .02), grateM, 0, .15, D0 + .42);
const fireHit = add(box(1.1, .75, .1), new THREE.MeshBasicMaterial({ visible: false }), 0, .42, D0 + .4);
clickable(fireHit, "fire");
// flames
const FIRE = new THREE.Vector3(0, .17, D0 + .3), flames = [];
for (let i = 0; i < 46; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.userData = { age: R(0, 1), life: R(.5, 1.1), x: R(-.28, .28), sz: R(.14, .3), sp: R(.35, .65), ph: R(0, 6) };
  scene.add(sp); flames.push(sp);
}
const embers = [];
for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: new THREE.Color(4, 1.6, .4) })); sp.scale.setScalar(.018); sp.userData = { age: R(0, 3), life: R(1.5, 3), x: 0, z: 0 }; scene.add(sp); embers.push(sp); }
let fireBoost = 0;
// mantel: garland, candles, photos
{
  const pts = [], N = 9; for (let i = 0; i <= N; i++) { const t = i / N, x = -1.28 + t * 2.56; pts.push(new THREE.Vector3(x, 1.2 - .12 * Math.sin(t * Math.PI * 3) ** 2, D0 + .62)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  add(new THREE.TubeGeometry(curve, 80, .045, 8), std(0x1a4228, .9));
  const fluff = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035, 0), std(0x24553a, .9), 160), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 160; i++) { const p = curve.getPoint(i / 160).add(new THREE.Vector3(R(-.04, .04), R(-.04, .04), R(-.03, .05))); q.setFromEuler(e.set(R(0, 6), R(0, 6), R(0, 6))); m4.compose(p, q, new THREE.Vector3().setScalar(R(.8, 1.5))); fluff.setMatrixAt(i, m4); }
  scene.add(fluff);
  const gb = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 30);
  for (let i = 0; i < 30; i++) { const p = curve.getPoint((i + .5) / 30).add(new THREE.Vector3(0, -.02, .05)); m4.compose(p, q.identity(), new THREE.Vector3(1, 1, 1)); gb.setMatrixAt(i, m4); gb.setColorAt(i, new THREE.Color(3.2, 2.2, 1.1)); }
  scene.add(gb);
  for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(.022, 8, 6), std(0xb3121f, .35), -1.1 + i * .275, 1.15, D0 + .66);
}
const candles = [];
for (const [x, h] of [[-1.08, .28], [-.92, .2], [1.0, .24]]) {
  add(new THREE.CylinderGeometry(.04, .042, h, 16), std(0xf4ead8, .7), x, 1.3 + h / 2, D0 + .3);
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(4, 2.4, 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  f.position.set(x, 1.3 + h + .04, D0 + .3); f.scale.set(.05, .09, 1); scene.add(f); candles.push(f);
}
add(rbox(.2, .26, .08, .02), std(0x3e2414, .5), .55, 1.43, D0 + .25); // little clock
add(new THREE.CircleGeometry(.07, 24), std(0xf4ead8, .5), .55, 1.45, D0 + .295);

/* ---------- photo frames above the mantel ---------- */
const photoSlots = [
  { x: 0, y: 2.18, w: .62, h: .78, rz: 0 },
  { x: -.72, y: 2.02, w: .44, h: .54, rz: .05 },
  { x: .72, y: 2.02, w: .44, h: .54, rz: -.05 }
];
const photoMeshes = [];
photoSlots.forEach((s, i) => {
  const g = new THREE.Group(); g.position.set(s.x, s.y, D0 + .03); g.rotation.z = s.rz; scene.add(g);
  add(rbox(s.w + .1, s.h + .1, .05, .015), std(0xb8913f, .35, .7), 0, 0, 0, g);
  add(new THREE.PlaneGeometry(s.w + .02, s.h + .02), std(0xf6efe0, .8), 0, 0, .027, g);
  const pm = add(new THREE.PlaneGeometry(s.w - .04, s.h - .04), new THREE.MeshBasicMaterial({ color: 0x222222 }), 0, 0, .029, g);
  photoMeshes.push(pm); clickable(pm, "photo", i);
});

/* ---------- stockings ---------- */
function stockingGeo() {
  const s = new THREE.Shape();
  s.moveTo(-.11, 0); s.lineTo(-.11, -.36); s.quadraticCurveTo(-.11, -.47, 0, -.47); s.lineTo(.13, -.47);
  s.quadraticCurveTo(.22, -.47, .22, -.405); s.quadraticCurveTo(.22, -.34, .13, -.33); s.lineTo(.11, -.31); s.lineTo(.11, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 3, curveSegments: 16 });
  g.translate(0, 0, -.025); return g;
}
const sGeo = stockingGeo();
const cuffTex = (draw) => ctex(256, 96, (g, w, h) => { g.clearRect(0, 0, w, h); draw(g, w, h); });
const stockDefs = [
  { x: -.66, col: 0x1d5236, scale: .9, cuff: cuffTex((g, w, h) => { g.fillStyle = "#8a5a34"; g.beginPath(); g.arc(w / 2, h / 2 + 4, 26, 0, 7); g.arc(w / 2 - 22, h / 2 - 18, 11, 0, 7); g.arc(w / 2 + 22, h / 2 - 18, 11, 0, 7); g.fill(); g.fillStyle = "#e9cfa8"; g.beginPath(); g.ellipse(w / 2, h / 2 + 12, 12, 9, 0, 0, 7); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(w / 2 - 9, h / 2, 3, 0, 7); g.arc(w / 2 + 9, h / 2, 3, 0, 7); g.arc(w / 2, h / 2 + 8, 3.5, 0, 7); g.fill(); }) },
  { x: 0, col: 0xa3121e, scale: 1.12, cuff: cuffTex((g, w, h) => { g.fillStyle = "#a3121e"; g.font = '900 54px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(X.toName, w / 2, h / 2 + 3); }) },
  { x: .66, col: 0xd8c39a, scale: .9, cuff: cuffTex((g, w, h) => { g.fillStyle = "#e7b26a"; g.strokeStyle = "#a86a2c"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2 - 26, h / 2 + 28); g.lineTo(w / 2 + 26, h / 2 + 28); g.lineTo(w / 2 + 26, h / 2 - 6); g.quadraticCurveTo(w / 2 + 40, h / 2 - 8, w / 2 + 36, h / 2 - 22); g.quadraticCurveTo(w / 2 + 30, h / 2 - 38, w / 2, h / 2 - 36); g.quadraticCurveTo(w / 2 - 30, h / 2 - 38, w / 2 - 36, h / 2 - 22); g.quadraticCurveTo(w / 2 - 40, h / 2 - 8, w / 2 - 26, h / 2 - 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(w / 2 - 9, h / 2 + 4, 3.5, 0, 7); g.arc(w / 2 + 9, h / 2 + 4, 3.5, 0, 7); g.fill(); }) }
];
const stockings = [];
stockDefs.forEach((d, i) => {
  const g = new THREE.Group(); g.position.set(d.x, 1.2, D0 + .6); g.scale.setScalar(d.scale); scene.add(g);
  add(sGeo, std(d.col, 1), 0, 0, 0, g);
  add(rbox(.27, .1, .1, .03), std(0xf5f1e8, 1), 0, -.02, 0, g);
  add(new THREE.PlaneGeometry(.26, .1), new THREE.MeshBasicMaterial({ map: d.cuff, transparent: true, depthWrite: false, toneMapped: true }), 0, -.02, .052, g);
  add(new THREE.TorusGeometry(.02, .006, 6, 12), std(0xc9a24a, .3, .9), -.1, .03, 0, g);
  g.userData.ph = i * 1.3; stockings.push(g);
  clickable(g, "stocking", i);
});

/* ---------- Christmas tree ---------- */
const tree = new THREE.Group(); tree.position.set(-2.05, 0, -1.95); tree.scale.setScalar(.86); scene.add(tree);
add(new THREE.CylinderGeometry(.3, .24, .32, 24), std(0x7a1622, .6), 0, .16, 0, tree);
add(new THREE.TorusGeometry(.3, .02, 8, 32), std(0xc9a24a, .3, .9), 0, .32, 0, tree).rotation.x = Math.PI / 2;
add(new THREE.CylinderGeometry(.07, .09, .4, 10), std(0x4a2c18, .9), 0, .45, 0, tree);
const tiers = [], tierMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide });
for (let i = 0; i < 6; i++) {
  const t = i / 5, r = 1.04 * (1 - t * .8), h = .78, y = .5 + i * .37 + h / 2;
  const g = new THREE.ConeGeometry(r, h, 56, 6, true), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), a = Math.atan2(z, x), b = (h / 2 - yy) / h;
    const wav = Math.sin(a * 11 + i * 1.7), k1 = 1 + (.09 * wav + .05 * Math.sin(a * 29 + yy * 17)) * b;
    p.setXYZ(k, x * k1, yy - .08 * b * b * (.5 + .5 * wav), z * k1);
    c.setHSL(.38 + .02 * Math.sin(a * 7 + i), .52, .1 + .09 * b + .02 * Math.sin(a * 37 + yy * 23)); col.set([c.r, c.g, c.b], k * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = add(g, tierMat, 0, y, 0, tree); tiers.push(m); clickable(m, "tree");
}
const TOP_Y = .5 + 5 * .37 + .78;
tree.updateMatrixWorld(true);
const rc = new THREE.Raycaster();
function treeSurface(theta, y, out = .02) {
  const o = tree.localToWorld(new THREE.Vector3(Math.cos(theta) * 2.5, y, Math.sin(theta) * 2.5)), c = tree.localToWorld(new THREE.Vector3(0, y, 0));
  rc.set(o, c.sub(o).normalize());
  const h = rc.intersectObjects(tiers, false)[0]; if (!h) return null;
  const p = tree.worldToLocal(h.point.clone()), n = h.face.normal.clone();
  return { p: p.addScaledVector(n, out), n };
}
// needle tips for texture
{
  const N = 900, tips = new THREE.InstancedMesh(new THREE.ConeGeometry(.03, .17, 5), new THREE.MeshStandardMaterial({ roughness: .85 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  let n = 0;
  for (let i = 0; i < N * 2 && n < N; i++) {
    const s = treeSurface(R(0, 6.283), R(.6, TOP_Y - .15), -.02); if (!s) continue;
    const d = s.n.clone().add(new THREE.Vector3(0, -.55, 0)).normalize(); q.setFromUnitVectors(up, d);
    m4.compose(s.p.addScaledVector(d, .05), q, new THREE.Vector3().setScalar(R(.7, 1.3))); tips.setMatrixAt(n, m4);
    tips.setColorAt(n, c.setHSL(R(.34, .4), R(.45, .6), R(.12, .24))); n++;
  }
  tips.count = n; tree.add(tips);
}
// star topper
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .07 : .17; i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
const star = add(new THREE.ExtrudeGeometry(starShape, { depth: .04, bevelEnabled: true, bevelThickness: .015, bevelSize: .012, bevelSegments: 2 }), std(0xffd56a, .3, .6, { emissive: 0xffb83a, emissiveIntensity: 2.2 }), 0, TOP_Y + .12, 0, tree);
star.geometry.center();
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(2.2, 1.6, .7), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
halo.scale.setScalar(.7); halo.position.set(0, TOP_Y + .12, 0); tree.add(halo);
clickable(star, "star");
// tree lights
const BULBS = 170, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.024, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), BULBS);
{
  const m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < BULBS; i++) {
    const f = i / BULBS, s = treeSurface(f * Math.PI * 2 * 10.5, .62 + f * (TOP_Y - .75), .015);
    if (!s) continue; m4.makeTranslation(s.p.x, s.p.y, s.p.z); bulbs.setMatrixAt(n, m4); bulbs.setColorAt(n, new THREE.Color(1, 1, 1)); n++;
  }
  bulbs.count = n; tree.add(bulbs);
}
const PAL = [[3.4, .35, .45], [.4, 3, .7], [.5, 1.1, 3.6], [3.4, 2.4, .4], [3.2, .7, 2.4], [3, 3, 3]];
const LMODES = ["暖光", "彩色", "闪烁", "关灯"];
function paintBulbs(t = 0) {
  const c = new THREE.Color(), mode = S.lights;
  for (let i = 0; i < bulbs.count; i++) {
    if (mode === 0) c.setRGB(2.3, 1.5, .62);
    else if (mode === 3) c.setRGB(.06, .05, .04);
    else { const p = PAL[i % 6], k = (mode === 2 ? .25 + 1.2 * Math.max(0, Math.sin(t * 2.6 - i * .55)) : 1) * .72; c.setRGB(p[0] * k, p[1] * k, p[2] * k); }
    bulbs.setColorAt(i, c);
  }
  bulbs.instanceColor.needsUpdate = true;
}

/* ---------- ornaments ---------- */
const OT = [
  { id: "red", name: "红球", ic: "#c0162c" }, { id: "gold", name: "金球", ic: "#d9a640" }, { id: "silver", name: "银球", ic: "#d8dee8" }, { id: "blue", name: "蓝球", ic: "#2a4fa8" },
  { id: "bell", name: "铃铛", e: "🔔" }, { id: "cane", name: "拐杖糖", e: "🍬" }, { id: "toast", name: "小吐司", e: "🍞" }, { id: "bear", name: "小熊", e: "🧸" },
  { id: "flake", name: "雪花", e: "❄️" }, { id: "box", name: "小礼盒", e: "🎁" }
];
const OM = {
  red: std(0xb3122a, .22, .55), gold: std(0xd9a640, .22, .85), silver: std(0xd8dee8, .18, .9), blue: std(0x2a4fa8, .22, .6),
  cap: std(0xc9a24a, .3, .9), bear: std(0x8a5a34, 1), muzzle: std(0xe9cfa8, 1), dark: std(0x1a1210, .4),
  toastF: std(0xf2d39a, .9), toastC: std(0xb9773a, .9), cheek: std(0xf2908a, .9),
  flake: std(0xffffff, .4, 0, { emissive: 0xbfd8ff, emissiveIntensity: .6 }), cane: std(0xffffff, .35, 0, { map: stripeTex }), boxR: std(0xa3121e, .5), ribbon: std(0xe8c67a, .3, .8)
};
const OG = {
  ball: new THREE.SphereGeometry(.062, 20, 14), cap: new THREE.CylinderGeometry(.014, .014, .022, 10), loop: new THREE.TorusGeometry(.011, .003, 6, 12),
  bell: new THREE.LatheGeometry([[0, 0], [.058, 0], [.052, .014], [.042, .04], [.034, .07], [.026, .09], [.012, .1], [0, .102]].map(p => new THREE.Vector2(p[0], p[1])), 20),
  tiny: new THREE.SphereGeometry(.012, 8, 6), head: new THREE.SphereGeometry(.045, 16, 12), ear: new THREE.SphereGeometry(.017, 10, 8), muz: new THREE.SphereGeometry(.02, 10, 8),
  cane: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -.09, 0], [0, 0, 0], [0, .04, 0], [.01, .062, 0], [.035, .066, 0], [.05, .05, 0], [.05, .03, 0]].map(p => new THREE.Vector3(...p))), 40, .009, 8),
  gift: new RoundedBoxGeometry(.075, .075, .075, 2, .008), rib1: new THREE.BoxGeometry(.079, .079, .016), rib2: new THREE.BoxGeometry(.016, .079, .079),
  flakeArm: new THREE.BoxGeometry(.11, .012, .01), flakeTwig: new THREE.BoxGeometry(.03, .008, .008)
};
{
  const s = new THREE.Shape(); s.moveTo(-.04, -.045); s.lineTo(.04, -.045); s.lineTo(.04, .02); s.quadraticCurveTo(.06, .02, .06, .04); s.quadraticCurveTo(.06, .07, 0, .07); s.quadraticCurveTo(-.06, .07, -.06, .04); s.quadraticCurveTo(-.06, .02, -.04, .02); s.closePath();
  OG.toast = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 10 }); OG.toast.translate(0, 0, -.01);
}
function makeOrn(id) {
  const g = new THREE.Group();
  const hang = y => { add(OG.cap, OM.cap, 0, y, 0, g); add(OG.loop, OM.cap, 0, y + .018, 0, g); };
  if (OM[id] && ["red", "gold", "silver", "blue"].includes(id)) { add(OG.ball, OM[id], 0, 0, 0, g); hang(.064); }
  else if (id === "bell") { add(OG.bell, OM.gold, 0, -.05, 0, g); add(OG.tiny, OM.gold, 0, -.055, 0, g); hang(.055); }
  else if (id === "cane") { const c = add(OG.cane, OM.cane, -.025, 0, 0, g); c.rotation.y = R(0, 6); }
  else if (id === "toast") { const m = new THREE.Mesh(OG.toast, [OM.toastF, OM.toastC]); g.add(m); for (const s of [-1, 1]) { add(OG.tiny, OM.dark, s * .018, .012, .017, g).scale.setScalar(.45); add(OG.tiny, OM.cheek, s * .032, 0, .016, g).scale.set(.7, .45, .3); } add(OG.loop, OM.cap, 0, .078, 0, g); }
  else if (id === "bear") { add(OG.head, OM.bear, 0, 0, 0, g); for (const s of [-1, 1]) { add(OG.ear, OM.bear, s * .033, .034, 0, g); add(OG.tiny, OM.dark, s * .016, .01, .04, g).scale.setScalar(.4); } add(OG.muz, OM.muzzle, 0, -.01, .036, g); add(OG.tiny, OM.dark, 0, -.004, .054, g).scale.setScalar(.45); add(OG.loop, OM.cap, 0, .055, 0, g); }
  else if (id === "flake") { for (let k = 0; k < 3; k++) { const a = add(OG.flakeArm, OM.flake, 0, 0, 0, g); a.rotation.z = k * Math.PI / 3; for (const s of [-1, 1]) for (const t of [-1, 1]) { const tw = add(OG.flakeTwig, OM.flake, Math.cos(k * Math.PI / 3) * s * .035, Math.sin(k * Math.PI / 3) * s * .035, 0, g); tw.rotation.z = k * Math.PI / 3 + t * .8; } } add(OG.loop, OM.cap, 0, .062, 0, g); }
  else { add(OG.gift, OM.boxR, 0, 0, 0, g); add(OG.rib1, OM.ribbon, 0, 0, 0, g); add(OG.rib2, OM.ribbon, 0, 0, 0, g); add(OG.loop, OM.ribbon, 0, .045, 0, g).scale.setScalar(1.6); }
  g.userData.ph = R(0, 6);
  return g;
}
const ornGroup = new THREE.Group(); tree.add(ornGroup);
let ornHistory = [];
function placeOrn(o) { const g = makeOrn(o.t); g.position.set(...o.p); g.rotation.y = R(-.6, .6); ornGroup.add(g); clickable(g, "orn"); return g; }
function defaultOrnaments() {
  const ids = OT.map(o => o.id), out = [], camA = Math.atan2(camera.position.z - tree.position.z, camera.position.x - tree.position.x);
  for (let i = 0; i < 26; i++) {
    const f = (i + .5) / 26, y = .7 + f * (TOP_Y - 1.0), a = camA + R(-1.5, 1.5);
    const s = treeSurface(a, y, .045); if (!s) continue;
    s.p.y -= .02; out.push({ t: ids[i % ids.length], p: [s.p.x, s.p.y, s.p.z].map(v => +v.toFixed(3)) });
  }
  return out;
}
if (!Array.isArray(S.orn)) { S.orn = defaultOrnaments(); save(); }
S.orn.forEach(placeOrn);

/* ---------- gifts under the tree ---------- */
const giftDefs = [
  { x: -1.42, z: -1.28, w: .46, h: .32, d: .4, ry: .3, col: 0xa3121e, rib: 0xe8c67a },
  { x: -2.0, z: -1.05, w: .32, h: .42, d: .32, ry: -.2, col: 0x1d5236, rib: 0xb3121f },
  { x: -2.62, z: -1.32, w: .4, h: .26, d: .36, ry: .5, col: 0xf1e6cf, rib: 0x8a1d29 }
];
function makeGift(d) {
  const g = new THREE.Group(); g.position.set(d.x, 0, d.z); g.rotation.y = d.ry; scene.add(g);
  const bm = std(d.col, .6), rm = std(d.rib, .35, .5);
  add(rbox(d.w, d.h, d.d, .02), bm, 0, d.h / 2, 0, g);
  add(box(d.w + .006, d.h + .004, .05), rm, 0, d.h / 2, 0, g);
  add(box(.05, d.h + .004, d.d + .006), rm, 0, d.h / 2, 0, g);
  const lid = new THREE.Group(); lid.position.set(0, d.h, 0); g.add(lid);
  add(rbox(d.w + .03, .07, d.d + .03, .02), bm, 0, .02, 0, lid);
  add(box(d.w + .036, .074, .052), rm, 0, .02, 0, lid);
  add(box(.052, .074, d.d + .036), rm, 0, .02, 0, lid);
  for (const s of [-1, 1]) { const b = add(new THREE.TorusGeometry(.055, .018, 8, 20), rm, s * .05, .085, 0, lid); b.rotation.y = Math.PI / 2; b.scale.set(1, 1, .6); b.rotation.z = s * .5; }
  add(new THREE.SphereGeometry(.025, 10, 8), rm, 0, .07, 0, lid);
  g.userData.lid = lid; shadow(d.x, d.z, d.w * 1.9, d.d * 1.9, .6);
  return g;
}
const gifts = giftDefs.map((d, i) => { const g = makeGift(d); clickable(g, "gift", i); if (S.gifts[i]) openLid(g, true); return g; });
function openLid(g, instant) {
  const lid = g.userData.lid; g.userData.open = true;
  const end = { x: -.38, y: .02, rz: .5, rx: .2 };
  if (instant) { lid.position.set(end.x, end.y, .05); lid.rotation.set(end.rx, 0, end.rz); return; }
  tween(1.1, k => { const e = 1 - (1 - k) ** 3, up = Math.sin(k * Math.PI) * .45; lid.position.set(end.x * e, lid.parent.children[0].geometry.parameters ? 0 : 0, .05 * e); lid.position.y = (g.userData.h0 ?? (g.userData.h0 = lid.position.y)) * (1 - e) + end.y * e + up; lid.rotation.set(end.rx * e, k * 2, end.rz * e); });
}
shadow(-2.05, -1.95, 2.4, 2.4, .7);

/* ---------- armchair, bear, her ---------- */
const chair = new THREE.Group(); chair.position.set(3.05, 0, -.4); chair.rotation.y = -1.0; scene.add(chair);
{
  const fab = std(0xd6c4a2, .95), wood = std(0x3e2414, .5);
  add(rbox(.9, .3, .78, .06), fab, 0, .27, 0, chair);
  add(rbox(.76, .14, .66, .06), fab, 0, .48, .04, chair);
  add(rbox(.9, .78, .2, .08), fab, 0, .78, -.31, chair);
  for (const s of [-1, 1]) add(rbox(.16, .26, .76, .07), fab, s * .42, .55, 0, chair);
  for (const [x, z] of [[-.38, .32], [.38, .32], [-.38, -.32], [.38, -.32]]) add(new THREE.CylinderGeometry(.025, .02, .12, 8), wood, x, .06, z, chair);
  // plaid blanket over the arm
  const bl = add(rbox(.5, .07, .4, .03), std(0xffffff, 1, 0, { map: tartan }), .05, .58, .08, chair); bl.rotation.y = .25;
  add(rbox(.34, .3, .12, .06), std(0xf1e6cf, 1), -.12, .72, -.16, chair).rotation.set(-.25, .2, 0);
}
shadow(3.05, -.4, 1.5, 1.3, .65);
const bear = new THREE.Group(); bear.position.set(WX + .4, .53, -2.36); bear.rotation.y = -.35; bear.scale.setScalar(.85); scene.add(bear);
{
  const fur = std(0x8a5a34, 1), lt = std(0xe0c39a, 1), dk = std(0x1a1210, .4);
  add(new THREE.SphereGeometry(.14, 20, 16), fur, 0, .14, 0, bear).scale.set(1, 1.1, .9);
  add(new THREE.SphereGeometry(.09, 16, 12), lt, 0, .12, .07, bear).scale.set(1, 1.1, .5);
  add(new THREE.SphereGeometry(.11, 20, 16), fur, 0, .37, 0, bear);
  for (const s of [-1, 1]) {
    add(new THREE.SphereGeometry(.045, 12, 10), fur, s * .08, .46, 0, bear); add(new THREE.SphereGeometry(.025, 10, 8), lt, s * .08, .46, .02, bear);
    add(new THREE.SphereGeometry(.05, 12, 10), fur, s * .14, .17, .06, bear).scale.set(1, 1.4, 1);
    add(new THREE.SphereGeometry(.06, 12, 10), fur, s * .08, .03, .12, bear).scale.set(1, .8, 1.2);
    add(new THREE.SphereGeometry(.012, 8, 6), dk, s * .04, .4, .1, bear);
  }
  add(new THREE.SphereGeometry(.045, 12, 10), lt, 0, .34, .09, bear).scale.set(1, .8, .8);
  add(new THREE.SphereGeometry(.014, 8, 6), dk, 0, .355, .13, bear);
  add(new THREE.TorusGeometry(.09, .018, 8, 24), std(0xb3121f, .5), 0, .27, 0, bear).rotation.x = Math.PI / 2;
}
clickable(bear, "bear");
let her = null;

/* ---------- side table + music box ---------- */
const table = new THREE.Group(); table.position.set(1.5, 0, -1.85); scene.add(table);
{
  const wood = std(0x4a2a18, .5);
  add(new THREE.CylinderGeometry(.27, .27, .04, 32), wood, 0, .56, 0, table);
  add(new THREE.CylinderGeometry(.03, .04, .54, 12), wood, 0, .28, 0, table);
  add(new THREE.CylinderGeometry(.16, .18, .03, 24), wood, 0, .015, 0, table);
}
shadow(1.5, -1.85, .7, .7, .55);
// floor cushion with a mug of cocoa
const cocoa = new THREE.Group(); cocoa.position.set(.62, 0, .3); scene.add(cocoa);
{
  const cg = new THREE.CylinderGeometry(.42, .44, .16, 40, 2), cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), r = Math.hypot(x, z); if (cp.getY(i) > 0 && r < .3) cp.setY(i, .08 + .04 * (1 - r / .3)); }
  cg.computeVertexNormals();
  add(cg, std(0xd6c4a2, 1), 0, .08, 0, cocoa);
  add(new THREE.SphereGeometry(.025, 10, 8), std(0xb8a07a, 1), 0, .2, 0, cocoa);
  const tray = add(rbox(.34, .03, .24, .01), std(0x6a3a20, .5), -.08, .2, .1, cocoa); tray.rotation.y = .4;
  add(new THREE.CylinderGeometry(.05, .045, .1, 24), std(0xa3121e, .45), -.14, .265, .08, cocoa);
  add(new THREE.CircleGeometry(.046, 24), std(0x4a2a18, .4), -.14, .316, .08, cocoa).rotation.x = -Math.PI / 2;
  add(new THREE.TorusGeometry(.03, .009, 8, 16), std(0xa3121e, .45), -.19, .27, .08, cocoa);
  for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(.022, .022, .022), std(0xfff8f0, .9), -.14 + R(-.025, .025), .325, .08 + R(-.025, .025), cocoa);
  add(new THREE.CylinderGeometry(.04, .04, .012, 18), cookieM0(), .0, .225, .14, cocoa);
  cocoa.userData.steam = [];
  for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.userData.ph = i / 6; cocoa.add(s); cocoa.userData.steam.push(s); }
}
function cookieM0() { return std(0xc88a4a, .9); }
shadow(.62, .3, 1.2, 1.2, .5);
clickable(cocoa, "cocoa");
const mbox = new THREE.Group(); mbox.position.set(-.02, .58, .02); mbox.rotation.y = .5; table.add(mbox);
{
  const wd = std(0x7a4426, .45), gold = std(0xd9a640, .25, .9);
  add(rbox(.22, .1, .15, .012), wd, 0, .05, 0, mbox);
  const lid = add(rbox(.22, .02, .15, .008), wd, 0, .1, -.075, mbox); lid.geometry.translate(0, 0, .075); lid.rotation.x = -1.9;
  add(box(.18, .01, .11), std(0x8a1d29, 1), 0, .101, 0, mbox);
  add(new THREE.CylinderGeometry(.02, .02, .12, 12), gold, 0, .085, .03, mbox).rotation.z = Math.PI / 2;
  const spin = new THREE.Group(); spin.position.set(0, .11, -.01); mbox.add(spin);
  add(new THREE.ConeGeometry(.035, .09, 10), std(0x1d5236, .8), 0, .05, 0, spin);
  add(new THREE.SphereGeometry(.009, 8, 6), std(0xffd56a, .3, .5, { emissive: 0xffb83a, emissiveIntensity: 2 }), 0, .1, 0, spin);
  mbox.userData.spin = spin;
}
clickable(mbox, "music");

/* ---------- milk & cookies, Santa's visit ---------- */
const plate = new THREE.Group(); plate.position.set(.78, .08, D0 + .5); scene.add(plate);
const cookieM = std(0xc88a4a, .9), chipM = std(0x3a2214, .9);
function buildPlate() {
  plate.clear();
  add(new THREE.CylinderGeometry(.13, .1, .015, 28), std(0xf6f1e6, .35), 0, .008, 0, plate);
  const cookies = PH.visited ? [[.02, .01, .5]] : [[-.04, -.02, 1], [.05, -.03, 1], [.0, .05, 1]];
  for (const [x, z, s] of cookies) {
    const c = add(new THREE.CylinderGeometry(.045, .045, .014, 20, 1, false, 0, Math.PI * 2 * s), cookieM, x, .024 + (z > .03 ? .012 : 0), z, plate);
    for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(.006, 6, 4), chipM, x + R(-.025, .025), .033, z + R(-.025, .025), plate);
    c.rotation.y = R(0, 6);
  }
  const glass = add(new THREE.CylinderGeometry(.035, .03, .12, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .05, transparent: true, opacity: .35, side: THREE.DoubleSide }), .16, .06, .02, plate);
  if (!PH.visited) add(new THREE.CylinderGeometry(.032, .028, .095, 20), std(0xfbfaf6, .6), .16, .05, .02, plate);
}
buildPlate(); clickable(plate, "plate");
const santaGroup = new THREE.Group(); scene.add(santaGroup);
function buildSanta() {
  santaGroup.clear();
  if (!PH.visited) return;
  const g = makeGift({ x: -.86, z: D0 + .46, w: .44, h: .36, d: .36, ry: -.25, col: 0xb3121f, rib: 0xffd56a });
  g.position.y = .08; santaGroup.add(g); clickable(g, "santa");
  if (S.santa) openLid(g, true);
  const tag = add(new THREE.PlaneGeometry(.16, .1), new THREE.MeshBasicMaterial({ map: ctex(160, 100, (c, w, h) => { c.fillStyle = "#fbf4e6"; c.fillRect(0, 0, w, h); c.fillStyle = "#7a1c25"; c.font = '700 30px "Noto Sans SC","PingFang SC",sans-serif'; c.textAlign = "center"; c.fillText("给" + X.toName, w / 2, 62); }) }), .12, .2, .19, g);
  tag.rotation.z = -.2;
  // snowy boot prints from the fireplace to the tree
  const pm = new THREE.MeshBasicMaterial({ map: dotTex, color: new THREE.Color(.95, .97, 1.1), transparent: true, opacity: .85, depthWrite: false });
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = .1 - 1.5 * t, z = D0 + .95 + .75 * Math.sin(t * 1.6), s = i % 2 ? 1 : -1, a = Math.atan2(-.75, -1.5);
    const f = add(new THREE.PlaneGeometry(.09, .2), pm, x + Math.cos(a + Math.PI / 2) * .07 * s, .014, z + Math.sin(a + Math.PI / 2) * .07 * s, santaGroup);
    f.rotation.x = -Math.PI / 2; f.rotation.z = -a + Math.PI / 2;
  }
}
buildSanta();

/* ---------- snowman + bookshelf + lamp ---------- */
const snowman = new THREE.Group(); snowman.position.set(-1.0, 0, -1.42); scene.add(snowman);
{
  const wh = std(0xf4f4f4, .9), dk = std(0x1a1210, .5);
  add(new THREE.SphereGeometry(.15, 20, 16), wh, 0, .14, 0, snowman); add(new THREE.SphereGeometry(.1, 20, 16), wh, 0, .33, 0, snowman);
  add(new THREE.CylinderGeometry(.06, .06, .08, 16), dk, 0, .46, 0, snowman); add(new THREE.CylinderGeometry(.09, .09, .01, 20), dk, 0, .42, 0, snowman);
  add(new THREE.TorusGeometry(.085, .022, 8, 20), std(0xb3121f, .9), 0, .25, 0, snowman).rotation.x = Math.PI / 2;
  add(new THREE.ConeGeometry(.013, .07, 8), std(0xe0782a, .7), 0, .33, .12, snowman).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(.011, 8, 6), dk, s * .035, .36, .09, snowman);
}
shadow(-1.0, -1.42, .45, .45, .6);
clickable(snowman, "snowman");
{
  const sh = new THREE.Group(); sh.position.set(-W / 2 + .2, 0, .95); sh.rotation.y = Math.PI / 2; scene.add(sh);
  const wd = std(0x3a2214, .6);
  add(box(1.7, 2.3, .04), wd, 0, 1.15, -.17, sh); for (const s of [-1, 1]) add(box(.05, 2.3, .38), wd, s * .83, 1.15, 0, sh);
  const books = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std(0xffffff, .8), 80), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const cols = ["#7a1c25", "#22384d", "#2c4a34", "#b0853a", "#e6dcc4", "#5a2a3a", "#3a3a3a"]; let n = 0;
  for (let r = 0; r < 4; r++) {
    const y = .1 + r * .55; add(box(1.62, .035, .36), wd, 0, y, 0, sh);
    let x = -.78; while (x < .7 && n < 80) { const w = R(.03, .06), h = R(.2, .34); m4.compose(new THREE.Vector3(x + w / 2, y + .02 + h / 2, R(-.02, .03)), q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rnd() < .08 ? .2 : 0), new THREE.Vector3(w, h, R(.2, .26))); books.setMatrixAt(n, m4); books.setColorAt(n, c.set(cols[Math.floor(R(0, cols.length))])); x += w + .004; n++; if (rnd() < .07) x += .12; }
  }
  books.count = n; sh.add(books);
  add(box(1.62, .035, .36), wd, 0, 2.3, 0, sh);
  const lamp = new THREE.Group(); lamp.position.set(-3.45, 0, -.35); scene.add(lamp);
  add(new THREE.CylinderGeometry(.14, .16, .03, 24), std(0x2a2a2a, .4, .7), 0, .015, 0, lamp);
  add(new THREE.CylinderGeometry(.012, .012, 1.55, 8), std(0xc9a24a, .3, .9), 0, .79, 0, lamp);
  const shade = add(new THREE.CylinderGeometry(.14, .25, .28, 24, 1, true), std(0xf3e2c0, .9, 0, { side: THREE.DoubleSide, emissive: 0xffc070, emissiveIntensity: .8 }), 0, 1.62, 0, lamp);
  clickable(shade, "lamp"); lamp.userData.shade = shade; scene.userData.lamp = lamp;
}

/* ---------- string lights along the ceiling ---------- */
{
  const pts = []; const hooks = [-4.1, -2.7, -1.3, 0, 1.3, 2.7, 4.1];
  for (let i = 0; i < hooks.length - 1; i++) for (let k = 0; k < 12; k++) { const t = k / 12, x = hooks[i] + (hooks[i + 1] - hooks[i]) * t; pts.push(new THREE.Vector3(x, 2.86 - .15 * Math.sin(t * Math.PI), D0 + .1)); }
  const sb = new THREE.InstancedMesh(new THREE.SphereGeometry(.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length), m4 = new THREE.Matrix4();
  pts.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); sb.setMatrixAt(i, m4); sb.setColorAt(i, new THREE.Color(2.2, 1.5, .7)); });
  scene.add(sb);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .004, 4), std(0x1a1a1a, .6));
}
// paper stars hanging from the beams
const hangStars = [];
{
  const ps = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .055 : .13; i ? ps.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ps.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(ps, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .01, bevelSegments: 1 }); sg.center();
  const sm = new THREE.MeshStandardMaterial({ color: 0xffe2a8, roughness: .7, emissive: 0xffa040, emissiveIntensity: 1.1 });
  const cordM = new THREE.MeshBasicMaterial({ color: 0x2a2018 });
  for (const [x, z, drop, s] of [[-2.35, 1.2, .35, 1], [-.45, 2.1, .22, .8], [.55, .9, .45, .9], [1.35, 1.9, .28, 1], [2.25, 1.0, .4, .85], [-2.2, 2.0, .3, .9]]) {
    const g = new THREE.Group(); g.position.set(x, H - .16, z); scene.add(g);
    add(new THREE.CylinderGeometry(.003, .003, drop, 4), cordM, 0, -drop / 2, 0, g);
    const st = add(sg, sm, 0, -drop - .1 * s, 0, g); st.scale.setScalar(s);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.9, .55, .2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    gl.scale.setScalar(.38 * s); gl.position.copy(st.position); g.add(gl);
    g.userData.ph = x * 2.3 + z; hangStars.push(g); clickable(g, "hstar");
  }
}

/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight(0x5a6890, 0x2a160c, .75));
const fill = new THREE.PointLight(0xffc58a, 5, 0, 2); fill.position.set(.4, 2.2, 2.4); scene.add(fill);
const fireLight = new THREE.PointLight(0xff8040, 9, 0, 2); fireLight.position.set(0, .55, D0 + .65); scene.add(fireLight);
const treeLight = new THREE.PointLight(0xffc070, 3, 0, 2); treeLight.position.set(tree.position.x + .3, 1.3, tree.position.z + 1.1); scene.add(treeLight);
const herLight = new THREE.PointLight(0xffd0a0, 2.2, 0, 2); herLight.position.set(WX - .3, 1.6, -1.6); scene.add(herLight);
const lampLight = new THREE.PointLight(0xffd59a, 6, 0, 2); lampLight.position.set(-3.45, 1.55, -.35); scene.add(lampLight);
const moon = new THREE.PointLight(0x8aa6ff, 2.5, 0, 2); moon.position.set(WX, 1.9, D0 + .6); scene.add(moon);

/* ---------- loading: her + photos ---------- */
const loads = [];
function loadImg(src) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
const texFromImg = (im) => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI; t.needsUpdate = true; return t; };
let done = 0; const total = 1 + photoSlots.length;
const tick = () => { done++; $("#doorFill").style.width = (done / total * 100) + "%"; };
loads.push(loadImg("../assets/img/xiaomianbao.webp").then(im => {
  tick(); if (!im) return;
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = "destination-out"; const gr = g.createLinearGradient(0, c.height * .9, 0, c.height); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = gr; g.fillRect(0, c.height * .9, c.width, c.height * .1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI;
  const h = 1.36, w = h * im.width / im.height;
  her = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .05, color: 0xfff0e2 }), WX - .05, .4 + h / 2, -2.7);
  her.rotation.y = Math.atan2(camera.position.x - her.position.x, camera.position.z - her.position.z);
  her.userData.y0 = her.position.y; her.userData.h = h; clickable(her, "her");
}));
photoSlots.forEach((s, i) => {
  const p = (G.photos || [])[i];
  loads.push((p ? loadImg("../2026/" + p.src) : Promise.resolve(null)).then(im => {
    tick(); if (!im) return;
    const t = texFromImg(im), a = (s.w - .04) / (s.h - .04), ia = im.width / im.height;
    if (ia > a) { t.repeat.set(a / ia, 1); t.offset.set((1 - a / ia) / 2, 0); } else { t.repeat.set(1, ia / a); t.offset.set(0, (1 - ia / a) / 2); }
    photoMeshes[i].material = new THREE.MeshBasicMaterial({ map: t, color: 0xe8ddd0 });
  }));
});

/* ---------- audio: music box, fire crackle, chimes ---------- */
let AC = null, master, musicGain, fxGain, noiseBuf;
function audio() {
  if (AC) { if (AC.state === "suspended") AC.resume(); return AC; }
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  AC = new C(); master = AC.createGain(); master.gain.value = .9; master.connect(AC.destination);
  const conv = AC.createConvolver(), len = AC.sampleRate * 2.4, ir = AC.createBuffer(2, len, AC.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  conv.buffer = ir; const wet = AC.createGain(); wet.gain.value = .32; conv.connect(wet); wet.connect(master);
  musicGain = AC.createGain(); musicGain.gain.value = S.vol; musicGain.connect(master); musicGain.connect(conv);
  fxGain = AC.createGain(); fxGain.gain.value = .5; fxGain.connect(master); fxGain.connect(conv);
  noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  startRumble(); return AC;
}
function pluck(freq, t, vel = .5, dur = 1.8, dest = musicGain) {
  if (!AC) return;
  [[1, .55, dur], [2, .16, dur * .6], [4.1, .05, .25], [6.2, .025, .12]].forEach(([mul, amp, d]) => {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = freq * mul;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp * vel, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .05);
  });
}
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = /([A-G])(#?)(\d)/.exec(n); return 440 * Math.pow(2, ((+m[3] + 1) * 12 + NOTE[m[1]] + (m[2] ? 1 : 0) - 69) / 12); };
const song = (name, bpb, beat, s) => ({ name, bpb, beat, notes: s.trim().split(/\s+/).map(x => { const [n, d] = x.split(":"); return [n, +(d || 1)]; }) });
const SONGS = [
  song("Jingle Bells", 4, .3, "E6 E6 E6:2 E6 E6 E6:2 E6 G6 C6:1.5 D6:.5 E6:4 F6 F6 F6:1.5 F6:.5 F6 E6 E6 E6:.5 E6:.5 E6 D6 D6 E6 D6:2 G6:2 E6 E6 E6:2 E6 E6 E6:2 E6 G6 C6:1.5 D6:.5 E6:4 F6 F6 F6:1.5 F6:.5 F6 E6 E6 E6:.5 E6:.5 G6 G6 F6 D6 C6:4"),
  song("Silent Night", 3, .5, "G5:1.5 A5:.5 G5 E5:3 G5:1.5 A5:.5 G5 E5:3 D6:2 D6 B5:3 C6:2 C6 G5:3 A5:2 A5 C6:1.5 B5:.5 A5 G5:1.5 A5:.5 G5 E5:3 A5:2 A5 C6:1.5 B5:.5 A5 G5:1.5 A5:.5 G5 E5:3 D6:2 D6 F6:1.5 D6:.5 B5 C6:3 E6:3 C6 G5 E5 G5:1.5 F5:.5 D5 C5:6"),
  song("We Wish You a Merry Christmas", 3, .36, "G5 C6 C6:.5 D6:.5 C6:.5 B5:.5 A5 A5 A5 D6 D6:.5 E6:.5 D6:.5 C6:.5 B5 G5 G5 E6 E6:.5 F6:.5 E6:.5 D6:.5 C6 A5 G5:.5 G5:.5 A5 D6 B5 C6:3")
];
let playing = false, songI = 0, noteI = 0, nextT = 0, beatPos = 0, schedTimer = null;
function schedule() {
  if (!playing || !AC) return;
  const sg = SONGS[songI];
  while (nextT < AC.currentTime + .25) {
    if (noteI >= sg.notes.length) { songI = (songI + 1) % SONGS.length; noteI = 0; beatPos = 0; nextT += 1.6; $("#song").textContent = SONGS[songI].name; return; }
    const [n, d] = sg.notes[noteI++], f = hz(n);
    pluck(f, nextT, .5);
    if (beatPos % sg.bpb === 0) pluck(f / 4, nextT, .28, 2.2);
    nextT += d * sg.beat; beatPos += d;
  }
}
function setMusic(on) {
  if (on && !audio()) return;
  playing = on; $("#mpanel").hidden = !on; $("#sMusic").textContent = on ? "播放中" : "已暂停";
  document.querySelector('[data-k="music"]').classList.toggle("on", on);
  clearInterval(schedTimer);
  if (on) { nextT = AC.currentTime + .1; $("#song").textContent = SONGS[songI].name; schedTimer = setInterval(schedule, 60); }
}
$("#next").onclick = () => { songI = (songI + 1) % SONGS.length; noteI = 0; beatPos = 0; if (AC) nextT = AC.currentTime + .15; $("#song").textContent = SONGS[songI].name; };
$("#vol").value = S.vol; $("#vol").oninput = e => { S.vol = +e.target.value; if (musicGain) musicGain.gain.value = S.vol; save(); };
function chime(notes = ["C6", "E6", "G6", "C7"], gap = .09) { if (!audio()) return; const t = AC.currentTime + .02; notes.forEach((n, i) => pluck(hz(n), t + i * gap, .45, 1.6, fxGain)); }
let rumble = null;
function startRumble() {
  const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380;
  rumble = AC.createGain(); rumble.gain.value = 0; src.connect(lp); lp.connect(rumble); rumble.connect(master); src.start();
}
function crackle(strength = 1) {
  if (!AC || AC.state !== "running") return;
  const t = AC.currentTime, src = AC.createBufferSource(); src.buffer = noiseBuf;
  const bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = R(1200, 4200); bp.Q.value = 1.2;
  const g = AC.createGain(), d = R(.008, .035); g.gain.setValueAtTime(R(.04, .14) * strength, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  src.connect(bp); bp.connect(g); g.connect(master); src.start(t, R(0, .9), d + .02);
}
let crackleT = 0;

/* ---------- tweens ---------- */
const tweens = [];
function tween(dur, fn, then) { tweens.push({ t: 0, dur, fn, then }); }
function sparkle(pos, color = new THREE.Color(3, 2.4, 1), n = 26) {
  for (let i = 0; i < n; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sp.position.copy(pos); sp.scale.setScalar(.03); scene.add(sp);
    const v = new THREE.Vector3(R(-1, 1), R(.3, 1.6), R(-1, 1)).multiplyScalar(.9);
    tween(R(.9, 1.5), k => { sp.position.addScaledVector(v, .016); v.y -= .02; sp.material.opacity = 1 - k; }, () => { scene.remove(sp); sp.material.dispose(); });
  }
}

/* ---------- UI ---------- */
const toastEl = $("#toast");
function toast(t, ms = 2400) { toastEl.textContent = t; toastEl.hidden = false; toastEl.style.animation = "none"; void toastEl.offsetWidth; toastEl.style.animation = ""; clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.hidden = true, ms); }
function card(title, body) { $("#cardT").textContent = title; $("#cardB").textContent = body; $("#card").hidden = false; }
document.querySelectorAll(".sheet").forEach(s => s.addEventListener("click", e => { if (e.target === s || e.target.closest("[data-close]")) s.hidden = true; }));
const WMODES = ["下雪", "极光", "星空"];
function refreshBar() {
  $("#sLights").textContent = LMODES[S.lights];
  $("#sFire").textContent = S.fire ? "燃烧中" : "已熄灭";
  $("#sWeather").textContent = WMODES[S.weather];
  if (!playing) $("#sMusic").textContent = "点我播放";
}
refreshBar(); paintBulbs();
let decorSel = "red", decor = false;
$("#trayRow").innerHTML = OT.map(o => `<button data-o="${o.id}"><span class="ic" style="${o.ic ? `background:radial-gradient(circle at 35% 30%,#fff8,${o.ic} 45%)` : ""}">${o.e || ""}</span>${o.name}</button>`).join("");
const markSel = () => document.querySelectorAll("#trayRow button").forEach(b => b.classList.toggle("sel", b.dataset.o === decorSel));
markSel();
$("#trayRow").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { decorSel = b.dataset.o; markSel(); } });
function setDecor(on) { decor = on; $("#tray").hidden = !on; $("#bar").style.visibility = on ? "hidden" : ""; if (on) { $("#mpanel").hidden = true; lookAt(.3, -.01); zoomT = innerWidth < innerHeight ? 2.0 : 1.6; } else { $("#mpanel").hidden = !playing; zoomT = 1; } }
$("#done").onclick = () => setDecor(false);
$("#undo").onclick = () => { const g = ornHistory.pop(); if (!g) return toast("没有可以撤回的了"); ornGroup.remove(g); const i = clickables.indexOf(g); if (i >= 0) clickables.splice(i, 1); S.orn.pop(); save(); };
$("#clear").onclick = () => { if (!confirm("把树上的饰品全部取下来吗？")) return; [...ornGroup.children].forEach(g => { ornGroup.remove(g); const i = clickables.indexOf(g); if (i >= 0) clickables.splice(i, 1); }); S.orn = []; ornHistory = []; save(); };

const ACT = {
  lights() { S.lights = (S.lights + 1) % 4; paintBulbs(clock.elapsedTime); refreshBar(); save(); chime(["E6", "G6"], .07); },
  decor() { setDecor(true); },
  fire() { S.fire = !S.fire; refreshBar(); save(); if (S.fire) { fireBoost = 1; chime(["G5", "C6"], .08); } },
  weather() { S.weather = (S.weather + 1) % 3; refreshBar(); save(); toast("窗外：" + WMODES[S.weather]); },
  music() { setMusic(!playing); },
  view() { viewI = (viewI + 1) % VIEWS.length; const v = VIEWS[viewI]; lookAt(v[0], v[1]); $("#sView").textContent = X.views[viewI]; }
};
document.querySelectorAll(".bar button").forEach(b => b.addEventListener("click", () => ACT[b.dataset.k]()));

let herLine = 0;
const bubble = $("#bubble");
function say(t, ms = 3600) { bubble.textContent = t; bubble.hidden = false; bubble.style.animation = "none"; void bubble.offsetWidth; bubble.style.animation = ""; clearTimeout(bubble._t); bubble._t = setTimeout(() => bubble.hidden = true, ms); }
function onAct(act, data, obj, hit) {
  switch (act) {
    case "her": {
      say(X.her[herLine++ % X.her.length]);
      const y0 = her.userData.y0; tween(.45, k => her.position.y = y0 + Math.sin(k * Math.PI) * .06);
      break;
    }
    case "tree": if (decor) break; toast("点下面的「装饰」，就能往树上挂饰品"); break;
    case "orn": { const g = obj; tween(.8, k => g.rotation.z = Math.sin(k * Math.PI * 4) * .35 * (1 - k)); chime([["E7", "G7", "C7", "A6"][Math.floor(R(0, 4))]]); break; }
    case "star": sparkle(tree.localToWorld(star.position.clone()), new THREE.Color(3.2, 2.5, 1), 34); chime(["G6", "C7", "E7", "G7"], .08); toast(X.bits.star); break;
    case "fire": if (!S.fire) { ACT.fire(); break; } fireBoost = 1; for (let i = 0; i < 8; i++) setTimeout(() => crackle(1.6), i * 60); break;
    case "window": ACT.weather(); break;
    case "stocking": {
      const g = stockings[data]; tween(.7, k => g.rotation.z = Math.sin(k * Math.PI * 3) * .18 * (1 - k));
      if (data === 1) { chime(["C6", "E6", "G6", "C7"]); setTimeout(() => card(X.stocking.title, X.stocking.body), 450); S.stock = true; save(); }
      else toast(X.stockingsSmall[data === 0 ? 0 : 1]);
      break;
    }
    case "gift": {
      const g = gifts[data], d = X.gifts[data];
      if (g.userData.open) { card(d.title, d.body); break; }
      openLid(g); chime(); sparkle(g.localToWorld(new THREE.Vector3(0, giftDefs[data].h + .1, 0)));
      S.gifts[data] = true; save();
      setTimeout(() => { card(d.title, d.body); if (d.act === "snow") { S.weather = 0; refreshBar(); save(); snowBoost = 14; } if (d.act === "music") setMusic(true); }, 900);
      break;
    }
    case "santa": {
      const g = santaGroup.children[0];
      if (!g.userData.open) { openLid(g); chime(["G5", "C6", "E6", "G6", "C7"], .1); sparkle(g.localToWorld(new THREE.Vector3(0, .5, 0)), new THREE.Color(3.4, 1, .8), 40); S.santa = true; save(); }
      setTimeout(() => card(X.santa.title, X.santa.body), g.userData.open && S.santa ? 0 : 900);
      break;
    }
    case "plate": toast(PH.visited ? X.plateAfter : X.plateBefore, 3400); break;
    case "music": setMusic(!playing); break;
    case "cocoa": { tween(.6, k => cocoa.position.y = Math.sin(k * Math.PI) * .03); toast(X.bits.cocoa); chime(["G6", "B6"], .08); break; }
    case "hstar": { const g = obj; tween(1.2, k => g.rotation.z = Math.sin(k * Math.PI * 5) * .3 * (1 - k)); toast(X.bits.hstar); chime(["E7"]); break; }
    case "bear": { tween(.5, k => bear.rotation.z = Math.sin(k * Math.PI * 2) * .12); toast(X.bits.bear); break; }
    case "snowman": { tween(.5, k => snowman.rotation.y = Math.sin(k * Math.PI * 2) * .25); toast(X.bits.snowman); break; }
    case "lamp": S.lamp = !S.lamp; save(); toast(S.lamp ? "开灯啦" : "关灯啦"); break;
    case "photo": { const p = (G.photos || [])[data]; if (!p) break; $("#lbImg").src = "../2026/" + p.src; $("#lbCap").textContent = p.caption; $("#lb").hidden = false; break; }
  }
}

/* ---------- look around + tap ---------- */
const VIEWS = [[0, -.06], [.3, -.08], [0, -.15], [-.33, -.05]];
let viewI = 0;
let yaw = 0, pitch = -.06, tYaw = yaw, tPitch = pitch, zoomT = 1;
function lookAt(y, p) { tYaw = y; tPitch = p; }
const cv = $("#cv"); let down = null;
cv.addEventListener("pointerdown", e => { down = { x: e.clientX, y: e.clientY, yaw: tYaw, pitch: tPitch, moved: false, id: e.pointerId }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => {
  if (!down || e.pointerId !== down.id) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y;
  if (Math.abs(dx) + Math.abs(dy) > 8) down.moved = true;
  if (down.moved) { const k = 1.6 / innerWidth; tYaw = THREE.MathUtils.clamp(down.yaw + dx * k, -.75, .75); tPitch = THREE.MathUtils.clamp(down.pitch + dy * k * .6, -.35, .14); }
});
cv.addEventListener("pointerup", e => {
  if (!down || e.pointerId !== down.id) return;
  const d = down; down = null; if (d.moved) return;
  audio();
  const ndc = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  rc.setFromCamera(ndc, camera);
  if (decor) {
    const h = rc.intersectObjects(tiers, false)[0];
    if (!h) return toast("点在圣诞树上才能挂哦");
    const p = tree.worldToLocal(h.point.clone()).addScaledVector(h.face.normal, .045); p.y -= .015;
    const o = { t: decorSel, p: [p.x, p.y, p.z].map(v => +v.toFixed(3)) };
    S.orn.push(o); save(); const g = placeOrn(o); ornHistory.push(g);
    g.scale.setScalar(.01); tween(.35, k => g.scale.setScalar(.01 + .99 * (1 - (1 - k) ** 3) * (1 + .25 * Math.sin(k * Math.PI))));
    chime([["C7", "D7", "E7", "G7", "A7"][Math.floor(R(0, 5))]]);
    return;
  }
  const hits = rc.intersectObjects(clickables, true);
  for (const h of hits) {
    let o = h.object; while (o && !o.userData.act) o = o.parent;
    if (o) { onAct(o.userData.act, o.userData.data, o, h); return; }
  }
});
cv.addEventListener("pointercancel", () => down = null);

/* ---------- loop ---------- */
const clock = new THREE.Clock();
const wTarget = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
let sleighT = -1, sleighWait = 6, phaseCheck = 0;
function frame() {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  yaw += (tYaw - yaw) * Math.min(1, dt * 7); pitch += (tPitch - pitch) * Math.min(1, dt * 7);
  camera.rotation.set(pitch, yaw, 0);
  if (Math.abs(camera.zoom - zoomT) > .002) { camera.zoom += (zoomT - camera.zoom) * Math.min(1, dt * 5); camera.updateProjectionMatrix(); }
  // sky
  const wt = wTarget[S.weather], U = sky.uniforms; U.uTime.value = t;
  U.wS.value += (wt[0] - U.wS.value) * dt * 1.5; U.wA.value += (wt[1] - U.wA.value) * dt * 1.5; U.wT.value += (wt[2] - U.wT.value) * dt * 1.5;
  // snow
  snowBoost = Math.max(0, snowBoost - dt);
  const active = Math.floor(SNOW * (snowBoost > 0 ? 1 : U.wS.value * .75 + U.wA.value * .2));
  snowGeo.setDrawRange(0, active);
  const sp = snowGeo.attributes.position.array, fast = snowBoost > 0 ? 1.8 : 1;
  for (let i = 0; i < active; i++) { sp[i * 3 + 1] -= snowV[i] * dt * fast; sp[i * 3] += Math.sin(t * .7 + i) * dt * .12; if (sp[i * 3 + 1] < 0) sp[i * 3 + 1] = 5; }
  snowGeo.attributes.position.needsUpdate = true;
  // fire
  fireBoost = Math.max(0, fireBoost - dt * .35);
  const on = S.fire ? 1 : 0, boost = 1 + fireBoost * .9;
  for (const f of flames) {
    const u = f.userData; u.age += dt * (1 + fireBoost * .6);
    if (u.age > u.life) { u.age = 0; u.life = R(.5, 1.1); u.x = R(-.28, .28); u.sz = R(.14, .3); }
    const k = u.age / u.life;
    f.position.set(FIRE.x + u.x * (1 - k * .7) + Math.sin(t * 6 + u.ph) * .025, FIRE.y + k * u.sp * boost, FIRE.z + Math.sin(u.ph + t) * .03);
    const s = u.sz * (1 - k * .65) * boost * on; f.scale.set(s * .8, s * 1.25, 1);
    f.material.color.setRGB(2.6 - k * 1.3, 1.5 - k * 1.2, .7 - k * .66);
    f.material.opacity = (k < .15 ? k / .15 : 1 - (k - .15) / .85) * .85;
  }
  for (const e of embers) {
    const u = e.userData; u.age += dt;
    if (u.age > u.life) { u.age = 0; u.life = R(1.2, 2.6); u.x = R(-.25, .25); u.z = R(-.05, .1); }
    const k = u.age / u.life; e.visible = on && (fireBoost > .05 || k < .6);
    e.position.set(FIRE.x + u.x + Math.sin(t * 2 + u.life * 9) * .05, FIRE.y + .1 + k * .9, FIRE.z + u.z); e.material.opacity = 1 - k;
  }
  ember.material.opacity = on * (.75 + .25 * Math.sin(t * 3));
  fireLight.intensity = on * (8.5 + 2.2 * Math.sin(t * 13) * Math.sin(t * 7.3) + 1.2 * Math.sin(t * 23)) * (1 + fireBoost * .8);
  if (AC && rumble) { rumble.gain.value = on * (.05 + fireBoost * .05); crackleT -= dt; if (crackleT < 0 && on) { crackle(1 + fireBoost); crackleT = R(.05, .35) / (1 + fireBoost * 2); } }
  candles.forEach((c, i) => { const f = 1 + .12 * Math.sin(t * 11 + i * 3) + .06 * Math.sin(t * 27 + i); c.scale.set(.05 * f, .09 * f, 1); });
  // tree
  if (S.lights === 2) paintBulbs(t);
  treeLight.intensity = S.lights === 3 ? 0 : 3 + (S.lights === 2 ? Math.sin(t * 2.6) * .8 : 0);
  hangStars.forEach(g => g.rotation.y = Math.sin(t * .5 + g.userData.ph) * .5);
  cocoa.userData.steam.forEach(s => { const k = (t * .35 + s.userData.ph) % 1; s.position.set(-.14 + Math.sin(k * 6 + s.userData.ph * 9) * .03, .34 + k * .32, .08); s.scale.setScalar(.04 + k * .09); s.material.opacity = Math.sin(k * Math.PI) * .22; });
  treeLight.color.set(S.lights === 0 ? 0xffc070 : 0xff9fd0);
  star.rotation.y = t * .6; halo.material.opacity = .75 + .25 * Math.sin(t * 2);
  ornGroup.children.forEach(g => g.rotation.z = Math.sin(t * 1.3 + g.userData.ph) * .05);
  stockings.forEach(g => { if (!tweens.length) g.rotation.z = Math.sin(t * .8 + g.userData.ph) * .02; });
  // lamp
  const lamp = scene.userData.lamp; lampLight.intensity = S.lamp ? 6 : 0; lamp.userData.shade.material.emissiveIntensity = S.lamp ? .8 : 0;
  // music box
  if (playing) mbox.userData.spin.rotation.y += dt * 1.6;
  // her
  if (her && !bubble.hidden) {
    const p = her.position.clone().add(new THREE.Vector3(0, her.userData.h * .5, 0)).project(camera);
    bubble.style.left = THREE.MathUtils.clamp((p.x + 1) / 2 * innerWidth, 120, innerWidth - 120) + "px";
    bubble.style.top = Math.max(70, (1 - p.y) / 2 * innerHeight) + "px";
  }
  // Christmas Eve sleigh
  if (PH.eve) {
    if (sleighT < 0) { sleighWait -= dt; if (sleighWait < 0) { sleighT = 0; sleigh.visible = true; } }
    else { sleighT += dt / 9; sleigh.position.set(1.6 + sleighT * 6, 2.5 + Math.sin(sleighT * 6) * .1 + sleighT * .45, -8.3); if (sleighT > 1) { sleighT = -1; sleighWait = 22; sleigh.visible = false; } }
  }
  // the date might roll over while she's here
  phaseCheck -= dt;
  if (phaseCheck < 0) { phaseCheck = 30; const np = phase(); if (np.visited !== PH.visited || np.eve !== PH.eve || np.day !== PH.day) { const arrived = np.visited && !PH.visited; PH = np; setDays(); buildPlate(); buildSanta(); if (arrived) { toast(X.santaArrive, 4000); chime(["C7", "G6", "E6", "C6"], .12); } } }
  // tweens
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.fn(k); if (k >= 1) { tweens.splice(i, 1); w.then?.(); } }
  composer.render();
}

/* ---------- door ---------- */
Promise.all(loads).then(() => {
  $("#doorSub").textContent = PH.visited ? "圣诞快乐！屋里好像有人来过……" : PH.eve ? "平安夜快乐，炉火已经点好了" : "炉火已经点好了";
  $("#enter").disabled = false;
  frame();
});
$("#enter").onclick = () => {
  audio(); chime(["G6", "E6", "C6", "G5"], .11);
  $("#door").classList.add("out"); setTimeout(() => $("#door").remove(), 1000);
  setTimeout(() => setMusic(true), 900);
  if (S.visits <= 1 || !store.get("xmas_hint", false)) { setTimeout(() => toast(X.enterHint, 4200), 1400); store.set("xmas_hint", true); }
  // glance at her by the window first (on narrow screens she sits near the edge), then settle on the room
  const narrow = innerWidth < innerHeight;
  if (narrow) setTimeout(() => lookAt(-.3, -.05), 1100);
  setTimeout(() => her && say(PH.visited ? "圣诞快乐！快看看壁炉边，好像多了什么。" : X.her[0], 3400), 1900);
  if (narrow) setTimeout(() => { if (Math.abs(tYaw + .3) < .01) lookAt(0, -.06); }, 5600);
};
window.__cabin = { scene, camera, S, setMusic, lookAt, onAct };
