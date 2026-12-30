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
  const state={winter:true,snowHeight:()=>0,x:0,y:0,r:0},scene=new T.Scene(),city=new T.Group()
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
  const mark=scene.children[0].children.find(m=>m.geometry.type==='CircleGeometry')
  assert.equal(!!mark,wall)
  if(mark){
   assert.ok(mark.material.isMeshStandardMaterial&&mark.receiveShadow)
   assert.ok(mark.material.color.equals(new T.Color(0xcbdde9).convertSRGBToLinear()))
  }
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

test('Три броска с семи метров превращают снеговика в сугроб',async t=>{
 const {buildSnowman,snowmanState,parkSpot}=await import('../engine/snowman.js')
 const handlers={},ui={style:{}}
 globalThis.window={addEventListener:(k,f)=>handlers[k]=f}
 globalThis.document={querySelector:q=>q.startsWith('#')?ui:null}
 t.after(()=>{delete globalThis.window;delete globalThis.document})
 let now=0
 const scene=new T.Scene(),model=snowmanState({items:[]},()=>{},()=>now)
 const man=buildSnowman(T,scene,model,()=>{})
 const [x,y]=parkSpot
 const state={winter:true,snowHeight:()=>0,x:x+7*Math.sin(.57),y:y-7*Math.cos(.57),r:.57}
 const step=snowballs(T,{scene,camera:new T.OrthographicCamera()},new T.Group(),state,man.children,snowFriends(),man.point)
 man.update(true,.01)
 step(.01)
 for(let i=1;i<=3;i++){
  handlers.keydown({code:'KeyG'})
  for(let j=0;j<18;j++)step(.05)
  handlers.keyup({code:'KeyG'})
  for(let j=0;j<28;j++){step(.05);man.update(true,.05)}
  assert.equal(model.broken,i===3)
 }
 assert.equal(man.point.title,'Сугроб')
 now+=86400000
 man.update(true,.1)
 assert.equal(man.point.intact,true)
 man.update(false,.1)
 assert.ok(man.point.hidden&&man.children.every(p=>p.hidden))
})

test('На асфальте нельзя начать или закончить лепку, готовый снежок можно бросить',t=>{
 const handlers={},ui={style:{}}
 globalThis.window={addEventListener:(k,f)=>handlers[k]=f}
 globalThis.document={querySelector:q=>q.startsWith('#')?ui:null}
 t.after(()=>{delete globalThis.window;delete globalThis.document})
 const state={winter:true,x:1,y:0,r:0,snowHeight:x=>x<=0?0:undefined}
 const step=snowballs(T,{scene:new T.Scene(),camera:new T.OrthographicCamera()},new T.Group(),state,[],snowFriends())
 const press=()=>handlers.keydown({code:'KeyG'})
 const release=()=>handlers.keyup({code:'KeyG'})
 step(.01);press();step(.4);release()
 assert.ok(!state.toss)
 state.x=0;step(.01);press();step(.2)
 state.x=.05;step(.2);release()
 assert.ok(!state.toss)
 state.x=-1;step(.01);press();step(.4)
 state.x=1;step(.1);release()
 assert.ok(state.toss)
})
