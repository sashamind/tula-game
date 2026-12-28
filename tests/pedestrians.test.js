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

import {footRoutes,bikeRoutes,cyclist} from '../characters/deliveryRoutes.js'
test('Курьеры проходят по ровной поверхности с запасом для рюкзака',()=>{
 function clear(x,y){
  for(const [a,b] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){
   assert(!blocked(x+a,y+b)&&ground(x+a,y+b)===0)
  }
 }
 for(const route of [...footRoutes,...bikeRoutes]){
  for(let d=0;d<route.length;d+=.14)clear(...route.at(d))
 }
})
test('Велосипедист уступает игроку и продолжает движение после остановки',()=>{
 const rider=cyclist(bikeRoutes[0],.1)
 const player={x:rider.x+4*Math.sin(rider.heading),y:rider.y-4*Math.cos(rider.heading),elevation:0}
 for(let i=0;i<60;i++)rider.step(.05,player)
 const dist=Math.hypot(player.x-rider.x,player.y-rider.y)
 assert(dist>=1.65&&dist<1.9)
 const phase=rider.phase
 rider.step(.05,player)
 assert.equal(rider.phase,phase)
 rider.step(.05)
 assert(rider.phase>phase)
})

import {bikeRadio,radioMix,radioLoop} from '../audio/bikeRadio.js'
test('Велосипедист с колонкой ездит отдельно от двенадцати курьеров',()=>{
 const {people}=createPedestrians(T,new T.Scene())
 assert.equal(people.filter(p=>p.pack).length,12)
 assert.equal(people.filter(p=>p.radio&&p.bike&&!p.pack).length,1)
})
test('Колонка слышна рядом, учитывает поворот камеры и замолкает внутри',()=>{
 const player={x:0,y:0,r:0},bike={x:6,y:0}
 const [volume,pan]=radioMix(player,bike)
 assert(volume>radioMix(player,{x:20,y:0})[0])
 assert(pan>0&&radioMix({...player,r:Math.PI},bike)[1]<0)
 for(const state of [{map:true},{interior:{}}])assert.equal(radioMix({...player,...state},bike)[0],0)
 assert.equal(radioMix(player,{x:35,y:0})[0],0)
 assert.equal(radioMix(player,null)[0],0)
 const loop=radioLoop()
 assert(loop.some(v=>Math.abs(v)>.3))
 assert(loop.every(v=>Number.isFinite(v)&&Math.abs(v)*.54<1))
})

import {radioRider,radioPosition,rideLength} from '../characters/radioRider.js'
test('Велосипедист уезжает за карту, через 150 секунд возвращается с той же стороны',()=>{
 const rider=radioRider(true,()=>.5)
 for(const end of [rideLength,0]){
  for(let i=0;i<2200&&!rider.hidden;i++)rider.step(.1)
  assert.ok(rider.hidden)
  assert.deepEqual([rider.x,rider.y],radioPosition(end))
  assert.ok(blocked(rider.x,rider.y))
  assert.equal(radioMix({x:rider.x,y:rider.y,r:0},rider)[0],0)
  rider.step(149)
  assert.ok(rider.hidden)
  rider.step(1)
  assert(!rider.hidden)
  rider.step(.1)
  const [x,y]=radioPosition(end)
  const dist=Math.hypot(rider.x-x,rider.y-y)
  assert(dist>0&&dist<.5)
 }
})

test('При возвращении меняется трек, а при повторном сближении остаётся прежний',()=>{
 const starts=[]
 const ctx={
  createGain:()=>({gain:{setTargetAtTime(){}},connect(){}}),
  createBuffer:(_,length)=>({length,copyToChannel(samples){
   assert(samples.every(v=>Number.isFinite(v)&&Math.abs(v)*.54<1))
  }}),
  createBufferSource:()=>({connect(){},stop(){},start(){starts.push(this.buffer.length)}})
 }
 const update=bikeRadio(ctx),rider=radioRider(true,()=>.5)
 for(let trip=0;trip<4;trip++){
  const listener={x:rider.x,y:rider.y,r:0}
  assert.equal(rider.trip,trip)
  update(listener,rider)
  update(listener,null)
  update(listener,rider)
  for(let i=0;i<2200&&!rider.hidden;i++)rider.step(.1)
  assert.equal(rider.trip,trip)
  update(listener,rider)
  rider.step(150)
 }
 assert.deepEqual(starts,[384000,512000,320000,384000])
})

import {nearest} from '../engine/content.js'
test('У остановки можно пройти в обе стороны через зону разговора',()=>{
 const [x,y]=blockPoint(15.7,97)
 const guest={x,y,radius:2.6,elevation:0}
 for(const direction of [1,-1]){
  const state=createState()
  const [a,b]=blockPoint(14.4,97-4*direction)
  Object.assign(state,{x:a,y:b,r:0,stick:{u:-.54*direction,v:-.842*direction}})
  let offered=false
  for(let i=0;i<34;i++){
   move(state,.05,[guest])
   if(nearest([guest],state)===guest)offered=true
  }
  assert(offered)
  assert(Math.hypot(state.x-a,state.y-b)>7.8)
 }
})
