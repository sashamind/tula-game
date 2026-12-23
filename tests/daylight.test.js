import test from 'node:test'
import assert from 'node:assert/strict'
import {daylight} from '../engine/daylight.js'
test('Время Тулы и смена суток',()=>{
 const noon=daylight(new Date('2026-06-21T09:00Z'))
 const night=daylight(new Date('2026-12-20T21:15Z'))
 assert.equal(noon.clock,'12:00')
 assert.equal(night.clock,'00:15')
 assert.equal(noon.lamps,0)
 assert.equal(night.lamps,1)
 assert.equal(night.day,0)
 assert.equal(noon.day,1)
})
test('В 18 часов летом в Туле светлее, чем зимой',()=>{
 const atSix=month=>daylight(new Date('2026-'+month+'-20T15:00Z'))
 assert(atSix('06').altitude>0&&atSix('12').altitude<0)
})

import {lampBrightness} from '../engine/daylight.js'
test('Фонарь гаснет ненадолго и возвращается к полной яркости',()=>{
 assert.equal(lampBrightness(0),1)
 assert(lampBrightness(2.1)<.05)
 assert.equal(lampBrightness(2.4),1)
 assert(lampBrightness(2.6)<.05)
 assert.equal(lampBrightness(3),1)
})
