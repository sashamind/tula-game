import {blockPoint,ground} from '../world/navigation.js'

const [x,y]=blockPoint(13.45,36)
export const kiosk={id:'press',x,y,elevation:ground(x,y),radius:2.1,title:'Роспечать · купить прессу'}
export const pressKey='gorod-t.press.1'
export const signs='Овен Телец Близнецы Рак Лев Дева Весы Скорпион Стрелец Козерог Водолей Рыбы'.split(' ')
const predictions=[
 'Сегодня у давнего сомнения появится неожиданно простой ответ.',
 'В начале дня многое покажется случайным. К вечеру у совпадений обнаружится свой ритм.',
 'Кто-то вспомнит о вас чуть раньше, чем вы о нём.',
 'То, что долго оставалось в тени, сегодня привлечёт ваше внимание.',
 'В ближайшие дни вам захочется вернуться к одной забытой затее. На этот раз всё может сложиться иначе.',
 'Сегодня вы особенно чутки к тому, что осталось между строк.',
 'Небольшая перемена в привычном порядке вещей окажется очень кстати.',
 'Во второй половине дня возможна встреча с чем-то удивительно знакомым.',
 'Сегодня время идёт неровно. Самая короткая часть дня запомнится надолго.',
 'Важные слова могут прозвучать вскользь. Вы узнаете их по долгому послевкусию.',
 'Скоро у вас появится повод пересмотреть первое впечатление.',
 'Утром захочется ясности, а к вечеру вам понравится сама неопределённость.'
]
export function forecast(index,now=Date.now()){
 const day=Math.floor((now+3*3600000)/86400000)
 return predictions[(day+index*5)%predictions.length]
}

// Each clue occupies the cell immediately before its first letter.
export const words=[
 ['Тула, например','ГОРОД',6,1],
 ['Грохот после молнии','ГРОМ',1,6],
 ['Отметка на дверном косяке у ребёнка','РОСТ',3,6],
 ['Место между домами, где играют в классики','ДВОР',5,6],
 ['Сердце автомобиля','МОТОР',24,1]
].map(([clue,answer,start,step])=>({clue,answer,start,step,cells:Array.from(answer,(_,i)=>start+(i+1)*step)}))
export function solved(grid){
 return words.every(w=>w.cells.every((cell,i)=>grid[cell]===w.answer[i]))
}

export const editions=[
 {id:'news',name:'Новости',price:20},
 {id:'horoscope',name:'Гороскоп',price:30},
 {id:'puzzle',name:'Сканворд',price:40}
]
export function buyEdition(wallet,edition){
 if(wallet.press.includes(edition.id)||wallet.money<edition.price)return false
 wallet.money-=edition.price
 wallet.press.push(edition.id)
 return true
}
