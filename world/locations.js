import {walk,blockPoint,courtPoint} from './navigation.js'
const startSpot=[-33,-52,1,51]
export const [stopX,stopY]=startSpot
export function showMural(state,index){
 state.interior=null
 if(state.roof)Object.assign(state,{roof:null,ladderProgress:null,climbing:0,jumpHeight:0,jumpVelocity:0,elevation:0})
 const [s,d,heading,scale]=[[37.5,-5.3,-.56,52],[49.55,46.6,1.02,34],[72,26,2.58,42]][index]
 state.x=-219.67184-.531251*s+.847215*d
 state.y=-72.51195-.847215*s-.531251*d
 state.r=heading;state.w=scale;state.map=false;state.muralIndex=(index+1)%3
}
export function focus(state,k){
 state.interior=null
 if(state.roof)Object.assign(state,{roof:null,ladderProgress:null,climbing:0,jumpHeight:0,jumpVelocity:0,elevation:0})
 if(k==='v'){
  state.x=-219.67184-.531251*40.3-.847215*4.85
  state.y=-72.51195-.847215*40.3+.531251*4.85
  state.r=1.06;state.w=34;state.map=false;return
 }
 if(k===0){[state.x,state.y,state.r,state.w]=[-232.45,-111.1,1.24,79];state.map=false;return}
 const spot=[[ -114,-60,0,34],startSpot,[-65,-104,1,62],[-40,44,2.57,56],[-1,0,1.23,48],[9,14,-.38,61],[...blockPoint(208,89.4),-2.14,78],[-241,-39,-1.03,85],[...courtPoint(walk.center,6.65),Math.atan2(-walk.uy,-walk.ux),45]][k-1]
 if(spot){[state.x,state.y,state.r,state.w]=spot;state.map=false}
}
