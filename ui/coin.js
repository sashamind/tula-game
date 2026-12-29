import {goal} from '../engine/analytics.js'
export function giveCoin(wallet,value){
 const amount=Number(value)
 if(!/^\d+$/.test(value)||!Number.isSafeInteger(amount)||amount<1||amount>wallet.money)return false
 wallet.money-=amount
 if(amount>100)wallet.paintingStory=true
 return true
}

export function coinDialogue(wallet,save,panel,add,remember){
 function close(text){
  add('button',text).onclick=()=>panel.close()
 }
 if(wallet.paintingStory){
  remember()
  close('Попрощаться')
  return
 }
 const speech=add('p','Извините… Монетки не найдётся?')
 speech.className='speech'
 const balance=add('p','С собой · '+wallet.money+' ₽')
 const field=add('input','')
 field.className='coin-amount'
 field.inputMode='numeric'
 field.placeholder='Сумма в рублях'
 field.setAttribute('aria-label',field.placeholder)
 const give=add('button','Дать')
 give.disabled=true
 field.oninput=()=>{
  const value=field.value.trim()
  const valid=/^\d+$/.test(value)&&Number(value)>0
  give.disabled=!valid||Number(value)>wallet.money
  balance.textContent='С собой · '+wallet.money+' ₽'+(value&&!valid?' · Введите целое число от 1':valid&&Number(value)>wallet.money?' · Не хватает денег':'')
  give.textContent=give.disabled?'Дать':'Дать '+Number(value)+' ₽'
 }
 give.onclick=()=>{
  if(give.disabled||!giveCoin(wallet,field.value.trim()))return
  give.disabled=true
  goal('coin_given')
  save()
  panel.replaceChildren()
  add('h2','Мужчина у стены')
  add('p',wallet.paintingStory?'Вот это да… Спасибо вам!':'Спасибо вам. Хорошего дня!').className='speech'
  if(wallet.paintingStory)remember()
  add('p','Осталось · '+wallet.money+' ₽')
  close('Попрощаться')
 }
 close('В другой раз')
}
