import {outside} from './oktavaInterior.js'

// Local origin at the foot of the facade. u follows the wall, v goes into the building.
function roof(name,origin,angle,height,bounds,fixtures){
 const c=Math.cos(angle),s=Math.sin(angle)
 const point=(u,v)=>({x:origin.x+c*u-s*v,y:origin.y+s*u+c*v})
 const base=point(0,-.96),landing=point(0,1.1)
 function blocked(x,y){
  const u=(x-origin.x)*c+(y-origin.y)*s,v=(y-origin.y)*c-(x-origin.x)*s
  const [left,right,back]=bounds
  return u<left||u>right||v<.55||v>back||fixtures.some(([a,b,w,d])=>Math.abs(u-a)<w+.32&&Math.abs(v-b)<d+.32)
 }
 return {name,origin,angle,height,base,landing,blocked,point}
}
export const roofs=[
 // oktava.py: corrugated roof, two skylights and the raised entrance fascia.
 roof('Каша',outside(25.96,34),Math.atan2(-.531251,.847215),8.29,[-15.1,6.9,19.4],
  [[-6,5.64,3,1.2],[-6,15.64,3,1.2],[-13.45,0,2.45,.35]]),
 // central.py: rear elevation, with four ventilation boxes along the centre.
 roof('Центральный переулок',{x:-181.0073,y:-43.46954},Math.atan2(-59.72358,-38.90484),17.72,[-34.9,34.9,24.5],
  [10,26,42,58].map(a=>[a-35.64,13.19,2,1.5]))
]
const near=(p,q,r)=>Math.hypot(p.x-q.x,p.y-q.y)<r
const bottom=2.84
export function ladderLabel(p){
 if(p.climbing)return p.climbing>0?'Подъём на крышу':'Спуск во двор'
 if(p.roof)return near(p,p.roof.landing,1.35)?'Прыжок · спуститься по лестнице':'Крыша · '+p.roof.name
 if(!p.interior&&!p.driving&&roofs.some(r=>near(p,r.base,1.6)))
  return p.effects?.raf>Date.now()||p.effects?.tonic>Date.now()?'Прыжок · ухватиться за лестницу':'Высоко… Выпить раф или эспрессо-тоник?'
}
export function catchLadder(p){
 if(p.interior||p.map||p.roof||p.jumpHeight+1.68<bottom||!p.coffeeJump)return
 const roof=roofs.find(r=>near(p,r.base,1.05))
 if(roof)Object.assign(p,{roof,climbing:1,elevation:p.jumpHeight,jumpHeight:0,jumpVelocity:0,course:null})
}
export function climb(p,dt){
 const r=p.roof
 if(!r)return false
 if(!p.climbing&&p.jumpRequested&&!p.jumpHeight&&!p.map&&near(p,r.landing,1.35))p.climbing=-1
 if(!p.climbing)return false
 // Step over the lip only once both feet have reached roof height.
 const end=r.height+1.6
 const progress=Math.max(0,Math.min(end,(p.ladderProgress??(p.climbing>0?p.elevation:end))+p.climbing*dt*3.1))
 p.ladderProgress=progress
 const z=Math.min(progress,r.height)
 const t=Math.max(0,(progress-r.height)/1.6)
 const reach=t*t*(3-2*t)
 const v=-.96+2.06*reach
 Object.assign(p,r.point(0,v),{elevation:z,heading:r.angle-Math.PI,tick:p.tick+dt*10,
  moving:true,running:false,footfall:false,jumpRequested:false})
 if(progress===end||progress===0){
  p.ladderProgress=null
  p.climbing=0
  if(!z)p.roof=null
 }
 return true
}

export function fireEscapes(T,scene){
 const boxes=[]
 for(const r of roofs){
  function bar(u,v,z,w,d,h){
   const {x,y}=r.point(u,v)
   boxes.push(new T.Matrix4().makeRotationY(r.angle).scale(new T.Vector3(w,h,d)).setPosition(x,z,-y))
  }
  for(const side of [-.43,.43]){
   const top=r.height+1.06
   bar(side,-.55,(bottom+top)/2,.075,.09,top-bottom+.1)
   bar(side,.01,top,.075,1.2,.085)
   bar(side,.56,r.height+.52,.075,.085,1.06)
   for(let z=bottom+.12;z<r.height;z+=1.75){
    bar(side,-.24,z,.065,.63,.07)
    bar(side,-.045,z,.18,.12,.26)
   }
  }
  const count=Math.ceil((r.height-bottom)/.32)
  for(let i=0;i<=count;i++)bar(0,-.55,bottom+i*(r.height-bottom)/count,.86,.075,.055)
  bar(0,0,r.height,.94,1.18,.08)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x303942,roughness:.72}),boxes.length)
 boxes.forEach((m,i)=>mesh.setMatrixAt(i,m))
 mesh.castShadow=mesh.receiveShadow=true
 mesh.frustumCulled=false
 scene.add(mesh)
}
