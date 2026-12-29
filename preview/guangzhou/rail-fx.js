'use strict';
// Coordinates are in the approved 1672 × 941 picture space. No layout reads in this loop.
window.CoastFX=(()=>{
const c=document.querySelector('#rLight'),g=c.getContext('2d'),T=2*Math.PI;
const rand=Math.random,cap=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)),ease=v=>(1-Math.cos(cap(v)*Math.PI))/2;
function sprite(rgb,isSmoke=false){
 const t=document.createElement('canvas');t.width=t.height=104;
 const ctx=t.getContext('2d'),b=ctx.createRadialGradient(52,52,0,52,52,52);
 const stops=isSmoke?[[0,1],[.32,.63],[.76,.16],[1,0]]:[[0,1],[.075,.86],[.23,.39],[.58,.095],[1,0]];
 for(const [v,a] of stops)b.addColorStop(v,'rgba('+rgb+','+a+')');
 ctx.fillStyle=b;ctx.fillRect(0,0,104,104);return t
}
const honey=sprite('255,180,72'),ivory=sprite('248,249,255'),haze=sprite('164,191,222',true),snow=sprite('234,245,255',true),peach=sprite('255,133,104')
const fogs=Array.from({length:41},()=>[rand(),rand(),rand(),rand()]),rain=Array.from({length:174},()=>[rand(),rand(),rand(),rand()])
const lights=Array.from({length:90},()=>[rand(),rand(),rand(),rand()])
const beams=Array.from({length:90},()=>[rand()*T,rand(),rand(),rand()])
let center=[707,393],litAt=-100,clicked=false
function glow(s,x,y,r,a=1,h=r){
 if(a<=0||r<=0||h<=0)return;
 g.globalAlpha=cap(a);g.drawImage(s,x-r,y-h,r*2,h*2)
}
function glint(x,y,r,tint,op){
 g.globalAlpha=cap(op);g.fillStyle=tint;g.beginPath();
 g.moveTo(x,y-r);g.quadraticCurveTo(x+.12*r,y-.12*r,x+r*.8,y);
 g.quadraticCurveTo(x+.1*r,y+.14*r,x,y+r);
 g.quadraticCurveTo(x-.1*r,y+.14*r,x-.8*r,y);
 g.quadraticCurveTo(x-.12*r,y-.12*r,x,y-r);g.fill()
}
function flurries(t,num){
 for(let i=0;i<num;i++){
  const [a,b,d,s]=rain[i], x=(a*1790+t*(9+8*s)+15*Math.cos(t*.42+22*a))%1790-60,y=(b*1040+t*(24+48*d))%1040-45;
  const dist=d*d*d,r=1.8+dist*6;
  glow(snow,x,y,r,.21+s*.5,r*1.23);
 }
}
function platform(t,noted){
 // Warm light on the lamps, its reflection on the tiles, and steam beneath the carriage.
 g.globalCompositeOperation='lighter';
 const sig=noted?1:.38+.15*Math.sin(t*1.4);
 for(const [x,y,r] of [[152,499,124],[499,500,138],[1023,165,170],[1069,346,86],[1080,413,64],[1094,441,42],[736,398,75],[422,198,42]]){
   glow(honey,x,y,r,(x<600?sig:.33)+Math.sin(t*2.2+x)*.046)
 }
 glow(honey,740,666,126,.26+Math.cos(t*1.55)*.06,42);glow(honey,677,780,134,.12,142);
 glow(honey,337,469,125,noted?.4:.09)
 glint(335,461,noted?30:16,'#ffe4ab',.72+Math.sin(t*1.5)*.24)
 const spark=.35+.28*Math.sin(t*1.3)
 glow(honey,1454,743,51,spark);glint(1464,735,10,'#ffeaab',spark)
 for(const [a,b,d,s] of lights){
  const x=a*1630,y=b*285; if((x>547&&x<1213)||y>219&&x>207&&x<868||x>1181&&y<270)continue;
  const op=.42*Math.cos(t*(.43+d*2)+a*62);if(op>0)glow(ivory,x,y,3+5*s,op)
 }
 g.globalCompositeOperation='source-over'
 for(const [a,b,d,s] of fogs){
  const p=(t*.139+a)%1,x=273+458*b+107*p+Math.sin(p*3+d*7)*33,y=791-112*b-(79+89*d)*p;
  glow(haze,x,y,33+88*p+47*s,.127*Math.sin(p*Math.PI),27+66*p)
 }
 flurries(t,123)
}
function coast(t,ride){
 const twilight=ride===null?0:cap(ride/4)
 const progress=clicked?ease((t-litAt)/4):0;
 const arc=ride===null?.08:cap((ride-10)/39);
 const approach=ease(arc),hover=2.9*Math.sin(t*1.7);
 const x=783-158*approach-31*progress+Math.sin(t*.31)*10, y=407-53*approach+hover-progress*31;
 center=[x,y]
 g.globalCompositeOperation='lighter'
 glow(honey,211,497,210,.21+.038*Math.sin(t*.74));
 glow(honey,1620,97,80,.2);glow(honey,742,770,106,.1,69);
 glow(ivory,592,122,234,.12+Math.sin(t*.96)*.025+progress*.09);
 for(const [a,b,d,s] of lights){
   const sx=282+a*948,sy=b*218;
   if(sy<27&&sx>845||sy>183&&sx>1040)continue;
   const intensity=Math.cos(t*(d*1.3+.5)+a*60);
   if(intensity>.55)glow(ivory,sx,sy,3+4*s,intensity-.49)
 }
 for(const [a,b,d,s] of lights){
   const blip=Math.max(0,Math.sin((d*t+s)*5.5));
   glow(ivory,588+(a-.48)*(84+b*160),330+272*b,(4+s*16),blip*.46,1.15+b*1.4);
 }
 // Sweeping beacon on the far headland.
 const beam=Math.sin(.72*t+.14),fx=1251,fy=264;
 glow(honey,fx,fy,45,.22+.66*Math.pow(Math.max(0,1-Math.abs(beam)),5))
 g.save();g.translate(fx,fy);g.scale(beam<0?1:-1,1);const bg=g.createLinearGradient(0,0,-320,0);
 bg.addColorStop(0,'#f3e4c899');bg.addColorStop(1,'#d2e0ff00');
 g.fillStyle=bg;g.globalAlpha=Math.abs(beam)*.4;g.beginPath();g.moveTo(0,0);g.lineTo(-310,-23);g.lineTo(-310,38);g.fill();g.restore();
 for(let j=0;j<25;j++){
   const tail=(t*.28+j/25)%1,px=x+tail*(107+19*twilight),py=y-tail*47+Math.cos(t+j)*4;
   glow(honey,px,py,2+4.8*(1-tail),.81*(1-tail))
 }
 for(const [a,b,d,s] of beams){
   const alpha=(.55+.45*Math.sin(t*(1.64+3*s)+a))*Math.pow(1-b,.56)
   const at= Math.max(342,y+19)+b*144;
   glow(honey,x+Math.sin(a+t*1.08)*(6+b*49),at+d*5,6+d*16,alpha*.77,1.8+2*s)
 }
 glow(honey,x,y,62+Math.sin(t)*6,1);
 glow(honey,x,y,33,1);glow(ivory,x,y,14,.99)
 g.fillStyle='#ffbf5b';g.globalAlpha=1;g.beginPath();g.arc(x,y,7.6,0,T);g.fill()
 g.strokeStyle='#ffd98d';g.lineWidth=1.4;g.beginPath();g.arc(x,y,10,0,T);g.stroke()
 for(let i=0;i<12;i++){let u=i*T/12+t*.17,r=15+(i%2?2:9);
  g.beginPath();g.moveTo(x+Math.sin(u)*13,y+Math.cos(u)*13);g.lineTo(x+Math.sin(u)*r,y+Math.cos(u)*r);g.stroke()}
 // A launch from the reflection to the moon. Each tap sends a new trail of light.
 const z=t-litAt;
 if(z>0&&z<7){
  for(let i=0;i<55;i++){
   const p=z/3.6-i*.01;
   if(p<=0||p>1)continue;
   const sx=(1-p)*x+p*592-58*Math.sin(p*Math.PI),sy=y-(y-135)*ease(p);
   const r=1-i/55;
   glow(honey,sx+Math.sin(i*8.1)*7,sy+Math.sin(i*9.1)*6,2+5*r,.87*r);
   if(i===0){glow(honey,sx,sy,33,.67);glint(sx,sy,12,'#fff1d4',1)}
  }
  const level=cap(1-Math.abs(z-3.9)*.67);
  if(level){glow(honey,592,125,195,level*.56);glint(546,144,32,'#fff9ce',level)}
 }
 if(ride!==null&&ride>11&&ride<15){
  const k=cap((ride-11)/2.45),tx=1108-666*k,ty=64+158*k;
  g.globalAlpha=Math.sin(k*Math.PI);g.lineWidth=2
  const grad=g.createLinearGradient(tx,ty,tx+200,ty-47);grad.addColorStop(0,'#e3eaff');grad.addColorStop(1,'#a2cfff00');g.strokeStyle=grad;
  g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+200,ty-47);g.stroke();glow(ivory,tx,ty,13,Math.sin(k*Math.PI))
 }
 g.globalCompositeOperation='source-over'
 if(twilight>0){
  const sweep=((t*.12+.43)%1)*2050-120;
  glow(honey,sweep,612,53,.095*twilight,440)
 }
}

