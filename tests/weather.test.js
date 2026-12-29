import test from 'node:test'
import assert from 'node:assert/strict'
import {seasonAt,snowfall,winterSpell} from '../engine/weather.js'

test('Сезоны меняются в полночь по Туле',()=>{
 for(const [date,season] of [['2026-11-30T20:59Z','autumn'],['2026-11-30T21:00Z','winter'],['2027-02-28T20:59Z','winter'],['2027-02-28T21:00Z','spring'],['2027-06-01T00:00Z','summer']])
  assert.equal(seasonAt(new Date(date)),season)
})
test('Снег плавно начинается, стихает и прекращается',()=>{
 assert.deepEqual([0,2.5,15,36,40,120].map(t=>snowfall(t,40)),[0,.5,1,.5,0,0])
})
test('Метель выпадает в 8% зимних снегопадов и имеет паузу после затухания',()=>{
 const spells=Array.from({length:100},(_,i)=>winterSpell(()=>i/100))
 assert.equal(spells.filter(s=>s.storm).length,8)
 for(const s of spells.filter(s=>s.storm)){
  assert.ok(s.duration>=40&&s.duration<=70&&s.rest>=60)
  assert.equal(snowfall(s.duration,s.duration),0)
 }
})
