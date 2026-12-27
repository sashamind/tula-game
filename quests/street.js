import {blockPoint,ground} from '../world/navigation.js'
import {showMural} from '../world/locations.js'

export const streetKey='gorod-t.street.v1'
const art=[
 ['Восхождение','На торце над верандой найди маленького скалолаза. Посмотри, как меняется масштаб фигуры рядом с огромными ладонями.'],
 ['Жёлтые линии','На стене у переулка линии огибают три решётки. Попробуй проследить одну от земли до самой крыши.'],
 ['Геометрия','На дальнем торце завода белая лента проходит через цветные плоскости. Вверху — маленький красный круг.']
]
const hours={cup:[8,23],zernovaya:[8,21],volna:[9,21],surf:[8,22],pims:[10,22],saldens:[11,24],filippovsky:[9,23],flowers:[8,21],cult:[8,22],natura:[9,23]}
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
   data.items.push('Картина в потёртой раме')
   result='За баком стоит картина. На обороте карандашом выведены две буквы — «А. К.». Ты забираешь её с собой.'
  }else{
   const item=['Газетная вырезка','Пакет с пакетами','Пустой баллончик',null,null][Math.floor(Math.random()*5)]
   if(item&&!data.items.includes(item))data.items.push(item)
   result=item?'Находка · '+item:'Только мокрый картон. Ничего интересного.'
  }
  save()
  return result
 }
 return {data,discover,search,get temporary(){return temporary}}
}

export function streetScenes(T,scene){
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
    summary.textContent=art[i][0]
    details.append(summary,art[i][1])
   }
  }
  if(progress.temporary)row('small','Сохранено только в этой вкладке')
 }
 refresh()
 const points=art.map(([title,text],i)=>{
  const pos={}
  showMural(pos,i)
  return {x:pos.x,y:pos.y,elevation:ground(pos.x,pos.y),radius:5,title:'Мурал · '+title,inspect(add){
   const fresh=progress.discover(i)
   add('p',text)
   add('p',(fresh?'Добавлено в коллекцию':'Уже в коллекции')+' · '+progress.data.art.length+' / '+art.length)
   refresh()
  }}
 })
 const guests=[],obstacles=[]
 function guest(w,s,title,coat,start,end,lines){
  const [x,y]=blockPoint(w,s)
  const p={x,y,title,local:start===18?'evening':'passerby',elevation:0,radius:2.6,coat,legs:0x263645,skin:0xe9b58e,hat:0x512e24,scarf:0xf9d380,height:.93,phase:0,pace:0,heading:1.9,long:true,
   step(){},start,end,inspect(add){
    add('p',lines()).className='speech'
   }}
  guests.push(p)
  points.push(p)
 }
 guest(15.7,97,'Прохожий у остановки',0x776747,6,23,()=>progress.data.painting?
 'Так вот кто картину подобрал! Я думал, она там до весны простоит.':
 'За углом, в Центральном переулке, у зелёного бака рамка стоит. Думал, зеркало. Подошёл — а там целый город нарисован.')
 guest(15.8,103,'Девушка на прогулке',0xb64c66,18,23,()=> 'Люблю этот час. В «Октаве» уже зажглись гирлянды, а на веранде ещё можно разглядеть человечка на стене. Ты его видел?')
 guest(15.7,97,'Ночной прохожий',0x385c92,23,6,()=>progress.data.painting?
 'Картина у тебя под мышкой? Я бы тоже забрал. Особенно раму.':
 'Я тут за ночь все окна пересчитал. В одном даже рассвет раньше начался. Оказалось, у бака картина стоит, в переулке.')
 const box=new T.BoxGeometry()
 function bin(id,w,s){
  const [x,y]=blockPoint(w,s)
  const group=new T.Group()
  group.position.set(x,.17,-y)
  group.rotation.y=-.57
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
  points.push({x,y,radius:2.5,elevation:0,title:'Осмотреть контейнер',inspect(add){
   add('p',progress.search(id))
   painting.visible=false
   refresh()
  }})
 }
 bin('lane',35,103)
 bin('yard',149,245)
 function update(hour){
  for(const p of guests){
   const active=p.start<p.end?hour>=p.start&&hour<p.end:hour>=p.start||hour<p.end
   p.hidden=!active
   p.radius=active?2.6:-1
  }
 }
 return {update,points,guests,obstacles}
}
