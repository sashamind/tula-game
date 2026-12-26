export function backpack(state){
 const key='gorod-t.wallet.v1',bag=document.querySelector('#bag')
 let data={money:2000,coffee:0,stamp:false},temporary=false
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved&&[saved.money,saved.coffee].every(n=>Number.isSafeInteger(n)&&n>=0))data=saved
 }catch{temporary=true}
 function render(){
  bag.textContent='Баланс · '+data.money+' ₽'+(data.stamp?' · Значок «Октава»':'')
  if(!data.coffee&&!data.stamp){
   const empty=document.createElement('p')
   empty.textContent='Пока пусто. Загляни за значком в «Октаву» или за кофе в кофейню «Мистер Чашка».'
   bag.append(empty)
  }
  if(data.coffee){
   const use=document.createElement('button')
   use.textContent='Выпить кофе × '+data.coffee+' · +20% скорости на 30 с'
   use.onclick=()=>{
    if(!data.coffee)return
    data.coffee--
    state.boostUntil=Math.max(Date.now(),state.boostUntil||0)+30000
    save()
    bag.closest('dialog').close()
   }
   bag.append(use)
  }
  if(temporary)bag.append(' · Только в этой вкладке')
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{temporary=true}
  render()
 }
 render()
 return (p,add)=>{
  const free=p.offer==='stamp'
  const button=add('button',free?'Взять значок':'Купить кофе · 150 ₽')
  const note=add('p','')
  function refresh(){
   button.disabled=free?data.stamp:data.money<150
   note.textContent=free?(data.stamp?'Значок уже в рюкзаке':'Бесплатный сувенир'):data.money+' ₽ · В рюкзаке кофе × '+data.coffee+(button.disabled?' · Не хватает денег':'')
  }
  button.onclick=()=>{
   if(button.disabled)return
   if(free)data.stamp=true
   else{data.money-=150;data.coffee++}
   save();refresh()
  }
  refresh()
 }
}