const fireworks=[],palette=[[255,185,90],[255,108,148],[140,198,255],[255,217,145],[195,156,252]]
let burstIndex=0,next=0
// The silhouette of the station overlooks a clear patch of sky and its reflection.
const skyline=new Path2D('M0 0H652L749 72 847 179 887 242 921 260 914 302 821 316 761 260 722 261 684 282 681 323 713 360 767 373 790 438 670 467 509 461 445 430 364 455 266 473 236 470 221 369 200 461 145 467 0 477Z')
function fire(x,y,t,manual=false){
 if(fireworks.length>6||!isFinite(t))return
 const seq=burstIndex++, hue=palette[seq%palette.length]
 const N=seq%3===0?94:65,stars=[],radius=manual?117+rand()*79:135+rand()*60
 for(let i=0;i<N;i++){
  const a=i*T/N+(rand()-.5)*.116,zh=rand()*2-1,k=Math.sqrt(1-zh*zh)
  const v=(.7+.36*rand())*radius*k
  stars.push([Math.cos(a)*v,Math.sin(a)*v,zh*v,.67+.63*rand(),rand()*6])
 }
 fireworks.push({x:cap(x,55,696),y:cap(y,50,371),born:t-(manual?.55:0),stars,hue,fall:seq%3===0?44:33,dur:seq%3===0?3.85:2.9,fired:false})
}
function pier(t,boom){
 if(t>=next){
  const [x,y,delay]=[[285,165,.6],[588,197,.79],[155,210,1.74],[473,130,2.5],[640,272,1.45],[392,191,2.4]][burstIndex%6];
  fire(x,y,t);next=t+delay
 }
 g.globalCompositeOperation='lighter'
 glow(honey,1257,98,188,.29+Math.sin(t)*.065)
 glow(peach,219,489,78,.14+.07*Math.cos(t*2))
 for(let i=fireworks.length-1;i>=0;i--){
  const b=fireworks[i],a=t-b.born-.65;
  if(a>b.dur){fireworks.splice(i,1);continue}
  const [r,h,k]=b.hue;
  g.save();g.clip(skyline);
  if(a<0){
    const p=cap(1+a/.65)
    for(let j=0;j<12;j++){
      const f=p-j*.014;
      glow(honey,b.x-14+14*f,450-(450-b.y)*(1-(1-f)**1.55),8-j*.54,(12-j)/14)
    }
    g.restore();continue
  }
  if(!b.fired){boom();b.fired=true}
  const f=cap(a/b.dur),alpha=cap((1-f)*1.5),flash=Math.exp(-a*3)
  glow(ivory,b.x,b.y,112,flash*.8)
  const hue='rgb('+r+','+h+','+k+')';
  glow(b.hue===palette[1]?peach:honey,b.x,b.y,128+a*39,alpha*.18)
  g.lineCap='round'
  for(const [vx,vy,vz,death,tw] of b.stars){
   const life=cap(1-f/death),lum=life*(.83+.23*Math.cos(a*16+tw))
   if(life<.01)continue;
   let lastX,lastY;
   for(let j=0;j<6;j++){
    const s=Math.max(0,a-j*(.033+a*.036)),drag=1.2*(1-Math.exp(-1.82*s)),distance=760/(760-vz*drag);
    const x=b.x+(vx*drag+6*s*s)*distance, y=b.y+(vy*drag+.5*b.fall*s*s)*distance;
    g.globalAlpha=cap(lum*(1-j/6)*1.45)
    if(j){
     g.lineWidth=(1.2+life*.98)*distance;g.strokeStyle=hue;g.beginPath();g.moveTo(lastX,lastY);g.lineTo(x,y);g.stroke()
    }else{
     if(life>.32)glow(b.hue===palette[1]?peach:honey,x,y,9*distance,.34*lum);
     glow(ivory,x,y,4.25*distance,lum);
     g.globalAlpha=cap(lum);g.fillStyle='#fff5d5';g.fillRect(x-1,y-1,2,2)
    }
    lastX=x;lastY=y
   }
  }
  g.restore()
  // Coloured light scattered in a narrow column on Tokyo Bay.
  g.fillStyle=hue;
  for(let j=0;j<54;j++){
   const [az,offset,len,rate]=beams[j],cy=550+offset*78
   const fx=b.x+Math.cos(az+t*rate)*67*len,dx=7+25*rate
   if(fx+dx>734||fx<0)continue
   g.globalAlpha=alpha*.48*cap(.57+.43*Math.sin(az+3*t));
   g.fillRect(fx,cy,dx,1.5)
  }
  glow(b.hue===palette[1]?peach:honey,b.x,585,144,.24*alpha,49)
  glow(b.hue===palette[1]?peach:honey,b.x,829,198,.14*alpha,54)
 }
 g.globalCompositeOperation='source-over';flurries(t,58)
}
function clear(){
 g.clearRect(0,0,1672,941);fireworks.length=0;burstIndex=0;next=0;clicked=false;litAt=-100;center=[710,389]
}
function render(id,t,value,opts){
 g.clearRect(0,0,1672,941);g.save()
 if(id==='platform')platform(t,opts.badge)
 else if(id==='cabin')coast(t,value)
 else if(id==='pier')pier(t,opts.boom)
 g.restore()
}
return {render,clear,fire,send(t){litAt=t;clicked=true},spot(){return center}}
})()
