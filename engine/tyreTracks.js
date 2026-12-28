// A rolling pair of ribbons, sampled at the rear axle. One mesh for both tyres.
export function tyreTracks(T,scene,snowHeight){
 const slots=1600,vertices=slots*6
 const position=new T.BufferAttribute(new Float32Array(vertices*3),3)
 const born=new T.BufferAttribute(new Float32Array(vertices),1)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',position)
 geometry.setAttribute('born',born)
 const time={value:0}
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
  side:T.DoubleSide,uniforms:{time},
  vertexShader:`
   attribute float born;
   uniform float time;
   varying float opacity;
   void main(){
    opacity=.58*(1.-smoothstep(8.,18.,time-born));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying float opacity;
   void main(){
    gl_FragColor=vec4(.025,.055,.10,opacity);
    #include <encodings_fragment>
   }`
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.frustumCulled=false
 scene.add(mesh)
 let index=0,last,latest=-Infinity
 function strip(a,b){
  const first=index*6
  for(const [i,p] of [a.left,a.right,b.left,b.left,a.right,b.right].entries()){
   position.setXYZ(first+i,...p)
   born.setX(first+i,time.value)
  }
  latest=time.value
  index=(index+1)%slots
  position.needsUpdate=born.needsUpdate=true
 }
 return (state,dt,winter)=>{
  time.value+=dt
  mesh.visible=winter&&!state.map&&time.value-latest<18
  if(!winter||!state.driving){last=null;return}
  const c=Math.cos(state.heading),s=Math.sin(state.heading)
  const x=state.x-1.38*s,z=-state.y-1.38*c
  const distance=last?Math.hypot(x-last.x,z-last.z):0
  if(last&&distance<.36)return
  const tyres=[-.78,.78].map(side=>{
   const px=x+side*c,pz=z-side*s
   const height=snowHeight(px,pz)
   if(height===undefined)return null
   const edge=k=>[px+k*c,height+.014,pz-k*s]
   return {left:edge(-.12),right:edge(.12)}
  })
  if(last&&distance<2.2){
   for(let i=0;i<2;i++)if(last.tyres[i]&&tyres[i])strip(last.tyres[i],tyres[i])
  }
  last={x,z,tyres}
 }
}
