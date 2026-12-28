// Eight-bar loops: synth dance, laid-back electric piano and fast surf rock.
export function radioLoop(track=0){
 const rate=24000,beat=[12000,16000,10000][track],loop=new Float32Array(32*beat)
 const melody=[[
  [76,0,72,74,0,76,79,76],[74,0,71,0,67,0,71,74],
  [72,0,69,72,76,0,72,69],[71,0,68,71,74,0,76,0],
  [81,0,76,79,0,76,72,0],[79,0,74,76,0,74,71,74],
  [77,0,76,72,69,0,72,77],[76,0,71,68,0,71,74,76]
 ],[
  [63,0,0,67,70,0,0,0],[0,65,0,63,0,60,0,0],
  [58,0,62,0,0,65,0,67],[0,0,65,0,62,0,58,0],
  [60,0,0,63,67,0,70,0],[72,0,0,70,0,67,0,63],
  [65,0,68,0,0,67,65,0],[62,0,0,59,0,0,55,0]
 ],[
  [64,64,67,64,71,67,64,62],[64,0,64,67,71,0,74,71],
  [69,69,72,69,76,72,69,67],[69,0,72,76,79,76,72,69],
  [71,71,67,64,62,64,67,71],[76,0,74,71,67,0,64,62],
  [66,66,69,66,75,71,69,66],[64,67,66,63,64,0,52,0]
 ]][track]
 const roots=[[45,43,41,40],[36,41,34,39,32,36,41,43],[40,40,45,45,40,40,47,40]][track]
 const tau=2*Math.PI
 function note(start,midi,bass){
  const step=tau*440*2**((midi-69)/12)/rate
  for(let i=0;i<beat*.48;i++){
   const phase=step*i,t=i/beat
   const env=Math.min(1,i/140,(.48-t)*16)*(1-t*1.65)
   const tone=track===1?Math.sin(phase+Math.exp(-12*t)*Math.sin(3*phase)):
    track===2?Math.tanh(2*Math.sin(phase)+.7*Math.sin(2*phase)):
    Math.sin(phase)+.42*Math.sin(2*phase)+.22*Math.sin(3*phase)
   loop[start+i]+=env*tone*(bass ? .26 : .14)
  }
 }
 for(let n=0;n<32;n++){
  const bar=Math.floor(n/4),start=n*beat
  const root=roots[bar%roots.length]
  if(track===0)note(start+beat/2,root,true)
  if(track===1){
   if(n%2===0)note(start,root,true)
   else for(const offset of [12,19])note(start+beat/2,root+offset,false)
  }
  if(track===2)note(start,root+[0,7,12,7][n%4],true)
  for(let j=0;j<2;j++){
   const pitch=melody[bar][n%4*2+j]
   if(pitch)note(start+j*beat/2,pitch,false)
  }
  let prev=0
  for(let i=0;i<beat;i++){
   const t=i/rate,noise=Math.random()-.5
   const kick=track!==0&&n%2?0:.54*Math.sin(tau*(54*t+2.7*(1-Math.exp(-45*t))))*Math.exp(-15*t)
   const snare=n%2 ? .46*noise*Math.exp(-23*t):0
   const hat=.17*(noise-prev)*Math.exp(-65*((i%(beat/2))/rate))
   loop[start+i]+=kick+snare+hat
   prev=noise
  }
 }
 return loop
}

export function radioMix(listener,rider){
 if(!rider||rider.hidden||listener.interior||listener.map||!Number.isFinite(listener.r))return [0,0]
 const dx=rider.x-listener.x,dy=rider.y-listener.y
 const distance=Math.hypot(dx,dy)
 const pan=(dx*Math.cos(listener.r)+dy*Math.sin(listener.r))/Math.max(5,distance)
 return [.54*Math.max(0,1-distance/32)**2,pan*.85]
}

export function bikeRadio(ctx){
 let source,current
 const buffers=[]
 const gain=ctx.createGain(),pan=ctx.createStereoPanner?.()
 gain.gain.value=0
 if(pan)gain.connect(pan).connect(ctx.destination)
 else gain.connect(ctx.destination)
 return (state,rider)=>{
  const [volume,balance]=radioMix(state,rider)
  if(!volume&&!source)return
  const track=(rider?.trip??0)%3
  if(volume&&track!==current){
   source?.stop()
   current=track
   if(!buffers[track]){
    const samples=radioLoop(track)
    buffers[track]=ctx.createBuffer(1,samples.length,24000)
    buffers[track].copyToChannel(samples,0)
   }
   source=ctx.createBufferSource()
   source.buffer=buffers[track]
   source.loop=true
   source.connect(gain)
   source.start()
  }
  gain.gain.setTargetAtTime(volume,ctx.currentTime,.09)
  pan?.pan.setTargetAtTime(balance,ctx.currentTime,.08)
 }
}
