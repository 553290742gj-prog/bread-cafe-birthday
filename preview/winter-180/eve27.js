// A small itinerary over the room's existing dialogs. The server-calibrated
// clock, story bookmark, gifts and wish remain authoritative in the room.
'use strict'
trail27=(()=>{
 const key=memoKey+'_starlit27'
 const saved=()=>{try{
   const x=JSON.parse(localStorage.getItem(key)||'{}')
   return x&&typeof x==='object'&&!Array.isArray(x)?x:{}
 }catch{return {}}}
 const memory=saved()
 let unlocked=false,flying=false,queue=false,delayTimer=0,waitUntil=0
 let action='',anchorValue='',beforeSwitch=0
 const ids=['gift','extra13','visit','rail26','sock','sweet21','wish','toys']
 const names=['金缎带红礼盒','白盒里的四张券','窗台上的来客','东京圣诞车票','壁炉边的圣诞袜','今晚的甜点','留一颗心愿星','月光来信']
 const descriptions=[
   '留给你亲手解开。','旁边还有一份小礼物。',
   '有人在轻轻敲窗。','翻开旧书，盖一枚章。',
   '摇一摇铜铃。','挑一份甜点，留在合影里。',
   '写下来，或悄悄许个愿。','看月亮，拆信，点星，留影。'
 ]
 const memories=[
   '去玄关看看包和小太阳。','翻一翻收好的四张券。','重读窗台上的那张纸条。',
   '看看盖好章的纪念车票。','听一听铜铃，再抽一张。','回甜品柜看看。','重访树下的星光。','从沙发重温月亮的故事。'
 ]
 const svg=(path)=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>'
 const star=svg('<path d="M12 2C13 9 15 11 22 12C15 13 13 15 12 22C11 15 9 13 2 12C9 11 11 9 12 2Z"/>')
 const arrow=svg('<path d="M9 5l7 7-7 7"/>')
 const pathIcon=svg('<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>')
 const pad=i=>String(i).padStart(2,'0')
 const allCoupons=()=>((memory.coupons||0)&15)===15
 const charm=()=>!!(noel26?.hasSun()||memory.sun||memory.later)
 const claimed=()=>!!(ready11&&(secret&32))
 const active=()=>!!(ready11&&unlocked&&!memory.pause&&!memory.complete)
 const firstGift=()=>active()&&!claimed()
 const store=(k,v=1)=>{
   if(!ready11||memory[k]===v)return
   memory[k]=v
   try{localStorage.setItem(key,JSON.stringify(memory))}catch{}
 }

 function mark(k){
   if(!ready11)return
   store(k)
   const stage=$('atelier17').dataset.page
   if($('atelier17').open&&['mist','sock','stamp','back'].includes(k))queueMicrotask(()=>{
     if($('atelier17').open&&stage===$('atelier17').dataset.page)page(stage)
   })
   schedule()
 }
 function progress(){
   return [
     claimed()&&charm(),
     !!(secret&UNBOX13)&&allCoupons(),
     !!(secret&READ13)&&!!memory.sleigh,
     !!(memory.stamp||noel26?.stamped())&&!!memory.back,
     !!memory.sock,
     !!(memory.sweet&&noel26?.special()&&memory.bill),
     !!(winter17.hasWish()||memory.wish),
     !!((secret&SUN_END)&&(secret&SEEN_PHOTO)&&memory.postlude)
   ]
 }
 // A station can contain several real interactions. Saving what happened,
 // rather than advancing on a close button, makes detours and reloads safe.
 function goal(index){
   const i=index??progress().indexOf(false)
   const to=(id,label)=>({i,id,label})
   switch(i){
     case 0:return !claimed()?to('gift','拆开红礼盒'):to('pocket','看看包的前袋')
     case 1:return to('extra13',secret&UNBOX13?'接着翻圣诞券':'拆开白色礼盒')
     case 2:
       if(!(secret&READ13))return secret&DELIVER13?to('memo13','读窗台的纸条'):to('visit','看看谁在敲窗')
       return memory.mist?to('sleigh','去看雪橇'):to('fog','擦开窗上的雾')
     case 3:return to('rail26',!memory.back&&(noel26?.stamped()||memory.stamp)?'读一读车票背面':'翻开窗边的旧书')
     case 4:return to('sock','抽一张纸条')
     case 5:
       if(!memory.sweet)return to('sweet21','揭开小金匙的菜单')
       if(!noel26?.special())return to('cabinet26','挑一份甜点')
       return to('order','搭一杯热饮')
     case 6:return to('wish','去树下许愿')
     case 7:{
       const phase=eve22.place()
       if((secret&SUN_END)&&phase==='done')return (secret&SEEN_PHOTO)?to('ending','听听月亮的悄悄话'):to('photo','收下平安夜留影')
       if(phase==='sofa'||phase==='intro')return to('toys','去沙发找小太阳')
       return to('resume22',({verse:'接着看月亮',beam:'跟月光去书桌',letter:'接着读信',star:'去点亮树顶星',lit:'去看烟花',orbit:'接着看月亮',blessing:'听完最后的祝福'})[phase]||'接着读月光来信')
     }
     default:return to('map','翻看今晚的回忆')
   }
 }
 function dots(flags,index){
   return '<span class="lights27" aria-hidden="true">'+flags.map((ok,i)=>'<i class="'+(ok?'lit27':index===i?'now27':'')+'"></i>').join('')+'</span>'
 }
 const dock=document.createElement('section')
 dock.id='trail27';dock.hidden=true;dock.setAttribute('aria-label','平安夜漫游')
 dock.innerHTML='<button id="index27" aria-label="查看今晚的八站或暂停引导">'+pathIcon+'</button>'+
   '<button id="next27"><small id="status27"></small><b id="suggest27" aria-live="polite" aria-atomic="true"></b>'+arrow+'</button>'
 $('nav').after(dock)
 const track=$('next27'),gift=pins.gift
 const giftLabel=gift.querySelector('span')
 const setLabel=(el,t)=>{if(el.textContent!==t)el.textContent=t}
 function layout(){
   const s=H/vh,up=Math.round(s*54)+17
   const [x,y]=proj(814,519),limit=Math.max(74,Math.min(94,W*.209))
   const offset=Math.round(clamp(x,limit,W-limit)-x)
   const room=y-up>Math.max(94,H*.13)
   const a=up+'_'+offset+'_'+room
   if(a===anchorValue)return
   anchorValue=a
   gift.style.setProperty('--raise27',up+'px')
   gift.style.setProperty('--side27',offset+'px')
   gift.classList.toggle('short27',!room)
 }
 function updateLabels(){
   const fresh=!claimed()
   document.body.classList.toggle('wrapped27',fresh)
   document.body.classList.toggle('unwrap27',ready11&&fresh)
   document.body.classList.toggle('second27',!!(claimed()&&!(secret&UNBOX13)))
   if(fresh){
     const text=ready11?'主包，拆礼物啦':'主包的礼物'
     setLabel(giftLabel,text)
     gift.setAttribute('aria-label',ready11?'拆开系着金色蝴蝶结的红礼盒':'主包的红礼盒，查看平安夜倒计时')
   }else{
     setLabel(giftLabel,'再拆一次')
     gift.setAttribute('aria-label','再拆一次红礼盒')
   }
   const ext=pins.extra13
   setLabel(ext.querySelector('span'),secret&UNBOX13?'重看圣诞券':'白色礼盒')
   ext.setAttribute('aria-label',secret&UNBOX13?'重看四张圣诞券':'拆开白色礼盒')
 }
 function schedule(){
   if(queue)return
   queue=true;queueMicrotask(()=>{queue=false;refresh()})
 }
 function refresh(){
   updateLabels()
   const on=active(),next=goal()
   if(on&&next.i<0){finish();return}
   document.body.classList.toggle('guided27',on)
   dock.hidden=!on
   if(!on)return
   const flags=progress()
   const target=next.id
   let label=next.label
   const status=pad(next.i+1)+' / 08'
   const signature=status+':'+flags.map(Number).join('')
   if($('status27').dataset.progress!==signature){
     $('status27').dataset.progress=signature
     $('status27').innerHTML=status+dots(flags,next.i)
   }
   setLabel($('suggest27'),label)
   if(action!==target||track.dataset.cue!==label){
     track.dataset.cue=label
     track.setAttribute('aria-label','平安夜第 '+(next.i+1)+' 站，共八站，'+label)
   }
   action=target
   dock.classList.toggle('settling27',flying||performance.now()<waitUntil)
 }
 function delay(ms){
   clearTimeout(delayTimer)
   waitUntil=performance.now()+ms
   schedule()
   delayTimer=setTimeout(()=>{waitUntil=0;schedule()},ms+20)
 }
 function unlock(){
   if(!ready11||unlocked)return
   unlocked=true
   // The Christmas-morning delivery keeps its own date and first visit.
   if(winter17.day()&&!memory.started&&!memory.complete)store('pause')
   if(!memory.started&&!winter17.day())store('started')
   try{
     if(localStorage.getItem(memoKey+'_17_slip')!==null)store('sock')
   }catch{}
   if(secret&SUN_END&&secret&SEEN_PHOTO&&memory.postlude&&progress().every(Boolean))store('complete')
   if(active())$('hint').style.opacity=0
   dirty=true;schedule()
 }
 function afterFilm(){
   if(!active())return false
   $('hint').style.opacity=0;delay(reduceMotion?10:490)
   return true
 }
 function faceChapter(id){
   if(!ready11)return
   const seat={
    sock:[1058,371,1.26],sweet21:[1794,480,1.3],toys:[1712,467,1.45],wish:[803,335,1.27],rail26:[1418,365,1.45]
   }[id]
   if(!seat||reduceMotion){winter17.route(id);return}
   const dur=clamp(.29+Math.abs(cx-seat[0])/1100,.32,.96)
   move(...seat,dur);delay(dur*1000+110)
   later(dur,()=>{if(!document.querySelector('dialog[open]'))winter17.route(id)})
 }
 function start(id){
   if(!ready11||winter17.playing()||document.querySelector('dialog[open]'))return
   if(id==='map'){plan();return}
   interrupt();holiday20.wake()
   if(['gift','extra13','carry26','memo13','fog','pocket'].includes(id)){
     const t=id==='memo13'||id==='fog'?710:1260
     delay(reduceMotion?100:t)
   }
   if(id==='pocket'&&claimed()){
     const far=Math.abs(cx-hall27.pole)>320
     move(hall27.pole-15,340,1.46,reduceMotion?.04:far?1.1:.37)
     later(reduceMotion?.06:far?1.15:.41,()=>{offerParcel(true);if(parcel.open)noel26?.inspect()})
     return
   }
   if(id==='ending'&&home23.echo())return
   if(id==='photo'||id==='ending'){showPrint12();return}
   if(id==='sleigh'){ambient21.play();flight();return}
   if(id==='visit'){
     act('visit');return
   }
   if(id==='memo13'||id==='fog'||id==='gift'||id==='extra13'||id==='carry26'){
     act(id);return
   }
   if(id==='resume22'){
     if(eve22.place()==='intro')winter17.play22(0)
     else eve22.resume()
     return
   }
   faceChapter(id)
 }
 function leaveBook(id){
   if(!ready11)return
   if($('atelier17').open){
     if(['sock','sweet21','cabinet26','order','rail26','toys','wish','fog'].includes(id))winter17.route(id)
     else winter17.closeThen(()=>start(id))
   }else start(id)
 }
 function setActive(on){
   store('pause',on?0:1)
   if(on){store('started');if(!progress().every(Boolean))store('complete',0)}
   hide();$('hint').style.opacity=0
   refresh();dirty=true
 }
 function goOn(id){
   setActive(true)
   leaveBook(id||goal().id)
 }
 const jump=()=>{
   if(!active()||flying||performance.now()<waitUntil||beforeSwitch>performance.now())return
   beforeSwitch=performance.now()+430
   start(action)
 }
 track.onclick=jump
 $('index27').onclick=()=>{if(active())plan()}

 const thumb=(kind)=>{
   const id=({gift:'wrapped9',extra13:'cover13',visit:'snacks13',wish:'star17',sweet21:'scoop14'})[kind]
   const src=id?$(id).getAttribute('src'):null
   const art={extra13:'noel13-a3e3a27b8e.webp',visit:'crumb13-544b924a3b.webp',rail26:'poster-56101a20a3.webp',sock:'stocking17-d1dabcf547.webp',toys:'pair-6fd18e595d.webp',sweet21:'dessert-fc4276f13c.webp'}
   return src||new URL(art[kind]||'poster-56101a20a3.webp',$('star17').src).href
 }
 function indexCard(){
   if(!ready11||$('trailCard27'))return
   const el=document.createElement('div')
   el.id='trailCard27'
   const next=goal(),all=next.i<0
   el.innerHTML='<div><small>12 / 24　·　平安夜漫游</small><b>'+(all?'今晚的灯都亮啦':next.label)+'</b>'+dots(progress(),next.i)+'</div>'+
     '<button class="join27">'+(all?'重温':active()?'继续':'跟着逛')+arrow+'</button>'+
     '<button id="chapters27">查看八站'+(active()?' / 暂停':'')+'</button>'
   $('work17').prepend(el)
   el.querySelector('.join27').onclick=()=>all?plan():goOn()
   $('chapters27').onclick=plan
   for(const [id,image]of [['gift',tied9],['extra13',lid13],['carry26',img9(trinket)?trinket:rackImage27]]){
     const tile=$('work17').querySelector('[data-go="'+id+'"]')
     if(tile&&image.src)tile.style.setProperty('--pic17','url("'+image.src+'") center '+(id==='gift'?'67%/128px auto':id==='carry26'?'25%/94px auto':'50%/115px auto')+' no-repeat')
   }
 }
 function plan(){
   if(!ready11||winter17.playing())return
   const flags=progress(),next=goal(),all=next.i<0
   const items=ids.map((id,i)=>{
     const data=flags[i]?'done':i===next.i?'on':'later'
     const caption=flags[i]?memories[i]:i===next.i?next.label:descriptions[i]
     const name=i===0&&claimed()?'玄关的衣帽架':names[i]
     const image=i===0&&claimed()&&img9(trinket)?'<img alt="" class="stored27" src="'+trinket.src+'">':i===3?'<i class="ticket27">TYO</i>':'<img alt="" src="'+thumb(id)+'">'
     return '<button data-index="'+i+'" data-spot27="'+id+'" data-state="'+data+'"'+(data==='on'?' aria-current="step"':'')+'>'+
       '<small>'+pad(i+1)+'</small><span class="image27">'+image+'</span><span class="explain27"><b>'+name+'</b><small>'+caption+'</small></span>'+
       (flags[i]?'<span class="done27" aria-label="看过了">'+star+'</span>':arrow)+'</button>'
   }).join('')
   winter17.page20('map27','BREAD CAFÉ　·　12 / 24',all?'这一晚的回忆':'平安夜漫游',
     '<div id="path27">'+items+'</div>'+
     '<div class="choices27">'+(!all?'<button type="button" class="cream8" id="join27">'+(active()?'继续':'跟着星光走')+'　·　'+next.label+'</button>':'')+
     '<button id="pause27" class="text17">'+(active()?'先自由逛逛':'回到小屋')+'</button></div>')
   $('path27').querySelectorAll('[data-index]').forEach(btn=>btn.onclick=()=>{
     const i=Number(btn.dataset.index)
     let dest=i===next.i?next.id:ids[i]
     if(i===0&&claimed()&&i!==next.i)dest='carry26'
     if(i===2&&i!==next.i&&secret&READ13)dest='memo13'
     if(i===5&&flags[i])dest='cabinet26'
     goOn(dest)
   })
   if($('join27'))$('join27').onclick=()=>goOn()
   $('pause27').onclick=()=>{
     if(active())setActive(false)
     winter17.closeThen(()=>{
       if(!memory.complete)say('冬夜手册','左上角的小书里，留着今晚的书签。',false,3600)
     })
   }
   // Keep the first unread stop in view on compact phones.
   const now=$('path27').querySelector('[data-state=on]')
   if(now)requestAnimationFrame(()=>{if(now.isConnected)now.scrollIntoView({block:'nearest'})})
 }
 function nextButton(label,run,where=$('work17')){
   let b=$('lead27')
   if(!b||!where.contains(b)){
     b=document.createElement('button');b.type='button';b.id='lead27'
     b.className='lead27'
     where.append(b)
     // A newly revealed next step can otherwise fall below a small screen.
     if(['rail26','sock'].includes($('atelier17').dataset.page)){
       setTimeout(()=>{
         if(!b.isConnected||!$('atelier17').open)return
         const card=$('atelier17'),edge=card.getBoundingClientRect().bottom
         const extra=b.getBoundingClientRect().bottom-edge+20
         if(extra>0&&extra<card.clientHeight*.55)card.scrollBy({top:extra,behavior:reduceMotion?'auto':'smooth'})
       },reduceMotion?10:420)
     }
   }
   b.innerHTML='<span>'+star+'</span><strong>'+label+'</strong>'+arrow
   b.onclick=run
   return b
 }
 function page(k){
   if(!ready11)return
   if(k==='menu'){indexCard();return}
   if(!active())return
   if(k==='sock'){
     if($('drawSock17').classList.contains('drawn17')||memory.sock){
       nextButton('去尝今晚的限定甜点',()=>leaveBook('sweet21'))
     }
   }else if(k==='window'){
     if($('fogSheet17')?.classList.contains('done17')){
       $('sleigh21').className='cream8'
       setLabel($('sleigh21'),'去看月亮下的雪橇　›')
     }
   }else if(k==='rail26'){
     const back=!!memory.back,marked=memory.stamp||noel26?.stamped()
     if($('pass26')){
       $('press26').classList.toggle('await27',!marked)
       $('flip26').classList.toggle('await27',!!marked&&!back)
       if(!back&&marked)$('passLine26').textContent='章盖好了，翻过来看看背面的几行字。'
       if(marked&&back){
         nextButton('去壁炉旁抽张纸条',()=>leaveBook('sock'))
       }
     }
   }else if(k==='sweet21'){
     const pair=$('pair21')
     if(pair)setLabel(pair,'去甜品柜挑一份　›')
   }else if(k==='bill'){
     store('bill')
     // Put the onward step next to the print, ahead of the repeat order.
     const b=nextButton('去树下许个愿',()=>leaveBook('wish'))
     $('againBill17').before(b)
   }else if(k==='wish'){
     if($('promise17')){
       const b=nextButton('把愿望留在心里，去沙发',()=>{
         if($('fold17').disabled)return
         store('wish');leaveBook('toys')
       })
       b.classList.add('later27')
     }else nextButton('去沙发找小太阳',()=>leaveBook('toys'))
   }else if(k==='toys'&&$('moon17')){
     setLabel($('moon17'),'一起看月亮　›')
   }
   schedule()
 }
 function nextCoupon(index){
   if(!active()||allCoupons())return index
   for(let n=0;n<4;n++){
     const i=(index+n)%4
     if(!(memory.coupons&(1<<i)))return i
   }
   return index
 }
 function ticket(index){
   if(!ready11)return
   store('coupons',(memory.coupons||0)|(1<<index))
   if(active()){
     const btn=$('toWindow13')
     const all=allCoupons()
     setLabel(btn,all?'窗边有铃声，去看看　›':'翻下一张圣诞券　›')
     btn.classList.toggle('nextCoupon27',!all)
     btn.onclick=()=>{
       if(!active()||allCoupons()){noel13.close('visit');return}
       showTicket13(nextCoupon((page13+1)%4),1)
     }
   }else{
     setLabel($('toWindow13'),'窗边有铃声，去看看　›')
     $('toWindow13').classList.remove('nextCoupon27')
     $('toWindow13').onclick=()=>noel13.close('visit')
   }
   schedule()
 }
 function white(mode){
   if(!ready11)return
   if(mode==='memo'&&active())setLabel($('fromWindow13'),'擦一擦窗上的雾　›')
   if(mode==='parcel'&&active())setLabel($('heading13'),'白礼盒里的惊喜')
   schedule()
 }
 function revealed(){
   if(!ready11||!parcel.open)return
   const on=!!noel26?.hasSun(),again=parcel.classList.contains('review26')
   const first=active()&&!on&&img9(trinket)
   parcel.classList.toggle('readFirst27',first)
   if(first){
     $('look26').textContent='读前袋里的纸条'
     if(!again)$('ribbonHint').textContent='先看看前袋，还有个小家伙在等你。'
   }
   if(!again&&on){
     $('unwrap').textContent='挂到衣架上'
     $('ribbonHint').textContent='小太阳挂好了。门边给它留了位置。'
   }else if(again&&on)$('unwrap').textContent='挂回衣架'
   if(!img9(trinket)&&trinket.complete&&!on)store('later')
   schedule()
 }
 function carry(){
   flying=true;schedule()
   // A drag can cancel the camera track. Do not leave its button disabled.
   setTimeout(()=>{if(flying&&bridgeAt<0){flying=false;schedule()}},2160)
 }
 function landed(){
   flying=false;dirty=true
   schedule()
   if(!active()){
     say('玄关','包挂在衣架上啦。再点一下，就能看看前袋。',true,4900,'回到圣诞树　›',()=>act('extra13'))
     return
   }
   delay(reduceMotion?80:560)
   if(H>560)say('门边的衣帽架','包挂好啦。下次出门，伸手就能拿到。',false,2400)
 }
 function visitor(){
   if(!active())return
   const serial=eventNo
   delay(reduceMotion?1020:2320)
   setTimeout(()=>{
     if(!active()||serial!==eventNo||document.querySelector('dialog[open]'))return
     // The optional visitor sprite may be absent on a slow connection.
     // The note must still be reachable without a second visit.
     if(!(secret&DELIVER13))placeNote13(false)
     schedule()
   },reduceMotion?900:2220)
 }
 function flight(){
   if(!active())return
   mark('mist')
   // Let the sleigh reach the moon before offering the next stop.
   // An interrupted fly-by can be replayed from the same bookmark.
   delay(reduceMotion?1480:5660)
 }
 function photo(){
   if(!ready11||!$('again12'))return
   let btn=$('coda27')
   if(!btn){
     btn=document.createElement('button');btn.type='button';btn.id='coda27'
     btn.textContent='听听月亮的悄悄话　›'
     btn.onclick=()=>album12.close('epilogue27')
     $('again12').before(btn)
   }
   btn.hidden=!(secret&SUN_END)
   schedule()
 }
 function finish(){
   if(!ready11)return false
   if(secret&SUN_END)store('postlude')
   if(!progress().every(Boolean)){schedule();return active()}
   if(memory.complete)return false
   store('complete')
   document.body.classList.remove('quiet20','guided27')
   dock.hidden=true
   holiday20.wake()
   say('平安夜　·　12 / 24','今晚的灯都亮了。晚安，主包。',false,10500,'翻看今晚的回忆　›',plan)
   return true
 }
 for(const node of [parcel,album12,eve11,$('atelier17'),noel13,sheet,globe]){
   node.addEventListener('close',schedule)
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()})
 addEventListener('pageshow',schedule)
 if(ready11)unlock()
 dirty=true;schedule()
 return {schedule,layout,unlock,afterFilm,page,mark,white,ticket,nextCoupon,revealed,carry,landed,visitor,flight,photo,finish,firstGift,get active(){return active()}}
})()
