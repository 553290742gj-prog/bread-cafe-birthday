/* Weather and boat coordinates belong to the illustration, not the screen. */
(() => {
 'use strict'
 const $=id=>document.getElementById(id)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), TAU=Math.PI*2
 const src=window.seatImage=(n,small=false)=> n==='hearth'?'winter/media/hearth13-4c7a601fe8.webp'
   :n==='coast'?'newyear/art/line/cabin-1.webp':'daily/window/art/'+n+(small?'-mini':'')+'.webp'
 window.createWindowScene=function(notify) {
   const stage=$('wStage'),world=$('wWorld'),film=$('wFilm'),back=$('wBackdrop')
   const cv=$('wAtmos'),ctx=cv.getContext('2d',{alpha:true}),ferry=new Image()
   let item,pending,previous,frame=0,at=0,started=0,generation=0,endFade=0,miniDelay=0,ready=false
   let current='',W=0,H=0,viewW=0,viewH=0,left=0,top=0,focus=.5
   ferry.decoding='async'
   const spots=Array.from({length:176},()=>[Math.random(), Math.random(), Math.random(),Math.random()*TAU])
   function layout() {
     if (!item) return
     const ww=stage.clientWidth,hh=stage.clientHeight
     if (!ww || !hh) return
     const k=ww/hh, ar=item.ratio || 1.5, portrait=clamp((1.14-k)*1.6,0,1)
     const vPad=clamp($('wHeader').offsetTop+35,40,95)
     const h=Math.min(hh*(ar<2?1.075:1.025),Math.max(hh-(Math.min(hh*.125,111)+vPad)*portrait,ww/ar))
     const w=h*ar,fx=clamp(.5+(item.aim-.5)*portrait,Math.min(ww/w*.5,.5),Math.max(1-ww/w*.5,.5))
     const x=Math.round(ww/2-w*fx),y=Math.round(h>hh?(hh-h)*(item.city?.23:.45):portrait*vPad)
     if(W===Math.ceil(w)&&H===Math.ceil(h)&&viewW===ww&&viewH===hh&&left===x&&top===y)return
     W=Math.ceil(w);H=Math.ceil(h);viewW=ww;viewH=hh;left=x;top=y;focus=fx
     const size=clamp(Math.min(ww*.266,h*.183),65,162)
     const vx=clamp(x+w*.664,Math.max(10,x+w*.396)+size*.5,ww-size*.5-11)
     stage.style.setProperty('--guest-x',Math.round(vx-size/2)+'px')
     stage.style.setProperty('--guest-w',Math.round(size)+'px')
     stage.style.setProperty('--guest-y',Math.round(y+H*(item.city==='canton'?.710:.743)-size*.934)+'px')
     const wx=Math.max(0,-x-66),wy=Math.max(0,-y-42),vw=Math.min(W-wx,ww+132),vh=Math.min(H-wy,hh+84)
     const res=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1860000/(vw*vh)))
     Object.assign(world.style,{width:W+'px',height:H+'px',left:x+'px',top:y+'px',transformOrigin:(fx*100)+'% 32%'})
     world.classList.toggle('edge-x',w<ww-1)
     world.classList.toggle('edge-y',h<hh-1)
     stage.style.setProperty('--rest-zoom',String(1+portrait*.07))
     Object.assign(cv.style,{left:wx+'px',top:wy+'px',width:vw+'px',height:vh+'px'})
     cv.width=Math.round(vw*res);cv.height=Math.round(vh*res)
     ctx?.setTransform(res,0,0,res,-wx*res,-wy*res)
     paint(performance.now(),true)
   }
   const observer=window.ResizeObserver && new ResizeObserver(layout)
   observer?.observe(stage)
   let settling
   function refresh(){
     if(!item)return
     previous?.remove()
     layout()
     requestAnimationFrame(layout)
     clearTimeout(settling)
     settling=setTimeout(layout,120)
   }
   addEventListener('resize',refresh)
   addEventListener('orientationchange',refresh)
   window.visualViewport?.addEventListener('resize',refresh)
   function glow(x,y,r,color,intensity){
     ctx.globalAlpha=clamp(intensity,0,1)
     const beam=ctx.createRadialGradient(x,y,0,x,y,r)
     beam.addColorStop(0,color);beam.addColorStop(1,'rgba(255,196,92,0)')
     ctx.fillStyle=beam;ctx.fillRect(x-r,y-r,r*2,r*2)
   }
   function behindGlass(){
     // Exclude the lampshade, brass stem, sill and tables from the moving exterior.
     const gz=item.city==='canton'
     ctx.beginPath()
     ctx.rect(.02*W,0,.96*W,(gz?.701:.735)*H)
     const lamp=gz
     ? [[.293,.701],[.293,.66],[.208,.652],[.251,.468],[.293,.464],[.294,.448],[.31,.448],[.31,.465],[.352,.471],[.39,.653],[.313,.661],[.313,.701]]
     : [[.275,.735],[.275,.663],[.206,.656],[.235,.477],[.276,.475],[.277,.456],[.294,.456],[.296,.474],[.328,.477],[.36,.658],[.294,.663],[.294,.735]]
     lamp.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H))
     ctx.closePath();ctx.clip('evenodd')
   }
   function sail(t){
     const progress=((t+31)%86)/66
     if(!ferry.naturalWidth||progress>1)return
     const w=W*.118,h=w/3,x=W*(-.12+1.14*progress),y=H*.609+Math.sin(t*1.5)*.45
     if(x>viewW-left+W*.09||x+w<-left-W*.09)return
     ctx.fillStyle='#ffe1b4'
     for(let i=0;i<31;i++){
       const u=(i*.199+t*.64)%1
       ctx.globalAlpha=(1-u)*(.24+i%3*.05)
       ctx.fillRect(x-w*u*.73+w*.36,y+u*h*.21+h*.025*Math.sin(i*17),w*.075,1)
     }
     if(item.dark)for(let i=0;i<10;i++){
       ctx.globalAlpha=.17*(1-i/11)
       ctx.drawImage(ferry,0,139-i*7,570,5,x+Math.sin(i*2+t*5)*2,y+i*H*.0027,w,H*.0018)
     }
     ctx.globalAlpha=item.dark?.95:.91
     ctx.drawImage(ferry,x,y-h*.817,w,h)
   }
   function water(t,coast){
     ctx.fillStyle=coast?'#fff2e6':item.dark?'#ffd798':'#fff9e1'
     for(let i=0;i<115;i++){
       const [a,b,d,r]=spots[i],x=coast?.355+(a-.5)*(.09+b*.12):.028+a*.94
       const y=coast?.36+.23*b:.539+.154*b
       if(x*W+left<-12||x*W+left>viewW+12||(!coast&&x<.39&&x>.205))continue
       const l=Math.sin(t*(d*2+1)+r)
       ctx.globalAlpha=(coast?.39:.54)*Math.max(0,l)**2
       ctx.fillRect((x+.0018*Math.sin(t+r))*W,y*H,(1.3+b*3+d*5)*W/1100,Math.max(.65,H*.0011))
     }
   }
   function weather(t){
     const storm=item.rain===2,wind=storm?.158:.067
     ctx.strokeStyle='#e8effd'
     for(let i=0;i<(storm?176:105);i++){
       const [a,b,d,r]=spots[i],trail=i%7===0
       const y=(b+t*(trail?.018+d*.059:.48+.39*d+(storm?.32:0)))%.86
       const x=(a+1-y*(trail?0:wind))%1
       if(x*W+left<-10||x*W+left>viewW+10)continue
       const len=trail?.006:(.011+d*.014)*(storm?1.6:1)
       ctx.lineWidth=trail?1.65:.6+d*.52
       ctx.globalAlpha=trail?.10+.16*Math.abs(Math.sin(t+r)):.08+d*.19
       ctx.beginPath();ctx.moveTo(x*W,y*H);ctx.lineTo(x*W+(trail?.3:wind*len*W),(y-len)*H);ctx.stroke()
     }
     const light=(t+4)%18
     if(storm&&light<2.4){
       ctx.fillStyle='#cad8ff';ctx.globalAlpha=.13*Math.sin(light*Math.PI/2.4)**2
       ctx.fillRect(0,0,W,.74*H)
     }
   }
   function streak(t){
     const k=(t+25)%38
     if(k>=1.36)return
     const p=k/1.36,x=W*(focus+.116-p*.235),y=H*(.045+p*.203)
     const g=ctx.createLinearGradient(x,y,x+W*.086,y-H*.074)
     g.addColorStop(0,'#ffffef');g.addColorStop(.2,'#fbebc6aa');g.addColorStop(1,'#b3d6ff00')
     ctx.globalAlpha=.9*Math.sin(Math.PI*p)
     ctx.strokeStyle=g;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+W*.086,y-H*.074);ctx.stroke()
     glow(x,y,W*.009,'#fffade',Math.sin(p*Math.PI)*.65)
   }
   function coffee(t){
     const mug=item.city==='canton'?[.61,.762]:item.city==='tokyo'?[.59,.79]:item.key==='writing'?[.598,.504]:null
     if(!mug)return
     const x=mug[0]*W,y=mug[1]*H
     const steam=ctx.createLinearGradient(x,y,x,y-H*.115)
     steam.addColorStop(0,'rgba(255,240,212,.06)');steam.addColorStop(.28,'rgba(255,242,218,.6)');steam.addColorStop(1,'rgba(255,248,221,0)')
     ctx.strokeStyle=steam
     for(let i=0;i<4;i++){
       const u=t*.95+i*2.32
       ctx.beginPath();ctx.lineWidth=W*(.0016+i*.0005)
       ctx.globalAlpha=.22+.1*Math.sin(u)
       for(let j=0;j<=14;j++){
         const v=j/14
         ctx.lineTo(x+W*.005*(i-1.7)+Math.sin(u-v*7)*v*W*.011,y-v*H*.113)
       }
       ctx.stroke()
     }
   }
   function paint(now,forced=false){
     if(!ctx||!item||!W)return
     if(!forced&&now-at<31)return
     if(!forced&&(stage.clientWidth!==viewW||stage.clientHeight!==viewH)){layout();return}
     if(!forced&&now-at<(stage.classList.contains('with-sheet')?125:item.calm?83:32))return
     at=now
     ctx.clearRect(0,0,W,H)
     if(!ready)return
     const t=motion.matches?0:Math.max(0,(now-started)/1000)
     ctx.save()
     if(item.city){
       ctx.save();behindGlass()
       if(item.city==='canton'){
         water(t,false)
         if(!item.deep && !item.calm && item.rain!==2) sail(t)
       }
       if(item.rain)weather(t)
       if(item.deep&&!item.calm&&!item.rain&&item.mood!=='cloud')streak(t)
       ctx.restore()
     }else if(item.key==='coast'){
       water(t,true)
       if(!item.calm)streak(t)
     }else if(item.key==='hearth'){
       glow(W*.391,H*.754,H*.125,'#ff9c39',.26+.052*Math.sin(t*7)+.058*Math.cos(t*10))
       for(let i=0;i<66;i++){
         const [a,b,d,r]=spots[i],x=.611+(a-.5)*(.04+.26*b),y=.154+b*.76
         const l=Math.sin(t*(d+.6)+r)
         if(l>.2)glow(x*W,y*H,H*.013,'#fff6bc',l*l*.64)
       }
     }
     if(!item.dark&&!item.rain&&!item.calm&&item.mood!=='cloud'){
       ctx.fillStyle='#fff7cd'
       for(let i=0;i<23;i++){
         const [a,b,d,r]=spots[i]
         ctx.globalAlpha=.17+.15*Math.sin(t+r)
         ctx.beginPath();ctx.arc((a+Math.sin(t*.17+r)*.025)*W,((b+t*.009)%1)*H,.55+d*1.35,0,TAU);ctx.fill()
       }
     }
     coffee(t)
     ctx.restore()
   }
   function stop(){cancelAnimationFrame(frame);frame=0}
   function loop(now){
     if(!item||document.hidden||motion.matches){stop();return}
     paint(now)
     frame=requestAnimationFrame(loop)
   }
   function play(){
     stop()
     if(item&&!document.hidden){
       paint(performance.now(),true)
       if(!motion.matches)frame=requestAnimationFrame(loop)
     }
   }
   document.addEventListener('visibilitychange',play)
   motion.addEventListener?.('change',play)
   // Keep the outgoing image at its own aspect ratio until the new frame has decoded.
   function frameOut(){
     clearTimeout(endFade)
     previous?.remove()
     const image=film.lastElementChild
     if(!image||motion.matches)return
     const layer=document.createElement('div')
     layer.className=world.className+' w-before'
     layer.style.cssText=world.style.cssText
     layer.append(image)
     $('wScene').append(layer)
     previous=layer
     endFade=setTimeout(()=>{layer.remove();if(previous===layer)previous=null},735)
   }
   function place(data) {
     item=data
     stage.dataset.mood=data.mood
     stage.dataset.light=data.light
     stage.dataset.place=data.city||data.key
     stage.dataset.rain=String(data.rain||0)
     stage.style.setProperty('--lamplight',data.lamp)
     layout();play()
   }
   function cancelPending(){
     clearTimeout(miniDelay)
     if(!pending)return
     pending.image.onload=pending.image.onerror=null
     pending.image.removeAttribute('src')
     pending=null
   }
   function set(data) {
     if(data.city==='canton'&&!data.deep&&!ferry.src)ferry.src=src('ferry')
     if(pending?.art===data.art){pending.data=data;return}
     cancelPending()
     const id=++generation
     if(current===data.art){place(data);return}
     const url=src(data.art),mini=src(data.art,true)
     const image=new Image()
     image.alt='';image.decoding='async';image.className='w-shot'
     const next=pending={art:data.art,data,image}
     let usedMini=false
     function placeholder(){
       if(id!==generation||usedMini)return
       usedMini=true;started=performance.now()
       frameOut();current='';ready=false
       back.style.backgroundImage=film.style.backgroundImage='url("'+mini+'")'
       film.replaceChildren()
       place(next.data)
     }
     if(!item)placeholder()
     else if(mini!==url)miniDelay=setTimeout(placeholder,520)
     image.onload=async()=>{
       try{await image.decode()}catch{}
       if(id!==generation||pending!==next)return
       clearTimeout(miniDelay)
       if(!usedMini){frameOut();started=performance.now()}
       current=data.art;pending=null;ready=true
       back.style.backgroundImage='url("'+mini+'")'
       film.replaceChildren(image)
       if(!usedMini)image.classList.add('visible')
       place(next.data)
       if(usedMini)requestAnimationFrame(()=>{
         if(image.isConnected)image.classList.add('visible')
       })
       // Clear the placeholder only after the first frame has faded in.
       setTimeout(()=>{
         if(image.isConnected)film.style.backgroundImage=''
       },motion.matches?60:580)
     }
     image.onerror=()=>{
       if(id!==generation||pending!==next)return
       clearTimeout(miniDelay)
       pending=null
       if(mini!==url){
         placeholder();ready=true;play()
         notify('暂时显示小图，重新切换可加载清晰版本。')
       }else notify('这扇窗还没打开，稍后再试一次。')
     }
     image.src=url
   }
   function close(){
     stop();generation++;cancelPending();clearTimeout(endFade);clearTimeout(settling)
     previous?.remove();previous=null
     item=null;ready=false;current='';W=0
     film.replaceChildren();film.style.backgroundImage='';back.style.backgroundImage=''
     cv.width=1;cv.height=1
   }
   return {set,close}
 }
})()
