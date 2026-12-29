'use strict';
// BC-1231. The server clock determines the actual ride. A replay
// owns a separate elapsed timer which can pause without altering the real date.
window.Line=(()=>{
const R=Cafe, J=Story, FX=CoastFX, N=NightTrain;
const homeLine='原来，那束光也坐完了全程。';
let litThisStop=false,receivedAt=-10;
const {$,all,data,layer,icon,sound,sleep,quietTime,parts}=R;
const home=$('#cabin'),root=$('#express'),stage=$('#rStage'),world=$('#rWorld'),light=$('#rLight'),movie=$('#seascape'),curtain=$('#rCurtain');
const {present,close,openPage,head}=J;
const glass=$('#glassView');
let sunHit,beaconHit,drawnTime=null;
const SRC='art/line/', music=SRC+'moon-track-1.mp3?postmark=express', file=k=>SRC+k+'-1.webp';
const depart=R.start+59*60000,arrive=depart+60000;
const cap=(a,l=0,h=1)=>Math.min(h,Math.max(l,a)),lerp=(a,b,v)=>a+(b-a)*v;
const saved=typeof data.line==='object'&&data.line?data.line:{};
data.line=saved;
const rooms={
 platform:{
  title:'秘密站台',mark:'PLATFORM  01',legend:'BC-1231 次列车停在灯下，长椅上放着挂有小太阳行李牌的皮箱。',
  views:[['车头',367,'badge'],['车门',769,'gate'],['长椅',1403,'case']],
  spots:[['badge','点亮车灯',333,462,396,318,434,417],['gate','检票上车',736,523,218,461,727,582],['case','太阳行李牌',1473,748,320,266,1420,712],['board','列车时刻',1366,175,399,208,1343,252]]
 },
 cabin:{
  title:'月光海岸',mark:'WINDOW SEAT  01',legend:'靠窗的 01 号座位，窗外是月光铺满的海，桌上有玫瑰甜点和一张小卡。',
  views:[['台灯',291,'lamp'],['月光',671,'sun'],['灯塔',1175,'beacon'],['行李',1518,'case']],
  spots:[['lamp','调暗或点亮台灯',222,586,262,524,225,407],['smallNote','翻开小卡',477,819,229,155,457,797],['rose','玫瑰甜点',740,764,272,186,825,741],['moon','窗外的月亮',590,127,208,210,592,126,true],['beacon','远处的灯塔',1241,257,236,171,1261,310],['case','看看行李',1504,769,321,333,1500,697],['sun','轻点小太阳',754,400,165,151,771,405,true]]
 },
 pier:{
  title:'抵达 2027',mark:'TOKYO BAY',legend:'东京湾的烟花映在海上。库洛米坐在长椅上，举着写有「主包，这边！」的牌子。',
  views:[['东京塔',253,'tower'],['烟花',410,'spark'],['接站',991,'greeting'],['站牌',1399,'mark']],
  spots:[['tower','东京塔的灯',232,464,212,203,250,530,true],['greeting','主包，这边！',1026,579,487,598,1144,614,true],['mark','新年的站牌',1538,175,227,182,1446,202,true]]
 }
};
// Store the original luggage index. Trips saved with the older bear still work.
const hasSister=()=>data.bag.includes(4);
const seat=rooms.cabin;
const sharedSeat={...seat,
 legend:seat.legend+' 草莓装的熊妹裹着毯子，坐在行李箱旁。',
 views:[...seat.views.slice(0,2),['灯塔',1229,'beacon'],['熊妹',1384,'sister']],
 spots:[...seat.spots.filter(([id])=>id!=='case'),
  ['sister','给熊妹掖好毯子',1346,645,223,302,1421,514],
  ['case','看看行李',1561,806,212,251,1594,697]]
};
const meta={
 platform:['秘密站台','BC-1231　·　PLATFORM 01'],
 cabin:['01 号靠窗席','THE MOONLIT COAST'],
 pier:['新年快乐，主包','2027　·　TOKYO BAY'],
 home:['广州咖啡店','BREAD CAFÉ']
}
let screen='',switching=false,timer=0,sceneGen=0,startedAt=0,paintAt=0,nowT=0;
let active=false,still=false,captionTimer,vanish,lastTouch=0;
let width=1,height=1,scale=1,focusX=0;
let ride=null,pendingArrival=false,gateBusy=false,lastTick='',lastNum='',lastHint=-1,awaitingStart=false;
let videoPromise=false,lastFx=-1,followSign=false,waitingAtMidnight=false,readHere=false;
let soundClock=0,lastWheel=0,lastBoom=-2,primed=false;
// Sound. The kinetic effects share the sound setting and interact only with the
// volume of this scene. The 55 second cue begins after the five second departure.
let score,player,scoreFetching=false,wind,ambience,filter,anchorAudio,startedMusic=false,bufferFailed=false;
const fallback=new Audio();fallback.preload='none';
const synth=()=>R.context&&R.master&&R.noise;
function sourceTime(){return ride?elapsed()-5:-5}
function activeSound(){return active&&!R.muted&&!document.hidden&&(!ride||ride.paused==null)}
function audioLoad(){
 if(score||scoreFetching||bufferFailed||R.muted||!active||!synth())return;
 const ac=R.context;scoreFetching=true;
 fetch(music).then(r=>{if(!r.ok)throw Error('missing');return r.arrayBuffer()})
  .then(b=>ac.decodeAudioData(b)).then(buffer=>{score=buffer;scoreFetching=false;musicSync()})
  .catch(()=>{bufferFailed=true;scoreFetching=false;fallback.src=music;musicSync()})
}
function quietCue(){
 if(player){player.onended=null;try{player.stop()}catch{}player.disconnect();player=null}
 fallback.pause();startedMusic=false
}
function musicSync(){
 const sec=sourceTime();
 if(!activeSound()||screen!=='cabin'||!ride||sec<0||sec>=54.95){if(player||startedMusic)quietCue();return}
 if(score&&synth()){
  const ac=R.context;
  if(ac.state!=='running')return;
  if(player&&Math.abs((ac.currentTime-anchorAudio)-sec)<.45)return;
  quietCue();
  const voice=ac.createBufferSource(),gain=ac.createGain();
  voice.buffer=score;voice.connect(gain).connect(R.master);
  gain.gain.setValueAtTime(0,ac.currentTime);gain.gain.linearRampToValueAtTime(1,ac.currentTime+.22);
  anchorAudio=ac.currentTime-sec;player=voice;
  voice.start(0,Math.min(score.duration-.03,sec));voice.onended=()=>{if(player===voice)player=null;voice.disconnect()};
 }else if(fallback.src&&!startedMusic){
   startedMusic=true;
   try{fallback.currentTime=sec;fallback.volume=.68;fallback.play().catch(()=>{startedMusic=false})}catch{startedMusic=false}
 }
}
function muteTracks(){
 quietCue();
 if(wind){try{wind.stop()}catch{}wind.disconnect();wind=null}
 if(ambience)ambience.disconnect();
 ambience=null
}
function audioWake(){
 if(!activeSound())return;
 if(synth()){
  const ac=R.context;
  if(!wind){
   wind=ac.createBufferSource();wind.buffer=R.noise;wind.loop=true;
   filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;
   ambience=ac.createGain();ambience.gain.value=0;
   wind.connect(filter).connect(ambience).connect(R.master);wind.start()
  }
  const speed=ride?cap(elapsed()/5):0;
  filter.frequency.setTargetAtTime(screen==='cabin'?180+speed*170:650,ac.currentTime,.37);
  ambience.gain.setTargetAtTime(screen==='cabin'?.009+.072*speed:.021,ac.currentTime,.26);
  if(screen!=='pier')audioLoad()
 }else if(!fallback.src){fallback.src=music;fallback.preload='auto'}
 musicSync()
}
function audioUICheck(){
 $('#rSound').innerHTML=icon(R.muted?'off':'sound');
 $('#rSound').setAttribute('aria-label',R.muted?'开启声音':'关闭声音');
 $('#rSound').setAttribute('aria-pressed',String(!R.muted))
}
function whistle(quiet=false){
 if(!activeSound()||!synth())return;
 const ac=R.context,t=ac.currentTime;
 const len=quiet?1.14:1.95;
 for(const [freq,amt] of [[347,.056],[441,.043],[510,.018],[691,.023],[1038,.006]]){
  const a=ac.createOscillator(),amp=ac.createGain();a.connect(amp).connect(R.master);
  a.frequency.value=freq*.96;a.frequency.exponentialRampToValueAtTime(freq,t+.31);
  a.frequency.linearRampToValueAtTime(freq*.991,t+len*.77);a.frequency.exponentialRampToValueAtTime(freq*.94,t+len);
  amp.gain.value=.0001;amp.gain.exponentialRampToValueAtTime(amt*(quiet?.29:1),t+.23);
  amp.gain.setTargetAtTime(0,t+len*.53,.28);a.start();a.stop(t+len+.3)
 }
 R.rustle(1.48,.08,0,650,1360)
}
function fireworksAudio(){
 if(!activeSound()||nowT-lastBoom<.63)return;lastBoom=nowT;
 const dt=.32+Math.random()*.41;
 R.rustle(.66,.18,dt,289,106);R.strike(135,.8,.105,dt,36);
 for(let j=0;j<7;j++)R.rustle(.19,.022,dt+.2+j*.045,2290,740)
}
function wheel(t,v){
 if(!activeSound()||v==null||v>59)return;
 const speed=cap(Math.min(v/6,(60-v)/8),.04,1);
 if(t-lastWheel>.55+(1-speed)*.95){
  lastWheel=t;
  R.rustle(.134,.069*speed,0,367,93);R.strike(83,.112,.035*speed,0,44,'triangle');
  R.rustle(.112,.058*speed,.135,390,110);
 }
 if(t-soundClock>.7){soundClock=t;audioWake()}
}
// Do not download the journey from the café until a ticket is issued.
const bitmapCache=new Map()
function prepare(name,src=file(name)){
 if(!bitmapCache.has(name)){
  const img=new Image();img.decoding='async';img.src=src;
  const work=img.decode().then(()=>img).catch(()=>{bitmapCache.delete(name);return null});
  bitmapCache.set(name,work)
 }
 return bitmapCache.get(name)
}
// A user can take a one-tap boarding pass in the last minute. The normal
// printer, station, manual punch and journal remain available.
function prewarm(){
 if(!R.ticketReady||saved.arrived||active)return;
 prepare(hasSister()?'mate':'cabin');prepare('pier')
}
function quickBoard(){
 const now=R.instant();
 if(switching||active||gateBusy||!R.ticketReady||now<depart-60000||now>=arrive)return;
 const board=()=>{
  if(active||switching)return;
  data.ticket=true;saved.checked=true;R.mark('printer');
  sound('stamp');
  switchScene('cabin',{boarded:true,express:true})
 };
 if(layer.open)close(board);else board()
}
function missed(){
 if(!saved.missed){saved.missed=true;R.save()}
}
// A reader may still be in the café or on the platform when the clock turns.
function checkReturn(now){
 if(switching||active&&screen!=='platform'||!R.ticketReady)return;
 if(!saved.arrived&&!saved.delayed){
  if(now<arrive){
   waitingAtMidnight=true;
   if(saved.leftAt&&!document.hidden){delete saved.leftAt;R.save()}
  }
  else if(waitingAtMidnight||saved.leftAt>0&&saved.leftAt<arrive){
   waitingAtMidnight=false;delete saved.leftAt;missed()
  }
 }
 refreshReturn(now)
}
function refreshReturn(now=R.instant()){
 const panel=$('#rMiss'),parent=active?stage:$('#view');
 const show=!!(saved.missed&&now>=arrive&&R.ticketReady&&!switching&&!saved.delayed&&!ride&&
  !still&&!layer.open&&!R.printing&&(active||!home.classList.contains('quiet')));
 if(show){
  if(panel.parentElement!==parent)parent.append(panel);
  const label=now-arrive<3600000?'补看刚才那一分钟':'重温跨年那一分钟';
  if($('#rCatchCopy').textContent!==label)$('#rCatchCopy').textContent=label;
 }
 panel.hidden=!show
}
function replay(){
 if(!sameScene('pier'))return;
 saved.missed=false;R.save();refreshReturn();
 if(layer.open)close(()=>switchScene('cabin',{replay:true}));
 else switchScene('cabin',{replay:true})
}
$('#rCatchup').onclick=()=>{
 if(switching||!saved.missed||layer.open||R.instant()<arrive)return;
 if(screen==='pier')return replay();
 saved.missed=false;data.ticket=true;saved.checked=true;
 R.mark('printer');refreshReturn();
 if(screen==='cabin')startTrip('replay');
 else switchScene('cabin',{boarded:true,replay:true,express:true})
};
$('#rMissClose').onclick=()=>{
 saved.missed=false;R.save();refreshReturn();
 $(active?'#rAction':data.ticket?'#onward':'#collect').focus({preventScroll:true})
};
function offer(){
 const b=$('#onward');b.innerHTML=icon('door')+label()+'　›'
 if(!data.ticket||!R.ticketReady||active)return;
 const resume=saved.active&&saved.place;
 if(!primed){
  primed=true;prepare('platform');
  if(resume&&Object.prototype.hasOwnProperty.call(rooms,resume))setTimeout(()=>{if(!active&&!layer.open)open()},180)
 }
}
function label(){
 if(saved.delayed&&saved.started)return '继续重温旅程';
 if(saved.arrived)return '回到接站的地方';
 return saved.checked?'回到靠窗席':'推开月牙门'
}
function savePlace(){
 saved.active=active;
 if(active)saved.place=screen;
 R.save()
}
const pixel=()=>performance.now();
function elapsed(){
 if(!ride)return null;
 if(ride.kind==='live')return cap((R.instant()-depart)/1000,0,60)
 return cap(((ride.paused??pixel())-ride.start)/1000,0,60)
}
function onHold(){
 if(ride&&ride.kind!=='live'&&ride.paused==null)ride.paused=pixel()
}
function resumeRide(){
 if(!ride||ride.paused==null||layer.open||document.hidden||!active)return
 ride.start+=pixel()-ride.paused;ride.paused=null
}
function showHint(content='',ms=3300,kind=''){
 clearTimeout(captionTimer);clearTimeout(vanish);
 root.classList.toggle('reading',kind==='lyric'&&!!content);
 const el=$('#rLine');el.hidden=!content;el.textContent=content;el.className=kind;
 if(!content)return;
 requestAnimationFrame(()=>el.classList.add('in'))
 captionTimer=setTimeout(()=>{el.classList.remove('in');root.classList.remove('reading');vanish=setTimeout(()=>{el.hidden=true},350)},ms)
}
function trans(ms){return new Promise(ok=>setTimeout(ok,R.isReduced?38:ms))}
function changeQuiet(x){
 still=x;$('#rRestore').hidden=!x;root.classList.toggle('silent',x);refreshReturn()
 for(const i of ['.r-bar','.r-bottom','#rSpots','#rSkip'])$(i).inert=x;
 sizeView()
}
function room(){return rooms[screen]}
const rail=$('#rRail');
const lens=new Panorama(stage,world,rail,{
 point:i=>room().views[i][2]==='beacon'?beaconX:room().views[i][2]==='greeting'?greetingCenter():room().views[i][1],
 enabled:()=>active&&!switching&&!layer.open,exclude:'#rSkip,#rRestore,#rMiss',
 reduced:()=>R.isReduced,start:bump,move:()=>showHint(),
 paint(cam){
  focusX=cam.x;scale=cam.scale;
  // A small cinematic fade leaves the incoming light clear of the caption.
  const gap=screen==='pier'?Math.round(Math.max(0,height-941*scale)):0;
  if(gap!==matte){
   matte=gap;stage.style.setProperty('--matte',gap+'px');
   stage.classList.toggle('framed',gap>0)
  }
 }
});
let wingScene='',beaconX=1251,matte=0;
const fly=(x,ms,idx)=>lens.fly(x,ms,1,470.5,idx);
function panorama(wide){
 const wing=$('#rWing');
 const key=wide?(room()===sharedSeat?'mate':screen):'';
 if(key!==wingScene){
  wingScene=key;world.classList.remove('expanded');
  if(key){
   wing.onload=()=>{if(wingScene===key&&wing.naturalWidth){
     world.classList.add('expanded');sizeView()
   }};
   wing.onerror=()=>{if(wingScene===key){world.classList.remove('expanded');sizeView()}};
   wing.src=file('pan-'+key);
  }
 }
}
function sizeView(first=false){
 if(!active||!screen)return;
 ({width,height}=stage.getBoundingClientRect());if(!width||!height)return;
 // Keep the whole bench, sign and lamp in the same frame on tall phones.
 const fit=screen==='pier'&&!still?Math.min(height/941,Math.max(width/668,height/1127)):height/941;
 const wide=width>fit*1672;
 world.classList.toggle('wide',wide);panorama(wide);
 const extra=wide&&world.classList.contains('expanded');
 const left=extra?(screen==='platform'?-555:screen==='pier'?-530:-526):0;
 const span=extra?2823:1672;
 stage.classList.toggle('full',width<=fit*span);
 const initial=wide?836:room().views[screen==='cabin'?1:0][1];
 lens.layout(width,height,extra?Math.max(fit,width/span):fit,left,left+span,first===true?initial:null)
}
function indicate(id){
 const b=$('[data-rhit="'+id+'"]');if(!b)return;
 b.classList.add('called');setTimeout(()=>b.classList.remove('called'),1900)
}
function bump(){lastTouch=pixel()}
function sameScene(id){return active&&!switching&&screen===id}
function greetingCenter(){
 // A narrow phone needs both the painted sun and the hanging lamp in frame.
 // The destination always rests at 1×, even if the old view was zoomed or rotated.
 return saved.sun?cap(1300-lens.width/(2*lens.fit),1018,1106):991
}
function wireView(replayAt=null){
 const cfg=room(),spots=cfg.spots.concat(N.extra(screen));
 N.settle(screen,replayAt);
 $('#rName').textContent=cfg.title;$('#rCode').textContent=cfg.mark;$('#rArt').alt=cfg.legend;
 $('#rRail').innerHTML=cfg.views.map(([name],i)=>`<button data-view="${i}"><i></i>${name}</button>`).join('')
 for(const el of all('#rRail button'))el.onclick=async()=>{
  if(switching)return;
  bump();showHint();const i=+el.dataset.view, [,,id]=cfg.views[i];
  if(!lens.moving&&i===lens.lock)return engage(id)
  sound('tap');if(await lens.focus(i,685)){indicate(id);if(id==='spark')lightSky(388,200)}
 }
 $('#rSpots').innerHTML=spots.map(([id,copy,x,y,w,h,px,py,plain],i)=>`<button aria-label="${copy}" class="hot ${plain?'r-plain':''}" data-rhit="${id}" style="left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px;--x:${px-x+w/2}px;--y:${py-y+h/2}px;--delay:${-i*.49}s"><span class="pin"><small>${copy}</small></span></button>`).join('')
 sunHit=$('[data-rhit=sun]');beaconHit=$('[data-rhit=beacon]');
 for(const el of all('#rSpots button')){
   el.onclick=e=>{
    if(e.detail&&!R.isReduced&&(el===sunHit||el===beaconHit)){
     const [x,y]=el===sunHit?FX.spot():FX.beacon();
     if(window.RailScenery?.covered(x,y,drawnTime,world.classList.contains('expanded')))return
    }
    engage(el.dataset.rhit)
   };
   el.onfocus=()=>{if(el.matches(':focus-visible')&&!switching){const id=el.dataset.rhit,x=id==='beacon'?beaconX:id==='sun'?FX.spot()[0]:spots.find(p=>p[0]===id)[2];if(Math.abs(focusX-x)*scale>width/2-45)fly(x,425)}}
 }
 sizeView(true);N.starStatus()
}

stage.addEventListener('click',e=>{
 if(!sameScene('pier')||still||e.target.closest('button'))return;
 const b=world.getBoundingClientRect();const x=(e.clientX-b.left)/scale,y=(e.clientY-b.top)/scale
 if(x<760&&y<530)lightSky(x,y)
 else if(x>720&&x<1280)engage('greeting')
 else lightSky()
})
// Focus restoration after a modal must not scroll the 1672 × 941 scene on older WebKit.
if(!CSS.supports('overflow','clip'))stage.addEventListener('scroll',()=>{stage.scrollTop=stage.scrollLeft=0},{passive:true})
new ResizeObserver(sizeView).observe(stage)
function videoShouldPlay(){return active&&screen==='cabin'&&!layer.open&&ride?.paused==null&&!document.hidden&&!R.isReduced&&!pendingArrival}
function fallbackMotion(){if(videoShouldPlay()&&!movie.classList.contains('moving'))glass.classList.add('drift')}
function videoStalled(){if(!videoShouldPlay())return;movie.classList.remove('moving');fallbackMotion()}
function preloadMovie(){
 if(R.isReduced)return;
 window.RailScenery?.prepare();
 if(movie.getAttribute('src'))return;
 movie.muted=true;movie.preload='auto';movie.src=SRC+'tide-1.mp4'
}
function videoUpdate(){
 if(!videoShouldPlay()){movie.pause();glass.classList.remove('drift');return}
 preloadMovie()
 if(movie.error){fallbackMotion();return}
 if(movie.paused&&!videoPromise){
   videoPromise=true;movie.muted=true;
   movie.play().catch(()=>{movie.classList.remove('moving');fallbackMotion()}).finally(()=>{videoPromise=false})
   setTimeout(fallbackMotion,2600)
 }
}
movie.addEventListener('playing',()=>{
 if(!videoShouldPlay()){movie.pause();return}
 movie.classList.add('moving');glass.classList.remove('drift')
})
movie.addEventListener('error',videoStalled)
movie.addEventListener('waiting',()=>{
 const at=movie.currentTime;
 setTimeout(()=>{if(movie.readyState<3&&movie.currentTime===at)videoStalled()},1800)
})
function offerFailure(id){
 showHint('画面正在路上，点这里重新加载。',60000)
 const el=$('#rLine');root.classList.add('load-error');el.style.pointerEvents='auto'
 el.onclick=()=>{
  el.onclick=null;el.style.removeProperty('pointer-events');root.classList.remove('load-error')
  prepare(id).then(img=>{if(!sameScene(id))return;if(img){$('#rArt').src=img.src;showHint()}else offerFailure(id)})
 }
}
async function switchScene(id,opts={}){
 if(switching)return;
 switching=true;const rev=++sceneGen;lastTick='';lastNum='';lastHint=-1;lens.reset();
 curtain.classList.toggle('arrival',!!opts.midnight);
 $('#rMiss').hidden=true;
 const dest=id==='home'?'':id;
 const joiningLive=dest==='cabin'&&!R.test&&!opts.replay&&!saved.arrived&&!saved.delayed&&R.instant()<arrive
 const viewName=dest==='pier'&&R.isReduced?'holiday':dest==='cabin'&&hasSister()?'mate':dest;
 const load=dest?prepare(viewName):null;
 if(still)changeQuiet(false);
 const [title,code]=meta[id];
 $('#rStop').textContent=title;$('#rShort').textContent=code;
 curtain.hidden=false;void curtain.offsetWidth;curtain.classList.add('in');showHint();
 if(!opts.silent)sound(id==='pier'?'bell':'paper');
 await trans(opts.express?206:opts.midnight?365:488);if(rev!==sceneGen)return
 $('#rYear').hidden=true;root.classList.remove('at-zero');$('#rAction').disabled=false;
 cancelAnimationFrame(timer);FX.clear();
 const wasActive=active;active=!!dest;
 if(!active){
  if(ride&&ride.kind!=='live'){saved.offset=pendingArrival?0:elapsed();saved.delayed=true}
  muteTracks();movie.pause();movie.classList.remove('moving');
  root.hidden=true;pendingArrival=false;ride=null;screen='';savePlace();
  R.changeSet(false);bump()
 }else{
  if(!wasActive)R.changeSet(true)
  screen=dest;lastFx=-1;followSign=false;litThisStop=false;receivedAt=-10;
  readHere=id==='pier'&&!!opts.restore&&!!saved.letter;
  rooms.cabin=hasSister()?sharedSeat:seat;
  awaitingStart=joiningLive;
  if(id!=='cabin'){ride=null;quietCue();pendingArrival=false}
  const art=$('#rArt');root.hidden=false;root.dataset.place=id;root.classList.remove('load-error');
  $('#rLine').onclick=null;$('#rLine').style.removeProperty('pointer-events');
  root.style.setProperty('--vista','url("'+file(viewName)+'")');
  art.src=file(viewName);$('#glassView').hidden=id!=='cabin';
  if(id!=='cabin'){movie.pause();movie.classList.remove('moving')}
  $('#rCount').hidden=true;$('#rSkip').hidden=true;$('#rMeter').hidden=true;
  beaconX=1251;
  if(id==='pier'){if(R.test)R.cue(arrive);saved.arrived=true;saved.delayed=false;saved.offset=0;delete saved.leftAt}
  if(id==='cabin'&&opts.boarded){saved.checked=true;saved.started=saved.started||false}
  if(id==='platform'){prepare('pass');prepare(hasSister()?'mate':'cabin')}
  if(id==='cabin'){preloadMovie();prepare('rose');prepare('pier')}
  if(id==='pier')prepare('holiday')
  const replayAt=opts.replay?0:saved.delayed?cap(saved.offset||0,0,59):null;
  audioUICheck();wireView(replayAt);savePlace();startedAt=pixel();nowT=0;lastBoom=-3;
  root.classList.remove('dimmed')
  activeSound()&&audioWake();
  await Promise.race([load,sleep(1800)]);
  if(rev!==sceneGen)return
  startedAt=pixel();soundClock=-1;lastWheel=0;pendingArrival=false
  syncTime();videoUpdate();cancelAnimationFrame(timer);draw(pixel())
 }
 await trans(opts.express?175:opts.midnight?148:dest?690:180);
 curtain.classList.remove('in');
 if(active){$('#rName').focus({preventScroll:true});lastTouch=0}
 await trans(460);curtain.hidden=true;switching=false;refreshReturn();
 if(!active){
  checkReturn(R.instant());
  if($('#onward').hidden===false)$('#onward').focus({preventScroll:true});
  return
 }
 load.then(async img=>{
  if(img||!sameScene(dest)||rev!==sceneGen)return;
  if(viewName!==dest&&await prepare(dest)){
    if(sameScene(dest)&&rev===sceneGen){
      $('#rArt').src=file(dest);
      if(dest==='cabin'){rooms.cabin=seat;wireView(ride?.kind==='replay'?elapsed():null)}
    }
    return
  }
  if(sameScene(dest)&&rev===sceneGen)offerFailure(dest)
 })
 if(id==='platform'){
  checkReturn(R.instant());
  showHint('BC-1231 次列车即将出发。\n本次旅程，跨越两个年份。',4400);
  setTimeout(()=>{if(rev===sceneGen&&sameScene(id)&&!lastTouch&&!layer.open&&!still)indicate('gate')},2600)
 }else if(id==='cabin'){
  if(opts.replay)startTrip('replay')
  else if(saved.delayed){startTrip('replay',cap(saved.offset||0,0,59))}
  else if(!R.test&&(saved.started||awaitingStart)&&!saved.arrived&&R.instant()>=arrive){missed();completeTrip()}
  else if(!R.test&&R.instant()>=depart&&R.instant()<arrive&&!saved.arrived)startTrip('live')
  else showHint(R.instant()>=arrive?'这一分钟替主包留着，随时可以出发。':'靠窗的位置，果然留着。',3450)
 }else{
  if(!opts.restore)showHint('主包，新年快乐。',3520,'lyric')
  if(opts.restore){
   lens.fly(greetingCenter(),0);
   if(saved.sun&&saved.letter){litThisStop=true;$('#travelGoods').classList.add('lampLit')}
  }
  else if(!R.isReduced){
    setTimeout(()=>{if(rev===sceneGen&&sameScene(id)&&!lastTouch&&!layer.open&&!still&&!litThisStop&&!saved.missed)showHint('轻点夜空，再放一朵烟花。',2900)},4030)
  }
 }
 syncTime()
}
function open(){
 if(active||switching||!data.ticket||!R.ticketReady)return
 const interrupted=saved.checked&&!saved.arrived&&!saved.delayed&&R.instant()>=arrive&&
  (saved.started||saved.leftAt>0||saved.active&&saved.place==='cabin');
 if(interrupted)missed();
 const dest=saved.delayed?'cabin':saved.arrived||interrupted?'pier':saved.checked?'cabin':'platform'
 const enter=()=>switchScene(dest,{restore:!!saved.arrived&&dest==='pier'})
 if(layer.open)close(enter);else enter()
}
function back(){if(!active||switching||ride?.chimed)return;switchScene('home')}
function setCTA(text,fn,sub,detail,arrow=true){
 const el=$('#rAction');
 if(el.dataset.caption!==text){el.innerHTML=text+(arrow?icon('right'):'');el.dataset.caption=text}
 el.onclick=fn;
 if($('#rBookTitle').textContent!==sub)$('#rBookTitle').textContent=sub
 if($('#rBookLine').textContent!==detail)$('#rBookLine').textContent=detail
}
function startTrip(kind,at=0){
 if(!sameScene('cabin')||ride)return
 if(R.test)R.cue(depart+at*1000);
 saved.started=true;saved.delayed=kind!=='live';saved.offset=at;
 if(kind==='live'&&R.instant()>=depart+10000)saved.missed=true;
 if(kind!=='live')saved.missed=false;
 delete saved.leftAt;R.save();
 lastTick='';lastHint=at?Math.floor(at): -1;
 pendingArrival=false;ride={kind,start:pixel()-at*1000,paused:null};awaitingStart=false;lastTouch=0;
 audioWake();videoUpdate();if(elapsed()<5)whistle();
 if(elapsed()<3&&!layer.open)showHint('2026 年的最后一分钟，出发啦。',3950,'lyric')
 syncTime()
}
function skipToTen(){
 if(!ride||ride.kind==='live'||elapsed()>=50)return;
 if(R.test)R.cue(depart+50000);
 ride.start=pixel()-50000;lastHint=49;lastTick='';
 showHint();musicSync();syncTime()
}
function completeTrip(){
 if(screen!=='cabin'||switching)return
 if(layer.open||document.hidden||lens.held){pendingArrival=true;quietCue();movie.pause();return}
 pendingArrival=false;quietCue()
 switchScene('pier',{midnight:!!ride?.chimed,silent:!!ride?.chimed})
}
// Place the first bloom on the calibrated clock boundary. No fetch, timer,
// texture decode or curtain may run between the last digit and that frame.
function lastBeat(){
 if(!ride||ride.chimed)return;
 const late=ride.kind==='live'&&R.instant()-arrive>1300;
 if(late||layer.open||document.hidden){
  if(ride.kind==='live')missed();
  completeTrip();return
 }
 ride.chimed=true;ride.chimeAt=pixel();paintAt=-1000;
 quietCue();showHint();sound('bell');
 if(!R.isReduced)fireworksAudio();
 $('#rCount').hidden=true;$('#rYear').hidden=false;
 $('#rSkip').hidden=true;$('#rAction').disabled=true;
 root.classList.add('at-zero');lastTick=''
}
function stampTime(){
 if(!ride)return null;
 return ride.chimed?(pixel()-ride.chimeAt)/1000:elapsed()-60
}
function checkOpen(){if(saved.checked)enterSeat();else punch()}
function enterSeat(){
 if(layer.open)close(()=>switchScene('cabin',{boarded:true}))
 else switchScene('cabin',{boarded:true})
}
function rideAction(){
 if(ride)return sendLight()
 if(!R.test&&R.instant()<depart&&!saved.arrived)return schedule()
 startTrip('replay')
}
function timing(){
 if(!ride)return R.test&&screen==='cabin'?depart-1000:R.instant()
 return ride.kind==='live'?R.instant():depart+elapsed()*1000
}
function syncTime(){
 if(!active)return
 const value=elapsed(),local=timing(),timerKey=[Math.floor(local/1000),screen,!!ride,Math.floor(value??0),saved.sun,saved.checked,saved.letter,!!layer.open].join('|')
 if(timerKey===lastTick)return;lastTick=timerKey
 const pct=cap((value??0)/60),near=ride&&value>=50;
 const left=Math.max(0,60-Math.floor(value??0))
 const a=parts(8,local),b=parts(9,local);
 $('#rGz').textContent=ride?a.time:a.hm;$('#rJp').textContent=ride?b.time:b.hm
 $('#rTimes').setAttribute('aria-label','查看时刻表。广州 '+a.time+'，东京 '+b.time);
 const out=$('#rCount')
 $('#rMeter').hidden=!ride;$('#rMeter').style.setProperty('--time',pct)
 $('#rSkip').hidden=!ride||ride.kind==='live'||value>=49
 if(near&&left>0&&!layer.open){
   if(lastNum!==left||out.hidden){lastNum=left;out.hidden=false;out.innerHTML='<small>距广州新年</small><i>'+left+'</i>';
    if(!still&&left>1)sound('tap')}
 }else out.hidden=true
 const mark=R.test?'预演 · ':ride?.kind==='replay'?'回看 · ':''
 if(screen==='platform'){
  checkReturn(local);
  const left=depart-local;
  const note=left<=60000&&left>0?'还有 '+Math.ceil(left/1000)+' 秒发车':left<=0&&local<arrive?'列车已出发 · 01 号':local>=arrive?'这趟车可以重温':'23:59 发车　·　01 号';
  setCTA(saved.checked?'回到车厢':'检票上车',checkOpen,'BC-1231　广州 → 东京',note)
 }else if(screen==='cabin'){
  if(ride?.chimed){
   setCTA('新年快乐',null,'01 号靠窗席','广州 · 新年第一秒',false)
  }else if(ride){
   setCTA(saved.sun?'再点一下':'轻点小太阳',sendLight,'01 号靠窗席',mark+'距新年 '+String(left).padStart(2,'0')+' 秒',false)
  }else if(R.test){
   setCTA('鸣笛发车',rideAction,'01 号靠窗席','预演 · 坐好后发车')
  }else if(local>=arrive||saved.arrived){
   setCTA('重温跨年',rideAction,'01 号靠窗席','走过最后一分钟')
  }else{
   const wait=Math.max(0,Math.ceil((depart-local)/1000));
   setCTA('列车时刻',schedule,'01 号靠窗席','距发车 '+Math.floor(wait/60)+' 分 '+String(wait%60).padStart(2,'0')+' 秒');
  }
 }else if(screen==='pier'){
  setCTA(readHere?'收藏这一程':followSign?'翻看接站牌':'看看接站牌',readHere?keepsake:revealSign,'新年第一站','2027.01.01 · 东京湾')
 }
}
function draw(t){
 if(!active||document.hidden)return
 timer=requestAnimationFrame(draw);
 nowT=(t-startedAt)*.001;
 if(screen==='cabin'&&!switching){
  if(!ride&&awaitingStart&&R.instant()>=depart){
   if(R.instant()<arrive)startTrip('live');
   else{missed();pendingArrival=true}
  }
  if(ride&&!ride.chimed&&!pendingArrival&&elapsed()>=60)lastBeat();
  if(switching)return;
  if((pendingArrival||ride?.chimed&&stampTime()>=(R.isReduced?.44:1.12))&&!layer.open&&!lens.held){completeTrip();if(switching)return}
 }
 syncTime()
 const value=elapsed();
 if(ride&&!switching&&!pendingArrival&&!ride.chimed){
  N.onRoad(value);
  const phase=Math.floor(value);
  if(phase!==lastHint){
    lastHint=phase;
    if(!layer.open&&!still){
     // Leave the passing train and the countdown free of automatic subtitles.
     const idle=pixel()-lastTouch>3900;
     if(phase===10&&idle)showHint('原来坐这一边，真的能看见海。',3900,'lyric');
     if(phase===25&&activeSound()&&!R.isReduced)R.rustle(3.35,.093,0,560,165);
     if(phase===30&&idle)showHint('明年的这个时候，会在哪里呢？',4100,'lyric');
     if(phase===40&&idle)showHint('还有好多地方，等着你去看看。',3900,'lyric');
     if(phase===49)showHint()
    }
    if(phase%5===0&&ride.kind!=='live'){saved.offset=phase;R.save()}
   }
   wheel(nowT,value)
 }
 if(screen==='pier'&&!switching&&!layer.open&&!lens.moving&&!lens.held)watchBench();
 if(!R.isReduced&&t-paintAt>(layer.open?126:lens.moving||lens.held||screen==='pier'||screen==='cabin'&&ride&&(value<52||value>58.9)?14:30)){
   paintAt=t;FX.render(screen,nowT,value,{fallback:!movie.classList.contains('moving'),badge:nowT<lastFx,boom:fireworksAudio,wide:world.classList.contains('expanded'),x:focusX,y:lens.y,burst:stampTime(),view:width/scale,budget:width/lens.fit,density:scale*(window.devicePixelRatio||1)})
   if(screen==='cabin'){
    drawnTime=value;
    const [x,y]=FX.spot(),[bx,by]=FX.beacon();
    if(sunHit)sunHit.style.transform='translate3d('+(x-754).toFixed(2)+'px,'+(y-400).toFixed(2)+'px,0)';
    if(beaconHit)beaconHit.style.transform='translate3d('+(bx-1241).toFixed(2)+'px,'+(by-257).toFixed(2)+'px,0)';
    if(beaconX!==bx){beaconX=bx;if(lens.lock===2)lens.follow();else if(lens.free)lens.track()}
   }
 }
}

// Overlays never discard an open note when the real clock crosses midnight.
function overlay(type,html){
 if(!active||switching)return;
 showHint();onHold();quietCue();present(type,html);refreshReturn();videoUpdate();lastTick='';
 if(ambience&&synth())ambience.gain.setTargetAtTime(.012,R.context.currentTime,.17)
}
function afterReading(){
 if(!active||layer.open)return;
 resumeRide();lastTick='';videoUpdate();audioWake();refreshReturn()
 if(pendingArrival)completeTrip()
}
layer.addEventListener('close',afterReading)
const headline=(id,title)=>head(id,title)
function schedule(){
 if(!active||switching||ride?.chimed)return
 const time=timing(),a=parts(8,time),b=parts(9,time);
 const foot=R.test?(screen==='pier'?'已经到站，可以随时重温旅程。':ride?'预演已暂停，合上时刻表后继续。':'预演中，坐好后点「鸣笛发车」。'):ride?.kind==='replay'||saved.arrived?'这是已经走过的那一分钟，可以随时重温。':time<depart?'可以先上车等候。广州时间 23:59 准时发车。':time>=arrive?'错过了发车也没关系，这一分钟替主包留着。':'列车正在驶向新年。';
 overlay('railTime',`${headline('BC-1231　·　TIMETABLE','跨年的最后一班车')}
 <p class="sub">广州 ${a.hm}　·　东京 ${b.hm}</p>
 <ol class="timetable">${[['23:00','东京零点，车票寄到广州'],['23:59','广州出发，驶过月光海岸'],['00:00','广州跨年，东京湾有人接站']].map(([t,x],i)=>`<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol>
 <p class="fine">时刻表均为广州时间。${foot}</p>
 <div class="row"><button id="rScheduleHome" class="ghost">回咖啡店</button><button class="gold" id="rNext">${screen==='platform'?'检票上车':screen==='pier'?'重温旅程':'回到座位'}</button></div>`);
 $('#rScheduleHome').onclick=()=>close(back)
 $('#rNext').onclick=()=>{if(screen==='platform')checkOpen();else if(screen==='pier')replay();else close()}
}
async function punch(){
 if(gateBusy||!sameScene('platform'))return;
 lens.stop();
 overlay('railGate',`${headline('PLATFORM 01　·　BC-1231','月牙检票口')}
 <p class="sub" id="gateTip">把车票向上推，送进黄铜色的窄缝。</p>
 <div id="gate"><img class="faceplate" alt="带月牙的黄铜检票口" src="${file('pass')}">
 <div class="feeder"><button id="validate" aria-label="向上推或点一下检票" disabled>
 <img id="passCard" alt="广州至东京，主包的 01 号靠窗席"><span class="admit">已检票<small>12.31</small></span></button></div></div>
 <button id="checkIn" class="gold" disabled>${icon('ticket')}检票上车</button>`)
 const el=$('#validate'),tip=$('#gateTip'),btn=$('#checkIn'),card=await J.ticket()
 if(!openPage('railGate')||!el.isConnected)return
 $('#passCard').src=card.front;btn.disabled=false;el.disabled=false;
 let start=null,d=0,block=false;
 async function inspect(){
  if(gateBusy||!openPage('railGate'))return;
  gateBusy=true;start=null;el.disabled=true;btn.disabled=true;
  $('#gate').classList.add('stamping');tip.textContent='车票正在穿过检票口……';sound('paper')
  await sleep(quietTime(562));saved.checked=true;savePlace()
  if(openPage('railGate')&&el.isConnected){
   sound('stamp');tip.textContent='乘客主包，欢迎上车。祝你接下来的一年，旅途愉快。';btn.textContent='前往 01 号靠窗席'
  }
  await sleep(quietTime(1860));gateBusy=false;
  if(openPage('railGate')&&el.isConnected)enterSeat()
 }
 btn.onclick=inspect;
 el.onpointerdown=e=>{if(!e.isPrimary||gateBusy)return;d=0;block=false;start=e.clientY;el.classList.add('pulling');el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
  if(start===null||gateBusy)return;
  d=cap(start-e.clientY,0,el.clientHeight*.8)
  el.style.setProperty('--insert',-d+'px')
 }
 function cancel(){start=null;el.classList.remove('pulling');el.style.setProperty('--insert','0px')}
 el.onpointercancel=cancel;
 el.onpointerup=()=>{
  if(start===null)return;
  block=d>6;start=null;el.classList.remove('pulling')
  if(d>Math.min(44,el.clientHeight*.22)||d<6)inspect()
  else cancel()
 }
 el.onclick=e=>{if(!e.detail||!block)inspect()}
}
function bag(){
 overlay('railBag',headline('LEFT LUGGAGE　·　01','带去明年的行李')+
   N.bagBody(screen)+
   '<p class="fine">'+(saved.rose?'行李牌的背面，多了一颗金色小太阳。':'那条粉色丝带下，挂着一枚小太阳。')+'</p>'+
   '<div class="row">'+(!ride&&screen!=='pier'?'<button id="rPack" class="ghost">换件行李</button>':'')+'<button data-dismiss class="gold">收好啦</button></div>');
 if($('#rPack'))$('#rPack').onclick=()=>close(async()=>{await switchScene('home');if(!active&&!layer.open)R.trigger('pack')});
 for(const b of all('[data-charm]'))b.onclick=()=>{
   const i=Number(b.dataset.charm);
   if(i===3)return film();
   if(i===6)return route();
   if(i===2)return dessert();
   close(()=>{
    if(screen==='pier'){
     if(i===0)return greetLamb();
     if(i===5)return fourLeaves();
     if(i===1){lens.focus(3,730);showHint('月亮先到了，悄悄挂在站牌上。',3300,'lyric');return}
     showHint(i===4?'熊妹醒啦，赶上了新年的第一场烟花。':'三颗星光，一颗都没落下。',3800,'lyric');return
    }
    if(i===0){sound('glass');showHint('听，小羊的铃铛响了。它也想去看烟花。',3180,'lyric');return}
    if(i===4){lens.focus(3,733);engage('sister');return}
    if(i===1){lens.focus(1,720);sendLight();return}
    lens.fly(i===7?821:566,705);engage(i===7?'bottle':'goodLuck')
   })
 }
}
function route(){
 if(!N.has(6))return;
 sound('paper');overlay('railRoute',N.mapBody(screen));
 $('#mapPlans').onclick=()=>TravelList.open(route,true)
}
function film(){
 if(!N.has(3))return;
 overlay('railPhoto',N.filmBody(screen));N.develop(screen,prepare)
}
async function fourLeaves(){
 if(!sameScene('pier'))return;
 if(await lens.focus(1,822)&&sameScene('pier')&&!layer.open){
  if(!R.isReduced)FX.lucky(nowT);
  showHint('第四片叶子，是明年送来的好运。',3370,'lyric')
 }
}
function greetLamb(){
 if(!N.has(0)||screen!=='pier')return;
 N.lamb();sound('glass');
 if(!R.isReduced){
  FX.chime(nowT);
  $('#travelLamb .charm')?.animate([{rotate:'0deg'},{rotate:'-7deg',offset:.27},{rotate:'4deg',offset:.62},{rotate:'0deg'}],{duration:620,easing:'ease-in-out'})
 }
 if(Math.abs(840-focusX)>lens.half*.74)lens.fly(915,625);
 showHint('叮铃！主包的本命年，先收下一点好运。',3400,'lyric')
}
function lightUp(){
 litThisStop=true;receivedAt=nowT;
 $('#travelGoods').classList.add('lampLit');
 if(!R.isReduced)FX.receive(nowT);
 if(!still){
  sound('glass');
  showHint(homeLine,4140,'lyric')
 }
}
function watchBench(){
 const inView=(x,y)=>Math.abs(x-focusX)<lens.half-6&&Math.abs(y-lens.y)<height/scale*.5-6;
 if(N.has(0)&&inView(840,747)&&N.lamb())FX.chime(nowT);
 if(!saved.sun||litThisStop||followSign||still)return;
 if(!inView(1258,103)||!inView(1134,654))return;
 if(nowT<4.9&&!lastTouch)return;
 lightUp()
}
function dessert(){
 const first=!saved.rose;
 overlay('railRose',`${headline('WINDOW SEAT　·　01','给主包留的玫瑰慕斯')}
 <button id="roseDetail" class="${first?'':'tasted'} ${N.has(2)?'with-fruit':''}" aria-label="尝一口玫瑰慕斯"><img src="${file('rose')}" alt="玫瑰慕斯里藏着酸甜的覆盆子，盘里还有一枚金色小太阳。"></button>
 <p class="rail-msg" id="roseText">${first?(N.has(2)?'行李里的草莓，给玫瑰慕斯添了一点酸甜。':'玫瑰的香气，下面还藏着一点酸。'):'是覆盆子夹心。盘底还藏了一颗小太阳。'}</p>
 <button class="gold" id="taste">${first?'尝一口':'收好小太阳'}</button>`)
 function taste(){
  if(saved.rose){close(()=>showHint('把小太阳放进了行李箱。',3100));return}
  sound('glass');$('#roseDetail').classList.add('tasted')
  saved.rose=true;savePlace();$('#roseText').textContent='果然是酸酸甜甜的覆盆子。盘底还藏了一颗小太阳。';
  $('#taste').textContent='收好小太阳'
 }
 $('#roseDetail').onclick=$('#taste').onclick=taste
}
function littleLetter(){
 sound('paper')
 overlay('railDesk',`${headline('01　·　BY THE WINDOW','甜点旁边的小卡')}
 <div class="train-letter"><p>主包，上车啦？</p><p>玫瑰慕斯在桌上，毯子在手边。</p><p>这趟车只有一分钟，记得多看看窗外。</p><p>对了，下车的时候往长椅那边看。</p><p>我举了块挺大的牌子，应该很好认。</p></div>
  <button class="gold" id="rMoon">看看窗外</button>`);
 $('#rMoon').onclick=()=>close(()=>{lens.focus(1,960);sendLight()})
}
function sendLight(event){
 if(!sameScene('cabin')||layer.open||ride?.chimed)return
 bump();
 if(event&&Math.abs(focusX-FX.spot()[0])>width*.44/scale)lens.focus(1,740)
 FX.send(nowT);sound('glass');
 const copy=saved.sun?'跑得还挺快。':'小太阳也搭上了这趟车。';
 saved.sun=true;savePlace();showHint(copy,3930,'lyric')
}
function lightSky(x=330+Math.random()*300,y=114+Math.random()*150){
 if(!sameScene('pier')||layer.open)return
 bump();showHint();
 if(R.isReduced){showHint('新年第一朵烟花，送给主包。',3300);return}
 if(x>focusX+lens.half||x<focusX-lens.half)x=cap(focusX,48,707)
 FX.fire(x,y,nowT,true);
}
function engage(id){
 if(switching||layer.open||still||!active||ride?.chimed)return
 bump()
 switch(id){
 case 'badge':
  lastFx=nowT+2.8;whistle(true);showHint('BC-1231。月牙亮了，列车也醒了。',3300);break
 case 'gate':sound('tap');checkOpen();break
 case 'board':schedule();break
 case 'case':case 'arrivalCase':sound('paper');bag();break;
 case 'beaconHome':lightUp();break;
 case 'lamb':greetLamb();break;
 case 'route':route();break;
 case 'film':film();break;
 case 'bottle':
   FX.jar(nowT);sound('glass');
   showHint(['瓶子里，给三颗星星留了位置。','第一颗星星，来自月光海岸。','两颗星了，再等等最后一颗。','三颗星光，够照亮一小片夜空了。'][N.count()],3290,'lyric');break;
 case 'goodLuck':
   FX.luck(nowT);sound('glass');showHint('四叶草约好了，在东京湾的夜空碰面。',3600,'lyric');break
 case 'sister':{
  const b=$('[data-rhit=sister]');
  b.classList.remove('tucked');void b.offsetWidth;b.classList.add('tucked');
  FX.tuck(nowT);sound('glass');showHint('给熊妹掖好毯子。她已经睡着啦。',3650,'lyric');break
 }
 case 'lamp':
  root.classList.toggle('dimmed');sound('tap');showHint(root.classList.contains('dimmed')?'灯调暗了，海上的光更清楚了。':'灯亮啦。');break
 case 'moon':case 'sun':sendLight();break
 case 'smallNote':littleLetter();break
 case 'beacon':whistle(true);showHint('灯塔把远处的海岸，照给夜车看。');break
 case 'rose':dessert();break
 case 'spark':case 'tower':lightSky(id==='tower'?233:489,164);break
 case 'mark':keepsake();break
 case 'greeting':if(saved.sun&&!litThisStop||followSign)revealSign();else letter();break
 }
}
async function revealSign(){
 if(!sameScene('pier')||layer.open)return;
 if(followSign){followSign=false;lastTick='';return letter()}
 bump();showHint();
 const rev=sceneGen,center=greetingCenter();
 followSign=true;lastTick='';
 const travel=Math.abs(focusX-center)*scale>width*.27||lens.zoom>1.08||
   saved.sun&&Math.abs(focusX-1258)>lens.half-35;
 if(travel&&!await fly(center,1160,2)){followSign=false;lastTick='';return}
 if(!followSign||rev!==sceneGen||!sameScene('pier')||layer.open)return;
 if(N.has(0)&&N.lamb())FX.chime(nowT);
 if(saved.sun&&!litThisStop)lightUp();
 else if(saved.sun&&nowT-receivedAt<3.65)showHint(homeLine,Math.max(900,Math.round(4040-(nowT-receivedAt)*1000)),'lyric');
 const touch=lastTouch;
 const delay=saved.sun&&nowT-receivedAt<3.65?Math.max(650,(3.8-nowT+receivedAt)*1000):N.has(0)&&travel?1480:travel?570:0;
 if(delay)await sleep(R.isReduced?Math.min(delay,1380):delay);
 if(!followSign||rev!==sceneGen)return;
 followSign=false;lastTick='';
 if(!sameScene('pier')||layer.open||lastTouch!==touch||still)return;
 letter()
}
function letter(){
 if(!sameScene('pier'))return
 bump();lens.stop();followSign=false;
 sound('paper');readHere=true;saved.letter=true;savePlace();lastTick='';
 overlay('railLetter',`${headline('TOKYO BAY　·　2027','接站牌的背面')}
 <div class="train-letter" tabindex="0" role="region" aria-label="接站牌背面的信，可上下滑动阅读">
   <p>主包，新年快乐！！</p>
   <p>说好先来明年探探路的，结果我也就比你早到了一个小时。</p>
   <p>要问我 2027 年怎么样，我还真说不准。<br>不过，开头我挺喜欢的。</p>
   <p class="echo">因为接到你啦。</p>
   <p>新的一年，希望主包能多去几个一直想去的地方，多尝几家收藏了很久的小店，也能做成几件以前觉得有点困难的事情。</p>
   <p>希望今年的某一天，你站在一个特别漂亮的地方，突然想起来……</p>
   <p class="aside">「诶，去年这个时候，这里还在我的收藏夹里呢。」</p>
   <p>也希望等到年底再翻相册的时候，会发现这一年原来经历了这么多有意思的事情。</p>
   <p>对了，除了拍风景，也要记得多拍几张自己。</p>
   <p class="echo">要是哪天缺个拍照的人，叮当先报个名。</p>
   <p>2027 年，也请多多关照啦！</p>
   <p>叮当　☀</p>
  </div>
  <div class="row"><button class="ghost" id="watchSky">一起看烟花</button><button class="gold" id="keepBtn">收藏这一程</button></div>`)
 $('#keepBtn').onclick=keepsake;
 $('#watchSky').onclick=()=>close(async()=>{
  if(!sameScene('pier'))return
  if(await lens.focus(1,1530)){
    if(R.isReduced)lightSky(359,192);else FX.encore(nowT)
   }
 })
}

async function souvenir(){
 const [pic,train,lamb]=await Promise.all([prepare('holiday'),prepare('platform'),N.has(0)?prepare('lamb','art/lamb-1.webp'):null]);
 if(!pic)return null
 const w=1440,h=2020,cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d'),gold='#edc985',paper='#ffefcf',ink='#14243b';
 const cn='"Songti SC","STSong","SimSun",serif',roman='"Baskerville",Georgia,serif';
 function write(s,x,y,font,col=gold,align='center'){
  ctx.font=font;ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)
 }
 function border(x,y,w,h,col,line=2){ctx.strokeStyle=col;ctx.lineWidth=line;ctx.strokeRect(x,y,w,h)}
 const bg=ctx.createLinearGradient(40,0,1116,h);bg.addColorStop(0,'#1e3753');bg.addColorStop(.55,'#09172c');bg.addColorStop(1,'#142939')
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);border(31,31,w-62,h-62,gold,3);border(43,43,w-86,h-86,'#ba9d6c');
 write('B R E A D   C A F É',90,109,'37px '+roman,paper,'left');
 write('N E W   Y E A R   E X P R E S S',774,111,'24px '+roman);
 write('BC – 1231',1350,109,'38px '+roman,gold,'right');
 ctx.drawImage(pic,78,170,1284,723);if(lamb)N.drawLamb(ctx,lamb,78,170,1284);border(78,170,1284,723,gold,3)
 write('2 0 2 7',720,996,'80px '+roman);write('主包，新年快乐',720,1108,'600 68px '+cn,paper)
 write('愿你的 2027，有很多值得按下快门的瞬间。',720,1201,'42px '+cn);
 ctx.fillStyle=paper;ctx.fillRect(80,1301,1280,560);
 if(train)ctx.drawImage(train,55,88,775,786,109,1332,371,389)
 write('广 州　→　东 京',912,1401,'600 61px '+cn,ink);
 write('GUANGZHOU      /      TOKYO',912,1464,'29px '+roman,'#8a6234')
 write('12.31   23:59      ·      01.01   00:00',912,1555,'43px '+roman,ink);
 write('01 号靠窗席    /    广州时间',912,1617,'33px '+cn,ink)
 write('主包的跨年纪念票',912,1690,'500 37px '+cn,ink)
 ctx.beginPath();ctx.setLineDash([14,10]);ctx.moveTo(94,1745);ctx.lineTo(1345,1745);ctx.strokeStyle='#a88054';ctx.stroke()
 const pack=data.bag,items=pack.map(i=>({i,label:J.things[i][0]}));
 if(saved.rose)items.push({i:-1,label:'小太阳'});
 if(!items.length){
  write('随身行李　一张车票，和沿途的风景',720,1803,'34px '+cn,ink)
 }else{
  const [sheet,bear]=await Promise.all([
   pack.some(i=>i!==4&&i!==0)?prepare('stickers','art/souvenirs-1.webp'):null,
   hasSister()?prepare('sister','art/sister-2.webp'):null
  ]);
  // Keep printed charms in the same order as the three velvet pockets.
  const line=items.map(({i,label})=>{
   const img=i===0?lamb:i===4?bear:sheet;
   return {i,label,img,width:(img||i===-1?89:0)+34*label.length}
  });
  const total=line.reduce((sum,c)=>sum+c.width+55,185);
  let x=(w-total)/2;
  write('带去明年',x,1805,'600 34px '+cn,'#815b33','left');
  x+=185;ctx.setLineDash([]);
  for(const {i,label,img,width} of line){
   const a=x;
   if(i===-1){
    write('☀',x+35,1803,'59px serif','#bf7b1c');x+=89
   }else if(img){
    const single=i===0||i===4;
    const tile=single?img.naturalWidth:img.naturalWidth/4;
    const tall=single?img.naturalHeight:img.naturalHeight/2;
    ctx.fillStyle='#152433';ctx.strokeStyle='#af8346';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x+36,1802,40,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.drawImage(img,single?0:i%4*tile,single?0:(i>>2)*tall,tile,tall,x+2,1768,68,68);x+=89
   }
   write(label,x,1805,'34px '+cn,ink,'left');x=a+width+55
  }
 }
 write('2027 年的第一站是东京湾。下一站，待定。',720,1911,'34px '+cn,paper);
 write('Next stop, somewhere new.',720,1954,'italic 29px '+roman)
 return cv.toDataURL('image/png')
}
async function keepsake(){
 if(!sameScene('pier'))return
 overlay('railKeep',`${headline('BREAD CAFÉ　·　2027','收藏这一程')}
 <p class="fine" id="rKeepLine">正在冲印纪念票……</p>
 <button id="rPrint" aria-label="放大或缩小跨年纪念票"><img id="rPrintImage" alt="主包的跨年纪念票，东京湾的烟花、接站牌和本次行李"></button>
 <div class="row"><button class="ghost" id="rPlayBack">重温旅程</button><a class="gold" hidden id="rDownload" download="Bread-Cafe-2027.png">${icon('save')}保存原图</a></div>
 <div class="memory-links"><button id="rGreeting">翻看接站牌</button><button id="rSeventh">第七张照片</button><button id="rList">旅行清单</button></div>`)
 const img=$('#rPrintImage'),save=$('#rDownload');
 if(data.bag.length)img.alt='主包的跨年纪念票，东京湾的烟花、接站牌，还有带上车的'+data.bag.map(i=>J.things[i][0]).join('、')+'。'
 $('#rPlayBack').onclick=replay
 $('#rGreeting').onclick=letter;
 $('#rSeventh').onclick=()=>J.memoryPhoto(keepsake);
 $('#rList').onclick=()=>TravelList.open(keepsake,true,'返回纪念票');
 $('#rPrint').onclick=()=>$('#pane').classList.toggle('zoomed');
 const src=await souvenir().catch(()=>null)
 if(!openPage('railKeep')||!img.isConnected)return
 if(!src){$('#rKeepLine').textContent='没能加载烟花照片，轻点重试。';$('#rPrint').textContent='再试一次';$('#rPrint').onclick=keepsake;return}
 $('#rKeepLine').textContent='长按图片保存，也可以点一下放大。'
 img.src=save.href=src;save.hidden=false;sound('snap')
}
$('#rHome').onclick=back;$('#rTimes').onclick=schedule;$('#onward').onclick=open
$('#rSound').onclick=()=>{
 R.toggleAudio();audioUICheck()
 if(R.muted)muteTracks();else audioWake()
 showHint(R.muted?'已静音':'已打开声音',1700)
}
$('#rWatch').onclick=()=>changeQuiet(true);$('#rRestore').onclick=()=>changeQuiet(false)
$('#rSkip').onclick=skipToTen
$('#rBook').onclick=()=>{if(screen==='pier')revealSign();else schedule()}
window.addEventListener('keydown',e=>{
 if(!active||switching||layer.open)return;
 if(e.key==='Escape'){if(still)changeQuiet(false);else back();return}
 if(!still&&['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();bump();const i=cap((lens.free?lens.nearest:lens.lock)+(e.key==='ArrowRight'?1:-1),0,room().views.length-1);lens.focus(i,750)
 }
})
function leaveWindow(){
 const waiting=(!active||screen==='platform')&&R.ticketReady&&R.instant()<arrive;
 if((waiting||screen==='cabin'&&active&&(ride?.kind==='live'||awaitingStart))&&!saved.arrived&&!saved.delayed&&!ride?.chimed&&!saved.leftAt){
  saved.leftAt=R.instant();R.save()
 }
}
function visibility(){
 if(!active){if(document.hidden)leaveWindow();else checkReturn(R.instant());return}
 cancelAnimationFrame(timer);
 if(document.hidden){
  leaveWindow();
  if(ride&&ride.kind!=='live'){saved.offset=elapsed();savePlace()}
  onHold();quietCue();movie.pause();lens.reset();return
 }
 if(saved.leftAt&&screen==='cabin'){
  if(saved.leftAt<arrive&&R.instant()>=arrive)missed();
  delete saved.leftAt;R.save()
 }
 resumeRide();lastTick='';videoUpdate();audioWake();draw(pixel())
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{
 if(!active)return;
 if(R.isReduced){
  lens.stop();FX.clear();movie.classList.remove('moving');beaconX=1251;
  sunHit?.style.removeProperty('transform');beaconHit?.style.removeProperty('transform');
  if(lens.lock===2)lens.follow()
 }
 if(screen==='pier')$('#rArt').src=file(R.isReduced?'holiday':'pier')
 videoUpdate()
})
document.addEventListener('visibilitychange',visibility)
window.addEventListener('pagehide',()=>{leaveWindow();if(active){onHold();quietCue();movie.pause();cancelAnimationFrame(timer)}})
window.addEventListener('pageshow',e=>{if(e.persisted)visibility()})
window.addEventListener('resize',sizeView)
return {open,offer,label,audioWake,quickBoard,prewarm,checkReturn}
})()
