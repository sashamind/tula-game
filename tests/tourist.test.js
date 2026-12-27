import test from 'node:test'
import assert from 'node:assert/strict'
import {cafes,coffeePoints,touristStory} from '../quests/tourist.js'
import {blocked} from '../world/navigation.js'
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
  assert.equal(Math.sign(story.cafe.path[0][1]-91),direction)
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
  const direction=Math.sign(cafe.path[0][1]-91)
  assert.equal(start.direct(id,-direction),false)
  assert.equal(load().stage,'retry')
  assert.ok(start.direct(id,direction))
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
  story.direct(id,Math.sign(cafe.path[0][1]-91))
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
