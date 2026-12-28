import {blockPoint,blocked,ground,east,north} from '../world/navigation.js'
import walls from '../walls.json' with {type:'json'}
import {headlights} from './headlights.js'

const [homeX,homeY]=blockPoint(89,243.76)
const homeAngle=Math.atan2(-north,east)
const width=.99,length=2.19
function offset(car,side,along){
 const s=Math.sin(car.angle),c=Math.cos(car.angle)
 return [car.x+c*side+s*along,car.y+s*side-c*along]
}
function overlaps(car,x,y,margin){
 const s=Math.sin(car.angle),c=Math.cos(car.angle),dx=x-car.x,dy=y-car.y
 return Math.abs(dx*c+dy*s)<width+margin&&Math.abs(dx*s-dy*c)<length+margin
}
// Clip nearby wall segments against the body, including narrow rails between wheels.
const edges=[]
for(const poly of walls)for(let i=1;i<poly.length;i++){
 const [x,y]=poly[i-1],[a,b]=poly[i]
 edges.push({x,y,a,b,minX:Math.min(x,a)-2.5,maxX:Math.max(x,a)+2.5,minY:Math.min(y,b)-2.5,maxY:Math.max(y,b)+2.5})
}
function clear(car,people,previous){
 const {x,y,angle}=car,s=Math.sin(angle),c=Math.cos(angle)
 for(const e of edges){
  if(x<e.minX||x>e.maxX||y<e.minY||y>e.maxY)continue
  const u=(e.x-x)*c+(e.y-y)*s,v=(e.x-x)*s-(e.y-y)*c
  const a=(e.a-x)*c+(e.b-y)*s,b=(e.a-x)*s-(e.b-y)*c
  if(Math.min(u,a)>width||Math.max(u,a)<-width||Math.min(v,b)>length||Math.max(v,b)<-length)continue
  if(Math.abs(u*b-v*a)<=width*Math.abs(b-v)+length*Math.abs(a-u))return false
 }
 for(const side of [-width,width])for(const end of [-length,length]){
  const pos=offset(car,side,end)
  if(blocked(...pos)||ground(...pos)!==0)return false
 }
 for(const p of people){
  if(p.hidden||Math.abs(p.x-x)>4||Math.abs(p.y-y)>4)continue
  const margin=p.bike ? .85 : .45
  if(overlaps(car,p.x,p.y,margin)&&(!overlaps(previous,p.x,p.y,margin)||
    Math.hypot(p.x-x,p.y-y)<Math.hypot(p.x-previous.x,p.y-previous.y)))return false
 }
 return true
}

