import {createTrams} from './engine/trams.js'
import {headlights} from './engine/headlights.js'
// Coordinates in metres, east along Sovetskaya and north along the avenue.
export function createTraffic(T,scene,inspect){
 const grid=new T.Group()
 grid.position.set(27.5,0,-17.5);grid.rotation.y=-.5703;scene.add(grid)
 const paint=c=>new T.Color(c).convertSRGBToLinear()
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8)
 const metal=new T.MeshLambertMaterial({color:paint(0x29323a)})
 const lit=c=>new T.MeshBasicMaterial({color:paint(c)})
 function part(parent,geometry,mat,x,y,z,w,h,d){
  const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const signals=[],white=lit(0xf6ebd8),off=lit(0x35414a)
 const lenses=[0xff3429,0xffbc11,0x26ff89].map(lit)
 // Each approach gets a stop bar and a twin-faced signal readable from either camera angle.
 function signal(e,n,heading,width,offset,axis,shift){
  const base=new T.Group()
  base.position.set(e,0,-n);base.rotation.y=heading;grid.add(base)
  part(base,cube,white,0,.183,0,.36,.018,width)
  part(base,cube,metal,1,2.1,offset,.15,4.2,.15)
  part(base,cube,metal,1,4.28,offset,.56,2.04,.72)
  const lights=[]
  for(let i=0;i<3;i++)lights.push(part(base,ball,off,1,4.91-i*.63,offset,.43,.29,.29))
  lights.push(part(base,cube,off,1,5.32,offset,.54,.07,.69))
  signals.push({axis,shift,lights})
 }
 const pi=Math.PI
 signal(-21,-5.85,0,7.8,5.25,0,0)
 signal(29,5.9,pi,7.7,5.35,0,0)
 signal(7,-28,pi/2,7.6,4.9,1,0)
 signal(-229,-6.5,0,7.4,5,0,1)
 signal(-196,5.6,pi,7.1,5.4,0,8)
 // 10 s green, 2 s amber, then clearance before the other approach opens.
 function phase(time,axis,shift){return (time+shift+axis*16)%32}
 function route(points,stops){
  const path=new T.CurvePath()
  const P=([e,n])=>new T.Vector2(e,n)
  let a=P(points[0])
  for(const item of points.slice(1)){
   const b=P(item.slice(-2))
   path.add(item.length===4?new T.QuadraticBezierCurve(a,P(item),b):new T.LineCurve(a,b));a=b
  }
  const length=path.getLength()
  return {length,stops,pos:s=>path.getPoint(Math.max(0,Math.min(1,s/length)))}
 }
 const trams=createTrams(T,grid,route,phase,cube,part)
 const eastStops=[[68,0,1],[276,0,0]]
 const east=route([[-300,-4.4],[-214,-4.4],[100,-4.4],[212,-6]],eastStops)
 const west=route([[210,7.3],[-180,7.3],[-200,8.25],[-220,8.25],[-297,9]],[[178,0,0],[403,0,8]])
 // Keep cars in the inner lane alongside the bus on Lenina.
 const avenue=route([[-300,-7.7],[-13,-7.7],[-1.35,-7.7,-1.35,-17],[-1.35,-305]],eastStops)
 const engels=route([[-300,-7.7],[-227,-7.7],[-220,-7.7,-220,-17],[-221,-125],[-220,-210],[-219,-325]],eastStops.slice(0,1))
 const north=route([[7,-305],[7,-6],[7,4.65,-4,4.65],[-187,4.65],[-200,5.6],[-215,5.6],[-296,6]],[[274,1,0],[505,0,8]])
 // Merge the bodywork into one vertex-coloured mesh per car style.
 const colors=[0xe7d9bb,0xb33e29,0x367383,0xf3ae35,0x526074,0xe9ebea,0x743c41,0x2d4048]
 function bodywork(color,index){
  const positions=[],rgb=[],normals=[]
  const box=cube.toNonIndexed(),tire=new T.CylinderGeometry(.345,.345,.25,12).rotateX(pi/2).toNonIndexed()
  function add(x,y,z,w,h,d,c,geo=box){
   let a=geo.attributes,col=paint(c)
   for(let i=0;i<a.position.count;i++){
    positions.push(x+w*a.position.getX(i),y+h*a.position.getY(i),z+d*a.position.getZ(i))
    normals.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));rgb.push(col.r,col.g,col.b)
   }
  }
  const wagon=index%3===0,roof=wagon?1.79:1.6
  add(0,.88,0,4.26,.72,1.87,color)
  add(-.24,1.23,0,wagon?3.48:2.86,.28,1.77,color)
  add(-.28,1.46,0,wagon?3.32:2.63,roof-1.28,1.7,0x304b60)
  add(-.28,roof,0,wagon?3.22:2.45,.12,1.69,color)
  add(0,.58,0,4.32,.16,1.89,0x29323a)
  for(const side of [-1,1]){
   add(-.22,1.48,.86*side,.115,roof-.99,.052,color)
   add(2.14,1,.62*side,.062,.22,.46,0xfff1b1)
   add(-2.14,1,.61*side,.055,.24,.46,0xab2822)
   for(const axle of [-1.34,1.34])add(axle,.53,side*.88,1,1,1,0x1e252c,tire)
  }
  const g=new T.BufferGeometry()
  for(const [name,arr] of [['position',positions],['normal',normals],['color',rgb]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3))
  return g
 }
 const lights=headlights(T)
 const styles=colors.map(bodywork),carMat=new T.MeshLambertMaterial({vertexColors:true})
 const brake=lit(0xff3521),shade=new T.MeshBasicMaterial({color:0x151927,transparent:true,opacity:.37,depthWrite:false})
 let serial=0,time=0
 const lanes=[{path:east,period:4.7},{path:west,period:5.2},{path:avenue,period:4.5},{path:north,period:4.4}]
 function spawn(lane){
  const id=serial++,path=lane.path===avenue&&lane.count%3===0?engels:lane.path
  const mesh=new T.Mesh(styles[(id*5+lane.count)%8],carMat);grid.add(mesh)
  const beam=lights.attach(mesh,cube,part)
  const brakes=[-1,1].map(s=>part(mesh,cube,brake,-2.18,1,s*.61,.04,.24,.45))
  part(mesh,cube,shade,.14,.192,.12,4.48,.012,2.04)
  lane.cars.push({path,mesh,brakes,beam,s:0,v:9,max:9+(id%5)*.51})
 }
 for(const lane of lanes){lane.count=0;lane.cars=[];lane.wait=lanes.indexOf(lane)*.94}
 function update(dt,display=true){
  time+=dt
  trams.update(dt,time,display)
  for(const {lights,axis,shift} of signals){
   const t=phase(time,axis,shift),on=t<10?2:t<12?1:0
   lights.forEach((lamp,i)=>lamp.material=i===on||i===3?lenses[on]:off)
  }
  for(const lane of lanes){
   lane.wait-=dt
   if(lane.wait<=0&&(!lane.cars.length||lane.cars[lane.cars.length-1].s>14)){
    spawn(lane);lane.count++;lane.wait=lane.period+.9*Math.sin(lane.count*17)
   }
   const ahead=[]
   for(const c of lane.cars){
    let gap=Infinity
    for(const [stop,axis,shift] of c.path.stops){
     const dist=stop-c.s,t=phase(time,axis,shift)
     if(dist>-.001&&t>=10&&(t>=12||dist>c.v*1.05||c.v<.1))gap=Math.min(gap,Math.max(0,dist))
    }
    let clearance=9
    for(const leader of ahead)if(c.path===leader.path||Math.min(c.s,leader.s)<83){
     gap=Math.min(gap,Math.max(0,leader.s-c.s-6.3))
     clearance=Math.min(clearance,Math.max(.1,leader.s-c.s-4.32))
    }
    const speed=Math.min(c.max,Math.sqrt(7*gap),gap*2.7)
    const stopping=speed<c.v-.2||speed<.5
    c.v=Math.min(c.v+dt*2.8,speed)
    c.s+=Math.min(gap,c.v*dt)
    if(display){
     const pos=c.path.pos(c.s),dir=c.path.pos(c.s+.45).sub(c.path.pos(c.s-.45))
     c.mesh.position.set(pos.x,0,-pos.y);c.mesh.rotation.y=Math.atan2(dir.y,dir.x)
     c.beam.scale.x=clearance
     c.beam.position.x=2.15+clearance/2
     c.brakes.forEach(m=>m.visible=stopping)
    }
    ahead.push(c)
   }
   lane.cars=lane.cars.filter(c=>{
    if(c.s<c.path.length)return true
    grid.remove(c.mesh);return false
   })
  }
 }
 for(let i=0;i<1440;i++)update(1/20,false)
 update(0)
 update.setLights=level=>{lights.setLevel(level);trams.setLights(level)}
 inspect?.({update,trams,lanes,phase,getTime:()=>time})
 return update
}
