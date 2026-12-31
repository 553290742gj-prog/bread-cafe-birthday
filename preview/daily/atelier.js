(()=>{
'use strict'
const D=window.cafeDaily
 const {$,art,piece,lookImage,lookInfo,looks,awards,dishes,count,pairText,pet}=D
 const dialog=$('#atelier'), box=$('#panel'), inside=$('#inside'), footer=$('#insideFoot')
 const newScene=()=>({}), reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const views={},actions={}
 let pages=[],focusFrom=null,isOpen=false,rev=0,noteTimer=0
 const timers=new Set()
 const topPage=()=>pages[pages.length-1]
 const token=()=>rev
 function later(ms,fn){
   const id=setTimeout(()=>{timers.delete(id);fn()},ms)
   timers.add(id)
   return id
 }
 function end(){
   rev++
   timers.forEach(id=>clearTimeout(id))
   timers.clear()
   $('#shopNote').hidden=true
   clearTimeout(noteTimer)
 }
 function say(text,ms=2300){
   const el=$('#shopNote')
   el.textContent=text
   el.hidden=false
   clearTimeout(noteTimer)
   noteTimer=setTimeout(()=>{el.hidden=true},ms)
 }
 function button(action,label,theme='sun',other=''){
   return `<button type="button" class="cta ${theme}" data-do="${action}" ${other}>${label}</button>`
 }
 function frame(kicker,title,html,foot='',scene=''){
   box.dataset.scene=scene||topPage().name
   $('#insideBack').hidden=pages.length===1
   $('#panelTitle').textContent=title
   $('#panelKicker').textContent=kicker
   inside.innerHTML=`<div class="folio">${html}</div>`
   footer.innerHTML=foot
   footer.hidden=!foot
   inside.scrollTop=0
 }
 function paint(){
   end()
   const page=topPage()
   if(!page)return
   views[page.name](page.opts)
   inside.scrollTop=page.top||0
   if(dialog.open)inside.focus({preventScroll:true})
 }
 function go(name,opts=newScene(),replace=false){
   if(!views[name])return
   if(!isOpen){
     focusFrom=document.activeElement
     isOpen=true
     document.documentElement.classList.add('shop-showing')
   }
   if(pages.length){
    topPage().top=inside.scrollTop
    if(replace)pages.pop()
   }
   pages.push({name,opts,top:0})
   paint()
   if(!dialog.open){
     dialog.showModal()
     inside.focus({preventScroll:true})
     inside.scrollTop=0
   }
 }
 function back(){
   if(pages.length<=1){close();return}
   pages.pop()
   paint()
 }
 function close(){
   if(!isOpen)return
   isOpen=false
   end()
   pages=[]
   if(dialog.open)dialog.close()
   inside.scrollTop=0
   inside.replaceChildren()
   footer.replaceChildren()
   document.documentElement.classList.remove('shop-showing')
   focusFrom?.focus({preventScroll:true})
   focusFrom=null
 }
 actions.close=close
 actions.back=back
 $('#insideBack').onclick=back
 $('#insideClose').onclick=close
 dialog.addEventListener('cancel',e=>{e.preventDefault();back()})
 dialog.addEventListener('close',()=>{if(!dialog.open)close()})
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()})
 document.addEventListener('click',e=>{
   const a=e.target.closest('button[data-view],button[data-do]')
   if(!a||a.disabled||!a.isConnected)return
   if(a.dataset.view){
     if(!isOpen)D.refresh()
     go(a.dataset.view)
   }else if(isOpen)actions[a.dataset.do]?.(a,topPage().opts)
 })
 document.addEventListener('cafe-time',()=>{
   if(!isOpen)return
   if(['stamp','lamb','closet'].includes(topPage().name)) {
     topPage().top=inside.scrollTop
     if(topPage().name==='stamp')delete topPage().opts.page
     paint()
   }
 })
 window.cafePanel={views,actions,go,back,close,token,reduced,frame,button,say,later,inside,footer}
 // When a full order is placed, only the final hand-off updates preferences.
 function tray(items,mini=false){
  const list=items.filter(i=>i>=0)
  return `<div class="tray ${list.length===1?'single':''}">${list.map(i=>`<div class="dish-art">${piece('tea',i,mini)}${i<3?'<span class="warmth"><i></i><i></i><i></i></span>':''}</div>`).join('')}</div>`
 }
 const stampHint=(n)=>`集满 ${n} 枚章解锁，还差 ${Math.max(0,n-count())} 枚。`
 const equals=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1]
 function choice(i){
   const item=dishes[i]
   return `<button type="button" class="choice" data-do="pick" data-index="${i}" aria-pressed="false" aria-label="${item.name}">${piece('tea',i)}<span>${i===0?'黑芝麻<br>羊奶拿铁':i===4?'玫瑰莓果<br>Gelato':item.name}</span></button>`
 }
 views.order=o=>{
   const pick=D.favourite()
   if(!o.pair)o.pair=[...pick.pair]
   if(o.award&&count()>=7){o.pair[1]=8;delete o.award}
   if(count()<7&&o.pair[1]===8)o.pair[1]=4
   frame('THE MENU','今天想尝点什么？',`
    <div class="still-life worktop" id="orderStage"></div>
    <div class="choices">
     <div class="line-head"><h3>饮品</h3><small>每类可选一份，再点取消</small></div>
     <div class="menu-row">${[0,1,2,3].map(choice).join('')}</div>
     <div class="line-head"><h3>甜点</h3><small>${count()<7?'集满 7 枚章，还有一道隐藏甜点':'已解锁小羊布丁'}</small></div>
     <div class="menu-row">${[4,5,6,7].map(choice).join('')}</div>
     ${count()>=7?`<button class="choice extra" type="button" data-do="pick" data-index="8" aria-pressed="false">${piece('tea',8)}<span>小羊布丁</span><small>常客限定</small></button>`:''}
    </div>`,`<div class="order-footer"><button type="button" class="order-reset" data-do="restore">${pick.known?'照老样子':'今日推荐'}</button><span id="chosen" aria-live="polite"></span>${button('brew','就这份')}</div>`)
   fillOrder(o)
 }
 function fillOrder(o,chosen=-1){
   const stage=$('#orderStage')
   const known=D.isAvailable(o.pair)
   stage.innerHTML=known?tray(o.pair)+`<p>${chosen<0?dishes[o.pair.find(i=>i>=0)].note:dishes[chosen].note}</p>`:`<p>挑一杯饮品，或者一份甜点。</p>`
   for(const b of inside.querySelectorAll('.choice'))b.setAttribute('aria-pressed',String(o.pair.includes(Number(b.dataset.index))))
   $('#chosen').textContent=known?pairText(o.pair,true):'尚未选择'
   $('#chosen').setAttribute('aria-label',known?pairText(o.pair):'尚未选择')
   $('[data-do="brew"]').disabled=!known
 }
 actions.pick=(b,o)=>{
   const i=Number(b.dataset.index),k=i<4?0:1
   o.pair[k]=o.pair[k]===i?-1:i
   fillOrder(o,o.pair[k])
 }
 actions.restore=(b,o)=>{
   o.pair=[...D.favourite().pair]
   fillOrder(o)
 }
 actions.brew=(b,o)=>{
   if(!D.isAvailable(o.pair))return
   b.disabled=true
   go('making',{pair:[...o.pair]})
 }
 views.making=o=>{
   const list=o.pair.filter(i=>i>=0).map(i=>dishes[i])
   const first=list[0],last=list[list.length-1]
   frame('BEHIND THE COUNTER','正在为主包准备',`
    <div class="still-life worktop brewing" id="workTable">
      <div class="making-tool">${piece('tools',first.t1,false)}</div>
      <div class="work-art">${tray(o.pair)}</div>
    </div>
    <div class="wait-for-it">
      <strong aria-live="polite" id="stepLine">${first.start}</strong>
      <div class="count-line"></div><p>${pairText(o.pair)}</p>
    </div>`,button('serve','直接上桌','clear'))
   if(reduced.matches){later(200,()=>actions.serve(null,o));return}
   later(1050,()=>{
     $('#workTable').classList.add('second-step')
     $('.making-tool').innerHTML=piece('tools',last.t2,false)
     $('#stepLine').textContent=last.finish
   })
   later(2120,()=>{
     $('#workTable').classList.add('ready')
     $('#stepLine').textContent='摆好餐盘，送到窗边'
   })
   later(2820,()=>actions.serve(null,o))
 }
 actions.serve=(b,o)=>{
   if(o.done||topPage().name!=='making'||!D.isAvailable(o.pair))return
   o.done=true
   D.served(o.pair)
   D.refreshHome()
   const {date,time}=D.now
   const number=Object.values(D.data.orders).reduce((n,v)=>n+v.n,0)
   go('served',{pair:o.pair,date,time,number},true)
 }
 function markButton(pair){
   const pinned=equals(D.data.pin,pair)
   const b=$('#pinOrder')
   b.setAttribute('aria-pressed',String(pinned))
   b.textContent=pinned?'已设为老样子':'设为老样子'
 }
 views.served=o=>{
   const {pair,date,time,number}=o
   const list=pair.filter(i=>i>=0).map(i=>dishes[i])
   frame('WINDOW TABLE','主包，请慢用',`
    <div class="still-life worktop served">${tray(pair)}</div>
    <div class="order-slip">
      <div class="slip-top"><b>Bread Café</b><small>Nº ${String(number).padStart(3,'0')}</small></div>
      <p>${date.replaceAll('-','.')}　${time}　·　广州</p>
      <ul>${list.map(d=>`<li>${d.name}<i></i>× 1</li>`).join('')}</ul>
      <div class="slip-bottom">${list[list.length-1].note}</div>
    </div>
    <button type="button" class="link-text" data-do="back">再挑一份　›</button>`,button('receipt','保存小票','clear')+button('pin','','sun','id="pinOrder"'))
   markButton(pair)
 }
 actions.pin=(b,o)=>{
   const pinned=equals(D.data.pin,o.pair)
   D.pin(pinned?null:[...o.pair])
   D.refreshHome()
   markButton(o.pair)
   say(D.transient?'本次打开期间有效。':pinned?'已取消固定，按常点的口味推荐。':'记住啦，下次先给你看这一份。')
 }
 actions.receipt=(b,o)=>go('receipt',o)

