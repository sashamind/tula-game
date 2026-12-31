import {blockPoint,east,north} from '../world/navigation.js'

// Local X points east along Sovetskaya, local Z south towards the player.
export function winterSquare(T){
 const group=new T.Group(),[x,y]=blockPoint(14,-74)
 group.name='Площадь Ленина · зимний городок'
 group.position.set(x,.18,-y)
 group.rotation.y=-Math.atan2(north,east)
 const {add,finish,tau,solid,lit}=decorations(T,group)
 const gold=0xffdb83,white=0xfff9d9,blue=0x245484
 const box=(x,h,z,w,height,d,c,light=false)=>add(new T.BoxGeometry(w,height,d),c,x,h,z,light)
 const bulb=(x,h,z,r,c)=>add(new T.OctahedronGeometry(r),c,x,h,z,true)
 const ring=(r,h,c)=>add(new T.TorusGeometry(r,.105,4,64).rotateX(Math.PI/2),c,0,h,0,true)
 add(new T.CylinderGeometry(5,5.4,1.8,24),blue,0,.9,0)
 ring(5.2,1.3,gold)
 for(let i=0;i<6;i++){
  const r=6.6-i*.94,h=1.5+i*3.1
  add(new T.ConeGeometry(r,7,16),i%2?0x218366:0x14614d,0,h+3.5,0)
  add(new T.ConeGeometry(r*.63,4.6,16),0xe6f5ff,0,h+4.9,0)
  for(let j=0;j<Math.ceil(r*6);j++){
   const a=j*tau/Math.ceil(r*6)+i,b=.65+.4*Math.sin(5*a),d=r*(1-b/7)
   bulb(d*Math.cos(a),h+b,d*Math.sin(a),j%2?.24:.5,[0xff434f,gold,0x66ccff,white][j%4])
  }
 }
 for(let i=0;i<4;i++)add(new T.OctahedronGeometry(1).scale(.52,1.95,.52).rotateZ(i*Math.PI/4),white,0,24.5,0,true)
 ring(16,10,gold)
 for(let i=0;i<48;i++){
  const a=i*tau/48
  const points=Array.from({length:10},(_,j)=>{
   const t=j/9
   return new T.Vector3(16*t*Math.cos(a),23-13*t-3*Math.sin(Math.PI*t),16*t*Math.sin(a))
  })
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points),10,.06,3),i%3?gold:white,0,0,0,true)
 }
 for(let i=0;i<12;i++){
  const a=i*tau/12
  const arch=new T.TorusGeometry(4,.18,5,24,Math.PI)
  add(arch,gold,15.46*Math.sin(a),5,15.46*Math.cos(a),true,a)
  const b=a+tau/24,X=16*Math.sin(b),Z=16*Math.cos(b)
  box(X,5,Z,.32,10,.32,white,true)
  box(X,.4,Z,1.4,.8,1.4,blue)
  bulb(X,10,Z,.55,white)
 }
 // Shift the tree and its illuminated arches east before adding the rinks.
 for(const batch of [solid,lit]){
  for(let i=0;i<batch.length;i+=6)batch[i]+=11
 }
 function rink(z,w,d){
  const path=new T.Shape(),u=w/2,v=d/2,r=4
  path.moveTo(-u+r,-v)
  path.lineTo(u-r,-v);path.quadraticCurveTo(u,-v,u,-v+r)
  path.lineTo(u,v-r);path.quadraticCurveTo(u,v,u-r,v)
  path.lineTo(-u+r,v);path.quadraticCurveTo(-u,v,-u,v-r)
  path.lineTo(-u,-v+r);path.quadraticCurveTo(-u,-v,-u+r,-v)
  add(new T.ShapeGeometry(path).rotateX(-Math.PI/2),0x94cfe6,18,.12,z,true)
  for(let j=0;j<(d>20?11:4);j++){
   const X=18+Math.sin(j*2.4)*(u-5),Z=z+((j*7%11)/10-.5)*(d-8)
   const trace=new T.TorusGeometry(3+j%3,.058,3,22,Math.PI*1.3)
   trace.scale(1,.52,1).rotateX(-Math.PI/2)
   add(trace,0xc0e6f4,X,.15,Z,true,j)
   const coat=[0xc43542,0x245484,0xe89c36,0x256064][j%4]
   for(const side of [-1,1]){
    box(X+side*.19,.53,Z+side*.16,.23,.8,.24,0x22334b,true)
    box(X+side*.42,1.14,Z,.43,.18,.21,coat,true)
   }
   box(X,1.13,Z,.65,.76,.53,coat,true)
   bulb(X,1.72,Z,.32,0xffcfab)
   bulb(X,1.93,Z,.31,coat)
  }
  const rail=path.getPoints(8)
  for(let i=1;i<rail.length;i++){
   const a=rail[i-1],b=rail[i],angle=Math.atan2(b.y-a.y,b.x-a.x)
   for(const [h,height,c] of [[.61,1.22,blue],[1.27,.14,white]]){
    add(new T.BoxGeometry(a.distanceTo(b)+.05,height,.35),c,18+(a.x+b.x)/2,h,z-(a.y+b.y)/2,true,angle)
   }
  }
  for(const side of [-1,1]){
   const X=18+side*(u+1)
   for(let j=0;j<3;j++){
    const Z=z+(j-1)*(v-3)
    box(X,2.4,Z,.23,4.8,.23,blue)
    bulb(X,5,Z,.65,white)
   }
  }
 }
 rink(-48,27,51)
 rink(-90,26,14)
 box(18,2,-78,25,4,7,blue)
 box(18,4.15,-78,26,.42,8,0xe8f5ff)
 for(let i=-4;i<=4;i++)box(18+i*2.6,2.2,-74.45,2,1.8,.1,gold,true)
 return finish()
}

