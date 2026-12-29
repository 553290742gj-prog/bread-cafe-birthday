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
let center=[707,393],beacon=[1251,264],litAt=-100,clicked=false
function glow(s,x,y,r,a=1,h=r){
 if(a<=0||r<=0||h<=0||x+r<from||x-r>to)return;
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
// Under low-power playback restrictions the picture still has a moving
// specular path. Crests disperse with distance, then fade into the troughs.
function surface(t,wide){
 for(let i=0;i<120;i++){
  const u=(i*.61803399+t*.063)%1,phase=2.42*i+.83*t;
  const y=329+263*u*u-(wide?9:0),x=588+Math.sin(phase*.45)*(36+u*68);
  const a=.4*Math.sin(u*Math.PI)**2*(.5+.5*Math.sin(phase*5));
  glow(ivory,x,y,7+18*u,a,.68+1.6*u)
 }
}
// Special effects in this room use the same image coordinates and clipping as
// the passing trains. The firework is prepared while the fuse rises, not on zero.
let first=null,homeAt=-100,flowerAt=-100,jarAt=-100,tuckAt=-100,luckAt=-100,firstLuck=false;
function midnightGlass(s,opts){
 if(s==null||s<-.83||s>2)return;
 if(!first){
  const x=cap(opts.x+Math.min(112,opts.view*.14),246,1180);
  const y=cap((opts.y||470)-290,152,268);
  first={x,y,lead:.81,r:168,drift:8,dur:0,groups:[]};
  shell(first,'gold',91,169,'willow',3.6,24);
  shell(first,'lemon',62,138,'peony',2.4,16);
  shell(first,'white',36,65,'peony',1.8,25)
 }
 const {x,y}=first;
 if(s<0){
  const p=cap((s+.81)/.81);
  for(let i=0;i<26;i++){
   const f=p-i*.012;if(f<0)break;
   const u=1-f,r=1-i/26;
   const px=x-37*u+8*Math.sin(f*Math.PI),py=y+(315-y)*u**1.6;
   glow(honey,px,py,5*r,Math.min(1,r*1.2),10*r);
   if(!i){glow(ivory,px,py,6,1);glow(honey,px,py,29,.67)}
  }
  return
 }
 const heat=Math.exp(-s*4.1);
 g.save();
 g.beginPath();g.rect(0,0,1440,314);g.clip();
 glow(honey,x,y,264,.25+.46*heat);
 glow(ivory,x,y,100,heat);glow(ivory,x,y,200,heat,5);
 glow(honey,x,y,19,heat,106);
 for(const group of first.groups)scatter(first,group,s);
 g.restore();
 // Broken amber on the water, below the exploding shell.
 for(let j=0;j<74;j++){
  const [a,b,z,d]=beams[j];
  glow(honey,x+Math.sin(a+s*1.3)*(12+87*b),330+201*b,5+24*z,(1-b)*(.44+.24*Math.sin(a*6+s*7.5))*(.7+heat),1.3+2*d)
 }
}
function starFlight(progress,which){
 if(progress<=0||progress>=2.45)return;
 const x0=[748,575,792][which],y0=[114,152,103][which];
 const toY=637;
 for(let j=0;j<26;j++){
  const f=(progress-j*.018)/1.64;
  if(f<0||f>1)continue;
  const p=ease(f),a=1-j/26;
  const x=x0+(886-x0)*p+Math.sin(f*Math.PI)*([106,29,92][which]),y=y0+(toY-y0)*p*p;
  glow(j%3?honey:ivory,x+Math.sin(j*2.3)*j*.28,y,2+4*a,.9*a);
  if(!j){glow(honey,x,y,39,.77);glint(x,y,12,'#fff4cd',.98)}
 }
 const k=cap(1-Math.abs(progress-1.68)*1.65);
 glow(honey,886,675,89,k);glow(honey,886,731,74,.6*k,14)
}
function cabinMemories(t,ride,wide){
 const N=window.NightTrain;
 g.save();g.globalCompositeOperation='lighter';
 if(N.has(7)){
  for(let i=0;i<3;i++)if(ride!=null)starFlight(ride-N.timings[i],i)
  const sparkle=cap(1-(t-jarAt)/1.36);
  glow(honey,886,687,60,.045*N.count()+.5*sparkle);
  if(sparkle)for(let j=0;j<9;j++){
   const p=(t-jarAt)*(1+j*.035),x=886+Math.sin(j*7.32)*34*p;
   glint(x,671-56*p-15*Math.cos(j),4+3*Math.cos(j*4),'#fff1ad',sparkle)
  }
 }
 const tuck=cap(1-(t-tuckAt)/2.1);
 if(N.has(4)&&tuck>0){
  const x=1338+(wide?78:0),y=503-(wide?37:0);
  glow(honey,x,y,53,.74*tuck);glint(x,y,20*tuck,'#ffefc0',tuck)
 }
 if(N.has(5)){
  const p=cap(1-(t-luckAt)/2);
  glow(paint.ice.hot,566,820,56,.47*p);
  if(p>0)for(let k=0;k<4;k++){
   const v=1-p,a=k*T/4+v*1.7;
   glint(566+Math.cos(a)*(14+v*61),820+Math.sin(a)*(14+v*61)-v*82,5+p*6,'#baffdc',p)
  }
 }
 g.restore()
}
function moonRibbon(t,ride){
 const amount=.3+Math.sin(t*1.51)*.14+.55*cap(1-Math.abs(t-litAt-3.72)*.68);
 g.save();g.strokeStyle='#fff2b9';g.lineWidth=1.25;
 for(let j=0;j<2;j++){
  const a=t*.25+j*Math.PI,r=69+5*j+Math.cos(t*.91)*3;
  g.globalAlpha=amount*.88;g.beginPath();g.arc(592,122,r,a,a+2.02);g.stroke();
  const x=592+Math.cos(a)*r,y=122+Math.sin(a)*r;
  glow(ivory,x,y,18,amount);glint(x,y,9,'#fff3c7',.53+amount*.42)
 }
 g.restore()
}
function receiveLight(t){
 const s=t-homeAt;
 if(s<0||s>6)return;
 g.save();g.globalCompositeOperation='lighter';
 const a=cap(1-s/1.23);
 glow(honey,1134,654,76,a);glow(ivory,1134,654,14,a);
 for(let j=0;j<46;j++){
   const f=(s-.16-j*.012)/1.57;if(f<0||f>1)continue;
   const u=ease(f),v=1-u,r=1-j/46;
   // The glimmer sweeps around the outside of the satchel, clear of the face.
   const x=1134*v*v*v+3*1362*v*v*u+3*1375*v*u*u+1258*u*u*u;
   const y=654*v*v*v+3*602*v*v*u+3*260*v*u*u+102*u*u*u;
   glow(honey,x+Math.sin(j*7.45)*j*.33,y+Math.cos(j*1.26)*j*.19,3+r*4,r);
   if(!j){glow(honey,x,y,50,.98);glow(ivory,x,y,13,1);glint(x,y,19,'#fff1c8',1)}
 }
 const pulse=cap((s-1.41)/.37)*cap((5.8-s)/3.84);
 glow(honey,1258,101,312,.79*pulse);glow(ivory,1258,104,109,.65*pulse);
 glow(honey,1334,427,103,.23*pulse,330);glow(honey,1144,648,127,.42*pulse,73);
 glow(honey,1365,810,243,.3*pulse,60);
 if(pulse>0)for(let i=0;i<13;i++){
  const angle=i*2.41+s*.18,dist=31+(s-1.4)*(15+i*1.39);
  glow(honey,1258+dist*Math.cos(angle),102+dist*Math.sin(angle),3+i*.35,pulse*.78)
 }
 g.restore()
}
function pierMemories(t){
 const N=window.NightTrain;
 if(N.has(5)&&!firstLuck&&t>3.55){lucky(t);firstLuck=true}
 if(Cafe.data.line.sun)receiveLight(t);
 if(!N.has(0)||t<flowerAt||t>flowerAt+4)return;
 g.save();g.globalCompositeOperation='lighter';
 const p=t-flowerAt,k=Math.sin(cap(p/3.65)*Math.PI);
 glow(honey,853,755,91,.55*k);
 for(let i=0;i<12;i++){
  const a=i*3.831+p*.34,d=p*(9+i*.67);
  glint(849+Math.sin(a)*(24+d),755+Math.cos(a)*(22+d)-p*13,2+i*.34,'#ffdb85',k)
 }
 g.restore()
}
function lucky(t){
 if(!Number.isFinite(t)||t-luckAt<1.6)return;
 luckAt=t;
 for(let j=0;j<4;j++){
   const a=j*Math.PI/2+Math.PI/4;
   const b={x:344+Math.sin(a)*48,y:186+Math.cos(a)*48,start:t+.4+j*.055,dur:0,groups:[],lead:.37,drift:3};
   shell(b,'jade',42,53,'peony',1.92,14);shell(b,'lemon',17,27,'peony',1.55,12);
   if(fireworks.length<14)fireworks.push(b)
 }
}

function coast(t,ride,wide,fallback,opts){
 const twilight=ride===null?0:cap(ride/4)
 const progress=clicked?ease((t-litAt)/4):0;
 const arc=ride===null?0:cap((ride-10)/39);
 const approach=ease(arc),hover=2.9*Math.sin(t*1.7);
 const x=783-158*approach-31*progress+Math.sin(t*.31)*10, y=413-27*approach+hover-progress*18-(wide?9:0);
 center=[x,y]
 g.globalCompositeOperation='lighter'
 glow(honey,211,497,210,.21+.038*Math.sin(t*.74));
 glow(honey,1620,97,80,.2);glow(honey,742,770,106,.1,69);
 g.save();window.RailScenery?.clip(g,wide);
 glow(ivory,592,122,234,.12+Math.sin(t*.96)*.025+progress*.09);
 for(const [a,b,d,s] of lights){
   const sx=282+a*948,sy=b*218;
   if(sy<27&&sx>845||sy>183&&sx>1040)continue;
   const intensity=Math.cos(t*(d*1.3+.5)+a*60);
   if(intensity>.55)glow(ivory,sx,sy,3+4*s,intensity-.49)
 }
 for(const [a,b,d,s] of lights){
   const blip=Math.max(0,Math.sin((d*t+s)*5.5));
   glow(ivory,588+(a-.48)*(84+b*160),330+272*b-(wide?9:0),4+s*16,blip*.36,1.15+b*1.4);
 }
 if(window.NightTrain.has(1))moonRibbon(t,ride);
 // Sweeping beacon on the far headland.
 if(fallback)surface(t,wide);
 beacon=window.RailScenery?.coast(ride,wide)||[1251,264];
 const beam=Math.sin(.72*t+.14),[fx,fy]=beacon;
 glint(fx,fy,6.5+3*(1-Math.abs(beam)),'#fff3d1',.78);
 const sweepStrength=.22+.66*Math.pow(Math.max(0,1-Math.abs(beam)),5);
 glow(honey,fx,fy,45,sweepStrength);
 for(let i=0;i<16;i++){
  const p=i/16,wx=fx+Math.sin(t*1.7+i*7.4)*(2+p*11);
  const wy=fy+115+47*p*p+1.6*Math.sin(i*16-t*2.2);
  glow(honey,wx,wy,6+p*6,(1-p)*(.16+sweepStrength*.63)*(.65+.35*Math.cos(t*4+i*i)),1.7)
 }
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
 midnightGlass(opts.burst,opts);
 g.restore();
 // The sun, glints, water reflection and launched light share one depth.
 // Draw all nearby objects last, letting their own silhouettes cut the light.
 if(ride!==null)window.RailScenery?.draw(g,ride,wide);
 g.globalCompositeOperation='source-over'
 if(twilight>0){
  const sweep=((t*.12+.43)%1)*2050-120;
  glow(honey,sweep,612,53,.095*twilight,440)
 }
 cabinMemories(t,ride,wide);
 if(opts.burst!=null&&opts.burst>=0){
   const a=Math.exp(-opts.burst*2.34);
   g.save();g.globalCompositeOperation='lighter';
   glow(honey,opts.x,460,1240,.49*a,810);
   glow(honey,859,765,583,.41*a,152);glow(honey,1358,515,339,.38*a,506);
   glow(ivory,465,81,634,.14*a,440);g.restore()
 }
}

// All dimensions below are in the painting's 1672 × 941 image space. The
// wider desktop plate continues another 530 px to the left of Tokyo Tower.
// Pre-composite the glow, white core and optional glint in a tiny atlas.
// A bloom needs one draw per bright tip even when thousands of sparks overlap.
function tip(rgb,size,glitter){
 const t=document.createElement('canvas');t.width=t.height=23;
 const ctx=t.getContext('2d'),grad=ctx.createRadialGradient(11.5,11.5,0,11.5,11.5,11.5);
 grad.addColorStop(0,'#ffffef');grad.addColorStop(.066*size,'#fff2d6');
 for(const [k,alpha] of [[.13,.91],[.22,.43],[.43,.18],[.69,.052],[1,0]]){
  grad.addColorStop(Math.min(1,k*size),'rgba('+rgb+','+alpha+')')
 }
 ctx.fillStyle=grad;ctx.fillRect(0,0,23,23);
 if(glitter){
   ctx.fillStyle='#ffeebe95';ctx.fillRect(11,4,1,15);ctx.fillRect(5,11,13,1)
 }
 return t
}
const fireworks=[],paint={};
for(const [name,rgb] of Object.entries({
 jade:'74,239,151',gold:'255,170,58',lemon:'255,220,125',white:'255,244,217',rose:'255,67,119',
 lilac:'196,118,255',blue:'76,159,255',ice:'93,244,234',apricot:'255,115,68'
}))paint[name]={color:'rgb('+rgb+')',hot:sprite(rgb),air:sprite(rgb,true),tips:[tip(rgb,.69),tip(rgb,1),tip(rgb,1,true)]};
const skyline=new Path2D('M-576 0H652L749 72 847 179 887 242 921 260 914 302 821 316 761 260 722 261 684 282 681 323 713 360 767 373 790 438 670 467 509 461 445 430 364 455 266 473 236 470 221 369 200 461 145 467 0 477 -576 452Z');
const water=new Path2D('M-576 548L598 545 769 540 740 599 233 628 -576 640Z');
const ground=new Path2D('M-576 779L680 722 752 913 -576 972Z');
// Event time is the moment of the bloom, not ignition. Overlapping shells
// leave a little dark sky in the score so the next bouquet reads clearly.
const score=[
 [.89,286,184,181,0],[1.42,538,178,149,1],[1.53,-151,175,175,4],[1.98,74,255,103,3],
 [2.88,410,289,91,2],[3.45,-8,120,110,1],[4.13,193,178,133,4],[4.37,569,227,159,0],
 [5.22,-228,196,154,1],[5.44,52,275,91,2],[5.84,322,141,140,3],[6.08,679,142,94,2],
 [6.67,208,235,202,0],[6.84,483,201,187,1],[6.96,-36,162,134,3],[7.29,-286,237,183,0],
 [7.5,371,316,71,2],[7.65,624,286,78,4],[10.6,505,164,141,2],[11.62,145,212,177,3],
 [12.18,-209,198,166,1],[13.53,357,183,144,1],[13.94,620,247,90,0],[15.62,70,248,97,1],
 [16.65,499,195,173,0],[17.14,-147,217,165,4],[17.52,231,201,154,2],[18.4,373,305,92,3]
];
let seq=0,phrase=0,cycle=0,wing=0,manualAt=-10;
const orbit = 2.399963229728653;
// A shell can contain several independent starshells or a tilted ring. The
// scatter and glints are sampled once at launch, never re-randomised in flight.
function shell(sh,colour,n,radius,kind,life,gravity){
 const points=new Float32Array(n*7),start=rand()*T;
 const tx=rand()*2-1,ty=rand()*.24+.55,willow=kind==='willow',ring=kind==='ring';
 for(let i=0;i<n;i++){
   const z=ring?0:1-2*(i+.5)/n;
   const a=start+(ring?i*T/n:i*orbit)+(rand()-.5)*(ring?.022:.096);
   let x=Math.cos(a),y=Math.sin(a),depth=z;
   if(ring){
    depth=y*Math.sqrt(1-ty*ty);
    y*=ty;const xp=x*Math.cos(tx)-y*Math.sin(tx);y=x*Math.sin(tx)+y*Math.cos(tx);x=xp
   }else{
    const plane=Math.sqrt(1-z*z);x*=plane;y*=plane
   }
   const s=radius*(ring?.99+rand()*.026:.87+rand()*.19);
   const p=i*7;
   points[p]=s*x;points[p+1]=s*(willow?y*.86-.18:y);
   points[p+2]=depth*radius;points[p+3]=rand()*T;
   points[p+4]=.71+rand()*.32;points[p+5]=.87+rand()*.23;points[p+6]=rand()
 }
 // Eight trail samples, batched by colour rather than one stroke per spark.
 const layer={...paint[colour],points,n,life,gravity,kind,tracks:new Float32Array(n*16),strength:new Float32Array(n)};
 sh.groups.push(layer);sh.dur=Math.max(sh.dur,life*1.06)
}
function launch(x,y,start,r,kind,manual=false){
 if(fireworks.length>=(manual?13:10))return;
 const b={x,y,start,dur:0,groups:[],r,kind,fired:false,drift:(rand()-.35)*24,lead:manual?.16:.81};
 if(kind===0){
  shell(b,'gold',112,r,'willow',3.83,24);
  shell(b,'lemon',64,r*.75,'willow',3.18,26);
  shell(b,'white',42,r*.34,'peony',1.37,33)
 }else if(kind===1){
  shell(b,'rose',128,r,'peony',2.75,16);
  shell(b,'lilac',57,r*.7,'peony',2.44,14);
  shell(b,'lemon',53,r*.39,'peony',1.93,25)
 }else if(kind===2){
  shell(b,'ice',72,r,'ring',2.19,14);
  shell(b,'blue',88,r*.79,'peony',2.37,16);
  shell(b,'white',41,r*.48,'peony',1.7,25)
 }else if(kind===3){
  shell(b,'lilac',97,r,'peony',2.62,14);
  shell(b,'blue',65,r*.74,'ring',2.36,18);
  shell(b,'lemon',46,r*.4,'peony',1.92,21)
 }else{
  shell(b,'apricot',66,r,'willow',2.84,32);
  shell(b,'white',66,r*.77,'peony',2.33,23);
  shell(b,'rose',28,r*.41,'peony',1.64,28)
 }
 fireworks.push(b)
}
function fire(x,y,t,manual=false){
 if(!Number.isFinite(t)||t-manualAt<.135)return;
 manualAt=t;
 launch(cap(x,wing?65-wing:42,677),cap(y,76,344),t+.16,134+rand()*57,[1,2,0,3,4][seq++%5],manual)
}
function ignite(b,a){
 const p=cap(1+a/b.lead),dx=b.drift+24;
 for(let j=0;j<22;j++){
  const k=p-j*.011;if(k<0)break;
  const x=b.x-dx*(1-k)+6*Math.sin(6*k),y=465-(465-b.y)*(1-(1-k)**1.54);
  const f=1-j/22;
  glow(honey,x,y,2.5+f*4.4,.97*f,3+9*f);
  if(!j){glow(ivory,x,y,3.8,1,8);glow(honey,x,y,26,.66)}
 }
}
function scatter(b,star,a){
 const {n,life,gravity,points,tracks,strength,kind,color,tips}=star;
 const f=a/life;if(f>1.02)return;
 const long=kind==='willow',ring=kind==='ring',fade=cap((1-f)*2.9);
 const horizon=Math.min(a,(long?.59:.28)+a*(long?.49:.129));
 const drag=long?1.24:2.18;
 // One integration per exposure sample, not per light streak. Drag slows
 // expanding embers while gravity curls the trailing tips towards the water.
 for(let k=0;k<8;k++){
  const t=a-horizon*(k/7)**1.22,reach=(long?.85:1.062)*(1-Math.exp(-t*drag))+(long?.089*t:0);
  const fall=t*t*gravity,wind=1.25*t*t;
  for(let i=0,p=0;i<n;i++,p+=7){
   const d=830/(830-points[p+2]*reach),idx=2*(i+k*n);
   tracks[idx]=b.x+(points[p]*reach+wind*(1+points[p+6]))*d;
   tracks[idx+1]=b.y+(points[p+1]*reach+fall*points[p+5])*d;
   if(!k)strength[i]=cap((points[p+4]-f)*3.93)*cap(a*6.4)
  }
 }
 const gain=cap(.24+a*1.55)*(long?1.17:.98)*fade;
 g.strokeStyle=color;
 g.lineCap='butt';
 for(let k=6;k>=0;k-=2){
  const q=1-(k+.33)/7;
  g.globalAlpha=cap(gain*q*q*(ring?.46:long?.79:.74));
  g.lineWidth=(long?2.13:1.96)*(.18+.82*q);
  if(!g.globalAlpha)continue;
  g.beginPath();
  for(let i=0,j=k*n*2;i<n;i++,j+=2){
   if(strength[i]<.1+.06*k||k>4&&points[i*7+6]<.13)continue;
   const j2=j+n*(k===6?2:4);
   if(tracks[j]<from-4&&tracks[j2]<from-4||tracks[j]>to+4&&tracks[j2]>to+4)continue;
   g.moveTo(tracks[j],tracks[j+1]);
   if(long&&k<6&&a>.56){
    const m=j+n*2;
    g.quadraticCurveTo(2*tracks[m]-.5*(tracks[j]+tracks[j2]),2*tracks[m+1]-.5*(tracks[j+1]+tracks[j2+1]),tracks[j2],tracks[j2+1])
   }else g.lineTo(tracks[j2],tracks[j2+1])
  }
  g.stroke()
 }
 // Sub-pixel coloured bloom and a few white-hot tips. Randomized lifetimes
 // disperse the constellation, rather than dimming one rigid circle.
 g.fillStyle='#fffbe8';
 for(let i=0,p=0;i<n;i++,p+=7){
  if(!strength[i])continue;
  const x=tracks[i*2],y=tracks[i*2+1];
  if(y<0||x<from-3||x>to+3||x>888||y>482)continue;
  const sparkle=Math.sin(a*15.4+points[p+3]+i*.95);
  const c=strength[i]*(.71+.29*sparkle);
  g.globalAlpha=c*cap(.26+a*3.1);
  g.drawImage(tips[sparkle>.91&&points[p+6]>.46?2:points[p+6]>.45||ring?1:0],x-11.5,y-11.5);
  if(long&&a>.25){
   for(let j=1;j<7;j++){
    const id=(n*j+i)*2,px=tracks[id],py=tracks[id+1];
    const lit=Math.sin(points[p+3]+j*25.9-a*18.4);
    if(lit<-.28)continue;
    const dot=1.75-.133*j;
    g.globalAlpha=c*(.54+.45*lit);g.fillRect(px+lit*3,py+2-lit*4,dot,dot)
   }
  }else if(points[p+6]>.53&&f>.45){
   const k=cap((f-.46)*2.5);
   g.globalAlpha=c*(1-k)*.96;
   for(let j=0;j<4;j++){
    const angle=points[p+3]+1.571*j,dist=16*k;
    g.fillRect(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist+12*k*k,1.8,1.8)
   }
  }
 }
}
function reflect(b,t,a,wash){
 const layer=b.groups[0],light=cap(wash);
 glow(layer.air,b.x,576,38+a*11,.32*light,76);
 g.fillStyle=layer.color;
 for(let j=0;j<78;j++){
  const [az,offset,len,rate]=beams[j],y=546+offset*81;
  const x=b.x+Math.cos(az+t*rate)*len*(37+offset*85);
  const amount=light*(.46+.43*Math.sin(az+3*t+offset))*cap(1.14-offset);
  g.globalAlpha=cap(amount);g.fillRect(x-5,y,3+21*rate,1+rate);
  if(j%5===0)glow(layer.hot,x,y,17+len*6,amount*.91,2.9)
 }
}
function pier(t,boom){
 if(t>=cycle+21){cycle=t;phrase=0}
 while(phrase<score.length&&t+.84>=cycle+score[phrase][0]){
  const [at,x,y,r,k]=score[phrase++];
  if(x+r> -wing&&cycle+at>=t-3.4)launch(x,y,cycle+at,r,k)
 }
 g.globalCompositeOperation='lighter'
 glow(honey,1257,98,188,.29+Math.sin(t)*.065);
 glow(peach,219,489,78,.14+.07*Math.cos(t*2));
 // Only clip once per depth plane, no matter how many shells overlap.
 g.save();g.clip(skyline);
 for(let i=fireworks.length-1;i>=0;i--){
  const b=fireworks[i],a=t-b.start;b.lit=0;
  if(a>b.dur){fireworks.splice(i,1);continue}
  if(a< -b.lead)continue;
  if(a>=0&&!b.fired){if(a<.46)boom();b.fired=true}
  if(b.x+b.r*1.44<from||b.x-b.r*1.34>to)continue;
  if(a<0){ignite(b,a);continue}
  const fade=cap(1-a/b.dur),flash=Math.exp(-a*5.6);
  const bloom=b.groups[0];
  b.lit=.62*fade+.71*flash;b.flash=flash;
  glow(bloom.air,b.x,b.y,b.r*(.94+.36*a),.26*fade+.22*flash);
  glow(bloom.hot,b.x,b.y,b.r,flash*.72);
  glow(ivory,b.x,b.y,90,flash*.86);
  if(a<.39){glow(ivory,b.x,b.y,156,flash,5);glow(honey,b.x,b.y,10,flash,64)}
  for(const layer of b.groups)scatter(b,layer,a);
 }
 g.restore();
 g.save();g.clip(water);
 for(const b of fireworks)if(b.lit)reflect(b,t,t-b.start,b.lit);
 g.restore();
 g.save();g.clip(ground);
 for(const b of fireworks)if(b.lit){
   glow(b.groups[0].air,b.x,819,128,.13*b.lit,89);
   glow(b.groups[0].hot,b.x,843,42,.36*b.lit,174)
 }
 g.restore();
 for(const b of fireworks)if(b.lit&&b.flash>.035)glow(b.groups[0].air,904,598,339,.106*b.flash)
 g.globalCompositeOperation='source-over';flurries(t,65)
}
// Only allocate the visible strip plus one gesture of overscan. The art stays
// at its native resolution. On high-density phones preserve every original
// canvas sample; on smaller displays skip pixels which cannot reach the panel.
let from=0,to=1672,resolution=1,spanWidth=1672;
function extent(id,opts){
 wing=id==='pier'&&opts.wide?576:0;
 const full=1672+wing;
 // Pinch changes the visible width every frame. Reserve an unzoomed
 // strip so zooming never has to reallocate a canvas for every finger move.
 const width=Math.min(full,Math.ceil(opts.budget??opts.view)+192);
 const left=cap(Math.round(opts.x-width*.5),-wing,1672-width);
 const ratio=cap(Math.ceil(opts.density*16)/16,.72,1);
 if(spanWidth!==width||resolution!==ratio){
  spanWidth=width;resolution=ratio;
  c.width=Math.ceil(width*ratio);c.height=Math.ceil(941*ratio);
  c.style.width=width+'px'
 }
 if(from!==left){from=left;c.style.transform='translate3d('+left+'px,0,0)'}
 to=from+width;const sx=c.width/width;
 g.setTransform(sx,0,0,c.height/941,-from*sx,0)
}
function clear(){
 g.resetTransform();g.clearRect(0,0,c.width,c.height);
 fireworks.length=0;seq=phrase=cycle=0;
 manualAt=-10;clicked=false;litAt=-100;center=[710,389];
 first=null;firstLuck=false;homeAt=flowerAt=jarAt=tuckAt=luckAt=-100
}
function render(id,t,value,opts){
 extent(id,opts);
 g.clearRect(from,0,spanWidth,941);g.save()
 if(id==='platform')platform(t,opts.badge)
 else if(id==='cabin')coast(t,value,!!opts.wide,opts.fallback,opts)
 else if(id==='pier'){pier(t,opts.boom);pierMemories(t)}
 g.restore()
}
return {render,clear,fire,lucky,
 receive(t){homeAt=t},bloom(t){flowerAt=t},jar(t){jarAt=t},tuck(t){tuckAt=t},luck(t){luckAt=t},
 encore(t){cycle=t-.34;phrase=0},send(t){litAt=t;clicked=true},spot(){return center},beacon(){return beacon}}
})()
