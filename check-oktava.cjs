const assert=require('node:assert')
const {walk,blockPoint,curb,east,north,onVeranda,courtPoint,ground,oktavaLocal,blocked}=require('./world/navigation.js')
const {move,createState}=require('./engine/movement.js')
const locations=require('./world/locations.js')
const state=createState()
const step=dt=>move(state,dt),focus=k=>locations.focus(state,k),showMural=i=>locations.showMural(state,i)

focus(0);assert(!blocked(state.x,state.y))
function place(s,d){
 state.x=-219.67184-.531251*s+.847215*d;state.y=-72.51195-.847215*s-.531251*d
 state.r=Math.atan2(.847215,.531251)
}
place(32.5,47);state.keys={KeyW:1}
for(let j=0;j<460;j++)step(1/60)
assert(oktavaLocal(state.x,state.y)[1]<11.1)
place(50,3.2);state.keys={KeyD:1}
let z=new Set()
for(let j=0;j<240;j++){step(1/60);z.add(ground(state.x,state.y))}
console.log('gate open, stair levels',z.size,ground(state.x,state.y))
assert.equal(z.size,33)
function go(key,frames){
 state.keys={[key]:1}
 for(let i=0;i<frames;i++)step(1/60)
 console.log(key,oktavaLocal(state.x,state.y),ground(state.x,state.y))
}
go('KeyA',20);go('KeyW',103)
assert(onVeranda(...oktavaLocal(state.x,state.y)))
go('KeyA',610);assert(oktavaLocal(state.x,state.y)[0]>77)
go('KeyD',566);go('KeyS',103)
assert.equal(ground(state.x,state.y),5.4)
go('KeyA',240)
assert.equal(ground(state.x,state.y),0)
