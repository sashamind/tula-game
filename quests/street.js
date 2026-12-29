import {bucket,snowmanState,buildSnowman} from '../engine/snowman.js'
import {goal} from '../engine/analytics.js'
import {murals as art,muralCard} from '../ui/murals.js'
import {outside} from '../engine/oktavaInterior.js'
import {blockPoint,ground} from '../world/navigation.js'
import {showMural} from '../world/locations.js'

export const streetKey='gorod-t.street.v1'
const hours={cup:[8,23],zernovaya:[8,21],volna:[9,21],surf:[8,22],grp:[8,22],saldens:[11,24],filippovsky:[9,23],cult:[8,22],natura:[9,23]}
export function closedHours(id,hour){
 const range=hours[id]
 if(range&&(hour<range[0]||hour>=range[1]))return range.map(n=>String(n).padStart(2,'0')+':00').join('–')
}

export function streetProgress(storage){
 let data={art:[],items:[],searched:{}},temporary=false
 try{
  storage??=window.localStorage
  const saved=JSON.parse(storage.getItem(streetKey))
  if(Array.isArray(saved?.art)&&Array.isArray(saved.items)&&saved.searched)data=saved
 }catch{temporary=true}
 function save(){
  try{storage.setItem(streetKey,JSON.stringify(data))}catch{temporary=true}
 }
 function discover(i){
  if(data.art.includes(i))return false
  data.art.push(i)
  save()
  return true
 }
 function search(id,now=Date.now()){
  if(now-data.searched[id]<1800000)return 'Ты уже здесь смотрел. Пока ничего нового.'
  data.searched[id]=now
  let result
  if(id==='lane'&&!data.painting){
   data.painting=true
   goal('painting_found')
   data.items.push('Картина в потёртой раме')
   result='За баком стоит картина. На обороте карандашом выведены две буквы — «А. К.». Ты забираешь её с собой.'
  }else if(id==='yard'&&!data.snowBucket&&!data.items.includes(bucket)){
   data.items.push(bucket)
   result='Под картонкой нашлось жестяное ведро. Немного помятое, но целое.'
  }else{
   const item=['Газетная вырезка','Пакет с пакетами','Пустой баллончик',null,null][Math.floor(Math.random()*5)]
   if(item&&!data.items.includes(item))data.items.push(item)
   result=item?'Находка · '+item:'Только мокрый картон. Ничего интересного.'
  }
  save()
  return result
 }
 return {data,discover,search,snowman:snowmanState(data,save),get temporary(){return temporary}}
}

export function parkConversation(found){
 return ['park-walk',['Добрый вечер!','Привет! Как прогулка?'],
  ['Часто здесь гуляете?',['Да, я тут рядом живу. Иногда после работы делаю круг по скверу.','Частенько. Люблю, когда здесь фонари зажигаются.']],
  ['А куда ещё можно прогуляться?',['Я иногда до «Октавы» дохожу. Мне там нравится разглядывать рисунки на стенах.','Можно заглянуть во двор «Октавы». Я там каждый раз что-нибудь новое замечаю.'],
   found
    ? ['Я там скалолаза заметил. А вам что нравится?',['Мне тоже он нравится! А ещё жёлтые линии у переулка.','Я люблю тот рисунок с белой лентой на торце.']]
    : ['А что там посмотреть?',['Посмотрите на ладони над верандой. По ним крошечный скалолаз карабкается.','Над верандой есть рисунок с огромными руками. Попробуйте найти на нём человечка.']]]]
}

export function streetDialogue([topic,openers,...choices],add,next,available){
 const ready=choices.some((_,i)=>available(topic+i))
 const bubble=add('p',ready?next(topic,openers):next(topic+'-bye',['Ну, всего доброго!','Ладно, не буду задерживать.']))
 bubble.className='speech'
 choices.forEach(([label,answers,followUp],i)=>{
  const key=topic+i
  if(!available(key))return
  const button=add('button',label)
  button.onclick=()=>{
   bubble.textContent=next(key,answers,true)
   if(!followUp){button.hidden=true;return}
   button.textContent=followUp[0]
   button.onclick=()=>{
    bubble.textContent=next(key+'-more',followUp[1],true)
    button.hidden=true
   }
  }
 })
}

