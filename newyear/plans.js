'use strict';
// Optional notes live outside the train progress (and outside the discarded paper).
window.TravelList=(()=>{
 const R=Cafe,J=Story,{$,sound}=R;
 const key='bc1231.guangzhou.plans.2027.v1';
 const titles=['今年想去的一个地方','今年想尝试的一件事','今年想吃的一样东西','今年想送给自己的一份礼物'];
 const samples=['想把哪一处风景拍进相册？','第一次也可以慢慢来','惦记了很久的那一口','给自己留一点惊喜'];
 let unsaved=null;
 function read(){
  const prior=unsaved||R.get(key);
  return titles.map((_,i)=>{
   const row=prior?.[i];
   const value=typeof row?.value==='string'?row.value.slice(0,40):'';
   return {value,done:!!value.trim()&&row?.done===true}
  })
 }
 // Keep a long entry readable after blurring, rotating or revisiting the page.
 function fit(field){
  field.style.height='auto';
  field.style.height=(field.scrollHeight+2)+'px'
 }
 function refit(){R.all('.plan-row textarea').forEach(fit)}
 window.addEventListener('resize',refit);
 document.fonts?.ready.then(refit);
 function open(back,onTrain=false,backText){
  const rows=read(),type=onTrain?'railPlans':'plans';
  sound('paper');
  J.present(type,`${J.head('BREAD CAFÉ　·　2027','新年旅行清单')}
   <p class="sub">想好了就写一笔，办到了就打个勾。</p>
   <div class="plan-paper">${titles.map((t,i)=>`<div class="plan-row">
    <button type="button" class="plan-check" aria-label="标记完成，${t}" aria-pressed="false">${R.icon('tick')}</button>
    <label><span>${t}</span><textarea rows="1" autocomplete="off" spellcheck="false" maxlength="40" enterkeyhint="${i===3?'done':'next'}" placeholder="${samples[i]}"></textarea></label>
   </div>`).join('')}</div>
   <p class="fine" id="listStatus" role="status"></p>
   <div class="row"><button id="foldList" class="ghost">${backText||(back?(onTrain?'翻回正面':'返回手记'):'收好清单')}</button>
   <button class="gold" id="exportList">${R.icon('save')}生成清单图片</button></div>`);
  const boxes=R.all('.plan-row'),fields=R.all('.plan-row textarea');
  const status=$('#listStatus');
  function message(updated=false){
   const saved=R.persisted&&!unsaved;
   const text=saved?(updated?'已保存在此浏览器，可从旅行手记再次打开。':'可以留白。内容只保存在此浏览器。'):'暂时只保留在本页，记得生成图片保存。';
   if(status.textContent!==text)status.textContent=text
  }
  function persist(){
   unsaved=R.put(key,rows)?null:rows;
   message(true)
  }
  boxes.forEach((box,i)=>{
   const input=fields[i],tick=box.querySelector('button'),row=rows[i];
   function paint(){
    tick.disabled=!row.value.trim();
    if(tick.disabled)row.done=false;
    tick.setAttribute('aria-pressed',String(row.done));
    box.classList.toggle('fulfilled',row.done)
   }
   input.value=row.value;fit(input);paint();
   input.oninput=()=>{
    // The list and the print share one sentence per entry, including pasted text.
    if(input.value.includes('\n'))input.value=input.value.replace(/\n+/g,' ');
    row.value=input.value;fit(input);paint();persist()
   };
   input.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return;
    e.preventDefault();
    if(i<fields.length-1)fields[i+1].focus();else input.blur()
   };
   tick.onclick=()=>{
    row.done=!row.done;paint();persist();sound(row.done?'glass':'tap')
   }
  });
  message();
  $('#foldList').onclick=()=>back?back():J.close();
  $('#exportList').onclick=()=>{
   document.activeElement?.blur();
   print(rows,back,onTrain,backText)
  }
 }
 async function print(rows,back,onTrain,backText){
  const type=onTrain?'railListPrint':'listPrint';
  J.present(type,`${J.head('MY TRAVEL LIST　·　2027','收好这一页')}
   <p class="fine" id="listHint" role="status">正在印制清单……</p>
   <div class="list-preview"><img id="listImage" alt="主包的 2027 新年旅行清单" hidden></div>
   <div class="row"><button class="ghost" id="editList">返回清单</button>
   <a class="gold" id="saveList" download="Bread-Cafe-2027-List.png" hidden>${R.icon('save')}保存原图</a></div>`);
  const im=$('#listImage'),a=$('#saveList'),hint=$('#listHint');
  $('#editList').onclick=()=>open(back,onTrain,backText);
  const pic=new Image();pic.src='art/express-1.webp';
  const ready=await Promise.race([pic.decode().then(()=>true,()=>false),R.sleep(2400).then(()=>false)]);
  if(!im.isConnected)return;
  try{
   const src=render(rows,ready?pic:null);
   im.src=a.href=src;await im.decode();
   if(!im.isConnected)return;
   im.hidden=a.hidden=false;hint.textContent='长按图片也可以保存。';sound('snap')
  }catch{hint.textContent='没能印出来，返回清单再试一次。'}
 }
 // Typeset the list into a standalone print, independent of screen width or zoom.
 function render(rows,pic){
  const cv=document.createElement('canvas'),w=cv.width=1280,h=cv.height=1760;
  const c=cv.getContext('2d'),ink='#12253b',wine='#8d3428',gold='#e7be79',paper='#fff2d1';
  const cn='"Songti SC","STSong","SimSun",serif',en='Georgia,serif';
  function write(text,x,y,size,col=ink,font=cn,align='left',max=1060){
   c.font=size+'px '+font;c.fillStyle=col;c.textBaseline='middle';c.textAlign=align;
   c.fillText(text,x,y,max)
  }
  function line(x,y,x2,y2,color,width=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  c.fillStyle=ink;c.fillRect(0,0,w,h);
  c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(30,30,w-60,h-60);c.lineWidth=1;c.strokeRect(40,40,w-80,h-80);
  write('B R E A D   C A F É',78,98,34,paper,en);
  write('B C – 1 2 3 1     /     0 1',1200,98,28,gold,en,'right');
  if(pic){
   const sw=pic.naturalWidth,sh=Math.min(pic.naturalHeight,sw*376/1136);
   c.drawImage(pic,0,(pic.naturalHeight-sh)*.52,sw,sh,72,157,1136,376);
  }else write('G U A N G Z H O U    —    T O K Y O',640,315,38,gold,en,'center');
  c.fillStyle=paper;c.fillRect(72,533,1136,1044);
  write('2027',126,631,83,wine,en);write('新年旅行清单',367,626,66,ink);
  write('主包',1144,633,39,wine,cn,'right');line(126,700,1154,700,'#a78b59');
  const split=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  rows.forEach(({value,done},i)=>{
   const y=759+i*207;
   c.strokeStyle=done?wine:'#b59666';c.lineWidth=3;c.strokeRect(128,y-19,39,39);
   if(done){line(134,y-1,146,y+12,wine,6);line(145,y+12,174,y-24,wine,6)}
   write('0'+(i+1),200,y,31,wine,en);write(titles[i],273,y,37,wine);
   c.font='45px '+cn;
   const glyphs=split?Array.from(split.segment(value.trim()),s=>s.segment):Array.from(value.trim());
   const lines=[''];
   for(const letter of glyphs){
    if(!lines[1]&&c.measureText(lines[0]+letter).width>951)lines.push(letter);
    else lines[lines.length-1]+=letter
   }
   lines.forEach((v,n)=>write(v,200,y+65+n*56,45,ink,cn,'left',950));
   c.setLineDash([8,8]);line(125,y+162,1154,y+162,'#c9ad7c');c.setLineDash([]);
  });
  write('Next stop, somewhere new.',640,1644,38,gold,en,'center');
  return cv.toDataURL('image/png')
 }
 return {open}
})();
