export const defaultPitch=Math.atan2(320,300)
export function look(state,dx,dy){
 state.r-=dx*.003
 state.pitch=Math.max(.36,Math.min(1.34,state.pitch+dy*.0025))
 state.course=null
 state.manual=.55
}

// Keep a diagonal's world direction until the keys change, so following it never creates a spiral.
export function steering(state,u,v,dt){
 state.manual=Math.max(0,state.manual-dt)
 if(!u||v<=0||state.manual||state.map){
  state.course=null
  return state.r
 }
 if(state.course?.side!==u)state.course={side:u,basis:state.r}
 const {basis}=state.course
 const target=basis-u*Math.PI/4
 state.r+=(target-state.r)*(1-Math.exp(-3.2*dt))
 return basis
}

export function mouseControls(state,canvas){
 let dragging=false, fallback=false
 const locked=()=>document.pointerLockElement===canvas
 const hint=document.querySelector('#mouseHint')
 function update(){
  hint.textContent=locked()?'Мышь · обзор　Esc · курсор':fallback?'Зажми ЛКМ · обзор':'Клик · обзор мышью'
 }
 document.addEventListener('pointerlockchange',()=>{dragging=false;update()})
 document.addEventListener('pointerlockerror',()=>{fallback=true;update()})
 window.addEventListener('mousedown',e=>{
  // A negative stacking order can send clicks on the scene to the page background.
  if(e.target!==canvas&&e.target!==document.body&&e.target!==document.documentElement)return
  if(document.querySelector('dialog[open]'))return
  if(e.button!==0||state.map||locked())return
  dragging=true
  if(!canvas.requestPointerLock){fallback=true;update();return}
  try{canvas.requestPointerLock()?.catch(()=>{fallback=true;update()})}
  catch{fallback=true;update()}
 })
 window.addEventListener('mouseup',()=>dragging=false)
 window.addEventListener('mousemove',e=>{
  if(!state.map&&(locked()||dragging))look(state,e.movementX,e.movementY)
 })
 function release(){
  dragging=false
  if(locked())document.exitPointerLock()
 }
 window.addEventListener('blur',release)
 return release
}
