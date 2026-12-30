import test from 'node:test'
import assert from 'node:assert/strict'
import {entrances,noirPlan,noirPortals,depth,flights,grpBarY} from '../engine/noirPlan.js'
import {nearest} from '../engine/content.js'
import {blocked} from '../world/navigation.js'

test('Нуар Дом · четыре входа и выход к нужной двери',()=>{
 const state={w:25,r:.3,pitch:.6},plan=noirPlan()
 const {points}=noirPortals(state,()=>({...plan,building:'noir'}))
 for(let i=0;i<entrances.length;i++){
  const door=points[2*i],exit=points[2*i+1]
  assert.equal(blocked(door.x,door.y),false)
  door.travel()
  if(i===0){
   assert.equal(exit.x,(45+52)/2)
   assert.equal(state.x,exit.x)
  }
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
 path([54.5,8],[54.5,7.45],[55.47,7.45])
 path([82.4,12.5],[82.4,8.6],[81.15,8.6],[81.15,grpBarY],[78.68,2],[78.68,1])
 assert.ok(blocked(70,9)&&blocked(40,8)&&blocked(62,10.2))
})
test('Нуар Дом · ступени проходимы, сбоку на антресоль не попасть',()=>{
 const {height,blocked}=noirPlan()
 for(const [x,w,y,dir,,steps,tread=.3] of flights){
  for(let i=1;i<=steps*tread*10;i++)assert.ok(!blocked(x,y+dir*i/10,x,y+dir*(i-1)/10))
  assert.ok(height(x,y+dir*(steps*tread-.05))>2.7)
  assert.ok(blocked(x,y+dir*steps*tread*.8,x-w,y+dir*steps*tread*.8))
 }
})

test('Surf · оба столика на антресоли доступны по лестнице, проход внизу свободен',async()=>{
 const {move,createState}=await import('../engine/movement.js')
 const room=noirPlan()
 assert.ok(room.blocked(53.5,4.5)) // Кресло у перегородки
 assert.ok(room.blocked(52.5,2.32)) // Стеллаж у витрины
 for(const [x,y] of [[53.5,2.32],[54,4.5],[58.5,9.78],[62,3.3]])assert.ok(!room.blocked(x,y))
 const state={...createState(),interior:room,x:60,y:.8,r:0,elevation:0}
 function walk(key,n){
  state.keys={[key]:1}
  for(let i=0;i<n;i++)move(state,.1/4.7)
 }
 walk('KeyW',83)
 walk('KeyD',30)
 assert.ok(state.x>61.8&&state.x<62)
 assert.equal(state.elevation,2.8)
 const across=Math.round((state.x-60)*10)
 walk('KeyS',19)
 assert.ok(Math.abs(state.y-7.2)<.01)
 assert.equal(state.elevation,2.8)
 assert.ok(room.height(60,7.2,2.8)<2.5)
 assert.ok(room.blocked(61.1,7.2,61.22,7.2,2.8))
 walk('KeyW',19)
 walk('KeyA',across)
 walk('KeyS',83)
 assert.equal(state.elevation,0)
 assert.equal(room.height(57.12,9,2.8),0)
 assert.equal(room.height(63.28,7.2,0),0)
 assert.ok(!room.blocked(63.28,7.2,63,7.2,0))
 assert.ok(room.blocked(63.28,7.2,63,7.2,2.8))
})

test('Surf · при поворотах камеры на ступенях лестница остаётся видимой',async t=>{
 const T=await import('three')
 const {buildNoir}=await import('../engine/noirHall.js')
 const ctx={moveTo(){},createLinearGradient(){return {addColorStop(){}}},fillText(){},fillRect(){},save(){},restore(){},translate(){},scale(){},beginPath(){},lineTo(){},closePath(){},fill(){}}
 globalThis.document={createElement:()=>({getContext:()=>ctx}),getElementById:()=>({})}
 t.after(()=>{delete globalThis.document})
 const room=buildNoir(T,new T.Group())
 const stairs=room.scene.getObjectByName('Surf stairs')
 assert.ok(stairs.children.length)
 const [x,,start,,,count,tread]=flights[0]
 for(let i=0;i<count;i++){
  const y=start+tread*(i+.5)
  for(const r of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   room.update({x,y,r,pitch:.6,elevation:room.height(x,y)},.3)
   assert.ok(stairs.visible)
   for(const mesh of stairs.children)assert.equal(mesh.material.opacity,1)
  }
 }
})

test('Surf · заказ доступен со стороны зала, бариста стоит у лестницы',()=>{
 const state={w:20,r:0,pitch:.5}
 const {points,enter}=noirPortals(state,()=>({...noirPlan(),building:'noir'}))
 enter(1)
 const bar=state.interior.items.find(item=>item.kind==='bar'&&item.x<60)
 assert.ok(Math.abs(bar.y+(bar.d+.15)/2-10.13)<1e-6)
 assert.ok(!state.interior.blocked(bar.x,3.8))
 assert.ok(state.interior.blocked(bar.x,9.5))
 state.y=bar.y
 state.x=55.47
 assert.equal(nearest(points,state)?.id,'surf')
 state.x=57.65
 assert.equal(nearest(points,state),undefined)
})

test('GRP · подъём к столику и спуск',async()=>{
 const {move,createState}=await import('../engine/movement.js')
 const state={...createState(),interior:noirPlan(),x:77.55,y:3.3,r:0,elevation:0}
 function walk(key,n){
  state.keys={[key]:1}
  for(let i=0;i<n;i++)move(state,.1/4.7)
 }
 for(const y of [4.85,6.6,8.7])assert.ok(!state.interior.blocked(76.25,y))
 walk('KeyW',54)
 walk('KeyA',13)
 assert.ok(state.x<76.4)
 assert.equal(state.elevation,2.8)
 walk('KeyD',37)
 assert.equal(state.elevation,2.8)
 assert.ok(state.x>79.2&&state.x<79.5)
 walk('KeyA',18)
 walk('KeyS',54)
 assert.equal(state.elevation,0)
 assert.ok(state.y<3.5)
})

test('GRP · столик у стекла под площадкой не мешает проходу наверху',()=>{
 const {height,blocked}=noirPlan()
 assert.equal(height(77.72,8.86),0)
 assert.ok(blocked(77.72,8.86))
 assert.ok(!blocked(78.5,7.5))
 assert.ok(!blocked(77.72,8.86,77.72,8.76,2.8))
})
