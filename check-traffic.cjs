const T=require('three'),{createTraffic}=require('./traffic.js')
let run
createTraffic(T,new T.Scene(),v=>run=v)
let overlaps=0,red=0,stopped=0,go=0,min=99,at,active=0
for(let j=0;j<18000;j++){
 const before=new Map(run.lanes.flatMap(l=>l.cars.map(c=>[c,c.s])))
 run.update(.05)
 let cars=run.lanes.flatMap(l=>l.cars)
 active=Math.max(active,cars.length)
 for(const [idx,c] of cars.entries()){
  for(const [s,axis,shift] of c.path.stops){
   if(before.get(c)<=s+.001&&c.s>s+.001){if(run.phase(run.getTime(),axis,shift)>=12)red++;else go++}
   if(Math.abs(s-c.s)<.1&&c.v<.1)stopped++
  }
  for(const o of cars.slice(idx+1)){
   const d=c.mesh.position.distanceTo(o.mesh.position)
   if(d<4.8){
    const a=c.mesh.rotation.y,b=o.mesh.rotation.y,delta=c.mesh.position.clone().sub(o.mesh.position)
    const extent=(angle,r)=>2.17*Math.abs(Math.cos(angle-r))+.99*Math.abs(Math.sin(angle-r))
    if([a,b,a+Math.PI/2,b+Math.PI/2].every(r=>Math.abs(delta.x*Math.cos(r)-delta.z*Math.sin(r))<extent(a,r)+extent(b,r)))overlaps++
   }
   if(d<min){min=d;at=[c.mesh.position.toArray(),o.mesh.position.toArray(),run.getTime()]}
  }
 }
}
console.log({overlaps,go,red,stopped,min,at,active})

if(red||overlaps||!go||!stopped)process.exitCode=1
