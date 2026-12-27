import {cafes,streetAngle} from '../quests/tourist.js'

export function touristDialogue(story,panel,add,state,trades){
 const notes=document.querySelector('#contacts')
 function refresh(){
  notes.hidden=!story.journal()
  notes.querySelector('strong').textContent=['met','sound','done'].includes(story.stage)?'Знакомства':'Заметки'
  notes.querySelector('p').textContent=story.journal()+(story.temporary?' · Только в этой вкладке':'')
 }
 refresh()
 function page(title,line,choices=[],speech=true){
  panel.replaceChildren()
  add('h2',title)
  const message=add('p',line)
  if(speech)message.className='speech'
  for(const [label,action] of choices)add('button',label).onclick=action
  add('button','Закрыть').onclick=()=>panel.close()
 }
 function change(stage){
  story.change(stage)
  refresh()
 }
 function directions(choice){
  panel.replaceChildren()
  add('h2',choice?'«'+cafes[choice].name+'»':'Куда идти за кофе?')
  add('p','В какую сторону идти по проспекту?').className='speech'
  add('p','Выбери стрелку по направлению улицы на экране.')
  const wheel=add('div','')
  wheel.className='street-arrows'
  const angle=streetAngle(state.r,state.pitch)
  for(const [direction,offset,label] of [[-1,0,'К Советской'],[1,Math.PI,'К Учётному переулку']]){
   const button=document.createElement('button')
   button.textContent='↑'
   button.title=label
   button.setAttribute('aria-label',label)
   button.style.transform='translate(-50%,-50%) rotate('+(angle+offset)+'rad) translateY(-57px)'
   button.onclick=()=>{
    const ok=story.direct(choice,direction)
    refresh()
    if(ok)page('Турист','Спасибо! Пока!')
    else page('Турист','Погоди, на карте эта кофейня в другой стороне. Покажешь ещё раз?',[['Попробовать ещё раз',talk]])
   }
   wheel.append(button)
  }
  add('button','Назад').onclick=talk
 }
 function gift(){
  page('Илья','Ух ты, та самая улица с трамваями! Я собираю открытки из поездок. У меня есть лишний билет на «Город в деталях» в «Октаве». Поменяемся?',[
   ['Отдать открытку за билет',()=>{
    if(trades.trade('gift'))page('Илья','Спасибо! Приколю её над рабочим столом. Держи билет.')
   }],
   ['Оставить открытку себе',talk]
  ])
 }
 function talk(){
  const stage=story.stage
  if(stage==='ask'||stage==='retry'){
   const choices=[...story.visited].map(id=>['«'+cafes[id].name+'»',()=>directions(id)])
   if(!choices.length)choices.push(['Могу показать направление',()=>directions(null)])
   choices.push(['Не знаю',()=>panel.close()])
   page('Турист',stage==='ask'?'Привет! Я не местный. Не подскажешь, где тут можно выпить кофе?':'Что-то не сходится. Давай ещё раз. Где тут можно выпить кофе?',choices)
  }else if(stage==='walking'){
   if(!story.arrived)return page('Турист','Ага, теперь знаю, куда идти. Спасибо!')
   page('Турист','О, привет! Благодаря тебе нашёл. И кофе отличный. Я Илья, кстати.',[
    ['Приятно познакомиться',()=>{change('met');talk()}]
   ])
  }else if(stage==='met'){
   page('Илья · новое знакомство','Я тут впервые. Сижу и слушаю, как кофемолка попадает в такт музыке.',[
    ['А ты чем занимаешься?',()=>{
     change('sound')
     page('Илья · звукорежиссёр','Звук на концертах ставлю. Если в «Октаве» опять колонки замолчат, набери меня. У ребят во дворе это уже традиция.')
    }]
   ])
  }else page('Илья',stage==='done'?'Слышал, всё заработало. С меня кофе!':'Будешь во дворе «Октавы» — загляни к стойке со значками. Если пропал звук, звони.')
  if(['met','sound','done'].includes(stage)&&trades?.item==='postcard'){
   const close=panel.lastElementChild
   const button=add('button','Предложить открытку')
   button.onclick=gift
   close.before(button)
  }
 }
 function soundCheck(){
  if(story.stage==='done')return add('p','✓ Звук проверен вместе с Ильёй')
  add('p','Во дворе проверяют колонки. Индикаторы горят, а звука нет.')
  if(story.stage==='sound')add('button','Позвонить Илье').onclick=()=>{
   page('Илья · по телефону','Посмотри на пульт. Видишь красную кнопку MUTE? Нажми её ещё раз.',[
    ['Отключить MUTE',()=>{change('done');page('Проверка звука','«Раз, два… Слышно!» Ребята во дворе машут тебе с другого конца двора.',[],false)}]
   ])
  }
 }
 return {talk,soundCheck}
}
