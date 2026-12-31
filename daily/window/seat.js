/* 01 号靠窗座 · one local day belongs to Guangzhou, each window keeps its own clock. */
(() => {
  'use strict'
  const $=id=>document.getElementById(id)
  const prefix='bc.daily.window.1'
  const delivery=$('wDelivery')
  let trayTimer,shownGuide=false,fromTray=false,guestSince=0
  const dismissTray=()=>{clearTimeout(trayTimer);delivery.hidden=true;delivery.replaceChildren()}
  function serve(pair){
    const cafe=window.cafeDaily
    if(!cafe?.isAvailable(pair))return
    const order=pair.filter(i=>i>=0).map(i=>cafe.piece('tea',i)).join('')
    delivery.innerHTML='<span class="w-dishes">'+order+'</span><span><small>01 号桌　·　请慢用</small><b></b></span>'
    delivery.querySelector('b').textContent=cafe.pairText(pair)
    delivery.hidden=false
    trayTimer=setTimeout(dismissTray,4200)
  }
  const room=$('windowRoom'), stage=$('wStage'), drawer=$('wDrawer')
  const dock=$('wConsole'), options=$('wOptions'), guest=$('wGuest')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pad=n=>String(n).padStart(2,'0')
  const icons={
    arrow:'M5 12h14m-6-6 6 6-6 6',
    back:'M14.5 5 7.5 12l7 7', close:'M6 6l12 12M6 18 18 6',
    sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
    mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
    bell:'M5 17h14l-1.6-3V9a5.4 5.4 0 0 0-10.8 0v5zM10 20q2 2.5 4 0M12 2v1',
    scene:'M4 20V10a8 8 0 0 1 16 0v10M2 20h20M12 2v18M4 11h16',
    air:'M4 7h9a2.3 2.3 0 1 0-2.3-2.3M2 12h17a2.2 2.2 0 1 0-2.2-2.2M5 17h9a2.3 2.3 0 1 1-2.3 2.3',
    music:'M9 17V5l11-2v12M9 17a3.2 2.4 -16 1 0-6.3 1.8A3.2 2.4 -16 1 0 9 17M20 15a3.2 2.4 -16 1 0-6.3 1.8A3.2 2.4 -16 1 0 20 15',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    mixed:'M5 19a3.5 3.5 0 0 1 .8-7 5.3 5.3 0 0 1 10.3-.5A3.8 3.8 0 1 1 18 19zM12 7a4 4 0 1 1 7 4M16 2v1m5 2 .8-.8M10 4l1 1M22 9h1',
    cloud:'M6 18a4 4 0 0 1 .2-8 6 6 0 0 1 11.8.5 3.8 3.8 0 0 1 .5 7.5z',
    rain:'M5 14a3.6 3.6 0 0 1 .9-7 5.9 5.9 0 0 1 11.5.7 3.6 3.6 0 0 1 1.8 6.8M9 15l-1.5 3m6-2-2 5m6-6-1.5 3',
    storm:'M6 15a4 4 0 0 1 .1-8 6 6 0 0 1 11.4 0 4 4 0 0 1 .7 8M13 10l-4 6h5l-3 6',
    quiet:'M20 15A9 9 0 0 1 9 4a8.9 8.9 0 1 0 11 11ZM17 3v6m-3-3h6',
    check:'M5 12l4.5 4.5L19 7', pause:'M8 6v12M16 6v12', play:'M7 4v16l12-8z',
    cup:'M3 9h14v4q0 6-7 6t-7-6zm14 1h1a3 3 0 1 1-1 6M7 5V3m5 2V3M4 21h13',
    timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-8-4v4l3 1.5M9 2h6m-3 0v3M19 7l1.5-1.5',
    open:'M12 12C6 3 2 8 2 12s4 9 10 0 10-4 10 0-4 9-10 0',
    lamp:'M8 3h8l4 10H4zM12 13v7M8 21h8M17 13v4',
    edit:'M4 4h10M4 9h7M4 14h4M4 19h3m3-1 9-9 2 2-9 9-3 .5z',
    star:'M12 2q0 10 10 10-10 0-10 10Q12 12 2 12q10 0 10-10Z'
  }
  const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
  document.querySelectorAll('.window-invite [data-icon],#windowRoom [data-icon]').forEach(e=>e.innerHTML=svg(e.dataset.icon))
  const cities={canton:'广州',tokyo:'东京'}
  const moods={
    sun:['晴天','好心情，拿来晒晒。','阳光够好，刚好可以慢慢吃一只牛角包。','好心情随身带着，今晚的灯也亮一点。'],
    cloud:['多云','今天就慢一点。','云走得慢，桌上的这杯也可以慢慢喝。','云把街灯揉得很软，慢慢坐。'],
    rain:['小雨','听一会儿雨。','听着雨声，想坐多久都可以。'],
    storm:['雷雨','把烦心事先放在窗外。','雨下得再大，这里也有个干燥的位置。'],
    quiet:['想安静一会儿','关掉声音，留一盏灯。','给你留一盏灯。']
  }
  const sounds={
    tune:{auto:'跟随窗景',riverside:'江风慢拍',night:'灯下小调',off:'关'},
    air:{auto:'跟随窗景',rain:'窗边雨',street:'远街',birds:'树影鸟鸣',rail:'列车',fire:'炉火',thunder:'远雷细雨',off:'关'}
  }
  const views={
    wet:{art:'canton-rain',city:'canton',label:'广州雨夜',tag:'珠江边的咖啡店',line:'雨点敲着玻璃，江上的灯还亮着。',tune:'night',air:'rain',rain:1},
    alley:{art:'tokyo-night',city:'tokyo',label:'东京深夜',tag:'街角最后一盏灯',line:'末班车走远了，巷子里还留着一盏灯。',tune:'night',air:'street',deep:true},
    coast:{art:'coast',label:'月光海岸',tag:'列车 · 01 号座',line:'列车沿着海岸开，月亮一直在窗边。',tune:'night',air:'rail',ratio:1672/941,aim:.327},
    writing:{art:'writing',label:'午后书桌',tag:'书页上的树影',line:'不急着写满这一页，先听听树上的鸟。',tune:'riverside',air:'birds',aim:.478},
    hearth:{art:'hearth',label:'冬日客厅',tag:'壁炉旁的暖光',line:'木柴偶尔响一下，屋里刚刚好。',tune:'night',air:'fire',ratio:1100/478,aim:.504}
  }
  const modes={rest:['5 分钟休息','离开屏幕，放松一下眼睛。',300,'cup'],focus:['25 分钟专注','只做手边这一件事。',1500,'timer'],free:['自由陪伴','没有倒数，想坐多久都好。',0,'open']}
  let sheet='', lastTick='', lastKey='', lastCard='', lastAudio='', lastMix=''
  let hideID,noteID,guestID,byeID,clockID,guestNo=0,slideFrom,skipClick=0,restore,opener,lock
  let nativeWarning=false,audioState='idle',liveAudio=false,allowQuiet=false,clockAwake=false,memory=false
  function wall(time,zone){
    const date=new Date(time+zone*3600000)
    const h=date.getUTCHours(), m=date.getUTCMinutes()
    return {h,m,day:date.toISOString().slice(0,10),str:pad(h)+':'+pad(m),minute:h*60+m}
  }
  const localDay=()=>wall(Date.now(),8).day
  const owns=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
  function read(){
    let d={}
    try{d=JSON.parse(localStorage.getItem(prefix))||{}}catch{memory=true}
    const s=d.session
    const valid=s && owns(modes,s.name) && Number.isSafeInteger(s.since) && s.since>0 && Number.isSafeInteger(s.elapsed) && s.elapsed>=0 && ['run','hold','done'].includes(s.status)
    const vol=(n,fallback)=>Number.isFinite(n)?Math.max(0,Math.min(100,n)):fallback
    return {
      city:owns(cities,d.city)?d.city:'canton', scene:owns(views,d.scene)?d.scene:'live',
      day:localDay(), mood:d.day===localDay()&&owns(moods,d.mood)?d.mood:'auto',
      tune:owns(sounds.tune,d.tune)?d.tune:'auto',air:owns(sounds.air,d.air)?d.air:'auto',
      musicVol:vol(d.musicVol,48),airVol:vol(d.airVol,37),muted:d.muted===true,
      session:valid?{name:s.name,status:s.status,elapsed:s.elapsed,since:s.since}:null
    }
  }
  let state=read()
  function save(){
    try{localStorage.setItem(prefix,JSON.stringify(state));memory=false}catch{memory=true}
  }
  const phase=min=>min<360||min>=1380?'deep':min<660?'morning':min<1020?'noon':min<1140?'dusk':'night'
  function describe(clock,city=state.city,liveOnly=false) {
    const c=clock[city], gz=city==='canton', mood=state.mood, period=phase(c.minute)
    const fixed=!liveOnly&&views[state.scene]
    const calm=mood==='quiet'
    const aim=gz?.46:.463
    if(fixed) {
      const dark=state.scene!=='writing'
      return {key:state.scene,dark,light:dark?'night':'noon',mood:calm?'quiet':'auto',calm,aim:fixed.city==='canton'?.46:.463,
        lamp:calm?.44:.9,...fixed,line:calm?'给你留一盏灯。':fixed.line}
    }
    const deep=period==='deep',night=deep||period==='night',dark=night||period==='dusk'
    const rain=mood==='rain'?1:mood==='storm'?2:0
    const grey=!!rain||mood==='cloud'
    const art=city+'-'+(night?(rain?'rain':'night'):grey?'mist':dark?'dusk':'sun')
    const lamp=calm?.46:grey?.83:night?(deep?.73:1):dark?Math.min(.98,.29+(c.minute-1020)/102):.11
    const labels={
      morning:['珠江早晨','清晨的东京','第一炉牛角包出炉，正好赶上阳光。'],
      noon:['珠江午后','东京午后',gz?'游船正沿着江面慢慢往前开。':'拐角的小店开门了，树荫正好落在窗边。'],
      dusk:['广州晚霞','东京晚霞',gz?'江面盛了一点橘子色。':'晚霞落上屋顶，街边的小灯一盏盏亮了。'],
      night:['珠江夜色','东京街角',gz?'今晚的广州塔，在水里还有一个倒影。':'拐角亮着一排小灯，路过的人都走得很慢。'],
      deep:['广州夜深了','东京夜深了','店里只留了这一盏灯。偶尔，天上会有流星。']
    }
    const piece=labels[period]
    const line=period==='dusk'&&mood==='sun'?'太阳快落山了，刚好赶上今天的晚霞。':
      moods[mood]?.[night?3:2] || moods[mood]?.[2] || piece[2]
    return {art,city,light:period,key:'live',lamp,deep,dark,calm,rain,mood,aim,
      label:piece[gz?0:1],line,tag:'此刻的'+cities[city],
      tune:night||grey?'night':'riverside',
      air:rain===2?'thunder':rain?'rain':!dark&&mood!=='cloud'?'birds':'street'}
  }
  function hint(line,ms=2750){
    clearTimeout(noteID)
    if(line)dismissTray()
    $('wHint').hidden=!line
    $('wHint').textContent=line
    if(line)noteID=setTimeout(()=>{$('wHint').hidden=true},ms)
  }
  const scene=window.createWindowScene(hint)
  const player=window.createWindowSound(status=>{
    audioState=status
    if(!room.open)return
    if(status==='error' && lastAudio!=='error'&&!nativeWarning){
      nativeWarning=true;hint('声音暂时没能播放，点右上角可以重试。')
    }
    lastAudio=status
    speaker()
  })
  const quiet=()=>state.mood==='quiet'&&!allowQuiet
  const running=()=>state.session?.status==='run'
  const stopped=()=>state.session&&state.session.status!=='run'
  const silent=()=>state.muted||quiet()||!liveAudio
  const clocks=()=>{
    const t=Date.now()
    return {canton:wall(t,8),tokyo:wall(t,9)}
  }
  function mixFor(d) {
    const mix={}
    for(const key of ['tune','air']){
      const choice=state[key], level=key==='tune'?state.musicVol:state.airVol
      const selected=choice==='auto'?d[key]:choice
      const softer=d.deep||d.calm||d.rain||d.mood==='cloud'
      const balance=key==='tune'?(softer?.52:.73):(selected==='fire'||selected==='rain'?.61:selected==='street'||selected==='rail'?.35:.46)
      if(choice!=='off'&&level>0)mix[key]=[selected,level/100*balance]
    }
    return mix
  }
  function speaker(){
    const empty=!Object.keys(mixFor(describe(clocks()))).length
    const off=silent()||stopped()||empty||audioState==='blocked'||audioState==='error'
    const key=off?'mute':'sound'
    const btn=$('wMute')
    if(key!==btn.dataset.icon){btn.dataset.icon=key;btn.innerHTML=svg(key)}
    btn.setAttribute('aria-label',stopped()?'声音设置':off?'打开声音':'关闭声音')
    btn.classList.toggle('loading',audioState==='loading')
    const a=$('wAudioStatus'), control=$('wMixMute')
    if(control){control.hidden=!!stopped();control.textContent=off?'开启声音':'静音'}
    if(a)a.textContent=stopped()?'计时暂停或结束时，声音也会停下。':empty?'选一首曲子，或只听环境声。':
      silent()?'当前静音，轻点右上角可以打开。':audioState==='error'?'声音还没加载好，点右上角重试。':
      audioState==='blocked'?'轻点右上角打开声音。':audioState==='loading'?'正在准备声音…':'音乐和环境声可以分开调。'
  }
  function syncSound(force=false,soft=false){
    const play=room.open&&!document.hidden&&!stopped()&&!silent()
    const mix=play?mixFor(describe(clocks())):null
    const signature=JSON.stringify(mix)
    if(lastMix!==signature||force){
      lastMix=signature
      player.mix(mix,soft)
    }
    speaker()
  }
  function onGesture(){
    liveAudio=true
    if(!silent()&&!stopped())player.unlock()
  }
  function mute(){
    nativeWarning=false
    if(stopped()){sheetOpen('audio');return}
    if(!Object.keys(mixFor(describe(clocks()))).length){
      state.tune=state.air='auto'
      if(!state.musicVol&&!state.airVol){state.musicVol=48;state.airVol=37}
      if(sheet==='audio')renderOptions()
      liveAudio=false
    }
    if(silent()||audioState==='blocked'||audioState==='error'){
      allowQuiet=true;state.muted=false;onGesture()
    }else{state.muted=true}
    save();syncSound(true);rememberUI()
  }
  function elapsed(s,t=Date.now()){
    return s.elapsed+(s.status==='run'?Math.max(0,t-s.since):0)
  }
  function seconds(s){
    const span=modes[s.name][2]
    return span?Math.max(0,Math.ceil(span-elapsed(s)/1000)):Math.floor(elapsed(s)/1000)
  }
  function counter(sec){
    return (sec>=3600?Math.floor(sec/3600)+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)
  }
  function awake(){
    // Best effort only. Elapsed time always comes from the clock, including across screen lock.
    const needed=room.open&&running()&&!document.hidden&&'wakeLock' in navigator
    clockAwake=needed
    if(!needed){lock?.release?.().catch(()=>{});lock=null;return}
    if(lock)return
    lock=true
    navigator.wakeLock.request('screen').then(v=>{
      if(!clockAwake){v.release().catch(()=>{});return}
      lock=v;v.addEventListener('release',()=>{if(lock===v)lock=null},{once:true})
    }).catch(()=>{lock=null})
  }
  function setTimer(action,name){
    const s=state.session
    if(action==='start'&&owns(modes,name)){
      state.session={name,status:'run',since:Date.now(),elapsed:0}
    }else if(s&&action==='hold'&&running()){
      s.elapsed=elapsed(s);s.status='hold'
    }else if(s&&action==='resume'&&s.status==='hold'){
      s.since=Date.now();s.status='run'
    }else if(s&&action==='done'){
      s.elapsed=modes[s.name][2]*1000;s.status='done'
    }else if(action==='stop'){
      state.session=null
    }else return
    save()
    if(sheet)sheetClose(false)
    if(action==='done'||action==='stop')liveAudio=false
    if(action==='start'||action==='resume')onGesture()
    guestAway()
    lastKey=''
    update(true,action==='done')
    tick()
    if(room.open){
      awake()
      rememberUI()
      scheduleGuest()
      if(action==='start'&&!reduced.matches)hint('轻点窗景，可以唤回计时。',2350)
      if(action==='done')$('wSay').textContent=s.name==='focus'?'专注结束，伸个懒腰吧。':'休息结束了。'
    }
  }
  const action=(a,k,txt,c='')=>'<button type="button" data-cmd="'+a+'" class="'+c+'">'+(k?svg(k):'')+'<span>'+txt+'</span></button>'
  function renderDock(d){
    const s=state.session,done=s?.status==='done'
    const labels=state.scene==='live'?cities[state.city]+' 此刻　·　WINDOW SEAT 01':'WINDOW SEAT　/　01'
    let top='',row='',tools='<div class="w-tools">'+action('views','scene','换窗景')+action('moods',d.mood==='auto'?'mixed':d.mood,d.mood==='auto'||state.scene!=='live'?'心情天气':d.mood==='quiet'?'安静':moods[d.mood][0])+action('audio','music','声音')+'</div>'
    if(!s) {
      top='<div class="w-space"><small>'+labels+'</small><h1>'+d.label+'</h1><p>'+d.line+'</p></div>'
      row=tools+action('modes','cup','坐一会儿','w-gold')
    }else if(done){
      top='<div class="w-space"><small>WINDOW SEAT 01　/　'+(s.name==='focus'?'专注结束':'休息结束')+'</small><h1>'+(s.name==='focus'?'辛苦啦，伸个懒腰。':'慢慢来，休息好了再出发。')+'</h1><p>座位还在。再坐一会儿，或者回店里看看。</p></div>'
      row=action('exit','back',fromTray?'回到小票':'回店里','w-back')+action('modes','cup','再坐一会儿','w-gold')
    }else{
      top='<div class="w-count"><div><small>'+d.label+'　/　01</small><b>'+modes[s.name][0]+(s.status==='hold'?' · 已暂停':'')+'</b></div><time id="wCounter"></time></div><div class="w-meter"><i id="wProgress"></i></div>'
      row=tools+'<div class="w-row">'+action(running()?'hold':'resume',running()?'pause':'play',running()?'暂停':'继续','w-resume')+action('end',null,'结束','w-end')+'</div>'
    }
    const previousFocus=dock.contains(document.activeElement)?document.activeElement?.dataset?.cmd:null
    dock.className='w-ui w-console '+(s?done?'finished':'counting':'')
    dock.innerHTML=top+'<div class="w-actions">'+row+'</div>'
    if(previousFocus){
      const focus=dock.querySelector('[data-cmd="'+previousFocus+'"]')||dock.querySelector('button')
      focus?.focus({preventScroll:true})
    }
    dock.querySelector('.w-meter')?.classList.toggle('forever',s?.name==='free')
  }
  function update(force=false,fade=false){
    const s=state.session
    if(s&&running()&&modes[s.name][2]&&seconds(s)===0){setTimer('done');return}
    if(state.day!==localDay()){
      if(quiet())liveAudio=false
      state.day=localDay();state.mood='auto';allowQuiet=false;save();force=true
    }
    const time=clocks()
    const stamp=time.canton.str+time.canton.day
    const d=describe(time)
    const moodName=moods[state.mood]?.[0]
    const label=cities[d.city||state.city]
    const card=d.art+'|'+state.mood+'|'+d.light+'|'+d.key
    if(card!==lastCard){
      lastCard=card
      $('winCard').style.backgroundImage='url("'+window.seatImage(d.art,true)+'")'
      $('winCard').dataset.place=d.city||d.key
      document.body.dataset.windowMood=state.mood
      $('winHomeMood').innerHTML=svg(moodName?state.mood:'mixed')+'<b>'+(moodName?(state.mood==='quiet'?'安静':moodName):'心情天气')+'</b>'
      $('winHomeMood').setAttribute('aria-label','心情天气'+(moodName?'，今天是'+moodName:''))
    }
    if(lastTick!==stamp||force){
      lastTick=stamp
      $('winHomeCity').textContent=state.scene==='live'?label:d.label
      $('winHomeTime').textContent=state.scene==='live'?time[state.city].str:'上次的座位'
      for(const b of $('wClocks').querySelectorAll('button')){
        const city=b.dataset.city, when=time[city], tomorrow=when.day!==time.canton.day
        b.setAttribute('aria-pressed',String(state.city===city&&state.scene==='live'))
        b.classList.toggle('next-day',tomorrow)
        b.setAttribute('aria-label',cities[city]+(tomorrow?' 次日 ':' ')+when.str+'，切换到当地窗景')
        b.querySelector('time').textContent=when.str
      }
    }
    const home=s?s.status==='done'?'这一段结束了，回来看看吧':(s.status==='hold'?'已暂停':s.name==='focus'?'专注中':s.name==='free'?'陪伴中':'休息中')+' · '+counter(seconds(s)):
      d.calm?'一盏灯，安静待一会儿':state.scene!=='live'?'回到上次的风景':d.rain?'听窗外的雨，慢慢坐':d.deep?'窗边还有一盏灯':'坐下来，看一会儿窗外'
    if($('winHomeLine').textContent!==home)$('winHomeLine').textContent=home
    if(!room.open)return
    const key=[card,d.key,d.label,d.lamp,state.city,s?.name,s?.status].join('|')
    if(force||lastKey!==key){
      lastKey=key
      scene.set(d);renderDock(d)
      syncSound(false,fade)
      $('wKnock').hidden=d.calm||!!s||!d.city
      if(sheet==='views')renderOptions()
      if(sheet==='audio'){
        for(const key of ['air','tune']){
          if(state[key]==='auto')options.querySelector('[data-now="'+key+'"]').textContent='此刻 · '+sounds[key][d[key]]
        }
      }
    }
    if(s&&$('wCounter')){
      $('wCounter').textContent=counter(seconds(s))
      if(modes[s.name][2])$('wProgress').style.transform='scaleX('+Math.min(1,elapsed(s)/(1000*modes[s.name][2]))+')'
    }
  }
  const sheets={
    views:['THE VIEW','挑一个窗景'],moods:['TODAY’S SKY','今天心里是什么天气？'],
    audio:['SOUNDSCAPE','窗边的声音'],modes:['TAKE A SEAT','想坐多久？'],
    end:['WINDOW SEAT 01','现在结束吗？']
  }
  const mark='<i class="w-check">'+svg('check')+'</i>'
  const opt=(group,value,text,selected,cls='')=>'<button type="button" class="'+cls+'" data-pick="'+group+'" data-value="'+value+'" aria-pressed="'+!!selected+'">'+text+'</button>'
  function renderOptions(){
    if(!sheet)return
    const d=describe(clocks())
    $('wTitle').textContent=sheets[sheet][1]
    $('wEnglish').textContent=sheets[sheet][0]
    let body='',foot=''
    if(sheet==='views'){
      const cityTime=clocks()[state.city]
      const liveArt=describe(clocks(),state.city,true).art
      const tile=(key,art,label,tag)=>opt('view',key,'<img alt="" decoding="async" src="'+window.seatImage(art,true)+'">'+mark+'<b>'+label+'</b><small>'+tag+'</small>',key===state.scene,'w-view')
      body=tile('live',liveArt,'双城此刻',cities[state.city]+' · '+cityTime.str)+Object.entries(views).map(([key,v])=>tile(key,v.art,v.label,v.tag)).join('')
      foot='轻点上方城市回到实时窗景，也可以左右轻扫换景。'
    }else if(sheet==='moods'){
      body=Object.entries(moods).map(([key,v])=>opt('mood',key,'<i>'+svg(key)+'</i><b>'+v[0]+'</b><small>'+v[1]+'</small>'+mark,key===state.mood,'w-mood')).join('')+
        opt('mood','auto',svg('mixed')+'随当地时光',state.mood==='auto','w-natural')
      foot=(state.scene!=='live'?'选择后回到双城窗景。':'')+(memory?'当前浏览器只记到关页。':'只记在这台设备的浏览器里，广州零点自动清空。')
    }else if(sheet==='audio'){
      for(const [key,title,volume,icon] of [['tune','音乐','musicVol','music'],['air','环境声','airVol','air']]){
        const selected=state[key]
        body+='<div class="w-channel"><div><label for="'+volume+'">'+svg(icon)+title+'</label><input type="range" min="0" max="100" id="'+volume+'" value="'+state[volume]+'"><output for="'+volume+'">'+state[volume]+'</output></div><div class="w-chips">'+
          Object.entries(sounds[key]).map(([k,txt])=>opt(key,k,txt,selected===k,'w-chip')).join('')+
          '</div><small class="w-now" data-now="'+key+'">'+(selected==='auto'?'此刻 · '+sounds[key][d[key]]:'')+'</small></div>'
      }
      foot='<span id="wAudioStatus"></span><button type="button" data-cmd="mixMute" id="wMixMute">切换声音</button>'
    }else if(sheet==='modes'){
      body=Object.entries(modes).map(([name,[label,line,,icon]])=>opt('mode',name,svg(icon)+'<div><b>'+label+'</b><small>'+line+'</small></div>'+svg('arrow'),false,'w-mode')).join('')
      foot='轻点画面唤回操作。离开页面后，计时会继续，声音会暂停。'
    }else if(sheet==='end'){
      body='<p class="w-question">已经坐了 '+counter(Math.floor(elapsed(state.session)/1000))+'。结束这次计时，窗景会保留。</p><div class="w-confirm">'+action('cancel',null,'再坐一会儿','w-back')+action('stop',null,'结束这次','w-gold')+'</div>'
    }
    options.className='w-'+sheet
    options.innerHTML=body
    $('wFoot').innerHTML=foot
    if(sheet==='audio')speaker()
  }
  function sheetOpen(name){
    if(!owns(sheets,name))return
    showUI(true);guestAway();dismissTray();hint('')
    if(!sheet)restore=document.activeElement
    sheet=name
    drawer.hidden=false
    stage.classList.add('with-sheet')
    for(const el of stage.querySelectorAll(':scope > button,:scope > .w-ui'))el.inert=true
    renderOptions();options.scrollTop=0
    $('wClose').focus({preventScroll:true})
  }
  function sheetClose(putBack=true){
    sheet=''
    drawer.hidden=true
    stage.classList.remove('with-sheet')
    for(const el of stage.querySelectorAll(':scope > button,:scope > .w-ui'))el.inert=false
    options.replaceChildren()
    if(putBack&&room.open){
      const el=restore?.isConnected&&!restore.hidden?restore:$('wExit')
      el.focus({preventScroll:true})
    }
    rememberUI();scheduleGuest()
  }
  function changeView(change,line=''){
    if(sheet)sheetClose()
    change();onGesture();save()
    update(true)
    if(line)hint(line)
    dismissTray();guestAway();rememberUI();scheduleGuest()
  }
  function choose(group,key){
    if(group==='view'&&(key==='live'||owns(views,key))){
      changeView(()=>{state.scene=key})
    }else if(group==='mood'&&(key==='auto'||owns(moods,key))){
      changeView(()=>{state.mood=key;allowQuiet=false;state.day=localDay();state.scene='live'})
    }else if(group==='mode'&&owns(modes,key)){
      setTimer('start',key)
    }else if(owns(sounds,group)&&owns(sounds[group],key)){
      state[group]=key
      if(key!=='off'){
        allowQuiet=true;state.muted=false
        const field=group==='air'?'airVol':'musicVol'
        if(state[field]===0){
          state[field]=40;$(field).value=40;$(field).nextElementSibling.textContent='40'
        }
        onGesture()
      }
      for(const b of options.querySelectorAll('[data-pick="'+group+'"]'))b.setAttribute('aria-pressed',String(b.dataset.value===key))
      options.querySelector('[data-now="'+group+'"]').textContent=key==='auto'?'此刻 · '+sounds[group][describe(clocks())[group]]:''
      save();syncSound(true)
    }
  }
  function showUI(show){
    clearTimeout(hideID)
    const clean=!show
    if(clean&&stage.querySelector('.w-ui:focus-within'))$('wGlass').focus({preventScroll:true})
    stage.classList.toggle('w-clean',clean)
    for(const el of stage.querySelectorAll('.w-ui'))el.inert=clean||!!sheet
    if(clean){guestAway();dismissTray();hint('')}
  }
  function rememberUI(){
    showUI(true)
    if(!sheet&&(!state.session||running())){
      hideID=setTimeout(()=>{
        if(!guest.hidden){hideID=setTimeout(()=>{if(!sheet&&room.open&&guest.hidden)showUI(false)},5100);return}
        if(!room.open||sheet||stage.querySelector('.w-ui :focus-visible,.w-ui:focus-visible'))return
        showUI(false)
      },running()?4200:13500)
    }
  }
  const visitors=[
    ['美乐蒂','美乐蒂把一块草莓饼干留在了窗台。'],
    ['库洛米','库洛米说，她找到了一条看晚霞的小路。'],
    ['熊妹','熊妹把坐垫拍松了一点。']
  ]
  function guestAway(){
    clearTimeout(guestID);clearTimeout(byeID);guest.hidden=true
  }
  function scheduleGuest(){
    clearTimeout(guestID)
    if((guestSince&&Date.now()-guestSince<120000)||!describe(clocks()).city||!room.open||sheet||state.session||state.mood==='quiet'||document.hidden||reduced.matches)return
    guestID=setTimeout(()=>{if(guest.hidden&&!stage.classList.contains('w-clean'))visit(false)},6500+Math.random()*3300)
  }
  function visit(manual){
    if(!room.open||!describe(clocks()).city||sheet||state.session||state.mood==='quiet')return
    guestAway()
    guestSince=Date.now()
    const n=(guestNo+Math.floor((Date.now()+28800000)/86400000))%3
    guestNo++
    guest.style.setProperty('--visitor',n*50+'%')
    guest.setAttribute('aria-label',visitors[n][0]+'来串门了')
    guest.dataset.who=n
    guest.hidden=false
    if(manual)hint(visitors[n][0]+'来串门了。',2000)
    byeID=setTimeout(()=>{guest.hidden=true},5700)
  }
  function enter(mood=false,order=null,from=null){
    if(room.open)return
    fromTray=!!order
    opener=from||(mood?$('winHomeMood'):$('winEntry'))
    $('wExit').setAttribute('aria-label',fromTray?'回到点单小票':'回到店里')
    room.showModal()
    document.documentElement.classList.add('at-window')
    stage.classList.remove('w-clean')
    $('wGlass').focus({preventScroll:true})
    if(!mood)onGesture()
    update(true)
    if(mood)sheetOpen('moods')
    else {
      rememberUI();scheduleGuest()
      if(order)serve(order)
      else if(!state.session&&!shownGuide&&!quiet()){
        shownGuide=true
        hint('左右轻扫换景，轻点收起操作。',2600)
      }
    }
    awake()
  }
  function leave(){
    if(!room.open)return
    if(sheet)sheetClose(false)
    room.close()
    cleanup()
  }
  function cleanup(){
    if(room.open)return
    if(!document.documentElement.classList.contains('at-window'))return
    if(sheet)sheetClose(false)
    document.documentElement.classList.remove('at-window')
    guestAway();dismissTray();hint('');clearTimeout(hideID)
    if(state.session?.status==='done'){state.session=null;save();update(true)}
    liveAudio=false;allowQuiet=false;syncSound(true)
    scene.close();awake()
    showUI(true);opener?.focus({preventScroll:true})
  }
  window.breadSeat=(pair,button)=>enter(false,pair,button)
  $('winEntry').addEventListener('click',()=>enter())
  $('winHomeMood').addEventListener('click',()=>enter(true))
  room.addEventListener('close',cleanup)
  room.addEventListener('cancel',e=>{
    e.preventDefault()
    if(sheet)sheetClose()
    else if(stage.classList.contains('w-clean'))rememberUI()
    else leave()
  })
  room.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b===guest){
      const i=+guest.dataset.who
      guestAway();hint(visitors[i][1]);rememberUI();return
    }
    if(b.id==='wGlass'){
      if(performance.now()<skipClick&&e.detail)return
      if(stage.classList.contains('w-clean'))rememberUI()
      else showUI(false)
      return
    }
    if(b.id==='wExit')return leave()
    if(b.id==='wClose'||b.id==='wScrim')return sheetClose()
    if(b.id==='wMute')return mute()
    if(b.id==='wKnock'){rememberUI();visit(true);return}
    if(b.dataset.city){
      changeView(()=>{state.city=b.dataset.city;state.scene='live'})
      return
    }
    if(b.dataset.pick)return choose(b.dataset.pick,b.dataset.value)
    const a=b.dataset.cmd
    if(owns(sheets,a))sheetOpen(a)
    else if(a==='hold'||a==='resume'||a==='stop')setTimer(a)
    else if(a==='cancel')sheetClose()
    else if(a==='exit')leave()
    else if(a==='mixMute'&&!stopped())mute()
  })
  options.addEventListener('input',e=>{
    const node=e.target
    if(node.id!=='musicVol'&&node.id!=='airVol')return
    state[node.id]=Number(node.value)
    node.nextElementSibling.textContent=node.value
    if(+node.value>0){
      allowQuiet=true;state.muted=false;onGesture()
    }
    syncSound()
  })
  options.addEventListener('change',()=>save())
  const pane=$('wGlass')
  pane.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return
    slideFrom=[e.clientX,e.clientY,e.pointerId]
    pane.setPointerCapture?.(e.pointerId)
  })
  pane.addEventListener('pointercancel',()=>{slideFrom=null})
  pane.addEventListener('pointerup',e=>{
    if(!slideFrom||slideFrom[2]!==e.pointerId)return
    const dx=e.clientX-slideFrom[0],dy=e.clientY-slideFrom[1]
    slideFrom=null
    if(Math.abs(dx)<46||Math.abs(dx)<Math.abs(dy)*1.3)return
    skipClick=performance.now()+325
    slide(dx)
  })
  function slide(dx){
    changeView(()=>{
      if(state.scene==='live')state.city=state.city==='canton'?'tokyo':'canton'
      else{
        const all=Object.keys(views)
        state.scene=all[(all.indexOf(state.scene)+(dx<0?1:-1)+all.length)%all.length]
      }
    })
  }
  room.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&stage.classList.contains('w-clean'))rememberUI()
    if(sheet||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      slide(e.key==='ArrowLeft'?1:-1)
    }
  })
  function tick(){
    clearTimeout(clockID)
    if(document.hidden)return
    update()
    clearTimeout(clockID)
    const period=running()?1000:Math.max(1,60-new Date(Date.now()).getUTCSeconds())*1000
    clockID=setTimeout(tick,period-Date.now()%1000+25)
  }
  function visibility(ev){
    if(document.hidden||ev.type==='pagehide'){
      clearTimeout(clockID);guestAway()
      lastMix='';player.mix(null)
      if(ev.type==='pagehide'){clockAwake=false;lock?.release?.().catch(()=>{});lock=null}
      else awake()
      return
    }
    tick()
    if(room.open){
      syncSound(true);awake()
      if(!stage.classList.contains('w-clean')){rememberUI();scheduleGuest()}
    }
  }
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('pagehide',visibility)
  window.addEventListener('pageshow',visibility)
  window.addEventListener('storage',e=>{
    if(e.key!==prefix||memory)return
    state=read();allowQuiet=false
    if(sheet)sheetClose()
    tick();update(true);awake()
    if(room.open){guestAway();rememberUI();scheduleGuest()}
  })
  window.addEventListener('online',()=>{
    if(!room.open)return
    scene.set(describe(clocks()))
    if(audioState==='error')syncSound(true)
  })
  tick()
  document.querySelector('.window-invite').hidden=false
})()
