import {test} from 'node:test'
import assert from 'node:assert/strict'
import {arrivalAt,needsArrival,introKey} from '../engine/arrival.js'
import {blockPoint,blocked} from '../world/navigation.js'

test('Вступление только для новой игры, включая сохранения без отметки вступления',()=>{
 const empty={getItem:()=>null}
 assert.equal(needsArrival(empty),true)
 for(const key of [introKey,'gorod-t.position.v1','gorod-t.tourist.v1','gorod-t.wallet.v1','gorod-t.street.v1','tula.progress.v1'])
  assert.equal(needsArrival({getItem:k=>k===key?'1':null}),false)
})
test('Автобус останавливается, открывает двери и уезжает после высадки',()=>{
 assert.ok(arrivalAt(1).travel<0)
 assert.equal(arrivalAt(8).visible,false)
 assert.equal(arrivalAt(8.65).doors,1)
 for(let t=0;t<16.5;t+=.05){
  const frame=arrivalAt(t)
  if(frame.doors>0)assert.equal(frame.travel,0)
 }
 assert.ok(arrivalAt(10).moving)
 const end=arrivalAt(16.5)
 assert.ok(end.travel>0&&!end.moving)
 const [x,y]=blockPoint(10.85,90.75)
 assert.ok(Math.hypot(end.x-x,end.y-y)<1e-6)
 assert.equal(blocked(end.x,end.y),false)
 assert.ok(arrivalAt(0).travel < -70)
})

test('Кузов в пределах асфальта даже при подруливании и выезде с остановки',()=>{
 const cruise=arrivalAt(1),stop=arrivalAt(9)
 assert.ok(stop.busWest>cruise.busWest+.5)
 assert.equal(stop.yaw,0)
 assert.ok(stop.busWest+1.38>7.2)
 for(let tick=0;tick<=1800;tick++){
  const {busWest,yaw}=arrivalAt(tick/100)
  const half=1.38*Math.cos(yaw)+5.5*Math.abs(Math.sin(yaw))
  assert.ok(busWest+half<7.45)
  assert.ok(busWest-half>1.35+1.02)
 }
})

test('Выбор персонажа фиксируется до сброса, даже если вступление прервано',async()=>{
 const {savedCharacter,chooseCharacter,characterKey}=await import('../ui/welcome.js')
 const data=new Map()
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 assert.equal(savedCharacter(storage),null)
 assert.equal(chooseCharacter('girl',storage),'girl')
 assert.equal(needsArrival(storage),true)
 assert.equal(chooseCharacter('boy',storage),'girl')
 data.set(introKey,'1')
 assert.equal(needsArrival(storage),false)
 assert.equal(savedCharacter(storage),'girl')
 data.delete(characterKey)
 data.delete(introKey)
 assert.equal(chooseCharacter('boy',storage),'boy')
})
