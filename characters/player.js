import {outfit} from './outfit.js'
export function createPlayer(T,{scene,camera,renderer,sun,sky}){
// Draw the occlusion mask against the city's depth before the hero writes any depth.
const actors=new T.Scene(),hero=new T.Group(),mask=new T.Scene()
const keyLight=sun.clone()
keyLight.castShadow=false
const fill=sky.clone(),neutral=new T.Color(0xffffff)
actors.add(hero,keyLight,keyLight.target,fill)
renderer.autoClear=false
const {parts,animate}=outfit(T,hero)
const ring=new T.Mesh(new T.RingGeometry(1,1.22,40),new T.MeshBasicMaterial({color:0xfffa51,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.renderOrder=999;scene.add(ring)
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
function draw(){
 keyLight.position.copy(sun.position)
 keyLight.target.position.copy(sun.target.position)
 keyLight.color.copy(sun.color)
 keyLight.intensity=sun.intensity
 fill.color.copy(sky.color).lerp(neutral,.32)
 fill.groundColor.copy(sky.groundColor)
 fill.intensity=Math.max(.56,sky.intensity)
 renderer.clear()
 renderer.render(scene,camera)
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
 hero.position.set(x,elevation,-y)
 ring.position.set(x,elevation+.22,-y)
 draw()
}
}
