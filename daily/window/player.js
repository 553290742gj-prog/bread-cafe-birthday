/* Two independent sound beds. Decode only after a visit, never on the shopfront. */
(() => {
  'use strict'
  const Context = window.AudioContext || window.webkitAudioContext
  window.createWindowSound = function(notify) {
    let ctx, later, stopped = false, native = !Context
    const offsets=new Map(), tails=new Set()
    const source = name => 'daily/window/audio/'+name+'.mp3?postmark=seat01'
    // A few in-app browsers expose media elements but omit Web Audio.
    function plainMix(selection) {
      const status = () => notify(buses.some(b => b.failed) ? 'error' : buses.some(b => b.blocked) ? 'blocked' :
        buses.some(b => b.pending) ? 'loading' : buses.some(b => b.url) ? 'playing' : 'idle')
      for (const b of buses) {
        const [name='',amount=0] = selection?.[b.key] || []
        const audio = b.audio || (b.audio=new Audio())
        audio.loop = true
        audio.playsInline=true
        const previous=b.url
        if(!name||!amount) {
          b.id++; b.pending=null; b.url=''; b.failed=b.blocked=false
          audio.pause()
          continue
        }
        try { audio.volume=amount } catch {}
        if(previous===name&&!b.failed&&!b.blocked&&(!audio.paused||b.pending)) continue
        const id=++b.id
        b.url=name
        if (b.loaded!==name||b.failed) {
          audio.pause()
          audio.src=source(name)
          b.loaded=name
        }
        b.failed=b.blocked=false
        b.pending=true
        const finish=err=>{
          if(b.id!==id)return
          b.pending=null
          b.blocked=err?.name==='NotAllowedError'
          b.failed=!!err&&!b.blocked
          status()
        }
        try { Promise.resolve(audio.play()).then(()=>finish(),finish) } catch(e) { finish(e) }
      }
      status()
    }
    const buses = ['tune','air'].map(key => ({ key, id:0, url:'', track:null, pending:null, level:0, failed:false }))
    const active = () => buses.some(b => b.track || b.pending)
    function report() {
      const error = buses.some(b => b.failed)
      const status = error ? 'error' : !active() ? 'idle' : ctx?.state !== 'running' ? 'blocked'
        : buses.some(b => b.pending) ? 'loading' : 'playing'
      notify(status)
    }
    function unlock() {
      if (native) return
      if (!ctx) {
        try {
          ctx = new Context({latencyHint:'playback'})
          ctx.onstatechange = report
          const src = ctx.createBufferSource()
          src.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
          src.connect(ctx.destination)
          src.onended = () => src.disconnect()
          src.start(0)
        } catch { native=true;return }
      }
      if (ctx.state !== 'running') ctx.resume().then(report,report)
    }
    function gain(node, amount, duration) {
      const p = node.gain, now = ctx.currentTime
      if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(now)
      else { const at = p.value; p.cancelScheduledValues(now); p.setValueAtTime(at,now) }
      p.linearRampToValueAtTime(amount,now+duration)
    }
    function fade(track, duration) {
      if (!track) return
      if(!tails.has(track)){
        offsets.set(track.name,Math.max(0,ctx.currentTime-track.started)%track.length)
        tails.add(track)
      }
      gain(track.vol, 0, duration)
      try { track.src.stop(ctx.currentTime+duration+.03) } catch {}
    }
    function trimEdges(buffer) {
      // Browser MP3 decoders handle encoder delay differently. Taper only a few milliseconds.
      const n = Math.round(buffer.sampleRate * .012)
      for(let c=0;c<buffer.numberOfChannels;c++) {
        const a = buffer.getChannelData(c)
        for(let i=0;i<n;i++) {
          const g=.5-.5*Math.cos(Math.PI*i/n)
          a[i]*=g
          a[a.length-1-i]*=g
        }
      }
      return buffer
    }
    async function change(bus, desired, level, slow) {
      bus.level = Math.min(.75,Math.max(0,level || 0))
      const name = bus.level>0 && desired ? desired : ''
      if (bus.url === name && !bus.failed) {
        if (bus.track?.name === name) gain(bus.track.vol, bus.level, .14)
        return
      }
      bus.id++
      const id = bus.id
      bus.pending?.abort()
      bus.pending = null
      bus.url = name
      bus.failed = false
      if (!name) {
        fade(bus.track,slow ? .7 : .15)
        bus.track = null
        return
      }
      if (bus.track?.name === name) { gain(bus.track.vol,bus.level,.22); return }
      const controller = new AbortController()
      bus.pending = controller
      const timeout = setTimeout(()=>controller.abort(),18000)
      try {
        // The site's existing SW has a postmark pass-through for independent media.
        const r = await fetch(source(name), {signal:controller.signal})
        if (!r.ok) throw new Error('audio')
        const bytes = await r.arrayBuffer()
        if (bus.id !== id) return
        const buffer = await ctx.decodeAudioData(bytes)
        if (bus.id !== id || stopped) return
        const src=ctx.createBufferSource(), vol=ctx.createGain()
        src.buffer = trimEdges(buffer)
        src.loop = true
        vol.gain.value = 0
        src.connect(vol).connect(ctx.destination)
        const old=bus.track
        const offset=(offsets.get(name)||0)%buffer.duration
        const track={name,src,vol,started:ctx.currentTime-offset,length:buffer.duration,key:bus.key}
        src.onended=()=>{tails.delete(track);src.disconnect();vol.disconnect()}
        /* Retire a previous crossfade before opening a third source on the same bus. */
        for(const t of tails)if(t.key===bus.key)fade(t,.065)
        bus.track=track
        src.start(0,offset)
        gain(vol, bus.level, old ? 1.15 : .85)
        fade(old,1.05)
      } catch {
        if(bus.id === id) {
          fade(bus.track,.4)
          bus.track = null
          bus.failed = true
        }
      } finally {
        clearTimeout(timeout)
        if (bus.id === id) { bus.pending=null;report() }
      }
    }
    function mix(selection, slow=false) {
      clearTimeout(later)
      if (native) return plainMix(selection)
      const on=selection && buses.some(b => selection[b.key] && selection[b.key][1]>0)
      if (on && !ctx) { notify(Context ? 'blocked' : 'error'); return }
      stopped=!on
      if(!on)for(const t of tails)fade(t,.085)
      if(on && ctx.state !== 'running') ctx.resume().then(report,report)
      for(const b of buses) {
        const [name,amount]=selection?.[b.key] || ['',0]
        change(b,name,amount,slow)
      }
      report()
      if(!on && ctx) later=setTimeout(()=>{
        if(!active() && ctx.state==='running') ctx.suspend().catch(()=>{})
      },slow?950:320)
    }
    return {unlock,mix}
  }
})()
