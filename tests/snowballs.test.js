import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {canThrow,flight,snowballs,snowFriends} from '../engine/snowballs.js'
import {blocked} from '../world/navigation.js'

test('Снежки только зимой на улице, с земли',()=>{
 assert.ok(canThrow({winter:true}))
 for(const key of ['map','interior','driving','jumpHeight','elevation'])
  assert.ok(!canThrow({winter:true,[key]:1}))
 assert.ok(!canThrow({winter:false}))
 for(const {x,y} of snowFriends())assert.ok(!blocked(x,y))
})
test('Полёт в направлении камеры заканчивается на уровне мостовой',()=>{
 for(const range of [3,7,11]){
  const shot=flight({x:1,y:2},Math.PI/2,range)
  const p=shot.at(shot.end)
  assert.ok(p.x<1-range&&Math.abs(p.y-2)<1e-6&&Math.abs(p.h-.2)<1e-6)
 }
})
test('Попадание, ответ, препятствие и отмена при открытии карты',t=>{
 const handlers={},ui={style:{}}
 globalThis.window={addEventListener:(k,f)=>handlers[k]=f}
 globalThis.document={querySelector:q=>q.startsWith('#')?ui:null}
 t.after(()=>{delete globalThis.window;delete globalThis.document})
 for(const wall of [false,true]){
  const state={winter:true,x:0,y:0,r:0},scene=new T.Scene(),city=new T.Group()
  if(wall){
   const box=new T.Mesh(new T.BoxGeometry(3,5,.2),new T.MeshBasicMaterial())
   box.position.z=-2
   city.add(box)
  }
  const p={x:0,y:4,snowFriend:true},friends=snowFriends()
  const step=snowballs(T,{scene,camera:new T.OrthographicCamera()},city,state,[p],friends)
  step(.01)
  handlers.keydown({code:'KeyG'})
  for(let i=0;i<10;i++)step(.05)
  handlers.keyup({code:'KeyG'})
  for(let i=0;i<10;i++)step(.05)
  assert.equal(!!p.shake,!wall)
  assert.equal(scene.children[0].children.some(m=>m.geometry.type==='CircleGeometry'),wall)
  for(let i=0;i<28;i++)step(.05)
  assert.equal(!!state.shake,!wall)
  handlers.keydown({code:'KeyG'})
  step(.45)
  state.map=true
  step(.01)
  handlers.keyup({code:'KeyG'})
  assert.equal(state.toss,0)
 }
})