function decorations(T,group){
 const solid=[],lit=[],tau=2*Math.PI
 // Batch static decorations by lighting model, including every bulb.
 function add(shape,color,x,h,z,light=false,angle=0){
  shape.rotateY(angle).translate(x,h,z)
  const c=new T.Color(color).convertSRGBToLinear(),p=shape.attributes.position
  const batch=light?lit:solid
  for(let i=0;i<(shape.index?.count??p.count);i++){
   const j=shape.index?shape.index.getX(i):i
   batch.push(p.getX(j),p.getY(j),p.getZ(j),c.r,c.g,c.b)
  }
 }
 return {add,tau,solid,lit,finish(){
   for(const data of [solid,lit]){
    const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(data),6)
    geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
    geo.setAttribute('color',new T.InterleavedBufferAttribute(buf,3,3))
    const Material=data===lit?T.MeshBasicMaterial:T.MeshLambertMaterial
    if(data===solid)geo.computeVertexNormals()
    group.add(new T.Mesh(geo,new Material({vertexColors:true})))
   }
   return group
 }}
}

export const treeSpot=blockPoint(54.3,220.5)
export function courtyardTree(T){
 const tree=new T.Group()
 tree.name='Учётный · ёлка во Дворе'
 tree.position.set(treeSpot[0],.17,-treeSpot[1])
 tree.rotation.y=-Math.atan2(north,east)
 const {add,finish,tau}=decorations(T,tree)
 const snow=0xdde8f1
 for(let i=0;i<12;i++){
  const a=i*tau/12,h=.5+.045*Math.sin(i*4)
  add(new T.BoxGeometry(.21,h,.08),i%2?0xa35e40:0x87432e,.37*Math.sin(a),h/2,.37*Math.cos(a),false,a)
 }
 add(new T.CylinderGeometry(.42,.4,.075,12),snow,0,.51,0)
 add(new T.CylinderGeometry(.055,.105,2.4,8),0x5e3b27,0,1.58,0)
 for(let i=0;i<7;i++){
  const r=.83-i*.096,y=.75+i*.32
  add(new T.ConeGeometry(r,.83,11),i%2?0x22543c:0x1c4938,0,y+.34,0,false,i)
  for(let j=0;j<11;j++){
   const a=j*tau/11+i,x=Math.sin(a)*r,z=Math.cos(a)*r
   const branch=new T.ConeGeometry(.21*r,.84*r,5).rotateX(1.95)
   add(branch,[0x346549,0x245d41,0x43734c][(i+j)%3],x*.68,y+.05,z*.68,false,a)
   if((j+2*i)%4===0)add(new T.IcosahedronGeometry(.15).scale(r,.27,r*1.6),snow,x*.69,y+.19*r,z*.69,false,a)
   if(j%3===0)add(new T.IcosahedronGeometry(.077),[0xcf3930,0xffb54a,0xd3e0e8][(i+j/3)%3],x*.96,y+.04,z*.96)
  }
  for(let j=0;j<22-i*2;j++){
   const a=tau*j/(22-i*2)+i,radius=r*.94+.02
   add(new T.OctahedronGeometry(.032),j%3?0xffdd85:0xfff6d8,radius*Math.sin(a),y+.08+.08*Math.sin(3*a),radius*Math.cos(a),true)
  }
 }
 return finish()
}
