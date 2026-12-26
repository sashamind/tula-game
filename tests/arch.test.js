import test from 'node:test'
import assert from 'node:assert/strict'
import {blockPoint} from '../world/navigation.js'
import {inArch} from '../engine/arch.js'

test('Проезд виден у обоих входов и внутри Арки, но не на карте и не во дворе',()=>{
 function visible(w,s,map=false){
  const [x,y]=blockPoint(w,s)
  return inArch({x,y,map})
 }
 for(const s of [20,28,36])assert(visible(143,s))
 assert(!visible(143,28,true))
 assert(!visible(143,41))
 assert(!visible(143,17))
 assert(!visible(147,28))
})
