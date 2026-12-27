import {blockPoint,east,north,ground} from '../world/navigation.js'

const key='gorod-t.tourist.v1'
const stages=['ask','retry','walking','met','sound','done']
const speed=2.6
const yard=[[15.7,106],[53,106],[53,112],[77,112],[77,115]]
const stairs=[...yard,[163,115],[163,113],[170,113],[170,109],[174,109]]
const soviet=west=>[[15.7,15],[west,15]]
export const cafes={
 zernovaya:{name:'Зерновая',path:[[15.7,259],[28,259]],hint:'По проспекту до Учётного переулка.'},
 cup:{name:'Мистер Чашка',path:soviet(118)},
 natura:{name:'Натура',door:[96.5,17],path:soviet(94)},
 filippovsky:{name:'Филипповский',door:[154.5,17],path:soviet(152)},
 saldens:{name:'Салденс',door:[161,17],path:soviet(163)},
 flowers:{name:'Кофе и цветы',door:[187.5,17],path:soviet(185)},
 cult:{name:'Кофе Культ',door:[194,17],path:soviet(196)},
 pims:{name:'PIMS',door:[175,108],path:[...stairs,[174,111]],hint:'Во дворе Нуар Дома, наверху у ступеней.'},
 surf:{name:'Сёрф',door:[175,127],path:[...stairs,[174,124]],hint:'Во дворе Нуар Дома, по лестнице к вывеске SURF.'},
 volna:{name:'Волна',door:[156,284.5],path:[...yard,[115,115],[115,205],[116,205],[116,237],[121,237],[121,239],[151,239],[151,282],[154,282]],hint:'Во дворе «Октавы», слева под верандой.'}
}
export const coffeePoints=Object.entries(cafes).filter(([,c])=>c.door).map(([id,c])=>{
 const [x,y]=blockPoint(...c.door)
 return {id,x,y,elevation:ground(x,y),radius:2.8,offer:'coffee',title:c.name+' · кофе'}
})

function route(id){
 let last=blockPoint(15.7,91),length=0
 const segments=cafes[id].path.map(pair=>{
  const [x,y]=last
  last=blockPoint(...pair)
  const dx=last[0]-x,dy=last[1]-y
  const size=Math.hypot(dx,dy)
  length+=size
  return {x,y,dx,dy,size,end:length}
 })
 return {segments,length}
}

export function streetAngle(r,pitch){
 const right=north*Math.cos(r)+east*Math.sin(r)
 const up=(east*Math.cos(r)-north*Math.sin(r))*Math.sin(pitch)
 return Math.atan2(right,up)
}

export function touristStory(storage,now=Date.now){
 const visited=new Set()
 let destination='zernovaya'
 let stage='ask',departed=0,temporary=false
 try{
  storage??=window.localStorage
  const saved=JSON.parse(storage.getItem(key))
  if(saved&&stages.includes(saved.stage)&&Number.isFinite(saved.departed)){
   if(Object.hasOwn(cafes,saved.destination))destination=saved.destination
   if(Array.isArray(saved.visited))for(const id of saved.visited)if(Object.hasOwn(cafes,id))visited.add(id)
   stage=saved.stage
   departed=Math.min(now(),saved.departed)
  }
 }catch{temporary=true}
 let trip=route(destination)
 function change(next){
  stage=next
  if(next==='walking')departed=now()
  save()
 }
 function visit(id){
  if(visited.has(id)||!Object.hasOwn(cafes,id))return
  visited.add(id)
  save()
 }
 function direct(choice,direction){
  if(!['ask','retry'].includes(stage))return false
  const matches=Object.keys(cafes).filter(id=>Math.sign(cafes[id].path[0][1]-91)===direction)
  if(!matches.length)return false
  if(choice&&(!visited.has(choice)||!matches.includes(choice))){
   change('retry')
   return false
  }
  destination=choice||matches[Math.floor(Math.random()*matches.length)]
  trip=route(destination)
  change('walking')
  return true
 }
 function save(){
  try{storage.setItem(key,JSON.stringify({stage,departed,destination,visited:[...visited]}))}catch{temporary=true}
 }
 const person={id:'tourist',radius:3,elevation:0,phase:0,pace:0,coat:0x138c91,
  scarf:0xffb52f,legs:0x243650,skin:0xe9b58e,hat:0xff782e,height:.97,long:false,bag:true}
 function distance(){
  if(stage==='ask'||stage==='retry')return 0
  if(stage!=='walking')return trip.length
  return Math.min(trip.length,Math.max(0,now()-departed)*speed/1000)
 }
 person.step=()=>{
  const d=distance()
  const segment=trip.segments.find(s=>s.end>=d)
  const fraction=1-(segment.end-d)/segment.size
  const x=segment.x+fraction*segment.dx,y=segment.y+fraction*segment.dy
  person.elevation=ground(x,y)
  person.pace=stage==='walking'&&d<trip.length?1:0
  if(person.pace&&Math.hypot(x-person.x,y-person.y)>.001)person.heading=Math.atan2(x-person.x,person.y-y)
  if(!person.pace)person.heading=d?1:2.55
  Object.assign(person,{x,y,phase:d*2.7,title:stages.indexOf(stage)>=3?'Илья · поговорить':'Турист · поговорить'})
 }
 person.step()
 function journal(){
  if(stage==='ask')return ''
  if(stage==='retry')return 'Турист в оранжевой шапке у остановки «Проспект Ленина» сверяется с картой.'
  if(stage==='walking')return 'Подсказал туристу в оранжевой шапке, где выпить кофе.'
  if(stage==='met')return 'Илья · у кофейни «'+cafes[destination].name+'». Можно узнать о нём побольше.'
  if(stage==='sound')return 'Илья · звукорежиссёр. Может помочь со звуком во дворе «Октавы» у стойки со значками.'
  return 'Илья · звукорежиссёр. Помог вернуть звук во дворе «Октавы».'
 }
 return {person,change,journal,visit,visited,direct,get cafe(){return cafes[destination]},get stage(){return stage},get temporary(){return temporary},
  get arrived(){return distance()>=trip.length}}
}
