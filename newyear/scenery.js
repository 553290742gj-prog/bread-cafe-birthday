'use strict';
// All layers use the same rail distance.  Moving an object past the side window
// at depth z displaces it by focalLength * distance / z. No frame-count timers.
window.RailScenery=(()=>{
 const clamp=v=>Math.max(0,Math.min(1,v));
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
 const range=(s,a,b,d=1)=>smooth((s-a)/d)*smooth((b-s)/d);
 const metres=s=>20*(s<6?s*s/12:s>52?49+(s-52)*(1-(s-52)/16):s-3);
 const speed=s=>clamp(Math.min(s/6,(60-s)/8));
 const pos=(dist,depth)=>{const u=dist*825/depth;return 725+u/(1+.000041*u)};
 // The two carriage paintings have different window trims. Share each
 // outline between the live seascape, foreground traffic and hit testing.
 const openings=[
  'M236 0H900L1371 106Q1413 117 1413 183L1412 316C1371 358 1348 432 1345 501Q1336 527 1311 530Q793 610 233 682'+
  'L232 645Q244 637 234 630L233 611Q240 604 240 596L241 586Q278 605 296 580Q320 595 335 575Q355 585 356 564Q355 555 344 540'+
  'C321 508 314 473 298 439Q284 411 269 403Q275 383 236 381Q241 371 224 366Q238 335 216 333Q197 335 207 366Q192 370 193 382'+
  'Q158 382 162 402C127 429 122 477 96 523L94 360Q188 213 236 0Z'+
  'M100 593Q118 594 129 586Q147 605 176 591Q184 594 191 594Q190 604 198 614L198 629Q184 637 198 646L197 683Q114 667 100 593Z',
  'M250 0H879L1342 100Q1399 112 1399 178L1399 315C1357 358 1339 426 1335 490Q1321 515 1298 519Q779 600 247 672'+
  'L247 632Q258 623 248 615L248 600Q254 595 254 585L255 576Q290 592 310 568Q334 582 347 562Q365 570 367 554Q367 544 354 531'+
  'C328 493 321 433 281 395Q286 374 247 374Q251 364 236 360Q250 328 230 326Q210 327 220 360Q206 364 208 374'+
  'Q174 374 178 395C145 421 135 471 111 512L109 351Q182 214 250 0Z'+
  'M116 579Q133 579 145 573Q166 594 194 578Q201 581 207 581Q206 594 212 599L212 614Q197 623 213 634L213 671Q135 661 116 580Z'
 ];
 const glass=openings.map(path=>new Path2D(path));
 const pane=document.getElementById('glassView'),ridge=document.getElementById('farCoast');
 const promontory=document.getElementById('headland'),sea=document.getElementById('swell');
 pane.style.setProperty('--aperture','path("'+openings[0]+'")');
 pane.style.setProperty('--wide-aperture','path("'+openings[1]+'")');
 const plates={};
 let preparing=false,ready=false,lastDistance=-1;
 // Only unveil the new plates together. Until then the cabin still has
 // its original view, including its lighthouse, even on a slow connection.
 function prepareCoast(){
  if(ready||preparing||!CSS.supports('clip-path','path("M0 0H1V1Z")'))return;
  preparing=true;
  const load=(img,name)=>{
   img.decoding='async';img.src='art/line/'+name+'-1.webp';
   return img.decode()
  };
  Promise.all([load(ridge,'range'),load(promontory,'headland'),load(sea,'tide')]).then(()=>{
   ready=true;pane.classList.add('ready')
  }).catch(()=>{preparing=false})
 }
 function coast(s,wide){
  const y=wide?-9:0;
  if(!ready)return [1251,264+y];
  const distance=metres(s??0)/metres(60);
  if(lastDistance!==distance){
   lastDistance=distance;
   ridge.style.transform='translate3d('+(distance*276).toFixed(2)+'px,0,0)';
   promontory.style.transform='translate3d('+(distance*398).toFixed(2)+'px,0,0)'
  }
  return [897+398*distance,259+y]
 }
 let amber,streak,blue;
 function halo(rgb,hard=0){
  const cn=document.createElement('canvas');cn.width=cn.height=144;
  const p=cn.getContext('2d'),wash=p.createRadialGradient(72,72,0,72,72,72);
  for(const [k,a] of [[0,1],[.04,hard?.98:.8],[.18,.4],[.41,.16],[1,0]])wash.addColorStop(k,'rgba('+rgb+','+a+')');
  p.fillStyle=wash;p.fillRect(0,0,144,144);return cn
 }
 function prepare(){
  if(!amber){amber=halo('255,158,54',1);streak=halo('255,226,156',1);blue=halo('129,196,245')}
  prepareCoast();
  for(const name of ['shores','overnight','pines']){
   if(plates[name])continue;
   const img=new Image();img.decoding='async';img.fetchPriority='low';plates[name]=img;
   img.onerror=()=>{delete plates[name]};img.src='art/line/'+name+'-1.webp'
  }
 }
 function shining(g,s,x,y,w,h,k){
  if(k<=0||w<=0)return;
  g.globalAlpha=clamp(k);g.drawImage(s,x-w,y-h,w*2,h*2)
 }
 function stroke(g,col,w,x,y,px,py){
  g.beginPath();g.moveTo(x,y);g.lineTo(px,py);
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function lamp(g,x,y,k,size=1){
  g.globalCompositeOperation='lighter';
  shining(g,amber,x,y,116*size,143*size,k*.84);
  shining(g,streak,x,y,43*size,34*size,k);
  shining(g,amber,x,y,190*size,5*size,k*.55);
  g.fillStyle='#fff2ca';g.globalAlpha=k;g.fillRect(x-9*size,y-4*size,18*size,8*size);
  g.globalCompositeOperation='source-over'
 }
 // A passing lamp briefly illuminates the polished sill, table and velvet.
 function spill(g,x,k){
  if(!k||x<-350||x>1800)return;
  g.globalCompositeOperation='lighter';
  shining(g,amber,x,400,137,450,.24*k);
  shining(g,streak,x,648-(x-430)*.148,122,15,.46*k);
  shining(g,amber,x*.87+150,749-(x-500)*.047,212,99,.31*k);
  shining(g,streak,x*.87+150,785-(x-500)*.12,20,132,.24*k);
  shining(g,amber,1336,628,455,360,.085*k*clamp((x-920)/370));
  g.globalCompositeOperation='source-over'
 }
 // A narrow band of wet metal at the lower edge of the window. Perspective
 // compresses both the distance between supports and their height down the line.
 function fence(g,d,a,z,y){
  if(a<=.002)return;
  const level=x=>y-(x-680)*.057;
  g.globalAlpha=.79*a;const tone='#0d1827';
  for(const h of [0,48]){
   stroke(g,'#0a142b52',17,31,level(31)+h,1450,level(1450)+h);
   stroke(g,tone,8.5,31,level(31)+h,1450,level(1450)+h);
   stroke(g,'#547196',1.8,31,level(31)+h-4,1450,level(1450)+h-4)
  }
  for(let j=-3;j<=3;j++){
   const x=pos(d%7.4+j*7.4,z);
   if(x<90||x>1440)continue;
   const y0=level(x);
   stroke(g,'#0e1b3099',26,x-5,y0-8,x-5,720);
   stroke(g,'#102032',14,x,y0-8,x+1,720);
   stroke(g,'#4e6081',2.1,x+4,y0-8,x+5,720);
   stroke(g,'#8094b0',3,x-7,y0-8,x+7,y0-8);
   g.fillStyle='#c18a4c';g.fillRect(x-5,y0+14,10,6);
   shining(g,amber,x,y0+16,28,15,.52*a);g.globalAlpha=.79*a
  }
 }
 function platform(g,d,s,aa,passes){
  fence(g,d,aa,10,506+31*s);
  for(let j=0;j<5;j++){
   const x=pos(d+3-20*j,15.7);
   if(x<0||x>1550)continue;
   const y=201-(x-725)*.023,arm=73;
   g.globalAlpha=aa;
   stroke(g,'#090f19',19,x+arm,y+1,x+arm-1,765);
   stroke(g,'#50637e',2.7,x+arm-8,y,x+arm-9,765);
   stroke(g,'#152135',10,x-14,y,x+arm+7,y);
   stroke(g,'#192438',6,x+17,y,x+arm,y+72);
   for(let k=0;k<3;k++)stroke(g,'#445675',3,x+arm-12,y+25+11*k,x+arm+10,y+25+11*k);
   g.fillStyle='#211a15';g.fillRect(x-23,y+3,46,13);
   lamp(g,x,y+17,aa,1.16);
   passes.push(x,aa)
  }
 }
 // A station in the hills. Its lit buildings are behind the lower, faster rail.
 function town(g,d,s,far){
  const p=plates.shores,k=far?range(s,35,46,1.45):range(s,3.7,15.3,1.25);
  if(!k||!p?.naturalWidth)return;
  const t=far?40.2:9.3,z=far?66:54,w=far?1080:1600;
  const travel=d-metres(t),x=pos(travel,z),base=far?536:592;
  const h=w*.268;
  g.save();g.translate(x,base-(x-720)*.037);g.transform(far?-1:1,far?.037:-.037,0,1,0,0);
  g.globalAlpha=k*(far?.94:1);
  g.drawImage(p,0,33,2172,581,-w*.5,-h,w,h+10);
  g.globalCompositeOperation='lighter';
  for(const [px,py] of [[.078,.914],[.312,.836],[.463,.819],[.527,.904],[.641,.882],[.831,.891]]){
   const lampX=w*(px-.5),lampY=-h*(1-py)+4;
   shining(g,amber,lampX,lampY,.047*w,.13*h,k*.26)
  }
  g.restore();
  g.globalAlpha=k;
  const earth=g.createLinearGradient(0,base-42,0,base+56);earth.addColorStop(0,'#25374f00');earth.addColorStop(.49,'#0e1c30');earth.addColorStop(1,'#09111c');
  g.save();g.translate(720,base);g.transform(1,-.037,0,1,0,0);g.translate(-720,-base);
  g.fillStyle=earth;g.fillRect(0,base-42,1450,310);
  g.globalAlpha=k*.45;stroke(g,'#446589',3,0,base+8,1400,base+8);g.restore()
 }
 function span(g,d,k,passes){
  const z=16.5,step=14.8,mid=metres(21);
  // A framed span in two planes, slowly revealing the sea between its diagonals.
  for(let j=-3;j<=3;j++){
   const p=d-mid+j*step,x=pos(p,z),nx=pos(p+step,z);
   if(x>1460||nx<65)continue;
   const ledge=t=>525-t*.039;
   const base=ledge(x),top=80-(x-720)*.026;
   g.globalAlpha=k;
   stroke(g,'#0c183e59',46,x-7,base,nx-7,top-61);
   stroke(g,'#060f2560',48,x-7,top-140,x-7,base+180);
   stroke(g,'#182940',31,x,base,nx,ledge(nx));
   stroke(g,'#50688c',3,x,base-14,nx,ledge(nx)-14);
   stroke(g,'#0b1426',31,x,top-140,x,base+180);
   stroke(g,'#37526e',5,x-12,top-140,x-12,base+180);
   stroke(g,'#111c2c',24,x,base,nx,top-61);
   stroke(g,'#364d66',3,x+6,base+9,nx+6,top-52);
   stroke(g,'#030a1c',4,x,base-3,nx,top-64);
   stroke(g,'#617797',1.9,x,base-9,nx,top-70);
   g.fillStyle='#0d1928';g.fillRect(x-26,base-45,53,82);
   g.fillStyle='#4d627d';
   for(let m=0;m<4;m++)g.fillRect(x-19,base-39+19*m,4,4);
   lamp(g,x,base-23,k,.68);
   passes.push(x,.29*k)
  }
  fence(g,d,k,10.8,546)
 }
 function cross(g,s,passes){
  const p=plates.overnight,dt=s-27.6,k=range(s,25.1,30.4,.42);
  if(!k||!p?.naturalWidth)return;
  // Opposing motion at a relative 41 m/s. Two short exposure samples soften
  // rapid window edges without a CSS blur or per-frame texture allocation.
  const w=3230,h=w/3,x=712+1175*dt-w*.5;
  const head=x+w-28;
  g.save();g.translate(0,16);g.transform(1,-.023,0,1,0,0);
  g.globalAlpha=k;
  const y0=683;
  g.fillStyle='#0c1423';g.fillRect(40,y0-7,1410,72);
  stroke(g,'#69748a',4,40,y0-7,1450,y0-7);
  const y=y0-h*.702-1;
  g.drawImage(p,0,240,2172,289,x,y+240*h/724,w,289*h/724);
  g.globalAlpha=.32*k;
  g.drawImage(p,0,240,2172,289,x-6,y+240*h/724,w,289*h/724);
  const shimmer=clamp((head+58)/550)*clamp((1630-x)/570);
  g.globalCompositeOperation='lighter';
  for(let j=0;j<16;j++){
   const X=x+[178,274,372,474,555,647,736,825,911,1032,1126,1221,1320,1410,1518,1617][j]*w/2172;
   if(X<0||X>1490)continue;
   shining(g,amber,X,477,137,93,.2*shimmer)
  }
  if(head>0&&head<1650){
   shining(g,amber,head,485,271,224,k);
   shining(g,streak,head+58,485,321,18,k*.86);
   shining(g,streak,head,485,54,41,k);
   shining(g,amber,head,548,143,142,.64*k)
  }
  g.restore();
  if(shimmer>0){
   passes.push(head-30,k*1.3);
   passes.push(490+330*Math.sin(dt*3.4),shimmer*.39);
   passes.push(840+300*Math.cos(dt*3.7),shimmer*.48)
  }
 }
 // Each group of shore pines is rooted below the sill, nearer than the
 // village. Let the needles and gaps in the branches occlude light optically.
 const stands=[[4.9,19,1130,755,1],[13.55,24,1460,748,-1],[16.2,17,985,724,1],
  [31.9,22,1230,716,1],[36.3,16,1340,787,-1],[42.6,26,1080,733,1],[47.25,21,1380,740,-1]];
 function trees(g,d){
  const p=plates.pines;
  if(!p?.naturalWidth)return;
  for(const [at,z,w,floor,flip] of stands){
   const dz=d-metres(at);
   if(Math.abs(dz)>z*2.1)continue;
   const x=pos(dz,z),h=w*p.naturalHeight/p.naturalWidth;
   if(x-w*.5>1430||x+w*.5<83)continue;
   g.save();g.translate(x,floor-(x-725)*.052);g.scale(flip,1);
   g.globalAlpha=1;g.drawImage(p,-w/2,-h,w,h);
   g.globalAlpha=.25;g.drawImage(p,-w/2-flip*4,-h,w,h);g.restore()
  }
 }
 function draw(g,s,wide,picking=false){
  if(s==null||s<0||s>53)return;
  if(!amber)prepare();
  const d=metres(s),passes=[];
  g.save();g.globalCompositeOperation='source-over';g.clip(glass[+wide]);
  // Moonlit shore, village and bridges are separate depth planes.
  town(g,d,s,false);town(g,d,s,true);trees(g,d);
  const bridge=range(s,17.65,24.5,.68);
  const local=range(s,0,7.9,1.1);
  const crossing=range(s,24.8,31,.58);
  const country=range(s,6.5,15.3,1.24)+range(s,34.8,46,1.3);
  if(country)fence(g,d,country,13,564);
  if(bridge)span(g,d,bridge,passes);
  if(local)platform(g,d,s,local,passes);
  if(crossing){cross(g,s,passes);fence(g,d,crossing,11,587)}
  // The last signals run out before the final ten seconds.
  for(const [at,depth,y] of [[15.4,20,276],[32.76,14,348],[36.4,18,227],[43.9,11,278],[47.9,16,268]]){
   const diff=d-metres(at);
   if(Math.abs(diff)>depth)continue;
   const x=pos(diff,depth),ty=y-(x-720)*.031;
   g.globalAlpha=1;
   stroke(g,'#101722',14,x,ty+14,x+2,708);
   stroke(g,'#475b6e',2,x+6,ty+36,x+7,676);
   g.fillStyle='#101723';g.fillRect(x-17,ty-15,34,54);
   stroke(g,'#688296',2,x-17,ty-15,x+18,ty-15);
   lamp(g,x,ty,.86,.83);
   passes.push(x,.86)
  }
  if(picking){g.restore();return}
  // Travelling highlights on the near glass continue if inline video is blocked.
  const f=speed(s)*range(s,0,52,2.2);g.globalCompositeOperation='lighter';
  for(let i=0;i<7;i++){
   const u=(d*57.3+i*311)%2019-192;
   shining(g,i%3?blue:amber,u,548-u*.08+29*Math.cos(23*i),34+(i%4)*11,2.2,.41*f)
  }
  g.restore();g.save();
  for(let i=0;i<passes.length;i+=2)spill(g,passes[i],passes[i+1]);
  g.restore()
 }
 // No framebuffer readback in the animation loop. For a direct tap only,
 // re-evaluate the same foreground at one point, including transparent gaps.
 let probe;
 function covered(x,y,s,wide){
  if(s==null||s>53)return false;
  if(!probe){
   const c=document.createElement('canvas');c.width=c.height=1;
   probe=c.getContext('2d',{willReadFrequently:true})
  }
  probe.resetTransform();probe.clearRect(0,0,1,1);probe.translate(.5-x,.5-y);
  draw(probe,s,wide,true);
  return probe.getImageData(0,0,1,1).data[3]>175
 }
 return{prepare,draw,coast,covered,clip(g,wide){g.clip(glass[+wide])}}
})()
