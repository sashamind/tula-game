import test from 'node:test'
import assert from 'node:assert/strict'
import {createState,move} from '../engine/movement.js'
import {decodeSteps} from '../audio/bank.js'
import {readFileSync} from 'node:fs'
import {focus} from '../world/locations.js'
import {blockPoint} from '../world/navigation.js'

function count(state,hz=60){
 let n=0
 for(let i=0;i<hz;i++){move(state,1/hz);if(state.footfall)n++}
 return n
}
test('Шаги следуют за движением, бег быстрее, смена ракурса бесшумна',()=>{
 const s=createState()
 focus(s,1)
 s.keys.KeyQ=1
 assert.equal(count(s),0)
 s.keys={KeyW:1}
 focus(s,1)
 const walk=count(s)
 assert.equal(walk,3)
 focus(s,1)
 s.moving=false
 assert.equal(count(s,30),walk)
 focus(s,1)
 s.moving=false
 s.keys.ShiftLeft=1
 assert(count(s)>walk)
 s.keys={}
 focus(s,9)
 assert.equal(count(s),0)
})
test('Упор в границу не вызывает шагов',()=>{
 const s=createState()
 ;[s.x,s.y]=blockPoint(8.5,91)
 s.r=Math.atan2(-.54,.842)
 s.keys.KeyD=1
 assert.equal(count(s),0)
})
test('Все записи шагов имеют плавные края и запас громкости',()=>{
 const {walk,run}=decodeSteps(readFileSync(new URL('../audio/concrete.pcm',import.meta.url)))
 assert.equal(walk.length,10)
 assert.equal(run.length,8)
 for(const pcm of [...walk,...run]){
  assert(pcm.every(x=>Math.abs(x)<.85))
  assert(pcm.some(x=>Math.abs(x)>.1))
  assert.equal(pcm[0],0)
  assert.equal(pcm.at(-1),0)
 }
})

test('Прыжок при ходьбе не даёт шагов в воздухе, после приземления шаги возвращаются',()=>{
 const s=createState()
 focus(s,1)
 s.keys.KeyW=1
 s.jumpRequested=true
 let air=0,steps=0
 for(let i=0;i<100;i++){
  move(s,1/60)
  if(s.jumpHeight>0){
   air++
   assert.equal(s.footfall,false)
  }else if(s.footfall)steps++
 }
 assert.ok(air>20&&steps>0)
})
