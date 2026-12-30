import {outfit} from './outfit.js'
export function createPlayer(T,{scene,camera,renderer,sun,sky},character){
// Draw the occlusion mask against the city's depth before the hero writes any depth.
const actors=new T.Scene(),hero=new T.Group(),mask=new T.Scene()
const keyLight=sun.clone()
keyLight.castShadow=false
const fill=sky.clone(),neutral=new T.Color(0xffffff)
actors.add(hero,keyLight,keyLight.target,fill)
renderer.autoClear=false
const {parts,animate}=outfit(T,hero,character)
// Match the average pedestrian height with the cap on.
hero.scale.setScalar(.86)
const ring=new T.Mesh(new T.RingGeometry(1,1.22,40),new T.MeshBasicMaterial({color:0xfffa51,depthWrite:false,depthTest:false,transparent:true,fog:false}))
ring.rotation.x=-Math.PI/2
ring.renderOrder=999
const arrow=new T.Shape()
arrow.moveTo(0,-1.85)
arrow.lineTo(-.78,.65)
arrow.lineTo(0,.35)
arrow.lineTo(.78,.65)
arrow.closePath()
const pointer=new T.Mesh(new T.ShapeGeometry(arrow),ring.material)
const disc=new T.Mesh(new T.CircleGeometry(1.26,40),ring.material.clone())
disc.material.color.setHex(0x102035)
disc.renderOrder=998
pointer.renderOrder=1000
ring.add(disc,pointer)
actors.add(ring)
const layers=[new T.MeshBasicMaterial({color:new T.Color(0x182338).convertSRGBToLinear(),depthFunc:T.GreaterDepth,depthWrite:false}),
              new T.MeshBasicMaterial({color:new T.Color(0xffdf59).convertSRGBToLinear(),depthFunc:T.GreaterDepth,depthWrite:false})]
// Fill first and stencil each pixel once, including overlapping limbs.
layers.forEach((mat,i)=>Object.assign(mat,{
 transparent:true,opacity:i===0?.53:.42,stencilWrite:true,stencilRef:1,
 stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp
}))
const silhouettes=parts.map(body=>layers.map((material,index)=>{
 const proxy=new T.Mesh(body.geometry,material)
 proxy.matrixAutoUpdate=false
 proxy.renderOrder=1-index
 mask.add(proxy)
 return proxy
}))
const outlineScale=new T.Matrix4()
function draw(visible,interior){
 keyLight.position.copy(sun.position)
 keyLight.target.position.copy(sun.target.position)
 keyLight.color.copy(sun.color)
 keyLight.intensity=sun.intensity
 fill.color.copy(sky.color).lerp(neutral,.32)
 fill.groundColor.copy(sky.groundColor)
 fill.intensity=Math.max(.56,sky.intensity)
 if(interior){
  fill.color.setHex(0xfffaf0);fill.groundColor.setHex(0xb5b3b0)
  fill.intensity=.8;keyLight.intensity=.5
  keyLight.color.setHex(0xffefd7)
 }
 renderer.clear()
 renderer.render(interior?.scene??scene,camera)
 if(!visible)return
 hero.updateMatrixWorld(true)
 const padding=Math.min(.18,Math.max(.05,1.8*camera.right*2/innerWidth))
 parts.forEach((body,j)=>{
  const [outline,fill]=silhouettes[j]
  fill.matrix.copy(body.matrixWorld)
  const size=body.userData.dimensions
  outline.matrix.copy(body.matrixWorld).multiply(outlineScale.makeScale(1+2*padding/size.x,1+2*padding/size.y,1+2*padding/size.z))
  outline.matrixWorldNeedsUpdate=fill.matrixWorldNeedsUpdate=true
 })
 renderer.render(mask,camera)
 renderer.render(actors,camera)
}
return function render(state){
 const {x,y,elevation,heading}=state
 hero.rotation.y=heading
 animate(state)
 hero.position.set(x,elevation+(state.jumpHeight||0),-y)
 ring.visible=!!state.map
 ring.rotation.z=heading
 ring.scale.setScalar(12*(camera.right-camera.left)/window.innerWidth)
 ring.position.set(x,elevation+.22,-y)
 draw(state.visible!==false,state.interior)
}
}
