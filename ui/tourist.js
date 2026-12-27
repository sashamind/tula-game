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
  page('И.','Ух ты, та самая улица с трамваями! Я собираю открытки из поездок. У меня есть лишний билет на «Город в деталях» в «Октаве». Поменяемся?',[
   ['Отдать открытку за билет',()=>{
    if(trades.trade('gift'))page('И.','Спасибо! Приколю её над рабочим столом. Держи билет.')
   }],
   ['Оставить открытку себе',talk]
  ])
 }
 const {nextLine:next,available}=story
 function chat(name,topic,lines,choices){
  const replies=choices.map(([question,answers,follow],i)=>[question,()=>{
   page(name,next(topic+'-'+i,answers,true),follow?[[follow[0],()=>page(name,follow[1])]]:[])
  }]).filter((_,i)=>available(topic+'-'+i))
  const greeting=replies.length===choices.length?next(topic,lines):
   next(topic+'-busy',['Секунду, я тут досмотрю, что наснимала.','О, С.! Я пока разбираю видео.'])
  page(name,greeting,replies)
 }
 function work(){
  change('sound')
  page('И. · звукорежиссёр','Я звукореж и художник по звуку. Помогаю со звуком, так сказать.',[
   ['А художник по звуку — это как?',()=>page('И.','Ну вот в кино человек по снегу идёт. А в студии я в этот момент мну пакет с крахмалом.')],
   ['Слушай, можно я тебе напишу, если что?',()=>page('И.','Да, конечно. Только лучше текстом. Голосовые я по работе слушаю целыми днями.')]
  ])
 }
 function talk(){
  const stage=story.stage
  if(stage==='ask'||stage==='retry'){
   const choices=[...story.visited].map(id=>['«'+cafes[id].name+'»',()=>directions(id)])
   if(!choices.length)choices.push(['Могу показать направление',()=>directions(null)])
   choices.push(['Не знаю',()=>panel.close()])
   page('Турист',stage==='ask'?next('ask',[
    'Привет! Я не местный. Не подскажешь, где тут можно выпить кофе?',
    'Извини, ещё раз про кофе. Может, вспомнилось какое-нибудь место?'
   ]):next('retry',['А если отсюда идти, мне в какую сторону?','Давай ещё раз, а то я, по-моему, карту вверх ногами держу.']),choices)
  }else if(stage==='walking'){
   if(!story.arrived)return page('Турист',next('walk',['Спасибо, дальше я сам!','Вроде туда иду. Если что, спрошу ещё у кого-нибудь.']))
   page('Турист',next('arrived',['О, привет! Нашёл, спасибо. Кофе отличный. Кстати, я И.','А мы так и не познакомились. Я И. А тебя как зовут?']),[
    ['Приятно, я С.',()=>{change('met');talk()}],
    ['Здорово, что нашёл! Я побегу.',()=>panel.close()]
   ])
  }else{
   const together=story.friend.radius>0
   const choices=[]
   if(stage==='met')choices.push(['А чем ты занимаешься, если не секрет?',work])
   if(stage==='done'&&available('thanks'))choices.push(['Спасибо, что выручил со звуком!',()=>page('И.',next('thanks',['Да ладно, я сам на эту кнопку через раз попадаю. Ну и что заиграло?','Да пожалуйста. А что хоть играло, когда включили?']),[
    ['«Раз, два, раз, два».',()=>page('И.','Классика. Я с этим номером полстраны объездил.')]
   ])])
   if(available('cupTalk'))choices.push(['Что взял?',()=>page('И.',next('cupTalk',['Попросил просто чёрный. Пока выбирал, какую взять булку, забыл заказать булку.','Чёрный, без сахара. Я раньше с сахаром пил, а потом как-то перепутал его с солью.'],true))])
   if(available(together?'plans':'waiting'))choices.push(together?['Куда вы дальше?',()=>page('И.',next('plans',['Хотим пройтись пешком. У нас на двоих один заряженный телефон, так что далеко не уйдём.','Пока до угла. Там у нас обычно начинается спор, куда сворачивать.'],true))]:
    ['Давно ждёшь?',()=>page('И.',next('waiting',['Да нет, только кофе забрал. Она написала «уже рядом».','Уже успел два раза проверить, к той ли кофейне я пришёл.'],true))])
   const greeting=!choices.length?next('ilya-busy',['Я пока допью кофе. Увидимся!','Давай чуть позже, я на сообщение отвечу.']):stage==='met'&&!together?next('intro',['Я тут впервые. Взял кофеёк, стою пью и жду подругу.','Да я пока тут. Ты тоже за кофе?','О, С.! Ты что-то ещё хотел спросить?']):
    together?next('pair',['О, С.! Мы всё ещё тут.','Привет! Мы тут решаем, куда ещё успеем заглянуть.','Слушай, ты как раз вовремя. Мы тут спорим, в какую сторону идти.']):
    next('solo',['О, С.! Ты как?','Привет! Я всё ещё тут, как видишь.','Снова здорова!'])
   page('И.',greeting,choices)
  }
  if(['met','sound','done'].includes(stage)&&trades?.item==='postcard'){
   const close=panel.lastElementChild
   const button=add('button','Предложить открытку')
   button.onclick=gift
   close.before(button)
  }
 }
 function soundCheck(){
  if(story.stage==='done')return add('p','✓ Звук проверен вместе с И.')
  add('p','Во дворе проверяют колонки. Индикаторы горят, а звука нет.')
  if(story.stage==='sound')add('button','Позвонить И.').onclick=()=>{
   page('И. · по телефону','Посмотри на пульт. Видишь красную кнопку MUTE? Нажми её ещё раз.',[
    ['Отключить MUTE',()=>{change('done');page('Проверка звука','«Раз, два… Слышно!» Ребята во дворе машут тебе с другого конца двора.',[],false)}]
   ])
  }
 }
 function anna(){
  if(story.metAnna)return chat('А.','anna',[
   'О, С.! Хочешь, покажу, что у меня получилось?',
   'Привет! Слушай, у меня к тебе вопрос как к местному. Что тут поснимать?',
   'Я тебя, кстати, узнала ещё издалека. Ты у меня в кадр попал.'
  ],[
   ['Покажешь, что сняла?', ['Вот, смотри. Снимаю трамвай через стекло, а в фокусе я. И как я жую.','Здесь хотела снять улицу без людей. Видишь, чья спина на весь экран?'],['Оставь, так даже лучше.','А знаешь, пожалуй, оставлю. Вырежу только, как я ругаюсь за кадром.']],
   ['Я бы на твоём месте поснимал во дворах.', ['А можно с тобой как-нибудь пройтись? Я сама всё время выхожу обратно на проспект.','Точно. Там ещё звук интересный, как будто весь двор слышит одну и ту же кухню.']]
  ])
  page('Подруга И.',next('annaHello',['Привет! Это ты подсказал, где тут взять кофе? Я А.','Привет ещё раз! Я А., а тебя как зовут?']),[
   ['Приятно, я С.',()=>{
    story.introduce()
    refresh()
    page('А. · новое знакомство','Я видео про город снимаю. Хочу поймать, как трамвай поворачивает. Два уже пропустила.',[
     ['А ты для себя снимаешь?',()=>page('А.','И для себя, и на заказ. Я видеограф. В поездках люблю снимать короткие ролики про города.')],
     ['Могу махнуть, когда следующий поедет.',()=>page('А.','Давай! Только с той стороны, а то я опять тебя сниму.')]
    ])
   }],
   ['Ага! Извини, я сейчас спешу.',()=>panel.close()]
  ])
 }
 return {talk,soundCheck,anna}
}
