// Metres, facing the courtyard facade. x=0 at station 85.6 in oktava.py,
// y=0 on the glazing. The first 11 m are below the outdoor veranda.
export const cafeYard=13.25,cafeHall=11.2
export const doors=[
 [37.2,'Октава',1.25],[cafeYard,'Волна',1.05],[75.6,'Музей станка',1.2]
]
export function outside(x,d){
 const s=85.6-x
 return {x:-219.67184-.531251*s+.847215*d,y:-72.51195-.847215*s-.531251*d}
}
// Foot of the central flight, looking along the painted corridor stripe.
export const stairStart=79,corridorAxis=14.4
export const laptopGuest={x:17.45,y:7.52}
export const barista={x:4.48,y:6.6}
export function floorPlan(){
 const blocks=[],items=[]
 function obstacle(x,y,w,d){blocks.push([x-w/2-.31,x+w/2+.31,y-d/2-.31,y+d/2+.31])}
 function item(kind,x,y,w,d){
  items.push({kind,x,y,w,d})
  obstacle(x,y,w,d)
 }
 function wall(a,b,y){item('wall',(a+b)/2,y,b-a,.18)}
 for(const x of [3,20,33,41,73,78])item('wall',x,5.5,.2,11)
 for(const [a,b] of [[0,cafeHall-1.5],[cafeHall+1.5,33],[41,73]])wall(a,b,11)
 for(const [a,b] of [[43,48],[51,62],[65,72]])wall(a,b,17)
 wall(78,85.6,10.45)
 wall(72,85.6,18.35)
 for(const x of [43,57,72])item('wall',x,21.5,.18,9)
 for(let i=0;i<7;i++)for(const y of [15,22])item('pillar',10.5+i*4.25,y,.56,.56)
 item('stage',3.6,18.5,6.8,12)
 for(let i=0;i<5;i++)for(const y of [16.75,20.25])item('seats',12+i*1.6,y,.65,2.4)
 // The stack ends face the clear axis from each entrance to the street.
 for(const x of [43.55,56.44])item('books',x,21.32,.68,7.9)
 for(const y of [18.5,20.8,23.1])item('stack',45.38,y,3.2,.72)
 item('reading',53.6,21.25,2.4,5.25)
 for(const y of [19,21.4])item('bench',47.72,y,.62,1.9)
 for(const x of [59.6,67.9,70.6])for(const y of [19.8,23.3])item('lab',x,y,2.3,2)
 // Volna: counter along the left wall, oak room divider with a sofa facing it.
 item('bar',5.65,6.6,1.3,5.7)
 item('cabinet',3.55,6.6,.7,5.7)
 item('divider',12.15,5.15,.52,5.3)
 item('sofa',11.34,5.4,1.02,3.55)
 item('banquette',19.12,5.7,.84,7.7)
 for(const [x,y] of [[5,2],[8,2],[14.5,3],[14.5,7.8],[17.45,3.1],[17.45,6.65]])item('table',x,y,1.32,2.25)
 for(const y of [4.6,6.1])item('low',10.18,y,.79,.79)
 for(const [x,y] of [[4,3.15],[12.15,8.35],[18.8,10]])item('plant',x,y,.6,.6)
 for(const x of [37.2,75.6])for(const side of [-1,1]){
  item('plant',x+side*(x===37.2?2.45:1.55),1.95,.57,.6)
 }
 items.push({kind:'stairs',x:stairStart,y:corridorAxis})
 for(const side of [-1,1]){
  obstacle(stairStart+2.65,corridorAxis+side*3.6,5.3,.09)
  obstacle(stairStart+1.8,corridorAxis+side*1.45,3.6,.09)
  obstacle(stairStart+.05,corridorAxis+side*2.6,.1,2.1)
 }
 obstacle(stairStart+5.33,corridorAxis,.24,7.6)
 item('bench',74.4,17.42,1.38,.67)
 for(const x of [24,29,39.7,55,68])item('bench',x,11.8,3,.78)
 function height(x,y){
  const run=x-stairStart,offset=Math.abs(y-corridorAxis)
  if(offset>3.6||run<0||run>5.3)return 0
  if(offset<=1.45)return Math.min(12,Math.floor(run/.3)+1)*.17
  return 2.04+Math.max(0,Math.min(11,Math.ceil((3.6-run)/.3)))*.17
 }
 return {items,height,blocked:(x,y)=>x<.44||x>stairStart+5||y<.44||y>25.56||
  (y<11.38&&(x<3.41||x>19.59&&x<33.41||x>40.59&&x<73.41||x>77.59&&x<stairStart))||
  (y>18&&x>72)||blocks.some(([a,b,c,d])=>x>a&&x<b&&y>c&&y<d)}
}
export function roomName(x,y){
 if(y<11&&x<20)return 'Кофейня «Волна»'
 if(x>=72)return 'Музей станка · лестница'
 if(y>17&&x>43)return x<57?'Библиотека':'Техлаб'
 return x<33?'Большой зал':'Фойе'
}
export function portals(state,build,coffee){
 let room,previous
 const place=(pose)=>Object.assign(state,pose,{course:null,map:false,elevation:0,keys:{},stick:null,jumpHeight:0,jumpVelocity:0})
 function leave(x){
  const pos=outside(x,1.32)
  place({...previous,...pos,heading:1.011,interior:null})
 }
 function enter(x){
  room??=build()
  room.exit=()=>leave(x)
  previous={w:state.w,r:state.r,pitch:state.pitch}
  place({x,y:1.65,r:0,w:22,pitch:.68,heading:Math.PI,interior:room})
 }
 const points=doors.flatMap(([x,name,d])=>[
  {...outside(x,d),radius:1.8,elevation:0,title:'Войти · '+name,travel:()=>enter(x)},
  {x,y:.45,radius:1.85,elevation:0,title:'Выйти во двор',indoor:true,travel:()=>leave(x)}
 ])
 // The customer stands across the counter from the barista.
 points.push({...coffee,title:'Бариста «Волны»',
  x:barista.x+2.55,y:barista.y,radius:1.35,elevation:0,indoor:true})
 points.push({...laptopGuest,id:'editor',title:'Поздороваться',radius:2.05,elevation:0,indoor:true,
  chats:[
   ['Привет!','Привет.','Чем занимаешься?','Надо кое-что написать. Извини, мне бы сейчас поработать.','Ладно, не отвлекаю.'],
   ['Это опять я.','Ага, привет ещё раз.','Как пишется?','Пока больше стираю.','Бывает. Удачи!'],
   ['Кофе здесь как?','Вкусный, пока горячий.','А у тебя уже остыл?','Дважды.','Пойду и я себе возьму.'],
   ['Ну как, продвигается?','Да, вроде пошло.','А про что пишешь?','Давай я сначала допишу, а потом расскажу?','Договорились.'],
   ['Не мешаю?','Секунду…','Конечно.','Всё, записал. А то чуть мысль не потерял.','Пойду, пока не спугнул следующую.'],
   ['Ты всё тут?','Ага. И ты, смотрю, тоже.','Мне тут нравится.','Мне тоже. Особенно за этим столиком.','Тогда не буду занимать.'],
   ['Как дела?','Перерыв у меня.','А чего тогда в ноутбук смотришь?','Хороший вопрос.','Отдыхай!']
  ]})
 return {points,enter}
}
