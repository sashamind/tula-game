import {blockPoint} from '../world/navigation.js'

// Closed circuits in the city's west/south grid. Round each corner with a
// quadratic curve and measure the resulting path so speed stays in m/s.
function circuit(radius,...coords){
 const points=[]
 for(let i=0;i<coords.length;i+=2)points.push(blockPoint(coords[i],coords[i+1]))
 const path=[]
 let length=0
 function append(x,y){
  const prev=path.at(-1)
  if(prev)length+=Math.hypot(x-prev.x,y-prev.y)
  path.push({x,y,length})
 }
 points.forEach(([x,y],i)=>{
  function toward([a,b]){
   const k=Math.min(.46,radius/Math.hypot(a-x,b-y))
   return [(a-x)*k,(b-y)*k]
  }
  const [ax,ay]=toward(points.at(i-1)),[bx,by]=toward(points[(i+1)%points.length])
  for(let j=0;j<=12;j++){
   const u=(1-j/12)**2,v=(j/12)**2
   append(x+u*ax+v*bx,y+u*ay+v*by)
  }
 })
 append(path[0].x,path[0].y)
 function at(d){
  d=(d+length)%length
  let lo=0,hi=path.length-1
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   if(path[mid].length>d)hi=mid
   else lo=mid
  }
  const a=path[lo],b=path[hi],t=(d-a.length)/(b.length-a.length)
  return [a.x+t*(b.x-a.x),a.y+t*(b.y-a.y)]
 }
 return {length,at}
}
const walk=(...coords)=>circuit(1.1,...coords)
const ride=(...coords)=>circuit(3.2,...coords)
export const footRoutes=[
 walk(14,101,14,16,63,16,63,18,16,18,16,72,29,72,29,73,15.8,73,15.8,101),
 walk(14,110,14,246,15.8,246,15.8,205,15.2,170,15.8,113),
 walk(44,17,105,17,105,74,78,74,78,77,107,77,107,15,44,15),
 walk(203,134,203,17,144,17,144,37,142,37,142,15,205,15,205,134),
 walk(169,82,169,121,150,121,150,125,170,125,170,88,130,88,130,94,167,94,167,82),
 walk(56.5,222,56.5,253,96,253,96,256,47,256,47,252,56,252,56,222),
 walk(122,240,143,240,143,233,151,233,151,244,119,244,119,241),
 walk(132,221,132,211,149,211,149,212,154,212,154,197,174,197,174,204,157,204,157,213,134,213,134,223)
]
export const bikeRoutes=[
 ride(115,14.4,204,14.4,204,64,205.8,64,205.8,17.4,144,17.4,144,38,142,38,142,18,115,18),
 ride(15.8,218,15.8,73,28,73,28,72,15.8,72,15.8,17,96,17,96,14,14,14,14,218),
 ride(203,73,203,185,151,185,151,163,148,163,148,184,205.6,184,205.6,73),
 ride(39,143,93,143,93,177,52,177,52,161,36,161,36,117,72,117,72,130,39,130)
]

export function courier(route,start=Math.random(),bike=false){
 let distance=start*route.length,pause=0
 const p={height:.87,bike,delivery:!bike,phase:0,wheel:0,pace:0,collisionRadius:bike?1.32:.92}
 function heading(d){
  const [x,y]=route.at(d-.35),[a,b]=route.at(d+.35)
  return Math.atan2(a-x,y-b)
 }
 ;[p.x,p.y]=route.at(distance)
 p.heading=heading(distance)
 p.step=(dt,player)=>{
  if(!dt)return
  const bend=heading(distance+2)-p.heading
  const speed=bike?2.1+2.55*Math.max(0,Math.cos(bend)):1.72
  pause=Math.max(0,pause-dt)
  const step=pause?0:speed*dt
  const [x,y]=route.at(distance+step)
  const stop=player&&player.elevation<1.6&&Math.hypot(x-player.x,y-player.y)<
   Math.min(bike?1.65:.96,Math.hypot(p.x-player.x,p.y-player.y))
  p.pace+=((stop||pause?0:1)-p.pace)*(1-Math.exp(-dt*12))
  if(stop||pause)return
  distance=(distance+step)%route.length
  p.x=x;p.y=y;p.heading=heading(distance)
  p.phase+=step*(bike?1.52:4.2)
  p.wheel+=step/(.38*p.height)
  if(!bike&&Math.random()<dt*.025)pause=1+Math.random()*3
 }
 return p
}
export const cyclist=(route,start)=>courier(route,start,true)
