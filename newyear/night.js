'use strict';
// A single last-call ticket follows the reader into an open page. It never
// dismisses a page or stores the contents of the shredder without a gesture.
window.NightTrain=(()=>{
 const R=Cafe,J=Story,{$,data,layer,main,icon}=R;
 const depart=R.start+59*60000,arrive=depart+60000;
 const pass=$('#boardPass'),goods=$('#travelGoods'),view=$('#view');
 const has=i=>data.bag.includes(i);
 const text=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};
 let primed=false;
 function writing(){
  const paper=$('#thought');
  return !!(paper&&(paper.value||$('#turnCrank')?.disabled))
 }
 function packing(){return layer.open&&layer.dataset.type==='pack'?[...document.querySelectorAll('#inside [data-remove]')].map(b=>Number(b.dataset.remove)):[]}
 function tick(now){
  const ready=R.ticketReady,after=now>=arrive,running=now>=depart;
  const soon=ready&&now>=depart-60000&&!after&&!data.line?.arrived;
  const tab=layer.open?layer.dataset.type:'';
  window.Line?.checkReturn(now);
  if(tab==='guide'){
   text($('#guideLead'),!ready?'不用集齐手记，广州时间 23:00 就会出票。':after?'这一分钟留好了，随时可以重温。':running?'列车正驶过月光海岸。':soon?'快发车啦。轻点上面的车票，直接上车。':data.ticket?'车票收好啦。23:59 从广州出发。':'车票印好啦。23:59 从广州出发。');
   text($('.line-item[data-open="printer"] small'),!ready?'广州 12 月 31 日晚 11 点出票。':data.ticket?'BC-1231 次 · 01 号靠窗席':'车票已经印好，去取票吧。')
  }
  const show=soon&&!main.inert&&!main.classList.contains('parked')&&!main.classList.contains('quiet')&&!R.printing&&
    !tab?.startsWith('rail')&&tab!=='export';
  const dialog=show&&layer.open;
  main.classList.toggle('lastCall',show);
  layer.classList.toggle('lastCall',dialog);
  pass.hidden=!show;
  if(!show){if(pass.parentNode!==view)view.append(pass);return}
  const parent=dialog?layer:view;
  if(parent!==pass.parentNode)parent.prepend(pass);
  if(!primed&&window.Line){primed=true;window.Line.prewarm()}
  const hold=writing(),packed=packing().length;
  const action=hold?'写完再出发':packed?'收好行李上车':data.line?.checked?'回到靠窗席':data.ticket?'检票上车':'取票上车';
  const note=running?'驶向新年 · 01 靠窗':'23:59 发车 · 01 靠窗';
  const left=Math.max(1,Math.ceil(((running?arrive:depart)-now)/1000));
  pass.disabled=hold;
  pass.classList.toggle('enroute',running);
  pass.classList.toggle('urgent',left<=10);
  text($('#passClock'),R.pad(Math.floor(left/60))+':'+R.pad(left%60));
  text($('#passNote'),note);
  text($('#passAction'),action);
  pass.setAttribute('aria-label',note+'。'+action+'，'+(running?'距广州新年':'距发车')+left+' 秒')
 }
 pass.onclick=()=>{
  if(writing()||pass.hidden||!R.ticketReady||layer.classList.contains('leaving'))return;
  const t=R.instant();
  if(t<depart-60000||t>=arrive){tick(t);return}
  const items=packing();
  if(items.length){data.bag=items;data.packed=true;R.mark('pack')}
  window.Line.quickBoard()
 };

 // Positions are in the original 1672 by 941 photography. The lamb, bear
 // and atlas are shared by the journal, photographs and printed ticket.
 const names=J.things.map(([n])=>n);
 const labels=['摇一摇小羊的铃铛','听月光的回音','尝尝草莓','冲洗沿途的照片','看看熊妹','看看四叶草','展开路线图','看看星星瓶'];
 const memory=[
  '小羊系好了红围巾，等着去东京湾看烟花。',
  '隔着车窗看月亮，和在广州看有点不一样。',
  '那颗酸酸甜甜的草莓，刚好配一口玫瑰慕斯。',
  '沿途的三站，各留了一张底片。',
  '靠窗的毯子分出一角，刚好够熊妹坐下。',
  '把去年的一点好运，带到新年的第一朵烟花里。',
  '从广州出发，经过月光海岸。再往前，就是明年。',
  '过海岸时，窗外的星光会一颗一颗落进瓶里。'
 ];
 const stops=['platform','cabin','pier'];
 let settledLamb=false,lastStars=-1,visibleStars=null;
 const earned=()=>Math.min(3,Math.max(0,Number(data.line?.starlight)|0));
 const count=()=>has(7)?(visibleStars??earned()):0;
 const timings=[9,20.5,39.4];
 const starsAt=s=>{
  let n=0;
  while(n<timings.length&&s>=timings[n]+1.64)n++;
  return n
 };
 function starStatus(){
  if(!has(7))return;
  const n=count(),jar=$('#travelBottle');
  if(!jar||n===lastStars)return;
  lastStars=n;jar.dataset.stars=n;
  for(const [i,s] of Array.from(jar.querySelectorAll('b')).entries())s.classList.toggle('lit',n>i);
  const b=$('[data-rhit="bottle"]');
  if(b)b.setAttribute('aria-label','星星瓶，收到了 '+n+' 颗星光')
 }
 // Rewind the bottle on screen without taking stars out of the travel journal.
 function gather(n){
  if(!has(7))return;
  if(visibleStars!==null)visibleStars=n;
  if(n>earned()){data.line.starlight=n;R.save()}
  starStatus()
 }
 function onRoad(s){
  if(!has(7)||s==null)return;
  const n=starsAt(s);
  if(n>count())gather(n)
 }
 function lamb(){
  if(settledLamb||!has(0))return false;
  settledLamb=true;
  $('#travelLamb')?.classList.add('open');
  return true
 }
 function settle(scene,replayAt){
  visibleStars=scene==='cabin'&&has(7)&&replayAt!=null?starsAt(replayAt):null;
  lastStars=-1;settledLamb=false;goods.classList.remove('lampLit');
  let html='';
  if(scene==='cabin'){
   if(has(7))html+='<div id="travelBottle" class="placed jar">'+J.charm(7)+'<b></b><b></b><b></b></div>';
   if(has(2))html+='<div class="placed fruit">'+J.charm(2)+'</div>';
   if(has(3))html+='<div class="placed filmCamera">'+J.charm(3)+'</div>';
   if(has(5))html+='<div class="placed clover">'+J.charm(5)+'</div>';
   if(has(6))html+='<div class="placed mapFold">'+J.charm(6)+'</div>'
  }
  if(scene==='pier'){
   if(has(7))gather(3);
   if(has(0))html+='<div id="travelLamb" class="placed bench-lamb">'+J.charm(0)+'</div>';
   if(data.line.sun)html+='<div class="homeLight"></div>'
  }
  goods.innerHTML=html;
  if(R.isReduced&&scene==='pier')lamb()
 }
 function extra(scene){
  // Hit regions are appended after the large scenic buttons. A drag still belongs to the lens.
  const rows=[];
  if(scene==='cabin'){
   if(has(7))rows.push(['bottle','看看星星瓶',886,676,105,126,886,624,true]);
   if(has(3))rows.push(['film','冲洗沿途的照片',456,721,119,104,458,680,true]);
   if(has(5))rows.push(['goodLuck','四叶草',566,820,69,70,566,820,true]);
   if(has(6))rows.push(['route','展开路线图',996,790,131,92,996,790,true])
  }
  if(scene==='pier'){
   if(data.bag.length)rows.push(['arrivalCase','到站的行李',1270,682,115,138,1273,666,true]);
   if(has(0))rows.push(['lamb','摇一摇小羊的铃铛',840,747,139,145,834,686,true]);
   if(data.line.sun)rows.push(['beaconHome','点亮接站牌旁的灯',1258,109,144,173,1258,106,true])
  }
  return rows
 }
 function bagBody(scene){
  const canAct=i=>scene!=='platform'||[3,6].includes(i);
  const decals=data.bag.map(i=>canAct(i)?'<button type="button" data-charm="'+i+'" aria-label="'+labels[i]+'">'+J.charm(i)+'<b>'+names[i]+' ›</b></button>':'<span>'+J.charm(i)+names[i]+'</span>').join('');
  const notes=data.bag.map(i=>{
    let msg=memory[i];
    if(i===0&&scene==='pier')msg='小羊坐上了长椅。碰一碰它的金铃铛吧。';
    if(i===4&&scene==='pier')msg='熊妹睡了一路，醒来刚好赶上烟花。';
    if(i===7&&count())msg='收到了 '+count()+' 颗星光。'+(count()===3?'瓶子里的夜空，跟着你到了明年。':'还在路上。');
    if(i===6&&scene==='pier')msg='第一站到了。下一站，想去哪儿？';
    return '<p>'+msg+'</p>'
  }).join('');
  return '<div class="bag-goods">'+(decals||'')+'</div>'+
   (notes?'<div class="bag-notes">'+notes+'</div>':'<p class="rail-msg">轻装上车，沿途遇到喜欢的东西再带走。</p>')
 }
 function mapBody(scene){
  const step=stops.indexOf(scene);
  const names=['广州','月光海岸','东京湾'],sub=['23:59','沿途','00:00'];
  return J.head('ROUTE　·　BC-1231','跨年路线图')+
   '<div class="night-map"><div class="map-grid"></div><div class="map-compass" aria-hidden="true">✧</div><ol>'+names.map((name,i)=>
    '<li class="'+(i<=step?'traced ':'')+(i===step?'here':'')+'"><i></i><strong>'+name+'</strong><small>'+sub[i]+'</small></li>').join('')+'</ol>'+
    '<span>01　/　WINDOW SEAT</span><b>'+['候车','在途','抵达'][step]+'</b></div>'+
   '<p class="rail-msg">'+['今晚的第一笔，从广州开始。','月光海岸这一站，只看风景，不下车。','2027 年的第一站是东京湾。<br>下一站，待定。'][step]+'</p>'+
   '<p class="fine">时刻按广州时间标记</p><div class="row"><button class="ghost" data-dismiss>折好地图</button><button class="gold" id="mapPlans">翻到背面 · 旅行清单</button></div>'
 }
 function filmBody(scene){
  const idx=stops.indexOf(scene);
  return J.head('BC-1231　·　FILM 0'+(idx+1),'沿途的底片')+
   '<div class="travel-print"><img id="snapImage" alt="沿途纪念相片，长按保存"></div><div id="snapChoices">'+['秘密站台','月光海岸','东京湾'].map((name,i)=>'<button data-stop-photo="'+i+'" '+(i>idx?'disabled':'')+'>'+name+'</button>').join('')+'</div>'+
   '<p id="snapNote" aria-live="polite" class="fine">相纸正在显影……</p><div class="row"><button class="ghost" data-dismiss>收好相片</button><a id="saveSnap" class="gold" hidden download="Bread-Cafe-01.png">'+icon('save')+'保存相片</a></div>'
 }
 function drawLamb(ctx,img,x,y,w){
  const f=w/1672;
  ctx.save();ctx.translate(x+840*f,y+815*f);ctx.scale(f,f);
  ctx.shadowColor='#351507ae';ctx.shadowBlur=7*f;ctx.shadowOffsetY=5*f;
  ctx.drawImage(img,-70,-140,140,140);ctx.restore()
 }
 function develop(scene,prepare){
  let run=0;
  const shot=$('#snapImage'),save=$('#saveSnap'),note=$('#snapNote'),choices=R.all('[data-stop-photo]');
  async function print(i){
   const take=++run;if(i<0||i>stops.indexOf(scene))return;
   choices.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
   save.hidden=true;shot.style.opacity='0';text(note,'相纸正在显影……');R.sound('snap');
   const [pic,sheep]=await Promise.all([prepare(['platform',has(4)?'mate':'cabin','holiday'][i]),i===2&&has(0)?prepare('lamb','art/lamb-1.webp'):null]);
   if(!shot.isConnected||take!==run)return;
   if(!pic){text(note,'底片还没送来，再点一次站名试试。');return}
   const canvas=document.createElement('canvas'),w=1220,h=990;
   canvas.width=w;canvas.height=h;
   const c=canvas.getContext('2d');
   c.fillStyle='#fff7e7';c.fillRect(0,0,w,h);
   c.drawImage(pic,50,47,1120,630);if(sheep)drawLamb(c,sheep,50,47,1120);
   c.fillStyle='#634631';c.font='27px Georgia,serif';c.fillText('B R E A D   C A F É    /    N° 0'+(i+1),63,750);
   c.textAlign='right';c.fillText(i===2?'01 JAN 2027':'31 DEC 2026',w-64,750);
   c.textAlign='left';c.font='600 47px "Songti SC","STSong","SimSun",serif';c.fillStyle='#263043';
   c.fillText(['秘密站台','月光海岸','东京湾'][i],62,837);
   c.font='34px "Songti SC","STSong","SimSun",serif';c.fillStyle='#785c48';
   c.fillText(['车还没开，01 号的灯先亮了。',has(4)?'月亮、熊妹，和一整片安静的海。':'月光在海上，给列车铺了一条路。','新年的第一张照片，拍到了一个来接站的家伙。'][i],62,918);
   c.strokeStyle='#9c6543';c.lineWidth=4;c.translate(1044,865);c.rotate(-.18);c.beginPath();c.arc(0,0,82,0,Math.PI*2);c.stroke();
   c.fillStyle='#9c6543';c.font='27px Georgia';c.textAlign='center';c.fillText('BC · 1231',0,-8);c.fillText('SEAT 01',0,32);
   try{
    const image=canvas.toDataURL('image/png');shot.src=save.href=image;save.download='BC-1231-0'+(i+1)+'.png';
    await shot.decode();if(!shot.isConnected||take!==run)return;
    shot.style.opacity='1';save.hidden=false;text(note,'长按相片也可以保存。')
   }catch{if(take===run)text(note,'再点一次站名，试着重新冲印。')}
  }
  choices.forEach((el,i)=>el.onclick=()=>print(i));print(stops.indexOf(scene))
 }
 return {tick,has,extra,settle,bagBody,starStatus,count,onRoad,timings,lamb,drawLamb,mapBody,filmBody,develop}
})()
