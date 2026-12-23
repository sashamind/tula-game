const assert=require('node:assert')
const {walk,blockPoint,curb,east,north,onVeranda,courtPoint,ground,oktavaLocal,blocked}=require('./world/navigation.js')
const {move,createState}=require('./engine/movement.js')
const locations=require('./world/locations.js')
const state=createState()
const step=dt=>move(state,dt),focus=k=>locations.focus(state,k),showMural=i=>locations.showMural(state,i)

focus(9)
state.keys.KeyW=1
let levels=new Set()
for(let i=0;i<60;i++){step(1/60);levels.add(state.elevation.toFixed(2))}
console.log('stairs',Array.from(levels));assert.equal(levels.size,6);assert.equal(state.elevation,walk.rise)
state.keys={KeyA:1,ShiftLeft:1}
for(let j=0;j<40;j++){step(.1);assert.equal(state.elevation,walk.rise)}
state.keys={KeyS:1,ShiftLeft:1}
for(let j=0;j<6;j++)step(.1)
assert.equal(state.elevation,walk.rise)
focus(9);state.keys={KeyW:1,ShiftLeft:1}
for(let j=0;j<4;j++)step(.1)
assert.equal(state.elevation,walk.rise)
state.keys={KeyS:1,ShiftLeft:1}
for(let j=0;j<4;j++)step(.1)
assert.equal(state.elevation,0)
;[state.x,state.y]=courtPoint(12,2); for(let s=1;s<96;s+=.2)assert(!blocked(...courtPoint(s,2)))
console.log('ok')
