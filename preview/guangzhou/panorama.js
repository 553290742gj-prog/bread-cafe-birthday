'use strict';
// One lens for both rooms. Save the intended view in image coordinates, not
// screen pixels. A temporary clamp on rotation must not erase the previous view.
window.Panorama=class Panorama{
 constructor(stage,art,nav,options){
  this.stage=stage;this.art=art;this.nav=nav;this.opt=options;
  this.fingers=new Map();this.zoom=1;this.x=0;this.y=470.5;
  this.lock=-1;this.seq=0;this.scale=1;this.width=0;this.height=0;
  this.moving=false;this.slid=false;this.suppress=0;
  this.gestures()
 }
 get held(){return this.fingers.size>0}
 get half(){return this.width*.5/this.scale}
 get free(){return this.lock<0}
 get nearest(){
  let i=0,dist=Infinity;
  for(let j=0;j<this.buttons.length;j++){
   const dx=Math.abs(this.opt.point(j)-this.x);
   if(dx<dist){dist=dx;i=j}
  }
  return i
 }
 mark(index){
  if(this.lock===index&&this.nav.hasAttribute('data-mode'))return;
  this.lock=index;
  this.nav.dataset.mode=index<0?'free':'fixed';
  this.buttons.forEach((e,i)=>e.setAttribute('aria-current',String(i===index)))
 }
 track(){
  if(!this.free)return;
  const count=this.buttons.length,x=this.x;
  let u=0;
  for(let j=1;j<count;j++){
   const start=this.opt.point(j-1),end=this.opt.point(j);
   if(x<=end){u=j-1+Math.max(0,(x-start)/Math.max(1,end-start));break}
   u=j
  }
  const val=((u+.5)*100/count-50).toFixed(2)+'%';
  if(this.dot!==val){this.dot=val;this.nav.style.setProperty('--cursor',val)}
 }
 layout(width,height,fit,min,max,initial){
  if(!width||!height)return;
  if(initial==null&&this.width===width&&this.height===height&&this.fit===fit&&this.min===min&&this.max===max)return;
  this.width=width;this.height=height;this.fit=fit;this.min=min;this.max=max;
  if(initial!=null){
   this.reset();this.buttons=[...this.nav.querySelectorAll('button')];
   this.lock=-2;this.mark(-1);this.aim={x:initial,y:470.5,z:1}
  }
  if(!this.aim)return;
  const b=this.buttons[0]?.querySelector('i')?.getBoundingClientRect();
  if(b?.height)this.nav.style.setProperty('--row',(b.top+b.height/2-this.nav.getBoundingClientRect().top).toFixed(2)+'px')
  if(!this.free)this.aim.x=this.opt.point(this.lock);
  if(!this.moving)this.paint(this.aim);
  if(this.held)this.rebase()
 }
 limit(value,span,lo,hi){
  return hi-lo<=span*2?(lo+hi)*.5:Math.min(hi-span,Math.max(lo+span,value))
 }
 paint({x,y,z}){
  const s=this.fit*z,half=this.width*.5/s,h=this.height*.5/s;
  this.x=this.limit(x,half,this.min,this.max);this.y=this.limit(y,h,0,941);
  this.zoom=z;
  if(this.scale!==s||!this.art.style.getPropertyValue('--inv'))this.art.style.setProperty('--inv',String(1/s));
  this.scale=s;
  const tx=(this.width*.5-this.x*s).toFixed(2),ty=(this.height*.5-this.y*s).toFixed(2);
  this.art.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+s+')';
  this.track();this.opt.paint?.(this)
 }
 pose(){return {x:this.x,y:this.y,z:this.zoom}}
 remember(){return {...this.aim,lock:this.lock}}
 stop(){
  if(!this.moving)return;
  this.seq++;this.moving=false;this.aim=this.pose();this.mark(-1)
 }
 reset(){
  this.stop();this.fingers.clear();this.slid=false;this.suppress=0
 }
 follow(){
  if(this.free||this.moving||this.held)return;
  const x=this.opt.point(this.lock);
  if(Math.abs(x-this.aim.x)<.01)return;
  this.aim.x=x;this.paint(this.aim)
 }
 focus(index,duration){return this.fly(this.opt.point(index),duration,1,470.5,index)}
 restore(saved,ms){
  if(saved.lock>=0)return this.focus(saved.lock,ms);
  return this.fly(saved.x,ms,saved.z,saved.y)
 }
 fly(x,ms=750,z=1,y=470.5,lock=-1){
  const n=++this.seq,start=performance.now(),a=this.pose();
  this.aim={x,y,z};this.mark(lock);
  if(this.opt.reduced()||(Math.abs(a.x-x)<.15&&Math.abs(a.y-y)<.15&&Math.abs(z-a.z)<.001))ms=0;
  this.moving=true;
  return new Promise(done=>{
   const tick=t=>{
    if(n!==this.seq)return done(false);
    const p=ms>0?Math.max(0,Math.min((t-start)/ms,1)):1,k=p*p*(3-2*p);
    const end=this.aim;
    if(lock>=0)end.x=this.opt.point(lock);
    const s=this.fit*z;
    const tx=this.limit(end.x,this.width*.5/s,this.min,this.max);
    const ty=this.limit(end.y,this.height*.5/s,0,941);
    this.paint({x:a.x+(tx-a.x)*k,y:a.y+(ty-a.y)*k,z:a.z+(z-a.z)*k});
    if(p<1)requestAnimationFrame(tick);
    else{this.moving=false;this.opt.end?.();done(true)}
   };
   if(ms)requestAnimationFrame(tick);else tick(start)
  })
 }
 // The world coordinate below the midpoint stays under the fingers even
 // when one finger is lifted, or when Safari changes the viewport height.
 midpoint(){
  const [a,b=a]=this.fingers.values();
  return {x:(a.x+b.x)/2-this.rect.left-this.width/2,y:(a.y+b.y)/2-this.rect.top-this.height/2,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 rebase(){
  this.rect=this.stage.getBoundingClientRect();
  const {x,y,d}=this.midpoint();
  this.anchor={x,y,d,wx:this.x+x/this.scale,wy:this.y+y/this.scale,z:this.zoom}
 }
 manual(x,y,z){
  this.mark(-1);this.paint({x,y,z});
  this.aim=this.pose()
 }
 gestures(){
  const el=this.stage,ok=e=>this.opt.enabled()&&!e.target.closest(this.opt.exclude);
  const hold=()=>{
   if(this.slid)return;
   this.slid=true;this.opt.move?.();
   for(const id of this.fingers.keys()){
    try{el.setPointerCapture?.(id)}catch{}
   }
  };
  el.addEventListener('pointerdown',e=>{
   if(!ok(e)||e.button!==0||this.fingers.size>=2)return;
   if(!this.held){this.stop();this.opt.start?.();this.slid=false;this.suppress=0}
   this.fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});this.rebase();
   if(this.fingers.size===2)hold()
  });
  el.addEventListener('pointermove',e=>{
   if(!this.fingers.has(e.pointerId))return;
   this.fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const {x,y,d}=this.midpoint(),a=this.anchor;
   if(!this.slid&&Math.hypot(x-a.x,y-a.y)<5)return;
   hold();
   const z=Math.max(1,Math.min(2.3,a.z*d/a.d)),s=this.fit*z;
   this.manual(a.wx-x/s,a.wy-y/s,z)
  });
  const lift=e=>{
   // WebKit fires lostpointercapture on the original hotspot when capture
   // transfers to the stage. Only a loss on the stage ends a drag.
   if(e.type==='lostpointercapture'&&e.target!==el)return;
   if(!this.fingers.delete(e.pointerId))return;
   if(this.held){this.rebase();return}
   if(this.slid){this.suppress=performance.now()+260;this.opt.end?.()}
   this.slid=false
  };
  for(const k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,lift);
  el.addEventListener('click',e=>{
   if(e.detail&&performance.now()<this.suppress&&!e.target.closest(this.opt.exclude)){
    e.preventDefault();e.stopImmediatePropagation()
   }
  },true);
  el.addEventListener('wheel',e=>{
   if(!ok(e)||this.held||e.ctrlKey||e.metaKey)return;
   e.preventDefault();this.stop();this.opt.start?.();this.opt.move?.();
   const unit=e.deltaMode===1?15:e.deltaMode===2?this.width*.85:1;
   const panY=this.zoom>1.001&&!e.shiftKey;
   const dx=panY?e.deltaX:Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
   this.manual(this.x+dx*unit/this.scale,this.y+(panY?e.deltaY*unit/this.scale:0),this.zoom);
   this.opt.end?.()
  },{passive:false});
  window.addEventListener('blur',()=>{if(this.held)this.reset()})
 }
};
