import test from 'node:test'
import assert from 'node:assert/strict'
import {bonuses,consume,drinks,menus,stamina} from '../engine/drinks.js'
import {cafes} from '../quests/tourist.js'

test('У каждой кофейни три разных напитка с ценой и длительностью',()=>{
 for(const id of Object.keys(cafes)){
  assert.equal(new Set(menus[id]).size,3)
  for(const d of menus[id])assert.ok(drinks[d].price>0&&drinks[d].seconds>0)
 }
})
test('Сочетание, продление и истечение напитков',()=>{
 const s={}
 assert.ok(consume(s,'wave',0))
 assert.ok(consume(s,'filter',0))
 assert.equal(bonuses(s,100).endurance,60)
 assert.ok(!consume(s,'tea',100))
 assert.ok(consume(s,'wave',100))
 assert.ok(!consume(s,'wave',101))
 assert.equal(bonuses(s,120000).endurance,40)
 assert.ok(consume(s,'tea',120000))
 assert.equal(bonuses(s,240000).endurance,0)
})
test('Бег расходует силы, после истощения нужно восстановить 35 процентов',()=>{
 const s={},base=bonuses(s)
 for(let i=0;i<260;i++)stamina(s,.1,true,true,base)
 assert.equal(s.energy,0)
 assert.ok(s.tired)
 stamina(s,5,false,true,base)
 assert.ok(s.tired)
 stamina(s,1,false,true,base)
 assert.ok(!s.tired)
 stamina(s,10,false,false,base)
 assert.equal(s.energy,1)
 consume(s,'wave')
 stamina(s,26,true,true,bonuses(s))
 assert.ok(s.energy>.28)
})
