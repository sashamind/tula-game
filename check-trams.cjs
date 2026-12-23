const T=require('three'),{createTraffic}=require('./traffic.js')
let run
createTraffic(T,new T.Scene(),v=>run=v)
const cars=run.trams.cars
const assert=require('node:assert/strict')
const hits={},dwell=[0,0],turns=[0,0]
for(let i=0;i<12000;i++){
 const before=cars.map(c=>c.next)
 run.update(.1)
 for(const t of cars){
  if(!t.mesh.visible)continue
  if(t.wait>4.8&&t.v===0)dwell[t.direction]++
  const prev=before[cars.indexOf(t)]
  if(t.next>prev){
   const [,axis,shift,end,start=0]=t.stops[prev]
   if(axis!==undefined){
    const phase=run.phase(run.getTime(),axis,shift)
    assert(phase>=start&&phase<end)
    if(shift===8)turns[t.direction]++
   }
  }
  for(const other of [...cars,...run.lanes.flatMap(l=>l.cars)]){
   if(other===t||!other.mesh.visible)continue
   const tram=other.direction!==undefined
   if(t.mesh.position.distanceTo(other.mesh.position)>14)continue
   const d=t.mesh.position.clone().sub(other.mesh.position),a=t.mesh.rotation.y,b=other.mesh.rotation.y
   const extent=(angle,r,big)=> (big?6:2.17)*Math.abs(Math.cos(angle-r))+(big?1.13:.99)*Math.abs(Math.sin(angle-r))
   if([a,b,a+Math.PI/2,b+Math.PI/2].every(r=>Math.abs(d.x*Math.cos(r)-d.z*Math.sin(r))<extent(a,r,true)+extent(b,r,tram))){
    const key=[t.direction,tram,Math.round(t.mesh.position.x/10),Math.round(t.mesh.position.z/10)].join()
    hits[key]=(hits[key]||0)+1
   }
  }
 }
}
console.log({hits,dwell,turns})
assert.deepEqual(hits,{})
assert([...turns,...dwell].every(n=>n>0))
