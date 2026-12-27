import {price,exchange} from '../quests/exchange.js'
import {closedHours} from '../quests/street.js'

export function exchangeUI(data,save,state){
 function trade(action){
  if(!exchange(data,action))return false
  state.sound?.(action==='purchase'?'buy':'find')
  save()
  return true
 }
 function store(add){
  if(data.exchange){
   add('p','Тираж закончился. Последняя открытка досталась тебе.')
   return
  }
  add('p','Открытка «Тула» · вид на трамвайные пути с улицы Энгельса.')
  const buy=add('button','Открытка «Тула» · '+price+' ₽')
  const note=add('p',data.money<price?'Не хватает денег':'Баланс · '+data.money+' ₽')
  buy.disabled=data.money<price
  buy.onclick=()=>{
   const dialog=document.querySelector('#purchase')
   dialog.querySelector('strong').textContent='Купить открытку «Тула» за '+price+' ₽?'
   dialog.querySelector('p').textContent='После покупки останется '+(data.money-price)+' ₽'
   dialog.returnValue=''
   dialog.onclose=()=>{
    if(dialog.returnValue!=='buy'||!buy.isConnected||!trade('purchase'))return
    buy.disabled=true
    note.textContent='Открытка в рюкзаке · Осталось '+data.money+' ₽'
   }
   dialog.showModal()
  }
 }
 function offer(add,action,label,question,confirm,result){
  const button=add('button',label)
  button.onclick=()=>{
   button.hidden=true
   const section=document.createElement('section')
   button.after(section)
   const line=document.createElement('p')
   line.textContent=question
   const yes=document.createElement('button'),no=document.createElement('button')
   yes.textContent=confirm
   no.textContent='Оставить себе'
   no.onclick=()=>{section.hidden=true;button.hidden=false}
   yes.onclick=()=>{
    if(action==='redeem'&&closedHours('volna',state.hour)){
     section.textContent='Кофейня закрылась. Сертификат остался у тебя.'
     return
    }
    if(!trade(action))return
    section.textContent=result
    if(action==='exhibit')gallery(add,true)
   }
   section.append(line,yes,no)
   yes.focus()
  }
 }
 function visit(p,add){
  if(p.local&&data.exchange==='postcard'){
   const button=add('button','Предложить открытку')
   button.onclick=()=>{
    button.hidden=true
    const reply=add('p','Спасибо, у меня такой вид из окна каждый день. Подари кому-нибудь, кто здесь проездом.')
    reply.className='speech'
    button.after(reply)
   }
  }
  if(p.local==='evening'&&data.exchange==='ticket'){
   offer(add,'swap','Показать билет','Я хотела попасть на «Город в деталях»! Давай поменяемся? У меня сертификат на «Второе дыхание» в «Волне».','Обменять билет','Сертификат в рюкзаке. «Волна» слева под верандой «Октавы».')
  }
  if(p.id==='volna'&&data.exchange==='voucher'&&!closedHours(p.id,state.hour)){
   offer(add,'redeem','Показать сертификат','Обменять сертификат на «Второе дыхание»?','Получить напиток','«Второе дыхание» в рюкзаке.')
  }
  if(p.id==='pin'&&data.exchange==='ticket'){
   offer(add,'exhibit','Выставка «Город в деталях»','Использовать билет? После входа обменять его уже нельзя.','Использовать билет','Билет погашен. На память тебе достался оттиск «Окна Октавы».')
  }else if(p.id==='pin'&&data.exchange==='print')add('button','Посмотреть выставку снова').onclick=()=>gallery(add,false)
 }
 function gallery(add,first){
  const panel=document.querySelector('#interaction')
  panel.replaceChildren()
  add('h2','Город в деталях')
  if(first)add('p','На память тебе достался оттиск «Окна Октавы».')
  const works=[
   ['Окна Октавы','К вечеру завод зажигает окна по одному.','#99493c','#ffd58a'],
   ['Первый трамвай','На рассвете в стёклах плывёт холодное небо.','#bd4030','#9fd9e0'],
   ['После закрытия','В пустой кофейне остался один тёплый квадрат.','#193451','#ffb557']
  ]
  const title=add('h3','')
  const canvas=add('canvas','')
  canvas.width=600
  canvas.height=300
  canvas.style.cssText='position:static;width:100%;height:auto;border-radius:8px'
  const caption=add('p','')
  const next=add('button','Следующая работа')
  function show(i){
   const [name,text,wall,light]=works[i]
   title.textContent=(i+1)+' / 3 · '+name
   caption.textContent=text
   const c=canvas.getContext('2d')
   function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
   rect('#182c42',0,0,600,300)
   if(i===1){
    rect('#efbc92',0,0,600,196)
    rect('#293340',0,260,600,7)
    for(const x of [115,440])for(const a of [0,48]){
     c.fillStyle='#101823';c.beginPath();c.arc(x+a,240,20,0,Math.PI*2);c.fill()
    }
    rect(wall,48,85,504,153)
    rect('#fce0ac',48,176,504,17)
    for(let x=64;x<540;x+=60)rect(light,x,102,49,66)
    c.strokeStyle='#252a40';c.lineWidth=6;c.beginPath();c.moveTo(260,85);c.lineTo(327,38);c.lineTo(255,5);c.stroke()
   }else{
    rect(wall,0,0,600,300)
    for(let x=0;x<5;x++)for(let y=0;y<2;y++){
     const tint=(i===0?(x+y)%3!==0:x===3&&y===1)?light:'#142538'
     rect('#0c1b29',x*120+12,y*150+14,96,122)
     for(let k=0;k<6;k++)rect(tint,x*120+17+k%2*45,y*150+19+Math.floor(k/2)*38,41,34)
    }
   }
   next.onclick=()=>show((i+1)%works.length)
  }
  add('button','Закрыть').onclick=()=>panel.close()
  show(0)
  panel.scrollTop=0
 }
 return {store,visit,trade,get item(){return data.exchange}}
}
