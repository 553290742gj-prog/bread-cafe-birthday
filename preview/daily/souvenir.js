(()=>{
'use strict'
const D=window.cafeDaily
 const {$,art,crop,petArt,dishes}=D
 const {views,actions,frame,button,later,token,reduced,go,footer}=window.cafePanel
 function loadArt(name){
   return new Promise((resolve,reject)=>{
     const img=new Image()
     img.onload=()=>resolve(img)
     img.onerror=()=>reject(new Error(name))
     img.src=art(name)
   })
 }
 function stationery(W,H){
   const cv=document.createElement('canvas')
   cv.width=W
   cv.height=H
   const x=cv.getContext('2d')
   const cream='#fff1d7',dark='#402417',wine='#802a24',gold='#bb864b'
   function label(str,cx,cy,size,weight=500,ink=dark,align='center',family='sans',max=W-100){
     x.font=`${weight} ${size}px ${family==='serif'?'Georgia,Times New Roman,serif':'"Source Han Sans CN","Source Han Sans SC","Noto Sans SC","PingFang SC","Microsoft Yahei",sans-serif'}`
     x.textAlign=align
     x.fillStyle=ink
     x.fillText(str,cx,cy,max)
   }
   function line(y,ink=gold,dash=false,left=68,right=W-68){
     x.strokeStyle=ink
     x.lineWidth=2
     x.setLineDash(dash?[9,10]:[])
     x.beginPath();x.moveTo(left,y);x.lineTo(right,y);x.stroke()
     x.setLineDash([])
   }
   function rect(left,top,width,height,ink,px=2){
     x.strokeStyle=ink
     x.lineWidth=px
     x.strokeRect(left,top,width,height)
   }
   function photo(img,x0,y0,w,h,anchor=.5){
     const fit=Math.max(w/img.width,h/img.height),sw=w/fit,sh=h/fit
     x.drawImage(img,(img.width-sw)/2,(img.height-sh)*anchor,sw,sh,x0,y0,w,h)
   }
   function spot(img,name,id,mx,my,s,angle=0,shadow=false){
     const [lx,ty,w,h,r]=crop(name,id),width=Math.min(s,s*r),height=width/r
     x.save()
     x.translate(mx,my)
     x.rotate(angle)
     if(shadow){
       x.shadowColor='#24100070';x.shadowBlur=16;x.shadowOffsetY=8
     }
     x.drawImage(img,lx*img.width,ty*img.height,w*img.width,h*img.height,-width/2,-height/2,width,height)
     x.restore()
   }
   const g=x.createLinearGradient(0,0,W,H)
   g.addColorStop(0,'#fff7e9')
   g.addColorStop(.5,'#ffedd1')
   g.addColorStop(1,'#f2d7ac')
   x.fillStyle=g;x.fillRect(0,0,W,H)
   rect(23,23,W-46,H-46,gold,3)
   rect(32,32,W-64,H-64,gold,1)
   return {x,cv,label,line,rect,photo,spot,cream,dark,wine,gold}
 }
 function receipt(o,tea,seals){
   const {label,cv,spot,line,wine,dark}=stationery(900,1300)
   const list=o.pair.filter(i=>i>=0)
   label('B R E A D   C A F É     /     G U A N G Z H O U',450,108,23,600,wine)
   label('主包的点单小票',450,200,57,700)
   label(o.date.replaceAll('-','.')+'    '+o.time,72,275,30,500,dark,'left')
   label('Nº '+String(o.number).padStart(3,'0'),828,275,32,700,wine,'right','serif')
   line(308,wine,true)
   list.forEach((id,j)=>spot(tea,'tea',id,list.length===1?450:j?633:267,525,list.length===1?394:353,0,true))
   line(743,wine,true)
   list.forEach((id,j)=>{
     label(dishes[id].name,78,829+j*81,40,600,dark,'left')
     label('× 1',815,829+j*81,37,500,wine,'right')
   })
   line(981)
   label('今日特供  /  01 号窗边席',74,1068,31,500,dark,'left')
   label('Bread Café',71,1172,71,700,wine,'left','serif')
   spot(seals,'seals',2,716,1119,210,-.18)
   return cv
 }
 // A hundred lamps, 77 along the numerals and 23 in the sky around them.
 // Their positions are in the same coordinate system as the physical lantern on the table.
 function nightPoints(){
   const lights=[]
   const point=(x,y,b=1)=>lights.push([x/1024,y/1536,b])
   for(let i=0;i<4;i++)point(257+i*15,353-i*14)
   for(let i=0;i<11;i++)point(317,297+i*23,1.05)
   for(let i=0;i<6;i++)point(257+i*24,550)
   for(const mid of [489,688]){
     for(let i=0;i<28;i++){
       const theta=i*Math.PI/14
       point(mid+76*Math.sin(theta),423.5-126.5*Math.cos(theta),i%3?.94:1.04)
     }
   }
   const dust=[[217,334],[267,266],[194,264],[308,197],[382,282],[248,496],[227,586],[337,624],[437,575],[455,653],[398,440],[556,229],[603,311],[495,252],[637,593],[604,640],[574,521],[702,233],[787,255],[740,581],[798,466],[696,639],[255,405]]
   dust.forEach(([x,y],i)=>point(x,y,.29+(i%5)*.082))
   return lights
 }

 function postcard(o,img,pet,seals){
   const gala=o.gala,site=gala?'百日灯会':'三十日明信片'
   const {x,cv,label,spot,photo,line,rect,wine,cream,gold,dark}=stationery(1080,1512)
   photo(img,54,54,972,906,gala?.11:.53)
   const dg=x.createLinearGradient(0,54,0,480)
   dg.addColorStop(0,'rgba(28,13,13,.6)')
   dg.addColorStop(1,'rgba(28,13,13,0)')
   x.fillStyle=dg;x.fillRect(54,54,972,430)
   if(gala){
     x.save()
     nightPoints().forEach(([u,v,b])=>{
       const lx=54+u*972,ly=54+v*1458-(1458-906)*.11
       x.shadowBlur=12
       x.shadowColor='#ffab28'
       x.fillStyle=b<.9?'#ffb652':'#fff2bc'
       x.beginPath();x.arc(lx,ly,5*b,0,Math.PI*2);x.fill()
     })
     x.restore()
   }else{
     spot(pet,o.pet[0],o.pet[1],688,687,514,0,true)
   }
   label('Bread Café',95,155,71,700,cream,'left','serif')
   label('GUANGZHOU    /    '+(gala?'100':'030'),983,140,25,600,cream,'right')
   rect(54,54,972,906,gold,3)
   label(site,81,1076,61,700,wine,'left')
   spot(seals,'seals',gala?11:2,886,1107,215,.17)
   label(gala?'主包，每一盏灯都算一天。':'主包，三十次推开店门，',80,1175,38,500,dark,'left')
   label(gala?'一百个寻常日子，刚好亮成一片星空。':'三十个不重样的好日子。',80,1244,38,500,dark,'left')
   line(1323,wine,true,78,1002)
   label('B R E A D   C A F É    ·    窗 边 席',79,1409,27,600,wine,'left')
   label(o.date.replaceAll('-','.'),1000,1410,35,600,dark,'right','serif')
   return cv
 }
 const prepare=async (o,slip)=>{
   const current=token()
   const heading=slip?'点单小票':o.gala?'百日纪念票':'三十日明信片'
   frame(slip?'TAKE AWAY':'A KEEPSAKE',heading,`
    <div class="keepsake"><p class="print-hint" role="status">正在冲印…</p><img id="paperPrint" alt="${heading}" hidden>
    <p id="saveHint" hidden>长按图片，可保存到手机相册</p></div>`,button('back','返回','clear'),'print')
   try{
    const assets=slip?['tea','seals']:[o.gala?'veranda':'counter',o.pet[0],'seals']
    const loaded=await Promise.all(assets.map(loadArt))
    if(current!==token())return
    const cv=slip?receipt(o,...loaded):postcard(o,...loaded)
    const image=$('#paperPrint')
    image.src=cv.toDataURL('image/png')
    image.hidden=false
    $('#saveHint').hidden=false
    $('.print-hint').hidden=true
    const link=document.createElement('a')
    link.href=image.src
    link.className='cta sun'
    link.textContent='下载图片'
    link.download='BreadCafe-'+heading+'-'+o.date+'.png'
    footer.appendChild(link)
   }catch{
    if(current!==token())return
    $('.print-hint').textContent='图片还没加载好，等网络恢复后再试试。'
    footer.insertAdjacentHTML('beforeend',button('again','重新冲印'))
   }
 }
 views.receipt=o=>prepare(o,true)
 views.postcard=o=>{
   o.pet??=petArt(0)
   o.date??=D.days[(o.gala?100:30)-1]||D.now.date
   prepare(o,false)
 }
 actions.again=(b,o)=>prepare(o,Array.isArray(o.pair))

function revealRoof(o){
   const party=o.gala,lit=party?D.data.festival:!!o.lit
   const title=party?'百日灯会':'秘密露台'
   const marks=party?nightPoints():[[.43,.675,1.2],[.153,.308,1.1],[.16,.049,.75],[.307,.049,.9],[.927,.046,.8]]
   frame(party?'100 DAYS AT BREAD CAFÉ':'AFTER HOURS',title,`
    <div class="roof ${party?'hundred':''} ${lit?'bright':''}" id="roof">
      <div class="roof-pane"><div class="twinkle" aria-hidden="true">${marks.map(([u,v,b],i)=>`<i style="left:${u*100}%;top:${v*100}%;--size:${party?4*b:5*b}px;--t:${party?(i*.015).toFixed(3):i*.28}s"></i>`).join('')}</div></div>
      <button type="button" id="roofLight" data-do="lights" aria-label="${party?'点亮灯会':'触碰桌上的灯'}"></button>
      <div class="roof-title" aria-live="polite"><small>${party?'100':'52'} DAYS　/　GUANGZHOU</small>
      <h3>${party?'一百盏小灯':'楼上的靠窗座位'}</h3><p id="roofLine"></p></div>
    </div>`,button('lights','点亮小灯','sun','id="roofGo"')+(party?button('galaPrint','收下纪念票','sun','id="galaPrint" hidden'):''))
   roofText(o,lit)
 }
 function roofText(o,lit){
   $('#roofLine').textContent=o.gala?(lit?'一百个寻常日子，刚好亮成一片星空。':'每来一天，店里就为主包多留一盏小灯。'):(lit?'晚风刚刚好。今晚的珠江，留给你慢慢看。':'沿着木楼梯上来，原来这里还藏着一张小桌。')
   $('#roofGo').textContent=o.gala?(lit?'再亮一次':'点亮一百盏灯'):(lit?'熄灯看星星':'点亮桌上的灯')
   if(o.gala){
     $('#roofGo').classList.toggle('clear',lit)
     $('#roofGo').classList.toggle('sun',!lit)
     $('#galaPrint').hidden=!lit
   }
 }
 views.terrace=o=>revealRoof(o)
 views.festival=o=>{o.gala=true;revealRoof(o)}
 actions.lights=(b,o)=>{
  const roof=$('#roof')
  if(!o.gala){
    o.lit=!o.lit
    roof.classList.toggle('bright',o.lit)
    roofText(o,o.lit)
    return
  }
  if(o.busy)return
  o.busy=true
  roof.classList.remove('bright')
  void roof.offsetWidth
  roof.classList.add('bright')
  if(!D.data.festival)D.write(d=>{d.festival=true})
  roofText(o,true)
  later(reduced.matches?50:1900,()=>{o.busy=false})
 }
 actions.galaPrint=(_,o)=>{o.busy=false;go('postcard',{gala:true})}

})()
