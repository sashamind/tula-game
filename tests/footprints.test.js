import test from 'node:test'
import assert from 'node:assert/strict'
import {landing,printOpacity} from '../engine/footprints.js'

test('Отпечатки чередуются и поворачиваются по направлению движения',()=>{
 const state={x:0,y:0,tick:Math.PI,heading:0}
 assert.equal(landing(state).x,-.178)
 state.tick*=2
 assert.equal(landing(state).x,.178)
 state.heading=Math.PI/2
 assert.equal(landing(state).x,.39)
 state.running=true
 assert.equal(landing(state).x,.49)
})
test('Следы плавно исчезают за восемь секунд',()=>{
 assert.equal(printOpacity(0),printOpacity(3))
 assert.ok(printOpacity(4)>printOpacity(7))
 assert.equal(printOpacity(8),0)
})
