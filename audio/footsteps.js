import {busEngine} from './bus.js'
import bytes from './concrete.pcm'
import {decodeSteps} from './bank.js'
import {effects} from './effects.js'

// Keep the continuous engine and tyre loop off independently of brakes and doors.
const busLoopEnabled=false

export function createFootsteps(){
 let engine,ctx,steps,cues,fx,walkFilter,index=0,airborne=false,map=false
 let muted=false,quiet=false
 const hint=document.querySelector('#stepHint'),fxHint=document.querySelector('#fxHint')
 function init(Context){
  engine=null
  ctx=new Context()
  fx=ctx.createGain()
  fx.connect(ctx.destination)
  cues=effects(ctx,fx)
  walkFilter=ctx.createBiquadFilter()
  walkFilter.type='highshelf'
  walkFilter.frequency.value=1700
  walkFilter.gain.value=-2
  walkFilter.connect(ctx.destination)
  const bank=decodeSteps(bytes)
  function bufferFor(samples){
   const buffer=ctx.createBuffer(1,samples.length,24000)
   buffer.copyToChannel(samples,0)
   return buffer
  }
  steps={walk:bank.walk.map(bufferFor),run:bank.run.map(bufferFor)}
 }
 function resume(){
  if(ctx&&ctx.state!=='running'&&ctx.state!=='closed'&&!document.hidden)ctx.resume().catch(()=>{})
 }
 function unlock(e){
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  if(!ctx||ctx.state==='closed'){
   try{init(Context)}catch{ctx=null;return}
  }
  resume()
  if(e.type!=='keydown'||document.querySelector('#interaction').open)return
  if(e.code==='KeyH'){
   muted=!muted
   hint.textContent=muted?'H · включить шаги':'H · выключить шаги'
   if(!muted)step(false,.33)
  }
  if(e.code==='KeyG'){
   quiet=!quiet
   fx.gain.value=quiet?0:1
   fxHint.textContent=quiet?'G · включить эффекты':'G · выключить эффекты'
   if(!quiet)cues.menu()
  }
 }
 for(const type of ['keydown','pointerdown','pointerup','touchend','click'])window.addEventListener(type,unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('pageshow',resume)
 function step(run,volume,rate=1,output){
  const sound=ctx.createBufferSource(),gain=ctx.createGain()
  const bank=run?steps.run:steps.walk
  sound.buffer=bank[index++%bank.length]
  sound.playbackRate.value=rate
  gain.gain.value=volume
  sound.connect(gain).connect(output||(run?ctx.destination:walkFilter))
  sound.start()
 }
 function play(id){
  if(ctx&&!quiet&&!document.hidden)cues[id]?.()
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&engine){engine({level:0});engine=null}
 })
 function update(state){
  if(busLoopEnabled&&state.bus&&ctx?.state==='running'&&!document.hidden){
   engine??=busEngine(ctx,fx)
   engine(state.bus)
  }else if(engine){
   engine({level:0})
   engine=null
  }
  const jumping=state.jumpHeight>0
  const landed=airborne&&!jumping
  if(jumping&&!airborne)play('jump')
  airborne=jumping
  if(!!state.map!==map){map=!!state.map;play('map')}
  if(!ctx||ctx.state!=='running'||document.hidden)return
  const distanceGain=Math.max(.56,Math.min(1.15,(60/((state.w??44)+16))**.65))
  if(landed){
   play('land')
   if(!quiet)step(true,.46*distanceGain,.82,fx)
  }else if(!muted&&state.footfall&&!jumping){
   step(state.running,(state.running ? .43 : .34)*distanceGain)
  }
 }
 return {play,update}
}
