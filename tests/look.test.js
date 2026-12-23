import {focus} from '../world/locations.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createState,move} from '../engine/movement.js'
import {look,steering} from '../engine/look.js'
test('Поворот мышью меняет курс вперёд и ограничивает наклон',()=>{
 const s=createState()
 const {x,y,r}=s
 look(s,Math.PI/.006,10000)
 assert.equal(s.pitch,1.34)
 s.keys.KeyW=1
 move(s,.05)
 assert(Math.abs(s.x-x-.235*Math.cos(r))<1e-6 && Math.abs(s.y-y-.235*Math.sin(r))<1e-6)
})
test('Диагональ без вращения по кругу, боковой и задний ход без автоповорота',()=>{
 const s=createState()
 const initial=s.r
 for(let i=0;i<180;i++)assert.equal(steering(s,1,1,1/60),initial)
 assert(Math.abs(s.r-initial+Math.PI/4)<.001)
 const angle=s.r
 for(const v of [0,-1])assert.equal(steering(s,-1,v,.05),angle)
 look(s,10,0)
 assert.equal(steering(s,1,1,.05),angle-.03)
})
test('Старт на остановке, выход вперёд и повторный запуск',()=>{
 const s=createState()
 const spot={}
 focus(spot,2)
 assert.deepEqual([s.x,s.y,s.r,s.w],[spot.x,spot.y,spot.r,spot.w])
 const {x,y}=s
 s.keys.KeyW=1
 for(let i=0;i<30;i++)move(s,1/60)
 assert(Math.hypot(s.x-x,s.y-y)>2.34)
 assert.deepEqual([createState().x,createState().y],[x,y])
})
