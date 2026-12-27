import {bonuses,describe,drinks} from '../engine/drinks.js'

export function energyDisplay(state){
 const hud=document.querySelector('#energy')
 const bar=hud.querySelector('progress')
 const caption=hud.querySelector('span')
 const effects=hud.querySelector('small')
 let last=''
 return ()=>{
  hud.hidden=state.map||(state.energy>=1&&!Object.keys(state.effects).length)
  if(hud.hidden)return
  const value=Math.round(state.energy*100)
  bar.value=value
  const now=Date.now()
  const timers=Object.entries(state.effects).map(([id,end])=>drinks[id].name+' '+Math.ceil((end-now)/1000)+' с')
  const label=state.tired?'Передышка':'Выносливость'
  const text=timers.length?timers.join('\n')+'\n'+describe(bonuses(state,now)):''
  if(last===label+text)return
  last=label+text
  caption.textContent=label
  effects.textContent=text
  hud.classList.toggle('tired',!!state.tired)
 }
}
