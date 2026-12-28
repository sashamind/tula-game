import {driving,carView} from './driving.js'
import {kiosk,pressKey} from '../quests/press.js'
import {outside,portals} from './oktavaInterior.js'
import {buildHall,entryFrames} from './oktavaHall.js'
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

const musicEnabled=bindMusic()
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
 const pedestrians=createPedestrians(T,scene,[story.person,story.friend,...street.guests],location.hash)
 const radioRider=pedestrians.people.find(p=>p.radio)
 const collisions=[...pedestrians.people,...street.obstacles]
 const drive=driving(state,collisions)
 const walkObstacles=[...collisions,...drive.obstacles]
 const drawCar=carView(T,g.scene,drive.car)
 drawCar(state)
 const square=winterSquare(T)
 scene.add(square)
 const updateFog=createFog(T,world)
 const updateWeather=createWeather(T,world,g.scene,trim,square)
 const updateArch=createArch(T,g.scene,trim)
 entryFrames(T,scene)
 const hall=portals(state,()=>buildHall(T,g.scene),coffeePoints.find(p=>p.id==='volna'))
 const interaction=interactions([drive.point,kiosk,...hall.points,...compile(),...coffeePoints.filter(p=>p.id!=='volna'),story.person,story.friend,...street.points],state,localProgress(),story,drive.point)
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
   for(const key of [introKey,streetKey,pressKey,'gorod-t.position.v1','gorod-t.tourist.v1','gorod-t.wallet.v1','tula.progress.v1']){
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
 if(!/^#(?:[0-9]|m[23]?|oktava(?:-yard|-windows|-books|-lab|-coffee|-glass|-foyer|-stairs|-upstairs|-museum)?|drive|radio|couriers|press|bins|lane|tram|v|test)$/.test(location.hash)){
  const persist=rememberPosition(state)
  const save=()=>{if(!restarting&&!intro&&!state.interior&&!state.driving)persist()}
  setInterval(save,1000)
  window.addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 }
 if(/^#m[23]?$/.test(location.hash))showMural(state,Number(location.hash[2]||1)-1)
 if(location.hash==='#drive')drive.preview()
 if(location.hash==='#radio'){
  const [x,y]=blockPoint(59,16.7)
  Object.assign(state,{x,y,r:2.05,w:17})
 }
 if(location.hash==='#couriers'){
  const [x,y]=blockPoint(125,16.3)
  Object.assign(state,{x,y,r:2.14,w:18})
 }
 if(location.hash==='#press'){
  const [x,y]=blockPoint(15,36)
  Object.assign(state,{x,y,r:-2.14,w:16})
 }
 if(location.hash==='#bins')Object.assign(state,outside(89.1,-28),{r:2,w:17})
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
 const previews={
  '#oktava':[10.2,18.5,1.36,29],
  '#oktava-windows':[25.35,20.9,.13,24],
  '#oktava-books':[49.65,21.65,-.05,20],
  '#oktava-lab':[63.5,22,.04,21],
  '#oktava-coffee':[7.42,6.45,1.28,20],
  '#oktava-yard':[15.65,5.55,Math.PI-.07,24],
  '#oktava-editor':[15.75,5.25,-.28,10],
  '#oktava-glass':[9,5.1,-.28,21],
  '#oktava-foyer':[11.2,13.65,Math.PI,19],
  '#oktava-upstairs':[79.6,16.93,Math.PI/2,20],
  '#oktava-stairs':[74.35,10.85,-2.16,18],
  '#oktava-museum':[74.8,14.4,-Math.PI/2,24]
 }
 const preview=previews[location.hash]
 if(preview){
  hall.enter(37.2)
  const [x,y,r,w]=preview
  Object.assign(state,{x,y,r,w,heading:Math.PI+r,pitch:y>20?.36:.44})
 }
 let clock=new T.Clock()
 function frame(){const dt=Math.min(.1,clock.getDelta());
  updateDaylight(state)
  if(state.interior){
   state.w=Math.min(34,state.w)
   radioRider.step(dt)
   move(state,dt,state.interior.people)
   updateEnergy()
   audio.update(state)
   syncView(state,camera)
   state.interior.update(state,dt)
   draw(state)
   interaction.update()
   requestAnimationFrame(frame)
   return
  }
  street.update(state.hour)
  const opening=intro?.(dt)
  if(state.driving)drive.step(dt,!!document.querySelector('dialog[open]'))
  else if(!opening)move(state,dt,walkObstacles)
  drawCar(state)
  updateEnergy()
  audio.update(opening?.actor??state,musicEnabled()&&!opening?radioRider:null,state.driving?drive.car:null)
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
else loader.load(document.currentScript?.dataset.model||'Tula.glb',ready,e=>{
 const progress=e.total?Math.min(100,Math.round(100*e.loaded/e.total))+'%':(e.loaded/1048576).toFixed(1)+' МБ'
 document.querySelector('#loading span').textContent='Загрузка · '+progress
 if(e.total)document.querySelector('#loading progress').value=e.loaded/e.total
},failure)
