import {blockPoint} from '../world/navigation.js'

export const bucket='Жестяное ведро'
export const parkSpot=blockPoint(86,124)
export function snowmanState(data,save,now=Date.now){
 const day=()=>Math.floor((now()+10800000)/86400000)
 function rebuild(){
  if(data.brokenDay!=null&&data.brokenDay!==day()){
   data.brokenDay=null
   save()
  }
 }
 function breakApart(){
  if(data.brokenDay!=null)return
  data.brokenDay=day()
  data.snowHits=0
  save()
 }
 return {rebuild,breakApart,
  get broken(){return data.brokenDay!=null},
  get hat(){return !!data.snowBucket},
  get carried(){return data.items.includes(bucket)},
  wear(){
   if(this.broken||this.hat||!this.carried)return
   data.items.splice(data.items.indexOf(bucket),1)
   data.snowBucket=true
   save()
  },
  pickUp(){
   if(!this.broken||!this.hat)return
   data.snowBucket=false
   data.items.push(bucket)
   save()
  },
  hit(distance){
   if(this.broken)return
   if(distance<5)return 'А с пяти метров попадёшь?'
   data.snowHits=(data.snowHits||0)+1
   if(data.snowHits>=3){breakApart();return 'Эй! Мы его всё утро лепили!'}
   save()
   return data.snowHits===1?'Ой, прямо в снеговика!':'Сейчас развалится!'
  }
 }
}

export function buildSnowman(T,scene,model,refresh){
 const [x,y]=parkSpot
 const group=new T.Group(),body=new T.Group(),hat=new T.Group(),heap=new T.Group()
 group.position.set(x,.1,-y)
 group.rotation.y=.57
 group.add(body,hat,heap)
 scene.add(group)
 const snow=0xf2faff,coal=0x20232b,red=0xcc301e,steel=0x7291a5
 const ball=new T.IcosahedronGeometry(1,1),box=new T.BoxGeometry()
 const colors=new Map()
 function piece(parent,geo,color,a,b,c,w,h,d){
  if(!colors.has(color))colors.set(color,new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear()}))
  const m=new T.Mesh(geo,colors.get(color))
  m.scale.set(w,h,d);m.position.set(a,b,c);parent.add(m)
  return m
 }
 for(const [h,r] of [[.51,.64],[1.21,.48],[1.86,.39]])piece(body,ball,snow,0,h,0,r,r,r)
 for(const side of [-1,1]){
  piece(body,ball,coal,.135*side,1.94,.35,.048,.048,.048)
  piece(body,box,0x523123,.74*side,1.46,0,.065,.88,.065).rotation.z=-side*1.14
  piece(body,box,0x523123,.96*side,1.65,0,.05,.29,.05).rotation.z=-side*.25
 }
 for(let i=-2;i<=2;i++)piece(body,ball,coal,.072*i,1.71+i*i*.014,.35,.029,.029,.029)
 for(const h of [1.05,1.26,1.46])piece(body,ball,coal,0,h,.47-Math.abs(h-1.21)*.28,.06,.06,.06)
 piece(body,new T.ConeGeometry(.076,.39,8),0xff761c,0,1.85,.54,1,1,1).rotation.x=Math.PI/2
 piece(body,new T.CylinderGeometry(.37,.4,.15,12),red,0,1.59,0,1,1,1)
 piece(body,box,red,-.23,1.34,.42,.18,.58,.08).rotation.z=-.23
 piece(hat,new T.CylinderGeometry(.235,.32,.4,12),steel,0,.2,0,1,1,1)
 piece(hat,new T.CylinderGeometry(.34,.34,.045,12),0xb6ced6,0,0,0,1,1,1)
 piece(hat,new T.TorusGeometry(.298,.015,5,16,Math.PI),0x344454,0,.06,0,1,1,1).rotation.x=2.65
 for(let i=0;i<13;i++)piece(heap,ball,snow,Math.sin(i*4)*i*.065,.08,Math.cos(i*4)*i*.06,.34,.32-i*.016,.28)
 piece(heap,new T.ConeGeometry(.08,.38,8),0xff761c,.38,.28,.34,1,1,1).rotation.z=1.3
 const children=[[-1.85,.3,0xf29936],[1.88,.18,0x3086aa],[-.65,-1.85,0xbd5068]].map(([dx,dy,coat],i)=>({
  x:x+dx,y:y+dy,hidden:true,coat,legs:0x313347,scarf:0xffe086,hat:coat,skin:0xe9b58e,
  phase:i,pace:0,heading:Math.atan2(-dx,dy),height:.61+i*.035,collisionRadius:.7,
  step(dt){this.phase+=dt;this.heading=Math.atan2(-dx,dy)+.23*Math.sin(this.phase*2)}
 }))
 let fall=0,broken=model.broken
 const point={x,y,elevation:0,title:'Снеговик',radius:2.55,hidden:true,collisionRadius:1,
  get intact(){return !model.broken},
  hit(distance){return model.hit(distance)},
  inspect(add,next,available,sound){
   const note=add('p',''),actions=[]
   function action(label,fn){
    const button=add('button',label)
    actions.push(button)
    button.onclick=fn
   }
   function done(text){
    for(const button of actions)button.hidden=true
    note.textContent=text;refresh()
   }
   if(model.broken){
    note.textContent='Из сугроба торчит морковка. «Завтра ещё больше слепим!»'
    if(model.hat)action('Подобрать ведро',()=>{model.pickUp();done('Ведро снова в рюкзаке.')})
    return
   }
   action('Посмотреть',()=>{note.textContent=model.hat?'Ведро сидит набекрень. «Теперь он пожарный!»':'Улыбка из камушков, нос из морковки. «А на голову бы ему ведро…»'})
   if(model.carried)action('Надеть ведро на снеговика',()=>{
    model.wear();sound?.('find');done('«Ура! Теперь у него есть шапка!»')
   })
   action('Сломать снеговика',()=>{
    model.breakApart();sound?.('snowHit');done('«Эй! Мы его всё утро лепили!»'+(model.hat?' Ведро упало в снег.':''))
   })
  }
 }
 function update(winter,dt){
  point.hidden=!winter
  group.visible=!!winter
  for(const kid of children)kid.hidden=!winter
  if(!winter)return
  model.rebuild()
  if(broken!==model.broken){broken=model.broken;fall=broken?1:0}
  fall=Math.max(0,fall-dt*1.8)
  const scale=broken?1-(1-fall)**2:1
  body.visible=scale>0;body.scale.y=scale
  heap.visible=broken;heap.scale.setScalar(1-.8*scale)
  hat.visible=model.hat;hat.position.set(.82*(1-scale),.32+1.79*scale,.06)
  hat.rotation.z=.14+1.3*(1-scale)
  point.collisionRadius=broken?.45:1
  point.title=broken?'Сугроб':'Снеговик'
 }
 return {children,point,update}
}
