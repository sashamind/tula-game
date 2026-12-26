// Merge the exposed eaves into one draw call. Shared edges cancel even on
// pitched roofs where Blender duplicates vertices for each face normal.
export function roofEdges(T,city){
 const edges=new Map()
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const u=new T.Vector3(),v=new T.Vector3()
 const key=p=>Math.round(p.x*100)+','+Math.round(p.y*100)+','+Math.round(p.z*100)
 function edge(p,q){
  if(p.distanceToSquared(q)<16||Math.abs(p.y-q.y)>.15)return
  const i=key(p),j=key(q),id=i<j?i+'|'+j:j+'|'+i
  if(edges.has(id))edges.set(id,null)
  else edges.set(id,[p.clone(),q.clone()])
 }
 city.updateMatrixWorld(true)
 city.traverse(o=>{
  if(!o.isMesh||!o.visible||o.name.includes('Навес'))return
  const {attributes:{position},index}=o.geometry
  const read=(point,i)=>point.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld)
  for(let i=0,n=index?index.count:position.count;i<n;i+=3){
   read(a,i)
   if(a.y<4)continue
   read(b,i+1);read(c,i+2)
   if(b.y<4||c.y<4)continue
   u.subVectors(b,a).cross(v.subVectors(c,a))
   if(Math.abs(u.y)<.8*u.length()||Math.abs(u.y)<.001)continue
   edge(a,b);edge(b,c);edge(c,a)
  }
 })
 return [...edges.values()].filter(Boolean)
}

export function roofTrim(T,scene,city){
 const vertices=[]
 for(const [a,b] of roofEdges(T,city)){
  const scale=.105/a.distanceTo(b),dx=(b.z-a.z)*scale,dz=(a.x-b.x)*scale
  const point=(p,s)=>vertices.push(p.x+s*dx,p.y+.045,p.z+s*dz)
  point(a,1);point(b,1);point(b,-1)
  point(a,1);point(b,-1);point(a,-1)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.computeVertexNormals()
 const trim=new T.Mesh(geometry,new T.MeshLambertMaterial({
  color:new T.Color(0x52667c).convertSRGBToLinear(),side:T.DoubleSide
 }))
 trim.visible=false
 trim.receiveShadow=true
 scene.add(trim)
 return trim
}
