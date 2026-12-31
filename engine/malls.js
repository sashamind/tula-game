// Street-facing elevations. Local +Z points towards the pavement, Y is up.
const cream=0xf5e4c8,sand=0xd0ae79,trim=0xa98c68,stone=0xe6d4bb,brick=0x663e33,
 iron=0x29323e,glass=0x345268,sky=0x58788e,silver=0x9cacb1,red=0xb6222c
const half=Math.PI/2

function building(T,parent,name,x,y,angle){
 const root=new T.Group()
 root.name=name
 root.position.set(x,0,-y)
 root.rotation.y=angle
 parent.add(root)
 const cube=new T.BoxGeometry().toNonIndexed(),vertices=[],colors=[],lit=[],p=new T.Vector3()
 const matrix=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
 function block(x,z,base,w,d,h,c,yaw=0,roll=0,pitch=0){
  matrix.makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).scale(scale.set(w,h,d)).setPosition(x,base+h/2,z)
  const glow=c===0xffca79||(c===glass&&h>1.3&&Math.cos(x*32+z*13+base*47)>.53)
  color.setHex(c).convertSRGBToLinear()
  for(let i=0;i<cube.attributes.position.count;i++){
   p.fromBufferAttribute(cube.attributes.position,i).applyMatrix4(matrix)
   if(glow)lit.push(p.x,p.y,p.z)
   else vertices.push(p.x,p.y,p.z)
   if(!glow)colors.push(color.r,color.g,color.b)
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}))
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
  const windows=new T.BufferGeometry()
  windows.setAttribute('position',new T.Float32BufferAttribute(lit,3))
  windows.computeVertexNormals()
  const litMaterial=new T.MeshStandardMaterial({name:'f6c477',color:new T.Color(0x567186).convertSRGBToLinear()})
  root.add(new T.Mesh(windows,litMaterial))
 }
 function sign(text,x,z,y,w,h,fg,bg='',yaw=0,font='bold 92px Arial'){
  const canvas=document.createElement('canvas')
  canvas.width=Math.min(1536,Math.round(144*w/h));canvas.height=144
  const ctx=canvas.getContext('2d')
  if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,144)}
  ctx.font=font;ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(text,canvas.width/2,76,canvas.width*.96)
  const map=new T.CanvasTexture(canvas)
  map.encoding=T.sRGBEncoding;map.anisotropy=4
  const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.32}))
  label.position.set(x,y,z);label.rotation.y=yaw;root.add(label)
 }
 function grid(x,z,y,w,h,n,m,c=sky){
  block(x,z,y,w,.18,h,c)
  for(let j=0;j<=n;j++)block(x+w*(j/n-.5),z+.12,y,.065,.09,h,silver)
  for(let j=0;j<=m;j++)block(x,z+.12,y+h*j/m,w,.09,.07,silver)
 }
 function arch(x,z,y,w,h,c,thickness){
  const n=20
  for(let j=0;j<n;j++){
   const a=Math.PI*j/n,b=Math.PI*(j+1)/n
   const dx=w*(Math.cos(b)-Math.cos(a))/2,dy=h*(Math.sin(b)-Math.sin(a))
   block(x+w*Math.cos(a)/2+dx/2,z,y+h*Math.sin(a)+dy/2-thickness/2,Math.hypot(dx,dy)+.05,.34,thickness,c,0,Math.atan2(dy,dx))
  }
 }
 return {root,block,sign,grid,arch,finish}
}

