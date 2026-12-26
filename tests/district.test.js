import test from 'node:test'
import assert from 'node:assert/strict'
import {blocked,blockPoint} from '../world/navigation.js'
import {compile,nearest} from '../engine/content.js'

test('Через обе арки можно пройти во двор',()=>{
 for(const [w,start,end] of [[143,16,45],[56.5,222,249]]){
  for(let s=start;s<=end;s+=.1)assert(!blocked(...blockPoint(w,s)),w+' / '+s)
 }
})
test('Ограда на Энгельса и входы в павильоны',()=>{
 assert(blocked(...blockPoint(199.35,63)))
 for(const p of compile().filter(p=>p.offer)){
  assert(!blocked(p.x,p.y))
  assert.equal(nearest([p],p),p)
 }
})

test('Ограда Октавы поворачивает у двора и оставляет дальний проезд',()=>{
 for(const [w,s] of [[130,209],[152.3,200],[175,189.5],[198.5,205]])
  assert(blocked(...blockPoint(w,s)))
 for(const [w,s] of [[159.6,198],[175,184],[198.5,195],[151,205]])
  assert(!blocked(...blockPoint(w,s)))
})

test('Из переулка виден проход во Двор, у Зерновой можно подняться за кофе',async()=>{
 const {inArch}=await import('../engine/arch.js')
 const {ground}=await import('../world/navigation.js')
 for(let s=233;s<=245;s++){
  const [x,y]=blockPoint(56.5,s)
  assert(inArch({x,y,map:false}))
 }
 let z=0
 for(let s=259;s<=263.9;s+=.07){
  const [x,y]=blockPoint(28,s)
  assert(!blocked(x,y))
  assert(Math.abs(ground(x,y)-z)<.2)
  z=ground(x,y)
 }
 assert(z>.4)
 assert.equal(nearest(compile(),{x:blockPoint(28,263)[0],y:blockPoint(28,263)[1],elevation:z})?.id,'zernovaya')
})

test('Столы и сцена в глубине двора, прежние места свободны',()=>{
 for(const [w,s] of [[62,224],[66.8,219],[66.8,226],[64,215.94],[71.75,225]]){
  assert(!blocked(...blockPoint(w,s)))
  assert(blocked(...blockPoint(w-12.5,s-2)))
 }
})

test('К двери Букли можно пройти между машинами и подняться по ступеням',async()=>{
 const {ground}=await import('../world/navigation.js')
 let previous=blockPoint(60.5,252)
 for(const [w,s] of [[60.5,246.6],[62.35,246.6],[62.35,245.4]]){
  const start=previous,end=blockPoint(w,s)
  for(let i=1;i<=100;i++){
   const p=start.map((a,j)=>a+(end[j]-a)*i/100)
   assert(!blocked(...p,...previous))
   previous=p
  }
 }
 assert.equal(ground(...previous),.3)
})
