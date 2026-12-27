import {blockPoint,east,north} from '../world/navigation.js'


export const introKey='gorod-t.arrival.v1'
export function needsArrival(storage){
 return ![introKey,'gorod-t.position.v1','gorod-t.tourist.v1','gorod-t.street.v1','gorod-t.wallet.v1','tula.progress.v1'].some(k=>storage.getItem(k))
}
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>{const f=clamp(t);return f*f*(3-2*f)}
const west=10.85,south=90.75
// Lenina (OSM 438744001): west edge at 7.45–7.9 m, bus half-width 1.38 m.
const lane=5.2,berth=5.93,frontDoor=3.65
function lateral(travel){
 return lane+(berth-lane)*(smooth((travel+34)/28)-smooth((travel-5)/25))
}
const drive=5, duration=drive+13
const finalAngle=.56,finalPitch=.56
export function arrivalAt(time){
 const t=time-drive
 // Match cruising speed to the initial slope of the braking curve.
 const travel=t<0?-17+t*34/3:-17*(1-clamp(t/3))**2+31*clamp((t-6.1)/3.2)**2
 const walk=clamp((t-3.65)/1.6)
 const busWest=lateral(travel)
 const yaw=Math.atan2(lateral(travel-.5)-lateral(travel+.5),1)
 const w=berth+.99+(west-berth-.99)*walk
 const [x,y]=blockPoint(w,south)
 const doors=smooth((t-3)/.55)-smooth((t-5.45)/.55)
 return {travel,busWest,yaw,doors,x,y,walk,visible:t>=3.65,elevation:.16+.38*(1-smooth(w-7.12)),
  tick:(w-berth-.99)*Math.PI*1.35,moving:walk>0&&walk<1,heading:Math.atan2(-east,-north)}
}

function busModel(T){
 const bus=new T.Group(),cube=new T.BoxGeometry(),materials=new Map(),wheels=[],doors=[]
 const ink=0x172b39,cream=0xffeed0,red=0xe45135,glass=0x365466
 function part(x,y,z,w,h,d,color,lit=false,parent=bus,geometry=cube){
  const key=color+':'+lit
  if(!materials.has(key)){
   const Material=lit?T.MeshBasicMaterial:T.MeshLambertMaterial
   materials.set(key,new Material({color:new T.Color(color).convertSRGBToLinear()}))
  }
  const mesh=new T.Mesh(geometry,materials.get(key))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
  return mesh
 }
 part(0,.19,0,2.52,.025,10.7,0x293443)
 part(0,.52,0,2.48,.29,10.6,ink)
 part(.15,1.58,0,2.12,2.15,10.65,ink)
 part(0,2.86,0,2.52,.52,10.75,cream)
 part(0,3.21,-.65,1.74,.22,3.2,0xaab5b6)
 for(let i=0;i<8;i++)part(0,3.33,-1.85+i*.34,1.35,.03,.13,ink)
 for(const side of [-1,1]){
  for(const z of [-3.35,3.14]){
   const wheel=new T.Group()
   wheel.position.set(side*1.18,.59,z);bus.add(wheel);wheels.push(wheel)
   const disk=new T.CylinderGeometry(1,1,1,16).rotateZ(Math.PI/2)
   part(0,0,0,.29,.49,.49,0x192028,false,wheel,disk)
   part(.16*side,0,0,.06,.29,.29,0xaeb4be,false,wheel,disk)
   part(.2*side,.13,0,.03,.08,.08,ink,false,wheel,disk)
  }
  for(const [a,b] of side===1?[[-5.34,5.34]]:[[-5.34,-2.16],[-.64,2.89],[4.41,5.34]]){
   const z=(a+b)/2,d=b-a
   part(side*1.15,.88,z,.2,.79,d,red)
   part(side*1.15,1.3,z,.2,.2,d,cream)
   const count=Math.ceil(d/1.45)
   for(let i=0;i<count;i++){
    const c=a+(i+.5)*d/count
    part(side*1.17,2,c,.14,1.11,d/count-.09,glass)
    part(side*1.25,2.43,c,.02,.1,d/count-.12,0x91aab3)
    part(side*1.26,2.6,c,.02,.045,d/count-.08,0xffdb91,true)
   }
  }
  part(0,1.98,side*5.34,2.3,1.18,.07,glass)
  part(0,.98,side*5.34,2.45,.89,.1,red)
  part(0,.51,side*5.4,2.45,.15,.13,ink)
  for(const i of [-1,1])part(i*.88,.99,side*5.41,.4,.21,.08,side===1?0xffefb5:0xff3926,true)
 }
 for(const z of [-1.4,frontDoor]){
  part(-1.04,.59,z,.54,.08,1.5,0xffc15c,true)
  part(-.93,2.54,z,.06,.07,1.48,0xffda8c,true)
  for(const side of [-1,1]){
   const leaf=new T.Group()
   bus.add(leaf);doors.push({leaf,z,side})
   part(-1.29,1.6,0,.06,2.1,.74,ink,false,leaf)
   part(-1.33,1.7,0,.03,1.63,.61,glass,false,leaf)
   part(-1.36,1.51,side*.23,.03,1.72,.035,0xffbd49,true,leaf)
  }
 }
 const route='28'
 function display(text,x,y,z,width,height,angle=0){
  const canvas=document.createElement('canvas')
  canvas.height=128
  canvas.width=Math.round(128*width/height)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#13222b';ctx.fillRect(0,0,canvas.width,128)
  ctx.fillStyle='#ffcd68';ctx.font='bold 110px sans-serif';ctx.textAlign='center'
  ctx.fillText(text,canvas.width/2,104,canvas.width-16)
  const sign=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas)}))
  sign.position.set(x,y,z);sign.rotation.y=angle;bus.add(sign)
 }
 display('ПР-Т ЛЕНИНА',-1.27,2.85,1.1,2.42,.39,-Math.PI/2)
 display(route,-1.27,2.02,1.12,.64,.47,-Math.PI/2)
 display(route,0,2.77,5.4,.53,.34)
 display(route,0,2.77,-5.4,.53,.34,Math.PI)
 return {bus,pose({travel,busWest,yaw,doors:open}){
  bus.rotation.y=yaw
  bus.position.set(-busWest,0,south-frontDoor+travel)
  for(const wheel of wheels)wheel.rotation.x=travel/.49
  for(const {leaf,z,side} of doors)leaf.position.set(-.04*open,0,z+side*(.38+.72*open))
 }}
}

