// Combustion pulses and brake friction share the effects volume.
export function carAudio(ctx,output){
 const now=ctx.currentTime
 const motor=ctx.createOscillator(),level=ctx.createGain()
 motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(10),
  new Float32Array([0,.44,.8,.49,.18,.24,.16,.09,.07,.04])))
 motor.frequency.setValueAtTime(26,now)
 motor.frequency.linearRampToValueAtTime(65,now+.62)
 level.gain.setValueAtTime(0,now)
 level.gain.setValueAtTime(0,now+.43)
 level.gain.linearRampToValueAtTime(.105,now+.62)
 motor.connect(level).connect(output)
 motor.start()
 const noise=ctx.createBufferSource()
 noise.buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const samples=noise.buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 noise.loop=true
 function band(hz,q){
  const filter=ctx.createBiquadFilter(),amp=ctx.createGain()
  filter.type='bandpass'
  filter.frequency.value=hz
  filter.Q.value=q
  amp.gain.value=0
  noise.connect(filter).connect(amp).connect(output)
  return amp.gain
 }
 const brakes=band(1850,3)
 noise.start()
 return {
  update({speed,throttle=0,braking}){
   const t=ctx.currentTime,v=Math.abs(speed)
   const gear=speed<0?1:v<6?1:v<11 ? .69 : .52
   if(t>=now+.62){
    motor.frequency.setTargetAtTime(29+v*gear*8+throttle*12+Math.sin(t*11)*.6,t,.1)
    level.gain.setTargetAtTime(.045+.044*throttle+v*.002,t,.08)
   }
   brakes.setTargetAtTime(braking?Math.min(.2,v*.024):0,t,.04)
  },
  stop(){
   const t=ctx.currentTime
   for(const param of [level.gain,brakes]){
    param.cancelScheduledValues(t)
    param.setTargetAtTime(0,t,.035)
   }
   motor.frequency.cancelScheduledValues(t)
   motor.frequency.setTargetAtTime(18,t,.06)
   motor.stop(t+.22)
   noise.stop(t+.22)
  }
 }
}
