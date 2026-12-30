export function fittings(T,scene){
 // Each potential obstruction is batched as a whole, including its details.
 const sections=[]
 function section(bounds){
  const group=new T.Group()
  scene.add(group)
  const part={group,bounds,batches:[[],[],[]],opacity:1}
  sections.push(part)
  return part
 }
 const fixed=section(null)
 let active=fixed
 function box(x,y,z,w,d,h,c,kind=0,rot=0){
  active.batches[kind].push([x,z+h/2,-y,w,h,d,c,rot])
 }
 const light=(x,y,z,w,d,h,c=0xffedc4)=>box(x,y,z,w,d,h,c,1)
 const round=(x,y,z,w,h,c)=>box(x,y,z,w,w,h,c,2)
 function sign(text,x,y,z,w,h,bg=0x232933,angle=0,fg=0xfaf5e9){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=Math.round(1024*h/w)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,1024,canvas.height)
  ctx.fillStyle='#'+fg.toString(16).padStart(6,'0')
  ctx.font='bold '+Math.round(canvas.height*.56)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(text,512,canvas.height*.53,925)
  const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(x,z,-y);mesh.rotation.y=angle;active.group.add(mesh)
 }
 function finish(){
  const shapes=[new T.BoxGeometry(),new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,14)]
  for(const {group,batches} of sections)batches.forEach((batch,i)=>{
   if(!batch.length)return
   const geometry=shapes[i]
   const material=i===1?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
   const mesh=new T.InstancedMesh(geometry,material,batch.length),o=new T.Object3D()
   batch.forEach(([x,y,z,w,h,d,c,r],n)=>{
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=r;o.updateMatrix()
    mesh.setMatrixAt(n,o.matrix);mesh.setColorAt(n,new T.Color(c).convertSRGBToLinear())
   })
   mesh.frustumCulled=false;group.add(mesh)
  })
  const occluders=sections.filter(p=>p.bounds&&p.group.children.length)
  for(const {group} of occluders)for(const mesh of group.children)mesh.userData.base=mesh.material.opacity
  const ray=new T.Ray(),bounds=new T.Box3()
  let first=true
  return function fade({x,y,r,pitch,jumpHeight=0},dt,height){
   ray.origin.set(x,height(x,y)+jumpHeight+.88,-y)
   ray.direction.set(Math.sin(r)*Math.cos(pitch),Math.sin(pitch),Math.cos(r)*Math.cos(pitch))
   for(const part of occluders){
    const {group,bounds:[a,b,w,d,lo,hi]}=part
    const margin=part.hidden ? .84 : .54
    bounds.min.set(a-w/2-margin,lo-(lo>4?1.95:1.13),-b-d/2-margin)
    bounds.max.set(a+w/2+margin,hi+.62,-b+d/2+margin)
    // Ceiling fixtures on the camera side otherwise float across the room.
    const inFront=(a-x)*ray.direction.x+(y-b)*ray.direction.z
    part.hidden=ray.intersectsBox(bounds)||(lo>4&&inFront>(part.hidden?-.15:.12))
    if(part.walkableTop&&height(x,y)>=part.walkableTop-.3)part.hidden=false
   const target=part.hidden?0:1
    if(part.opacity===target)continue
    part.opacity=first?target:part.opacity+(target-part.opacity)*(1-Math.exp(-dt*17))
    if(Math.abs(part.opacity-target)<.015)part.opacity=target
    group.visible=part.opacity>0
    for(const mesh of group.children){
     const mat=mesh.material
     mat.opacity=mesh.userData.base*part.opacity
     mat.transparent=mat.opacity<1
     mat.depthWrite=!mat.transparent
    }
   }
   first=false
  }
 }
 return {box,light,round,sign,section,fixed,finish,use(part){active=part;return part}}
}
