'use strict';
// Only the independent GitHub Pages preview has a rehearsal clock.
const Cafe = (() => {
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const icon = s => `<svg aria-hidden="true"><use href="#i-${s}"/></svg>`;
const pad = s => String(s).padStart(2,'0');
const clamp = (n,min=0,max=1)=> Math.min(max,Math.max(min,n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const quietTime = ms => reduced.matches ? Math.min(90,ms) : ms;
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
const main=$('#cabin'), view=$('#view'), world=$('#set'), layer=$('#layer'), river=$('#river'), song=$('#song');
const start=Date.parse('2026-12-31T23:00:00+08:00');
const params=new URLSearchParams(location.search);
const test=params.get('countdown')==='1',jan=!test&&params.get('jan')==='1';
const previewKey='bc1231.guangzhou.'+(test||jan?'rehearsal':'preview');
const key=previewKey+'.v1';
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const saved=get(key);
const data={did:[],bag:[],page:0,packed:false,ticket:false,...(saved||{})};
data.did=Array.isArray(data.did)?data.did.filter(v=>typeof v==='string'):[];
data.bag=Array.isArray(data.bag)?[...new Set(data.bag.filter(v=>Number.isInteger(v)&&v>=0&&v<8))].slice(0,3):[];
// Reloading the timed rehearsal replays its delivery but keeps luggage and notes.
if(test){delete data.line;data.ticket=false;data.did=data.did.filter(id=>id!=='printer')}
const progress=['melody','photo','pack','release','printer'];
const has=id=>data.did.includes(id);
let persisted=true;
function save(){
  if(!put(key,data))persisted=false;
  for(const el of all('.hot'))el.classList.toggle('seen',has(el.dataset.id));
  $('#count').textContent=progress.filter(has).length+' / '+progress.length;
}
function mark(id){if(!has(id))data.did.push(id);save();if(id==='printer')updateClaim()}

let baseMs=Date.now(), baseT=performance.now(), clockKnown=false, calibrated=false, refreshing=false;
let away=false, gesture=false, movie=false, pending=false, skipMovie=false;
let sinceStart=0, issued=false, clockSecond=-1, queueTimer=0, backAt=null;
const instant=()=>baseMs+performance.now()-baseT;
const parts=(zone,t=instant())=>{
 const d=new Date(t+zone*3600000),h=d.getUTCHours(),m=d.getUTCMinutes(),s=d.getUTCSeconds(),f=s+d.getUTCMilliseconds()/1000;
 return {h,m,s,f,hm:pad(h)+':'+pad(m),time:pad(h)+':'+pad(m)+':'+pad(s),
 date:d.getUTCFullYear()+'.'+pad(d.getUTCMonth()+1)+'.'+pad(d.getUTCDate()),mmdd:pad(d.getUTCMonth()+1)+'.'+pad(d.getUTCDate())}
};
function anchor(ms){baseMs=ms;baseT=performance.now();clockSecond=-1}
async function calibrate(){
 if(test||jan||refreshing)return;
 refreshing=true;
 const ctl=new AbortController(),tid=setTimeout(()=>ctl.abort(),5500),t=performance.now();
 try{
  // A unique request avoids cached Date headers, including the older site worker.
  const res=await fetch('index.html?postmark='+Date.now(),{method:'HEAD',cache:'no-store',signal:ctl.signal});
  const delay=performance.now()-t;
  const stamp=Date.parse(res.headers.get('date')),age=Number(res.headers.get('age')||0);
  // Pages can serve a cached file with a fresh Date. Age describes the file, not the clock.
  // Use the edge request's finer timestamp only when the two server headers agree.
  const edge=Number(/^S(\d{10}(?:\.\d+)?)(?:,|$)/.exec(res.headers.get('x-timer')||'')?.[1])*1000;
  const freshEdge=Number.isFinite(edge)&&Math.abs(edge-stamp)<2000;
  if(!res.ok||!Number.isFinite(stamp)||delay>2800||(!freshEdge&&age>1))throw Error('no fresh server time');
  anchor((freshEdge?edge:stamp+500)+delay/2);calibrated=true;
 }catch{ if(!calibrated)anchor(Date.now()) }
 finally{clearTimeout(tid);refreshing=false;clockKnown=true;checkTime()}
}
function until(t=instant()){
 const s=Math.max(0,Math.ceil((start-t)/1000)),days=Math.floor(s/86400);
 return (days?days+' 天 ':'')+pad(Math.floor(s/3600)%24)+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60)
}

// Soft foley and atmospheric rain. The original instrumental is streamed separately.
let ac, mix, rainVol, noise, soundOn=get(previewKey+'.sound')!==false, started=false, playing=false;
let backupPlayer,loadingScore=false,noPlayer=false,scorePausedAt=0,scoreStartedAt=0;
function haltBackup(){
 if(!backupPlayer)return;
 scorePausedAt=(ac.currentTime-scoreStartedAt)%backupPlayer.buffer.duration;
 backupPlayer.stop();backupPlayer.disconnect();backupPlayer=null;playing=false;audioUI()
}
let alternative;
async function useBackup(){
 if(away||!started||loadingScore||backupPlayer||noPlayer||!soundOn||document.hidden)return;
 if(!ac){noPlayer=true;playing=false;audioUI();return}
 loadingScore=true;
 try{
   if(!alternative){
    const res=await fetch(song.currentSrc||song.src);
    if(!res.ok)throw Error('music unavailable');
    alternative=await ac.decodeAudioData(await res.arrayBuffer());
   }
   if(away||!song.paused||!soundOn||document.hidden)return;
   const player=ac.createBufferSource();player.buffer=alternative;player.loop=true;player.connect(mix);
   player.start(0,scorePausedAt);backupPlayer=player;scoreStartedAt=ac.currentTime-scorePausedAt;playing=true;
 }catch{noPlayer=true}finally{loadingScore=false;audioUI()}
}
function level(node,v,t){if(!node||!ac)return;let p=node.gain;p.cancelScheduledValues(ac.currentTime);p.setTargetAtTime(v,ac.currentTime,t)}
function audioInit(){
 if(ac)return;
 try{
  const engine=window.AudioContext||window.webkitAudioContext;
  ac=new engine();mix=ac.createGain();mix.gain.value=.66;mix.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
  const n=noise.getChannelData(0);for(let j=0;j<n.length;j++)n[j]=Math.random()*2-1;
  const src=ac.createBufferSource();src.buffer=noise;src.loop=true;
  const lo=ac.createBiquadFilter();lo.type='lowpass';lo.frequency.value=1300;lo.Q.value=-2;
  const hi=ac.createBiquadFilter();hi.type='highpass';hi.frequency.value=145;
  rainVol=ac.createGain();rainVol.gain.value=.001;
  src.connect(lo).connect(hi).connect(rainVol).connect(mix);src.start();level(rainVol,.034,.85)
 }catch{ac=null}
}
function audioUI(){
 $('#sound').innerHTML=icon(soundOn&&(ac||!noPlayer)?'sound':'off');
 $('#sound').setAttribute('aria-label',soundOn?'关闭声音':'开启声音');
 $('#sound').setAttribute('aria-pressed',String(soundOn));
 main.classList.toggle('playing',playing&&soundOn);
}
song.addEventListener('playing',()=>{haltBackup();noPlayer=false;playing=true;audioUI()});
song.addEventListener('error',useBackup);
song.addEventListener('pause',()=>{playing=false;audioUI()});
function startAudio(){
 if(!soundOn||document.hidden)return;
 started=true;
 audioInit();
 if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
 level(mix,.66,.08);
 if(away){window.Line?.audioWake();return}
 try{song.volume=.76}catch{}
 if(!song.paused||backupPlayer||noPlayer)return;
 if(alternative||song.error){useBackup();return}
 song.play().catch(e=>{playing=false;audioUI();if(e.name!=='NotAllowedError'&&e.name!=='AbortError')useBackup()});
}
function toggleAudio(){
 if(!away&&noPlayer&&!ac){notify('当前浏览器没有可用的音频播放功能。');return}
 soundOn=!soundOn;put(previewKey+'.sound',soundOn);
 if(soundOn){noPlayer=false;startAudio();if(!away)notify('已打开店里的声音')}
 else {song.pause();haltBackup();level(mix,0,.04);if(!away)notify('已静音')}
 audioUI()
}
function strike(freq,dur,vol,delay=0,end=freq,type='sine'){
 if(!ac||!soundOn||document.hidden)return;
 const t=ac.currentTime+delay,g=ac.createGain(),osc=ac.createOscillator();osc.type=type;osc.frequency.setValueAtTime(freq,t);
 osc.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 osc.connect(g).connect(mix);osc.start(t);osc.stop(t+dur+.01);
}
function rustle(dur,vol=.15,delay=0,f=3100,end=550){
 if(!ac||!soundOn||document.hidden||!noise)return;
 const t=ac.currentTime+delay,src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();
 filter.type='bandpass';filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(end,t+dur);filter.Q.value=.83;
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 src.buffer=noise;src.connect(filter).connect(g).connect(mix);src.start(t,Math.random());src.stop(t+dur)
}
function sound(id){
 if(!soundOn||!ac)return;
 switch(id){
  case 'bell':for(const [f,v] of [[498,.145],[998,.05],[1352,.033],[2011,.018],[2894,.012]])strike(f,3.2,v,0,f*.997);break;
  case 'glass':strike(1620,.58,.08);strike(2191,.4,.03,.055);break;
  case 'paper':rustle(.43,.25,.01,840,4200);rustle(.38,.18,.14);break;
  case 'snap':rustle(.1,.38);strike(115,.09,.16,0,52);rustle(.18,.28,.15);rustle(.9,.13,.35,510,1130);break;
  case 'print':for(let i=0;i<28;i++){const d=i*.074;rustle(.088,.135,d,740,3700);strike(i%3?177:312,.084,.077,d,83,'triangle')}rustle(.48,.32,1.82);break;
  case 'shred':for(let i=0;i<15;i++)rustle(.32,.16,.073*i,1000+i*65,330);break;
  case 'stamp':strike(147,.16,.2,0,55,'triangle');rustle(.15,.33,0,2100,180);rustle(.13,.15,.12);break;
  default:strike(615,.104,.039,0,213);rustle(.085,.12,0,1820,450);
 }
}
$('#sound').onclick=toggleAudio;audioUI();
function onIntent(e){
 if(!gesture){gesture=true;wakeFilm()}
 if(e.target.closest?.('#sound,#rSound'))return;
 if(!started||song.paused||ac?.state==='interrupted')startAudio()
}
for(const event of ['pointerdown','touchend','keydown','click'])document.addEventListener(event,onIntent,{capture:true,passive:true});

// The camera moves across two adjacent 1672 x 941 sets. All hit areas are in local art coordinates.
const stations=[['相机',281,'photo'],['行李箱',839,'pack'],['碎纸机',1370,'release'],['出票机',2033,'printer'],['窗边',2794,'melody']];
const hotspots=[
 ['door','月牙门',21,68,315,419,182,364],
 ['photo','回忆相机',68,479,414,362,420,528],
 ['pack','旅行箱',501,476,637,351,926,675],
 ['release','不必带走的行李',1165,455,428,391,1371,528],
 ['record','黑胶唱片',897,213,295,205,1060,292],
 ['clock','双城时钟',1747,14,378,258,1946,222],
 ['printer','取票口',1746,314,513,515,2178,559],
 ['coffee','今晚的特调',2260,576,229,230,2448,643],
 ['river','珠江夜色',2447,91,418,285,2581,299],
 ['melody','美乐蒂',2672,362,413,459,2822,789],
 ['returned','翻看跨年车票',2556,765,153,78,2632,804]
];
const point=Object.fromEntries(hotspots.map(o=>[o[0],o]));
const rail=$('#rail');
rail.innerHTML=stations.map(([name],i)=>`<button class="tab" data-stop="${i}" aria-label="前往${name}"><i></i>${name}</button>`).join('');
const tabs=all('.tab');
$('#spots').innerHTML=hotspots.map(([id,label,x,y,w,h,cx,cy],j)=>`<button class="hot" aria-label="${label}" data-id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--x:${cx-x}px;--y:${cy-y}px;--delay:${-(j%7)*.57}s"><span class="pin"><small>${label}</small></span></button>`).join('');
const stub=$('.hot[data-id=returned]');
stub.hidden=true;
stub.innerHTML='<span class="saved-stub"><i>BC–1231</i><b>广州　→　东京</b><em>01</em></span>';
let cx=stations[4][1],hw=0,fit=1,realWidth=0,viewH=0;
let quiet=false,ntimer=0,ltimer=0,lookT=0,hideIntroT=0,returnView=null;
const lens=new Panorama(view,world,rail,{
 point:targetAt,reduced:()=>reduced.matches,enabled:()=>!away&&!movie&&!layer.open,
 exclude:'#restore,#collect,#onward,#skip,#boardPass,#rMiss',move:hintOff,end:updateVideo,
 paint(cam){cx=cam.x;hw=cam.half}
});
function targetAt(i){
 if(i===3&&realWidth/fit<490)return 1984;
 if(i!==4)return stations[i][1];
 const half=realWidth*.5/fit;
 if(half<=499||half>=836)return stations[4][1];
 return stations[4][1]-Math.min(286,(half-499)*1.12)
}
function resize(){
 const {width:w,height:h}=view.getBoundingClientRect();
 if(!w||!h||away)return;
 realWidth=w;viewH=h;fit=Math.max(h/941,w/2680);
 lens.layout(w,h,fit,0,3344,lens.width?null:targetAt(4));clockSecond=-1;updateVideo()
}
if(!CSS.supports('overflow','clip'))view.addEventListener('scroll',()=>{view.scrollTop=view.scrollLeft=0},{passive:true});
const fly=(x,dur,z,y)=>lens.fly(x,dur,z,y);
function hintOff(){clearTimeout(hideIntroT);$('#intro').hidden=true}
function notify(t,ms=2600){
 clearTimeout(ntimer);$('#notice').textContent=t;
 ntimer=setTimeout(()=>{$('#notice').textContent=''},ms)
}
function caption(t,ms=3400){
 const el=$('#sentence');clearTimeout(ltimer);el.hidden=!t;el.textContent=t;
 if(t){hintOff();ltimer=setTimeout(()=>el.hidden=true,ms)}
}
function glance(ms=3000){
 if(reduced.matches||!$('#look').style.backgroundImage)return;
 clearTimeout(lookT);$('#look').classList.add('turned');
 lookT=setTimeout(()=>$('#look').classList.remove('turned'),ms)
}
function flash(){
 const w=$('#luggage');w.classList.remove('flash');void w.offsetWidth;
 w.classList.add('flash');setTimeout(()=>w.classList.remove('flash'),590);
}
function indicate(id,ms=1700){
 const el=$('.hot[data-id="'+id+'"]');el.classList.add('called');
 setTimeout(()=>el.classList.remove('called'),ms);
}
async function go(i,cue=true){
 hintOff();if(movie)return;
 const dx=Math.abs(cx-targetAt(i));
 if(cue)sound('tap');
 if(await lens.focus(i,clamp(320+dx*.31,340,1120))&&cue)indicate(stations[i][2])
}
for(const el of tabs)el.onclick=()=>{
 const i=+el.dataset.stop;if(movie)return;
 if(i===lens.lock&&!lens.moving)trigger(stations[i][2]);
 else go(i)
};
function trigger(id){
 if(movie||layer.open||quiet)return;
 hintOff();caption('');lens.stop();sound('tap');
 if(id==='returned')id='printer';
 if(id==='melody')glance(3300);
 if(id==='photo'){flash();sound('snap')}
 window.Story?.visit(id)
}
for(const el of all('.hot')){
 el.onclick=()=>trigger(el.dataset.id);
 el.onfocus=()=>{if(el.matches(':focus-visible')&&!movie){const a=point[el.dataset.id];if(a[6]<cx-hw+22||a[6]>cx+hw-22){fly(a[6],470)}}}
}
function watch(value){
 if(movie||layer.open)return;
 quiet=value;main.classList.toggle('quiet',value);for(const sel of ['header','footer','#spots'])$(sel).inert=value;
 if(value)hintOff();resize();window.NightTrain?.tick(instant());
}
$('#watch').onclick=()=>watch(true);$('#restore').onclick=()=>watch(false);
window.addEventListener('keydown',e=>{
 if(away||layer.open)return;
 if(e.key==='Escape'&&quiet)watch(false);
 if(movie)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(clamp((lens.free?lens.nearest:lens.lock)+(e.key==='ArrowRight'?1:-1),0,4))}
});
$('#cities').onclick=$('#status').onclick=()=>trigger('clock');
$('#journal').onclick=$('#guide').onclick=()=>trigger('guide');


// Brass clock faces are part of the original print. Draw only hands, on their own small canvas.
const dial=$('#dial'),dc=dial.getContext('2d'),TAU=Math.PI*2;
function handSet(g,c,x,y,rx,ry,skew=0){
 g.save();g.translate(x,y);g.transform(rx/80,skew,0,ry/80,0,0);
 const hours=(c.h%12+c.m/60+c.f/3600)*TAU/12,min=(c.m+c.f/60)*TAU/60;
 function hand(a,len,width,color,tail=8){
  g.save();g.rotate(a);g.shadowColor='#260f04a6';g.shadowBlur=3;g.shadowOffsetY=2;
  g.beginPath();g.moveTo(-width*.32,tail);g.lineTo(-width*.42,-len*.42);g.lineTo(-width*.64,-len*.73);g.lineTo(0,-len);g.lineTo(width*.64,-len*.73);g.lineTo(width*.42,-len*.42);g.lineTo(width*.32,tail);g.fillStyle=color;g.closePath();g.fill();g.restore()
 }
 hand(hours,45,7,'#25160f');hand(min,64,4.1,'#271b18');
 hand(c.f/60*TAU,66,1.58,'#922f21',16);
 g.beginPath();g.arc(0,0,5.2,0,TAU);g.fillStyle='#30170b';g.fill();
 g.beginPath();g.arc(-.25,-.4,2.7,0,TAU);g.fillStyle='#dc9e42';g.fill();g.restore()
}
function drawHands(t){
 const a=parts(8,t),b=parts(9,t);
 dc.setTransform(2,0,0,2,0,0);dc.clearRect(0,0,408,224);
 handSet(dc,a,139,109,74,83,.043);handSet(dc,b,307,122,64,78,.047);
 if(layer.open){
   for(const detail of all('.face canvas')){
     const g=detail.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,180,180);
     handSet(g,detail.dataset.zone==='8'?a:b,90,90,80,80)
   }
 }
}
let lastInfo='',flowed=false;
function textTime(t){
 const a=parts(8,t),b=parts(9,t);
 const smallScreen=innerWidth<=960,land=innerHeight<=535&&innerWidth>innerHeight;
 const info=test?(t>=start?'预演 · 东京 '+b.mmdd+' '+b.hm:'预演 · 距出票 '+until(t).slice(-5)):(smallScreen?(land?'广州 '+a.hm+'  /  东京 '+b.hm:'广州 '+a.hm+'　·　东京 '+b.hm):
  (t>=start?(data.ticket?'BC-1231 · 已收票':'车票已寄达'):'距出票  '+until(t)));
 if(lastInfo!==info){lastInfo=info;$('#timeInfo').textContent=info}
 for(const el of all('[data-hour]')){
  const slot=el.dataset.hour==='8'?a:b;
  const val=slot[el.dataset.format||'hm'];
  if(el.textContent!==val)el.textContent=val
 }
 if(layer.open)window.Story?.clockTick(t)
 window.NightTrain?.tick(t)
}
function updateClaim(){
 const ready=issued&&!data.ticket&&!movie&&!pending;
 stub.hidden=!(data.ticket&&issued&&data.line?.arrived);
 main.classList.toggle('stamped',!stub.hidden);
 $('#collect').hidden=!ready;
 $('#onward').hidden=!data.ticket||!issued||movie;
 if(data.ticket&&issued)window.Line?.offer();
 $('#collect').innerHTML=icon('ticket')+'取出来自明年的车票';
 $('#printing').classList.toggle('waiting',ready);
 tabs[3].classList.toggle('printOK',ready);
 $('.hot[data-id=printer] small').textContent=data.ticket?'再看车票':ready?'把车票抽出来':'取票口';
 window.NightTrain?.tick(instant())
}
function checkTime(){
 const now=instant();clockSecond=Math.floor(now/1000);sinceStart=now-start;
 // The 23:00 envelope may have been waiting behind a page or a sleeping tab.
 if(pending&&sinceStart>=58*60000){pending=false;clearTimeout(queueTimer);updateClaim()}
 textTime(now);midnightDate(now);
 const near=clockKnown&&sinceStart>=-10000&&sinceStart<0;
 main.classList.toggle('soon',near);
 if(near&&!flowed){
  flowed=true;
  if(!layer.open&&!quiet&&!lens.held){
   notify('东京的钟快到零点了。',2500);
   if(gesture||test)indicate('clock',2900)
  }
 }
 if(!visible||!clockKnown||issued||now<start)return;
 issued=true;hintOff();
 // If the player is writing or reading, their scene always takes priority.
 if(!data.ticket&&sinceStart<90000){pending=true;queueShow()}
 updateClaim()
}
function queueShow(){
 clearTimeout(queueTimer);
 if(!pending||movie||data.ticket)return;
 if(layer.open||quiet||document.hidden||lens.held){queueTimer=setTimeout(queueShow,380);return}
 pending=false;cutscene()
}
let bellTimer;
function midnight(){
 let count=0;
 clearInterval(bellTimer);
 const toll=()=>{
  if(++count===12)clearInterval(bellTimer);
  if(document.hidden||!soundOn)return;
  if(count===1||count===12)sound('bell');
  else {
   for(const [f,v] of [[498,.054],[997,.024],[1350,.009],[2012,.006]])strike(f,1.75,v,0,f*.997)
  }
 };
 toll();bellTimer=setInterval(toll,1030)
}
function midnightDate(t){
 const a=$('.dates'),target=$('#flipDate');
 const onscreen=clockKnown&&!data.ticket&&((t<start&&t>start-12000)||movie);
 a.classList.toggle('on',onscreen);
 const showYear=t>=start;
 if(onscreen&&showYear&&!target.classList.contains('over')){
   target.textContent='2027.01.01';target.classList.add('over')
 }
}
function finishShow(early=true){
 if(!movie)return;
 skipMovie=true;movie=false;main.classList.remove('film');$('#printing').classList.remove('live');
 $('#skip').hidden=true;caption('');updateClaim();midnightDate(instant());if(early)clearInterval(bellTimer);
 if(returnView)lens.restore(returnView,early?300:660);returnView=null
}
async function cutscene(){
 if(movie||data.ticket)return;
 movie=true;skipMovie=false;hintOff();main.classList.add('film');$('#skip').hidden=false;
 returnView=lens.remember();updateClaim();midnight();midnightDate(instant());glance(7200);
 const wide=realWidth/viewH>1.25;
 if(!reduced.matches){
   await fly(1959,Math.abs(cx-1959)>450?1060:670,wide?1.73:1.18,141);
   if(skipMovie)return
 }
 caption('东京的日历，先翻到了下一页。',2100);await sleep(quietTime(1730));
 if(skipMovie)return;
 await fly(2083,quietTime(1250),reduced.matches?1:wide?1.92:1.28,548);
 if(skipMovie)return;
 sound('print');$('#printing').classList.add('live');
 await sleep(reduced.matches?420:2200);if(skipMovie)return;
 sound('glass');caption('看来，有人已经到明年了。',2000);
 await sleep(quietTime(1750));if(!skipMovie)finishShow(false)
}
const skip=document.createElement('button');skip.id='skip';skip.hidden=true;skip.textContent='跳过镜头';view.append(skip);skip.onclick=finishShow;
$('#collect').onclick=()=>trigger('printer');
function afterClose(){
 updateClaim();
 if(pending)queueTimer=setTimeout(queueShow,420);
 updateVideo()
}

// Rain on the glass, kettle steam, small travelling points of reflected light.
const rain=$('#rain'),rc=rain.getContext('2d'),rand=Math.random;
const drops=Array.from({length:113},(_,i)=>({x:rand()*1100,y:rand()*557,l:i%11===0?6+rand()*10:rand()*5,k:0.42+rand()*.61,v:60+rand()*185}));
const beads=Array.from({length:21},()=>({x:74+rand()*988,y:rand()*456,v:3+rand()*14,s:rand()*8}));
const glows=Array.from({length:46},()=>({x:151+rand()*924,y:380+rand()*108,p:rand()*TAU,w:rand()*6+2}));
function puff(){
 const t=document.createElement('canvas');t.width=t.height=90;
 const g=t.getContext('2d'),color=g.createRadialGradient(45,45,1,45,45,45);
 color.addColorStop(0,'rgba(255,239,214,.48)');color.addColorStop(.45,'rgba(255,242,228,.22)');color.addColorStop(1,'rgba(253,243,236,0)');
 g.fillStyle=color;g.fillRect(0,0,90,90);return t
}
const vapour=puff();
function weather(time,dt){
 rc.clearRect(0,0,1060,790);rc.save();
 rc.beginPath();
 rc.moveTo(82,6);rc.lineTo(1060,0);rc.lineTo(1060,508);rc.lineTo(794,499);rc.lineTo(779,371);rc.lineTo(713,348);
 rc.lineTo(603,356);rc.lineTo(554,286);rc.lineTo(424,299);rc.lineTo(372,365);rc.lineTo(388,498);rc.lineTo(76,486);rc.closePath();rc.clip();
 rc.lineWidth=1.1;rc.lineCap='round';rc.strokeStyle='#bedbfd';
 for(const d of drops){
  d.y+=dt*d.v;d.x-=dt*d.v*.116;
  if(d.y>530||d.x<67){d.y=-rand()*70;d.x=86+rand()*1050}
  if(d.x>515&&d.x<543||d.x>126&&d.x<157)continue;
  rc.globalAlpha=.27*d.k;rc.beginPath();rc.moveTo(d.x,d.y);rc.lineTo(d.x+1,d.y-d.l);rc.stroke()
 }
 rc.fillStyle='#e3f3ff';
 for(const d of beads){
   const v=Math.sin(time+d.s);d.y+=dt*d.v*(.4+Math.max(0,v*3));
   if(d.y>502){d.y=0;d.x=82+rand()*992}
   if(d.x>513&&d.x<545||d.x>126&&d.x<157)continue;
   rc.globalAlpha=.24;rc.beginPath();rc.ellipse(d.x,d.y,1.3,1.7+Math.max(0,v)*1.7,0,0,TAU);rc.fill();
   rc.globalAlpha=.089;rc.fillRect(d.x-.3,d.y-28,.8,26)
 }
 rc.fillStyle='#ffdbac';
 for(const g of glows){
  rc.globalAlpha=.46*Math.pow(Math.max(0,Math.sin(g.p+time*4)),3);rc.fillRect(g.x+Math.cos(time+g.p)*2,g.y+Math.sin(time+g.p),g.w,1.5)
 }
 rc.restore();rc.save();
 for(let k=0;k<3;k++){
   for(let i=0;i<31;i++){
     const u=(time*.24+i/31+k*.24)%1, x=81+(k-1)*15+Math.sin(time*1.3+u*9+k)*u*18+Math.sin(u*5-time+k)*8,
           y=664-144*u,len=15+32*u;
     rc.globalAlpha=Math.sin(Math.PI*Math.pow(u,.62))*.125;
     rc.drawImage(vapour,x-len*.5,y-len*.66,len,len*1.5)
   }
 }
 rc.restore()
}
let weatherT=0,frameId=0,lastDraw=0,glanceNext=0,visible=false,videoBlocked=false;
const current=$('#pearlCurrent');
function videoOn(){return current&&!current.hidden&&!away&&visible&&(!layer.open||layer.dataset.type==='clock')&&!document.hidden&&!reduced.matches&&cx+hw>2421}
function updateVideo(){
 if(!videoOn()){if(!river.paused)river.pause();return}
 if(!river.getAttribute('src')&&!videoBlocked){river.src='art/pearl-boat-2.mp4';setTimeout(showFerry,4600)}
 if(river.paused&&!videoBlocked){river.muted=true;river.play().catch(e=>{if(e.name!=='AbortError'){videoBlocked=true;showFerry()}})}
}
function showFerry(){
  if(!river.classList.contains('running')&&!reduced.matches)$('#channel').classList.add('available')
 }
 function wakeFilm(){if(!river.error)videoBlocked=false;updateVideo()}
river.onplaying=()=>{river.classList.add('running');$('#channel').classList.remove('available')};
river.onerror=()=>{videoBlocked=true;river.classList.remove('running');showFerry()};
function frame(t){
 if(document.hidden||away)return;
 const now=instant();
 if(clockSecond!==Math.floor(now/1000))checkTime();
 if(t-lastDraw>(reduced.matches?480:14)&&(layer.dataset.type==='clock'||!layer.open&&cx+hw>1740&&cx-hw<2140)){
  drawHands(now);lastDraw=t
 }
 if(t-weatherT>=38&&!reduced.matches&&!layer.open&&cx+hw>2272){
  weather(t*.001,Math.min((t-weatherT)*.001,.08));weatherT=t;
 }
 if(t>glanceNext&&!movie&&visible){
  if(glanceNext&&!layer.open&&!quiet&&cx+hw>2750)glance(3000);
  glanceNext=t+23500+rand()*14000
 }
 frameId=requestAnimationFrame(frame)
}
function resume(){
 cancelAnimationFrame(frameId);
 if(document.hidden){
  lens.reset();river.pause();song.pause();haltBackup();level(mix,0,.02);backAt={wall:Date.now(),utc:instant()};
  if(movie)finishShow();clearInterval(bellTimer);
  return
 }
 if(backAt!==null){
  anchor(backAt.utc+(test?0:Math.max(0,Date.now()-backAt.wall)));calibrate()
  backAt=null;
 }
 if(started&&soundOn)startAudio();
 updateVideo();frame(performance.now());if(pending)queueShow()
}
document.addEventListener('visibilitychange',resume);
window.addEventListener('pageshow',e=>{if(e.persisted){resume();calibrate()}});
window.addEventListener('pagehide',()=>{river.pause();song.pause();haltBackup();cancelAnimationFrame(frameId)});
window.addEventListener('resize',resize);
new ResizeObserver(resize).observe(view);
reduced.addEventListener?.('change',()=>{updateVideo();rc.clearRect(0,0,rain.width,rain.height)});
function cue(t){if(test){anchor(t);clockKnown=true}}
function init(){
 if(test||jan){
  document.title=(test?'跨年预演':'元旦预览')+' · Bread Café';
  const brand=$('#cabin .brand');
  const updateHome=()=>{brand.href='home/?v=8.1&date='+(jan||data.line?.arrived?'2027-01-01':'2026-12-31')};
  updateHome();brand.addEventListener('click',updateHome);
 }
 if(matchMedia('(pointer:fine)').matches)$('#intro span').textContent='拖动或滚动环看';

 resize();save();
 // A journal shortcut never issues a ticket or clears the return location.
 if(location.hash==='#plans'&&window.TravelList){
  window.TravelList.open();
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
 }
 calibrate();
 const hero=$('#window .still'),show=()=>{
  if(visible)return;
  if(test||jan){anchor(test?start-30000:start+9*3600000);clockKnown=true}
  visible=true;main.classList.add('arrived');
  checkTime();drawHands(instant());
  // Keep the original window still on slow connections or with an old stylesheet.
  // Never expose the raw river strip until its foreground mask is ready.
  if(current){
   const depth=new Image();
   depth.onload=()=>{
    const style=getComputedStyle(current);
    if((style.maskImage||style.webkitMaskImage||'').includes('pearl-depth-2.webp')){
     current.hidden=false;updateVideo()
    }
   };
   depth.src='art/pearl-depth-2.webp';
  }
  const pose=new Image();
  pose.onload=()=>{$('#look').style.backgroundImage='url("art/glance-1.webp")'};
  pose.src='art/glance-1.webp';
  if(!issued){$('#intro').hidden=false;hideIntroT=setTimeout(hintOff,6100)}
  if(!persisted)notify('当前浏览器仅能在本页保留进度。')
 };
 if(hero.complete)show();else {hero.addEventListener('load',show);hero.addEventListener('error',()=>{show();notify('窗边画面没有加载好，请联网刷新。',12000)})}
 resume();setInterval(()=>{if(!document.hidden)calibrate()},120000)
}
// Both sets share one audio context. Park the café while the railway is in view.
function changeSet(value){
 if(away===value)return;
 away=value;main.inert=away;main.classList.toggle('parked',away);
 window.NightTrain?.tick(instant());
 if(away){
  hintOff();caption('');lens.reset();clearInterval(bellTimer);
  river.pause();song.pause();haltBackup();level(rainVol,0,.18);cancelAnimationFrame(frameId)
 }else{
  level(rainVol,.034,.46);resize();updateClaim();resume()
 }
}
window.addEventListener('DOMContentLoaded',init,{once:true});
return {$,all,icon,pad,data,progress,has,mark,save,put,get,start,previewKey,test,jan,cue,parts,instant,until,sleep,notify,glance,flash,caption,trigger,go,fly,indicate,layer,main,afterClose,updateVideo,drawHands,sound,quietTime,skip:finishShow,
  changeSet,get context(){return ac},get master(){return mix},get noise(){return noise},strike,rustle,get muted(){return !soundOn},toggleAudio,startAudio,get ticketReady(){return issued},get liveClock(){return calibrated},get isReduced(){return reduced.matches},
  get isMovie(){return movie},get printing(){return movie||pending},get persisted(){return persisted}};
})();
