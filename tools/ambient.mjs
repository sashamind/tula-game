// Original 96-second loop. Wrap release tails and echoes into the opening.
import {spawnSync} from 'node:child_process'
const rate=32000,N=rate*96
const mix=new Float32Array(2*N)
const chords=[
 [38,45,52,54,61],[35,42,50,57,64],[31,43,50,59,62],[33,45,52,59,62],
 [35,42,49,57,62],[31,38,47,54,57],[38,45,52,57,61],[33,40,50,56,59]
]
const melody=[[4,69],[6,76],[15,73],[20,66],[28,71],[31,69],[41,64],[46,69],
 [53,73],[55,76],[59,71],[66,69],[70,66],[78,64],[81,69],[89,71],[92,64]]
const tau=2*Math.PI
function voice(time,note,pan,level,bell=false){
 const step=tau*440*2**((note-69)/12)/rate
 const offset=Math.round(time*rate)
 const l=level*Math.sqrt(1-pan),r=level*Math.sqrt(1+pan)
 for(let i=0;i<rate*(bell?11:19);i++){
  const t=i/rate,p=step*i,j=2*((i+offset)%N)
  const env=bell?(1-Math.exp(-14*t))*Math.exp(-t*.63)*Math.min(1,11-t)
   :Math.sin(Math.PI/2*Math.min(1,t/5,(19-t)/8))**2
  const tone=bell?Math.sin(p)+.21*Math.sin(p*2.003)*Math.exp(-t)+.07*Math.sin(p*3.99)*Math.exp(-2*t)
   :Math.sin(p+.32*Math.sin(.82*t+note))+.36*Math.sin(p*1.0019)+.09*Math.sin(2*p)
  mix[j]+=env*tone*l
  mix[j+1]+=env*tone*r
 }
}
chords.forEach((chord,k)=>chord.forEach((n,i)=>voice(k*12+i*.31,n,[0,-.38,.46,-.6,.33][i],[.64,.35,.32,.26,.18][i])))
melody.forEach(([time,n],i)=>voice(time,n,.44*Math.sin(i*2),.49,true))
const dry=mix.slice()
for(const [seconds,gain] of [[.243,.17],[.53,.135],[.84,.09],[1.5,.07],[2.25,.04]]){
 const shift=2*Math.round(seconds*rate)
 for(let i=0;i<mix.length;i++)mix[(i+shift)%mix.length]+=dry[i^1]*gain
}
const peak=mix.reduce((p,x)=>Math.max(p,Math.abs(x)),0)
for(let i=0;i<mix.length;i++)mix[i]*=.78/peak
const result=spawnSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0','-b:a','112k','audio/tula-dusk.mp3'],{input:Buffer.from(mix.buffer)})
if(result.status!==0)throw Error(result.stderr?.toString()||result.error)