// OSM 95936835, vertices 20–19 of the projecting central bay.
function paradise(T,city){
 const {block:b,sign,grid,arch,finish}=building(T,city,'Парадиз',7.44,-60.04,Math.atan2(-25.56,-16.55))
 for(const [x,z,width] of [[-7.45,-3.63,14.95],[37.46,-4.13,14.12]]){
  b(x,z+.47,0,width,.99,18.16,sand)
  for(const h of [.3,10.45,11.1,13.43,17.92])b(x,z+1,h,width+.14,.51,.25,cream)
  grid(x,z+1,13.76,width-.16,3.98,10,1)
  for(let i=0;i<5;i++){
   const a=x+width*((i+.5)/5-.5)
   b(a,z+1,1,2.25,.18,8.7,0xb99864)
   for(const h of [.48,6.32])grid(a,z+1.16,h,1.63,h<1?3.77:2.56,1,1,glass)
   b(a,z+1.03,11.87,1.95,.13,1.14,trim)
   b(a,z+1.11,11.94,1.78,.11,.99,sand)
  }
 }
 for(const [x,z] of [[-.1,-1.28],[30.51,-1.55]])b(x,z,0,.58,5.25,18.2,sand)
 // Sandstone returns continue around the recessed wings.
 for(const [x,z,len,side] of [[44.53,-11.33,14.57,1],[-14.91,-7.65,8.15,-1],[-18.19,-24.68,25.89,-1]]){
  b(x+side*.37,z,0,.92,len,18.16,sand)
  for(const h of [.3,10.45,11.1,13.43,17.92])b(x+side*.83,z,h,.5,len,.25,cream)
  const count=Math.round(len/2.95)
  for(let i=0;i<count;i++){
   const a=z+len*((i+.5)/count-.5)
   for(const h of [.48,6.32])b(x+side*.92,a,h,.2,1.64,h<1?3.77:2.56,glass)
   b(x+side*.91,a,13.76,.18,len/count-.08,3.98,sky)
  }
 }
 b(15.23,.48,0,30.52,1,18.32,sand)
 b(15.23,1,0,15,.55,19.5,sand)
 for(const x of [3.65,26.8]){
  b(x,1.16,0,6.94,1.18,19.85,0xe5c38b)
  b(x,1.76,1,4.48,.16,17.27,trim)
  grid(x,1.88,1.21,4.16,16.75,3,8)
 }
 grid(15.22,1.4,3.8,14.2,12.76,9,6,glass)
 grid(15.22,1.54,.1,9.7,3.93,6,2,iron)
 for(const x of [10.7,19.74]){
  b(x,2,0,1.3,1.6,4.24,brick)
  for(let j=0;j<7;j++)b(x,2.82,.38+j*.55,1.32,.08,.07,trim)
  b(x,2,4,1.24,1.64,11.36,cream)
 }
 for(let i=-4;i<=4;i++){
  const t=i*.146,x=15.22+6*Math.sin(t),z=6*Math.cos(t)-2.15
  b(x,z,4,.9,.16,12.83,Math.abs(i)%3?sky:glass,t)
  b(x,z+.12,4,.061,.14,12.8,silver,t)
  for(let j=0;j<=7;j++)b(x,z+.15,4+j*1.82,.94,.13,.073,silver,t)
  for(const h of [3.87,16.78])b(x,z,h,1.01,1,.41,cream,t)
 }
 b(15.22,2.52,16.79,7.77,2.42,.45,cream)
 arch(15.22,3.86,14.75,15.1,3.68,cream,.61)
 sign('ТОРГОВЫЙ',3.65,1.56,20.44,6.8,1.45,'#fff0c9')
 sign('КОМПЛЕКС',26.8,1.56,20.44,6.8,1.45,'#fff0c9')
 sign('ПАРАДИЗ',15.22,1.34,20.5,11,2.65,'#ef3734','',0,'italic bold 118px Georgia')
 sign('ФОРАБАНК',37.4,-3.2,18.87,10,1.87,'#e13437')
 finish()
}

