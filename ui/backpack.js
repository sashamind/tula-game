import {drinkIcon} from './drinkIcon.js'
import {exchangeUI} from './exchange.js'
import {items} from '../quests/exchange.js'
import {closedHours} from '../quests/street.js'
import {consume,describe,drinks,menus} from '../engine/drinks.js'

export function backpack(state){
 const key='gorod-t.wallet.v1',bag=document.querySelector('#bag')
 const data={money:2000,stock:{},stamp:false,exchange:""}
 let temporary=false
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved&&Number.isSafeInteger(saved.money)&&saved.money>=0){
   if(Object.hasOwn(items,saved.exchange)||saved.exchange==='redeemed')data.exchange=saved.exchange
   data.money=saved.money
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
  else if(!data.stamp&&!items[data.exchange])note.textContent='Пока пусто. Загляни за значком в «Октаву» или за напитком в кофейню.'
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
 function shop(p,add){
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
  const purchase=document.querySelector('#purchase')
  const options=menus[p.id]||['classic']
  const buttons=options.map(id=>{
   const d=drinks[id]
   const button=add('button',d.name+' · '+d.price+' ₽')
   details(button,d)
   button.prepend(drinkIcon(id))
   button.onclick=()=>{
    if(button.disabled||data.money<d.price)return
    purchase.querySelector('strong').textContent='Купить «'+d.name+'» за '+d.price+' ₽?'
    purchase.querySelector('p').textContent='После покупки останется '+(data.money-d.price)+' ₽'
    purchase.returnValue=''
    purchase.onclose=()=>{
     if(purchase.returnValue==='buy'&&button.isConnected&&data.money>=d.price)buy()
    }
    purchase.showModal()
   }
   function buy(){
    if(closedHours(p.id,state.hour)){
     for(const b of buttons)b.disabled=true
     note.textContent='Кофейня закрылась. Заходи завтра!'
     return
    }
    state.sound?.('buy')
    data.money-=d.price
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
 return {shop,trades}
}
