import test from 'node:test'
import assert from 'node:assert/strict'
import {rememberPosition} from '../saves/position.js'
import {createState} from '../engine/movement.js'
import {focus} from '../world/locations.js'

test('Позиция, высота веранды и ракурс сохраняются между запусками',()=>{
 let raw,writes=0
 const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v;writes++}}
 const state=createState(),save=rememberPosition(state,storage)
 focus(state,'v')
 state.pitch=.7
 save();save()
 assert.equal(writes,1)
 const restored=createState()
 rememberPosition(restored,storage)
 for(const k of ['x','y','r','w','pitch','heading'])assert.equal(restored[k],state[k])
 assert.equal(restored.elevation,5.4)
})
test('Повреждённая или недоступная позиция оставляет старт на остановке',()=>{
 for(const raw of ['{',JSON.stringify({...createState(),x:-400,y:-300}),null]){
  const state=createState()
  const save=rememberPosition(state,{getItem(){if(!raw)throw Error();return raw}})
  assert.deepEqual(state,createState())
  focus(state,1);save()
 }
})
