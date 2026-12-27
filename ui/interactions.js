import {closedHours} from '../quests/street.js'
import {touristDialogue} from './tourist.js'
import {backpack} from './backpack.js'
import {nearest} from '../engine/content.js'

export function interactions(points,state,progress,story){
 const prompt=document.querySelector('#prompt')
 const panel=document.querySelector('#interaction')
 const {shop,trades}=points.some(p=>p.offer)?backpack(state):{}
 let current,session
 if(state.sound)panel.addEventListener('click',e=>{
  if(e.target.closest('button'))state.sound?.('answer')
 },true)
 panel.onclose=()=>session?.abort()
 function add(tag,text){
  const element=document.createElement(tag)
  element.textContent=text
  panel.append(element)
  return element
 }
 const tourist=story&&touristDialogue(story,panel,add,state,trades)
 function open(){
  const p=nearest(points,state)
  if(!p||panel.open)return
  if(p.travel){p.travel();return}
  state.keys={}
  if(p.local||p===story?.person||p===story?.friend||p.npc)state.sound?.('talk')
  else if(p.offer)state.sound?.('shop')
  else if(!p.inspect)state.sound?.('menu')
  session=new AbortController()
  const {signal}=session
  panel.replaceChildren()
  if(p===story?.friend){tourist.anna();panel.showModal();return}
  if(p===story?.person){tourist.talk();panel.showModal();return}
  add('h2',p.npc?.name||p.title)
  for(const line of p.dialogue?.lines||[])add('p',line).className='speech'
  const close=add('button','Закрыть')
  close.onclick=()=>panel.close()
  if(p.inspect){
   p.inspect(add,story?.nextLine,story?.available,state.sound)
   trades?.visit(p,add)
   panel.append(close)
   panel.showModal()
   return
  }
  if(p.offer){
   const hours=closedHours(p.id,state.hour)
   if(hours)add('p','Сейчас закрыто. Часы работы в игре · '+hours)
   else shop(p,add)
   if(p.id==='pin')tourist?.soundCheck()
   trades?.visit(p,add)
   panel.append(close)
   panel.showModal()
   return
  }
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
  if(next?.offer==='coffee'&&!closedHours(next.id,state.hour))story?.visit(next.id)
  if(next===current)return
  current=next
  prompt.hidden=!next
  if(next)prompt.textContent=(globalThis.matchMedia?.('(pointer:coarse)').matches?'':'F　')+next.title
 }}
}
