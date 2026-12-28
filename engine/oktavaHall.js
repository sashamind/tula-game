import {visitors} from '../characters/oktavaVisitors.js'
import {streetView} from './oktavaStreet.js'
import {cafeHall,cafeYard,corridorAxis,floorPlan,doors,outside,roomName} from './oktavaInterior.js'

export function entryFrames(T,scene){
 for(const [x] of doors){
  if(x===cafeYard)continue // Volna has its own glazed doorway in the city mesh.
  const group=new T.Group(),p=outside(x,.12)
  group.position.set(p.x,0,-p.y)
  group.rotation.y=Math.atan2(.847215,.531251)
  for(const [offset,w,h,z,color] of [[0,2.7,3.54,0,0x24303a],[0,2.4,3.18,.09,0x758d96],
   [0,.08,3.22,.16,0x202431],[-.18,.05,.68,.22,0xffffee],[.18,.05,.68,.22,0xffffee],[0,2.5,.07,.22,0xffd797]]){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,.09),new T.MeshBasicMaterial({color:new T.Color(color).convertSRGBToLinear()}))
   mesh.position.set(offset,h<.1?3.34:h<1?1.32:h/2,z)
   group.add(mesh)
  }
  scene.add(group)
 }
}

export function buildHall(T,city){
 const {items,blocked,height}=floorPlan(),scene=new T.Scene()
 const street=streetView(T,city)
 const yard=streetView(T,city,true)
 scene.add(street,yard)
 const ink=0x232933,steel=0x495159,white=0xfaf5e9,grey=0xbcbab5,oak=0xd59b63,
  yellow=0xffbf22,red=0xe03c38,blue=0x1354cd,teal=0x478988
 scene.background=new T.Color(0x18202b).convertSRGBToLinear()
 scene.add(new T.HemisphereLight(0xfff9f0,0xb3c2d2,.86))
 const sun=new T.DirectionalLight(0xffefd7,.67)
 sun.position.set(-5,9,4);scene.add(sun)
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
 let current=fixed
 function box(x,y,z,w,d,h,c,kind=0,rot=0){
  current.batches[kind].push([x,z+h/2,-y,w,h,d,c,rot])
 }
 const light=(x,y,z,w,d,h,c=0xffedc4)=>box(x,y,z,w,d,h,c,1)
 const round=(x,y,z,w,h,c)=>box(x,y,z,w,w,h,c,2)
 function sign(text,x,y,z,w,h,bg=ink,angle=0,fg=white){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=Math.round(1024*h/w)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,1024,canvas.height)
  ctx.fillStyle='#'+fg.toString(16).padStart(6,'0')
  ctx.font='bold '+Math.round(canvas.height*.56)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(text,512,canvas.height*.53,925)
  const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(x,z,-y);mesh.rotation.y=angle;current.group.add(mesh)
 }
 // Concrete slabs, aggregate joints and painted wayfinding.
 box(42.8,13,-.34,85.6,26,.32,steel)
 for(let i=0;i<43;i++)for(let j=0;j<13;j++)
  box(i*2+1,j*2+1,-.05,1.987,1.987,.05,[0x999b9b,0xa0a09e,0x9d9f9f,0x9c9b9a][(i*7+j*3+i*j)%4])
 for(const y of [12.6,16.3])box(47,y,.004,63,.12,.012,white)
 for(let x=19;x<80;x+=2)box(x,corridorAxis,.004,.86,.075,.011,white)
 for(const x of [36,38.4,74.5,76.65])box(x,6,.006,.11,11.8,.012,white)
 for(let y=1;y<11;y+=1.3)box(37.2,y,.004,2.4,.09,.012,white)
 for(const x of [.1,85.5]){
  current=section([x,13,.2,26,0,5])
  box(x,13,0,.2,26,5,ink)
 }
 current=fixed
 // Full-height industrial windows. Keep the centre bays free of furniture.
 function glazing(a,b,y,count){
  const previous=current
  current=section([(a+b)/2,y,b-a,.16,0,5])
  const pitch=(b-a)/count
  const glass=new T.Mesh(new T.PlaneGeometry(b-a,4.87),new T.MeshBasicMaterial({
   color:0x9fd9f8,transparent:true,opacity:.135,depthWrite:false,side:T.DoubleSide
  }))
  glass.position.set((a+b)/2,2.46,-y);current.group.add(glass)
  for(let i=0;i<=count;i++)box(a+i*pitch,y,0,i%3?.06:.115,.14,4.98,ink)
  for(const z of [.06,2.93,4.86])box((a+b)/2,y,z,b-a,.16,.085,ink)
  for(let i=0;i<count;i++)box(a+(i+.5)*pitch,y,3,.04,.08,1.88,steel)
  current=previous
 }
 glazing(0,43,26,28)
 current=section([78.8,26,13.6,.2,0,5])
 box(78.8,26,0,13.6,.2,5,steel)
 glazing(43,57,26,9);glazing(57,72,26,10)
 for(const x of [49.5,63.5]){
  current=section([x,26,2.5,.4,0,3])
  for(const side of [-1,1]){
   box(x+side*1.17,25.89,0,.1,.18,2.95,ink)
   box(x+side*.13,25.72,.92,.05,.06,.65,ink)
  }
  box(x,25.9,0,.07,.17,2.98,ink)
 }
 current=fixed
 glazing(3,cafeYard-1.4,0,6);glazing(cafeYard+1.4,20,0,4)
 for(const [x] of doors){
  current=section([x,0,x===cafeYard?2.8:8,.3,0,4.7])
  if(x===cafeYard){
   glazing(x-1.4,x+1.4,0,2)
   box(x,0,2.99,2.8,.16,.45,ink)
   for(const side of [-1,1])box(x+side*.13,.14,1.02,.05,.06,.65,ink)
  }else{
   box(x,0,0,2.8,.16,3.4,ink)
   for(const side of [-1,1])box(x+side*.65,.1,.1,1.22,.08,2.9,0x98c2ce)
  }
  sign('ВЫХОД',x,.18,3.24,1.4,.38,0x00875c,Math.PI)
  if(x!==cafeYard)for(const side of [-1,1])box(x+side*2.7,0,0,2.6,.15,4.7,steel)
 }
 for(const [x,title,c] of [[49.5,'БИБЛИОТЕКА',0xe88a0e],[63.5,'ТЕХЛАБ',0x216246],[cafeHall,'ВОЛНА',blue]]){
  const y=x===cafeHall?11:17
  current=section([x,y,3.4,.31,2.95,3.65])
  for(const side of [-1,1])box(x+side*1.52,y,0,.12,.31,3.52,ink)
  box(x,y,3,3.36,.3,.64,c)
  if(title!=='ВОЛНА')sign(title,x,y-.16,3.32,3.34,.62,c)
  sign(title,x,y+.16,3.32,3.34,.62,c,Math.PI)
 }
 current=fixed
 // The concentric floor mark and overhead directions in the entrance hall.
 for(const radius of [1.32,1.72,2.11]){
  const ring=new T.Mesh(new T.RingGeometry(radius-.13,radius,64),new T.MeshBasicMaterial({color:new T.Color(white).convertSRGBToLinear()}))
  ring.rotation.x=-Math.PI/2;ring.position.set(30,.025,-18.5);scene.add(ring)
 }
 current=section([37.2,9,7,.2,3,5])
 box(37.2,9,3.06,6.92,.17,.89,ink)
 sign('←  Зал    /    Библиотека  ·  Музей  →',37.2,8.9,3.5,6.9,.87)
 for(const x of [34.4,40])box(x,9,3.9,.04,.04,1,steel)
 for(const x of [33.16,40.84,73.16,77.84]){
  current=section([x,5.5,.3,11,0,5])
  const narrow=x===77.84
  const posters=narrow?[1.2,3.25,7.1,10.25]:[2,4.6,7.2,9.8]
  for(const y of posters){
   box(x,y,.93,.12,narrow?1.08:1.86,2.04,ink)
   box(x,y,1,.15,narrow ? .98:1.72,1.89,y<4?0xf45723:blue)
   for(let j=0;j<5;j++)box(x,y+(j-2)*(narrow ? .17:.21),1.17,.18,.11,.44+.29*j,white)
  }
 }
 // Suspended light bars, exposed dark conduits and contact shadows.
 for(let x=2;x<85;x+=4){
  for(const y of [13,15.9,23,6]){
   if(x>71&&y>11)continue
   if(y===6&&x>20&&Math.abs(x-37)>4&&Math.abs(x-76)>2)continue
   current=section([x,y,2.85,.16,4.3,4.5])
   box(x,y,4.34,2.85,.16,.12,ink)
   light(x,y,4.31,2.76,.13,.06)
  }
 }
 for(const y of [12.35,16.55,24.5]){
  current=section([35,y,70,.4,4.7,4.9])
  for(const offset of [0,.2])box(35,y+offset,4.72,70,.1,.11,steel)
 }
 const colors=[0xc75938,0x344961,0xf5dfb1,0x267677,0x613337,0xf2ad32,0xdedacc]
 for(const {kind,x,y,w,d} of items){
  current=fixed
  if(kind!=='table'&&kind!=='stairs')box(x+.045,y-.055,.002,w+.13,d+.12,.009,0x858585)
  const top={wall:5,pillar:4.8,books:3.2,stack:1.9,divider:3.7,cabinet:3.7,plant:1.9,lab:1.7}[kind]
  if(top)current=section([x,y,w,d,0,top])
  if(kind==='wall'){
   if(x===78){
    for(const doorY of [5.55,8.75]){
     box(x-.11,doorY,.04,.1,1.7,2.99,steel)
     box(x-.18,doorY,.08,.08,1.49,2.77,ink)
     box(x-.26,doorY-.53,1.2,.07,.06,.41,white)
    }
    sign('ГАРДЕРОБ',x-.19,8.75,3.35,2.44,.55,white,-Math.PI/2,ink)
   }
   if(w>d&&(y===17||y===11&&x-w/2<20)){
    const a=x-w/2,b=x+w/2
    const left=y===11?Math.max(3,a):a,right=y===11?Math.min(20,b):b
    if(a<left)box((a+left)/2,y,0,left-a,d,4.85,grey)
    if(b>right)box((right+b)/2,y,0,b-right,d,4.85,grey)
    glazing(left,right,y,Math.round((right-left)/1.35))
    continue
   }
   box(x,y,0,w,d,4.85,x===20?0x233d58:grey)
   if(w>d&&y!==10.45){
    for(let a=x-w/2+1;a<x+w/2-1;a+=4){
     box(a,y+.11,.04,1.7,.1,2.99,steel)
     box(a,y+.18,.08,1.49,.08,2.77,ink)
     box(a+.53,y+.26,1.2,.06,.07,.41,white)
    }
   }
  }
  if(kind==='plant'){
   box(x,y,.05,w,d,.74,ink)
   for(let i=0;i<10;i++){
    const a=2.4*i,h=.37+.68*Math.sin(i*8)**2
    round(x+.08*Math.sin(a),y+.08*Math.cos(a),.78,.032,h,0x35613b)
    box(x+.21*Math.sin(a),y+.21*Math.cos(a),.74+h,.21,.45,.095,i%2?0x508361:0x326454,0,a)
   }
  }
  if(kind==='pillar'){
   box(x,y,0,w,d,4.34,grey);box(x,y,4.3,1.05,1.05,.46,grey)
   box(x,y,0,.59,.59,.26,steel)
  }
  if(kind==='stage'){
   current=section([.75,y,.74,12,0,5])
   box(x,y,0,w,d,.38,ink);box(.6,y,.38,.4,12,4.58,ink)
   sign('◎  ОКТАВА',.83,y,2.58,7.4,3.45,0xf2f1e9,Math.PI/2,0xbc3826)
   for(const side of [-1,1])for(let i=0;i<9;i++)round(1.05,y+side*(4+i*.23),.38,.29,4.45,steel)
   for(let i=0;i<3;i++)box(3,y-2+i*2,.38,.54,.54,.48,white)
  }
  if(kind==='seats')for(let j=-1.5;j<=1.5;j++){
   box(x,y+j*.63,.42,.52,.56,.11,grey)
   box(x+.24,y+j*.63,.48,.08,.56,.51,white)
   for(const a of [-.19,.19])box(x+a,y+j*.63,.02,.045,.45,.4,steel)
  }
  if(kind==='books'||kind==='stack'){
   const long=w>d,l=Math.max(w,d),h=long?1.8:3.12
   function plank(a,z,b,t,c,depth=.68){box(x+(long?a:0),y+(long?0:a),z,long?b:depth,long?depth:b,t,c)}
   for(let i=0;i<=(long?4:7);i++)plank(0,i*.44,l,.052,oak)
   for(let j=0;j<=4;j++)plank(l*(j/4-.5),0,.085,h,j%4?oak:yellow,.75)
   for(let i=0;i<(long?4:7);i++)for(let j=0;j<Math.floor(l/.115)-1;j++){
    const seed=i*73+j*17+i*j
    if(seed%13<2)continue
    plank(-l/2+.11+j*.115,.05+i*.44,.104,.23+.017*(seed%9),colors[seed%7],.51)
   }
  }
  if(kind==='stack'){
   box(x+w/2+.01,y,0,.065,.75,1.85,yellow)
   light(x,y-.355,1.79,w,.035,.038)
  }
  if(kind==='reading'||kind==='lab'){
   if(kind==='reading'){
    for(let i=-1;i<=1;i++){
     round(x,y+i*1.8,2.85,.024,1.95,ink)
     round(x,y+i*1.8,2.57,.58,.29,steel)
     light(x,y+i*1.8,2.54,.41,.41,.04)
     box(x-.27,y+i*1.8,.93,.34,.44,.038,white,0,i*.16)
    }
   }
   box(x,y,.8,w-1,d,.12,oak)
   for(const side of [-1,1]){
    box(x,y+side*(d/2-.15),0,w-1.1,.12,.8,ink)
    for(let i=-1;i<=1;i++){
     round(x+side*(w/2-.18),y+i*d*.31,0,.08,.5,ink)
     round(x+side*(w/2-.18),y+i*d*.31,.5,.5,.09,teal)
    }
   }
   if(kind==='lab'){
    box(x,y,.92,1.1,.44,.77,ink);light(x,y-.23,1,.95,.03,.6,0x75dab9)
   }else for(let j=0;j<18;j++){
    if(!j)current=section([x,y,1.6,4.7,2.5,5])
    const h=3.12+.4*Math.cos(j*2)
    box(x+.48*Math.sin(j),y-2+j*.24,h,.34,.06,.48,j%2?white:grey,0,j)
    box(x+.48*Math.sin(j),y-2+j*.24,h+.48,.012,.012,4.9-h-.48,steel)
   }
  }
  if(kind==='divider'||kind==='cabinet'){
   const cabinet=kind==='cabinet'
   function cubby(a,z,b,h,color){
    box(x,y+a,z,w,b,h,color)
   }
   const length=Math.max(w,d)
   for(let i=0;i<6;i++)cubby(0,i*.73,length,.055,cabinet?ink:oak)
   for(let i=0;i<=5;i++)cubby(length*(i/5-.5),0,.058,3.7,cabinet?steel:oak)
   if(!cabinet){
    box(x-.2,y,.55,.09,2.92,3.06,oak)
   }
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    if((i+j)%3===0)continue
    for(let k=0;k<3;k++)round(x,y+(i-2)*length/5+k*.17,.06+j*.73,.13,.21+.06*k,colors[(i+j+k)%7])
   }
  }
  if(kind==='low'){
   round(x,y,0,.4,.06,ink);round(x,y,0,.07,.58,ink);round(x,y,.58,.79,.055,oak)
  }
  if(kind==='banquette'){
   current=section([20,5.5,.2,11,0,5])
   for(let i=0;i<4;i++)box(15.97,5.55,.014+i*.002,5.28-i*.17,8.08-i*.17,.002,[0xa85041,0xe6a57d,0x964539,0xb85f4b][i])
   for(let i=0;i<9;i++)for(let j=0;j<5;j++)box(14.03+j*.97,2.38+i*.79,.024,.27,.27,.003,0xe6aa83,0,Math.PI/4)
   box(x,y,.06,w,d,.38,ink)
   for(let i=-3;i<=3;i++){
    box(x,y+i*1.08,.44,w,1.06,.17,0x346071)
    box(x+.33,y+i*1.08,.57,.17,1.06,.78,0x315569)
   }
   for(let i=0;i<36;i++)box(x+.67,y-3.72+i*.21,1.42,.09,.16,2.46,0x264561)
  }
  if(kind==='table'){
   round(x,y,0,.11,.73,ink);round(x,y,.73,1.15,.075,x>12?ink:oak)
   for(const side of [-1,1]){
    for(const a of [-.18,.18])for(const b of [-.18,.18])round(x+a,y+.87*side+b,0,.034,.45,steel)
    box(x,y+.87*side,.44,.51,.5,.065,red)
    box(x,y+side*1.08,.48,.5,.095,.46,red)
   }
   if(x===17.45&&y===6.65){
    round(x-.41,y,.805,.14,.17,white)
    box(x,y+.21,.805,.59,.4,.03,grey)
    box(x,y+.18,.835,.52,.21,.01,ink)
    box(x,y+.02,.835,.59,.035,.37,steel)
    light(x,y+.041,.86,.54,.008,.32,0xcce6ff)
   }else round(x,y,.83,.14,.17,white)
  }
  if(kind==='bar'){
   box(x,y,0,w,d,1,white);box(x,y,1,w+.08,d+.08,.1,oak)
   for(let j=0;j<3;j++)for(let i=0;i<=31;i++){
    const t=i/31
    round(x+.682,y-2.78+j*1.59+t*2.35,.91-2.18*t*(1-t),.101,.09,red)
   }
   for(let i=0;i<12;i++)box(x+.652,y-2.75+i*.5,.05,.01,.009,.9,grey)
   for(let i=0;i<3;i++)box(x+.653,y,.19+i*.29,.01,d,.009,grey)
   box(x,y-1,1.1,.58,.85,.59,steel)
   box(x+.32,y-1,1.16,.08,.71,.28,ink)
   for(let j=0;j<3;j++)round(x+.3,y-1.23+j*.22,1.18,.15,.13,white)
   for(let j=0;j<3;j++)box(x,y-1.93,1.11+j*.24,.79,.98,.035,steel)
   for(let j=0;j<5;j++)round(x+.17,y-2.3+j*.18,1.15,.15,.09,oak)
   for(let i=0;i<6;i++)round(x,y+.5+i*.26,1.1,.16,.2,white)
   current=section([x,y,.4,4,2.7,5])
   for(let j=0;j<3;j++){
    box(x,y-1.62+j*1.57,3,.025,.025,1.83,ink)
    round(x,y-1.62+j*1.57,2.74,.26,.38,0xc2833a)
    light(x,y-1.62+j*1.57,2.71,.19,.19,.05)
   }
  }
  if(kind==='bench'||kind==='sofa'){
   box(x,y,.05,w,d,.45,kind==='sofa'?0xb76f48:teal)
   if(kind==='sofa')for(let j=-1;j<=1;j++){
    box(x+.36,y+j*1.16,.48,.25,1.13,.69,0xd78f66)
    box(x-.07,y+j*1.16,.46,.9,1.13,.14,0xe5a075)
   }
  }
  if(kind==='stairs'){
   current=section(null)
   current.group.rotation.y=-Math.PI/2
   current.group.position.set(x-13,0,-y)
   const centre=0
   // A central flight to the orange landing, with two return flights.
   function flight(cx,start,width,n,base,dir){
    const raised=base>0
    if(raised){
     const slab=new T.Mesh(new T.BoxGeometry(width,.16,n*Math.hypot(.3,.17)),
      new T.MeshLambertMaterial({color:new T.Color(0x747578).convertSRGBToLinear()}))
     slab.position.set(cx,base+n*.085-.085,-start-dir*n*.15)
     slab.rotation.x=dir*Math.atan2(.17,.3)
     current.group.add(slab)
    }
    for(const side of [-1,1])for(const offset of [.47,.95]){
     const rail=new T.Mesh(new T.BoxGeometry(.061,.062,n*Math.hypot(.3,.17)),new T.MeshLambertMaterial({color:new T.Color(ink).convertSRGBToLinear()}))
     rail.position.set(cx+side*(width/2-.055),base+offset+(n+1)*.085,-start-dir*n*.15)
     rail.rotation.x=dir*Math.atan2(.17,.3)
     current.group.add(rail)
    }
    for(let i=0;i<n;i++){
     const cy=start+dir*(i+.5)*.3,h=base+(i+1)*.17
     const thickness=raised ? .17 : h
     box(cx,cy,h-thickness,width,.302,thickness,0x747578)
     box(cx,cy-.135*dir,h,width,.035,.018,0xcec8b7)
     for(const side of [-1,1]){
      const px=cx+side*(width/2-.055)
      box(px,cy,h,.038,.045,.94,ink)

     }
    }
   }
   flight(centre,13,2.9,12,0,1)
   box(centre,17.42,0,7.36,1.64,2.04,steel)
   for(const side of [-1,1]){
    flight(centre+side*2.53,16.6,2.12,11,2.04,-1)
    box(centre+side*2.48,18.3,0,2.6,.26,5.48,0xe36021)
    box(centre+side*2.48,13.24,3.84,2.15,.18,.11,yellow)
   }
   box(centre,18.3,0,2.73,.34,5.56,ink)
   for(const [i,t] of ['Музей','станка','Machine','Tool','Museum'].entries())
    sign(t,centre,18.1,5.05-i*.43,1.99,.48,ink)
   for(const side of [-1,1]){
    box(centre+side*1.32,12.88,0,.14,.15,4.86,ink)
    for(const z of [.15,1.52,3.24,4.63])box(centre+side*2.48,12.89,z,2.36,.12,.08,ink)
   }
   box(centre,12.87,4.65,7.4,.15,.2,ink)
   for(const side of [-1,1]){
    box(centre+side*2.53,13.28,4.81,2.1,.07,.07,ink)
   }
  }
 }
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
 const animateVisitors=visitors(T,scene)
 let first=true
 return {scene,blocked,height,people:animateVisitors.people,update(state,dt){
  animateVisitors(dt,state)
  const {x,y,r,pitch,jumpHeight=0}=state
  yard.visible=Math.cos(r)<-.01
  street.visible=y>8&&Math.cos(r)>-.45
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
  document.getElementById('loc').textContent='Октава · '+roomName(x,y)
 }}
}
