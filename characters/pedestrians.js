import {blockPoint} from '../world/navigation.js'

// Sidewalk stretches in the same west/south grid as the buildings.
// Keep people on separate lanes where they pass each other.
export const routes=[
 [15.2,27,15.2,89],[14,45,14,86],[15.4,92,15.4,144],
 [14.2,102,14.2,175],[15,153,15,222],[13.8,186,13.8,240],
 [21,16,92,16],[57,17.4,105,17.4],[116,16,165,16],
 [122,17.6,159,17.6],[167,16.3,198,16.3],[175,17.6,194,17.6],
 [204,23,204,62],[204,73,204,145],[205,112,205,177],
 [169.6,79,169.6,119],[169.5,121,169.5,143],
 [143,25,143,39],[56.5,219,56.5,249],
 [79,128,79,155],[62,143,75,143],[83,143,98,143],
 [126,226,126,244],[133,211,133,227],[140,236,140,246]
]
export const stops=[
 [12,90],[10,93],[13.4,99],[14.5,35],[16,67],[15,124],
 [40,17],[83,16],[121,18.3],[135,18.5],[191,18.6],
 [205.4,30],[205.4,35],[204,86],[169.7,151],[145,46],[52,221],
 [68,144],[72,154],[94,138],[134,237],[131,220]
]

// Allow separation if a teleport or restored save starts inside another person.
export function approaches(person,x,y,a,b){
 if(person.hidden)return false
 const next=(a-person.x)**2+(b-person.y)**2
 return next<.92**2 && next<(x-person.x)**2+(y-person.y)**2
}

export function walker(route,random=Math.random){
 const [w,s,u,v]=route
 const [x,y]=blockPoint(w,s)
 const stationary=u===undefined
 const [a,b]=stationary?[x,y]:blockPoint(u,v)
 const length=Math.hypot(a-x,b-y)
 const angle=stationary?random()*Math.PI*2:Math.atan2(a-x,y-b)
 let direction=random()<.5?1:-1
 let progress=random(),pause=0,glance=0
 const speed=1.05+random()*.82
 const p={x,y,heading:angle+(direction<0?Math.PI:0),phase:random()*6,pace:0}
 p.step=(dt,player)=>{
  let distance=0
  if(stationary||pause>0){
   pause-=dt
   if(pause<=0&&stationary){pause=3+random()*8;glance=(random()-.5)*1.25}
  }else if(dt>0){
   let next=Math.max(0,Math.min(1,progress+direction*dt*speed/length))
   if(player&&player.elevation<1.6&&approaches(player,p.x,p.y,x+(a-x)*next,y+(b-y)*next)){
    next=progress
    direction*=-1
    pause=.55
   }
   distance=Math.abs(next-progress)*length
   progress=next
   if(distance&&(next===0||next===1)){
    direction*=-1
    pause=1+random()*5
   }else if(random()<dt*.035)pause=1+random()*3
  }
  const target=angle+(direction<0?Math.PI:0)+glance
  const diff=target-p.heading
  p.heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*5))
  p.x=x+(a-x)*progress
  p.y=y+(b-y)*progress
  p.phase+=distance*4.2
  p.pace+=((distance?1:0)-p.pace)*(1-Math.exp(-dt*12))
 }
 p.step(0)
 return p
}

export function createPedestrians(T,scene,guests=[]){
 const people=[...routes,...stops].map(route=>walker(route))
 people.push(...guests)
 const coats=[0xa54435,0x325755,0xde983c,0x515672,0x364055,0x915464,0x64794c,0xbca68c]
 const pants=[0x304562,0x343338,0x514539,0x46525b]
 const faces=[0xe7ab82,0xd18c60,0xf2c8a5,0xa96548]
 const hats=[0x52382a,0x282534,0xc97239,0xd8bc94,0x862d31]
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 // Two batches for all bodies and shoes, one for contact shadows.
 const cloth=new T.MeshStandardMaterial({roughness:.95})
 const round=new T.InstancedMesh(new T.SphereGeometry(.5,8,6),cloth,people.length*14)
 const box=new T.InstancedMesh(new T.BoxGeometry(),cloth,people.length*6)
 const shadow=new T.InstancedMesh(new T.CircleGeometry(.47,12).rotateX(-Math.PI/2),
  new T.MeshBasicMaterial({color:0x101524,transparent:true,opacity:.23,depthWrite:false}),people.length)
 for(const mesh of [round,box,shadow]){
  // r128 allocates colors using the current count, before batching starts.
  if(mesh!==shadow)mesh.setColorAt(0,new T.Color())
  mesh.frustumCulled=false
  mesh.receiveShadow=mesh!==shadow
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
 }
 const root=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4()
 const color=new T.Color()
 let building=true
 function put(mesh,tint,x,y,z,w,h,d,angle=0){
  part.position.set(x,y,z)
  part.rotation.x=angle
  part.scale.set(w,h,d)
  part.updateMatrix()
  const i=mesh.count++
  mesh.setMatrixAt(i,matrix.multiplyMatrices(root.matrix,part.matrix))
  if(building&&mesh!==shadow)mesh.setColorAt(i,color.setHex(tint).convertSRGBToLinear())
 }
 for(const p of people){
  if(guests.includes(p))continue
  Object.assign(p,{coat:pick(coats),legs:pick(pants),skin:pick(faces),hat:pick(hats),
   scarf:pick([0xe5bd73,0x6a3644,0x283142,0xdbcdb1]),height:.81+Math.random()*.16,
   long:Math.random()<.45,bag:Math.random()<.36})
 }
 function update(dt,player){
  round.count=box.count=shadow.count=0
  for(const p of people){
   p.step(dt,player)
   root.position.set(p.x,p.hidden?-1000:.17+(p.elevation||0),-p.y)
   root.rotation.y=p.heading
   root.scale.setScalar(p.height)
   root.updateMatrix()
   put(shadow,0,0,.005,0,1,1,.78)
   const swing=Math.sin(p.phase)*p.pace
   const bob=.055*Math.abs(swing)
   put(round,p.coat,0,1.24+bob,0,.83,1.04,.61)
   put(round,p.coat,0,(p.long?.86:1.04)+bob,0,.82,p.long?.71:.53,.61)
   put(round,p.scarf,0,1.64+bob,0,.68,.26,.61)
   put(round,p.skin,0,1.94+bob,.045,.58,.64,.59)
   put(round,p.hat,0,2.1+bob,-.035,.64,.47,.65)
   put(round,p.hat,0,2.04+bob,-.02,.68,.19,.68)
   if(p.bag)put(box,p.scarf,0,1.25+bob,-.33,.55,.64,.25)
   for(const side of [-1,1]){
    const f=side*swing, lift=Math.max(0,side*Math.cos(p.phase))*p.pace*.14
    put(round,p.coat,side*.403,1.27+bob,-f*.16,.275,.8,.31,f*.45)
    put(round,p.skin,side*.417,.88+bob,-f*.32,.19,.21,.21)
    put(round,p.legs,side*.17,.57+lift,0,.335,1,.34,-f*.57)
    put(box,0x292a30,side*.17,.11+lift,.065+f*.245,.30,.21,.48)
   }
  }
  for(const mesh of [round,box,shadow])mesh.instanceMatrix.needsUpdate=true
  building=false
 }
 update(0)
 update.people=people
 return update
}
