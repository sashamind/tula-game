import {goal} from '../engine/analytics.js'
import {coinDialogue} from './coin.js'
import {gingerbread} from '../quests/gingerbread.js'
import {buyEdition,editions} from '../quests/press.js'
import {newspaper} from './press.js'
import {drinkIcon} from './drinkIcon.js'
import {exchangeUI} from './exchange.js'
import {items} from '../quests/exchange.js'
import {closedHours} from '../quests/street.js'
import {consume,describe,drinks,menus} from '../engine/drinks.js'

export function backpack(state,panel,add){
 const key='gorod-t.wallet.v1',bag=document.querySelector('#bag')
 const data={money:2000,stock:{},gingerbread:0,press:[],stamp:false,exchange:""}
 let temporary=false
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved&&Number.isSafeInteger(saved.money)&&saved.money>=0){
   if(Object.hasOwn(items,saved.exchange)||saved.exchange==='redeemed')data.exchange=saved.exchange
   data.money=saved.money
   data.paintingStory=saved.paintingStory===true
   if(Number.isSafeInteger(saved.gingerbread)&&saved.gingerbread>0)data.gingerbread=saved.gingerbread
   if(Array.isArray(saved.press))data.press=editions.filter(e=>saved.press.includes(e.id)).map(e=>e.id)
   data.stamp=!!saved.stamp
   for(const id of Object.keys(drinks)){
    const count=saved.stock?.[id]??(id==='classic'?saved.coffee:0)
    if(Number.isSafeInteger(count)&&count>0)data.stock[id]=count
    const end=saved.effects?.[id]
    if(Number.isFinite(end)&&end>Date.now())state.effects[id]=end
   }
  }
 }catch{temporary=true}
 function render(){
  bag.textContent='Баланс · '+data.money+' ₽'+(data.stamp?' · Значок «Октава»':'')
  if(items[data.exchange]){
   const item=document.createElement('p')
   item.textContent=items[data.exchange]
   bag.append(item)
  }
  if(data.gingerbread){
   const item=document.createElement('p')
   item.textContent=gingerbread.name+' × '+data.gingerbread
   bag.append(item)
  }
  for(const edition of editions){
   if(!data.press.includes(edition.id))continue
   const read=document.createElement('button')
   read.textContent='Открыть · '+edition.name
   read.onclick=()=>newspaper(panel,add,state.sound,edition.id)
   bag.append(read)
  }
  const note=document.createElement('p')
  for(const [id,count] of Object.entries(data.stock)){
   if(!count)continue
   const d=drinks[id]
   const use=document.createElement('button')
   use.textContent='Выпить · '+d.name+' × '+count
   details(use,d)
   use.onclick=()=>{
    if(!data.stock[id])return
    if(!consume(state,id)){
     note.textContent='Уже действует максимум. Подожди, пока эффект ослабнет.'
     return
    }
    state.sound?.('sip')
    data.stock[id]--
    save()
    bag.closest('dialog').close()
   }
   bag.append(use)
  }
  if(Object.values(data.stock).some(Boolean))note.textContent='До двух разных напитков одновременно. Повторный продлевает эффект максимум вдвое.'
  else if(document.querySelector("#finds")?.hidden!==false&&!data.gingerbread&&!data.press.length&&!data.stamp&&!items[data.exchange])note.textContent='Пока пусто. Загляни за значком в «Октаву» или за напитком в кофейню.'
  bag.append(note)
  if(temporary)bag.append(' · Только в этой вкладке')
 }
 function details(button,d){
  const small=document.createElement('small')
  small.textContent=describe(d)+' · '+d.seconds+' с'
  button.append(small)
  button.classList.add('drink')
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify({...data,effects:state.effects}))}catch{temporary=true}
  render()
 }
 render()
 const trades=exchangeUI(data,save,state)
 function confirmPurchase(button,item,buy){
  if(button.disabled||data.money<item.price)return
  const purchase=document.querySelector('#purchase')
  purchase.querySelector('strong').textContent='Купить «'+item.name+'» за '+item.price+' ₽?'
  purchase.querySelector('p').textContent='После покупки останется '+(data.money-item.price)+' ₽'
  purchase.returnValue=''
  purchase.onclose=()=>{
   if(purchase.returnValue==='buy'&&button.isConnected&&data.money>=item.price)buy()
  }
  purchase.showModal()
 }
 function press(){
  panel.replaceChildren()
  add('h2','Роспечать')
  add('p','Баланс · '+data.money+' ₽. Купленные издания останутся в рюкзаке.')
  for(const edition of editions){
   const owned=data.press.includes(edition.id)
   const read=()=>newspaper(panel,add,state.sound,edition.id,press)
   const button=add('button',edition.name+' · '+(owned?'Открыть':edition.price+' ₽'))
   button.disabled=!owned&&data.money<edition.price
   if(button.disabled)button.textContent+=' · Не хватает денег'
   button.onclick=owned?read:()=>confirmPurchase(button,edition,()=>{
    if(!buyEdition(data,edition))return
    goal('press_buy')
    state.sound?.('buy')
    save()
    read()
   })
  }
  add('button','Отойти').onclick=()=>panel.close()
 }
 function shop(p,add){
  if(p.offer==='gingerbread'){
   const button=add('button',gingerbread.name+' · '+gingerbread.price+' ₽')
   const note=add('p','')
   function refresh(){
    button.disabled=data.money<gingerbread.price
    note.textContent='Баланс · '+data.money+' ₽'+(button.disabled?' · Не хватает денег':'')
   }
   button.onclick=()=>confirmPurchase(button,gingerbread,()=>{
    data.money-=gingerbread.price
    goal('gingerbread_buy')
    data.gingerbread++
    save()
    state.sound?.('buy')
    refresh()
    note.textContent+=' · Пряников в рюкзаке '+data.gingerbread
   })
   refresh()
   return
  }

  if(p.offer==='postcard')return trades.store(add)
  if(p.offer==='stamp'){
   const button=add('button','Взять значок')
   const note=add('p',data.stamp?'Значок уже в рюкзаке':'Бесплатный сувенир')
   button.disabled=data.stamp
   button.onclick=()=>{
    state.sound?.('find')
    data.stamp=true
    button.disabled=true
    note.textContent='Значок уже в рюкзаке'
    save()
   }
   return
  }
  const note=add('p','')
  const options=menus[p.id]||['classic']
  const buttons=options.map(id=>{
   const d=drinks[id]
   const button=add('button',d.name+' · '+d.price+' ₽')
   details(button,d)
   button.prepend(drinkIcon(id))
   button.onclick=()=>confirmPurchase(button,d,buy)
   function buy(){
    if(closedHours(p.id,state.hour)){
     for(const b of buttons)b.disabled=true
     note.textContent='Кофейня закрылась. Заходи завтра!'
     return
    }
    state.sound?.('buy')
    data.money-=d.price
    goal('drink_buy')
    if(!['tea','matcha','cocoa','lime'].includes(id))goal('coffee_buy')
    data.stock[id]=(data.stock[id]||0)+1
    save()
    refresh(d.name+' в рюкзаке × '+data.stock[id])
   }
   return button
  })
  function refresh(message='Выпить можно из рюкзака'){
   buttons.forEach((b,i)=>b.disabled=data.money<drinks[options[i]].price)
   note.textContent=message+' · '+data.money+' ₽'+(buttons.every(b=>b.disabled)?' · Не хватает денег':'')
  }
  refresh()
 }
 return {shop,trades,press,coin:remember=>coinDialogue(data,save,panel,add,remember)}
}
