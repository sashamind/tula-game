import {forecast,pressKey,signs,solved,words} from '../quests/press.js'

export function newspaper(panel,add,sound,id,returnToKiosk){
 const date=new Date()
 const stamp=date.toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long'})
 let grid={}
 try{
  const saved=JSON.parse(localStorage.getItem(pressKey))
  for(const {cells} of words)for(const i of cells)if(typeof saved?.[i]==='string'&&/^[А-ЯЁ]$/.test(saved[i]))grid[i]=saved[i]
 }catch{}
 function button(label,action){
  const b=add('button',label)
  b.onclick=action
  return b
 }
 function page(title){
  panel.replaceChildren()
  add('small','РОСПЕЧАТЬ   /   '+stamp).className='press-date'
  add('h2',title)
  panel.scrollTop=0
 }
 function back(){
  if(returnToKiosk)button('К витрине',returnToKiosk)
  button('Закрыть',()=>panel.close())
 }
 function news(){
  page('Тульские новости')
  add('b','На Упе спорят об утках')
  add('p','На Казанской набережной так и не сошлись во мнении, сколько уток живёт на Упе. Одни насчитали семнадцать, другие — восемнадцать. Пока спорили, из-под моста выплыли ещё три.')
  add('b','В центре Тулы появился книжный шкаф')
  add('p','Жители одного из дворов на Советской устроили уличную библиотеку. К вечеру на полках осталось три тома Чехова и инструкция к швейной машинке.')
  add('b','У тульского трамвая нашёлся двойник')
  add('p','В окне дома на улице Энгельса появилась точная копия трамвая из картона. По вечерам в салоне зажигается свет.')
  back()
 }
 function horoscope(){
  page('Гороскоп на сегодня')
  const result=add('p','Выбери свой знак зодиака.')
  result.setAttribute('aria-live','polite')
  const list=add('div','')
  list.className='press-signs'
  signs.forEach((sign,i)=>{
   const b=button(sign,()=>{
    for(const item of list.children)item.setAttribute('aria-pressed',String(item===b))
    result.textContent=forecast(i,date.getTime())
   })
   list.append(b)
  })
  back()
 }
 function puzzle(){
  page('Мини-сканворд')
  const board=add('div','')
  board.className='press-board'
  const clue=add('label','')
  const field=add('input','')
  field.id=clue.htmlFor='press-word'
  field.lang='ru'
  field.autocomplete='off'
  field.placeholder='Ответ по-русски'
  const note=add('p','')
  note.setAttribute('aria-live','polite')
  const nextWord=()=>words.find(w=>w.cells.some(i=>!grid[i]))
  let selected=nextWord()||words[0],temporary=false
  const squares=Array.from({length:30},(_,i)=>{
   const start=words.find(w=>w.start===i)
   const choices=words.filter(w=>w.cells.includes(i))
   if(!start&&!choices.length)return board.append(document.createElement('span'))
   const b=button('',()=>{
    choose(start||choices[(choices.indexOf(selected)+1)%choices.length])
    field.focus()
   })
   if(start)b.setAttribute('aria-label',start.clue)
   board.append(b)
   return b
  })
  function draw(){
   squares.forEach((b,i)=>{
    if(!b)return
    const w=words.find(w=>w.start===i)
    b.textContent=w?(w.step===1?'→':'↓'):grid[i]||''
    b.className=w?'arrow':'letter'
    if(selected.start===i||selected.cells.includes(i))b.classList.add('chosen')
    if(!w)b.setAttribute('aria-label','Клетка '+i+' '+(grid[i]||'пусто'))
   })
   field.hidden=check.hidden=clue.hidden=solved(grid)
   note.textContent=(solved(grid)?'Все пять слов верны!': 'Нажми на стрелку или клетку, чтобы выбрать слово.')+(temporary?' Не удалось сохранить ответы.':'')
  }
  function choose(w){
   selected=w
   clue.textContent=w.clue+' · '+w.answer.length+' букв'
   field.value=''
   field.maxLength=w.answer.length
   draw()
  }
  function submit(){
   const value=field.value.trim().toUpperCase()
   if(!/^[А-ЯЁ]+$/.test(value)||value.length!==selected.answer.length){
    note.textContent='Введи слово целиком, букв — '+selected.answer.length+'.'
    return
   }
   if(value!==selected.answer){
    note.textContent='Пока не подходит. Попробуй другое слово.'
    field.select()
    return
   }
   selected.cells.forEach((i,j)=>grid[i]=value[j])
   try{localStorage.setItem(pressKey,JSON.stringify(grid))}catch{temporary=true}
   sound?.('find')
   choose(nextWord()||selected)
  }
  const check=button('Проверить слово',submit)
  field.onkeydown=e=>{
   if(e.key==='Enter'){e.preventDefault();submit()}
  }
  choose(selected)
  back()
 }
 const pages={news,horoscope,puzzle}
 pages[id]()
 if(!panel.open)panel.showModal()
}
