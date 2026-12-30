import {outside} from './oktavaInterior.js'

export function snowFriends(){
 return [27,35].map((s,i)=>({...outside(85.6-s,26),snowFriend:true,hidden:true,
  heading:i?2.58:-.56,coat:i?0x4386be:0xd54d38,scarf:0xffcb65,hat:0x253342,
  legs:0x283241,skin:0xe9b58e,height:.87,phase:0,pace:0,step(){}}))
}

export function canThrow(p){
 return !!p.winter&&!p.map&&!p.interior&&!p.driving&&!p.jumpHeight&&!p.elevation
}

// The ball passes chest height at the chosen range, then falls to the paving.
export function flight(p,r,range){
 const speed=8+range*.42,up=4.9*range/speed-.22*speed/range
 const end=(up+Math.sqrt(up*up+19.6*1.35))/9.8
 const vx=-Math.sin(r)*speed,vy=Math.cos(r)*speed
 const {x,y}=p
 return {end,at:t=>({x:x+t*vx,y:y+t*vy,h:1.55+t*(up-4.9*t)})}
}

// Cache nearby triangles for an exchange. Use actual surfaces, including windows,
// instead of the wider walking barriers around the buildings.
function scenery(T,city){
 let center,faces=[]
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),ray=new T.Ray(),hit=a.clone()
 function collect(p){
  center={x:p.x,y:p.y}
  faces=[]
  city.updateMatrixWorld(true)
  const bounds=new T.Box3(),area=new T.Box3(new T.Vector3(p.x-24,.22,-p.y-24),new T.Vector3(p.x+24,5,-p.y+24))
  city.traverseVisible(mesh=>{
   if(!mesh.isMesh||mesh.isInstancedMesh)return
   const {attributes:{position:v},index}=mesh.geometry
   if(!v)return
   if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
   if(!bounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld).intersectsBox(area))return
   const read=(point,i)=>point.fromBufferAttribute(v,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld)
   for(let i=0;i<(index?.count??v.count);i+=3){
    read(a,i);read(b,i+1);read(c,i+2)
    if(Math.min(a.y,b.y,c.y)>5||Math.max(a.y,b.y,c.y)<.22||
       Math.min(a.x,b.x,c.x)>p.x+24||Math.max(a.x,b.x,c.x)<p.x-24||
       Math.min(a.z,b.z,c.z)>-p.y+24||Math.max(a.z,b.z,c.z)<-p.y-24)continue
    faces.push(a.clone(),b.clone(),c.clone())
   }
  })
 }
 function prepare(p){
  if(!center||Math.hypot(p.x-center.x,p.y-center.y)>7)collect(p)
 }
 function trace(shot){
  const p=shot.at(0)
  prepare(p)
  ray.origin.set(p.x,p.h,-p.y)
  for(let k=1;k<=10;k++){
   const q=shot.at(k*shot.end/10)
   ray.direction.set(q.x,q.h,-q.y).sub(ray.origin)
   const size=ray.direction.length()
   ray.direction.normalize()
   let nearest=size,normal
   for(let j=0;j<faces.length;j+=3){
    if(!ray.intersectTriangle(faces[j],faces[j+1],faces[j+2],false,hit))continue
    const d=hit.distanceTo(ray.origin)
    if(d>nearest)continue
    nearest=d
    normal=T.Triangle.getNormal(faces[j],faces[j+1],faces[j+2],new T.Vector3())
    if(normal.dot(ray.direction)>0)normal.negate()
   }
   if(normal){
    shot.end*=(k-1+nearest/size)/10
    shot.normal=normal
    return
   }
   ray.origin.set(q.x,q.h,-q.y)
  }
 }
 return {trace,prepare}
}

