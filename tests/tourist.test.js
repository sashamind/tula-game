import test from 'node:test'
import assert from 'node:assert/strict'
import {cafes,coffeePoints,touristStory,startSouth} from '../quests/tourist.js'
import {blocked,blockPoint} from '../world/navigation.js'
import {compile,nearest} from '../engine/content.js'

function storage(){
 let value=null
 return {getItem:()=>value,setItem:(_,data)=>{value=data}}
}

test('Без посещений турист выбирает кофейню в указанной стороне',()=>{
 for(const direction of [-1,1]){
  const story=touristStory(storage())
  assert.equal(story.visited.size,0)
  assert.ok(story.direct(null,direction))
  assert.equal(Math.sign(story.cafe.path[0][1]-startSouth),direction)
 }
})

for(const [id,cafe] of Object.entries(cafes)){
 test('Турист · '+cafe.name+' · визит, ошибка, повтор и сохранение маршрута',()=>{
  let t=1000
  const store=storage(),load=()=>touristStory(store,()=>t)
  const points=[...compile(),...coffeePoints]
  const door=points.find(p=>p.id===id)
  assert.ok(!blocked(door.x,door.y))
  load().visit(id)
  const start=load()
  assert.ok(start.visited.has(id))
  const direction=Math.sign(cafe.path[0][1]-startSouth)
  assert.equal(start.direct(id,-direction),false)
  assert.equal(load().stage,'retry')
  assert.equal(start.person.radius,0)
  assert.equal(start.direct(id,direction),false)
  t+=2000
  const midway=load()
  assert.equal(midway.person.pace,1)
  assert.equal(nearest([midway.person],midway.person),undefined)
  const [x,y]=blockPoint(15.7,startSouth-direction*5.2)
  assert.ok(Math.hypot(midway.person.x-x,midway.person.y-y)<.001)
  t+=3000
  const retry=load()
  const [sx,sy]=blockPoint(15.7,startSouth-direction*12)
  assert.ok(Math.hypot(retry.person.x-sx,retry.person.y-sy)<.001)
  assert.equal(retry.person.pace,0)
  assert.equal(nearest([retry.person],retry.person),retry.person)
  assert.ok(retry.direct(id,direction))
  assert.ok(Math.hypot(load().person.x-sx,load().person.y-sy)<.001)
  const story=load()
  assert.equal(story.cafe,cafe)
  const p=story.person
  while(!story.arrived){
   const {x,y}=p
   t+=50
   p.step()
   assert.ok(!blocked(p.x,p.y,x,y))
  }
  assert.ok(Math.hypot(p.x-door.x,p.y-door.y)<5)
  assert.equal(nearest([...points,p],door),door)
  assert.equal(nearest([...points,p],p),p)
 })
}

test('Аня подходит к выбранной кофейне и остаётся в знакомствах после перезагрузки',()=>{
 for(const [id,cafe] of Object.entries(cafes)){
  let t=1000
  const store=storage(),load=()=>touristStory(store,()=>t)
  const story=load()
  story.visit(id)
  story.direct(id,Math.sign(cafe.path[0][1]-startSouth))
  t+=300000
  story.change('met')
  story.change('sound')
  t+=59999
  assert.ok(load().friend.hidden)
  t+=1
  assert.equal(load().friend.hidden,false)
  assert.equal(load().friend.pace,1)
  t+=5000
  const {friend,person,introduce}=load()
  assert.ok(!blocked(friend.x,friend.y),id)
  assert.ok(Math.hypot(friend.x-person.x,friend.y-person.y)>1.3,id)
  assert.equal(nearest([person,friend],friend),friend)
  introduce()
  assert.match(load().journal(),/\nА\. · подруга И\./)
  assert.equal(load().stage,'sound')
 }
})

test('Повторные беседы сохраняются отдельно по темам и не меняют этап знакомства',()=>{
 const store=storage(),lines=['первая','вторая','третья']
 const load=()=>touristStory(store)
 assert.equal(load().nextLine('intro',lines),'первая')
 assert.equal(load().nextLine('frame',lines),'первая')
 assert.equal(load().nextLine('intro',lines),'вторая')
 assert.equal(load().nextLine('intro',lines),'третья')
 assert.equal(load().nextLine('intro',lines),'первая')
 assert.equal(load().stage,'ask')
})

test('Ответ скрывает только выбранную тему, сроки сохраняются при перезагрузке',()=>{
 let time=100
 const store=storage(),load=()=>touristStory(store,()=>time)
 const story=load()
 for(const topic of ['cupTalk','plans','anna-0','frame0','thanks','waiting','anna-1']){
  assert.ok(story.available(topic))
  story.nextLine(topic,['ответ'],true)
  assert.equal(load().available(topic),false)
 }
 assert.ok(load().available('frame1'))
 time+=119999
 assert.equal(load().available('cupTalk'),false)
 time++
 assert.ok(load().available('cupTalk')&&load().available('frame0'))
 assert.equal(load().available('plans'),false)
 time+=60000
 assert.ok(load().available('plans')&&load().available('anna-0'))
 for(const topic of ['thanks','waiting','anna-1'])assert.equal(load().available(topic),false)
})

test('Турист может снова ошибиться и выбрать другую кофейню с места остановки',()=>{
 let time=0
 const store=storage(),load=()=>touristStory(store,()=>time)
 const story=load()
 story.visit('cup')
 story.visit('zernovaya')
 story.direct('cup',1)
 time+=5000
 assert.equal(load().direct('cup',1),false)
 time+=5000
 const retry=load()
 const [x,y]=blockPoint(15.7,startSouth+24)
 assert.ok(Math.hypot(retry.person.x-x,retry.person.y-y)<.001)
 assert.ok(retry.direct('zernovaya',1))
 time+=90000
 assert.ok(load().arrived)
 assert.equal(load().cafe,cafes.zernovaya)
})

test('Старое сохранение после ошибки оставляет туриста у остановки',()=>{
 const store=storage()
 store.setItem('',JSON.stringify({stage:'retry',departed:0,visited:['cup']}))
 const story=touristStory(store)
 const [x,y]=blockPoint(15.7,91)
 assert.ok(Math.hypot(story.person.x-x,story.person.y-y)<.001)
 assert.ok(story.direct('cup',-1))
})

test('Цветочный отдел и «Кофе Культ» считаются одной кофейней в старых сохранениях',()=>{
 const saved=storage()
 saved.setItem(null,JSON.stringify({stage:'met',departed:0,destination:'flowers',visited:['flowers','cult']}))
 const story=touristStory(saved)
 assert.equal(story.cafe,cafes.cult)
 assert.deepEqual([...story.visited],['cult'])
 assert.equal(Object.hasOwn(cafes,'flowers'),false)
 assert.equal(coffeePoints.some(point=>point.id==='flowers'),false)
})
