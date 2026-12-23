const assert=require('node:assert')
const {walk,blockPoint,curb,east,north,onVeranda,courtPoint,ground,oktavaLocal,blocked}=require('./world/navigation.js')
const {move,createState}=require('./engine/movement.js')
const locations=require('./world/locations.js')
const state=createState()
const step=dt=>move(state,dt),focus=k=>locations.focus(state,k),showMural=i=>locations.showMural(state,i)

for(let i=0;i<3;i++){showMural(i);console.log(i,state.x,state.y,ground(state.x,state.y));assert(!blocked(state.x,state.y))}