export function streetScenes(T,scene,photos){
 const progress=streetProgress()
 const bag=document.querySelector('#finds')
 function refresh(){
  const {items,art:found}=progress.data
  bag.hidden=!items.length&&!found.length
  bag.replaceChildren()
  function row(tag,text){
   const el=document.createElement(tag)
   el.textContent=text
   bag.append(el)
   return el
  }
  if(items.length){
   row('strong','Находки')
   for(const item of items)row('p',item)
   if(progress.data.painting)row('small','На обороте — «А. К.»')
  }
  if(found.length){
   row('strong','Муралы «Октавы» · '+found.length+' / '+art.length)
   for(const i of found){
    const details=row('details','')
    const summary=document.createElement('summary')
    summary.textContent=art[i].title
    const card=document.createElement('section')
    muralCard(card,art[i],photos[i])
    details.append(summary,card)
   }
  }
  if(progress.temporary)row('small','Сохранено только в этой вкладке')
 }
 refresh()
 const points=art.map(({title},i)=>{
  const pos={}
  showMural(pos,i)
  return {x:pos.x,y:pos.y,elevation:ground(pos.x,pos.y),radius:5,title:'Мурал · '+title,inspect(add,next,available,sound){
   const fresh=progress.discover(i)
   if(fresh)goal('mural_'+(i+1))
   sound?.(fresh?'find':'menu')
   muralCard(add('section',''),art[i],photos[i])
   add('p',(fresh?'Добавлено в коллекцию':'Уже в коллекции')+' · '+progress.data.art.length+' / '+art.length)
   refresh()
  }}
 })
 const snowman=buildSnowman(T,scene,progress.snowman,refresh)
 points.push(snowman.point)
 const guests=[],obstacles=[snowman.point]
 function guest(w,s,title,coat,start,end,lines){
  const [x,y]=blockPoint(w,s)
  const p={x,y,title,local:start===18?'evening':'passerby',elevation:0,radius:2.6,coat,legs:0x263645,skin:0xe9b58e,hat:0x512e24,scarf:0xf9d380,height:.93,phase:0,pace:0,heading:1.9,long:true,
   step(){},start,end,inspect(add,next=(_,list)=>list[0],available=()=>true,hour){
    streetDialogue(lines(hour),add,next,available)
   }}
  guests.push(p)
  points.push(p)
  return p
 }
 const man=guest(17.02,20.72,'Мужчина у стены',0x70644d,0,24,hour=>hour>=6&&hour<23?dayStory():nightStory())
 Object.assign(man,{local:'wall',seated:true,heading:1.04,hat:0x414849,scarf:0x843f33,long:false})
 const dayStory=()=>progress.data.painting?
  ['found',['А, у вас та самая картина из Центрального переулка!','Можно ещё разок взглянуть? Уж больно знакомый двор.'],
   ['Узнаёте место?',['Я сперва думал, наш двор. Но у нас арки нет.','Даже не знаю. Такие окна у нас через дом.']],
   ['А вы не видели, кто её оставил?',['Нет, она уже стояла, когда я пришёл.','Спросите у тех, кто тут ночью гуляет.']]]:
  ['frame',['Слушайте, я тут вспомнил… В Центральном переулке за зелёным баком картина стоит. В раме, целая.','Вы картину-то нашли? Я всё думаю, вдруг её просто забыли.'],
   ['А где именно?',['В Центральном переулке. Там зелёный бак, за ним рама торчит.','В Центральном, за зелёным баком. Со стороны улицы почти не видно.']],
   ['А что на ней?',['Город какой-то. Я издалека вообще решил, что зеркало.','Дома, окна… Я ещё подумал, кто ж такое выбрасывает?']]]
 guest(69,144.9,'Девушка на прогулке',0xb64c66,18,23,()=>parkConversation(progress.data.art.includes(0)))
 const nightStory=()=>progress.data.painting?
  ['nightFound',['Ого, так это вы картину из переулка забрали?','Вы поаккуратнее с рамой, там гвоздик торчит.'],
   ['Вы видели, кто её принёс?',['Я только слышал, как рама об асфальт стукнула.','Нет, я к тому времени уже за угол свернул.']],
   ['Как вам вообще картина?',['Я бы повесил. У меня как раз пятно на обоях.','А рама-то какая! Сейчас такие поищи ещё.']]]:
  ['night',['А я ведь сегодня в Центральном переулке чуть с картиной не поздоровался. Она там за зелёным баком стоит.','В Центральном переулке за баком всё ещё стоит та картина. Вроде и ночь, а окно на ней светится.'],
   ['Это где?',['В Центральном переулке, за зелёным баком.','В Центральном. Загляните за бак, там рама.']],
   ['С картиной?',['Ну да. Думал, в окне кто-то стоит. А окно нарисовано.','Я без очков ночью и с манекеном как-то разговорился.']]]
 const box=new T.BoxGeometry()
 function bin(id,{x,y},angle){
  const group=new T.Group()
  group.position.set(x,.17,-y)
  group.rotation.y=angle
  function part(color,a,b,c,width,height,depth){
   const m=new T.Mesh(box,new T.MeshStandardMaterial({color}))
   m.scale.set(width,height,depth)
   m.position.set(a,b,c)
   group.add(m)
  }
  part(0x216456,0,.68,0,1.35,1.05,.94)
  part(0x193b37,0,1.25,0,1.47,.13,1.04)
  for(const side of [-1,1]){
   part(0x242931,side*.5,.1,0,.18,.2,.7)
   part(0xffc44d,side*.47,.88,.48,.19,.09,.03)
  }
  const silhouette=new T.Mesh(new T.BoxGeometry(1.47,1.22,1.04),new T.MeshBasicMaterial({
   color:0x65c7ad,transparent:true,opacity:.48,depthFunc:T.GreaterDepth,depthWrite:false,side:T.FrontSide
  }))
  silhouette.position.y=.69
  silhouette.visible=false // Контейнеры не видны сквозь стены.
  group.add(silhouette)
  const painting=new T.Group()
  if(id==='lane'){
   for(const [color,z,width,height] of [[0x914b25,.59,.78,1.04],[0xffdf92,.62,.65,.91],[0x2d5876,.65,.57,.53]]){
    part(color,0,.59,z,width,height,.05)
    painting.add(group.children[group.children.length-1])
   }
   painting.visible=!progress.data.painting
   group.add(painting)
  }
  scene.add(group)
  obstacles.push({x,y})
  points.push({x,y,radius:2.5,elevation:0,title:'Осмотреть контейнер',inspect(add,next,available,sound){
   const count=progress.data.items.length
   add('p',progress.search(id))
   sound?.('search')
   if(progress.data.items.length>count)setTimeout(()=>sound?.('find'),320)
   painting.visible=false
   refresh()
  }})
 }
 const [x,y]=blockPoint(35,103)
 bin('lane',{x,y},-.57)
 // Face the lane along the short end wall of the factory.
 for(const [id,d] of [['yard-2',-26.2],['yard',-28],['yard-3',-29.8]]){
  bin(id,outside(87,d),Math.atan2(.531251,-.847215))
 }
 function update(hour){
  for(const p of guests){
   const active=p.start<p.end?hour>=p.start&&hour<p.end:hour>=p.start||hour<p.end
   p.hidden=!active
   p.radius=active?2.6:-1
  }
 }
 return {update,points,guests:[...guests,...snowman.children],obstacles,snowman}
}
