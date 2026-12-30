import {tyreTracks} from './tyreTracks.js'
// The leading leg switches at each half-cycle in outfit.js.
export function landing({x,y,heading,tick,running}){
 const reach=running ? .49 : .39
 const side=Math.floor(tick/Math.PI)%2?-1:1
 const sin=Math.sin(heading),cos=Math.cos(heading)
 return {x:x+side*.178*cos+reach*sin,z:-y-side*.178*sin+reach*cos,angle:heading+side*.1}
}

export function printOpacity(age){
 const t=Math.max(0,Math.min(1,(8-age)/5))
 return .68*t*t*(3-2*t)
}

export function snowSurface(T,city,snow){
 // Only sample low surfaces on heel strikes or wheel movement.
 const surfaces=[]
 city.traverse(o=>{
  if(!o.isMesh||!o.material.name||!o.geometry.attributes.normal)return
  const bounds=new T.Box3().setFromObject(o)
  if(bounds.min.y<.3&&bounds.max.y>=0)surfaces.push({o,bounds})
 })
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.32)
 function snowHeight(x,z){
  ray.ray.origin.set(x,.31,z)
  const hits=[]
  for(const {o,bounds} of surfaces){
   if(ray.ray.intersectsBox(bounds))ray.intersectObject(o,false,hits)
  }
  const hit=hits.reduce((best,h)=>!best||h.distance<best.distance?h:best,null)
  if(!hit||!Object.hasOwn(snow,hit.object.material.name)||hit.object.material.name==='49babf')return
  return hit.point.y
 }
 return snowHeight
}

export function createFootprints(T,scene,city,snow){
 const snowHeight=snowSurface(T,city,snow)
 const tracks=tyreTracks(T,scene,snowHeight)
 const canvas=document.createElement('canvas')
 canvas.width=64;canvas.height=100
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white'
 ctx.shadowColor='white';ctx.shadowBlur=4
 for(const [y,rx,ry] of [[22,24,17],[43,22,14],[76,19,17]]){
  ctx.beginPath();ctx.ellipse(32,y,rx,ry,0,0,Math.PI*2);ctx.fill()
 }
 const map=new T.CanvasTexture(canvas)
 const sole=new T.PlaneGeometry(.42,.68).rotateX(-Math.PI/2)
 const pool=[]
 let index=0
 return (state,dt,winter)=>{
  tracks(state,dt,winter)
  state.snowHeight=snowHeight
  for(const p of pool){
   p.age+=dt
   p.mesh.visible=winter&&!state.map&&p.age<8
   if(p.mesh.visible)p.mesh.material.opacity=printOpacity(p.age)
  }
  if(!winter||!state.footfall||state.elevation!==0)return
  const {x,z,angle}=landing(state)
  const height=snowHeight(x,z)
  if(height===undefined)return
  // At 11 m/s and 3.2 m per stride, 36 slots cover the full fade.
  if(!pool[index]){
   const mesh=new T.Mesh(sole,new T.MeshBasicMaterial({
    map,color:0x172b44,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
   }))
   scene.add(mesh)
   pool.push({mesh,age:0})
  }
  const p=pool[index]
  index=(index+1)%36
  p.age=0
  p.mesh.visible=!state.map
  p.mesh.position.set(x,height+.012,z)
  p.mesh.rotation.y=angle+Math.PI
  p.mesh.material.opacity=printOpacity(0)
 }
}
