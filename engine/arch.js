import {blockPoint,east,north} from '../world/navigation.js'

// Coordinates relative to the centre of the passage at Sovetskaya 56.
const [cx,cy]=blockPoint(143,28)
const [dx,dy]=blockPoint(56.5,239)
function inDvor({x,y,map}){
 return !map&&Math.abs(-(x-dx)*east+(y-dy)*north)<2.35&&Math.abs(-(x-dx)*north-(y-dy)*east)<8
}
export function inArch({x,y,map}){
 if(inDvor({x,y,map}))return true
 const w=-(x-cx)*east+(y-cy)*north
 const s=-(x-cx)*north-(y-cy)*east
 return !map&&Math.abs(w)<2.35&&Math.abs(s)<9
}

export function createArch(T,city,trim){
 const centre={value:new T.Vector2(cx,-cy)}
 const amount={value:0},slope={value:new T.Vector2()}
 const materials=new Set([trim.material])
 // Include nearby occluders at oblique camera angles, including the sign.
 city.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.normal)return
  const bounds=new T.Box3().setFromObject(o)
  if(bounds.max.y<1||[ [cx,cy],[dx,dy] ].every(([x,y])=>bounds.distanceToPoint(new T.Vector3(x,5,-y))>45))return
  for(const mat of [o.material].flat())materials.add(mat)
 })
 for(const mat of materials){
  const previous=mat.onBeforeCompile
  const key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-arch'
  mat.onBeforeCompile=(shader,renderer)=>{
   previous.call(mat,shader,renderer)
   shader.uniforms.archCentre=centre
   shader.uniforms.archAmount=amount
   shader.uniforms.archSlope=slope
   shader.vertexShader='varying vec3 archPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    archPos=(modelMatrix*vec4(transformed,1.)).xyz;
   `)
   // Project each fragment back along the view ray. Screen-door fading
   // preserves the depth buffer used to draw the player's hidden silhouette.
   shader.fragmentShader='varying vec3 archPos; uniform vec2 archCentre; uniform float archAmount; uniform vec2 archSlope;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(archAmount>0. && archPos.y>.32){
     vec2 local=archPos.xz-archCentre;
     vec2 p=local-archSlope*(archPos.y-1.1);
     vec2 q=abs(vec2(dot(p,vec2(-${east},-${north})),dot(p,vec2(-${north},${east}))));
     vec2 extra=1.2*abs(vec2(dot(archSlope,vec2(-${east},-${north})),dot(archSlope,vec2(-${north},${east}))));
     vec2 d=q-vec2(2.35,9.3)-extra;
     float fade=archAmount*(1.-smoothstep(0.,.55,max(d.x,d.y)));
     float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     // Retain the far wall and its lamps, so the passage still has depth.
     vec2 west=vec2(-${east},-${north});
     float side=dot(local,west);
     bool farWall=abs(side)>1.94 && side*dot(archSlope,west)<0. && archPos.y<4.08;
     if(!farWall && noise<fade)discard;
    }
   `)
  }
 }
 return (state,dt)=>{
  const target=inArch(state)?1:0
  if(target)centre.value.set(...(inDvor(state)?[dx,-dy]:[cx,-cy]))
  amount.value=state.map?0:amount.value+Math.sign(target-amount.value)*Math.min(dt*5,Math.abs(target-amount.value))
  slope.value.set(Math.sin(state.r),Math.cos(state.r)).multiplyScalar(1/Math.tan(state.pitch))
 }
}
