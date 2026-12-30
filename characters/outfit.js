import {gameSeason} from '../engine/weather.js'
// Local +Z is forward. Batch rigid parts at each joint for the depth mask.
export function outfit(T,hero,character="boy"){
 const girl=character==="girl"
 const winter=girl&&gameSeason(new URLSearchParams(globalThis.location?.search).get('season'))==='winter'
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
 const parts=[]
 const black=girl?0xb43728:0x171a20,hem=girl?0x84261f:0x0d1016,fold=girl?0xd65035:0x292d35,skin=0xe6a16c
 const denim=girl?0x304353:0x2764a4,stitch=girl?0x435969:0x4887c4,white=0xe8e5d9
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
  if(girl){
   band(black,0,.335,0,.735,.62,.54)
   oval(black,0,.57,0,.823,.37,.57)
   band(hem,0,.048,0,.715,.105,.51)
   // Kangaroo pocket and a folded hood visible from behind the hair.
   oval(fold,0,.205,.226,.59,.252,.175)
   box(black,0,.207,.307,.376,.205,.027)
   oval(fold,0,.492,-.286,.82,.59,.435)
   oval(black,0,.555,-.327,.73,.45,.378)
   oval(hem,0,.65,-.337,.575,.228,.325)
   band(skin,0,.75,0,.34,.23,.34)
   for(const side of [-1,1]){
    const length=side===1?.32:.37
    band(white,side*.091,.69-length/2,.314,.029,length,.029)
    band(0xffcd79,side*.091,.69-length,.314,.043,.063,.043)
   }
   return
  }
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
   oval(0x0d1016,.124*s,.013,.314,.048,.077,.034)
  }
  if(girl){
   const hair=0x562e20,wool=0xffd789
   oval(hair,0,-.17,-.215,.71,.83,.44)
   for(const s of [-1,1]){
    oval(hair,s*.29,-.18,.06,.15,.68,.34,-.16)
    oval(hair,s*.22,-.38,-.29,.24,.53,.26,.18)
   }
   if(!winter){
    oval(hair,0,.172,-.04,.717,.435,.69)
    oval(hair,-.133,.203,.17,.415,.213,.28,.3)
    oval(hair,.163,.183,.16,.35,.226,.25,.3)
    return
   }
   oval(wool,0,.238,0,.79,.51,.78)
   band(0xffe6ac,0,.17,0,.81,.149,.81)
   oval(wool,0,.52,0,.2,.2,.2)
   band(0xffcc79,0,-.303,0,.62,.155,.62)
   box(wool,.238,-.46,.236,.105,.245,.065)
   return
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
   oval(girl?0x773b2d:black,0,.053,.059,.342,.245,.527)
   band(white,0,-.023,.056,.355,.081,.546)
   box(white,0,.088,.223,.21,.04,.096,.38)
  })
  return {s,arm,thigh,shin,shoe}
 })
 return {parts,animate({moving,running,tick,climbing,scoop=0,toss=0,shake=0}){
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
   if(climbing){
    arm.rotation.x=-2.38+s*stride*.58
    thigh.rotation.x=-.83-s*stride*.51
    shin.rotation.x=.88+s*stride*.52
    shoe.rotation.x=-.05
   }else if(s===1&&toss>0)arm.rotation.x=-2.4*Math.sin(Math.PI*toss/.42)
   else arm.rotation.x=-scoop*.88+s*stride*(running?.87:.43)-(moving&&running?.31:0)
  }
 }}
}
