import {bindTouch} from './touch.js'
import {mouseControls,defaultPitch} from './look.js'
import {focus,showMural} from '../world/locations.js'
export function bindInput(state,interaction,canvas){
 bindTouch(state,interaction,canvas)
 const menu=document.querySelector('#places')
 const release=mouseControls(state,canvas)
 window.addEventListener('keydown',e=>{
  if(e.code==='KeyI'){
   if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||interaction.active)return
   if(menu.open){
    if(menu.classList.contains('bag-only'))menu.close()
   }else{
    release()
    document.querySelector('#openBag').click()
   }
   return
  }
  if(interaction.active||menu.open&&e.isTrusted)return
  if(!e.repeat&&e.code==='KeyF'){
   interaction.open()
   if(interaction.active)release()
   return
  }
  if(state.driving){
   if(e.code==='Space')e.preventDefault()
   if(e.code==='KeyM'&&!e.repeat){release();state.map=!state.map}
   state.keys[e.code]=1
   return
  }
  if(e.code==='Space'){
   e.preventDefault()
   if(!e.repeat&&!state.map)state.jumpRequested=true
   return
  }
  if(state.interior&&e.code==='KeyM'){state.interior.exit();release();return}
  if(!e.repeat&&e.code==='KeyM')release()
  if(['KeyV','KeyB'].includes(e.code)||/^[0-9]$/.test(e.key)){
   state.pitch=defaultPitch
   state.course=null
  }
  if(!e.repeat&&e.code==='KeyB')showMural(state,state.muralIndex)
  if(e.code==='KeyV')focus(state,'v')
  if(/^[0-9]$/.test(e.key))focus(state,Number(e.key))
  if(!e.repeat&&e.code==='KeyM')state.map=!state.map
  state.keys[e.code]=1
 })
 window.addEventListener('keyup',e=>state.keys[e.code]=0)
 window.addEventListener('blur',()=>state.keys={})
 window.addEventListener('wheel',e=>{
  if(interaction.active||menu.open&&e.isTrusted)return
  state.w=Math.min(260,Math.max(14,state.w*Math.exp(e.deltaY*.001)))
  state.map=false
 })
}
