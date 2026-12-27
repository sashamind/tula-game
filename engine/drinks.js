export const drinks={
 classic:{name:'Кофе',price:150,seconds:30,speed:20},
 espresso:{name:'Эспрессо',price:120,seconds:45,speed:20},
 filter:{name:'Фильтр',price:160,seconds:120,endurance:30},
 cap:{name:'Капучино',price:180,seconds:90,recovery:45},
 raf:{name:'Лавандовый раф',price:240,seconds:90,jump:40},
 wave:{name:'Второе дыхание',price:250,seconds:120,endurance:40,recovery:25},
 tonic:{name:'Эспрессо-тоник',price:230,seconds:60,speed:15,jump:35},
 matcha:{name:'Матча',price:220,seconds:100,endurance:20,jump:25},
 tea:{name:'Чай с облепихой',price:140,seconds:120,recovery:35},
 cocoa:{name:'Какао',price:170,seconds:75,jump:30,recovery:20},
 flat:{name:'Флэт уайт',price:210,seconds:90,speed:10,endurance:20},
 lime:{name:'Лимонад',price:160,seconds:60,speed:10,recovery:30}
}
export const menus={
 cup:['flat','espresso','cap'],zernovaya:['filter','espresso','flat'],
 volna:['wave','filter','cap'],surf:['tonic','raf','flat'],
 pims:['matcha','lime','tea'],natura:['matcha','cap','filter'],
 cult:['espresso','cap','cocoa'],flowers:['raf','tea','cap'],
 filippovsky:['cocoa','flat','tea'],saldens:['lime','tonic','tea']
}
const labels={speed:'скорость',endurance:'длительность бега',recovery:'восстановление',jump:'высота прыжка'}
const caps={speed:30,endurance:60,recovery:75,jump:60}
export function describe(d){
 return Object.keys(labels).filter(k=>d[k]).map(k=>labels[k]+' +'+d[k]+'%').join(', ')
}
export function consume(state,id,now=Date.now()){
 const active=state.effects??={}
 const duration=drinks[id].seconds*1000
 const until=Math.max(now,active[id]||0)
 if(until>=now+2*duration-1000)return false
 if(until===now&&Object.values(active).filter(end=>end>now).length>=2)return false
 active[id]=Math.min(now+2*duration,until+duration)
 return true
}
export function bonuses(state,now=Date.now()){
 const sum={speed:0,endurance:0,recovery:0,jump:0}
 for(const id in state.effects){
  if(state.effects[id]<=now){delete state.effects[id];continue}
  for(const key in sum)sum[key]=Math.min(caps[key],sum[key]+(drinks[id][key]||0))
 }
 return sum
}
export function stamina(state,dt,sprinting,moving,effect){
 const delta=sprinting&&moving?-dt/(26*(1+effect.endurance/100)):dt*(1+effect.recovery/100)/(moving?15:10)
 state.energy=Math.max(0,Math.min(1,(state.energy??1)+delta))
 if(state.energy>1-1e-8)state.energy=1
 if(state.energy<1e-8){state.energy=0;state.tired=true}
 if(state.energy>=.35)state.tired=false
}
