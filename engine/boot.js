import {bindMusic} from '../audio/ambient.js'
import {createFootsteps} from '../audio/footsteps.js'
import {blockPoint} from '../world/navigation.js'
import {createDaylight} from './daylight.js'
import {createFog} from './fog.js'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {createScene} from './scene.js'
import {move,createState} from './movement.js'
import {syncView} from './camera.js'
import {bindInput} from './input.js'
import {createPlayer} from '../characters/player.js'
import {focus,showMural} from '../world/locations.js'
import {createTraffic} from '../traffic.js'
import {compile} from './content.js'
import {localProgress} from '../saves/progress.js'
import {interactions} from '../ui/interactions.js'

bindMusic()
const world=createScene(T)
const {scene,camera,renderer}=world
const draw=createPlayer(T,world)
const state=createState()
let canopy
async function startCity(g){
 const staticCars=g.scene.getObjectByName('StaticCars')
 if(staticCars)staticCars.visible=false
 const staticTram=g.scene.getObjectByName('StaticTram')
 if(staticTram)staticTram.visible=false
 const traffic=createTraffic(T,scene)
 scene.add(g.scene);g.scene.traverse(o=>{if(o.name.includes("Навес")||o.userData.name?.includes("Навес"))canopy=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.side=T.DoubleSide}});renderer.shadowMap.needsUpdate=true
 const updateDaylight=createDaylight(T,world,g.scene,traffic.setLights)
 const updateFog=createFog(T,world)
 const interaction=interactions(compile(),state,localProgress())
 bindInput(state,interaction,renderer.domElement)
 const footsteps=createFootsteps()
 if(/^#m[23]?$/.test(location.hash))showMural(state,Number(location.hash[2]||1)-1)
 if(location.hash==='#lane'){
  const [x,y]=blockPoint(34,260)
  Object.assign(state,{x,y,r:-2.1411,w:70})
 }
 if(location.hash==='#tram'){
  const [x,y]=blockPoint(204,15)
  Object.assign(state,{x,y,r:-.57,w:56})
 }
 if(location.hash==='#v')focus(state,'v')
 if(/^#[0-9]$/.test(location.hash))focus(state,Number(location.hash.slice(1)))
 if(location.hash=='#test'){state.keys.KeyW=1;for(let i=0;i<30;i++)move(state,.04);state.keys={};document.title='Walk '+state.y}
 let clock=new T.Clock()
 function frame(){const dt=Math.min(.1,clock.getDelta());
  move(state,dt)
  footsteps(state)
  syncView(state,camera,canopy)
  updateDaylight()
  updateFog(state)
  traffic(dt)
  draw(state)
  interaction.update()
  requestAnimationFrame(frame)
 }
 frame()
}
function failure(err){
 console.error(err)
 document.getElementById('loc').textContent='Не удалось загрузить город. Откройте Tula.html или проверьте доступность Tula.glb.'
}
const loader=new GLTFLoader()
const ASSET_INLINE=document.getElementById('city-data')?.textContent
const ready=g=>startCity(g).catch(failure)
if(ASSET_INLINE)loader.parse(Uint8Array.from(atob(ASSET_INLINE),c=>c.charCodeAt(0)).buffer,'',ready,failure)
else loader.load('Tula.glb',ready,e=>{
 const progress=e.total?Math.min(100,Math.round(100*e.loaded/e.total))+'%':(e.loaded/1048576).toFixed(1)+' МБ'
 document.getElementById('loc').textContent='Загрузка · '+progress
},failure)
