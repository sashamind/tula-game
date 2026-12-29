import {blockPoint,ground} from '../world/navigation.js'

export const gingerbread={name:'Тульский пряник',price:120}
const [x,y]=blockPoint(16.2,101.27)
export const souvenirShop={id:'souvenirs',x,y,elevation:ground(x,y),radius:2,title:'Пряники и сувениры',offer:'gingerbread'}
