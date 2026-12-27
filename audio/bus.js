// Combustion pulses and filtered tyre noise follow the scene clock.
export function busEngine(ctx,output){
 const mix=ctx.createGain(),road=ctx.createGain(),filter=ctx.createBiquadFilter()
 mix.gain.value=road.gain.value=0
 mix.connect(output)
 filter.type='lowpass'
 filter.connect(road).connect(mix)
 const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const tyres=ctx.createBufferSource()
 tyres.buffer=buffer
 tyres.loop=true
 tyres.connect(filter)
 tyres.start()
 const motor=ctx.createOscillator()
 motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(10),new Float32Array([0,.52,.76,.38,.31,.16,.12,.08,.04,.03])))
 motor.connect(mix)
 motor.start()
 return ({speed,level,departing})=>{
  const t=ctx.currentTime
  if(!level){
   mix.gain.setTargetAtTime(0,t,.025)
   motor.stop(t+.16)
   tyres.stop(t+.16)
   return
  }
  motor.frequency.setTargetAtTime(39+(departing?52:32)*speed+Math.sin(t*13)*.75,t,.09)
  road.gain.setTargetAtTime(.14+speed*.72,t,.08)
  filter.frequency.setTargetAtTime(300+speed*1300,t,.08)
  mix.gain.setTargetAtTime(level*(.075+.05*speed),t,.06)
 }
}
