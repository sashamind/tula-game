import {streetView} from './oktavaStreet.js'
import {fittings} from './fittings.js'
import {noirPlan,depth,length,entrances,flights} from './noirPlan.js'
import {renderPeople,walker} from '../characters/pedestrians.js'

export function buildNoir(T,city){
 const scene=new T.Scene(),{items,blocked,height}=noirPlan()
 const yard=streetView(T,city,true,true),street=streetView(T,city,false,true)
 scene.add(yard,street)
 const {box,light,round,sign,section,fixed,use,finish}=fittings(T,scene)
 const ink=0x212327,cream=0xefe6d3,pink=0xbf8379,oak=0xab5b33,steel=0x999b98,coal=0x363739
 const part=(...bounds)=>use(section(bounds))
 scene.background=new T.Color(0x171b22).convertSRGBToLinear()
 scene.add(new T.HemisphereLight(0xfff6ea,0xd4c0af,.94))
 const sun=new T.DirectionalLight(0xffedd6,.61)
 sun.position.set(-4,8,5);scene.add(sun)
 const facade=[]
 function pane(x,y,w,d,outer=false){
  const side=w<d,len=Math.max(w,d),n=Math.ceil(len/1.48)
  const {group}=part(x,y,w,d,0,5)
  if(outer)facade.push({group,y})
  const glass=new T.Mesh(new T.BoxGeometry(w,5,d),new T.MeshBasicMaterial({
   color:outer?0xa9d2ec:0x96a6a6,opacity:outer?.37:.12,transparent:true,depthWrite:false
  }))
  glass.position.set(x,2.5,-y);group.add(glass)
  for(let i=0;i<=n;i++){
   const off=len*(i/n-.5)
   box(x+(side?0:off),y+(side?off:0),0,.085,.14,5,ink)
  }
  for(const z of [.04,2.86,4.92])box(x,y,z,w+.04,d+.04,.08,ink)
 }
 function wall(x,y,w,d,color){
  part(x,y,w,d,0,5)
  box(x,y,0,w,d,5,color)
  box(x,y,.01,w+.04,d+.04,.17,coal)
 }
 function plant(x,y){
  round(x,y,0,.76,.73,coal)
  for(let i=0;i<8;i++){
   const a=i*2.4
   round(x+.25*Math.cos(a),y+.25*Math.sin(a),.63,.32,.6+i*.14,[0x395741,0x487351,0x69894c][i%3])
  }
 }
 function globe(x,y,z,r){
  const g=part(x,y,2*r,2*r,z-r,5)
  const bulb=new T.Mesh(new T.SphereGeometry(r,16,10),new T.MeshBasicMaterial({color:0xffdfa6}))
  bulb.position.set(x,z,-y);g.group.add(bulb)
  round(x,y,z,.025,5-z,ink)
 }
 // Porcelain tiles, dark concrete at Surf and a pale terrazzo floor at GRP.
 box(length/2,depth/2,-.26,length,depth,.23,coal)
 for(let i=0;i<94;i++)for(let j=0;j<22;j++){
  const x=(i+.5)*length/94,y=(j+.5)*depth/22
  if(x<16&&y<10)continue
  box(x,y,-.035,length/94-.012,depth/22-.012,.035,[0xbcb8b0,0xb7b4af,0xbab7b2][(i*j+i+j)%3])
 }
 box(58.5,5.1,0,13,10.2,.01,0x666464)
 box(79.8,5.1,0,8.6,10.2,.01,0xaeaca4)
 for(const {kind,x,y,w,d} of items){
  use(fixed)
  if(kind==='glass')pane(x,y,w,d)
  if(kind==='wall')wall(x,y,w,d,x>75?0xf0dda6:cream)
  if(kind==='closed'){
   const front=y<10,edge=front?10.2:15.2
   wall(x,y,w,d,0x555456)
   const n=Math.ceil(w/8)
   for(let i=0;i<n;i++){
    const a=x+w*((i+.5)/n-.5),b=edge+(front?.07:-.07)
    pane(a,b,w/n-.4,.1)
    box(a,b,0,w/n-.48,.08,4.9,0x414044)
    for(let k=0;k<4;k++)box(a,b+(front?.09:-.09),.2+k*.95,w/n-.52,.03,.87,0x555456)
    if(x===70||x===30.5&&i===n-1)sign(x===70?'PIMS':'МИДИЙНОЕ МЕСТО',a,b+.15,3.2,3,.6,ink,Math.PI)
   }
  }
  if(kind==='plant')plant(x,y)
  if(kind==='column'){
   part(x,y,w,d,0,5)
   box(x,y,0,w,d,5,0xa9a59a)
   box(x,y,4.58,w+.36,d+.36,.42,cream)
  }
  if(kind==='bench'){
   box(x,y,0,w-.12,d-.12,.37,ink)
   box(x,y,.37,w,d,.12,oak)
   for(let i=-3;i<=3;i++)box(x+(w<d?i*.085:0),y+(w>d?i*.085:0),.49,w<d?.065:w,w>d?.065:d,.025,0xcc9261)
  }
  if(kind==='table'||kind==='small'){
   const small=kind==='small'
   round(x,y,.01,.46,.05,ink);round(x,y,.06,.085,.68,ink)
   round(x,y,.74,small?.67:.94,.065,small?steel:oak)
   round(x+.14,y,.81,.115,.14,cream)
   for(const side of [-1,1]){
    const a=x+(small?0:.78*side),b=y+(small?.51*side:0)
    for(const k of [-.2,.2])box(a+k,b,.02,.036,.36,.4,steel)
    box(a,b,.42,.49,.45,.07,ink)
    box(a+(small?0:side*.21),b+(small?side*.2:0),.49,small?.48:.045,small?.045:.44,.41,0x453533)
   }
  }
  if(kind==='bar'){
   const surf=x<70
   box(x,y,.01,w,d,1.05,surf?steel:0x843d2d)
   for(let i=0;i<32;i++)box(x,y-d/2+(i+.5)*d/32,.09,w+.03,.035,.94,surf?0xb7b6af:oak)
   box(x,y,1.05,w+.16,d+.15,.085,surf?0xd4c8b3:ink)
   box(x,y+1.6,1.14,.68,1.12,.51,coal)
   for(let i=0;i<6;i++)round(x,y+.12*i+1.25,1.66,.105,.1,cream)
   for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const a=x+(j-.5)*.24,b=y-2+i*.34
    round(a,b,1.14,.23,.09,cream);round(a,b,1.23,.17,.1,i%2?oak:0xe6b35c)
   }
   for(const z of [1.15,1.56,1.61])box(x,y-1.32,z,.88,1.85,.035,steel)
   for(const k of [-1,1])box(x+.4*k,y-1.32,1.14,.045,1.85,.43,0x95afb2)
  }
 }
 wall(.08,12.7,.16,5.2,cream)
 wall(length-.08,18,.16,15.6,cream)
 wall(16,5.1,.16,10.2,cream)
 for(const [a,b,y] of [[45,65,0],[75.5,84.15,0],[27,52,depth],[89,length,depth]]){
  const n=Math.ceil((b-a)/5)
  for(let i=0;i<n;i++)pane(a+(i+.5)*(b-a)/n,y,(b-a)/n,.12,true)
 }
 for(const [x,name,street] of entrances){
  const y=street?depth:0
  part(x,y,2.5,.28,0,5)
  for(const k of [-1,1]){
   box(x+k*1.12,y,0,.12,.32,3.1,ink)
   box(x+k*.12,y,1,.05,.38,.76,cream)
  }
  box(x,y,2.98,2.38,.35,.15,ink)
  sign(street?'ЭНГЕЛЬСА  ↗':'ВО ДВОР  ↗',x,y+(street?-.2:.2),3.35,2.3,.46,ink,street?0:Math.PI)
 }
 // Side glazing at the lobby and a backlit display behind the storefront.
 pane(45.12,5.1,.12,9.8)
 for(let i=0;i<5;i++){
  box(45.04,1.3+1.85*i,0,.045,1.76,4.87,0x42322c)
  light(45.08,1.3+1.85*i,3.8,.06,1.63,.045)
 }
 // Pink portal and suspended circular light in the courtyard vestibule.
 for(const x of [45.08,51.92]){
  part(x,9.98,.25,.35,0,5);box(x,9.98,0,.24,.35,5,pink)
 }
 part(48.5,10,7,.35,3.9,5);box(48.5,10,3.9,7,.35,1.1,pink)
 sign('НУАР   ДОМ',48.5,9.81,4.38,4,.65,pink)
 part(48.5,6.8,3,3,3.55,5)
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,x=48.5+1.48*Math.sin(a),y=6.8+1.48*Math.cos(a)
  round(x,y,3.48,.047,1.32,0xfff6da)
  box(x,y,3.45,.31,.06,.064,ink,0,-a)
 }
 for(let x=3;x<111;x+=6){
  part(x,12.7,4,.2,4.5,5)
  box(x,12.7,4.62,4,.18,.13,ink);light(x,12.7,4.58,3.92,.16,.05)
 }
 // Surf's red velvet curtains, framed prints, bottle shelves and globe pendants.
 part(52.28,3.6,.38,5.15,0,4)
 for(let i=0;i<5;i++){
  box(52.28,3.6,.4+.62*i,.42,5.1,.055,ink)
  for(let j=0;j<15;j++){
   const h=.14+((i*3+j)%5)*.045
   round(52.32,1.32+j*.32,.46+.62*i,.16,h,[oak,cream,0x47604d,pink,0x983733][(i+j*3)%5])
   round(52.32,1.32+j*.32,.46+.62*i+h,.08,.08,steel)
  }
 }
 for(const x of [52.12,52.46])for(const y of [1.1,3.6,6.1])box(x,y,0,.04,.05,3.54,ink)
 for(const x of [55.35,58.8,62.3]){
  part(x,5,.23,10,4.6,5)
  box(x,5,4.78,.23,10,.22,ink)
  for(const y of [2,5,8])round(x,y,4.55,.18,.23,ink)
 }
 part(54.1,9.96,4,.22,0,5)
 for(let i=0;i<24;i++)box(52.23+i*.145,9.95,0,.16,.18+(i%2)*.13,4.97,i%2?0xa02522:0x711617)
 sign('SURF COFFEE',54,9.72,3,3,.65,0x771b17)
 for(const [x,y,dir] of [[64.82,5,-1],[83.94,5,-1],[75.68,5,1]]){
  part(x,y,.2,10,0,5);box(x,y,0,.16,10,5,x<70?0x443832:0xf0dfa8)
  if(x<70){
   for(let i=0;i<3;i++){
    box(x-.12,3+i*2,1.18,.15,1.53,1.86,ink)
    for(let k=0;k<6;k++)box(x-.22,3+i*2,1.3+k*.267,.06,1.34,.27,[cream,pink,oak,steel,ink,coal][(i+k)%6])
   }
  }else if(dir===1)box(x+.1,4.5,.9,.09,8,2.2,steel)
  else sign('G R P      /      COFFEE     •     FILTER     •     MILK',x-.15,4,3.21,6,.47,ink,-Math.PI/2)
 }
 for(let i=0;i<3;i++)globe(62.5,2.8+i*1.2,3.45+i*.25,.44)
 for(const [x,w,start,dir,landing] of flights){
  part(x,start+dir*2.1,w,4.2,0,3.8)
  const color=x<70?oak:coal
  for(let i=0;i<14;i++){
   const y=start+dir*(i+.5)*.3,z=i*.2
   box(x,y,z,w,.305,.2,color)
   for(const k of [-1,1]){
    box(x+k*w/2,y,z,.04,.04,1.16,ink)
    box(x+k*w/2,y,z+1.12,.065,.31,.06,ink)
   }
  }
  if(!landing){
   box(x,3.92,2.62,w,1.76,.18,coal)
   sign('2  ЭТАЖ   •   ЗАКРЫТО',x,4.68,3.45,3,.51,ink,Math.PI)
   continue
  }
  const left=x-w/2,right=x===60?65:81,mid=(left+right)/2
  part(mid,9.08,right-left,2.18,2.58,4)
  box(mid,9.08,2.59,right-left,2.18,.21,color)
  for(let a=left+w;a<right;a+=.17)box(a,8,2.8,.031,.04,1,ink)
  box((left+w+right)/2,8,3.77,right-left-w,.065,.075,color)
  for(let j=0;j<3;j++)light(mid,8.35+j*.73,2.55,right-left-.24,.04,.05)
 }
 const people=[[18,12,44,12],[53,13,79,13],[92,12,109,12]].map(path=>walker(path,Math.random,(x,y)=>[x,y]))
 for(const [x,y,heading,coat,seated] of [[55.65,5.35,1.57,cream],[83.3,4.76,-1.57,ink],[63.68,2,-1.57,pink,true],[62.22,5.1,1.57,ink,true],[76.25,3.61,0,oak,true]]){
  people.push({x,y,heading,coat,seated,apron:!seated,hat:0x442d26,scarf:coat,legs:ink,skin:0xe9b58e,height:.88,phase:0,pace:0,step(dt){this.phase+=dt;this.heading=heading+.14*Math.sin(this.phase)}})
 }
 const animate=renderPeople(T,scene,people,3,true),fade=finish()
 return {building:'noir',scene,blocked,height,people,update(state,dt){
  animate(dt,state);fade(state,dt,height)
  const {x,y}=state
  yard.visible=y<17&&Math.cos(state.r)<-.1
  street.visible=y>10&&Math.cos(state.r)>.1
  // Hide the entire near window line so adjacent panes don't cover the counter.
  for(const pane of facade)pane.group.visible=pane.group.children[0].material.opacity>0&&(pane.y===0?Math.cos(state.r)<.08:Math.cos(state.r)>-.08)
  const label=y<10.2&&x>52&&x<65?'Surf Coffee':y<10.2&&x>75.5&&x<84.15?'GRP':
   y<10.2&&x>84.15?'Лестница':y>15.2&&x<52?'Свободный зал':'Галерея'
  document.getElementById('loc').textContent='Нуар Дом · '+label
 }}
}