export function driving(state,people){
 const car={x:homeX,y:homeY,angle:homeAngle,speed:0,slip:0}
 const point={x:homeX,y:homeY,title:'Сесть за руль',radius:1.9,elevation:0,travel:toggle,
  available({x,y,jumpHeight}){
   const dx=x-car.x,dy=y-car.y,c=Math.cos(car.angle),s=Math.sin(car.angle)
   const side=Math.abs(dx*c+dy*s)
   return !jumpHeight&&side>=1&&side<=1.47&&Math.abs(dx*s-dy*c)<=1.1
  }}
 const obstacles=[-1.23,0,1.23].map(along=>({along,collisionRadius:1.32}))
 function sync(){
  point.x=car.x;point.y=car.y
  for(const p of obstacles)[p.x,p.y]=offset(car,0,p.along)
 }
 sync()
 let zoom,pitch,steer=0
 function exitSpot(){
  for(const along of [.35,-.65,1,-1])for(const side of [1.4,-1.4]){
   const [x,y]=offset(car,side,along)
   if(!blocked(x,y)&&ground(x,y)===0&&!people.some(p=>!p.hidden&&Math.hypot(x-p.x,y-p.y)<(p.collisionRadius??.92)))return {x,y}
  }
 }
 function toggle(){
  if(state.map||state.interior||state.jumpHeight)return
  if(state.driving){
   if(Math.abs(car.speed)>.25)return
   const spot=exitSpot()
   if(!spot)return
   Object.assign(state,spot,{driving:false,visible:true,w:zoom,pitch})
   point.title='Сесть за руль'
   car.speed=car.slip=steer=0
   sync()
  }else{
   if(!point.available(state))return
   zoom=state.w;pitch=state.pitch
   Object.assign(state,{driving:true,visible:false,x:car.x,y:car.y,heading:car.angle,
    r:car.angle+Math.PI,w:29,pitch:1.33,elevation:0,manual:0,course:null})
  }
  Object.assign(state,{keys:{},brake:false,stick:null,moving:false,footfall:false,running:false,jumpRequested:false})
  state.sound?.(state.driving?'carStart':'carDoor')
 }
 function step(dt,paused=false){
  const k=state.keys
  const brake=paused||state.map||k.Space||state.brake
  const gas=state.stick?.v??(Number(!!(k.KeyW||k.ArrowUp))-Number(!!(k.KeyS||k.ArrowDown)))
  const turn=state.stick?.u??(Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft)))
  steer+=(turn-steer)*(1-Math.exp(-9*dt))
  const target=brake?0:gas*(gas>0?14:5)
  const accel=brake?14:!target?4:target*car.speed<0?10:5
  car.speed+=Math.max(-accel*dt,Math.min(accel*dt,target-car.speed))
  // The rear tyres lose some lateral grip at speed and settle after steering.
  const speedFactor=Math.max(0,(Math.abs(car.speed)-3)/11)
  const drift=steer*speedFactor*(state.winter ? .23 : .09)
  car.slip+=(drift-car.slip)*(1-Math.exp(-dt*(speedFactor?5:12)))
  const n=Math.max(1,Math.ceil(Math.abs(car.speed)*dt/.18))
  const ds=car.speed*dt/n
  for(let i=0;i<n&&ds;i++){
   const angle=car.angle-steer*ds/(3.6+Math.abs(car.speed)*.27)
   const course=angle+car.slip
   const next={x:car.x+ds*Math.sin(course),y:car.y-ds*Math.cos(course),angle}
   if(!clear(next,people,car)){car.speed=car.slip=0;break}
   Object.assign(car,next)
  }
  state.x=car.x;state.y=car.y;state.heading=car.angle
  state.manual=Math.max(0,state.manual-dt)
  if(!state.manual&&!state.map&&car.speed){
   const delta=car.angle+Math.PI-state.r
   state.r+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*4))
  }
  car.braking=!!brake||gas*car.speed<0
  car.throttle=brake?0:Math.abs(gas)
  point.title=Math.abs(car.speed)>.25?'Остановитесь для выхода':exitSpot()?'Выйти из машины':'Нет места для выхода'
 }
 function preview(){
  const [x,y]=offset(car,-1.4,0)
  Object.assign(state,{x,y,r:homeAngle,pitch:1.04,w:20,elevation:0})
 }
 return {car,point,step,preview,obstacles}
}

export function carView(T,city,car){
 const body=city.getObjectByName('SecretCar')
 const pivot=new T.Group()
 city.add(pivot)
 pivot.add(body)
 body.position.set(-homeX,0,homeY)
 const lamps=new T.Group()
 pivot.add(lamps)
 lamps.rotation.y=-Math.PI/2+homeAngle
 const lights=headlights(T)
 lights.attach(lamps,new T.BoxGeometry(),(group,geometry,mat,x,y,z,w,h,d)=>{
  const mesh=new T.Mesh(geometry,mat)
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh)
  return mesh
 })
 const brakes=new T.MeshBasicMaterial({color:0xff2612})
 for(const side of [-1,1]){
  const lamp=new T.Mesh(new T.BoxGeometry(.08,.2,.44),brakes)
  lamp.position.set(-2.2,1,side*.62)
  lamps.add(lamp)
 }
 const hud=document.querySelector('#speed')
 const jump=document.querySelector('#jump')
 let active=false
 return state=>{
  pivot.position.set(car.x,0,-car.y)
  pivot.rotation.y=car.angle-homeAngle
  if(active!==!!state.driving){
   active=!!state.driving
   document.body.classList.toggle('driving',active)
   jump.textContent=active?'Тормоз':'Прыжок'
  }
  lights.setLevel(active?1:0)
  brakes.visible=active&&car.braking
  if(active)hud.textContent=Math.round(Math.abs(car.speed)*3.6)+' км/ч'+(car.speed<0?' · R':'')
 }
}
