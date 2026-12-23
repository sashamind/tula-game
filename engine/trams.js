import tracks from '../world/tracks.json' with {type:'json'}
import {headlights} from './headlights.js'

export function createTrams(T,grid,route,phase,cube,part){
 const paint=c=>new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear()})
 const red=paint(0xce3e29),cream=paint(0xffedc4),dark=paint(0x263344),glass=paint(0x406278)
 const lights=headlights(T)
 const model=new T.Group()
 function box(mat,x,y,z,w,h,d){return part(model,cube,mat,x,y,z,w,h,d)}
 box(dark,0,.59,0,10,.65,1.96)
 box(red,0,1.27,0,12,1.04,2.25)
 box(glass,0,2.38,0,11.94,1.23,2.2)
 box(cream,0,3.12,0,12,.34,2.29)
 box(cream,0,1.7,0,12.02,.16,2.27)
 box(dark,2,3.39,0,2.6,.24,1.38)
 for(const side of [-1,1]){
  for(let i=-5;i<=5;i+=2)box(cream,i,2.38,side*1.1,.105,1.2,.06)
  for(const x of [-5.91,5.91])box(cream,x,2.38,side*1.06,.16,1.2,.15)
  for(const x of [-4,0,4])box(dark,x+side*.36,1.86,1.14,.085,2.13,.05)
  for(const sign of [-1,1]){
   const arm=box(dark,-2+sign*.69,4.14+side*.42,0,1.63,.085,.09)
   arm.rotation.z=-side*sign*.55
  }
 }
 box(dark,-2,5,0,.16,.12,1.74)
 const head=new T.Group()
 head.position.x=3.88;model.add(head)
 lights.attach(head,cube,part)
 const rear=new T.Group();rear.position.x=-3.88;model.add(rear)
 // Keep only the forward lamps on the nose and the red pair at the tail.
 for(const child of head.children)if(child.position.x<0)child.visible=false
 for(const s of [-1,1])part(rear,cube,head.children[1].material,-2.14,1.18,s*.74,.08,.23,.36)
 const paths=tracks.map((points,i)=>{
  const path=route(points,[])
  const at=(axis,coord)=>{
   let length=0
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],d=Math.hypot(b[0]-a[0],b[1]-a[1])
    const f=(coord-a[axis])/(b[axis]-a[axis])
    if(f>=0&&f<=1)return length+f*d
    length+=d
   }
   throw Error('Missing tram waypoint')
  }
  // Distances refer to the centre of the car, six metres behind the nose.
  const stops=i===0?[
   [at(0,261)],[at(0,36),0,0,7],[at(0,-189),0,8,1.4],[at(1,-48)]
  ]:[
   [at(1,-32.7)],[at(1,-22),1,8,9,7],[at(0,-28),0,0,7],[at(0,252)]
  ]
  return {path,stops,turn:i===0?at(0,-196):at(1,-17),direction:i}
 })
 const cars=[]
 for(const info of paths){
  for(let j=0;j<3;j++){
   const mesh=model.clone()
   grid.add(mesh)
   cars.push({...info,mesh,s:0,v:0,next:0,wait:0,delay:j*64+(info.direction?10:0)})
  }
 }
 function update(dt,time,display){
  for(const c of cars){
   if(c.delay>0){c.delay-=dt;c.mesh.visible=false;continue}
   const event=c.stops[c.next]
   let gap=Infinity
   if(event){
    const [where,axis,shift,end,start=0]=event
    const left=where-c.s
    if(axis===undefined){
     if(left<.01)c.wait+=dt
     if(c.wait>=5){c.next++;c.wait=0}
     else gap=left
    }else{
     const t=phase(time,axis,shift)
     if(left<.01&&t>=start&&t<end)c.next++
     else if(left<.01||t<start||t>=end||t+left/Math.max(.5,c.v)>=end)gap=left
     else if(left<=c.v*dt+.001)c.next++
    }
   }
   const turn=c.turn-c.s
   const limit=turn> -34&&turn<22?6.6:11.2
   const desired=Math.min(limit,Math.sqrt(4*Math.max(0,gap)),Math.sqrt(6.6**2+4*Math.max(0,turn)))
   c.v=Math.min(c.v+1.65*dt,desired)
   c.s+=Math.min(c.v*dt,Math.max(0,gap))
   if(c.s>=c.path.length){
    Object.assign(c,{s:0,v:0,next:0,delay:36,wait:0})
    c.mesh.visible=false
   }else if(display){
    const p=c.path.pos(c.s),d=c.path.pos(c.s+3).sub(c.path.pos(c.s-3))
    c.mesh.visible=true
    c.mesh.position.set(p.x,0,-p.y)
    c.mesh.rotation.y=Math.atan2(d.y,d.x)
   }
  }
 }
 function setLights(level){
  lights.setLevel(level)
  glass.emissive.setRGB(.86*level,.51*level,.18*level)
 }
 return {cars,update,setLights}
}