// Lamb's counter
 let audioContext
 function chink(){
   if(D.data.quiet)return
   try{
    const Context=window.AudioContext||window.webkitAudioContext
    if(!Context)return
    audioContext??=new Context()
    const ac=audioContext
    if(ac.state!=='running')ac.resume().catch(()=>{})
    const t=ac.currentTime
    for(const [freq,amp,decay] of [[1018,.077,.82],[2166,.026,.44],[3952,.01,.14]]){
      const osc=ac.createOscillator(),gain=ac.createGain()
      osc.frequency.value=freq
      gain.gain.setValueAtTime(.0001,t)
      gain.gain.exponentialRampToValueAtTime(amp,t+.008)
      gain.gain.exponentialRampToValueAtTime(.0001,t+decay)
      osc.connect(gain).connect(ac.destination)
      osc.onended=()=>{gain.disconnect();osc.disconnect()}
      osc.start(t)
      osc.stop(t+decay+.08)
    }
   }catch{}
 }
 const scarfs=[['auto','自动'],['red','莓果红'],['blue','晴空蓝'],['green','抹茶绿',3]]
 function petInfo(){
   if(D.sleeping())return '睡成了小小一团。摸摸头，就会慢慢醒来。'
   if(D.scarf()==='auto'&&D.holiday()>=0)return ['今天戴了顶小皇冠，来听听铃声吧。','换好新春小袄，来拜年啦。','红帽子一戴，今天帮忙送礼物。','今天的草莓蛋糕，留给寿星。'][D.holiday()]
   return D.data.fed===D.now.date?'吃过小饼干，正等主包摸摸头。':'轻轻摸摸头，或者给它一块小饼干。'
 }
 // Load the eating pose on entering the counter. On slow connections keep the current
 // pose visible until the replacement is ready, and ignore a tap superseded by a nap.
 let biscuitSheet
 function warmBiscuits(){
   if(!biscuitSheet){
     const image=new Image()
     image.src=art('biscuit')
     biscuitSheet=image
   }
   return biscuitSheet
 }
 views.lamb=o=>{
   warmBiscuits()
   const spot=D.now.day%3
   const sleepy=D.sleeping()
   const fed=D.data.fed===D.now.date
   frame('LITTLE HELPER','小羊店员',`
     <div class="still-life worktop little-lamb spot-${spot}" id="sheepCorner">
       <button type="button" id="petHead" data-do="cuddle" aria-label="摸摸小羊的头"></button>
       <button type="button" id="petBell" data-do="bell" aria-label="摇铃">${piece('tools',2)}</button>
       <button type="button" class="quiet" data-do="quiet"></button>
       <div id="glints" aria-hidden="true"></div>
     </div>
     <div class="sheep-text"><strong id="petStatus"></strong><p id="petLine" aria-live="polite"></p></div>
     <div class="lamb-controls">
       <button type="button" data-do="cuddle"><span class="pet-symbol">${piece('lamb',0)}</span>摸摸头</button>
       <button type="button" data-do="bell"><span class="pet-symbol">${piece('tools',2)}</span>摇摇铃</button>
       <button type="button" data-do="cookie"><span class="pet-symbol">${piece('pinboard',1)}</span><span id="cookieLabel">${fed?'再尝一口':'喂饼干'}</span></button>
     </div>
     <div class="scarfs">
       <div class="line-head"><h3>小羊的围巾</h3><small>${count()<3?'抹茶绿 · 集满 3 枚章':D.holiday()>=0?'自动换上节日装':'轻点试戴'}</small></div>
       <div class="swatches">${scarfs.map(([k,n,d])=>`<button type="button" data-do="scarf" data-scarf="${k}" class="${count()<d?'unseen':''}" aria-label="${n}${count()<d?'，第 3 枚章解锁':''}"><i></i>${n}</button>`).join('')}</div>
     </div>`,button('nap',sleepy?'叫醒小羊':'让它打个盹','clear')+button('close','回到店里'))
   showPet(o.award?'把那条抹茶绿的围巾给小羊试试吧。':petInfo())
 }
 let settle,gesture=0
 function showPet(text,mode=''){
   const el=$('#petHead')
   if(!el)return
   const pending=++gesture
   if(settle){clearTimeout(settle);timers.delete(settle)}
   if(mode==='cookie'){
     const image=warmBiscuits()
     if(!image.complete||!image.naturalWidth){
       const tapIsCurrent=()=>pending===gesture&&el.isConnected
       $('#petLine').textContent='小羊伸出两只前蹄，等着接饼干。'
       image.decode().then(()=>{
         if(tapIsCurrent()&&image.naturalWidth)showPet(text,mode)
       }).catch(()=>{
         if(image===biscuitSheet)biscuitSheet=null
         if(tapIsCurrent())showPet('小羊接住了饼干，开心地晃了晃耳朵。','stroke')
       })
       return
     }
   }
   const pose=mode==='cookie'?1:undefined
   el.innerHTML=`<span class="pet-pose ${mode}">${pet(pose)}</span>`
   el.classList.toggle('asleep',D.sleeping())
   const loc=['柜台左侧','柜台中央','窗边'][D.now.day%3]
   $('#petStatus').textContent=D.sleeping()?`在${loc}打盹`:`今天在${loc}值班`
   $('#petLine').textContent=text
   $('#cookieLabel').textContent=D.data.fed===D.now.date?'再尝一口':'喂饼干'
   $('#petBell').classList.toggle('ding',mode==='ding')
   const quiet=$('#sheepCorner .quiet')
   quiet.textContent=D.data.quiet?'铃声已关':'铃声已开'
   quiet.setAttribute('aria-pressed',String(!D.data.quiet))
   $('[data-do="nap"]').textContent=D.sleeping()?'叫醒小羊':'让它打个盹'
   inside.querySelectorAll('[data-scarf]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.scarf===D.scarf())))
   if(mode&&!reduced.matches){
    $('#glints').innerHTML=Array.from({length:7},(_,i)=>`<i style="--angle:${i*51}deg;--t:${i*.03}s"></i>`).join('')
   }
   if(mode)settle=later(mode==='cookie'?3600:2400,()=>showPet(petInfo()))
 }
 function wake(d){
   d.nap=''
   d.awake=D.now.date
 }
 actions.cuddle=(b,o)=>{
   const startedAsleep=D.sleeping()
   if(startedAsleep)D.write(wake)
   const texts=['耳朵抖了两下，又往手心里蹭了蹭。','好软。手心里像落了一小朵云。','它把头往前伸了伸，看来还想再摸一下。']
   o.touches=(o.touches||0)+1
   showPet(startedAsleep?'睡眼惺忪地抬起头，认出主包啦。':texts[(o.touches-1)%3],'stroke')
   if(startedAsleep)D.refreshHome()
 }
 actions.bell=()=>{
   chink()
   D.write(wake)
   D.refreshHome()
   $('#petBell').classList.remove('ding')
   void $('#petBell').offsetWidth
   showPet(D.data.quiet?'无声地摇了一下，小羊也跟着晃了晃。':'叮铃，小羊来接单啦。','ding')
 }
 actions.quiet=()=>{
   D.write(d=>{d.quiet=!d.quiet})
   if(!D.data.quiet)chink()
   showPet(D.data.quiet?'铃声关好啦。可以安安静静地玩。':'铃声打开啦。')
 }
 actions.cookie=()=>{
   const had=D.data.fed===D.now.date
   D.write(d=>{wake(d);d.fed=D.now.date})
   D.refreshHome()
   showPet(had?'舍不得一下吃完，又咬了一个小角。':'两只小蹄子捧好了，咔嚓。','cookie')
 }
 actions.scarf=b=>{
   const id=b.dataset.scarf
   if(id==='green'&&count()<3)return say(stampHint(3))
   D.write(d=>{d.scarf=id;wake(d)})
   D.refreshHome()
   showPet(id==='auto'?petInfo():`系好${b.textContent}围巾，转过来给你看看。`,'dress')
 }
 actions.nap=()=>{
   const wakeUp=D.sleeping()
   D.write(d=>{if(wakeUp)wake(d);else {d.nap=D.now.date;d.awake=''}})
   D.refreshHome()
   showPet(petInfo())
 }
 // Wardrobe previews are ephemeral until "wear" is chosen.
 function outfitTile(l){
   const locked=l.day>count()
   return `<button type="button" class="look-tile ${locked?'not-yet':''}" data-do="tryLook" data-look="${l.id}" aria-label="${l.name}${locked?'，集满 15 枚章解锁':''}">
       <span><img src="${art(l.id+'-mini')}" alt="">${locked?'<i>15 枚</i>':l.id===D.worn()?'<i>穿着中</i>':''}</span>
       <b>${l.name}</b>
   </button>`
 }
 views.closet=o=>{
   o.id??=o.award&&count()>=15?'apron':D.worn()
   frame('THE WARDROBE','店长衣橱',`
    <div class="fitting-room">
     <div class="mannequin" id="hanger"></div>
     <div class="fitting-note"><small id="seasonIndicator"></small><h3 id="tryName"></h3><p id="tryLine" aria-live="polite"></p>
     <div class="next-look"><button type="button" data-do="prevLook" aria-label="试穿上一套">‹</button><span id="tryIndex"></span><button type="button" data-do="nextLook" aria-label="试穿下一套">›</button></div></div>
    </div>
    <div class="look-grid">${looks.map(outfitTile).join('')}</div>`,
    button('autoWear','随季节换装','clear')+button('wear','穿这套'))
   fitting(o)
 }
 function fitting(o){
   const l=lookInfo(o.id)
   const locked=count()<l.day
   const current=D.worn()===o.id
   const auto=D.data.outfit==='auto'||count()<lookInfo(D.data.outfit)?.day
   const h=$('#hanger')
   h.innerHTML=`<img class="fit-${o.id}" src="${art(o.id+'-mini')}" alt="${l.name}">`
   // The stamp gates wearing the uniform, not a clear preview in the wardrobe.
   const collab=l.id==='apron'
   $('#panelKicker').textContent=collab?'BREAD COFFEE × BREAD CAFÉ':'THE WARDROBE'
   h.closest('.fitting-room').classList.toggle('collab',collab)
   const pic=new Image()
   pic.className='fit-'+o.id
   pic.alt=collab?'BREAD COFFEE 窗边座制服，奶油色报童帽配格纹吐司结、棕色围裙':l.name
   pic.onload=()=>{if(h.isConnected&&o.id===l.id)h.replaceChildren(pic)}
   pic.src=lookImage(o.id)
   $('#seasonIndicator').textContent=locked?'联动限定 · 试穿':current?(auto?'当前 · 自动':'当前 · 固定'):'试穿中'
   $('#tryName').textContent=l.name
   $('#tryLine').textContent=locked?`还差 ${l.day-count()} 枚章，\n就能穿它去当班啦。`:l.line
   $('#tryIndex').textContent=`${D.pad(looks.indexOf(l)+1)} / ${looks.length}`
   const use=$('[data-do="wear"]'),reset=$('[data-do="autoWear"]')
   use.disabled=locked
   use.textContent=locked?'集满 15 枚章':current&&auto?'固定这套':'穿这套'
   reset.textContent=auto?'自动换装中':'恢复自动'
   reset.setAttribute('aria-pressed',String(auto))
   for(const el of inside.querySelectorAll('.look-tile'))el.setAttribute('aria-pressed',String(el.dataset.look===o.id))
 }
 actions.tryLook=(b,o)=>{
   o.id=b.dataset.look
   fitting(o)
   if(inside.scrollTop>4) inside.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
 }
 function stepLook(o,k){
   o.id=looks[(looks.indexOf(lookInfo(o.id))+k+looks.length)%looks.length].id
   fitting(o)
 }
 actions.prevLook=(b,o)=>stepLook(o,-1)
 actions.nextLook=(b,o)=>stepLook(o,1)
 function changeOutfit(id){
   if(id==='auto'||count()>=lookInfo(id).day){
     D.write(d=>{d.outfit=id})
     D.refreshHome()
     close()
     $('#coverCap').textContent=id==='auto'?'已恢复自动换装':lookInfo(id).name
     $('#coverCap').classList.remove('gone')
     clearTimeout(changeOutfit.timer)
     changeOutfit.timer=setTimeout(()=>{$('#coverCap').classList.add('gone')},3200)
   }
 }
 actions.autoWear=()=>changeOutfit('auto')
 actions.wear=(b,o)=>changeOutfit(o.id)

// Ten spaces to a page. Each imprint is tied to a distinct date.
 function imprints(page,newInk){
   const start=page*10,last=Math.max(0,Math.ceil(count()/10)-1)
   const entries=Array.from({length:10},(_,i)=>{
     const n=start+i,date=D.days[n]
     if(!date)return `<div class="seal-cell vacant"><span>${D.pad(n+1)}</span></div>`
     const today=date===D.now.date
     const offset=(n*5+2)%12
     const name=['可颂','咖啡','小羊','月亮','蛋糕','玫瑰','相机','列车','冰淇淋','樱花','铃铛','日出'][offset]
     return `<div class="seal-cell ${today?'fresh':''} ${newInk&&today?'press':''}" aria-label="第 ${n+1} 枚，${date}，${name}">
     <div style="--r:${(n*31+13)%23-11}deg;--tint:${[0,9,332,12,162][n%5]}deg">${piece('seals',offset)}</div><time datetime="${date}">${date.slice(5).replace('-','.')}</time>
     </div>`
   }).join('')
   return `<div class="passport">
       <div class="passport-sign"><span>Bread Café</span><b>常客集章卡</b></div>
       <div class="seal-grid">${entries}</div>
       <div class="pass-number"><button type="button" data-do="prevPage" aria-label="上一页印章" ${page<=0?'disabled':''}>‹</button><span>第 ${page+1} 页　·　共 ${count()} 枚</span><button type="button" data-do="nextPage" aria-label="下一页印章" ${page>=last?'disabled':''}>›</button></div>
    </div>`
 }
 views.stamp=o=>{
   const fresh=D.data.seen!==D.seenId()
   const next=awards.find(a=>a.day>count())
   o.page??=Math.max(0,Math.ceil(count()/10)-1)
   frame('THE REGULARS','主包的集章卡',`
    <div class="pass-book" id="bookPages">${imprints(o.page,fresh)}</div>
    <p class="every-day">${fresh?'今天的章盖好啦。':'每天到店，自动盖一枚。'}隔几天再来，也会接着攒。</p>
    <div class="rewards">
     <div class="line-head"><h3>常客礼物</h3><small>${next?`再来 ${next.day-count()} 天 · ${next.name}`:'全部礼物都已解锁'}</small></div>
     ${awards.map(a=>{
      const locked=count()<a.day
      return `<button type="button" data-do="claim" data-day="${a.day}" class="prize ${locked?'waiting':''} ${count()===a.day?'recent':''}">
       <span class="prize-count"><b>${a.day}</b>枚</span><span class="gift-art">${D.badgeIcon(a.day)}</span>
       <span class="prize-text"><b>${a.name}</b><small>${a.line}</small></span>
       <span class="next-prize">${locked?`差 ${a.day-count()} 枚`:'打开 ›'}</span></button>`
     }).join('')}
     <p class="storage-rule">按广州日期记录，保存在当前浏览器。${D.trial?'预演和日常记录分开保存。':'换设备不会自动同步。'}</p>
    </div>`)
   if(fresh&&count()){
     D.write(d=>{d.seen=D.seenId()})
     D.refreshHome()
   }
 }
 function pageBy(o,n){
   o.page=Math.min(Math.max(o.page+n,0),Math.ceil(count()/10)-1)
   $('#bookPages').innerHTML=imprints(o.page,false)
 }
 actions.prevPage=(b,o)=>pageBy(o,-1)
 actions.nextPage=(b,o)=>pageBy(o,1)
 actions.claim=b=>{
   const day=Number(b.dataset.day),gift=awards.find(a=>a.day===day)
   if(day>count())return say(stampHint(day))
   go(gift.view,{award:true})
 }
 // Rehearsal settings never affect ordinary visits or the dates of the three original stories.
 if(D.trial){
   const dayOptions=[1,...awards.map(a=>a.day)]
   const hourOptions=['02:10','08:00','12:10','15:30','18:00','21:15','23:30']
   const dateOptions=[['','今天'],['2027-01-01','元旦'],['2027-01-16','冬日'],['2027-02-06','新春'],['2027-04-04','春日'],['2027-07-01','夏日'],['2027-10-07','秋日'],['2027-12-05','生日'],['2027-12-24','平安夜']]
   function option(type,value,label){
     return `<button type="button" data-do="mock" data-field="${type}" data-value="${value}">${label}</button>`
   }
   views.trial=o=>{
     o.test??={...D.mock}
     frame('PRIVATE PREVIEW','预演小店日常',`
      <div class="trial-set">
       <h3>累计到店</h3>
       <div class="options days">${dayOptions.map(n=>option('count',n,`${n} 天`)).join('')}</div>
       <h3>广州时间</h3>
       <div class="options hours">${option('time','','实时')}${hourOptions.map((s,i)=>option('time',s,`${D.shifts[i][1]}<small>${s}</small>`)).join('')}</div>
       <h3>日期与节日</h3>
       <div class="options dates">${dateOptions.map(([d,n])=>option('date',d,n)).join('')}</div>
       <p>只改变预演小店的问候、造型和集章进度。正式站和日常预览的记录都不受影响。</p>
       <a href="preview/daily/?v=2">回到日常预览　›</a>
      </div>`,button('mockReset','重选','clear')+button('mockApply','看看效果'))
     syncMock(o)
   }
   function syncMock(o){
     for(const b of inside.querySelectorAll('[data-field]'))b.setAttribute('aria-pressed',String(b.dataset.value===String(o.test[b.dataset.field])))
   }
   actions.mock=(b,o)=>{
     const f=b.dataset.field
     o.test[f]=f==='count'?Number(b.dataset.value):b.dataset.value
     syncMock(o)
   }
   // A shareable fitting-room link never changes the saved outfit.
   if(new URLSearchParams(location.search).get('view')==='apron')go('closet',{id:'apron'})
   actions.mockReset=(b,o)=>{o.test={count:1,time:'',date:''}; syncMock(o)}
   actions.mockApply=(b,o)=>{
     close()
     D.moveTrial(o.test)
     window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
   }
 }

})()
