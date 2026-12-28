import test from 'node:test'
import assert from 'node:assert/strict'
import {cafeHall,cafeYard,doors,floorPlan,outside,portals} from '../engine/oktavaInterior.js'
import {nearest} from '../engine/content.js'
import {blocked,oktavaLocal,ground} from '../world/navigation.js'
import {createState,move} from '../engine/movement.js'

test('Октава: входы совпадают с фасадом, выходы ведут во двор',()=>{
 const state=createState(),hall=portals(state,floorPlan,{})
 for(const [x,,d] of doors){
  const p=outside(x,d)
  const [s,out]=oktavaLocal(p.x,p.y)
  assert(Math.abs(s-(85.6-x))<.001&&Math.abs(out-d)<.001)
  Object.assign(state,p,{elevation:ground(p.x,p.y)})
  assert(!blocked(p.x,p.y))
  nearest(hall.points,state).travel()
  assert(state.interior&&!state.interior.blocked(state.x,state.y))
  state.keys.KeyW=1
  move(state,.1)
  assert(state.y>2)
  nearest(hall.points,state).travel()
  assert(!state.interior&&!blocked(state.x,state.y))
 }
})
test('Октава: все открытые помещения и выходы доступны пешком',()=>{
 const {blocked}=floorPlan(),seen=new Set(),queue=[[148,6]]
 for(const [x,y] of queue){
  const key=x*200+y
  if(seen.has(key)||blocked(x/4,y/4))continue
  seen.add(key)
  queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])
 }
 for(const [x,y] of [[cafeYard,1],[76,1],[7,5],[48.5,21],[64,20],[76,17],[8,18],[28,18]]){
  assert(seen.has(x*800+y*4),x+','+y)
 }
})

test('Октава: от дверей библиотеки и техлаба есть прямой путь до окон',()=>{
 const {blocked}=floorPlan()
 for(const x of [49.5,63.5]){
  for(let y=14;y<=25.5;y+=.125)assert(!blocked(x,y))
  assert(blocked(x,26))
 }
})

test('Октава: центральный марш, площадка и оба обратных марша',()=>{
 const {height,blocked}=floorPlan()
 for(const side of [-1,1]){
  let last=0
  function step(x,y){
   assert(!blocked(x,y),x+','+y)
   const z=height(x,y)
   assert(z>=last&&z-last<=.171)
   last=z
  }
  for(let i=0;i<=462;i++)step(37+i*.1,14.4)
  assert.equal(last,2.04)
  for(let i=1;i<=25;i++)step(83.2,14.4+side*i*.1)
  for(let i=1;i<=37;i++)step(83.2-i*.1,14.4+side*2.5)
  assert(Math.abs(last-3.91)<.001)
 }
})

test('Волна: проход из зала между витражами и заказ у левой стены',()=>{
 const {items,blocked}=floorPlan()
 const bar=items.find(p=>p.kind==='bar')
 assert(bar.x<10&&bar.d>bar.w)
 for(let y=9.5;y<=13;y+=.1)assert(!blocked(cafeHall,y))
 for(const x of [6,14,18,19.5])assert(blocked(x,11))
 const state=createState()
 const hall=portals(state,floorPlan,{id:'volna'})
 hall.enter(cafeYard)
 assert.equal(state.w,22)
 assert.equal(nearest(hall.points,state).title,'Выйти во двор')
 for(const [x,y] of [[4.5,6.6],[7,4],[8.6,6.6]]){
  Object.assign(state,{x,y})
  assert.equal(nearest(hall.points,state),undefined)
 }
 Object.assign(state,{x:bar.x+1.4,y:bar.y})
 assert(!blocked(state.x,state.y))
 assert.equal(nearest(hall.points,state).id,'volna')
})
