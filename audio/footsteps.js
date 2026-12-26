import bytes from './concrete.pcm'
import {decodeSteps} from './bank.js'

export function createFootsteps(){
 let ctx,steps,walkFilter,muted=false,index=0
 const hint=document.querySelector('#stepHint')
 function unlock(e){
  if(e.type==='keydown'&&e.code==='KeyH'&&!e.repeat&&!document.querySelector('#interaction').open){
   muted=!muted
   hint.textContent=muted?'H · включить шаги':'H · выключить шаги'
  }
  if(muted||!window.AudioContext||e.repeat)return
  if(!ctx){
   ctx=new AudioContext()
   walkFilter=ctx.createBiquadFilter()
   walkFilter.type='highshelf'
   walkFilter.frequency.value=1700
   walkFilter.gain.value=-5
   walkFilter.connect(ctx.destination)
   const bank=decodeSteps(bytes)
   function bufferFor(samples){
    const buffer=ctx.createBuffer(1,samples.length,24000)
    buffer.copyToChannel(samples,0)
    return buffer
   }
   steps={walk:bank.walk.map(bufferFor),run:bank.run.map(bufferFor)}
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 window.addEventListener('keydown',unlock)
 window.addEventListener('pointerdown',unlock)
 return state=>{
  if(!state.footfall||muted||ctx?.state!=='running'||document.hidden)return
  const sound=ctx.createBufferSource(),gain=ctx.createGain()
  const bank=state.running?steps.run:steps.walk
  sound.buffer=bank[index++%bank.length]
  const distanceGain=(60/(state.w+16))**1.25
  gain.gain.value=(state.running ? .1875 : .11)*distanceGain
  sound.connect(gain).connect(state.running?ctx.destination:walkFilter)
  sound.start()
 }
}
