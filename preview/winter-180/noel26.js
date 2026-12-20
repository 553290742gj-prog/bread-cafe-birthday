// Christmas Eve 2026. Classic deferred script, sharing the room's checked clock,
// renderer and dialogs. New keepsakes never replace a previous progress key.
'use strict'
noel26=(()=>{
 const assets26=new URL('./',visitor.src).href
 const cache=new Map()
 function get(name){
   if(cache.has(name))return cache.get(name)
   try{return localStorage.getItem(memoKey+'_noel26_'+name)||''}catch{return ''}
 }
 function keep(name,value='1'){
   cache.set(name,String(value))
   try{localStorage.setItem(memoKey+'_noel26_'+name,String(value))}catch{}
   source12=''
 }
 function picture(src){
   const img=new Image();img.decoding='async';img.src=src
   return img
 }
 function ready(img,ms=3800){
   if(img9(img))return Promise.resolve(true)
   return new Promise(resolve=>{
     const done=()=>{
       clearTimeout(timer);img.removeEventListener('load',done);img.removeEventListener('error',done)
       resolve(img9(img))
     }
     const timer=setTimeout(done,ms)
     img.addEventListener('load',done);img.addEventListener('error',done)
     if(img.complete)done()
   })
 }
 function canvas(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;return c
 }
 function modal(id,label,html){
   const dialog=document.createElement('dialog')
   dialog.id=id;dialog.className='noelModal26'
   dialog.setAttribute('aria-labelledby',label)
   dialog.innerHTML=html
   document.body.appendChild(dialog)
   return dialog
 }
 const sun=new Image(),sweets=new Image()
 const hasSun=()=>ready11&&get('charm')==='1'
 const stamped=()=>ready11&&get('stamp')==='1'
 const edge=[.101,.644]
 const sunSrc=assets26+'tiny26.webp',treatSrc=assets26+'pastry26.webp'
 function warm(){
   if(!ready11)return
   if(!noteInk31&&!queuedInk31){
     queuedInk31=true
     if(window.requestIdleCallback)requestIdleCallback(prepareInk31,{timeout:800})
     else setTimeout(prepareInk31,0)
   }
   if(!sun.src||sun.complete&&!sun.naturalWidth)sun.src=sunSrc
   if(get('treat')&&!sweets.src)sweets.src=treatSrc
   if(shift()&&!sharePic.src)showThrow()
 }
 function resetGift(){
   $('look26').hidden=true;parcel.classList.remove('review26')
   if(detail?.open)detail.close()
 }
 function revealed(again){
   if(!ready11)return
   parcel.classList.toggle('review26',again)
   $('look26').hidden=false
   $('look26').textContent=hasSun()?'看纸条和挂件':'看看前袋'
   $('ribbonHint').textContent=hasSun()?'今天也带上这一点晴天吧。':'前袋里，露出了一张小纸条。'
   if(!img9(trinket)){
     $('look26').textContent='先读纸条'
     $('ribbonHint').textContent=trinket.complete?'图片没加载好，读纸条时会重试。':'礼物图还在路上，可以先读纸条。'
   }
   bow9.setAttribute('aria-label',img9(trinket)?'黑色制服包，两根长提带，左侧有一只银色扣环。看看前袋里的纸条':'重新加载礼物图，并看看纸条')
   if(again)unwrap9.textContent='挂回衣架'
   trail27?.revealed()
 }
 function boxLight(p,x,y,w,t){
   p.save();p.globalCompositeOperation='lighter'
   const strength=Math.sin(pi*t)**2
   p.translate(x-w*.01,y+w*(.602-.036*t))
   p.rotate(.08)
   p.scale(w,w*.115)
   const shine=p.createRadialGradient(0,0,.018,0,0,.39)
   shine.addColorStop(0,'#fff4b7');shine.addColorStop(.46,'#ffbc5db0');shine.addColorStop(1,'#ff861200')
   p.fillStyle=shine;p.globalAlpha=.92*strength
   p.fillRect(-.45,-.45,.9,.9)
   p.restore()
 }
 // The bag artwork uses a 600 × 792 viewBox. Coordinates stay local to
 // the print, so the note and the charm keep their position during flight.
 // The note appears mid-lift, at different times on phones and tablets.
 // Cache its lettering, border and soft shadow before the reveal instead
 // of starting a font raster and a shadow filter on the first visible frame.
 let noteInk31=null,queuedInk31=false
 function prepareInk31(){
   if(noteInk31||!ready11)return
   const c=canvas(368,192),p=c.getContext('2d',{willReadFrequently:true})
   if(!p)return
   p.setTransform(2,0,0,2,184,136)
   paintInk31(p,360)
   noteInk31=c
 }
 function paintInk31(p,w){
   p.shadowColor='#000b';p.shadowBlur=w*.018;p.shadowOffsetY=-w*.005
   p.fillStyle='#ffebbc';p.fillRect(-65,-43,130,41)
   p.shadowColor='transparent';p.lineWidth=2;p.strokeStyle='#b86d43';p.strokeRect(-59,-37,118,44)
   p.fillStyle='#852b20';p.font='bold 17px Georgia';p.textAlign='center';p.fillText('NOËL',0,-13)
   p.fillStyle='#181718';p.fillRect(-68,-3,136,5)
 }
 function tag(p,w,h){
   if(!noteInk31)prepareInk31()
   p.save();p.translate(-w*.147,h*.201);p.rotate(.131)
   p.scale(w/600,w/600)
   if(noteInk31)p.drawImage(noteInk31,-92,-68,184,96)
   else paintInk31(p,w)
   p.restore()
 }
 function smallSun(p,x,y,width,swivel=0){
   p.save();p.translate(x,y);p.rotate(swivel)
   if(img9(sun)){
     const h=width*sun.naturalHeight/sun.naturalWidth
     p.shadowBlur=width*.11;p.shadowColor='#120704ad';p.shadowOffsetY=width*.069
     p.drawImage(sun,-width/2,-h*.07,width,h)
   }else{
     p.scale(width/100,width/100)
     p.lineWidth=4;p.strokeStyle='#f2bb68';p.beginPath();p.arc(0,9,9,0,pi*2);p.stroke()
     p.fillStyle='#ffab22'
     for(let i=0;i<8;i++){const a=i*pi/4;p.beginPath();p.arc(Math.cos(a)*33,65+Math.sin(a)*33,13,0,pi*2);p.fill()}
     p.fillStyle='#ffe38c';p.beginPath();p.arc(0,65,34,0,pi*2);p.fill()
     p.strokeStyle='#6d3421';p.lineWidth=3
     for(const x of [-13,13]){p.beginPath();p.arc(x,64,5,pi,pi*2);p.stroke()}
     p.beginPath();p.arc(0,69,5,0,pi);p.stroke()
   }
   p.restore()
 }
 function details(p,w,h,front){
   if(!ready11)return
   const x=w*(edge[0]-.5),y=h*(edge[1]-.5)
   if(front&&w>70)tag(p,w,h)
   if(hasSun()){
     smallSun(p,x,y,w*(w>94?.248:.37),reduceMotion||!front?0:.093*Math.sin(tick()*2.4))
   }else if(front&&!reduceMotion){
     p.save();p.globalCompositeOperation='lighter'
     starBeam(p,x,y,.084*w,.16+.71*Math.max(0,Math.sin(tick()*2.72))**5,2,tick()*.32)
     p.restore()
   }
 }

 let detail,drag=null,swing=null,drop=null
 const snapPoint=[.094+.812*edge[0],(-255+812*giftRatio9*edge[1])/830]
 const loose=[.789,.129]
 function inspect(){
   if(!ready11||state9!=='open'||!parcel.open||detail?.open)return
   warm()
   requestBag9()
   if(!detail){
     detail=modal('detail26','innerTitle26',`
       <section id="inBag26">
         <button class="dismiss26" id="closeBag26" aria-label="回到礼盒">×</button>
         <small class="gold26" id="insideLabel26">BREAD CAFÉ　·　NOËL</small>
         <h2 id="innerTitle26" tabindex="-1" autofocus></h2>
         <article id="paper26">
           <div class="postMark26">12 / 24</div>
           <h3>主包，圣诞快乐呀。</h3>
           <p>希望这个包里，<br>能装下好多好多喜欢的东西。</p>
           <p>偶尔也装一装，<br>出门时的好心情。</p>
           <div class="from26">—— 叮当</div>
         </article>
         <div id="closeUp26" hidden>
           <canvas id="closeBagArt26" width="1000" height="830" aria-label="制服包左边有一只银色扣环"></canvas>
           <button id="ring26" aria-label="把小太阳挂到这个扣环上"></button>
           <button id="sun26" aria-label="小太阳挂件，可以轻点，也可以拖到包的左边"><canvas width="310" height="387"></canvas></button>
         </div>
         <p id="insideLine26" role="status"></p>
         <div class="detailActions26"><button class="cream8" id="toggleBag26"></button>
         <button class="link26" id="returnBag26">回到礼盒</button></div>
       </section>`)
     $('closeBag26').onclick=()=>detail.close()
     detail.onclick=e=>{if(e.target===detail)detail.close()}
     detail.onclose=()=>{clearDrag();swing?.cancel();drop?.cancel();if(parcel.open&&state9==='open')revealed(parcel.classList.contains('review26'))}
     $('toggleBag26').onclick=()=>{
       if(!img9(trinket)){
         requestBag9(true)
         updateGift()
       }else if(detail.dataset.face==='paper')setSide(true)
       else if(!hasSun())clipSun()
       else detail.close()
     }
     $('returnBag26').onclick=()=>detail.dataset.face==='paper'?detail.close():setSide(false)
     $('ring26').onclick=()=>clipSun()
     setupSun()
     for(const img of [trinket,sun])img.addEventListener('load',()=>{if(detail.open)paintDetail()})
   }
   keep('note');setSide(false)
   detail.showModal();detail.scrollTop=0;rustle(.27,.86,.36)
 }
 function paintDetail(){
   const c=$('closeBagArt26'),p=c.getContext('2d')
   p.clearRect(0,0,1000,830)
   if(img9(trinket))p.drawImage(trinket,94,-255,812,812*giftRatio9)
   const q=$('sun26').firstElementChild.getContext('2d')
   q.clearRect(0,0,310,387);smallSun(q,155,27,310)
 }
 function setSide(solar){
   clearDrag();swing?.cancel();drop?.cancel()
   detail.dataset.face=solar?'sun':'paper'
   $('paper26').hidden=solar;$('closeUp26').hidden=!solar
   $('innerTitle26').textContent=solar?'随身带一点晴天':'从前袋抽出一张纸条'
   $('insideLabel26').textContent=solar?'小屋限定　·　虚拟挂件':'BREAD CAFÉ　·　NOËL'
   $('insideLine26').hidden=!solar
   $('toggleBag26').textContent=hasSun()?'看看小太阳':'给包挂一颗小太阳'
   if(!img9(trinket))$('toggleBag26').textContent=trinket.complete?'重新加载礼物图':'正在打开礼物图…'
   $('returnBag26').textContent=solar?'再看纸条':parcel.classList.contains('review26')?'回到小包':'回到礼盒'
   if(solar){paintDetail();setCharm();rustle(.15,1.05,.28)}
   else if(detail.open)rustle(.2,.89,.3)
   if(detail.open){$('innerTitle26').focus({preventScroll:true});detail.scrollTop=0}
 }
 function setCharm(){
   const on=hasSun(),target=on?snapPoint:loose,box=$('closeUp26'),key=$('sun26')
   key.style.left=target[0]*100+'%';key.style.top=target[1]*100+'%'
   key.setAttribute('aria-label',on?'晃一晃小太阳':'小太阳挂件，轻点挂好或拖到包左边的扣环')
   box.classList.toggle('clipped26',on)
   $('ring26').hidden=on
   $('ring26').style.left=snapPoint[0]*100+'%';$('ring26').style.top=snapPoint[1]*100+'%'
   $('toggleBag26').textContent=on?'收好纸条':'轻点挂好'
   $('insideLine26').innerHTML=on?'这样，阴天出门的时候，<br>也可以随身带着一点晴天啦。':'把小太阳拖到左边的金属环上，<br>或是轻点它，让它自己跳过去。'
 }
 function jingle(){
   if(!reduceMotion)swing=$('sun26').firstElementChild.animate?.([{transform:'rotate(-17deg)'},{transform:'rotate(12deg)'},{transform:'rotate(-7deg)'},{transform:'rotate(4deg)'},{transform:'rotate(0)'}],{duration:1160,easing:'ease-in-out'})
   if(ac&&audible){tone(1760,.38,0,.021);tone(2637.02,.38,.053,.021)}
 }
 function clipSun(){
   if(!detail?.open||detail.dataset.face!=='sun'||!ready11)return
   if(hasSun()){jingle();return}
   const el=$('sun26'),from=el.getBoundingClientRect()
   keep('charm');clearDrag();setCharm();trail27?.mark('sun')
   const to=el.getBoundingClientRect(),dx=from.x-to.x,dy=from.y-to.y
   const snap=Math.hypot(dx,dy)<58
   if(!reduceMotion&&el.animate){
     drop=el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+(dx*.35)+'px,'+(dy*.48-21)+'px) rotate(-8deg)'},{transform:'none'}],{duration:snap?203:515,easing:'cubic-bezier(.25,.72,.18,1)'})
     drop.onfinish=()=>{if(detail.open&&detail.dataset.face==='sun')jingle()}
   }else jingle()
 }
 function clearDrag(){
   if(!drag)return
   const el=$('sun26'),id=drag.id;drag=null
   if(el.hasPointerCapture(id))el.releasePointerCapture(id)
   el.style.transform='';$('closeUp26').classList.remove('near26')
 }
 function setupSun(){
   const el=$('sun26'),box=$('closeUp26')
   let stopClick=0
   el.onpointerdown=e=>{
     if(e.button!==0||drag||hasSun())return
     el.setPointerCapture(e.pointerId);stopClick=0
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,b:box.getBoundingClientRect(),moved:false}
   }
   el.onpointermove=e=>{
     if(!drag||e.pointerId!==drag.id)return
     const {b}=drag
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y
     if(!drag.moved&&Math.hypot(dx,dy)<5)return
     drag.moved=true
     const x=clamp(loose[0]*b.width+dx,0,b.width),y=clamp(loose[1]*b.height+dy,0,b.height)
     el.style.transform='translate('+(x-loose[0]*b.width)+'px,'+(y-loose[1]*b.height)+'px)'
     const dist=Math.min(Math.hypot(x-b.width*snapPoint[0],y-b.height*snapPoint[1]),Math.hypot(e.clientX-b.left-b.width*snapPoint[0],e.clientY-b.top-b.height*snapPoint[1]))
     drag.hit=dist<Math.max(39,b.width*.146)
     box.classList.toggle('near26',drag.hit)
   }
   el.onpointerup=e=>{
     if(e.pointerId!==drag?.id)return
     if(drag.moved){
       stopClick=tick()+.43
       if(drag.hit){clipSun();return}
       $('insideLine26').innerHTML='再往发光的圆环靠一点点，<br>也可以轻点小太阳。'
     }
     clearDrag()
   }
   el.onpointercancel=el.onlostpointercapture=clearDrag
   el.onclick=e=>{if(!e.detail||tick()>stopClick)clipSun()}
   addEventListener('resize',clearDrag)
 }
 let cardArt
 function parcelNote(p,x,y,w,alpha){
   if(!cardArt){
     cardArt=canvas(536,314)
     const c=cardArt.getContext('2d')
     stock26(c,536,314)
     c.strokeStyle='#ab754a';c.lineWidth=2;c.strokeRect(16,16,504,282)
     type26(c,'B R E A D   C A F É    /    12 · 24',268,69,21,brass,600,'center')
     type26(c,'主包，圣诞快乐呀。',268,153,44,wine,600,'center')
     type26(c,'—— 叮当',432,245,26,ink,500,'right')
   }
   p.save();p.translate(x,y);p.rotate(-.085);p.globalAlpha=alpha
   p.shadowBlur=21;p.shadowColor='#23070199';p.shadowOffsetY=6
   p.drawImage(cardArt,-w*.49,-w*.27,w*.98,w*.98*314/536);p.restore()
 }
 function updateGift(){
   if(img9(trinket)){source12='';dirty=true}
   if(!ready11||state9!=='open'||!parcel.open)return
   revealed(parcel.classList.contains('review26'))
   if(detail?.open&&detail.dataset.face==='paper'){
     $('toggleBag26').textContent=img9(trinket)?hasSun()?'看看小太阳':'给包挂一颗小太阳':
       trinket.complete?'重新加载礼物图':'正在打开礼物图…'
   }
 }
 trinket.addEventListener('load',updateGift)
 trinket.addEventListener('error',updateGift)
 $('look26').onclick=inspect

 // A pocket-sized souvenir. The same two high-resolution faces drive the
 // animated preview, long press and local download.
 const ink='#4d2921',wine='#8f2831',brass='#ae7342',pine='#24483e'
 function type26(p,str,x,y,size,color=ink,weight=500,align='left',max=900){
   p.fillStyle=color;p.textAlign=align;p.textBaseline='middle'
   p.font=weight+' '+size+'px '+getComputedStyle(document.body).fontFamily
   p.fillText(str,x,y,max)
 }
 function rule26(p,x,y,end,stroke=brass,width=2){
   p.beginPath();p.strokeStyle=stroke;p.lineWidth=width;p.moveTo(x,y);p.lineTo(end,y);p.stroke()
 }
 function round26(p,x,y,r,fill,stroke){
   p.beginPath();p.arc(x,y,r,0,pi*2)
   if(fill){p.fillStyle=fill;p.fill()}
   if(stroke){p.strokeStyle=stroke;p.stroke()}
 }
 function stock26(p,w,h){
   const wash=p.createLinearGradient(0,0,w*.8,h)
   wash.addColorStop(0,'#fff8e8');wash.addColorStop(.55,'#fcecd0');wash.addColorStop(1,'#e9c99a')
   p.fillStyle=wash;p.fillRect(0,0,w,h)
   for(let i=0;i<14000;i++){
     p.fillStyle=i%2?'#743a1a12':'#fffffd57'
     p.fillRect(hash(i+456)*w,hash(i+43)*h,2,1.8)
   }
 }
 function stamp(p,x,y,scale,back){
   p.save();p.translate(x,y);p.rotate(-.195);p.scale(scale,scale)
   p.globalAlpha=.88;p.lineWidth=4
   round26(p,0,0,112,null,wine);p.lineWidth=2;round26(p,0,0,103,null,wine)
   type26(p,'東 京',0,-54,34,wine,700,'center')
   rule26(p,-94,-27,94,wine,3);rule26(p,-94,27,94,wine,3)
   type26(p,'2026.12.24',0,0,30,wine,700,'center')
   type26(p,back?'小 屋 郵 便':'記 念',0,54,23,wine,600,'center')
   for(let i=0;i<380;i++){
     const u=(hash(i+6)-.5)*211,v=(hash(i+17)-.5)*211
     if(u*u+v*v<11000){p.fillStyle='#fde6c7a3';p.fillRect(u,v,3,1.8)}
   }
   p.restore()
 }
 function face26(back,mark){
   const c=canvas(1080,1400),p=c.getContext('2d'),sky=eve22.skyline
   stock26(p,1080,1400)
   p.lineWidth=3;p.strokeStyle=brass;p.strokeRect(30,30,1020,1340)
   p.lineWidth=1.8;p.strokeRect(39,39,1002,1322)
   const image=(y,h)=>{
     p.save();p.beginPath();p.rect(46,y,988,h);p.clip()
     p.fillStyle='#132336';p.fillRect(46,y,988,h)
     if(img9(sky))p.drawImage(sky,46,y,988,660)
     else if(img9(poster)){
       const z=poster.naturalWidth/AW,src=209*z
       p.drawImage(poster,1259*z,96*z,src,src*h/988,46,y,988,h)
     }
     const fade=p.createLinearGradient(46,0,1008,0)
     fade.addColorStop(0,'#0d1b2de6');fade.addColorStop(.42,'#0d1b2d8a');fade.addColorStop(.77,'#0d1b2d00')
     p.fillStyle=fade;p.fillRect(46,y,988,h)
     for(let i=0;i<152;i++)round26(p,66+954*hash(i+66),y+h*hash(i+243),1.3+2*hash(i+100),'#fff9dacc')
     p.restore()
   }
   if(!back){
     image(46,612)
     type26(p,'B R E A D   C A F É     /     N O Ë L',95,117,28,'#ffe6b2',600)
     type26(p,'东京',88,270,128,'#fff8e2',700)
     type26(p,'圣诞特快',93,398,73,'#ffe098',600)
     type26(p,'TOKYO CHRISTMAS',98,509,32,'#fff4d9',500)
     type26(p,'EXPRESS',98,557,32,'#fff4d9',500)
     p.fillStyle=wine;p.fillRect(46,663,988,83)
     type26(p,'圣 诞 小 屋     ›     东 京 的 圣 诞 夜',89,705,34,'#fff6e8',600)
     type26(p,'№   1224',990,705,32,'#ffebae',500,'right')
     type26(p,'乘  客',98,842,35,brass)
     type26(p,'主包',319,840,58,pine,700)
     rule26(p,91,908,987,'#b7804b77')
     type26(p,'出发日期',98,985,35,brass)
     type26(p,'某一个愿望实现的冬天',319,985,46,ink,500,'left',671)
     type26(p,'有 效 期',98,1090,35,brass)
     type26(p,'一直有效',319,1090,46,ink)
     if(mark)stamp(p,858,833,.93,false)
   }else{
     type26(p,'B R E A D   C A F É     /     冬 日 邮 局',89,112,29,pine,600)
     rule26(p,83,169,995,'#ad7d52a8')
     if(mark)stamp(p,872,285,.94,true)
     else{
       p.save();p.setLineDash([7,7]);p.lineWidth=3;p.strokeStyle=brass;p.strokeRect(772,212,184,176);p.restore()
       type26(p,'盖章处',864,302,33,brass,400,'center')
     }
     type26(p,'主包，',105,326,59,ink,600)
     const rows=['你说过，也想看看东京的圣诞。','所以，先把这张票留给你。','','出发的日子，就先空着吧。','等你想去的那天，再填上。']
     for(let i=0;i<6;i++){
       const y=478+i*109
       rule26(p,99,y+44,982,'#93583e5c',2)
       if(i<5)type26(p,rows[i],105,y,48,ink,400,'left',870)
     }
     type26(p,'—— 叮当',942,1022,45,wine,500,'right')
   }
   p.save();p.setLineDash([13,10]);rule26(p,41,1180,1039,brass,3);p.restore()
   type26(p,back?'愿有一场雪，刚好赶上你。':'窗 边 席     ·     圣 诞 纪 念 车 票',90,1276,back?36:32,pine,600)
   type26(p,'12 / 24',973,1276,42,wine,600,'right')
   p.globalCompositeOperation='destination-out'
   for(const x of [0,1080])round26(p,x,1180,35,'#000')
   return c
 }
 async function rail(){
   if(!ready11)return
   winter17.page20('rail26','BREAD CAFÉ　·　1224','旧书里的一张票',`
     <div class="season26" id="pass26">
       <button id="train26" type="button" aria-label="翻到车票背面" disabled><img id="passArt26" alt="正在印制纪念车票"></button>
       <div class="admin26"><p class="dim17" id="passLine26" role="status">正在印制车票…</p>
       <div class="row17"><button id="flip26" disabled>翻到背面</button><button id="press26" disabled>盖纪念章</button></div>
       <a class="cream8" id="savePass26" download="主包的东京圣诞车票.png" hidden>保存正反面</a>
       <small>也可以长按保存当前这一面</small></div>
     </div>`)
   const pass=$('pass26'),art=$('passArt26'),flip=$('flip26'),btn=$('train26'),punch=$('press26'),save=$('savePass26')
   let back=false,busy=false,faces=[]
   const active=()=>pass.isConnected&&$('atelier17').open
   function render(){
     if(!active())return
     const marked=stamped()
     faces=[face26(false,marked),face26(true,marked)]
     const m=canvas(1080,2820),p=m.getContext('2d')
     p.fillStyle='#102927';p.fillRect(0,0,1080,2820)
     p.drawImage(faces[0],0,0);p.drawImage(faces[1],0,1420)
     save.href=m.toDataURL('image/png')
     save.hidden=false
     faces=faces.map(c=>c.toDataURL('image/png'))
     draw()
   }
   function draw(){
     const caption=back?'你说过，也想看看东京的圣诞。所以，先把这张票留给你。出发的日子，就先空着吧。等你想去的那天，再填上。—— 叮当':'东京圣诞特快，乘客主包，目的地东京的圣诞夜。出发日期为某一个愿望实现的冬天，一直有效。'
     art.src=faces[back?1:0];art.alt=caption
     flip.textContent=back?'翻回正面':'翻到背面';btn.setAttribute('aria-label',flip.textContent+'。'+caption)
     $('passLine26').textContent=back?'票背留了几行字，是给主包的。':'靠窗的座位，给主包留好了。'
     punch.textContent=stamped()?'已盖章':'盖纪念章';punch.disabled=stamped()
     flip.disabled=btn.disabled=false
   }
   async function turn(){
     if(busy)return
     busy=true;rustle(.22,1,.4)
     const tilt=async (a,b)=>{if(!reduceMotion&&art.animate)await art.animate([{transform:a},{transform:b}],{duration:175,easing:'ease-in-out'}).finished.catch(()=>{})}
     await tilt('none','perspective(580px) rotateY(88deg)')
     if(!active())return
     back=!back;draw();if(back)trail27?.mark('back')
     await tilt('perspective(580px) rotateY(-88deg)','none')
     busy=false
   }
   btn.onclick=flip.onclick=turn
   punch.onclick=()=>{
     if(busy||stamped())return
     keep('stamp');trail27?.mark('stamp');rustle(.3,.8,.19);tone(146.83,.18,0,.089)
     render();$('passLine26').textContent='盖好啦。正反两面都留着平安夜的邮戳。'
     if(!reduceMotion)art.animate?.([{transform:'scale(1)'},{transform:'scale(.963)'},{transform:'scale(1)'}],{duration:300})
   }
   eve22.loadSkyline()
   const sky=eve22.skyline
   if(!await ready(sky,2400)&&!sky.complete)sky.addEventListener('load',render,{once:true})
   render()
 }

 let backNote,postTimer
 function postscript(){
   if(!ready11||!mailOpen||backNote?.open)return
   if(!backNote){
     backNote=modal('ps26','psLine26',`<section id="lastLeaf26">
       <div id="envelope26">
         <small>POST SCRIPT　　/　　12 · 24</small>
         <div id="psLine26">P.S. 明年的圣诞愿望，<br>已经开始偷偷准备了。</div>
         <svg id="inkSun26" viewBox="0 0 86 78" fill="none" stroke="#b76529" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" aria-hidden="true">
           <path d="M37 17C22 18 16 34 19 44S31 64 45 61S67 46 63 32S47 14 34 18 M27 35Q30 28 33 34M48 34Q51 28 54 34M33 44Q41 52 49 43"/>
           <path d="M39 10L37 3M56 13L59 7M66 22L72 16M72 35L81 34M70 51L78 54M59 62L63 71M44 67L43 75M27 65L24 73M15 55L8 61M12 43L4 41M14 29L6 23M23 16L18 10"/>
         </svg>
       </div>
       <button type="button" id="nextStar26" autofocus>去点亮树顶的星星　›</button>
     </section>`)
     $('nextStar26').onclick=()=>backNote.close()
     backNote.onclick=e=>{if(e.target===backNote)backNote.close()}
     backNote.onclose=()=>{
       cancelAnimationFrame(postTimer)
       hush(false)
       if(!document.querySelector('dialog[open]'))firstStar12()
     }
   }
   hush(true);backNote.showModal()
   if(reduceMotion)return
   rustle(.26,.82,.51)
   let last=performance.now(),elapsed=0
   function turn(t){
     if(!backNote.open)return
     if(!document.hidden)elapsed+=clamp(t-last,0,130)
     last=t
     if(elapsed>=6150){backNote.close();return}
     if(elapsed>1000&&!openingPoint12?.ink){
       const r=$('inkSun26').getBoundingClientRect()
       openingPoint12=[(r.x+r.width*.5)/W,(r.y+r.height*.5)/H];openingPoint12.ink=true
     }
     postTimer=requestAnimationFrame(turn)
   }
   postTimer=requestAnimationFrame(turn)
 }
 // Everything from here down is drawn in panoramic room coordinates.
 // A real foreground ridge cuts off the rising sun, leaving the mullions dark.
 function dawn(a,t){
   if(a.index<4)return
   const dt=Math.max(0,t-a.written)
   const slide=a.done?3:a.index-4+clamp(dt/ending12[a.index][1],0,1)
   const k=reduceMotion?(a.done?0:.94):smooth(slide/.95)*(a.done?1-smooth((t-a.ended)/2.45):1)
   const rise=reduceMotion?1:smooth((slide-.26)/1.53)
   const sx=1313+rise*4,sy=249-rise*28
   g.save()
   dusk(1360,185,.58-.28*k)
   g.translate(...proj(0,0));g.scale(H/vh,H/vh)
   warmPane10(t,.51*(1-k));moonHalo(t,.32,.04)
   g.save();eve22.outside()
   g.globalCompositeOperation='screen'
   const tint=g.createLinearGradient(0,106,0,284)
   for(const [y,col] of [[0,'#162a5b10'],[.36,'#dc567850'],[.54,'#e6716e99'],[.69,'#ffad7073'],[.84,'#c95f4d35'],[1,'#db776300']])tint.addColorStop(y,col)
   g.globalAlpha=k;g.fillStyle=tint;g.fillRect(1272,90,199,265)
   pool(sx,229,130,35,.74*k,'255,128,64')
   pool(1416,220,74,37,.49*k,'244,130,123')
   pool(sx,sy-1,60,48,.68*k,'255,166,67')
   for(let i=0;i<19;i++){
     const x=1280+hash(i*35)*160,y=191+hash(i+50)*34
     pool(x,y,9+hash(i*71)*22,.27+hash(67+i)*.6,k*.21,'255,202,135',-.036)
   }
   g.save()
   // Only the solar disc is occluded. Soft atmospheric light continues across the peaks.
   g.beginPath();g.moveTo(1282,172);g.lineTo(1340,166);g.lineTo(1340,239)
   for(const [x,y] of [[1335,237],[1332,235],[1326,233.7],[1323,232],[1321,232.6],[1317,230],[1315,230],[1309,228],[1306,227],[1299,231],[1296,232],[1282,240]])g.lineTo(x,y)
   g.closePath();g.clip()
   g.globalAlpha=k
   g.globalCompositeOperation='lighter'
   pool(sx,sy,28,20,.57*k,'255,183,88')
   pool(sx,sy,76,.85,.42*k,'255,218,135')
   g.globalCompositeOperation='source-over';g.globalAlpha=k
   const sunColor=g.createLinearGradient(0,sy-11,0,sy+11)
   sunColor.addColorStop(0,'#fffdf1');sunColor.addColorStop(.65,'#fff9bf');sunColor.addColorStop(1,'#ffdb8b')
   round26(g,sx,sy,10.6,sunColor)
   g.restore()
   g.globalCompositeOperation='screen'
   pool(sx,sy,33,33,.63*k,'255,205,140')
   pool(sx,sy+34,11,41,.31*k,'255,177,92')
   if(!reduceMotion&&slide<.68){
     const from=track12(1),u=smooth(slide/.65)
     const lane=p=>[lerp(from[0],sx,p)-21*Math.sin(pi*p),lerp(from[1],230,p)-14*Math.sin(pi*p)]
     g.globalCompositeOperation='lighter'
     if(u>0)sparkleTrail12(lane,u,.25,1-u*.71,t,62,3)
     beacon12(...lane(u),6*(1-u*.77),1-u,t)
   }
   g.restore()
   g.globalCompositeOperation='lighter'
   pool(1290,213,58,70,.15*k,'255,138,61')
   pool(1322,285,55,1.5,.58*k,'255,197,121',-.035)
   pool(1379,429,110,6,.43*k,'255,178,100')
   pool(1508,319,42,151,.15*k,'255,146,68',-.27)
   g.restore()
 }

 // Choosing a dessert is separate from the rotating daily menu, so opening
 // today's napkin never changes the saved seat or the printed drink order.
 const treats=[
   ['星星黑芝麻 Gelato','现磨黑芝麻和羊奶，配一颗酥酥的小星星。'],
   ['玫瑰树莓小蛋糕','酸一点的树莓夹在中间，玫瑰只留一缕香。'],
   ['草莓圣诞树','从树尖吃到最底下，每一层都有一颗草莓。'],
   ['冬橘挞','给橘子剥了两遍。那层白色的筋，也仔细挑掉了。'],
   ['黑芝麻烤木薯','边上烤得焦香，中间软糯。挑了三块挨着烤盘边的。'],
   ['芝麻脆片豆乳布丁','豆乳布丁很嫩，芝麻脆片等你来掰。']
 ]
 function picked(){
   const raw=get('treat')
   return ready11&&/^[0-5]$/.test(raw)?Number(raw):-1
 }
 const special=()=>treats[picked()]?.[0]
 function scoop(p,i,x,y,w){
   if(!img9(sweets)||!treats[i])return
   const side=sweets.naturalWidth/3
   p.drawImage(sweets,(i%3)*side+1,Math.floor(i/3)*side+1,side-2,side-2,x,y,w,w)
 }
 function cabinet(){
   if(!ready11)return
   if(!sweets.src||sweets.complete&&!sweets.naturalWidth)sweets.src=treatSrc
   let chosen=Math.max(0,picked())
   winter17.page20('cabinet26','CHRISTMAS　·　PÂTISSERIE','给主包留的六份甜点',`
     <div class="season26" id="counter26">
       <div class="counterTop26"><canvas width="510" height="510" id="dish26" role="img"></canvas>
         <strong id="treat26" aria-live="polite"></strong>
         <p id="kitchen26"></p>
       </div>
       <section id="choice26"><div id="case26" role="group" aria-label="挑一份甜点"></div>
         <p class="dim17" id="dessertLine26">挑一份，放到平安夜的留影里。</p>
         <button class="cream8" id="plate26">就要这一份</button></section>
     </div>`)
   const tray=$('case26'),card=$('dish26'),counter=$('counter26')
   function plate(animated){
     const p=card.getContext('2d')
     p.clearRect(0,0,510,510)
     const y=[-28,-6,2,-38,-20,-13][chosen]
     scoop(p,chosen,3,y,504)
     card.setAttribute('aria-label',treats[chosen][0])
     $('treat26').textContent=treats[chosen][0]
     $('kitchen26').textContent=treats[chosen][1]
     for(const [i,b] of [...tray.children].entries())b.setAttribute('aria-pressed',i===chosen?'true':'false')
     $('plate26').textContent=chosen===picked()?'搭一杯喜欢的':'就要这一份'
     if(animated&&!reduceMotion)card.animate?.([{transform:'translateY(-7px) rotate(-4deg)',opacity:.3},{transform:'none',opacity:1}],{duration:265,easing:'ease-out'})
   }
   treats.forEach(([title],i)=>{
     const b=document.createElement('button'),thumb=canvas(176,176)
     b.type='button';b.setAttribute('aria-label',title);b.className='sweet26'
     const label=document.createElement('span');label.textContent=['黑芝麻','玫瑰树莓','草莓','冬橘','木薯','豆乳布丁'][i]
     b.append(thumb,label);tray.append(b)
     b.onclick=()=>{chosen=i;plate(true);tone([523.25,587.33,659.25,783.99,880,987.77][i],.55,0,.031)}
   })
   const draw=()=>{
     if(!counter.isConnected)return
     tray.querySelectorAll('canvas').forEach((b,i)=>scoop(b.getContext('2d'),i,3,0,170))
     counter.classList.toggle('noKitchen26',!img9(sweets));plate(false)
   }
   draw()
   if(!img9(sweets))sweets.addEventListener('load',draw,{once:true})
   $('plate26').onclick=()=>{
     keep('treat',chosen);trail27?.mark('dessert')
     chime([783.99,987.77],.135)
     winter17.route('order')
   }
 }
 function cabinetLink(){
   if(!ready11)return
   const menu=$('daily21')
   if(!menu||$('cabinet26'))return
   const specialButton=document.createElement('button')
   specialButton.type='button';specialButton.id='cabinet26'
   specialButton.innerHTML='<b></b><span>圣诞甜品柜　›</span>'
   specialButton.querySelector('b').textContent=special()||'再挑一份甜点'
   specialButton.onclick=cabinet
   menu.before(specialButton)
 }

 const sharePic=new Image()
 function shift(){return ready11&&winter17.covered()?clamp(Number(get('edge'))||0,0,3):0}
 function throwTexture(){return shift()>0&&img9(sharePic)?sharePic:knit12}
 function showThrow(){
   if(!ready11)return
   if(!sharePic.src||sharePic.complete&&!img9(sharePic))sharePic.src=assets26+'share26.webp'
   if(img9(sharePic))renderWool12()
   else sharePic.onload=()=>{if(shift())renderWool12()}
 }
 function sofa(cover,onTuck){
   const scene=$('friends17');portraitLayer(scene)
   if(!ready11)return
   showThrow()
   const pull=document.createElement('button'),restore=document.createElement('button')
   const side=sharePic.cloneNode(false)
   side.alt='';side.className='side26'
   scene.insertBefore(side,$('snack17'))
   const stocking=side.cloneNode(false);stocking.className='pairSocks26'
   scene.insertBefore(stocking,$('snack17'))
   for(const im of [side,stocking])im.onerror=()=>im.remove()
   pull.id='tug26';restore.id='even26'
   pull.type=restore.type='button'
   pull.setAttribute('aria-label','轻点美乐蒂，把红毯子向左挪一点')
   restore.setAttribute('aria-label','轻点库洛米，把红毯子分回一半')
   scene.append(pull,restore)
   const tip=document.createElement('p')
   tip.className='dim17';tip.id='sofaLine26'
   $('say17').after(tip)
   function draw(i){
     scene.dataset.tug=i
     tip.textContent=i===3?'轻点库洛米，把毯子分回去。':'轻点美乐蒂，看看毯子会往哪边挪。'
     $('say17').textContent=[
       '毯子一人一半，小太阳留在中间。',
       '美乐蒂那边，好像又暖和了一点。',
       '库洛米低头看了看自己这边的毯子。',
       '好像有人把毯子分得有点不太公平。'
     ][i]
   }
   function give(i){
     if(!cover())onTuck()
     keep('edge',i)
     renderWool12();draw(i);rustle(.23,.9,.4)
     if(i===3)chime([783.99,659.25,523.25],.16)
     if(!i)$('say17').textContent='又挤到一起啦。现在两边都暖和了。'
   }
   pull.onclick=()=>give((shift()+1)%4)
   restore.onclick=()=>give(0)
   $('tuck17').addEventListener('click',()=>{
     keep('edge',0);scene.dataset.tug=0
     if(cover())renderWool12()
     tip.textContent='轻点美乐蒂，看看毯子会往哪边挪。'
   })
   if(cover())draw(shift())
   else{scene.dataset.tug='0';tip.textContent='轻点美乐蒂，给她多盖一点毯子。'}
 }

 // The same new fabric is registered to the nose in four different frames.
 // Its soft edge ends above the hands. Draw it with the head transform, so
 // the eyes never lag a frame behind a lean, a moving camera or the video.
 const cheek=picture(assets26+'cheeks26.webp')
 let faceLayer=null
 function face(p,x,y,scale,angle=0){
   if(!faceLayer)return
   p.save();p.translate(x,y);p.rotate(angle);p.scale(scale,scale)
   p.drawImage(faceLayer,-152,-126);p.restore()
 }
 function portraitLayer(scene){
   if(!scene||!faceLayer||scene.querySelector('.softFace26'))return
   const layer=canvas(1587,991)
   layer.className='softFace26';layer.setAttribute('aria-hidden','true')
   face(layer.getContext('2d'),648,556,1)
   scene.append(layer)
 }
 let menuPhoto
 function menuArt(){
   const button=document.querySelector('#work17 [data-go="toys"]')
   if(!button||!faceLayer||!img9(poster))return
   if(!menuPhoto){
     const c=canvas(512,274),p=c.getContext('2d')
     p.scale(2.32,2.32);p.translate(-1615,-464)
     p.drawImage(poster,0,0,AW,AH)
     face(p,1697.5,536.1,.398,-.055)
     menuPhoto='url("'+c.toDataURL('image/jpeg',.94)+'") center 47%/cover'
   }
   button.style.setProperty('--pic17',menuPhoto)
 }
 function registerFace(){
   if(!img9(cheek))return
   faceLayer=canvas(246,201)
   const p=faceLayer.getContext('2d'),alpha=canvas(246,201),a=alpha.getContext('2d')
   const contour=new Path2D('M53 147 C44 97 107 71 160 66 Q199 67 216 86 Q225 119 207 134 Q188 151 167 146 L126 148 Q76 177 53 147Z')
   // A soft transition all around the fur, including browsers without canvas.filter.
   a.fill(contour)
   const feather=canvas(246,201),m=feather.getContext('2d')
   m.globalCompositeOperation='lighter';m.globalAlpha=.04
   for(let i=0;i<25;i++){
     const r=7*Math.sqrt(i/25)
     m.drawImage(alpha,r*Math.cos(i*2.4),r*Math.sin(i*2.4))
   }
   p.drawImage(cheek,0,0);p.globalCompositeOperation='destination-in';p.drawImage(feather,0,0)
   portraitLayer($('sheet').querySelector('figure'));portraitLayer($('friends17'));menuArt()
   dirty=true;source12=''
 }
 if(img9(cheek))registerFace()
 else cheek.onload=registerFace

 let printBase,baseName=''
 async function prepareArt(){
   const name=!winter17.covered()?'cream':shift()?'shift':'red'
   if(name!==baseName||!img9(printBase)){
     baseName=name
     printBase=picture({cream:assets26+'cream26.webp',red:assets26+'red26.webp',shift:assets26+'shift26.webp'}[name])
   }
   warm()
   const items=[printBase,cheek]
   if(hasSun())items.push(sun)
   if(special())items.push(sweets)
   if(winter17.hasWish())items.push($('star17'))
   await Promise.all(items.map(im=>ready(im)))
   if(!img9(printBase)||!special()){
     if(!img9(art12)&&art12.src)await ready(art12)
     if(!img9(printBase)&&!img9(art12))throw Error('Room print unavailable')
   }
 }
 function printScene(p){
   const complete=img9(printBase)
   p.drawImage(complete?printBase:art12,0,0,1024,1536)
   if(!complete)p.drawImage(rim14,682.6,1028.8,184,59.3)
   face(p,473,900,.887,-.052)
   const chosen=picked()
   if(complete&&chosen>=0&&img9(sweets)){
     p.save()
     p.shadowColor='#260900c2';p.shadowBlur=15;p.shadowOffsetY=11
     // Each plate sits on the same table, irrespective of dessert height.
     const bottom=chosen<3?1277:1291
     scoop(p,chosen,477,bottom-286,286)
     p.restore()
   }else if(complete&&img9(art12)){
     p.save()
     p.clip(new Path2D('M550 1189 Q548 1163 573 1144 Q592 1115 613 1117 Q631 1102 658 1118 Q701 1126 712 1152 Q740 1170 729 1211 Q719 1235 618 1227 Q550 1225 550 1189Z'))
     p.drawImage(art12,0,0,1024,1536);p.restore()
   }
   if(chosen>=0&&(!complete||!img9(sweets))){
     // When a dessert image is offline, save her actual choice on a table card.
     p.save();p.translate(533,1244);p.rotate(.104)
     p.shadowColor='#210909a3';p.shadowBlur=14;p.shadowOffsetY=6
     p.fillStyle='#ffedc9';p.fillRect(-125,-43,250,86);p.shadowColor='transparent'
     type26(p,'B R E A D　C A F É',0,-20,13,brass,600,'center')
     type26(p,special(),0,12,24,wine,600,'center',222);p.restore()
   }
   if(winter17.hasWish()){
     p.save();p.translate(148,581);p.rotate(-.12)
     const star=$('star17'),glow=p.createRadialGradient(0,0,3,0,0,63)
     glow.addColorStop(0,'#ffeab5d9');glow.addColorStop(1,'#ffbd5400')
     p.fillStyle=glow;p.fillRect(-65,-65,130,130)
     if(img9(star))p.drawImage(star,-34,-58,68,68*star.naturalHeight/star.naturalWidth)
     p.restore()
   }
   // The school bag stays in the entrance hall, outside this photograph.
   if(stamped()){
     p.save();p.translate(624,618);p.rotate(-.085)
     p.fillStyle='#eed09b';p.fillRect(-31,-13,62,26)
     p.fillStyle=wine;p.fillRect(-28,-9,37,5)
     type26(p,'TOKYO',-28,3,7,wine,700)
     stamp(p,20,0,.079,false);p.restore()
   }
 }

 // Read the exact clock used by the letter. Keep these accents entirely
 // cosmetic, so a missed frame or a suspended phone cannot skip a story beat.
 let lastSecond=0,lastSleigh=-99,flakes=35
 function clockStep(t){
   if(anchor11===null||ready11)return
   const left=left11()/1000,second=Math.ceil(left)
   if(second===lastSecond)return
   lastSecond=second
   flakes=35+Math.round(72*smooth((600-left)/440))
   if(left<=0||left>600||!started||!audible||!ac||ac.state!=='running'||!listener||
      passage||globe.open||nightQuiet&&!eve11.open)return
   if(second<=60){
     // Felted escapement. Short, non-melodic, alternating ticks behind the clock.
     ring(listener.tower.input,second%2?958:733,.019,.082,0,[[1,1,1],[2.78,.38,.48],[4.43,.16,.33]])
   }else if(!ambient21.flying&&t-lastSleigh>54&&left>68){
     lastSleigh=t;sleighBells()
   }
 }
 const waiting=()=>ready11&&-left11()<300000
 let bookTab,fireAt=-9,nextFire=0,pausedAt=0
 function bookmark(t){
   if(!bookTab){
     bookTab=canvas(360,158)
     const p=bookTab.getContext('2d')
     const tint=p.createLinearGradient(0,0,48,155)
     tint.addColorStop(0,'#9c5b28');tint.addColorStop(.22,'#e3ae63')
     tint.addColorStop(.4,'#ffe2a6');tint.addColorStop(1,'#eac178')
     p.fillStyle=tint;p.fillRect(0,0,360,158)
     p.fillStyle='#891d21';p.fillRect(0,29,360,36)
     p.fillRect(18,80,158,5);p.fillRect(18,96,98,5)
     type26(p,'TOKYO',20,134,27,'#603314',800)
     type26(p,'24',309,124,51,'#632513',800,'center')
     for(let j=0;j<158;j+=18)p.clearRect(248,j,6,9)
   }
   g.save();g.translate(1434.1,410.2);g.transform(.913,-.103,.29,.82,0,0)
   g.shadowColor='#1d0402';g.shadowBlur=3;g.shadowOffsetY=3
   g.drawImage(bookTab,0,0,29,12.7)
   g.shadowColor='transparent';g.fillStyle='#49131155';g.fillRect(0,0,29,12.7)
   g.restore()
   const light=reduceMotion?.35:.19+.53*Math.max(0,Math.sin(t*1.8))**5
   g.globalCompositeOperation='lighter'
   pool(1456,414,10,7,.09+light*.17,'255,192,90')
   starBeam(g,1458,412,4+light*5,light,2,.31)
 }
 function frame(t){
   if(!ready11||cx+half<1256||cx-half>1652)return
   const age=-left11()/3600000
   g.save();g.translate(...proj(0,0));g.scale(H/vh,H/vh)
   g.globalAlpha=1;g.globalCompositeOperation='source-over'
   if(cx+half>1424&&cx-half<1477)bookmark(t)
   if(!winter17.playing()&&!passage&&!eve11.open){
     if(age>=18&&age<24&&!reduceMotion){
       const still=Math.abs(cx-1374)<half*.78&&!tr&&!auto&&!pointers.size&&Math.abs(speed)<2
       if(!still||ambient21.flying||fxList.some(a=>a.id==='visit'))pausedAt=0
       else if(!pausedAt)pausedAt=t
       else if(t-pausedAt>1.35&&t>=nextFire){fireAt=t;nextFire=t+34+hash(Math.floor(t))*19}
       if(t-fireAt<4.7){
         eve22.outside()
         eve22.burst(1393,218,35,t-fireAt,0)
         eve22.burst(1308,205,23,t-fireAt-.83,2)
       }
     }else if(age>=29&&age<36){
       const k=Math.sin(pi*(age-29)/7)
       g.globalCompositeOperation='lighter'
       pool(1389,149,111,104,k*.18,'255,213,138')
       for(let j=0;j<3;j++){
         pool(1487+j*20,282-j*20,223,28-j*6,k*(.056-j*.011),'255,204,126',.85)
       }
       if(!reduceMotion)for(let j=0;j<19;j++){
         const u=(hash(j+595)+t*.036)%1
         const x=1439+123*u+(hash(j+12)-.5)*51
         const y=194+145*u+14*Math.sin(t*.28+j*84)
         pool(x,y,1.15,1.15,.54*k*Math.sin(u*pi),'255,238,184')
       }
     }
   }
   g.restore()
 }
 if(ready11)warm()
 dirty=true
 return {hasSun,resetGift,revealed,parcelNote,warm,inspect,boxLight,details,stamped,rail,special,cabinet,cabinetLink,sofa,throwTexture,prepareArt,printScene,face,menuArt,letterArt:()=>portraitLayer(sheet.querySelector("figure")),postscript,dawn,clockStep,waiting,frame,get hasFace(){return !!faceLayer},get flakes(){return ready11?35:flakes}}
})()
