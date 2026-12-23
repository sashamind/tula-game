export function createScene(T){
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<800
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,900),renderer=new T.WebGLRenderer({antialias:true,stencil:true});
renderer.outputEncoding=T.sRGBEncoding;renderer.setPixelRatio(Math.min(mobile?1.35:2,devicePixelRatio));document.body.append(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(0xffebce,.88)
sun.position.set(-215,240,133);sun.target.position.set(-95,0,10)
Object.assign(sun.shadow.camera,{left:-245,right:245,top:245,bottom:-245,near:1,far:800});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(mobile?2048:4096);sun.castShadow=true;sun.shadow.bias=-.00036;sun.shadow.normalBias=.22
const sky=new T.HemisphereLight(0xe4f0ff,0xffddb5,.61)
scene.add(sun,sun.target,sky)
const resize=()=>renderer.setSize(innerWidth,innerHeight)
window.addEventListener('resize',resize)
resize()
return {scene,camera,renderer,sun,sky}
}
