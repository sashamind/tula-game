import {catchLadder,climb} from './rooftops.js'
import {bonuses,stamina} from './drinks.js'
import {approaches} from '../characters/pedestrians.js'
import {focus} from '../world/locations.js'
import {defaultPitch,steering} from './look.js'
import {ground,blocked,curb,oktavaLocal} from '../world/navigation.js'

export function createState(){
 const state={energy:1,effects:{},fullCity:true,keys:{},tick:0,muralIndex:0,pitch:defaultPitch,manual:0,course:null}
 focus(state,2)
 state.heading=Math.PI+state.r
 return state
}
export function move(state,dt,people=[]){
 if(climb(state,dt))return
 let {x,y,keys,tick}=state
 const personAt=(a,b)=>!state.roof&&people.length&&(state.interior?.height(a,b,state.elevation)??ground(a,b))<1.6&&people.find(p=>approaches(p,x,y,a,b))
 const wall=state.roof?state.roof.blocked:state.interior?.blocked?(a,b,x,y)=>state.interior.blocked(a,b,x,y,state.elevation):blocked
 const collides=(a,b)=>wall(a,b,x,y)||personAt(a,b)
 let k=(a,b)=>keys[a]||keys[b]||0
 const turn=k('KeyE')-k('KeyQ')
 if(turn){state.r+=dt*turn*1.65;state.manual=.55}
 let u=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),v=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')
 if(state.stick){u=state.stick.u;v=state.stick.v;state.course=null}
 const r=state.stick?state.r:steering(state,u,v,dt)
 const effect=bonuses(state)
 const running=!state.tired&&(state.stick?.run??!!k('ShiftLeft','ShiftRight'))
 const speed=(running?11:4.7)*(1+effect.speed/100)*dt/(Math.hypot(u,v)||1),dx=(u*Math.cos(r)-v*Math.sin(r))*speed,dy=(v*Math.cos(r)+u*Math.sin(r))*speed
 // Keep each movement shorter than a tread, including sprinting at low FPS.
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.12))
 for(let i=0;i<count;i++){
  const [a,b]=state.roof||state.interior?[x+dx/count,y+dy/count]:curb(x+dx/count,y+dy/count)
  const person=personAt(a,b)
  if(person){
   // Project a glancing step onto the tangent instead of sliding on world axes.
   const nx=x-person.x,ny=y-person.y
   const tangent=((b-y)*nx-(a-x)*ny)/(nx*nx+ny*ny)
   const sx=x-ny*tangent,sy=y+nx*tangent
   if(!collides(sx,sy)){x=sx;y=sy}
   continue
  }
  if(!wall(a,b,x,y)){x=a;y=b}
  else {
   const [s,d]=oktavaLocal(x,y)
   if(s>29&&s<49&&d>-.7&&d<4.2){
    // Slide along the stairs or the turn onto the terrace at rotated camera angles.
    const ds=-.531251*(a-x)-.847215*(b-y),dd=.847215*(a-x)-.531251*(b-y)
    const sx=x-.531251*ds,sy=y-.847215*ds,tx=x+.847215*dd,ty=y-.531251*dd
    if(!collides(sx,sy)){x=sx;y=sy;continue}
    if(!collides(tx,ty)){x=tx;y=ty;continue}
   }
   if(!collides(a,y))x=a
   else if(!collides(x,b))y=b
  }
 }
 if(u||v){
  const turn=Math.atan2(dx,-dy)-state.heading
  state.heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-18*dt))
 }
 const distance=Math.hypot(x-state.x,y-state.y)
 const moving=!!(u||v)&&distance>1e-5
 // One contact per half cycle. Teleports happen before move() and add no distance.
 if(!state.moving)tick=Math.PI*.84
 const previous=Math.floor(tick/Math.PI)
 stamina(state,dt,running,moving,effect)
 if(moving)tick+=Math.PI*distance/(running?3.2:2.1)
 const elevation=state.roof?state.roof.height:state.interior?(state.interior.height?.(x,y,state.elevation)??0):ground(x,y)
 let velocity=state.jumpVelocity||0
 if(state.jumpRequested&&!state.jumpHeight&&!state.map){
  velocity=6*Math.sqrt(1+effect.jump/100)
  state.coffeeJump=!!(state.effects?.raf||state.effects?.tonic)
 }
 state.jumpRequested=false
 const height=(state.jumpHeight||0)+(state.elevation??elevation)-elevation
 state.jumpHeight=velocity||state.jumpHeight?Math.max(0,height+velocity*dt-10*dt*dt):0
 state.jumpVelocity=state.jumpHeight?velocity-20*dt:0
 const footfall=!state.jumpHeight&&Math.floor(tick/Math.PI)>previous
 Object.assign(state,{x,y,tick,moving,running,footfall,elevation})
 if(state.jumpHeight)catchLadder(state)
}
