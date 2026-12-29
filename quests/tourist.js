import {goal} from '../engine/analytics.js'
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
 cult:{name:'Кофе Культ',door:[194,17],path:soviet(196)},
 grp:{name:'GRP',door:[174.7,103.72],path:[...stairs,[174,106]],hint:'Во дворе Нуар Дома, наверху по ступеням и направо от PIMS.'},
 surf:{name:'Сёрф',door:[175,127],path:[...stairs,[174,124]],hint:'Во дворе Нуар Дома, по лестнице к вывеске SURF.'},
 volna:{name:'Волна',door:[156,281.6],path:[...yard,[115,115],[115,205],[116,205],[116,237],[121,237],[121,239],[151,239],[151,282],[154,282]],hint:'Во дворе «Октавы», слева под верандой.'}
}
export const coffeePoints=Object.entries(cafes).filter(([,c])=>c.door).map(([id,c])=>{
 const [x,y]=blockPoint(...c.door)
 return {id,x,y,elevation:ground(x,y),radius:2.8,offer:'coffee',title:c.name+' · кофе'}
})

export const startSouth=99.4
const onAvenue=value=>Number.isFinite(value)&&value>=27&&value<=240
function route(origin,path){
 let last=blockPoint(15.7,origin),length=0
 const segments=path.map(pair=>{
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
 const turns=new Map(),lastAsked=new Map()
 let destination='zernovaya'
 let origin=startSouth,stop=null
 let meeting=null,metAnna=false
 let stage='ask',departed=0,temporary=false
 try{
  storage??=window.localStorage
  const saved=JSON.parse(storage.getItem(key))
  if(saved&&stages.includes(saved.stage)&&Number.isFinite(saved.departed)){
   if(saved.destination==='flowers')destination='cult'
   else if(saved.destination==='pims')destination='grp'
   else if(Object.hasOwn(cafes,saved.destination))destination=saved.destination
   if(Array.isArray(saved.visited))for(const previous of saved.visited){
    const id=previous==='flowers'?'cult':previous
    if(Object.hasOwn(cafes,id))visited.add(id)
   }
   for(const [topic,count] of Object.entries(saved.turns||{})){
    if(Number.isSafeInteger(count)&&count>0)turns.set(topic,count)
   }
   for(const [topic,time] of Object.entries(saved.lastAsked||{})){
    if(Number.isFinite(time))lastAsked.set(topic,Math.min(time,now()))
   }
   stage=saved.stage
   if(stage!=='ask'&&onAvenue(saved.origin))origin=saved.origin
   else if(stage==='retry')origin=91
   if(stage==='retry'&&onAvenue(saved.stop)&&saved.stop!==origin)stop=saved.stop
   if(stages.indexOf(stage)>=3){
    meeting=Number.isFinite(saved.meeting)?Math.min(now(),saved.meeting):now()-65000
    metAnna=saved.metAnna===true
   }
   departed=Math.min(now(),saved.departed)
  }
 }catch{temporary=true}
 function itinerary(){
  if(stop===null)return route(origin,cafes[destination].path)
  // At the ends of the walkable stretch, turn back a few steps to wait.
  const path=[]
  if(origin===27&&stop===31)path.push([15.7,24])
  if(origin===240&&stop===236)path.push([15.7,243])
  path.push([15.7,stop])
  return route(origin,path)
 }
 let trip=itinerary()
 function change(next){
  if(next==='met'&&meeting===null)meeting=now()
  if(stage==='ask'&&(next==='walking'||next==='retry'))goal('tourist_start')
  if(next==='done'&&stage!=='done')goal('tourist_done')
  stage=next
  if(next==='walking'||next==='retry')departed=now()
  save()
 }
 function visit(id){
  if(visited.has(id)||!Object.hasOwn(cafes,id))return
  visited.add(id)
  save()
 }
 function direct(choice,direction){
  if(!['ask','retry'].includes(stage))return false
  if(direction!==1&&direction!==-1)return false
  if(choice&&!visited.has(choice))return false
  if(stop!==null&&distance()<trip.length)return false
  origin=stop??origin
  const matches=Object.keys(cafes).filter(id=>Math.sign(cafes[id].path[0][1]-origin)===direction)
  if(choice&&!matches.includes(choice)){
   stop=Math.max(27,Math.min(240,origin+direction*12))
   if(stop===origin)stop=origin-direction*4
   trip=itinerary()
   change('retry')
   person.step()
   return false
  }
  stop=null
  destination=choice||matches[Math.floor(Math.random()*matches.length)]
  trip=itinerary()
  change('walking')
  return true
 }
 function available(topic){
  if(['thanks','waiting','anna-1'].includes(topic))return !turns.has(topic)
  const delay=topic==='plans'||topic==='anna-0'?180000:120000
  return !lastAsked.has(topic)||now()-lastAsked.get(topic)>=delay
 }
 function nextLine(topic,lines,asked=false){
  if(asked)lastAsked.set(topic,now())
  const count=turns.get(topic)||0
  turns.set(topic,count+1)
  save()
  return lines[count%lines.length]
 }
 function save(){
  try{storage.setItem(key,JSON.stringify({lastAsked:Object.fromEntries(lastAsked),turns:Object.fromEntries(turns),meeting,metAnna,stage,departed,destination,origin,stop,visited:[...visited]}))}catch{temporary=true}
 }
 const person={id:'tourist',heading:2.55,radius:3,elevation:0,phase:0,pace:0,coat:0x138c91,
  scarf:0xffb52f,legs:0x243650,skin:0xe9b58e,hat:0xff782e,height:.97,long:false,bag:true}
 function distance(){
  if(stage==='ask'||(stage==='retry'&&stop===null))return 0
  if(stage!=='walking'&&stage!=='retry')return trip.length
  return Math.min(trip.length,Math.max(0,now()-departed)*speed/1000)
 }
 function position(d){
  const segment=trip.segments.find(s=>s.end>=d)
  const fraction=1-(segment.end-d)/segment.size
  const x=segment.x+fraction*segment.dx,y=segment.y+fraction*segment.dy
  return {x,y,elevation:ground(x,y),phase:d*2.7}
 }
 const friend={id:'anna',x:0,y:0,heading:0,phase:0,pace:0,coat:0x9c416a,scarf:0xffe6ac,legs:0x283154,skin:0xefbc94,hat:0xffcdaa,height:.92,long:true,bag:true}
 friend.step=()=>{
  if(meeting===null){
   friend.hidden=true
   friend.radius=0
   return
  }
  const elapsed=now()-meeting-60000
  const remaining=Math.max(0,10-Math.max(0,elapsed)*.002)
  const d=trip.length-2-remaining
  const pos=position(d),ahead=position(d+.1)
  Object.assign(friend,pos,{hidden:elapsed<0,radius:elapsed>=0&&!remaining?2.6:0,
   heading:Math.atan2(ahead.x-pos.x,pos.y-ahead.y),pace:remaining?1:0,
   title:metAnna?'А. · поговорить':'Подруга И. · поговорить'})
 }
 friend.step()
 function introduce(){
  if(!friend.radius)return
  metAnna=true
  friend.step()
  save()
 }
 person.step=()=>{
  const d=distance()
  const pos=position(d),{x,y}=pos
  const lost=stage==='retry'&&stop!==null
  person.pace=(stage==='walking'||lost)&&d<trip.length?1:0
  person.radius=lost&&person.pace?0:3
  if(person.pace&&Math.hypot(x-person.x,y-person.y)>.001)person.heading=Math.atan2(x-person.x,person.y-y)
  if(!person.pace)person.heading=d?1:2.55
  Object.assign(person,{...pos,title:stages.indexOf(stage)>=3?'И. · поговорить':'Турист · поговорить'})
 }
 person.step()
 function ilyaNote(){
  if(stage==='ask')return ''
  if(stage==='retry'){
   if(stop===null)return 'Турист в оранжевой шапке рядом с лавкой сверяется с картой.'
   if(stop===startSouth)return 'Турист в оранжевой шапке вернулся к сувенирной лавке.'
   const side=stop<startSouth?'в сторону Советской':'в сторону Учётного переулка'
   return 'Турист в оранжевой шапке ушёл по проспекту '+side+'. Кажется, я указал ему неверную дорогу.'
  }
  if(stage==='walking')return 'Подсказал туристу в оранжевой шапке, где выпить кофе.'
  if(stage==='met')return 'И. · у кофейни «'+cafes[destination].name+'». Можно узнать о нём побольше.'
  if(stage==='sound')return 'И. · звукорежиссёр и художник по звуку.'
  return 'И. · звукорежиссёр. Помог вернуть звук во дворе «Октавы».'
 }
 function journal(){
  return ilyaNote()+(metAnna?'\nА. · подруга И. Снимает город на видео.':'')
 }
 return {available,nextLine,friend,introduce,get metAnna(){return metAnna},person,change,journal,visit,visited,direct,get cafe(){return cafes[destination]},get stage(){return stage},get temporary(){return temporary},
  get arrived(){return stage!=='retry'&&distance()>=trip.length}}
}
