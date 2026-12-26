import {blocked,ground} from '../world/navigation.js'

const key='gorod-t.position.v1'
function snapshot({x,y,r,w,pitch,heading}){
 return JSON.stringify({x,y,r,w,pitch,heading})
}

export function rememberPosition(state,storage){
 try{
  storage ??= window.localStorage
  const raw=storage.getItem(key)
  if(raw){
   const {x,y,r,w,pitch,heading}=JSON.parse(raw)
   if([x,y,r,w,pitch,heading].every(Number.isFinite)&&
      Math.abs(x)<500&&Math.abs(y)<500&&w>=14&&w<=260&&
      pitch>=.36&&pitch<=1.34&&!blocked(x,y)){
    Object.assign(state,{x,y,r,w,pitch,heading,elevation:ground(x,y)})
   }
  }
 }catch{} // Storage may be disabled or a previous record damaged.
 let last=snapshot(state)
 return ()=>{
  const next=snapshot(state)
  if(next===last||blocked(state.x,state.y))return
  try{
   storage.setItem(key,next)
   last=next
  }catch{}
 }
}
