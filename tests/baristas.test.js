import test from 'node:test'
import assert from 'node:assert/strict'
import {cafes} from '../quests/tourist.js'
import {baristas} from '../quests/baristas.js'
import {noirPortals} from '../engine/noirPlan.js'

test('У каждого бариста своё приветствие и три темы разговора',()=>{
 const lines=new Set()
 for(const id of Object.keys(cafes)){
  const [hello,...topics]=baristas[id]
  assert.equal(topics.length,3)
  assert.equal(new Set(topics.map(([question])=>question)).size,3)
  for(const line of [hello,...topics.map(([,answer])=>answer)]){
   assert.ok(line.trim()&&!lines.has(line))
   lines.add(line)
  }
 }
 const {points}=noirPortals({})
 const pims=points.find(p=>p.id==='pims')
 assert.ok(pims.inspect&&!pims.offer&&!baristas.pims)
})
