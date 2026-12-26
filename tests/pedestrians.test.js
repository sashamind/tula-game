import test from 'node:test'
import assert from 'node:assert/strict'
import {routes,stops,walker} from '../characters/pedestrians.js'
import {blocked,ground,blockPoint} from '../world/navigation.js'

test('Прохожие не пересекают стены, ступени и ограды',()=>{
 for(const [a,b,c=a,d=b] of [...routes,...stops]){
  const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.14))
  for(let i=0;i<=n;i++){
   for(const [m,k] of [[0,0],[.38,0],[-.38,0],[0,.38],[0,-.38]]){
    const w=a+(c-a)*i/n+m,s=b+(d-b)*i/n+k
    const p=blockPoint(w,s)
    assert(!blocked(...p)&&ground(...p)===0,'Координаты '+[w,s])
   }
  }
 }
})
test('Гуляющий меняет направление, стоящий остаётся на месте',()=>{
 const still=walker(stops[0],()=>.5),moving=walker(routes[0],()=>.5)
 const {x,y}=still, start=moving.x
 let min=start,max=start
 for(let i=0;i<1200;i++){
  still.step(.1);moving.step(.1)
  min=Math.min(min,moving.x);max=Math.max(max,moving.x)
 }
 assert.deepEqual([still.x,still.y],[x,y])
 assert(min<start-5&&max>start+5)
})

import * as T from 'three'
import {createPedestrians} from '../characters/pedestrians.js'
test('Для всех частей одежды есть матрицы и цвета',()=>{
 const scene=new T.Scene()
 const update=createPedestrians(T,scene)
 update(.1)
 for(const mesh of scene.children){
  assert(mesh.count<=mesh.instanceMatrix.count)
  if(mesh.instanceColor)assert(mesh.count<=mesh.instanceColor.count)
 }
})

import {createState,move} from '../engine/movement.js'
test('Бег с ускорением и джойстик не проходят через человека, можно обойти сбоку',()=>{
 for(const touch of [false,true]){
  const state=createState()
  const [x,y]=blockPoint(15,77)
  const person={x:x+2,y}
  Object.assign(state,{x,y,r:0,boostUntil:Infinity})
  if(touch)state.stick={u:1,v:0,run:true}
  else state.keys={KeyD:1,ShiftLeft:1}
  for(let i=0;i<8;i++)move(state,.1,[person])
  assert(state.x>x&&state.x<=person.x-.92)
  assert(!state.moving)
  state.stick={u:0,v:1,run:true}
  move(state,.1,[person])
  state.stick={u:1,v:0,run:true}
  for(let i=0;i<3;i++)move(state,.1,[person])
  assert(state.x>person.x)
 }
})
test('Встречный прохожий разворачивается перед игроком',()=>{
 const p=walker(routes[0],()=>.5)
 const [x,y]=blockPoint(15.2,56)
 let closest=Infinity
 for(let i=0;i<50;i++){
  p.step(.1,{x,y,elevation:0})
  closest=Math.min(closest,Math.hypot(p.x-x,p.y-y))
 }
 assert(closest>=.92&&closest<1.15)
 assert(Math.hypot(p.x-x,p.y-y)>3)
})
