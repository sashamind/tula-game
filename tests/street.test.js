import {test} from 'node:test'
import assert from 'node:assert/strict'
import {streetProgress,closedHours} from '../quests/street.js'
import {cafes} from '../quests/tourist.js'

test('У каждой кофейни есть часы работы',()=>{
 for(const id of Object.keys(cafes)){
  assert.ok(closedHours(id,3))
  assert.equal(closedHours(id,12),undefined)
 }
 assert.equal(closedHours('volna',9),undefined)
 assert.ok(closedHours('volna',21))
 assert.equal(closedHours('pin',3),undefined)
})
test('Картина и муралы сохраняются, у каждого бака своё время обновления',()=>{
 const storage={getItem(){return this.value},setItem(key,value){this.value=value}}
 const a=streetProgress(storage)
 a.search('yard',100)
 assert.match(a.search('lane',101),/картина/)
 assert.ok(a.discover(0))
 const b=streetProgress(storage)
 assert.equal(b.discover(0),false)
 assert.match(b.search('lane',102),/уже/)
 assert.doesNotMatch(b.search('lane',1800101),/уже|картина/)
 assert.equal(b.data.items.filter(i=>i.includes('Картина')).length,1)
})
