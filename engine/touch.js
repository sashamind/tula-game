import {look} from './look.js'
import {focus,showMural} from '../world/locations.js'
import {defaultPitch} from './look.js'

export function stickVector(x,y,radius){
 const length=Math.hypot(x,y)
 if(length<radius*.13)return null
 return {u:x/length,v:-y/length,run:length>=radius*.84}
}

export function bindTouch(state,interaction,canvas){
 const stick=document.querySelector('#stick'),knob=stick.firstElementChild
 const menu=document.querySelector('#places'),map=document.querySelector('#atlas')
 const touches=new Map()
 let owner=null
 function stop(){
  owner=null
  state.stick=null
  knob.style.transform=''
  stick.classList.remove('run')
 }
 function reset(){state.brake=false;stop();touches.clear()}
 function move(e){
  if(e.pointerId!==owner)return
  const b=stick.getBoundingClientRect(),r=b.width*.33
  const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
  const scale=Math.min(1,r/(Math.hypot(x,y)||1))
  state.stick=stickVector(x,y,r)
  knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
  stick.classList.toggle('run',!!state.stick?.run)
 }
 stick.onpointerdown=e=>{
  if(owner!==null)return
  owner=e.pointerId
  stick.setPointerCapture(owner)
  move(e)
 }
 stick.onpointermove=move
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
  if(owner===e.pointerId)stop()
 }
 const gap=()=>{
  const [a,b]=touches.values()
  return Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))
 }
 canvas.onpointerdown=e=>{
  if(e.pointerType==='mouse'||touches.size>=2)return
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId)
  if(!p)return
  const before=touches.size===2?gap():0
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  p.x=e.clientX;p.y=e.clientY
  if(before){
   state.w=Math.max(14,Math.min(260,state.w*before/gap()))
   state.map=false
  }else if(!state.map)look(state,dx*2.7,dy*1.7)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>touches.delete(e.pointerId)
 window.addEventListener('blur',reset)
 document.addEventListener('visibilitychange',reset)
 window.addEventListener('resize',reset)
 const jump=document.querySelector('#jump')
 jump.onpointerdown=e=>{
  if(!state.driving)return
  jump.setPointerCapture(e.pointerId)
  state.brake=true
 }
 jump.onpointerup=jump.onpointercancel=jump.onlostpointercapture=()=>{state.brake=false}
 jump.onclick=()=>{
  if(state.driving)return
  if(!state.map&&!interaction.active&&!menu.open)state.jumpRequested=true
 }
 map.onclick=()=>{if(state.interior)state.interior.exit();else state.map=!state.map;reset()}
 function openMenu(bagOnly){
  reset()
  state.keys={}
  menu.classList.toggle('bag-only',bagOnly)
  menu.querySelector('strong').textContent=bagOnly?'Рюкзак':'Город Т'
  state.sound?.(bagOnly?'bag':'menu')
  menu.showModal()
 }
 document.querySelector('#openBag').onclick=()=>openMenu(true)
 document.querySelector('#options').onclick=()=>openMenu(false)
 document.querySelector('#prompt').onclick=()=>{reset();interaction.open()}
 menu.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.closest("#bag"))return
  if(b.id==='newGame'){
   document.querySelector('#restartError').hidden=true
   document.querySelector('#restart').showModal()
   return
  }
  if(b.dataset.key){
   const code=b.dataset.key
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
   return
  }
  if(b.dataset.place&&!state.driving){
   const id=b.dataset.place
   state.pitch=defaultPitch
   state.course=null
   if(id==='b')showMural(state,state.muralIndex)
   else focus(state,id==='v'?id:Number(id))
  }
  menu.close()
 }
 for(const button of menu.querySelectorAll('[data-key]')){
  const hint=document.getElementById(button.dataset.hint)
  const sync=()=>button.textContent=hint.textContent.split('·').pop().trim()
  new MutationObserver(sync).observe(hint,{childList:true})
  sync()
 }
 document.body.classList.add('ready')
}
