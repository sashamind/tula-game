import {blockPoint} from '../world/navigation.js'

// Lenin Avenue → Sovetskaya → Engels. Both ends are outside the walking area.
const radius=4,arc=radius*Math.PI/2
const first=341,straight=first+arc,second=straight+181,last=second+arc
export const rideLength=last+331
export function radioPosition(distance){
 let d=distance
 if(d<first)return blockPoint(15,360-d)
 if(d<straight){
  const t=(d-first)/radius
  return blockPoint(19-radius*Math.cos(t),19-radius*Math.sin(t))
 }
 if(d<second)return blockPoint(19+d-straight,15)
 if(d<last){
  const t=(d-second)/radius
  return blockPoint(200+radius*Math.sin(t),19-radius*Math.cos(t))
 }
 return blockPoint(204,19+d-last)
}

export function radioRider(preview=false,random=Math.random){
 const speed=4.65
 const absence=()=>90+random()*120
 // Start mid-trip or off the map, including the time normally spent away.
 const start=preview?straight+39:random()*(rideLength+150*speed)
 let distance=Math.min(start,rideLength),direction=preview||random()<.5?1:-1
 let wait=Math.max(0,(start-rideLength)/speed)
 if(direction<0)distance=rideLength-distance
 const p={radio:true,trip:0,bike:true,coat:0x343942,hat:0x17191e,frame:0x55c4ca,
  legs:0x202530,skin:0xefbb8f,height:.94,phase:0,wheel:0,collisionRadius:1.32}
 function place(){
  p.hidden=wait>0
  ;[p.x,p.y]=radioPosition(distance)
  const [a,b]=radioPosition(distance+.05*direction)
  p.heading=Math.atan2(a-p.x,p.y-b)
 }
 p.step=(dt,player)=>{
  if(wait>0){
   wait=Math.max(0,wait-dt)
   p.hidden=wait>0
   if(!p.hidden)p.trip++
   return
  }
  const bend=Math.min(Math.abs(distance-first-arc/2),Math.abs(distance-second-arc/2))
  const step=Math.min(speed,2.7+Math.max(0,bend-arc/2)*.5)*dt
  const next=Math.max(0,Math.min(rideLength,distance+direction*step))
  if(player&&player.elevation<1.6){
   const [x,y]=radioPosition(next)
   if(Math.hypot(x-player.x,y-player.y)<Math.min(1.65,Math.hypot(p.x-player.x,p.y-player.y)))return
  }
  distance=next
  p.phase+=step*1.52
  p.wheel+=step/(.38*p.height)
  if(dt>0&&(distance===0||distance===rideLength)){
   direction*=-1
   wait=absence()
  }
  place()
 }
 place()
 return p
}
