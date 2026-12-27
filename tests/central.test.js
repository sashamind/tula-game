import test from 'node:test'
import assert from 'node:assert/strict'
import {blocked} from '../world/navigation.js'

test('Красная башня во дворе, по обе стороны основания есть проход',()=>{
 for(const d of [0,2.6,5.2,7.8]){
  assert.equal(blocked(-116.897-.838*22-.546*d,8.036+.546*22-.838*d),d===5.2)
 }
})

test('Центральный переулок — четыре стрелы во въездах, тротуар и проезжая часть свободны',()=>{
 for(const [x,y] of [[-108.09508,22.15983],[-116.89708,8.03586],[-134.82056,-17.87478],[-179.31304,-89.98605]]){
  assert.ok(blocked(x,y))
  assert.ok(!blocked(x+.838,y-.546))
  assert.ok(!blocked(x-.838,y+.546))
 }
 for(const d of [2.7,8.4]){
  for(let s=-62;s<80;s+=.1){
   assert.ok(!blocked(-140.44732-.5458*s+.838*d,-27.35754-.838*s-.5458*d))
  }
 }
})

test('Парковка NOIR — свободная полоса перед машинами и выход со ступеней',async()=>{
 const {courtPoint}=await import('../world/navigation.js')
 for(let s=32;s<55;s+=.2)assert(!blocked(...courtPoint(s,7.5)))
 for(let d=6;d<14;d+=.1)assert(!blocked(...courtPoint(39.3,d)))
 for(const j of [0,1,3,4,5,7]){
  const s=32.1+(j+.5)*2.88
  assert(blocked(...courtPoint(s,10.55)))
  for(const a of [-1.12,1.12])for(const b of [8.2,12.9])assert(!blocked(...courtPoint(s+a,b)))
 }
})