// OSM 182192821. Origin at the corner nearest Lenin Square, X along Sovetskaya.
function gostiny(T,city){
 const {root,block:b,sign,grid,arch,finish}=building(T,city,'Гостиный двор',86.95,-.14,Math.atan2(-.53,.848))
 const outline=[[0,6],[6,0],[76,-.6],[123.2,-.2],[123.9,125.2],[68.4,125.6],[68.4,117.2],[61.4,117.3],[61.5,110.9],[58.3,100.8],[61.6,91],[61.7,88.8],[68.1,88.6],[68,69.6],[75.7,69.6],[75.4,49.5],[0,50.5]]
 const shape=new T.Shape(outline.map(([x,d])=>new T.Vector2(x,d)))
 const shell=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:21,bevelEnabled:false}),new T.MeshStandardMaterial({color:new T.Color(0xb69b87).convertSRGBToLinear()}))
 shell.rotation.x=-half;shell.castShadow=shell.receiveShadow=true;root.add(shell)
 b(62,-25,21,107,38,5.3,iron)
 grid(62,-5.95,21,107,5.25,56,3,glass)
 b(62,-25,26.26,107.3,38.3,.28,silver)
 b(98,-81,21,41,73,4,0x897970)
 for(const x of [37,65,88,103])b(x,-26,26.55,9,7,1.08,silver)
 // Steep tiled roof and dormers on the square.
 b(2.83,-27,22.07,6.65,46,.42,0x893f30,0,.56)
 b(7,-27,21,3.8,46,3.05,brick)
 for(let i=0;i<13;i++)b(2.69,-8-i*3.06,22.42,2.1,1.31,.17,sky,0,.56)
 b(-.16,-28,.03,.44,44,21,cream)
 for(let j=0;j<5;j++){
  const z=-10.4-8.8*j
  b(-.41,z,0,.31,8.85,4.7,brick)
  b(-.65,z,.65,.16,6.78,2.44,iron)
  for(let k=-8;k<=8;k++){
   const h=Math.sqrt(1-(k/8.5)**2)
   b(-.65,z+k*.4,3.08,.16,.41,h,iron)
   b(-.68,z+k*.4,3.08+h,.22,.43,.19,trim)
  }
  for(const k of [-2,0,2])b(-.76,z+k,.64,.08,.08,3.18,trim)
  for(let i=-1;i<=1;i++)for(let f=0;f<4;f++){
   const a=z+2.35*i,y=5.76+f*3.95,h=f===3?1.69:2.66
   b(-.47,a,y-.1,.21,1.76,h+.2,trim)
   b(-.59,a,y,.11,1.45,h,glass)
   b(-.66,a,y,.08,.07,h,trim)
   b(-.67,a,y-.16,.19,1.84,.13,stone)
  }
  b(-.51,z-4.32,4.6,.33,.15,16.3,brick)
 }
 for(const y of [4.57,20.53,21])b(-.36,-28,y,.95,44.4,.31,stone)
 sign('Гостиный Двор',1.8,-28,24.22,29,3.75,'#ffe7ac','',-half,'bold 120px Georgia')
 sign('HOTEL',-.84,-48,16,4,1.45,'#ffcb64','#352525',-half)
 // Curved screen and entrance canopy wrap around the corner.
 for(let i=0;i<16;i++){
  const a=-half+(i+.5)*half/16
  for(const [y,h,r,c] of [[0,4.6,6.65,iron],[3.32,1.13,7.23,red],[4.58,15.95,6.73,0xa52b36],[20.56,.54,6.91,cream]]){
   b(6+r*Math.sin(a),-6+r*Math.cos(a),y,.81,.9,h,c,a)
  }
  b(6+3*Math.sin(a),-6+3*Math.cos(a),21,.76,6.48,.24,brick,a)
 }
 const poster=document.createElement('canvas')
 poster.width=512;poster.height=768
 const ctx=poster.getContext('2d')
 ctx.fillStyle='#321e2d';ctx.fillRect(0,0,512,768)
 for(const [x,y,r] of [[24,69,144],[495,64,96],[250,451,223]]){
  ctx.fillStyle='#df1745';ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
 }
 ctx.textAlign='center'
 ctx.fillStyle='#fff4e7'
 ctx.font='bold 41px Arial';ctx.fillText('НЕДЕЛЯ ВЫГОДЫ',256,177)
 ctx.font='bold 48px Arial';ctx.fillText('СКИДКИ',256,378)
 ctx.font='900 137px Arial';ctx.fillText('−55%',256,519,410)
 ctx.fillRect(0,694,512,74)
 ctx.fillStyle='#3c2330';ctx.font='bold 27px Georgia';ctx.fillText('ГОСТИНЫЙ ДВОР',256,739)
 const display=new T.CanvasTexture(poster)
 display.encoding=T.sRGBEncoding
 const screen=new T.Mesh(new T.CylinderGeometry(7.23,7.23,15.46,32,1,true,-half,half),new T.MeshBasicMaterial({map:display}))
 screen.position.set(6,12.53,-6);root.add(screen)
 sign('KFC',.48,-.48,3.88,3.35,1,'#ffffff','#b62130',-half/2)
 // Shopfront arcade, limestone piers and tall glazed bays.
 b(65,.3,0,118,1.05,21,stone)
 b(65,.91,0,118,.35,4.87,brick)
 for(let j=0;j<15;j++){
  const x=9.95+j*7.84
  grid(x,1.18,.54,6.4,2.82,4,1,iron)
  for(let k=-7;k<=7;k++)b(x+k*.42,1.19,3.33,.43,.18,Math.sqrt(1-(k/7.6)**2),iron)
  arch(x,1.38,3.31,6.5,1.12,trim,.21)
  b(x+3.8,1.1,0,.58,.68,4.91,trim)
 }
 for(let i=0;i<27;i++){
  const x=17+i*2.39
  for(let f=0;f<3;f++){
   const h=5.98+f*4.44
   b(x,.94,h,1.72,.24,3.16,trim)
   grid(x,1.15,h+.18,1.39,2.84,1,1,glass)
  }
  b(x+1.16,.94,5,.24,.68,13.43,cream)
 }
 for(const y of [4.8,9.52,18.43,20.84])b(64.9,1.02,y,118,.93,.35,cream)
 for(let i=0;i<10;i++)b(17+6.85*i,1.18,18.7,.54,.56,2.22,cream)
 for(let i=0;i<15;i++)b(9.95+i*7.84,1.6,4.76,6.53,.1,.085,0xffca79)
 b(48,1.18,18.74,62,.13,1.99,iron)
 for(let i=0;i<10;i++)b(17+6.85*i,1.43,18.7,.5,.5,2.22,cream)
 for(const [x,w] of [[10.86,9.35],[87,9],[97,9],[107,9],[117,9]]){
  grid(x,1.81,5.14,w,16.03,5,7)
  for(const side of [-1,1])b(x+side*(w/2+.24),1.32,4.94,.55,1.64,16.52,cream)
  b(x,1.45,21.13,w+1.15,1.85,.45,stone)
 }
 for(const [r,y,h,c] of [[3.46,21.4,.48,cream],[2.65,21.88,2.41,glass],[3.05,24.29,.34,cream],[2.86,24.63,.43,brick]]){
  const ring=new T.Mesh(new T.CylinderGeometry(r,r,h,18),new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear()}))
  ring.position.set(10,y+h/2,-1.47);root.add(ring)
 }
 sign('ТОРГОВО - РАЗВЛЕКАТЕЛЬНЫЙ ЦЕНТР',48,1.87,18.31,47,1.71,'#563522','#eedbc0')
 for(const [i,t] of ['familia','ZENDEN','РИВ ГОШ','ДЕТСКИЙ МИР','O’STIN'].entries())
  sign(t,22+i*12.69,1.81,9.91,11,1.67,['#603588','#243c32','#23808e','#c63333','#18334c'][i],'#f4e3cc')
 sign('М.Видео',28,-5.65,23.35,17,3.29,'#ff383b','',0,'italic bold 120px Arial')
 sign('спортмастер',48,-5.65,23.35,18.6,2.95,'white','#2863a5')
 sign('КИНОСИТИ',69,-5.65,23.35,16.4,2.76,'#ffe8df')
 finish()
}

