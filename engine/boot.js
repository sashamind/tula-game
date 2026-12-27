import {arrival,needsArrival,introKey} from './arrival.js'
import {energyDisplay} from '../ui/energy.js'
import {streetScenes,streetKey} from '../quests/street.js'
import {touristStory,coffeePoints} from '../quests/tourist.js'
import {createArch} from './arch.js'
import {createPedestrians} from '../characters/pedestrians.js'
import {roofTrim} from './roofTrim.js'
import {winterSquare} from './winterSquare.js'
import {createWeather} from './weather.js'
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
import {rememberPosition} from '../saves/position.js'
import {localProgress} from '../saves/progress.js'
import {interactions} from '../ui/interactions.js'

bindMusic()
const world=createScene(T)
const {scene,camera,renderer}=world
const draw=createPlayer(T,world)
const state=createState()
const audio=createFootsteps()
state.sound=audio.play
let canopy
async function startCity(g){
 const staticCars=g.scene.getObjectByName('StaticCars')
 if(staticCars)staticCars.visible=false
 const staticTram=g.scene.getObjectByName('StaticTram')
 if(staticTram)staticTram.visible=false
 const traffic=createTraffic(T,scene)
 scene.add(g.scene);g.scene.traverse(o=>{if(o.name.includes("Навес")||o.userData.name?.includes("Навес"))canopy=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.side=T.DoubleSide}});renderer.shadowMap.needsUpdate=true
 const updateDaylight=createDaylight(T,world,g.scene,traffic.setLights)
 const trim=roofTrim(T,scene,g.scene)
 let fresh=!location.hash
 try{fresh=fresh&&needsArrival(localStorage)}catch{}
 const story=touristStory()
 const street=streetScenes(T,scene)
 const pedestrians=createPedestrians(T,scene,[story.person,story.friend,...street.guests])
 const collisions=[...pedestrians.people,...street.obstacles]
 const square=winterSquare(T)
 scene.add(square)
 const updateFog=createFog(T,world)
 const updateWeather=createWeather(T,world,g.scene,trim,square)
 const updateArch=createArch(T,g.scene,trim)
 const interaction=interactions([...compile(),...coffeePoints,story.person,story.friend,...street.points],state,localProgress(),story)
 let intro
 function control(){
  intro=null
  bindInput(state,interaction,renderer.domElement)
 }
 if(fresh){
  intro=arrival(T,scene,state,control)
 }else control()
 const updateEnergy=energyDisplay(state)
 let restarting=false
 const restart=document.querySelector('#restart')
 document.querySelector('#cancelRestart').onclick=()=>restart.close()
 document.querySelector('#confirmRestart').onclick=()=>{
  restarting=true
  try{
   for(const key of [introKey,streetKey,'gorod-t.position.v1','gorod-t.tourist.v1','gorod-t.wallet.v1','tula.progress.v1']){
    localStorage.removeItem(key)
   }
  }catch{
   restarting=false
   document.querySelector('#restartError').hidden=false
   return
  }
  if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
  location.reload()
 }
 // Explicit preview locations keep their own start and leave the save intact.
 if(!/^#(?:[0-9]|m[23]?|lane|tram|v|test)$/.test(location.hash)){
  const persist=rememberPosition(state)
  const save=()=>{if(!restarting&&!intro)persist()}
  setInterval(save,1000)
  window.addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 }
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
  updateDaylight(state)
  street.update(state.hour)
  const opening=intro?.(dt)
  if(!opening)move(state,dt,collisions)
  updateEnergy()
  audio.update(opening?.actor??state)
  syncView(opening?.view??state,camera,canopy)
  updateFog(state)
  updateWeather(state,dt)
  updateArch(state,dt)
  traffic(opening?.waiting?0:dt)
  pedestrians(dt,state)
  draw(opening?.actor??state)
  if(!opening)interaction.update()
  requestAnimationFrame(frame)
 }
 frame()
 requestAnimationFrame(()=>document.querySelector("#loading").hidden=true)
}
function failure(err){
 console.error(err)
 document.querySelector("#loading").textContent="Не удалось загрузить город. Обновите страницу."
 document.getElementById('loc').textContent='Не удалось загрузить город. Откройте Tula.html или проверьте доступность Tula.glb.'
}
const loader=new GLTFLoader()
const ASSET_INLINE=document.getElementById('city-data')?.textContent
const ready=g=>startCity(g).catch(failure)
if(ASSET_INLINE)loader.parse(Uint8Array.from(atob(ASSET_INLINE),c=>c.charCodeAt(0)).buffer,'',ready,failure)
else loader.load('Tula.glb',ready,e=>{
 const progress=e.total?Math.min(100,Math.round(100*e.loaded/e.total))+'%':(e.loaded/1048576).toFixed(1)+' МБ'
 document.querySelector('#loading span').textContent='Загрузка · '+progress
 if(e.total)document.querySelector('#loading progress').value=e.loaded/e.total
},failure)
