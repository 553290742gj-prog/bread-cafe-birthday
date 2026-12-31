(()=>{
'use strict'
// Daily café · the standalone rehearsal has its own calendar and data namespace.
const $ = q => document.querySelector(q)
const params = new URLSearchParams(location.search)
const preview=location.pathname.includes('/preview/daily/')
const trial=preview&&['try','day','date','time','season'].some(k=>params.has(k))
const key = 'bc.daily.'+(trial?'rehearsal':preview?'preview':'home')+'.1'
// The café's image cache ignores URL queries, so refreshed art has its own file name.
const newArt=new Set(['biscuit','pinboard','apron','apron-mini'])
const art = name => `preview/daily/art/${name}-${newArt.has(name)?2:1}.webp`
const artRoot = {classic:'assets/img/xiaomianbao.webp',wool:'assets/img/xiaomianbao-lamb-1.webp'}
const lookImage = name=>artRoot[name]||art(name)
const looks=[
  ['classic','日常烘焙','刚出炉的小面包，掰开的时候还有一点热气。'],
  ['wool','小羊与红围巾','小羊听见铃声，悄悄把头靠了过来。'],
  ['conductor','跨年夜车长','01 号靠窗席。下一站，要不要去个没去过的地方？'],
  ['sparkler','零点仙女棒','最后一点火星落下的时候，记得许愿。'],
  ['camellia','山茶晴着','面包上印好了 2027，趁热尝一口吧。'],
  ['blossom','春日樱花','路上捡到一小枝春天，先插进窗边的玻璃瓶。'],
  ['summer','夏日橘子汽水','橘子在杯底冒泡，夏天也跟着醒了。'],
  ['autumn','秋日针织','今天的银杏叶，刚好够当一枚书签。'],
  ['rain','雨天透明伞','等雨小一点再出发，雨伞就在门口。'],
  ['sleep','星星睡衣','小星星已经困了。晚安，主包。'],
  ['apron','窗边座制服','别好格纹蝴蝶结，今天去运河边当班。',15]
].map(([id,name,line,day=0])=>({id,name,line,day}))
const dishes=[
 ['黑芝麻羊奶拿铁','黑芝麻拿铁','现磨黑芝麻，羊奶本身就有一点甜。','把炒香的黑芝麻磨细','让羊奶和芝麻香融在一起',4,5],
 ['温羊奶','温羊奶','不另外加糖，趁着温热喝一口。','把羊奶慢慢温热','倒进暖过的粉瓷杯',5,5],
 ['玫瑰花茶','玫瑰花茶','两朵小玫瑰，一朵浮在水面，一朵躲在杯底。','拣两朵小玫瑰','等花苞在温水里舒展',6,5],
 ['鲜橙气泡水','鲜橙气泡水','鲜橙半甜半酸，杯口留一小片薄荷。','剥开一颗酸甜的橙子','给橙子加一点小气泡',6,6],
 ['玫瑰莓果 Gelato','玫瑰莓果','小碗先冰过，玫瑰的香气要慢慢尝。','把莓果和玫瑰拌匀','挖一颗圆圆的冰淇淋',6,6],
 ['黑芝麻烤木薯','烤木薯','木薯烤到边角金黄，撒上新磨的黑芝麻。','把木薯烤到金黄','淋上现磨黑芝麻',4,7],
 ['moto 蛋糕','moto 蛋糕','今天把草莓最多的那块切给主包。','切一块草莓夹心蛋糕','挤上奶油，放好草莓',7,6],
 ['黑芝麻雪卷','芝麻雪卷','最后一圈芝麻卷心，藏了一颗小小的奶油花。','轻轻卷起芝麻蛋糕','点上最后一朵奶油花',4,7],
 ['小羊布丁','小羊布丁','两只饼干小角是小羊自己挑的。','把布丁扣到盘子上','给小羊戴好饼干角',7,3]
].map(([name,short,note,start,finish,t1,t2],id)=>({id,name,short,note,start,finish,t1,t2,day:id===8?7:0}))
const awards=[
 [3,'抹茶围巾','小羊有新围巾了','lamb'],
 [7,'小羊布丁','菜单里多了一道隐藏甜点','order'],
 [15,'窗边座制服','BREAD COFFEE 联动','closet'],
 [30,'三十日明信片','带走一张窗边的明信片','postcard'],
 [52,'秘密露台','楼上有个看珠江的好位置','terrace'],
 [100,'百日灯会','点亮一百盏灯，收下纪念票','festival']
].map(([day,name,line,view])=>({day,name,line,view}))
const shifts=[
 [0,'深夜','夜深啦，主包','窗边留了一盏小灯，来杯温羊奶吧。','小羊把自己团成了一朵云，正睡在窗边。','听，窗外安静得能数清小羊的呼吸。'],
 [5,'清晨','早呀，主包','第一炉面包出炉啦。今天想从哪一口开始？','晨光晒到了桌角，正好够放一杯热饮。','新的一天，从喜欢的味道开始吧。'],
 [11,'午间','中午好，主包','午饭吃好了吗？窗边的座位刚空出来。','忙了一上午，坐下来歇一小会儿吧。','太阳刚好照到柜台，适合慢慢挑一份甜点。'],
 [14,'午后','下午好，主包','下午茶时间到。想试试今天的甜点吗？','小羊把甜点柜擦得亮晶晶，等你来挑。','阳光已经从窗边挪到了桌上，下午茶也刚刚好。'],
 [17,'傍晚','傍晚好，主包','今天的晚霞有点像橘子汽水。','店门口的灯亮了，歇一会儿再走吧。','落日把整张桌子都烤成了金黄色。'],
 [19,'夜晚','晚上好，主包','广州塔亮灯了，来挑一份今晚的甜点吧。','窗外的游船慢慢开过去了。今晚想吃点什么？','小羊把椅子往窗边挪了一点，刚好看得见江面。'],
 [23,'深夜','夜深啦，主包','小羊已经在打哈欠了。想安静坐会儿也可以。','夜里的店很安静，羊奶温好了。','忙完一天，先在这儿歇一歇吧。']
]
const dayMS=86400000,offset=8*3600000
const pad=n=>String(n).padStart(2,'0')
const dayName=n=>new Date(n).toISOString().slice(0,10)
const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&dayName(Date.parse(s))===s
const validTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s||'')
const mock={
  date:trial&&validDay(params.get('date'))?params.get('date'):'',
  time:trial&&validTime(params.get('time'))?params.get('time'):'',
  count:trial?Math.min(100,Math.max(1,parseInt(params.get('day'),10)||1)):0
}
function localNow(){
 const d=new Date(Date.now()+offset)
 const time=mock.time||`${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,date=mock.date||dayName(d)
 const day=Math.round(Date.parse(date)/dayMS),hour=Number(time.substring(0,2))
 const shift=shifts.filter(s=>s[0]<=hour).pop()
 return {date,time,day,hour,shift,monthDay:date.slice(5),season:''}
}
// Only store choices, distinct calendar dates and order statistics. No user uploads or network services.
let transient=false, data, now, days=[], currentOnScreen
const ids=pair=>Array.isArray(pair)&&pair.length===2&&Number.isInteger(pair[0])&&Number.isInteger(pair[1])
  &&pair[0]>=-1&&pair[0]<4&&(pair[1]===-1||(pair[1]>=4&&pair[1]<=8))&&pair.some(x=>x>=0)
const validCount=n=>Number.isSafeInteger(n)&&n>0?n:0
function read(){
 if(transient&&data)return data
 let raw={}
 try{raw=JSON.parse(localStorage.getItem(key))||{}}catch(e){transient=true}
 const unique=Array.isArray(raw.days)?[...new Set(raw.days.filter(validDay))].sort():[]
 const combos={}
 if(raw.orders&&typeof raw.orders==='object'){
  for(const [k,r] of Object.entries(raw.orders)){
   const pair=k.split(',').map(Number)
   if(!ids(pair)||!r||!validCount(r.n))continue
   combos[pair.join(',')]={n:r.n,at:validCount(r.at)}
  }
 }
 return {days:unique,orders:combos,pin:ids(raw.pin)?raw.pin:null,
  outfit:looks.some(l=>l.id===raw.outfit)?raw.outfit:'auto',
  scarf:['red','green','blue'].includes(raw.scarf)?raw.scarf:'auto',
  nap:validDay(raw.nap)?raw.nap:'',awake:validDay(raw.awake)?raw.awake:'',
  fed:validDay(raw.fed)?raw.fed:'',seen:typeof raw.seen==='string'?raw.seen:'',
  festival:raw.festival===true,quiet:raw.quiet===true}
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));transient=false}catch{transient=true}
 $('#tempNote').hidden=!transient
}
function write(change){
 data=read()
 change(data)
 save()
}
function keepDay(){
 data=read()
 if(trial){
   days=Array.from({length:mock.count},(_,i)=>dayName((now.day-mock.count+1+i)*dayMS))
 }else{
   if(!data.days.includes(now.date)&&!document.hidden){
     data.days.push(now.date);data.days.sort();save()
   }
   days=data.days
 }
 $('#tempNote').hidden=!transient
}
function moveTrial(values){
 if(!trial)return
 Object.assign(mock,values)
 const u=new URL(location.href)
 u.searchParams.set('try','1')
 u.searchParams.set('day',mock.count)
 for(const k of ['time','date']) mock[k]?u.searchParams.set(k,mock[k]):u.searchParams.delete(k)
 history.replaceState(history.state,'',u.href)
 refresh(true)
}
const count=()=>days.length
const seenId=()=>now.date+'@'+count()
const isAvailable=pair=>ids(pair)&&(pair[1]!==8||count()>=7)
function favourite(){
 const ranked=Object.entries(data.orders).map(([key,v])=>({pair:key.split(',').map(Number),...v}))
   .filter(o=>isAvailable(o.pair)).sort((a,b)=>b.n-a.n||b.at-a.at)
 if(isAvailable(data.pin))return {pair:data.pin,known:true,pinned:true}
 if(ranked.length&&ranked[0].n>=2)return {...ranked[0],known:true}
 const drinks=now.shift[1]==='深夜'?[1]:now.hour<11?[0,1,0,2]:now.hour<19?[2,3,0,3]:[1,2]
 const seq=((now.day+now.shift[0])%36525+36525)%36525,pair=[drinks[seq%drinks.length],4+(seq%4)]
 if(count()===7)pair[1]=8
 // A recurring drink or dessert can be recognized even if the other half changes.
 const weighted=[new Map(),new Map()]
 for(const {pair:p,n,at} of ranked) for(let j=0;j<2;j++){
   if(p[j]===-1)continue
   const old=weighted[j].get(p[j])
   weighted[j].set(p[j],{n:n+(old?.n||0),at:Math.max(at,old?.at||0)})
 }
 let partial=false
 weighted.forEach((m,j)=>{
  const best=[...m.entries()].sort((a,b)=>b[1].n-a[1].n||b[1].at-a[1].at)[0]
  if(best&&best[1].n>=2){pair[j]=best[0];partial=true}
 })
 return {pair,known:false,partial}
}
const pairText=(p,short=false)=>p.filter(i=>i>=0).map(i=>dishes[i][short?'short':'name']).join(' · ')
function served(pair){
 if(!isAvailable(pair))return
 write(d=>{
  const k=pair.join(','),prev=d.orders[k]?.n||0
  // Break ties with the sequence of orders, even if the device clock changes.
  const at=1+Math.max(0,...Object.values(d.orders).map(v=>v.at))
  d.orders[k]={n:prev+1,at}
 })
}
function pin(pair){if(pair===null||isAvailable(pair))write(d=>{d.pin=pair})}
function autoLook(){
 if(now.season==='newyear')return 'wool'
 if(now.monthDay==='12-05')return 'sparkler'
 if(now.season==='cny')return 'camellia'
 if(now.shift[1]==='深夜')return 'sleep'
 if(count()>=15&&now.hour>=9&&now.hour<14)return 'apron'
 return {spring:'blossom',summer:'summer',autumn:'autumn',xmas:'wool'}[now.season]||'classic'
}
function worn(){
 const pick=looks.find(l=>l.id===data.outfit)
 return pick&&count()>=pick.day?pick.id:autoLook()
}
function holiday(){
 if(now.monthDay==='12-05')return 3
 if(now.monthDay==='12-24'||now.monthDay==='12-25')return 2
 if(now.season==='cny')return 1
 if(now.monthDay==='12-31'||now.monthDay==='01-01')return 0
 return -1
}
const scarf=()=>data.scarf==='green'&&count()<3?'auto':data.scarf
const sleeping=()=>data.nap===now.date||(now.shift[1]==='深夜'&&data.awake!==now.date)
function petArt(pose=sleeping()?2:0){
 const choice=scarf(),h=holiday()
 if(!pose&&h>=0&&choice==='auto')return ['holiday',h]
 const c=choice==='green'?1:choice==='blue'?2:0
 // The two forehooves lift off the counter when the lamb takes its biscuit.
 return pose===1?['biscuit',c]:['lamb',3*c+pose]
}

// The illustrated sheets have transparent gutters. Keep their native ratios, including when printed.
 const maps={
  tea:[[0,0,410,408],[414,0,404,406],[820,0,434,410],[0,411,412,410],[411,409,400,412],[813,411,441,410],[0,825,402,425],[403,825,418,425],[822,825,432,425]],
  tools:cells([0,418,836,1254],[0,418,836,1254]),
  lamb:cells([0,410,806,1254],[0,406,825,1254]),
  holiday:cells([0,620,1254],[0,603,1254]),
  seals:cells([0,362,720,1086],[0,362,719,1077,1448])
 }
 function cells(xs,ys){
  return ys.slice(1).flatMap((y,r)=>xs.slice(1).map((x,c)=>[xs[c],ys[r],x-xs[c],y-ys[r]]))
 }
 const strips={biscuit:3,pinboard:2}
 function crop(name,i){
  const n=strips[name]
  if(n)return [i/n,0,1/n,1,1]
  const [x,y,w,h]=maps[name][i],W=name==='seals'?1086:1254,H=name==='seals'?1448:1254
  return [x/W,y/H,w/W,h/H,w/h]
 }
 function piece(name,i,mini=true){
   const [x,y,w,h,ratio]=crop(name,i)
   const image=art(name+(mini&&!strips[name]&&name!=='seals'?'-mini':''))
   const size=`${100/w}% ${100/h}%`,position=`${w<1?100*x/(1-w):0}% ${h<1?100*y/(1-h):0}%`
   return `<span class="cut cut-${name}" data-item="${i}" aria-hidden="true"><span style="width:${Math.min(1,ratio)*100}%;height:${Math.min(1,1/ratio)*100}%;background-image:url('${image}');background-size:${size};background-position:${position}"></span></span>`
 }
 const pet=(pose,mini=false)=>piece(...petArt(pose),mini)
 const badgeIcon = (day)=>({3:piece('lamb',3),7:piece('tea',8),15:piece('pinboard',0),30:piece('seals',7),52:piece('seals',3),100:piece('seals',11)})[day]
 const lookInfo=id=>looks.find(l=>l.id===id)
 function poke(i){
  if(i===1&&worn()==='apron')return '窗边 A 桌的咖啡好啦。坐在这儿，正好能看见小船经过。'
  const pick=favourite()
  return [
   pick.known?`老样子是${pairText(pick.pair,true)}，记住啦。`:lookInfo(worn()).line,
   sleeping()?'嘘，小羊把下巴搁在了围巾上。':data.fed===now.date?'小羊的胡子上还有一点饼干屑。':'小羊的铃铛会响哦，轻轻碰一下试试。',
   `是第 ${count()} 天来店里啦，今天的章已经盖好。`,
   now.shift[3+((now.day+i)%3)],
   '下次也可以来试试衣橱里那把透明伞。'
  ][(i-1)%6]
 }
 function dailyLine(){
   const {date,monthDay,shift,day,hour}=now
   if(date==='2027-01-01'){
     if(hour<5)return '列车刚到站。2027 的第一盏小灯，留在了窗边。'
     if(hour<17)return '列车到站啦。2027 的第一天，想从哪一口开始？'
     return '新年的第一天快收尾了。留一张喜欢的小票吧。'
   }
   if(monthDay==='12-05')return '生日快乐！有一块草莓最多的蛋糕，今天归你。'
   if(monthDay==='12-24')return '平安夜，窗台上摆好了温羊奶和一小碟饼干。'
   if(monthDay==='12-31')return '跨年列车快出发了，选一份喜欢的味道带上车吧。'
   if(now.season==='cny'&&hour>=5&&hour<23)return '门口换了新灯笼。小羊也穿上了新衣服。'
   const gift=awards.find(a=>a.day===count())
   if(gift&&data.seen!==seenId())return `第 ${count()} 枚章盖好了，去集章卡看看「${gift.name}」吧。`
   return shift[3+(day+shift[0])%3]
 }
 function fitPet(){
   if(currentOnScreen!=='wool')return
   const img=$('#hNpcImg'),el=$('#findLamb')
   const w=img.offsetWidth
   el.style.setProperty('--arm-x',`${img.offsetLeft+w*.326}px`)
   el.style.setProperty('--arm-y',`${img.offsetTop+w*.64}px`)
   el.style.setProperty('--arm-size',`${Math.round(w*.31)}px`)
 }
 const positionObserver=window.ResizeObserver&&new ResizeObserver(fitPet)
 positionObserver?.observe($('#hNpcImg'))
 window.addEventListener('resize',fitPet)
 function setPortrait(id){
   const img=$('#hNpcImg'),npc=$('#hNpc')
   if(currentOnScreen===id)return
   currentOnScreen=id
   npc.classList.toggle('with-lamb',id!=='classic')
   npc.dataset.look=id
   img.onload=fitPet
   img.onerror=()=>{
     if(img.getAttribute('src')===artRoot.classic)return
     npc.classList.remove('with-lamb')
     img.src=artRoot.classic
     $('#findLamb').hidden=true
   }
   img.src=lookImage(id)
   npc.setAttribute('aria-label',`和店长打招呼，${lookInfo(id).name}`)
   fitPet()
 }
 function refreshHome(){
   const {time,date,shift}=now,pick=favourite(),look=worn()
   $('#bDate').textContent=`${date.replaceAll('-','.')}  ·  ${shift[1]}`
   $('#greet').textContent=shift[2]
   $('#bText').textContent=dailyLine()
   $('#gzTime').textContent=`广州 ${time}`
   $('#gzTime').dateTime=`${date}T${time}:00+08:00`
   $('#homeStub').hidden=date!=='2027-01-01'
   $('#trainShortcut').href='preview/guangzhou/?v=8.1#plans'
   $('#offerLabel').textContent=pick.known?'今天也照旧吗？':pick.partial?'搭上你常点的那一份':pick.pair[1]===8?'第七天的隐藏甜点':'今日特供'
   $('#offerName').textContent=pairText(pick.pair,true)
   $('#orderLabel').textContent=pick.known?'照旧 ›':'点单 ›'
   $('#counterPair').innerHTML=pick.pair.filter(i=>i!==-1).map(i=>piece('tea',i)).join('')
   $('#menuCall').setAttribute('aria-label',`点单，${pairText(pick.pair)}，可以更换搭配`)
   $('#petBtn .dock-image').innerHTML=pet(undefined,true)
   $('#lookBtn .dock-image').innerHTML=piece('pinboard',0)
   $('#passBtn .dock-image').innerHTML=piece('tools',1)
   $('#passBtn .dock-title').textContent=`集章卡 · ${count()}`
   $('#stampBadge').hidden=data.seen===seenId()||!count()
   $('#passBtn').setAttribute('aria-label',`集章卡，已有 ${count()} 枚${$('#stampBadge').hidden?'':'，有新印章'}`)
   $('#visitLine').textContent=`${trial?'预演':'到店'} · ${count()} 天`
   setPortrait(look)
   const el=$('#findLamb')
   el.hidden=false
   el.className='find-lamb '+(look==='wool'?'in-arms':now.day%2?'peep-left':'peep-right')
   el.innerHTML=look==='wool'?'<i></i>':pet(undefined,true)
   const btn=$('#tryPanel')
   btn.hidden=!trial
   btn.dataset.view='trial'
   btn.textContent=`预演 · ${count()} 天`
 }
 let clockTimer
 function refresh(force=false){
  clearTimeout(clockTimer)
  const next=localNow()
  if(force||!now||next.date!==now.date||next.shift!==now.shift||!days.length){
   const old=now
   now=next
   now.season=window.dailySeason(now.date)
   keepDay()
   refreshHome()
   if(old&&(old.date!==now.date||old.shift!==now.shift))document.dispatchEvent(new Event('cafe-time'))
  }else if(now.time!==next.time){
   now.time=next.time
   now.hour=next.hour
   $('#gzTime').textContent=`广州 ${now.time}`
   $('#gzTime').dateTime=`${now.date}T${now.time}:00+08:00`
   if(currentOnScreen!==worn())refreshHome()
  }
  if(!document.hidden)clockTimer=setTimeout(()=>refresh(),60024-Date.now()%60000)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(clockTimer);else refresh(true)})
 window.addEventListener('pageshow',()=>refresh(true))
 window.addEventListener('storage',e=>{if(!transient&&(!e.key||e.key===key))refresh(true)})
 window.cafeDaily={
  $,art,lookImage,lookInfo,looks,dishes,awards,shifts,pad,dayName,validDay,validTime,trial,mock,
  get now(){return now},get data(){return data},get days(){return days},get transient(){return transient},
  write,refresh,refreshHome,moveTrial,count,seenId,isAvailable,favourite,pairText,served,pin,autoLook,worn,holiday,scarf,sleeping,petArt,pet,crop,piece,badgeIcon,poke
 }
 refresh(true)

})()
