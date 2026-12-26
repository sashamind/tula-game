import test from 'node:test'
import assert from 'node:assert/strict'
import {seasonAt,snowfall} from '../engine/weather.js'

test('Сезоны меняются в полночь по Туле',()=>{
 for(const [date,season] of [['2026-11-30T20:59Z','autumn'],['2026-11-30T21:00Z','winter'],['2027-02-28T20:59Z','winter'],['2027-02-28T21:00Z','spring'],['2027-06-01T00:00Z','summer']])
  assert.equal(seasonAt(new Date(date)),season)
})
test('Снег плавно начинается, стихает и прекращается',()=>{
 assert.deepEqual([0,2.5,15,36,40,120].map(t=>snowfall(t,40)),[0,.5,1,.5,0,0])
})