export function snowballs(T,{scene,camera},city,state,people,friends,snowman){
 const {trace,prepare}=scenery(T,city)
 const button=document.querySelector('#snowThrow'),hint=document.querySelector('#snowHint')
 const bubble=document.querySelector('#snowReply'),screen=new T.Vector3()
 const balls=[],flakes=[],marks=[],replies=new Map()
 const group=new T.Group()
 scene.add(group)
 const snow=new T.MeshBasicMaterial({color:0xf5fbff})
 const sphere=new T.IcosahedronGeometry(1,1),spot=new T.CircleGeometry(.24,10)
 function mesh(size,geometry=sphere,material=snow){
  const m=new T.Mesh(geometry,material)
  m.scale.setScalar(size)
  group.add(m)
  return m
 }
 const readyBall=mesh(.145)
 const guide=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xffd26c,depthTest:false,transparent:true}),24)
 guide.frustumCulled=false
 guide.renderOrder=998
 const matrix=new T.Matrix4()
 group.add(guide)
 guide.visible=readyBall.visible=false
 let lastX=Infinity,lastY=Infinity,onSnow=false
 function snowUnderfoot(exact=false){
  const distance=Math.hypot(state.x-lastX,state.y-lastY)
  if(distance>0&&(exact||distance>=.28)){
   lastX=state.x;lastY=state.y
   onSnow=state.snowHeight(lastX,-lastY)!==undefined
  }
  return onSnow
 }
 let held=false,charge=0,delay=3,turn=0,speaker,time=0,enabled=false
 function cancel(){held=false;charge=0;state.scoop=0;guide.visible=readyBall.visible=false}
 function say(who,line){
  speaker=who;time=1.8;bubble.textContent=line
 }
 function launch(owner,r,range){
  const shot=flight(owner,r,range)
  trace(shot)
  owner.toss=.36
  balls.push({owner,shot,t:0,body:mesh(.145),checked:new Set()})
  state.sound?.('snowThrow')
 }
 function release(){
  if(held&&enabled&&canThrow(state)&&charge>=.34&&!document.querySelector('dialog[open]'))launch(state,state.r,reach())
  cancel()
 }
 const reach=()=>Math.min(11,3+Math.max(0,charge-.34)*7)
 window.addEventListener('keydown',e=>{
  if(e.code==='KeyG'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&enabled&&snowUnderfoot(true))held=true
 })
 window.addEventListener('keyup',e=>{if(e.code==='KeyG')release()})
 window.addEventListener('blur',cancel)
 button.onpointerdown=e=>{if(enabled&&snowUnderfoot(true)){button.setPointerCapture(e.pointerId);held=true}}
 button.onpointerup=release
 button.onpointercancel=cancel
 function impact(body,normal){
  state.sound?.('snowHit')
  for(let i=0;i<11;i++){
   const bit=mesh(.035+Math.random()*.04)
   bit.position.copy(body.position)
   flakes.push({bit,v:new T.Vector3(Math.random()*5-2.5,Math.random()*3,Math.random()*5-2.5),life:.4})
  }
  if(normal&&Math.abs(normal.y)<.4){
   const mark=mesh(1,spot,new T.MeshStandardMaterial({
    color:new T.Color(0xcbdde9).convertSRGBToLinear(),roughness:1,transparent:true,depthWrite:false
   }))
   mark.receiveShadow=true
   mark.position.copy(body.position).addScaledVector(normal,.025)
   mark.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal)
   marks.push({mark,life:8})
  }
  group.remove(body)
 }
 function react(p,owner){
  p.shake=.52
  if(p===state){say(p,'Попали!');return}
  if(owner!==state)return
  if(p.snowFriend||(!p.pack&&!p.bike&&!p.seated&&Math.random()<.32)){
   say(p,'Ну держись!')
   replies.set(p,.85)
  }else if(Math.random()<.75)say(p,['Эй! Ты чего?!','А за шиворот-то зачем?','Ух, бодрит!','Только не в капюшон!'][Math.floor(Math.random()*4)])
 }
 const actors=[...people,state]
 function updateBall(ball,dt){
  const {shot,owner,body,checked}=ball
  const stop=Math.min(ball.t+dt,shot.end)
  while(ball.t<stop){
   ball.t=Math.min(stop,ball.t+.016)
   const q=shot.at(ball.t)
   body.position.set(q.x,q.h,-q.y)
   if(owner===state&&snowman?.intact&&!snowman.hidden){
    const dx=q.x-snowman.x,dy=q.y-snowman.y
    if([[.61,.64],[1.31,.48],[1.96,.39]].some(([h,r])=>dx*dx+dy*dy+(q.h-h)**2<=(r+.145)**2)){
     const start=shot.at(0)
     impact(body)
     say(snowman,snowman.hit(Math.hypot(start.x-snowman.x,start.y-snowman.y)))
     return true
    }
   }
   for(const p of actors){
    if(p===owner||p.hidden||p.elevation>1)continue
    const distance=Math.hypot(p.x-q.x,p.y-q.y)
    if(distance>1.45)continue
    if(p.pack&&!checked.has(p)){
     checked.add(p)
     if(Math.random()<.68){p.dodge=.43;if(owner===state)say(p,'У меня заказ!')}
    }
    const base=(p.jumpHeight||0)+(p.elevation||0)
    if(distance>.54||p.dodge>0||q.h<base||q.h>base+(p.seated?1.55:2.17))continue
    impact(body)
    react(p,owner)
    return true
   }
  }
  if(ball.t>=shot.end){impact(body,shot.normal);return true}
  return false
 }
 function respond(p,target){
  const dx=target.x-p.x,dy=target.y-p.y,d=Math.hypot(dx,dy)
  if(p.hidden||d>12||d<1)return
  const r=Math.atan2(-dx,dy)
  p.heading=r+Math.PI
  launch(p,r,d)
 }
 return function update(dt,opening=false){
  const winter=state.winter&&!state.interior&&!opening
  for(const p of friends)p.hidden=!winter
  group.visible=!!winter&&!state.map
  enabled=!opening&&canThrow(state)&&!document.querySelector('dialog[open]')
  // A finished snowball can be carried off the snow while the button stays down.
  if(enabled&&charge<.34)enabled=snowUnderfoot(held)
  if(button.hidden===enabled)button.hidden=hint.hidden=!enabled
  if(!bubble.hidden)bubble.hidden=true
  if(!enabled)cancel()
  if(!winter&&!balls.length&&!marks.length&&!flakes.length&&!replies.size&&!state.toss&&!state.shake)return
  for(const p of actors){
   if(p.toss>0)p.toss=Math.max(0,p.toss-dt)
   if(p.shake>0)p.shake=Math.max(0,p.shake-dt)
   if(p.dodge>0)p.dodge=Math.max(0,p.dodge-dt)
  }
  if(held){
   charge+=dt
   state.heading=Math.PI+state.r
   state.scoop=Math.sin(Math.PI*Math.min(1,charge/.42))
   if(charge>=.12)prepare(state)
   guide.visible=readyBall.visible=charge>=.34
   const r=state.heading
   readyBall.position.set(state.x+.36*Math.cos(r)+.14*Math.sin(r),.73,-state.y-.36*Math.sin(r)+.14*Math.cos(r))
   const path=flight(state,state.r,reach())
   for(let i=0;i<guide.count;i++){
    const q=path.at((i+1)*path.end/guide.count)
    const s=i===guide.count-1?.13:.049
    guide.setMatrixAt(i,matrix.makeScale(s,s,s).setPosition(q.x,q.h,-q.y))
   }
   guide.instanceMatrix.needsUpdate=true
  }
  if(!winter||state.map||state.driving){
   replies.clear();time=0
   for(const b of balls)group.remove(b.body)
   balls.length=0
  }else if(!document.querySelector('dialog[open]')){
   for(const [p,t] of replies){
    if(t>dt)replies.set(p,t-dt)
    else{replies.delete(p);respond(p,state)}
   }
   if(Math.hypot(state.x-friends[0].x,state.y-friends[0].y)<22&&(delay-=dt)<=0){
    respond(friends[turn],friends[1-turn])
    turn=1-turn;delay=3+Math.random()*5
   }
   for(let i=balls.length-1;i>=0;i--)if(updateBall(balls[i],dt))balls.splice(i,1)
   if((time-=dt)>0&&!speaker.hidden){
    camera.updateMatrixWorld()
    screen.set(speaker.x,2.85,-speaker.y).project(camera)
    bubble.style.left=(screen.x+1)*50+'%'
    bubble.style.top=(1-screen.y)*50+'%'
    bubble.hidden=false
   }
  }
  for(let i=flakes.length-1;i>=0;i--){
   const f=flakes[i]
   f.v.y-=10*dt;f.bit.position.addScaledVector(f.v,dt)
   if((f.life-=dt)<=0){group.remove(f.bit);flakes.splice(i,1)}
  }
  for(let i=marks.length-1;i>=0;i--){
   const m=marks[i]
   m.mark.material.opacity=Math.min(1,m.life-=dt)
   if(m.life<=0){group.remove(m.mark);m.mark.material.dispose();marks.splice(i,1)}
  }
 }
}
