import {approaches,walker,renderPeople} from './pedestrians.js'
import {barista,cafeHall,laptopGuest} from '../engine/oktavaInterior.js'

// Routes use the interior's own metre grid.
const paths=[
 [21,13,39,13],[40,15.4,57,15.4],[59,13.4,72,13.4],
 [21,18.6,34,18.6],[9,24,31,24],[38.6,4,38.6,10],
 [50.8,18,50.8,24.6],[65,18,65,24.7]
]

// Walk around the divider, through the glass doorway and along the hall.
function cafeVisitor(){
 const route=[[8.65,4.4],[8.65,8.6],[10.3,9.65],[cafeHall,10.6],
  [cafeHall,12.85],[12.35,14],[27.2,14]]
 const person={x:route[0][0],y:route[0][1],heading:Math.PI,phase:0,pace:0}
 let target=1,direction=1,pause=0
 person.step=(dt,player)=>{
  const [x,y]=route[target]
  const dx=x-person.x,dy=y-person.y
  const remaining=Math.hypot(dx,dy)
  let distance=0
  if(pause>0){
   pause-=dt
  }else if(dt>0){
   const turn=Math.atan2(dx,-dy)-person.heading
   person.heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*8))
   const stride=Math.min(remaining,1.42*dt)
   const a=person.x+dx*stride/remaining,b=person.y+dy*stride/remaining
   if(player&&approaches(player,person.x,person.y,a,b)){
    pause=.35
   }else{
    person.x=a
    person.y=b
    distance=stride
    if(stride===remaining){
     if(target===0||target===route.length-1){
      pause=target===0?6+Math.random()*6:2+Math.random()*3
      direction*=-1
     }
     target+=direction
    }
   }
  }
  person.phase+=distance*4.2
  person.pace+=((distance?1:0)-person.pace)*(1-Math.exp(-dt*12))
 }
 return person
}

export function visitors(T,scene){
 const people=paths.map(path=>walker(path,Math.random,(x,y)=>[x,y]))
 people.push(cafeVisitor())
 const randomCount=people.length
 function guest(x,y,heading,coat,hair,seated=false){
  const person={
   x,y,heading,coat,hat:hair,legs:0x343946,skin:0xe9b58e,scarf:coat,
   seated,height:.88,phase:0,pace:0,
   step(dt){
    this.phase+=dt
    this.heading=heading+.14*Math.sin(this.phase*.85+x)
   }
  }
  people.push(person)
  return person
 }
 const right=Math.PI/2
 guest(barista.x,barista.y,right,0xf5ebd7,0x42322c).apron=true
 guest(14.5,2.13,Math.PI,0x557c7d,0x472e26,true)
 guest(14.5,3.87,0,0xd18c45,0x282534,true)
 guest(laptopGuest.x,laptopGuest.y,0,0x203754,0x342721,true).editor=true
 guest(52.58,21.25,right,0x475875,0x513429,true)
 guest(54.62,22.88,-right,0xb76f3f,0x26222c,true)
 guest(46,19.65,Math.PI,0x854555,0x462e23)
 guest(59.6,18.25,Math.PI,0x427775,0x332929)
 guest(67.9,21.75,Math.PI,0x75568a,0x352c28)
 for(const x of [13.6,16.8,18.4])guest(x,16.435,-right,0x586783,0x543728,true)
 guest(15.2,20.565,-right,0xb76245,0x342e28,true)
 guest(25,20,right,0x496960,0xad7241)
 guest(26.4,20,-right,0x995042,0x292831)
 return renderPeople(T,scene,people,randomCount,true)
}
