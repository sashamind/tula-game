import {shoppingCentres} from './malls.js'
import {fireEscapes,roofs} from './rooftops.js'
import {parkSpot} from './snowman.js'
import {snowballs,snowFriends} from './snowballs.js'
import {tennisPlayer} from './tableTennis.js'
import {noirFront} from './noirFront.js'
import {noirPortals} from './noirPlan.js'
import {buildNoir} from './noirHall.js'
import {goal,startAnalytics} from './analytics.js'
import {mapSky} from './mapSky.js'
import {buildEcoPoint} from './ecoPoint.js'
import ascentPhoto from '../assets/murals/aske.jpg'
import laneView from '../assets/murals/lane.png'
import lukaPhoto from '../assets/murals/luka.png'
import {souvenirShop} from '../quests/gingerbread.js'
import {driving,carView} from './driving.js'
import {kiosk,pressKey} from '../quests/press.js'
import {outside,portals,roomName} from './oktavaInterior.js'
import {buildHall,entryFrames} from './oktavaHall.js'
import {arrival,needsArrival,introKey} from './arrival.js'
import {energyDisplay} from '../ui/energy.js'
import {streetScenes,streetKey} from '../quests/street.js'
import {touristStory,coffeePoints} from '../quests/tourist.js'
import {createArch} from './arch.js'
import {sidewalkPoints} from '../ui/sidewalk.js'
import {createPedestrians,stops} from '../characters/pedestrians.js'
import {roofTrim} from './roofTrim.js'
import {winterSquare,courtyardTree,treeSpot} from './winterSquare.js'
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
import {welcome,savedCharacter,characterKey} from '../ui/welcome.js'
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
let draw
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
 shoppingCentres(T,g.scene)
 const updateDaylight=createDaylight(T,world,g.scene,traffic.setLights)
 fireEscapes(T,scene)
 const trim=roofTrim(T,scene,g.scene)
 if(location.hash==='#start')history.replaceState(null,'',location.href.split('#')[0])
 let fresh=!location.hash
 try{fresh=fresh&&needsArrival(localStorage)}catch{}
 const story=touristStory()
 buildEcoPoint(T,scene)
 const street=streetScenes(T,scene,[ascentPhoto,laneView,lukaPhoto])
 const opponent=tennisPlayer(),friends=snowFriends()
 const pedestrians=createPedestrians(T,scene,[...friends,opponent,story.person,story.friend,...street.guests],location.hash)
 const updateSnow=snowballs(T,world,g.scene,state,pedestrians.people,friends,street.snowman.point)
 const radioRider=pedestrians.people.find(p=>p.radio)
 const tree=courtyardTree(T)
 scene.add(tree)
 const collisions=[{x:treeSpot[0],y:treeSpot[1],collisionRadius:.95,get hidden(){return !tree.visible}},...pedestrians.people,...street.obstacles]
 const drive=driving(state,collisions)
 const walkObstacles=[...collisions,...drive.obstacles]
 const drawCar=carView(T,g.scene,drive.car)
 drawCar(state)
 const square=winterSquare(T)
 scene.add(square)
 const updateFog=createFog(T,world)
 const updateMapSky=mapSky(T,world)
 const updateWeather=createWeather(T,world,g.scene,trim,square)
 const updateArch=createArch(T,g.scene,trim)
 entryFrames(T,scene)
 const hall=portals(state,()=>buildHall(T,g.scene),coffeePoints.find(p=>p.id==='volna'))
 noirFront(T,scene)
 const noir=noirPortals(state,()=>buildNoir(T,g.scene))
 const interaction=interactions([drive.point,kiosk,souvenirShop,...hall.points,...noir.points,...compile(),...coffeePoints.filter(p=>p.id!=='volna'&&p.id!=='surf'&&p.id!=='grp'),story.person,story.friend,...street.points,opponent,...sidewalkPoints(stops,pedestrians.bystanders)],state,localProgress(),story,drive.point)
 let intro
 function control(){
  intro=null
  bindInput(state,interaction,renderer.domElement)
 }
 function begin(character){
  draw=createPlayer(T,world,character)
  if(fresh)intro=arrival(T,scene,state,control)
  else control()
 }
 if(!location.hash){
  let time=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  intro=dt=>{
   if(!reduced)time+=dt
   return {actor:{visible:false,x:0,y:0,elevation:0,heading:0,tick:0},view:{
    x:-105,y:-47,elevation:4,w:145,r:.54+.15*Math.sin(time*.065),pitch:.69}}
  }
  welcome(T,world,!fresh,begin)
 }else begin(savedCharacter()??'boy')
 const updateEnergy=energyDisplay(state)
 let restarting=false
 const restart=document.querySelector('#restart')
 document.querySelector('#cancelRestart').onclick=()=>restart.close()
 document.querySelector('#confirmRestart').onclick=()=>{
  restarting=true
  try{
   for(const key of [introKey,characterKey,streetKey,pressKey,'gorod-t.position.v1','gorod-t.tourist.v1','gorod-t.wallet.v1','tula.progress.v1']){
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
 if(!/^#(?:[0-9]|m[23]?|oktava(?:-yard|-windows|-books|-lab|-coffee|-glass|-foyer|-stairs|-upstairs|-museum)?|noir(?:-moai|-surf|-surf-up|-grp|-stairs|-end|-front|-yard|-street)?|souvenirs|corner|tree|utug|gd|paradise|ladder[12]|kasha|snowman|snow|tennis|eco|drive|radio|couriers|press|bins|lane|tram|v|test)$/.test(location.hash)){
  const persist=rememberPosition(state)
  const save=()=>{if(!restarting&&!intro&&!state.interior&&!state.driving&&!state.roof)persist()}
  setInterval(save,1000)
  window.addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 }
 if(/^#m[23]?$/.test(location.hash))showMural(state,Number(location.hash[2]||1)-1)
 if(location.hash==='#snowman')Object.assign(state,{x:parkSpot[0]+1.08,y:parkSpot[1]-1.68,r:.57,w:14,pitch:.65,heading:Math.PI+.57})
 if(location.hash==='#snow')Object.assign(state,outside(54.6,20),{r:-2.13,w:24,pitch:.85})
 if(location.hash==='#tennis')Object.assign(state,outside(71.7,22.4),{r:2.58,w:13,pitch:.85})
 if(location.hash==='#eco')Object.assign(state,outside(12.8,37.5),{r:2.27,w:16,pitch:.68})
 if(/^#ladder[12]$/.test(location.hash)){
  const roof=roofs[Number(location.hash.at(-1))-1]
  Object.assign(state,roof.base,{r:roof.angle,w:24,pitch:.5,heading:Math.PI+roof.angle,elevation:0})
 }
 if(location.hash==='#tree'){
  const [x,y]=blockPoint(56.5,222)
  Object.assign(state,{x,y,r:1,w:14,pitch:.85,heading:-.57})
 }
 if(location.hash==='#kasha')Object.assign(state,outside(31,14.55),{r:-1.73,w:29,pitch:.86})
 if(location.hash==='#corner'){
  const [x,y]=blockPoint(15.15,21.25)
  Object.assign(state,{x,y,r:1.32,w:16,pitch:.6})
 }
 if(location.hash==='#souvenirs'){
  const [x,y]=blockPoint(15,101.27)
  Object.assign(state,{x,y,r:1.32,w:23,pitch:.55})
 }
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
 if(['#noir-yard','#noir-street'].includes(location.hash)){
  const street=location.hash==='#noir-street'
  const {x,y,elevation}=noir.points[street?6:0]
  Object.assign(state,{x,y,elevation,r:1+(street?Math.PI:0),w:16,pitch:.42})
 }
 if(location.hash==='#noir-front'){
  const {x,y,elevation}=noir.points.find(p=>p.title==='Войти · GRP')
  Object.assign(state,{x,y,elevation,r:1.01,w:16,pitch:.42})
 }
 if(location.hash==='#noir')noir.enter(0)
 if(location.hash==='#noir-surf')noir.enter(1)
 if(location.hash==='#noir-moai'){
  noir.enter(1)
  Object.assign(state,{x:61.57,y:4.7,r:-1.64,w:14,pitch:.36,heading:Math.PI/2})
 }
 if(location.hash==='#noir-surf-up'){
  noir.enter(1)
  Object.assign(state,{x:60,y:9,elevation:2.8,r:.12,w:14,pitch:.68})
 }
 if(location.hash==='#noir-grp')noir.enter(2)
 if(location.hash==='#noir-end'){noir.enter(0);Object.assign(state,{x:8,y:11.75,r:Math.PI+.24,w:21,pitch:.55,heading:0})}
 if(location.hash==='#noir-stairs'){noir.enter(2);Object.assign(state,{x:86.6,y:9.58,r:Math.PI-.08,w:16,pitch:.65,heading:0})}
 let mallView={
  "#utug":{x:-224,y:99,r:2.44,pitch:.29,w:72,elevation:5,title:"Утюг"},
  '#gd':{x:128,y:-15,r:-1.15,pitch:.42,w:157,elevation:9,title:"Гостиный двор"},
  '#paradise':{x:1,y:-74,r:-1.91,pitch:.42,w:88,elevation:6,title:"Парадиз"}
 }[location.hash]
 startAnalytics()
 let wasMap=false,wasDriving=false,wasInside=false,wasCafe=false
 let clock=new T.Clock()
 function frame(){const dt=Math.min(.1,clock.getDelta());
  if(state.map&&!wasMap)goal('map_open')
  if(state.driving&&!wasDriving)goal('car_enter')
  if(state.interior&&!state.interior.building&&!wasInside)goal('oktava_enter')
  const cafe=!!state.interior&&!state.interior.building&&roomName(state.x,state.y)==='Кофейня «Волна»'
  if(cafe&&!wasCafe)goal('volna_enter')
  wasMap=!!state.map;wasDriving=!!state.driving;wasInside=!!state.interior;wasCafe=cafe
  updateDaylight(state)
  if(state.interior){
   updateSnow(dt)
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
  if(mallView&&(state.moving||state.map||state.manual||state.jumpHeight))mallView=null
  syncView(mallView??opening?.view??state,camera,canopy)
  updateFog(state)
  updateWeather(state,dt)
  tree.visible=state.winter
  street.snowman.update(state.winter,dt)
  updateMapSky(state,dt)
  updateArch(state,dt)
  traffic(opening?.waiting?0:dt)
  updateSnow(dt,!!opening)
  pedestrians(dt,state)
  if(draw)draw(opening?.actor??state)
  else {renderer.clear();renderer.render(scene,camera)}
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
