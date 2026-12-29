import {tennis} from './tableTennis.js'
import {baristas} from '../quests/baristas.js'
import {goal} from '../engine/analytics.js'
import {closedHours} from '../quests/street.js'
import {touristDialogue} from './tourist.js'
import {backpack} from './backpack.js'
import {nearest} from '../engine/content.js'

export function interactions(points,state,progress,story,vehicle){
 const prompt=document.querySelector('#prompt')
 const panel=document.querySelector('#interaction')
 const {shop,trades,press,coin}=points.some(p=>p.offer||p.id==='press')?backpack(state,panel,add):{}
 const museumClosed={title:'Музей временно закрыт.'}
 let current,session
 const nextChat=new Map()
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
 function baristaMenu(p){
  const [greeting,...questions]=baristas[p.id]
  const close=add('button','Попрощаться')
  close.onclick=()=>panel.close()
  function screen(){
   panel.replaceChildren()
   add('h2',p.title)
  }
  function menu(){
   screen()
   add('p',greeting).className='speech'
   add('button','Заказать что-нибудь').onclick=()=>{
    screen()
    const hours=closedHours(p.id,state.hour)
    if(hours)add('p','Сейчас закрыто. Часы работы в игре · '+hours)
    else{
     shop(p,add)
     trades.visit(p,add)
    }
    add('button','Назад').onclick=menu
    panel.append(close)
   }
   add('button','Поговорить').onclick=()=>{
    state.sound?.('talk')
    screen()
    for(const [question,answer] of questions){
     add('button',question).onclick=()=>{
      screen()
      add('p',answer).className='speech'
      add('button','Вернуться к меню').onclick=menu
      panel.append(close)
     }
    }
    add('button','Назад').onclick=menu
    panel.append(close)
   }
   panel.append(close)
  }
  menu()
 }
 function open(){
  const p=state.driving?vehicle:nearest(points,state)
  if(!p||panel.open)return
  if(p.travel){p.travel();return}
  state.keys={}
  if(p.tennis||p.smallTalk||p.chats||p.local||p===story?.person||p===story?.friend||p.npc)state.sound?.('talk')
  else if(p.offer||p.id==='press')state.sound?.('shop')
  else if(!p.inspect)state.sound?.('menu')
  session=new AbortController()
  const {signal}=session
  panel.replaceChildren()
  if(p.tennis){tennis(panel,add,signal,state.sound);panel.showModal();return}
  if(p.smallTalk){p.smallTalk(panel,add);panel.showModal();return}
  if(p.id==='press'){press();panel.showModal();return}
  if(p===story?.friend){tourist.anna();panel.showModal();return}
  if(p===story?.person){goal('tourist_talk');tourist.talk();panel.showModal();return}
  if(p.indoor&&p.offer==='coffee'&&baristas[p.id]){baristaMenu(p);panel.showModal();return}
  if(p.chats){
   if(p.id==='editor')goal('editor_talk')
   const index=nextChat.get(p)??0
   const lines=p.chats[index]
   add('h2','Посетитель с ноутбуком')
   const speech=add('p','')
   speech.className='speech'
   speech.hidden=true
   let turn=0
   const reply=add('button',lines[0])
   reply.onclick=()=>{
    if(turn===0)nextChat.set(p,index+1<p.chats.length?index+1:1)
    const answer=lines[++turn]
    if(!answer){panel.close();return}
    speech.hidden=false
    speech.textContent=answer
    reply.textContent=lines[++turn]
   }
   panel.showModal()
   return
  }
  add('h2',p.npc?.name||p.title)
  if(p.local==='wall'){
   coin(()=>p.inspect(add,story?.nextLine,story?.available,state.hour))
   panel.showModal()
   return
  }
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
   if(p.quest)goal('quest_start')
   start.hidden=true
   const host=add('section','')
   try{
    const result=p.game?await p.game.run({host,signal,point:p,previous:progress.get(p.id)}):{completed:true}
    if(signal.aborted||!panel.open)return
    if(!result?.completed){start.hidden=false;return}
    if(p.quest)goal('quest_done')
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
  const upstairs=state.interior&&state.elevation>=3.55
  const next=panel.open?undefined:upstairs?museumClosed:state.driving?vehicle:nearest(points,state)
  if(next?.offer==='coffee'&&!closedHours(next.id,state.hour))story?.visit(next.id)
  if(next===current&&next!==vehicle)return
  current=next
  prompt.hidden=!next
  if(next===museumClosed)prompt.textContent=next.title
  else if(state.driving&&next?.title!=='Выйти из машины')prompt.textContent=next.title
  else if(next)prompt.textContent=(globalThis.matchMedia?.('(pointer:coarse)').matches?'':'F　')+next.title
 }}
}
