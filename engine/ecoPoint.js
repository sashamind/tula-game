import {outside} from './oktavaInterior.js'
import {ecoPoint} from '../world/navigation.js'

export function buildEcoPoint(T,scene){
 const {s,d,width,depth}=ecoPoint
 const {x,y}=outside(85.6-s,d)
 const group=new T.Group()
 group.position.set(x,.18,-y)
 group.rotation.y=Math.atan2(.531251,-.847215)
 scene.add(group)
 const black='#19171b',pink='#ed739c',yellow='#ffbd19',orange='#ef8220',red='#dc3034',aqua='#00aaa7',white='#fff7ee'
 function paint(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const ctx=c.getContext('2d')
  function rect(color,...args){ctx.fillStyle=color;ctx.fillRect(...args)}
  function circle(color,x,y,r){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
  function path(color,data){ctx.fillStyle=color;ctx.fill(new Path2D(data))}
  rect(black,0,0,w,h)
  draw(ctx,rect,circle,path)
  const map=new T.CanvasTexture(c)
  map.encoding=T.sRGBEncoding
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.85})
 }
 const front=paint(1200,520,(c,rect,circle,path)=>{
  path('#94c91b','M0 0 H277 Q618 34 473 343 Q411 465 0 461Z')
  path(aqua,'M0 86H253L332 136 247 277 303 310 398 150 489 309H695V352H465L398 234 317 377 197 289 275 151 237 128H0Z')
  circle(white,191,110,66);circle(pink,218,120,56)
  path('#ce4169','M214 50 Q140 100 180 173 Q242 150 214 50M446 303L491 245 535 276 495 342Z')
  rect(pink,0,427,570,93);rect(yellow,0,427,119,93)
  for(let i=0;i<3;i++){
   c.save();c.translate(152+i*85,438);path('#b63457','M0 0 H32L63 36 32 72H0L31 36Z');c.restore()
  }
  rect(aqua,566,33,333,32);rect(aqua,866,38,33,64)
  circle(white,567,52,48);circle('#b43456',576,52,14)
  rect(red,661,91,270,33);rect(red,734,77,91,20)
  path(red,'M663 136H927L910 421H681Z')
  c.fillStyle=black;c.font='bold 106px sans-serif';c.fillText('♻',736,254)
  for(const a of [742,854]){rect(white,a-35,296,51,39);circle(white,a-34,316,20);circle(black,a+13,316,21)}
  path(orange,'M937 520V379Q1054 155 1160 58H1200V520Z')
  rect(aqua,633,414,567,69)
  circle(white,774,445,20)
  rect(black,1085,343,9,71)
  for(let i=0;i<7;i++){
   const t=i*Math.PI*2/7
   circle(red,1090+32*Math.cos(t),317+29*Math.sin(t),22)
   circle(yellow,1005+53*Math.cos(t),9+48*Math.sin(t),28)
  }
  circle(black,1090,317,21);circle(pink,1005,9,42)
  rect(pink,1167,75,33,203);rect(white,1167,278,33,130)
 })
 const end=paint(480,520,(c,rect,circle)=>{
  circle(white,-28,180,90)
  for(let j=0;j<8;j++)rect(j%2?yellow:orange,180+38*j,0,38,356)
  rect('#ee7664',0,353,195,167);rect(pink,195,353,190,167);rect('#f9c2d7',385,353,95,167)
 })
 function mesh(geometry,material,x,y,z){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m)
  return m
 }
 const dark=new T.MeshStandardMaterial({color:0x222328})
 const metal=new T.MeshStandardMaterial({color:0x979595})
 function box(x,y,z,w,h,b,m=dark){return mesh(new T.BoxGeometry(w,h,b),m,x,y,z)}
 box(0,1.52,0,width,2.6,depth)
 for(const h of [.21,2.85])box(0,h,0,width+.1,.12,depth+.1)
 for(const a of [-1,1]){
  box(a*2.52,.08,0,.62,.16,depth)
  box(a*width/2,1.52,depth/2,.095,2.69,.105)
 }
 function wall(w,x,z,rotation,material){
  const g=new T.PlaneGeometry(w,2.53,Math.round(w*4)*4,1)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,(i%(g.parameters.widthSegments+1))%4===1?.036:0)
  g.computeVertexNormals();material.flatShading=true
  mesh(g,material,x,1.53,z).rotation.y=rotation
 }
 wall(width,0,depth/2+.01,0,front)
 for(const a of [-1,1]){
  wall(depth,a*(width/2+.01),0,a*Math.PI/2,end)
  for(const b of [-.79,-.23,.23,.79])box(a*(width/2+.06),1.52,b,.04,2.57,.034)
 }
 const badge=paint(512,512,(c,rect,circle)=>{
  rect(white,0,0,512,512)
  ;['#95c34a',yellow,orange,red,'#b06039','#9a739b','#8bc2d2'].forEach((col,i)=>{
   const t=i*2*Math.PI/7-Math.PI/2
   circle(col,256+271*Math.cos(t),256+271*Math.sin(t),88)
  })
  c.textAlign='center';c.fillStyle=black;c.font='bold 24px sans-serif';c.fillText('ЭКОПУНКТ',256,187)
  c.font='bold 43px sans-serif';c.fillText('ДОБРЫЕ_',256,247);c.fillText('КРЫШЕЧКИ',256,302)
 })
 badge.emissiveMap=badge.map;badge.emissive.setHex(0x646464)
 box(2.51,2.63,1.43,.1,.11,.52)
 mesh(new T.CylinderGeometry(.56,.56,.15,40),metal,2.51,2.89,1.69).rotation.x=Math.PI/2
 mesh(new T.CircleGeometry(.55,40),badge,2.51,2.89,1.77)
}