export function shoppingCentres(T,city){
 paradise(T,city)
 gostiny(T,city)
 utug(T,city)
}

// Two street fronts meet at the acute corner opposite the tourist kiosk.
function utug(T,city){
 const tip=[-212.4542,108.2949],plaster=0xeeeae0,ledge=0xc6c2ba,base=0x504b4b,blue=0x35638a
 for(const [a,d,n] of [[[-245.152,55.7613],tip,8],[tip,[-289.2011,94.5716],10]]){
  const dx=d[0]-a[0],dy=d[1]-a[1],length=Math.hypot(dx,dy)
  const {block:b,grid,arch,finish}=building(T,city,'Утюг · галерея',...a,Math.atan2(dy,dx))
  const width=length-5,start=a===tip?5:0,step=width/n
  b(start+width/2,.27,0,width,.62,14.2,plaster)
  b(start+width/2,.59,0,width,.18,1.3,base)
  for(const y of [5,5.32,11,11.3,14])b(start+width/2,.65,y,width,.52,.19,ledge)
  for(let i=0;i<n;i++){
   const x=start+step*(i+.5),w=step*.64
   b(x-step/2,.68,1.3,.52,.3,12.7,plaster)
   for(let j=0;j<10;j++)b(x-step/2,.85,1.4+j*.36,1.1,.12,.045,ledge)
   const door=i===Math.floor(n/2)
   grid(x,.75,.22,4.7,1.94,4,1,door?iron:glass)
   for(let k=-8;k<=8;k++){
    const t=k/8.5
    b(x+t*2.35,.74,2.14,.28,.16,2.34*Math.sqrt(1-t*t),door?iron:blue)
   }
   arch(x,.89,2.13,4.82,2.43,plaster,.32)
   b(x,.9,2.09,4.8,.14,.12,silver)
   for(const s of [-1,1]){
    b(x+s*2.43,.88,.15,.31,.36,2,plaster)
    b(x+s*2.43,.88,2,.56,.52,.21,ledge)
    b(x+s*1.16,.87,2.13,.07,.08,2,silver)
    for(const y of [6,9.3,12])b(x+s*(w/2+.46),.62,y,.46,.15,1.08,ledge)
   }
   grid(x,.72,5.65,w,5.1,3,3,i%3?blue:sky)
   grid(x,.72,11.68,3,1.33,3,1)
   arch(x,.81,13,3.32,.56,ledge,.18)
   if(i%2===0){
    b(x,.38,14.13,4.6,.66,.64,plaster)
    for(const s of [-1,1])b(x+s*1.15,.42,15,2.56,.86,.21,ledge,0,-s*.34)
    b(x,.74,14.39,.6,.16,.6,ledge,0,Math.PI/4)
   }
  }
  finish()
 }
 const angle=half+.595
 const {root,block:b,sign,finish}=building(T,city,'Утюг · ротонда',tip[0]-2.12,tip[1]-1.44,angle)
 function drum(r,y,h,c,top=r){
  const m=new T.Mesh(new T.CylinderGeometry(top,r,h,32),new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear()}))
  m.position.y=y+h/2;root.add(m)
 }
 drum(2.84,0,1.36,base)
 drum(2.82,1.36,3.3,plaster)
 drum(3.13,4.66,.92,iron)
 drum(2.94,5.58,9.18,blue)
 for(let j=0;j<=6;j++)drum(2.97,5.58+j*1.51,.068,silver)
 drum(3.09,14.76,.94,base)
 drum(3.23,15.7,.24,ledge)
 drum(2.38,15.94,1.9,iron)
 drum(2.58,17.84,.26,base)
 drum(2.56,18.1,1.23,iron,.46)
 drum(.13,19.33,.75,base)
 for(let j=-7;j<=7;j++){
  const t=j*Math.PI/12
  const post=(r,y,w,h,c)=>b(r*Math.sin(t),r*Math.cos(t),y,w,.1,h,c,t)
  post(2.95,5.58,.075,9.18,silver)
  post(2.38,15.94,.09,1.9,trim)
  if(j%2===0)post(2.82,1.36,.74,3.3,glass)
 }
 for(const [text,y,r,h] of [['УТЮГ',16.88,2.5,1.85],['ТОРГОВЫЙ ЦЕНТР',15.21,3.15,.75]]){
  for(const [i,ch] of [...text].entries()){
   const t=(i-(text.length-1)/2)*(h/r)*.77
   sign(ch,r*Math.sin(t),r*Math.cos(t),y,h*.83,h,'#ffe9b2','',t,'bold 116px Georgia')
  }
 }
 finish()
}