export function arrival(T,scene,state,done){
 const layer=document.querySelector('#arrival')
 const card=layer.querySelector('section'),next=layer.querySelector('#introNext')
 const start=layer.querySelector('#introStart')
 const skip=layer.querySelector('#introSkip')
 const grid=new T.Group()
 grid.position.set(27.5,0,-17.5);grid.rotation.y=-Math.atan2(north,east)
 const {bus,pose}=busModel(T)
 grid.add(bus);scene.add(grid)
 let time=0,step=0,finished=false
 const touch=matchMedia('(pointer:coarse)').matches
 const tips=touch?[
  ['Осмотрись','Веди пальцем по экрану, чтобы повернуть камеру. Меняй масштаб двумя пальцами. Двигайся джойстиком слева.'],
  ['Взаимодействие','Чтобы взаимодействовать с людьми и объектами, нажимай на подсказку на экране.']
 ]:[
  ['Осмотрись','Ходи с помощью WASD или стрелок. Зажми Shift для бега. Поворачивай камеру клавишами Q и E, меняй масштаб колёсиком.'],
  ['Взаимодействие','Клавиша F позволяет взаимодействовать с людьми и объектами.']
 ]
 document.body.classList.add('arriving')
 layer.hidden=false
 function finish(){
  if(finished)return
  finished=true
  layer.hidden=true
  document.body.classList.remove('arriving')
  window.removeEventListener('keydown',keys)
  grid.visible=false
  try{localStorage.setItem(introKey,'1')}catch{}
  const {x,y,heading}=arrivalAt(duration)
  Object.assign(state,{x,y,r:finalAngle,pitch:finalPitch,w:20,heading})
  done()
 }
 function advance(){
  if(step===tips.length)return finish()
  const [title,text]=tips[step++]
  card.querySelector('h2').textContent=title
  card.querySelector('p').textContent=text
  card.querySelector('small').textContent=step+' / '+tips.length+'   ·   ПРОСПЕКТ ЛЕНИНА'
  next.textContent=step===tips.length?'Начать прогулку':'Дальше'
  card.hidden=false
  next.focus({preventScroll:true})
 }
 function keys(e){
  if(e.code==='Escape'){e.preventDefault();finish()}
 }
 window.addEventListener('keydown',keys)
 skip.onclick=finish
 next.onclick=advance
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(reduced)time=duration
 start.hidden=reduced
 start.onclick=()=>{start.hidden=true}
 if(!reduced)start.focus({preventScroll:true})
 return dt=>{
  const before=time
  if(start.hidden&&!document.hidden)time=Math.min(duration,time+dt)
  for(const [cue,id] of [[drive+2.35,'brake'],[drive+3,'doors'],[drive+5.45,'shut']]){
   if(before<cue&&time>=cue)state.sound?.(id)
  }
  const frame=arrivalAt(time)
  if(time>0&&time<drive+9.3){
   const departing=time>drive+6.1
   frame.bus={
    departing,
    speed:departing?clamp((time-drive-6.1)/2):1-clamp((time-drive)/3),
    level:(.54+.46*smooth(time/7))*(1-smooth((time-drive-6.6)/2.7))
   }
  }
  frame.footfall=frame.moving&&Math.floor(frame.tick/Math.PI)>Math.floor(arrivalAt(before).tick/Math.PI)
  pose(frame)
  const aspect=innerWidth/innerHeight
  const factor=Math.max(.48,aspect/1.55)
  const approach=smooth((time-1.6)/6.7)
  const exit=smooth((time-drive-3.6)/1.65)
  const turn=smooth((time-drive-5.7)/4.7)
  const follow=1-smooth((time-5)/4)
  const settle=smooth((time-16.5)/1.5)
  const offset=turn*(1-settle)
  const [cx,cy]=blockPoint(frame.busWest+(9-frame.busWest)*approach+(west-9)*exit+1.1*offset,
    south+(Math.min(0,frame.travel)-frontDoor)*follow-1.6*(1-follow)*(1-exit)+1.85*offset)
  const wide=Math.max(68,Math.min(126,108*aspect))
  const close=Math.min(24,18*aspect)
  const framing=Math.max(11,Math.min(25,16*aspect/1.24))
  const width=wide+(close-wide)*approach+(framing-close)*turn
  const r=-2.72+.47*approach+(finalAngle-2*Math.PI+2.25)*turn
  const pitch=.88+.2*approach+.17*Math.sin(Math.PI*turn)+(finalPitch-1.08)*turn
  if(time===duration&&!step){grid.visible=false;advance()}
  return {waiting:!start.hidden,actor:frame,view:{x:cx,y:cy,r,pitch,elevation:0,w:width/factor*(1-settle)+20*settle}}
 }
}
