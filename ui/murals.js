// Array positions are the IDs stored in the street collection.
export const murals=[
 {
  title:'Восхождение',artist:'Дмитрий Аске',profile:8,
  location:'Двор «Октавы» · 2019',
  alt:'Мурал Дмитрия Аске над оранжевой лестницей во дворе «Октавы»',
  credit:'Фото · Кластер «Октава»',source:'https://www.oktavaklaster.ru/about/',
  text:'Сначала видишь огромное лицо и ладони. Приглядись к пальцам — по ним поднимается крошечный скалолаз. Аске сравнивает путь к цели с подъёмом сквозь поток звуков и информации.'
 },
 {
  title:'Жёлтые линии',artist:'Автор пока неизвестен',
  location:'Центральный переулок',
  alt:'Жёлтые полосы поверх трёх решёток в игре',credit:'Кадр из игры · Условное название',
  text:'Проследи за одной из жёлтых полос слева направо. Она то поднимается ступенькой, то идёт ровно вдоль стены. Три круглые решётки задают рисунку ритм.'
 },
 {
  title:'Геометрия',artist:'Алексей Лука',profile:4,
  location:'Торец корпуса «Октавы» · 2019',
  alt:'Художник на подъёмнике работает над геометрической росписью фасада',
  credit:'Кадр из видео · Тульская область',source:'https://t.me/tularegion71/1337',
  text:'Как нарисовать звук? Лука собирает композицию из цветных плоскостей. Узкие полосы сменяются широкими, а светлые дуги прерывают строгие вертикали фасада. «Геометрия» — название в игре.'
 }
]

export function muralCard(card,work,src){
 card.className='mural-card'
 function line(tag,text,url){
  const el=document.createElement(url?'a':tag)
  el.textContent=text
  if(url){
   el.href=url
   el.target='_blank'
   el.rel='noopener noreferrer'
   el.append(' ↗')
  }
  card.append(el)
  return el
 }
 const photo=line('img','')
 photo.alt=work.alt
 photo.loading='lazy'
 photo.src=src
 if(!work.source)photo.className='mural-game'
 line('small',work.credit,work.source).className='mural-credit'
 line('strong',work.artist,work.profile&&'https://ruarts.foundation/ru/collection/author?id='+work.profile)
 line('small',work.location)
 line('p',work.text)
}
