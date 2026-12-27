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
