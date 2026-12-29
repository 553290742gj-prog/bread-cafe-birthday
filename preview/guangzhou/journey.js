
'use strict';
// Each page owns its own event handlers; delayed work checks the current page before changing it.
window.Story=(()=>{
const R=Cafe,{$,all,icon,data,mark,has,save,parts,layer,main,sound,sleep,quietTime}=R;
const pane=$('#pane'),body=$('#content');
let page=0,leaving=false,bagDrag=null;
const openPage = type=>layer.open&&layer.dataset.type===type&&!leaving;
const small = text=>`<span class="overline">${text}</span>`;
const head = (name,title)=>`${small(name)}<h2 id="heading">${title}</h2>`;
const stars='<div class="rule" aria-hidden="true"><i></i></div>';
function present(type,html){
 if(leaving)return;
 const change=layer.open;
 page++;layer.dataset.type=type;pane.classList.remove('zoomed');
 $('#close').setAttribute('aria-label',type.startsWith('rail')?'返回旅程':'返回咖啡店');
 body.innerHTML=html;
 if(!change){layer.showModal();layer.scrollTop=0;pane.scrollTop=0}
 else {pane.scrollTop=0;$('#close').focus({preventScroll:true})}
 pane.classList.remove('fresh');void pane.offsetWidth;pane.classList.add('fresh');
 R.updateVideo();window.NightTrain?.tick(R.instant());
 for(const b of all('[data-open]'))b.onclick=()=>{sound('tap');visit(b.dataset.open)};
 for(const b of all('[data-dismiss]'))b.onclick=()=>close();
}
async function close(then){
 if(leaving||!layer.open)return;
 leaving=true;page++;layer.classList.add('leaving');cancelDrag();
 const entry=$('#thought');
 if(entry)entry.value='';
 await sleep(quietTime(245));
 layer.close();layer.removeAttribute('data-type');body.replaceChildren();
 layer.classList.remove('leaving');leaving=false;
 R.afterClose();if(typeof then==='function')then()
}
$('#close').onclick=()=>close();
layer.addEventListener('cancel',e=>{e.preventDefault();close()});
layer.addEventListener('click',e=>{
 if(e.target!==layer)return;
 const b=pane.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
});
const entries=[
 ['melody','letter','窗边的小纸条','美乐蒂身边，空出了一个座位。'],
 ['photo','camera','回忆相机','六张旧照片，还有一张空白相纸。'],
 ['release','paper','不必带走的行李','碎纸机会把纸条变成星光。'],
 ['pack','case','收拾去明年的行李','挑一到三件想带走的小物。'],
 ['printer','ticket','来自明年的车票','广州 12 月 31 日晚 11 点出票。']
];
function guide(){
 const list=entries.map(([id,ic,t,s])=>{
  const ready=id==='printer'&&R.ticketReady;
  if(id==='pack'&&data.packed)s=data.bag.map(i=>things[i][0]).join('、')+'，已经收好了。';
  if(id==='photo'&&data.line?.arrived)s='第七张照片洗好了，翻过来看看。';
  if(ready)s=data.ticket?'BC-1231 次 · 01 号靠窗席':'车票已经印好，去取票吧。';
  return `<button class="line-item ${has(id)?'done':''}" data-open="${id}">${icon(ic)}<span><b>${t}</b><small>${s}</small></span>${icon(has(id)?'tick':'right')}</button>`
 }).join('');
 present('guide',`${head('TRAVEL JOURNAL','旅行手记')}
 <p id="guideLead" class="sub"></p><div class="list">${list}</div>${data.ticket?'<button class="gold transfer" data-open="rail">'+window.Line.label()+'　›</button>':''}
 <button class="list-entry" data-open="plans"><span>2027</span> 新年旅行清单 ${icon("right")}</button>
 <div class="quick"><button data-open="coffee">${icon('coffee')}今日特调</button><button data-open="clock">${icon('time')}双城时钟</button><button data-open="record">${icon('vinyl')}唱片</button></div>
 <p class="fine">${R.persisted?'这本手记保存在此浏览器。':'当前仅在本页内记录。'}</p>`)
}
function clockTick(t){
 if(!openPage('clock'))return;
 const ready=R.ticketReady||t>=R.start;
 $('#until').textContent=ready?(data.ticket?'车票已收好':'东京已跨年'):R.until(t);
 $('#clockLead').textContent=ready?'这张车票，来自明年。':'离东京的 2027 年还有';
 $('#cal').textContent=R.test?'跨年预演 · 检票上车后可以鸣笛发车':R.jan?'元旦预览':R.liveClock?'已联网校时 · 两地相差一小时':'当前按设备时间显示';
 $('#departMode').hidden=R.test||R.jan||ready;
 if($('#fastPrint'))$('#fastPrint').hidden=ready;
 $('#showPrint').hidden=!ready;
 $('#showPrint').textContent=R.printing?'去看出票':data.ticket?'再看一眼车票':'去取车票';
}
function clock(){
 const zone=(z,n)=>`<div class="timeSpot"><div class="face"><div class="paperFace"></div><canvas width="360" height="360" data-zone="${z}"></canvas></div><b>${n}</b><time data-hour="${z}" data-format="time">${parts(z).time}</time><time data-hour="${z}" data-format="date">${parts(z).date}</time></div>`;
 present('clock',`${head('GUANGZHOU   ·   TOKYO','相差一小时的两座城')}
 <div class="zones">${zone(8,'广州')}${zone(9,'东京')}</div>${stars}
 <div id="clockLead"></div><div id="until"></div><p id="cal" class="fine"></p>
 <button class="gold" id="showPrint" hidden></button>
  <button class="ghost" id="departMode" hidden>预演双城跨年 · 30 秒出票</button>
  ${R.test||R.jan?'<div class="row"><button id="again" class="bare">重新预演</button><button id="normal" class="bare">回到实时时钟</button></div>':''}`);
 $('#departMode').onclick=()=>location.assign('?v=8.1&countdown=1');
 if(R.test&&!R.ticketReady){
  const fast=document.createElement('button');fast.id='fastPrint';fast.className='gold';fast.textContent='直接看出票';
  fast.onclick=()=>close(()=>R.cue(R.start));$('#showPrint').after(fast)
 }
 if(R.test||R.jan){
  $('#again').onclick=()=>location.replace('?v=8.1&countdown=1');
  $('#normal').onclick=()=>location.replace('?v=8.1')
 }
 $('#showPrint').onclick=()=>close(()=>{if(!R.printing)R.trigger('printer')});
 clockTick(R.instant());R.drawHands(R.instant())
}
function note(){
 mark('melody');sound('paper');R.glance(6500);
 present('melody',`<div class="slip">
  <i class="ribbon"></i>${small('BREAD CAFÉ　 /　12.31')}
  <h2 id="heading">给主包</h2>
  <p>我先去明年探个路。</p>
  <p>你慢慢收拾行李，<br>等会儿给你寄张车票。</p>
  <div class="nameTag">叮当 <svg viewBox="0 0 46 40" aria-hidden="true"><g fill="currentColor" stroke="none"><ellipse cx="7" cy="15" rx="4.5" ry="6.5"/><ellipse cx="17" cy="8" rx="4.5" ry="6.5"/><ellipse cx="29" cy="8" rx="4.5" ry="6.5"/><ellipse cx="39" cy="15" rx="4.5" ry="6.5"/><path d="M10 26Q23 5 36 26Q44 40 26 36Q23 35 20 36Q2 40 10 26Z"/></g></svg></div>
 </div><div class="under">美乐蒂旁边，还空着一个座位。</div>
 <div class="row"><button class="ghost" data-dismiss>把纸条放好</button><button class="gold" data-open="clock">看看两只钟</button></div>`)
}
function coffee(){
 mark('coffee');sound('glass');
 if(!layer.open){
  R.caption('黑芝麻羊奶拿铁，没另外加糖。\n玫瑰甜点给你留在了车上。',4200);
  return
 }
 present('coffee',`${head('ON THE HOUSE','窗边的那一杯')}<div class="crop drink"></div>
 <p class="copy">黑芝麻羊奶拿铁，没另外加糖。<br>还有一块玫瑰甜点，给你留在车上了。</p><button class="gold" data-dismiss>捧着暖暖手</button>`)
}
function record(){
 const live=R.muted?'放下唱针':'抬起唱针';
 present('record',`${head('BREAD CAFÉ　·　SIDE A','窗边的雨')}
 <div class="lp ${R.muted?'':'turn'}"><img src="art/moon.svg" alt=""></div>
 <p class="copy">一段钢琴和贝斯，陪窗外的小雨。<br>这一面可以一直听下去。</p>
 <button class="gold" id="listen">${icon(R.muted?'sound':'off')}${live}</button>`);
 $('#listen').onclick=()=>{R.toggleAudio();close()}
}
function river(){
 R.caption('珠江上的船，正慢慢驶向下一座桥。',4000);
 R.indicate('river',2300)
}
// Keep just one face visible, even where WebKit flattens nested 3D layers.
function flipCard(card){
 const inside=card.firstElementChild;
 if(R.isReduced){card.classList.toggle('back');return}
 const first=card.classList.contains('back')?-1:1;
 const id=page;card.classList.add('turning');
 const a=inside.animate([{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY('+first*89+'deg)'}],{duration:210,easing:'ease-in',fill:'forwards'});
 a.onfinish=()=>{
   if(id!==page||!card.isConnected||!card.classList.contains('turning'))return;
   card.classList.toggle('back');a.cancel();
   const b=inside.animate([{transform:'perspective(900px) rotateY('+-first*89+'deg)'},{transform:'perspective(900px) rotateY(0deg)'}],{duration:330,easing:'cubic-bezier(.15,.7,.24,1)'});
   b.onfinish=()=>card.classList.remove('turning')
 }
}
function door(){
 if(data.ticket)return window.Line.open();
 present('door',`${head('PLATFORM　·　01','月牙门的另一边')}
 <div class="railcut"></div>
 <p class="copy">门后传来很轻的车轮声。<br>黄铜门把上，刻着和出票机一样的月牙。</p>
 <p class="fine">领到车票，就能从这里走进 1 号站台。</p>
 <button class="gold" data-open="printer">${R.ticketReady?'去取车票':'去看出票机'}</button>`)
}
const album=[
 ['winter/media/tokyo-d52d1fb260.webp','12.05','装着东京塔的雪','那场雪小到能捧在手里。\n轻轻一碰，又能下一整夜。','globe'],
 ['2026/assets/img/cake.webp','12.05','五支蜡烛','那天许的愿望，\n连蜡烛也替你保密。','cake'],
 ['winter/media/hearth13-4c7a601fe8.webp','12.24','树梢的第一颗星','从树底亮到树梢，\n最后一盏灯刚好是一颗星。','tree'],
 ['winter/media/keepsake-df7a71343c.webp','12.24','月光来信','那晚的月光，\n刚好落在了书桌的信封上。','moon'],
 ['winter/media/keepsake26.svg','12.24','口袋里的小纸条','新的一年，\n也要装下好多喜欢的东西。','bag'],
 ['winter/media/pair-6fd18e595d.webp','12.24','沙发上的老位置','2026 年的这卷胶片，洗完啦。\n下一卷，想带去哪里拍呢？','pair']
];
function memoryPhoto(backToTicket){
 // The seventh frame follows the saved arrival, regardless of the three packed items.
 const arrived=!!data.line?.arrived;
 const frames=[...album,arrived
  ?['newyear/art/line/holiday-1.webp','01.01','东京湾 · 接站','2027 年的第一张照片。\n拍到了一个来接站的家伙。','arrival']
  :[null,'01.01','等待显影','这张相纸要坐一趟夜车。\n到东京湾，就知道拍到什么啦。','pending']];
 const last=frames.length-1;
 let i=arrived&&(backToTicket||!data.photo27)?last:Number.isInteger(data.page)?Math.min(last,Math.max(0,data.page)):0;
 mark('photo');
 present('photo',`<span class="overline" id="filmYear"></span><h2 id="heading">回忆相机</h2>
 <button id="picture" aria-label="翻到照片背面"><span class="film"></span></button>
 <p class="under" id="turnHint">轻点翻面，左右滑动换一张</p>
 <div class="photoBar"><button id="prev" class="round" aria-label="上一张">${icon('left')}</button><span id="which" aria-live="polite"></span><button id="next" class="round" aria-label="下一张">${icon('right')}</button></div>
 ${backToTicket?'<button id="filmBack" class="ghost">返回纪念票</button>':''}`);
 if(backToTicket)$('#filmBack').onclick=backToTicket;
 const card=$('#picture'),film=card.querySelector('.film');
 function draw(first){
  const [fn,stamp,name,txt,klass]=frames[i];
  const nextYear=i===last,year=nextYear?'2027':'2026';
  if(nextYear&&arrived)data.photo27=true;
  data.page=i;save();
  card.classList.remove('back','turning');film.getAnimations().forEach(a=>a.cancel());card.setAttribute('aria-label',name+'，轻点翻面');
  $('#filmYear').textContent='INSTANT FILM　·　'+year;
  const face=fn?`<img alt="${name}" src="../../${fn}">`:'';
  const view=!fn?`<span class="unexposed">${icon('camera')}<b>2027.01.01</b><small>等待显影</small></span>`:
    nextYear?`<span class="bay-print">${face}${data.bag.includes(0)?'<i class="photo-lamb" aria-hidden="true"></i>':''}</span>`:face;
  film.innerHTML=`<span class="polaroid"><span class="snapshot ${klass}">${view}</span><span class="legend"><b>${fn?name:'下一张'}</b><time>${nextYear?year+'.':''}${stamp}</time></span></span>
   <span class="polaroid reverse">${small('BREAD CAFÉ　·　'+year+'.'+stamp)}<span>${txt.replace(/\n/g,'<br>')}</span><i>${icon('camera')}　0${i+1}</i></span>`;
  $('#which').textContent='0'+(i+1)+'　/　0'+frames.length;$('#turnHint').textContent='轻点翻面，左右滑动换一张';
  const im=film.querySelector('img');
  if(im){
   im.addEventListener('load',()=>im.closest('.snapshot')?.classList.add('exposed'));
   im.addEventListener('error',()=>{if(im.isConnected)$('#turnHint').textContent='这张照片没洗出来，换一张再试试。'})
  }
  if(!first)R.sound('paper');
  if(!R.isReduced)card.animate([{opacity:.16,transform:'translateY(20px) rotate(4deg)'},{opacity:1,transform:'translateY(0) rotate(-2deg)'}],{duration:first?710:395,easing:'cubic-bezier(.16,.76,.24,1)'});
 }
 function swap(d){i=(i+d+frames.length)%frames.length;draw(false)}
 $('#prev').onclick=()=>swap(-1);$('#next').onclick=()=>swap(1);
 let down=null,swipedAt=-500;
 card.onpointerdown=e=>{down=e.clientX;card.setPointerCapture(e.pointerId)};
 card.onpointerup=e=>{if(down==null)return;const delta=e.clientX-down;if(Math.abs(delta)>38){swipedAt=performance.now();swap(delta<0?1:-1)}down=null};
 card.onpointercancel=()=>down=null;
 card.onclick=()=>{
   if(performance.now()-swipedAt<230||card.classList.contains('turning'))return;
   sound('paper');const r=!card.classList.contains('back');flipCard(card);
   card.setAttribute('aria-label',r?'翻回照片':frames[i][2]+'，轻点翻面');$('#turnHint').textContent=r?'轻点回到正面':'轻点翻面，左右滑动换一张'
 };
 draw(true)
}


const things=[
 ['小羊','给主包的本命年，提前备了一条红围巾。'],['月亮','去不同的地方，看看同一轮月亮。'],['草莓','新的一年，也要多吃几次喜欢的甜品。'],['相机','希望今年的相册里，多一些第一次。'],
 ['熊妹','旅行搭子已就位，负责睡觉和拍照。'],['四叶草','给那些还没发生的小惊喜，提前留个位置。'],['地图','把收藏夹里的目的地，一个个变成足迹。'],['星星瓶','那些暂时没实现的愿望，明年接着许。']
];
// Luggage IDs are saved in the travel journal. Slot zero now holds the lamb.
const charm=i=>i===0?'<i class="charm lamb" aria-hidden="true"></i>':i===4?'<i class="charm sister" aria-hidden="true"></i>':`<i class="charm" style="background-position:${i%4/3*100}% ${i>3?100:0}%" aria-hidden="true"></i>`;
function cancelDrag(){
 if(!bagDrag)return;
 bagDrag.clone?.remove();$('.valise')?.classList.remove('over');bagDrag=null
}
function pack(){
 let items=data.bag.slice(),blockClick=0;
 present('pack',`${head('LUGGAGE　·　BC-1231','去明年的行李箱')}
 <p class="sub">轻点或拖进箱子，最多带三件。</p>
 <div class="valise" id="inside"></div><div class="souvenirs">${things.map(([label],i)=>`<button class="tile" data-item="${i}" aria-label="${label}">${charm(i)}<span>${label}</span></button>`).join('')}</div>
 <p class="packingNote" aria-live="polite" id="itemNote"></p>
 <button class="gold" id="shut"></button>`);
 const note=$('#itemNote'),box=$('#inside'),btn=$('#shut');
 function show(){
  box.innerHTML=[0,1,2].map(j=>{
    const k=items[j];
    return k===undefined?`<i class="pocket">0${j+1}</i>`:`<button aria-label="取出${things[k][0]}" data-remove="${k}" class="pocket">${charm(k)}</button>`
  }).join('');
  for(const x of all('.tile'))x.setAttribute('aria-pressed',String(items.includes(+x.dataset.item)));
  for(const b of all('[data-remove]'))b.onclick=()=>toggle(+b.dataset.remove);
  btn.textContent='扣好行李箱　'+items.length+'/3';
  btn.disabled=!items.length;
  window.NightTrain?.tick(R.instant())
 }
 function toggle(k,drag=false){
   if(items.includes(k)){
    if(drag)return;
    items=items.filter(x=>x!==k);note.textContent='还有空位，可以换一件。';sound('tap')
   }else{
    if(items.length>=3){note.textContent='行李箱满啦，点一下箱里的小物就能取出。';return}
    items.push(k);note.textContent=things[k][1];sound('glass')
   }
   show()
 }
 function overBag(e){
  const b=box.getBoundingClientRect();return e.clientX>=b.left-10&&e.clientX<b.right+10&&e.clientY>b.top-18&&e.clientY<b.bottom+16
 }
 for(const el of all('.tile')){
  const k=+el.dataset.item;
  el.onclick=()=>{if(performance.now()>blockClick)toggle(k)};
  el.onpointerdown=e=>{
   if(!e.isPrimary)return;
   cancelDrag();el.setPointerCapture(e.pointerId);
   bagDrag={x:e.clientX,y:e.clientY,k,id:e.pointerId}
  };
  el.onpointermove=e=>{
   const d=bagDrag;if(!d||d.id!==e.pointerId)return;
   if(!d.clone&&Math.hypot(d.x-e.clientX,d.y-e.clientY)<7)return;
   if(!d.clone){
    const c=el.querySelector('.charm').cloneNode(true);c.classList.add('floating');layer.append(c);d.clone=c;
   }
   d.clone.style.transform=`translate3d(${e.clientX-34}px,${e.clientY-51}px,0) rotate(-9deg)`;
   box.classList.toggle('over',overBag(e))
  };
  el.onpointerup=e=>{
   if(!bagDrag)return;
   if(bagDrag.clone){blockClick=performance.now()+320;if(overBag(e))toggle(k,true)}
   cancelDrag()
  };el.onlostpointercapture=el.onpointercancel=cancelDrag;
 }
 note.textContent=data.packed?'上次收好的东西还在，随时可以换。':'有些小东西，想带去下一年。';show();
 btn.onclick=async()=>{
  if(!items.length||btn.disabled)return;
  data.bag=[...items];data.packed=true;mark('pack');sound('stamp');btn.disabled=true;btn.textContent='收好了';box.classList.add('latched');
  const id=page;await sleep(quietTime(720));
  if(page===id)close(()=>R.caption('行李收好啦。\n还有好多空位，留给路上遇见的新鲜事。',4200))
 }
}
function sparkles(){
 if(R.isReduced)return;
 const box=document.createElement('div');box.className='sparkles';pane.append(box);
 for(let n=0;n<38;n++){
   const l=document.createElement('i');box.append(l);
   const dx=220*(Math.random()-.5),dy=70+Math.random()*154;
   const a=l.animate([{opacity:0,transform:'translate(0,0) scale(.1)'},{offset:.24,opacity:.98},{opacity:0,transform:`translate(${dx}px,${-dy}px) rotate(188deg) scale(${Math.random()*.9+.1})`}],{delay:Math.random()*430,duration:1270+Math.random()*790,easing:'cubic-bezier(.12,.75,.48,1)',fill:'both'});
 }
 setTimeout(()=>box.remove(),2550)
}
function release(){
 present('release',`${head('ONE WAY　·　2026','不必带走的行李')}
 <p class="sub">有些事情，陪我们走到这里就够啦。<br>写下来，或者留白，都可以。</p>
 <div id="fold"><div class="feed"><textarea id="thought" rows="4" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="这件事，就不带去明年了。" aria-label="想留在今年的话"></textarea></div>
 <div class="cutter" aria-hidden="true"><div></div></div><div class="strands">${Array.from({length:17},(_,i)=>`<i style="--strip:${(i*37)%61}ms;--fall:${(i*51)%35-17}px"></i>`).join('')}</div></div>
 <p class="fine" id="privateNote">写下的内容只在当前纸条上，离开就消失。</p>
 <button class="gold" id="turnCrank">转动手柄</button>`);
 const id=page,paper=$('#thought'),b=$('#turnCrank');
 paper.oninput=()=>window.NightTrain?.tick(R.instant());
 $('.cutter').onclick=()=>{if(!b.disabled)b.click()};
 b.onclick=async()=>{
  if(b.disabled)return;
  b.disabled=true;paper.blur();paper.readOnly=true;
  sound('shred');$('#fold').classList.add('rolling');
  await sleep(quietTime(960));paper.value='';
  if(id!==page)return;
  mark('release');sparkles();sound('glass');
  await sleep(quietTime(360));if(id!==page)return;
  $('#fold').classList.add('clear');$('#privateNote').textContent='';$('#privateNote').hidden=true;
  $('#fold').insertAdjacentHTML('beforeend','<div class="loose"><img src="art/moon.svg" alt=""><p>好了，行李轻了一点。<br>给明年的好事情腾了些地方。</p></div>');
  b.textContent='轻装出发';b.disabled=false;b.onclick=()=>close();window.NightTrain?.tick(R.instant())
 }
}
function visit(id){
 if(leaving)return;
 switch(id){
  case 'guide':return guide();
  case 'melody':return note();
  case 'photo':return memoryPhoto();
  case 'plans':return TravelList.open(guide);
  case 'clock':return clock();
  case 'pack':return pack();
  case 'release':return release();
  case 'record':return record();
  case 'coffee':return coffee();
  case 'door':return door();
  case 'rail':return window.Line.open();
  case 'river':return river();
  case 'printer':return enterPrint()
 }
}


// A ticket is printed as an actual high-resolution two-sided keepsake, independent of UI scale.
let ticketSet=null;
async function buildTicket(){
 const pic=new Image();pic.src='art/express-1.webp';
 try{await pic.decode()}catch{ /* The letterpress text still works if the illustration hasn't loaded. */ }
 const w=1240,h=920,dark='#0b1a30',gold='#e9c185',ink='#2c1c16',ivory='#ffebbc',
 serif='"Noto Serif SC","Songti SC","STSong","SimSun",serif',
 sans='"Noto Sans SC","Source Han Sans CN","PingFang SC","Microsoft YaHei",sans-serif',
 pen='"STKaiti","Kaiti SC","KaiTi","Songti SC",serif',roman='Georgia,"Times New Roman",serif';
 function side(back){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');
  function path(points,col=gold,l=2){g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.strokeStyle=col;g.lineWidth=l;g.stroke()}
  function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
  function text(s,x,y,px,f,c,align='center',weight=400){
    g.font=weight+' '+px+'px '+f;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)
  }
  const bg=g.createLinearGradient(0,0,792,1015);
  bg.addColorStop(0,'#172846');bg.addColorStop(.52,dark);bg.addColorStop(1,'#1b3550');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  for(const j of [15,24]){g.strokeStyle=gold;g.lineWidth=j===15?3:1;g.strokeRect(j,j,w-2*j,h-2*j)}
  text('B R E A D   C A F É',62,76,39,roman,ivory,'left');
  text('N E W   Y E A R   E X P R E S S',647,77,24,roman,gold);
  text('BC – 1231',1174,76,37,roman,ivory,'right');
  path([[34,119],[1206,119]],gold,2);
  const paper=g.createLinearGradient(0,0,900,850);paper.addColorStop(0,'#f8e8c4');paper.addColorStop(.64,'#ffefce');paper.addColorStop(1,'#e9c993');
  if(!back){
    if(pic.naturalWidth)g.drawImage(pic,38,128,1164,425);
    else {text('✦',620,305,170,serif,gold);text('来自明年的一张车票',620,473,63,serif,ivory)}
    g.fillStyle=paper;g.fillRect(38,553,1164,330);
    const gr='#142e3d';
    text('广 州',200,625,70,serif,gr,'center',700);text('东 京',1040,625,70,serif,gr,'center',700);
    text('GUANGZHOU',200,692,28,roman,ink);text('TOKYO',1040,692,28,roman,ink);
    text('2026       2027',620,635,53,roman,ink,'center',600);
    path([[584,634],[657,634],[638,622],[657,634],[638,646]],'#966328',4);
    g.setLineDash([10,10]);path([[60,733],[1180,733]],'#a17646');g.setLineDash([]);
    for(const [x,lab,val] of [[183,'乘客','主包'],[559,'出发 · 广州时间','12.31   23:59'],[993,'座位','01　靠窗席']]){
     text(lab,x,773,30,sans,'#755236');text(val,x,832,47,serif,ink,'center',600)
    }
    path([[338,761],[338,849]],'#a17646');path([[791,761],[791,849]],'#a17646')
  }else{
    g.fillStyle=paper;g.fillRect(38,132,1164,746);
    for(let y=265;y<697;y+=104)path([[112,y],[1128,y]],'#a1794d55',1.5);
    text('给主包',121,225,51,pen,ink,'left');
    text('刚到 2027 年。',133,321,58,pen,ink,'left');
    text('先替你打听到了一件事，',133,425,51,pen,ink,'left');
    text('坐 01 号靠窗席，路上能看见海。',133,529,51,pen,ink,'left');
    text('—— 叮当',864,633,44,pen,ink,'right');
    g.save();g.translate(1012,660);g.rotate(-.17);
    const seal='#864032';
    for(const [x,y] of [[-52,-21],[-19,-44],[19,-44],[52,-21]]){
      g.beginPath();g.ellipse(x,y,14,20,x/116,0,Math.PI*2);g.fillStyle=seal;g.fill()
    }
    g.beginPath();g.moveTo(-41,9);g.bezierCurveTo(-21,-20,20,-20,41,9);g.bezierCurveTo(86,78,25,40,0,43);g.bezierCurveTo(-22,41,-89,82,-41,9);g.fillStyle=seal;g.fill();g.restore();
    path([[102,762],[1138,762]],'#936b3e',2);text('寄出时间',112,815,35,serif,ink,'left');text('2027.01.01　00:00　·　TOKYO',1124,817,34,roman,ink,'right');
  }
  // A few fibres in the paper stock, away from any moving surfaces.
  let seed=1231;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  g.fillStyle='#45190318';
  for(let n=0;n<15500;n++){const x=40+rnd()*1160,y=135+740*rnd();if(back||y>553)g.fillRect(x,y,rnd()*2.5,rnd()*2)}
  for(const x of [0,w]){
   g.globalCompositeOperation='destination-out';circle(x,back?762:733,33,'black');g.globalCompositeOperation='source-over'
  }
  return cv
 }
 const a=side(false),b=side(true),print=document.createElement('canvas');print.width=1360;print.height=2020;
 const g=print.getContext('2d');g.fillStyle='#121e2e';g.fillRect(0,0,1360,2020);g.drawImage(a,60,60);g.drawImage(b,60,1040);
 return {front:a.toDataURL(),back:b.toDataURL(),print,illustrated:!!pic.naturalWidth}
}
function enterPrint(){
 if(R.printing){if(layer.open)close();return}
 if(!R.ticketReady)return clock();
 if(data.ticket)return showTicket();
 present('take',`${head('SPECIAL DELIVERY','一张来自明年的车票')}
 <p class="sub">出票口亮了。试试把车票往下抽。</p>
 <div class="machine"><img src="art/slot-1.webp" alt="出票机的月牙徽章"></div>
 <div id="tunnel">
  <button id="pull" aria-label="取出车票"><img src="art/express-1.webp" alt="广州塔与东京塔之间的夜行列车"><span>BREAD CAFÉ　·　BC-1231</span></button>
 </div>
 <button id="takeIt" class="gold">${icon('ticket')}取出车票</button>`);
 const pull=$('#pull'),tunnel=$('#tunnel');let from=null,moved=0,found=false;
 const pos=d=>pull.style.setProperty('--pull',d+'px');
 const id=page;
 async function take(){
  if(found||id!==page)return;
  found=true;sound('paper');pull.classList.remove('rub');
  pull.classList.add('out');tunnel.classList.add('taken');
  data.ticket=true;mark('printer');$('#takeIt').disabled=true;
  await sleep(quietTime(460));if(id===page)showTicket(true)
 }
 $('#takeIt').onclick=take;
 pull.onpointerdown=e=>{if(!e.isPrimary)return;from=e.clientY;moved=0;pull.setPointerCapture(e.pointerId);pull.classList.add('rub')};
 pull.onpointermove=e=>{
  if(!e.isPrimary||from===null||found)return;
  moved=Math.max(0,e.clientY-from);pos(Math.min(moved,112))
 };
 pull.onpointerup=()=>{
  from=null;pull.classList.remove('rub');
  if(moved>48||moved<6)take();else pos(0)
 };
 pull.onpointercancel=()=>{from=null;moved=0;pull.classList.remove('rub');pos(0)};
 pull.onclick=e=>{if(!e.detail||moved<6)take()}
}
async function showTicket(fresh=false){
 if(fresh)sound('glass');
 present('ticket',`${head('BC-1231　·　01','主包的靠窗席')}
 <button id="card" aria-label="翻到车票背面"><span class="cardInner"></span></button>
 <div class="under" id="tip">点一下车票，看看背面。</div>
 <div class="row"><button class="ghost" id="flip">${icon('flip')}翻面</button><button id="save" class="ghost" disabled>${icon('save')}保存车票</button></div>
 <button class="gold transfer" id="toPlatform" data-open="rail">${icon('door')}${window.Line.label()}　›</button>
 <button class="bare" data-dismiss>回到咖啡店</button>`);
 const id=page;
 if(!ticketSet||!ticketSet.illustrated)ticketSet=await buildTicket();
 if(page!==id)return;
 const card=$('#card');
 $('.cardInner').innerHTML=`<img src="${ticketSet.front}" alt="BC-1231，乘客主包，广州至东京，12 月 31 日晚 11 点 59 分出发。"><img src="${ticketSet.back}" alt="给主包。刚到 2027 年。先替你打听到了一件事，坐 01 号靠窗席，路上能看见海。—— 叮当">`;
 function turn(){
  if(card.classList.contains('turning'))return;
  sound('paper');const back=!card.classList.contains('back');flipCard(card);card.setAttribute('aria-label',back?'翻回车票正面':'翻到车票背面');
  $('#tip').textContent=back?'爪印旁的邮戳，是东京的 2027 年 1 月 1 日。':'点一下车票，看看背面。'
 }
 card.onclick=$('#flip').onclick=turn;
 const exp=$('#save');exp.disabled=false;exp.onclick=()=>{
   const src=ticketSet.print.toDataURL('image/png');
   present('export',`${head('SOUVENIR','把两面都收好')}
    <p class="sub">长按图片保存，也可以放大查看。</p>
    <button id="zoom" aria-label="放大或缩小车票"><img class="saveImage" alt="主包的跨年车票正反面" src="${src}"></button>
    <div class="row"><button class="ghost" data-open="printer">返回</button><a id="download" class="gold" href="${src}" download="Bread-Cafe-BC1231.png">${icon('save')}下载原图</a></div>`);
   $('#zoom').onclick=()=>pane.classList.toggle('zoomed')
 };
 if(fresh)sparkles()
}
async function ticket(){
 if(!ticketSet||!ticketSet.illustrated)ticketSet=await buildTicket();
 return ticketSet
}
return {visit,clockTick,head,present,close,openPage,charm,things,ticket,memoryPhoto}
})();
