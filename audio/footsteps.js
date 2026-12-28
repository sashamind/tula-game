import {carAudio} from './car.js'
import {bikeRadio} from './bikeRadio.js'
import {busEngine} from './bus.js'
import bytes from './concrete.pcm'
import {indoorSteps} from './indoorSteps.js'
import {decodeSteps} from './bank.js'
import {effects} from './effects.js'

// Keep the continuous engine and tyre loop off independently of brakes and doors.
const busLoopEnabled=false

export function createFootsteps(){
 let motor,radio,engine,ctx,steps,cues,fx,walkFilter,index=0,airborne=false,map=false
 let indoors=false,muted=false,quiet=false
 const hint=document.querySelector('#stepHint'),fxHint=document.querySelector('#fxHint')
 function init(Context){
  engine=motor=null
  ctx=new Context()
  radio=bikeRadio(ctx)
  fx=ctx.createGain()
  fx.connect(ctx.destination)
  cues=effects(ctx,fx)
  walkFilter=ctx.createBiquadFilter()
  walkFilter.type='highshelf'
  walkFilter.frequency.value=1700
  walkFilter.gain.value=-2
  walkFilter.connect(ctx.destination)
  function bufferFor(samples){
   const buffer=ctx.createBuffer(1,samples.length,24000)
   buffer.copyToChannel(samples,0)
   return buffer
  }
  function buffers(bank){
   return {walk:bank.walk.map(bufferFor),run:bank.run.map(bufferFor)}
  }
  steps={outdoor:buffers(decodeSteps(bytes)),indoor:buffers(indoorSteps())}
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
  const surface=indoors?steps.indoor:steps.outdoor
  const bank=run?surface.run:surface.walk
  sound.buffer=bank[index++%bank.length]
  sound.playbackRate.value=rate*(indoors ? 1.14 : 1)
  gain.gain.value=volume*(indoors ? .8 : 1)
  sound.connect(gain).connect(output||(run||indoors?ctx.destination:walkFilter))
  sound.start()
 }
 function play(id){
  if(ctx&&!quiet&&!document.hidden)cues[id]?.()
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){radio?.({},null);motor?.stop();motor=null}
  if(document.hidden&&engine){engine({level:0});engine=null}
 })
 function update(state,rider,car){
  if(car&&ctx?.state==='running'&&!document.hidden){
   motor??=carAudio(ctx,fx)
   motor.update(car)
  }else if(motor){
   motor.stop()
   motor=null
  }
  radio?.(state,document.hidden?null:rider)
  indoors=!!state.interior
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
