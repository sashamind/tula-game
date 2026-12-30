import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {roofs,fireEscapes} from '../engine/rooftops.js'
import {createState,move} from '../engine/movement.js'
import {consume} from '../engine/drinks.js'
import {blocked} from '../world/navigation.js'
import {focus} from '../world/locations.js'

for(const r of roofs)test(r.name+' · пожарная лестница, крыша и спуск',()=>{
 assert.ok(!blocked(r.base.x,r.base.y))
 for(const drink of [null,'classic','matcha','cocoa','tonic','raf']){
  const p={...createState(),...r.base,r:r.angle,elevation:0,jumpRequested:true}
  if(drink)consume(p,drink)
  const advance=n=>{for(let i=0;i<n;i++)move(p,.05)}
  advance(9)
  if(!['tonic','raf'].includes(drink)){
   assert.ok(!p.roof)
   continue
  }
  assert.equal(p.climbing,1)
  p.effects={}
  advance(130)
  assert.equal(p.elevation,r.height)
  p.keys={KeyW:1,ShiftLeft:1}
  advance(7)
  assert.ok(p.running&&p.moving)
  advance(60)
  assert.ok(!r.blocked(p.x,p.y)&&!p.moving)
  p.keys={KeyS:1,ShiftLeft:1}
  advance(70)
  p.keys={}
  p.jumpRequested=true
  advance(130)
  assert.equal(p.elevation,0)
  assert.ok(!p.roof)
  assert.ok(Math.hypot(p.x-r.base.x,p.y-r.base.y)<.001)
  Object.assign(p,{roof:r,climbing:1})
  focus(p,1)
  assert.ok(!p.roof&&!p.climbing)
 }
})
test('Лестницы собираются в одну модель',()=>{
 const scene=new T.Scene()
 fireEscapes(T,scene)
 assert.ok(scene.children[0].count>60)
})
