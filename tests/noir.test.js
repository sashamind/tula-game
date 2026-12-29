import test from 'node:test'
import assert from 'node:assert/strict'
import {entrances,noirPlan,noirPortals,depth,flights} from '../engine/noirPlan.js'
import {nearest} from '../engine/content.js'
import {blocked} from '../world/navigation.js'

test('Нуар Дом · четыре входа и выход к нужной двери',()=>{
 const state={w:25,r:.3,pitch:.6},plan=noirPlan()
 const {points}=noirPortals(state,()=>({...plan,building:'noir'}))
 for(let i=0;i<entrances.length;i++){
  const door=points[2*i],exit=points[2*i+1]
  assert.equal(blocked(door.x,door.y),false)
  door.travel()
  assert.equal(plan.blocked(state.x,state.y),false)
  state.y=exit.y<1?.75:depth-.75
  assert.equal(nearest([{...exit,building:undefined},...points],state),exit)
  exit.travel()
  assert.equal(state.x,door.x)
  assert.equal(state.y,door.y)
  assert.equal(state.elevation,door.elevation)
  assert.equal(state.interior,null)
 }
})
test('Нуар Дом · проход от Энгельса через галерею к залу, во двор, Surf и GRP',()=>{
 const {blocked}=noirPlan()
 function path(...route){
  for(let i=1;i<route.length;i++){
   const [x,y]=route[i-1],[a,b]=route[i],n=Math.ceil(Math.hypot(a-x,b-y)*10)
   for(let j=0;j<=n;j++){
    const u=x+(a-x)*j/n,v=y+(b-y)*j/n
    assert.ok(!blocked(u,v),u+','+v)
   }
  }
 }
 path([100.73,25],[100.73,12.5],[39,12.5],[39,23])
 path([49,12.5],[49,2],[50,1])
 path([49,8],[54.5,8],[54.5,1])
 path([54.5,8],[54.5,8.75],[57.83,8.75],[57.83,5.35])
 path([82.4,12.5],[82.4,8.6],[81.15,8.6],[81.15,4.76],[78.68,2],[78.68,1])
 assert.ok(blocked(70,9)&&blocked(40,8)&&blocked(62,10.2))
})
test('Нуар Дом · ступени проходимы, сбоку на антресоль не попасть',()=>{
 const {height,blocked}=noirPlan()
 for(const [x,w,y,dir] of flights){
  for(let i=1;i<=42;i++)assert.ok(!blocked(x,y+dir*i/10,x,y+dir*(i-1)/10))
  assert.ok(height(x,y+dir*4.15)>2.7)
  assert.ok(blocked(x,y+dir*4,x-w,y+dir*4))
 }
})
