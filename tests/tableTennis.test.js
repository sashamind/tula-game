import test from 'node:test'
import assert from 'node:assert/strict'
import {match,tennisPlayer} from '../engine/tableTennis.js'
import {outside} from '../engine/oktavaInterior.js'
import {blocked} from '../world/navigation.js'
import {nearest} from '../engine/content.js'

test('У стола есть место для соперника и игрока',()=>{
 const p=tennisPlayer(),state={...outside(71.7,22.4),elevation:0}
 for(const {x,y} of [p,state])assert.ok(!blocked(x,y))
 assert.equal(nearest([p],state),p)
 assert.ok(Math.hypot(p.x-state.x,p.y-state.y)>.92)
})
for(const aim of [true,false])test(aim?'Ударом в угол можно выиграть':'За пропуск очко получает соперник',()=>{
 const sounds=[]
 const m=match(()=>.9,id=>sounds.push(id))
 for(let i=0;i<6000&&!m.over;i++){
  m.bat=aim?Math.min(1,m.x+.21):-1
  m.step(1/60)
 }
 assert.deepEqual([m.you,m.rival],aim?[5,0]:[0,5])
 assert.ok(m.over)
 assert.deepEqual(sounds.slice(0,2),['ping','bounce'])
 m.step(1)
 assert.equal(m.you+m.rival,5)
})
