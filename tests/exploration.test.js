import test from 'node:test'
import assert from 'node:assert/strict'
import {exploration,size,west,south} from '../world/exploration.js'

const state={x:0,y:0,map:false}
const pixel=(m,x,y)=>m.data[4*((y-south)*size+x-west)]
test('Радиус не зависит от камеры, карта не открывает новые места',()=>{
 const m=exploration([])
 assert(!m.reveal({...state,map:true}))
 assert(m.data.every(v=>v===0))
 assert(m.reveal(state))
 for(const [x,y] of [[0,25],[0,-25],[25,0],[-25,0]])assert.equal(pixel(m,x,y),255)
 assert.equal(pixel(m,0,45),0)
 assert(!m.reveal({...state,r:Math.PI,w:260}))
 assert(!m.reveal({...state,x:120,map:true}))
 assert.equal(pixel(m,120,0),0)
})
test('Длинный дом открывается целиком и остаётся видимым после ухода',()=>{
 const m=exploration([[[-5,32],[5,32],[5,110],[-5,110],[-5,32]]])
 m.reveal(state)
 assert.equal(pixel(m,4,110),255)
 assert.equal(pixel(m,0,70),255)
 assert.equal(pixel(m,20,70),0)
 m.reveal({...state,x:90})
 assert.equal(pixel(m,-5,109),255)
})
