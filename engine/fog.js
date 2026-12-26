import {exploration,size,west,south} from '../world/exploration.js'

export function createFog(T,{scene}){
 const memory=exploration()
 const mask=new T.DataTexture(memory.data,size,size,T.RGBAFormat)
 mask.minFilter=mask.magFilter=T.LinearFilter
 mask.needsUpdate=true
 const enabled={value:true}
 const materials=new Set()
 scene.background=new T.Color(0x23333a).convertSRGBToLinear()
 scene.traverse(object=>{
  if(!object.isMesh)return
  for(const material of [object.material].flat())materials.add(material)
 })
 for(const material of materials){
  material.onBeforeCompile=shader=>{
   shader.uniforms.discovery={value:mask}
   shader.uniforms.useDiscovery=enabled
   shader.vertexShader='varying vec2 cityUV;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 localPos=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     localPos=instanceMatrix*localPos;
    #endif
    vec3 cityPos=(modelMatrix*localPos).xyz;
    cityUV=(vec2(cityPos.x,-cityPos.z)-vec2(${west}.0,${south}.0))/${size}.0;
   `)
   shader.fragmentShader='varying vec2 cityUV; uniform sampler2D discovery; uniform bool useDiscovery;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    if(useDiscovery){
     float seen=texture2D(discovery,cityUV).r;
     gl_FragColor.rgb=mix(vec3(0.13725,0.2,0.22745),gl_FragColor.rgb,smoothstep(0.,1.,seen));
    }
   `)
  }
 }
 return state=>{
  enabled.value=!state.fullCity
  if(enabled.value&&memory.reveal(state))mask.needsUpdate=true
 }
}
