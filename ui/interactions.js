import {backpack} from './backpack.js'
import {nearest} from '../engine/content.js'

export function interactions(points,state,progress){
 const prompt=document.querySelector('#prompt')
 const panel=document.querySelector('#interaction')
 const shop=points.some(p=>p.offer)?backpack(state):null
 let current,session
 panel.onclose=()=>session?.abort()
 function add(tag,text){
  const element=document.createElement(tag)
  element.textContent=text
  panel.append(element)
  return element
 }
 function open(){
  const p=nearest(points,state)
  if(!p||panel.open)return
  state.keys={}
  session=new AbortController()
  const {signal}=session
  panel.replaceChildren()
  add('h2',p.npc?.name||p.title)
  for(const line of p.dialogue?.lines||[])add('p',line)
  const close=add('button','Закрыть')
  close.onclick=()=>panel.close()
  if(p.offer){shop(p,add);panel.showModal();return}
  const start=add('button',p.game?'Играть':'Продолжить')
  start.onclick=async()=>{
   start.hidden=true
   const host=add('section','')
   try{
    const result=p.game?await p.game.run({host,signal,point:p,previous:progress.get(p.id)}):{completed:true}
    if(signal.aborted||!panel.open)return
    if(!result?.completed){start.hidden=false;return}
    const saved=progress.complete(p,result.score)
    if(p.meme)add('p',p.meme.text)
    if(p.quest)add('p','Выполнено · '+p.quest.title)
    if(!saved)add('p','Прогресс сохранён только до закрытия вкладки')
    else if(!p.meme&&!p.quest)panel.close()
   }catch(error){
    if(!signal.aborted){console.error(error);add('p','Не удалось запустить игру')}
   }
  }
  panel.showModal()
 }
 return {open,get active(){return panel.open},update(){
  const next=panel.open?undefined:nearest(points,state)
  if(next===current)return
  current=next
  prompt.hidden=!next
  if(next)prompt.textContent=(globalThis.matchMedia?.('(pointer:coarse)').matches?'':'F　')+next.title
 }}
}
