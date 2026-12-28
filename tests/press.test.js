import test from 'node:test'
import assert from 'node:assert/strict'
import {buyEdition,editions,kiosk,words,solved,forecast,signs} from '../quests/press.js'
import {nearest} from '../engine/content.js'
import {blocked,blockPoint} from '../world/navigation.js'

test('Киоск доступен с тротуара',()=>{
 const [x,y]=blockPoint(15,36)
 assert.equal(blocked(x,y),false)
 assert.equal(nearest([kiosk],{x,y,elevation:0}),kiosk)
})
test('Сканворд помещается в сетку и сходится на пересечениях',()=>{
 const grid={}
 for(const w of words){
  assert.equal(solved(grid),false)
  w.cells.forEach((i,j)=>{
   assert.ok(i<30&&!words.some(v=>v.start===i))
   if(grid[i])assert.equal(grid[i],w.answer[j])
   grid[i]=w.answer[j]
  })
 }
 assert.ok(solved(grid))
})
test('Гороскоп меняется в полночь по Туле',()=>{
 const t=Date.parse('2026-12-28T21:00:00Z')
 assert.equal(new Set(signs.map((_,i)=>forecast(i,t))).size,12)
 assert.notEqual(forecast(0,t-1),forecast(0,t))
 assert.equal(forecast(0,t),forecast(0,t+3600000))
})

test('Пресса продаётся по отдельности без повторных списаний',()=>{
 const wallet={money:50,press:[]}
 const [news,horoscope,puzzle]=editions
 assert.ok(buyEdition(wallet,news))
 assert.equal(buyEdition(wallet,news),false)
 assert.equal(buyEdition(wallet,puzzle),false)
 assert.ok(buyEdition(wallet,horoscope))
 assert.deepEqual(wallet,{money:0,press:['news','horoscope']})
})
