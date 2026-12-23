const assert=require('node:assert')
const {walk,blockPoint,curb,east,north,onVeranda,courtPoint,ground,oktavaLocal,blocked}=require('./world/navigation.js')
const {move,createState}=require('./engine/movement.js')
const locations=require('./world/locations.js')
const state=createState()
const step=dt=>move(state,dt),focus=k=>locations.focus(state,k),showMural=i=>locations.showMural(state,i)

for(let k=1;k<=9;k++){focus(k);assert(!blocked(state.x,state.y),'spawn '+k)}
for(const [west,south,dw,ds] of [[12,91,-1,0],[71,13,0,-1],[208,90,1,0],[10,12,-1,-1],[208,12,1,-1]]){
 ;[state.x,state.y]=blockPoint(west,south)
 state.keys={KeyD:1,ShiftLeft:1};state.r=Math.atan2(north*dw-east*ds,-east*dw-north*ds)
 for(let i=0;i<20;i++){step(.1);assert(!blocked(state.x,state.y))}
 const [a,b]=curb(...blockPoint(west+dw*15,south+ds*15))
 assert(Math.hypot(state.x-a,state.y-b)<1e-5)
}
console.log('9 spawns, 3 curbs and 2 corners OK')
for(const west of [32,34,40,50,60,66]){
 assert(!blocked(...blockPoint(west,265)))
 assert(blocked(...blockPoint(west,267.5)))
}
assert(!blocked(-136,-187))
