import test from 'node:test'
import assert from 'node:assert/strict'
import {exchange} from '../quests/exchange.js'

test('Одна открытка, один билет и один финал',()=>{
 for(const end of ['swap','exhibit']){
  const wallet={money:99,stock:{wave:1},exchange:''}
  assert.equal(exchange(wallet,'purchase'),false)
  wallet.money=2000
  for(const action of ['purchase','gift',end]){
   assert.ok(exchange(wallet,action))
   assert.equal(exchange(wallet,action),false)
  }
  assert.equal(exchange(wallet,end==='swap'?'exhibit':'swap'),false)
  assert.equal(exchange(wallet,'redeem'),end==='swap')
  assert.equal(exchange(wallet,'redeem'),false)
  assert.equal(wallet.stock.wave,end==='swap'?2:1)
  assert.equal(wallet.money,1900)
 }
})
