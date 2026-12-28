import test from 'node:test'
import assert from 'node:assert/strict'
import {driving} from '../engine/driving.js'
import {nearest} from '../engine/content.js'
import {blocked} from '../world/navigation.js'
import {approaches} from '../characters/pedestrians.js'

function setup(){
 const state={},people=[],drive=driving(state,people)
 drive.preview()
 assert.equal(nearest([drive.point],state),drive.point)
 assert(!blocked(state.x,state.y))
 drive.point.travel()
 assert.equal(state.visible,false)
 const go=(n,keys)=>{
  state.keys=keys
  for(let i=0;i<n;i++)drive.step(.05)
 }
 return {state,people,...drive,go}
}
test('Выезд из ряда, поворот, тормоз, выход и повторная посадка',()=>{
 const {state,point,go,car,obstacles}=setup()
 const {x,y,angle}=car
 go(22,{KeyW:1})
 go(18,{KeyW:1,KeyD:1})
 assert(car.angle<angle-1)
 point.travel()
 assert(state.driving)
 go(20,{Space:1})
 assert.equal(car.speed,0)
 point.travel()
 assert(!state.driving&&state.visible)
 assert(Math.hypot(car.x-x,car.y-y)>10)
 assert(!blocked(state.x,state.y))
 assert(!obstacles.some(p=>approaches(p,state.x,state.y,x,y)&&Math.hypot(x-p.x,y-p.y)<1))
 assert.equal(nearest([point],state),point)
 point.travel()
 assert(state.driving)
 go(8,{KeyS:1})
 assert(car.speed<0)
})
test('При движении назад машина останавливается перед фасадом',()=>{
 const {car,go}=setup()
 go(60,{ArrowDown:1})
 assert.equal(car.speed,0)
 assert(!blocked(car.x,car.y))
 go(10,{ArrowUp:1})
 assert(car.speed>0)
})
test('Водитель останавливается у прохожего и может сдать назад',()=>{
 const {car,people,go}=setup()
 const p={x:car.x+6*Math.sin(car.angle),y:car.y-6*Math.cos(car.angle)}
 people.push(p)
 go(50,{KeyW:1})
 assert.equal(car.speed,0)
 assert(Math.hypot(p.x-car.x,p.y-car.y)>2.6)
 go(7,{KeyS:1})
 assert(car.speed<0)
})

test('Подсказка появляется только у дверей предпоследней машины',()=>{
 const state={elevation:0},drive=driving(state,[])
 const {point,car}=drive
 function near(side,along){
  const c=Math.cos(car.angle),s=Math.sin(car.angle)
  state.x=car.x+c*side+s*along
  state.y=car.y+s*side-c*along
  return nearest([point],state)
 }
 for(const side of [-1,1]){
  assert.equal(near(side*1.38,0),point)
  assert.equal(near(side*1.55,0),undefined)
  assert.equal(near(side*1.38,1.2),undefined)
 }
 assert.equal(near(0,2.6),undefined)
 point.travel()
 assert(!state.driving)
})

import * as T from 'three'
import {tyreTracks} from '../engine/tyreTracks.js'
test('На скорости зимой занос сильнее и выравнивается после поворота',()=>{
 function turn(winter){
  const {state,car,go}=setup()
  state.winter=winter
  go(20,{KeyW:1})
  go(14,{KeyW:1,KeyD:1})
  const peak=car.slip
  go(16,{Space:1})
  assert(Math.abs(car.slip)<peak*.1)
  return peak
 }
 const dry=turn(false),snow=turn(true)
 assert(dry>0&&snow>dry&&snow<.24)
})
test('Колея появляется на снегу, прерывается на асфальте и затухает',()=>{
 const scene=new T.Scene()
 const tracks=tyreTracks(T,scene,(_,z)=>z<0 ? .16 : undefined)
 const state={driving:true,x:0,y:0,heading:0}
 const mesh=scene.children[0]
 for(let i=0;i<6;i++){
  state.y-=.5
  tracks(state,.1,true)
 }
 const written=()=>mesh.geometry.attributes.born.array.filter(t=>t>0).length
 const n=written()
 assert(mesh.visible&&n>=12)
 for(let i=0;i<3;i++){state.y-=.5;tracks(state,.1,true)}
 assert.equal(written(),n)
 state.driving=false
 tracks(state,19,true)
 assert(!mesh.visible)
 state.driving=true
 state.y=0
 tracks(state,.1,false)
 state.y=1
 tracks(state,.1,false)
 assert.equal(written(),n)
})
