// Local +Z is forward. Batch rigid parts at each joint for the depth mask.
export function outfit(T,hero){
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
 const parts=[]
 const black=0x171a20,hem=0x0d1016,fold=0x292d35,skin=0xe6a16c
 const denim=0x2764a4,stitch=0x4887c4,white=0xe8e5d9
 function joint(parent,x,y,z,build){
  const pivot=new T.Group()
  pivot.position.set(x,y,z)
  parent.add(pivot)
  const positions=[],colors=[],normals=[]
  function add(g,color,x,y,z,w,h,d,angle=0){
   const geo=g.index?g.toNonIndexed():g
   geo.scale(w,h,d).rotateX(angle).translate(x,y,z)
   const {position,normal}=geo.attributes
   const c=new T.Color(color).convertSRGBToLinear()
   positions.push(...position.array)
   normals.push(...normal.array)
   for(let i=0;i<position.count;i++)colors.push(c.r,c.g,c.b)
  }
  const oval=(...args)=>add(new T.SphereGeometry(.5,12,8),...args)
  const box=(...args)=>add(new T.BoxGeometry(),...args)
  const band=(...args)=>add(new T.CylinderGeometry(.5,.5,1,12),...args)
  build(oval,box,band)
  const g=new T.BufferGeometry()
  for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,3))
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new T.Vector3())
  const dimensions=g.boundingBox.getSize(new T.Vector3())
  g.center()
  const mesh=new T.Mesh(g,cloth)
  mesh.position.copy(center)
  mesh.userData.dimensions=dimensions
  pivot.add(mesh)
  parts.push(mesh)
  return pivot
 }
 const body=joint(hero,0,1.02,0,(oval,box,band)=>{
  band(black,0,.33,0,.78,.62,.56)
  oval(black,0,.55,0,.88,.42,.6)
  band(hem,0,.035,0,.76,.14,.53)
  oval(fold,0,.21,.23,.55,.26,.16)
  box(black,0,.22,.299,.36,.175,.038)
  // Folded hood resting between the shoulders.
  oval(fold,0,.55,-.26,.78,.49,.43)
  oval(black,0,.62,-.28,.67,.31,.41)
  oval(hem,0,.74,-.23,.54,.12,.33)
  band(skin,0,.75,0,.34,.23,.34)
  for(const s of [-1,1]){
   band(0xb9b7ac,.095*s,.535,.297,.023,.255,.023,.13)
   band(white,.095*s,.4,.28,.033,.053,.033)
  }
 })
 joint(body,0,1,0,(oval,box,band)=>{
  oval(skin,0,0,.025,.66,.68,.63)
  oval(0x392722,0,.048,-.073,.68,.61,.59)
  oval(skin,0,-.045,.331,.089,.112,.085)
  for(const s of [-1,1]){
   oval(skin,.327*s,-.035,.005,.105,.17,.12)
   oval(hem,.124*s,.013,.314,.048,.077,.034)
  }
  band(hem,0,.165,0,.773,.132,.78)
  oval(black,0,.208,0,.777,.476,.79)
  oval(0x20232b,0,.113,.387,.706,.08,.54,.12)
  oval(fold,0,.447,0,.095,.049,.095)
  box(fold,0,.152,-.386,.28,.073,.028)
  box(0xb9b7ac,.08,.152,-.404,.049,.061,.013)
 })
 const limbs=[-1,1].map(s=>{
  const arm=joint(body,s*.414,.565,0,(oval,box,band)=>{
   oval(black,0,-.13,0,.312,.57,.368)
   oval(black,0,-.435,.051,.284,.46,.32,-.28)
   band(hem,0,-.605,.102,.227,.122,.247,-.28)
   oval(skin,0,-.718,.144,.189,.223,.213)
  })
  const thigh=joint(hero,s*.178,1.01,0,(oval,box,band)=>{
   band(denim,0,-.214,0,.344,.46,.395)
   box(0x21568d,0,-.136,-.182,.214,.175,.033)
   box(stitch,s*.153,-.26,0,.021,.339,.033)
   oval(denim,0,-.44,0,.334,.33,.365)
  })
  const shin=joint(thigh,0,-.44,0,(oval,box,band)=>{
   band(denim,0,-.161,0,.299,.36,.344)
   band(stitch,0,-.321,0,.315,.094,.36)
  })
  const shoe=joint(shin,0,-.44,0,(oval,box,band)=>{
   oval(black,0,.053,.059,.342,.245,.527)
   band(white,0,-.023,.056,.355,.081,.546)
   box(white,0,.088,.223,.21,.04,.096,.38)
  })
  return {s,arm,thigh,shin,shoe}
 })
 return {parts,animate({moving,running,tick,scoop=0,toss=0,shake=0}){
  const stride=moving?Math.cos(tick):0
  const hips=1.01-.39*scoop-stride*stride*(running?.16:.085)
  body.rotation.x=moving?(running?.16:.054):0
  body.rotation.x+=scoop*.9
  body.rotation.y=stride*.105+shake*.45*Math.sin(shake*32)
  body.position.y=hips+.01
  for(const {s,arm,thigh,shin,shoe} of limbs){
   // Each half-cycle starts at heel strike. Only the returning leg lifts.
   const swing=moving?Math.max(0,-s*Math.sin(tick)):0
   const forward=s*stride*(running?.44:.34)
   const drop=hips-.14-swing*swing*(running?.34:.21)
   // Two equal links, with the knee always bending toward local +Z.
   const bend=2*Math.acos(Math.min(1,Math.hypot(drop,forward)/.88))
   thigh.position.y=hips
   thigh.rotation.x=-Math.atan2(forward,drop)-bend/2
   shin.rotation.x=bend
   shoe.rotation.x=-thigh.rotation.x-bend+swing*swing*(running?.64:.35)
   if(s===1&&toss>0)arm.rotation.x=-2.4*Math.sin(Math.PI*toss/.42)
   else arm.rotation.x=-scoop*.88+s*stride*(running?.87:.43)-(moving&&running?.31:0)
  }
 }}
}
