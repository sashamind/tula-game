import {courtPoint,walk} from '../world/navigation.js'
import {length,depth} from './noirPlan.js'
import {outside} from './oktavaInterior.js'

// Share the street meshes with the outdoor scene. Align the public floor's
// window line with the Engels elevation of the deeper factory shell.
export function streetView(T,city,courtyard=false,noir=false){
 const street=new T.Group()
 const origin=outside(0,courtyard?0:-40.16)
 if(noir){
  const [x,y]=courtPoint(length,courtyard?0:-depth)
  street.rotation.y=-Math.atan2(-walk.uy,-walk.ux)
  street.position.set(-x,courtyard?-.96:-.16,y).applyAxisAngle(new T.Vector3(0,1,0),street.rotation.y)
 }else{
 street.rotation.y=-Math.atan2(.847215,.531251)
 street.position.set(-origin.x,courtyard?-.2:-.16,origin.y).applyAxisAngle(new T.Vector3(0,1,0),street.rotation.y)
 }
 if(!courtyard)street.position.z-=noir?depth:26
 street.updateMatrixWorld()
 city.updateMatrixWorld()
 const region=courtyard?new T.Box3(new T.Vector3(-25,-2,0),new T.Vector3(50,22,44)):new T.Box3(new T.Vector3(-22,-2,-67),new T.Vector3(90,22,-26))
 if(noir)region.max.x=130
 const shaders=new Map()
 city.traverseVisible(o=>{
  if(!o.isMesh)return
  const name=o.userData.name||o.name
  if(noir&&name.startsWith('NOIR')&&!/Общий|Туи/.test(name))return
  if(!noir&&name.startsWith('ОКТАВА')&&!(courtyard&&/Двор|Башня|Галерея и лестница|Корпус/.test(name)))return
  const transform=new T.Matrix4().multiplyMatrices(street.matrixWorld,o.matrixWorld)
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  if(!o.geometry.boundingBox.clone().applyMatrix4(transform).intersectsBox(region))return
  if(!shaders.has(o.material)){
   const mat=new T.MeshLambertMaterial({color:o.material.color,side:T.DoubleSide})
   mat.customProgramCacheKey=()=>courtyard?'volna-yard':'engels-street'
   mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 streetPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     streetPos=(modelMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader='varying vec3 streetPos;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     #ifdef NOIR
      #ifdef COURTYARD
       if(streetPos.z<.03||streetPos.z>38.)discard;
      #else
       if(streetPos.z> -25.82||streetPos.z< -64.)discard;
      #endif
     #elif defined(COURTYARD)
      if(streetPos.z<0.||streetPos.z>44.||(streetPos.z<.29&&streetPos.y>.02))discard;
      // Intersect the orthographic sight line with the cafe glass at z=0.
      vec3 towardCamera=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
      vec2 pane=streetPos.xy-streetPos.z*towardCamera.xy/towardCamera.z;
      if(pane.x<3.||pane.x>20.||pane.y<0.||pane.y>4.94)discard;
     #else
     if(streetPos.z> -26.04||streetPos.z< -67.||streetPos.x< -22.||streetPos.x>90.)discard;
     #endif
    `)
   }
   if(courtyard)mat.defines={COURTYARD:1}
   if(noir)mat.defines={...mat.defines,NOIR:1}
   shaders.set(o.material,mat)
  }
  const mesh=new T.Mesh(o.geometry,shaders.get(o.material))
  mesh.matrixAutoUpdate=false;mesh.matrix.copy(o.matrixWorld)
  street.add(mesh)
 })
 return street
}
