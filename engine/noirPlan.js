import {courtPoint,ground,walk} from '../world/navigation.js'

// Plan viewed from the courtyard. Metres from the southern end of the main wing.
export const length=112.73,depth=25.77
const bay=i=>length-((i+.5)*walk.end/16+(i%2?.79:-.79))
export const entrances=[
 [bay(10),'Нуар Дом · двор'],[bay(9),'Surf Coffee'],[bay(5),'GRP'],[length-12,'Нуар Дом · Энгельса',true]
]
// The PIMS storefront uses the reversed pair of windows in bay 6 (court.py).
export const pimsStation=6.5*walk.end/16+.79
export const grpStation=length-entrances[2][0]
export const flights=[
 // x, width, foot, direction, top landing depth
 [60,1.9,3.8,1,2.1],[77.55,1.32,3.8,1,2.1],[86.6,3.7,9,-1,0]
]
export function noirPlan(){
 const items=[],blocks=[]
 function add(kind,x,y,w,d){
  items.push({kind,x,y,w,d})
  blocks.push([x,y,w/2+.31,d/2+.31])
 }
 for(const [a,b] of [[16,45],[65,75.5],[90, length]])add('closed',(a+b)/2,5.1,b-a,10.2)
 for(const [a,b] of [[0,27],[52,89]])add('closed',(a+b)/2,20.5,b-a,10.6)
 for(const [a,b] of [[27,36.8],[41.4,52]])add('glass',(a+b)/2,15.2,b-a,.12)
 for(const x of [27,52])add('wall',x,20.5,.15,10.6)
 for(const [a,b] of [[0,6.65],[9.45,10.2]])add('glass',52,(a+b)/2,.12,b-a)
 add('glass',58.5,10.2,13,.12)
 add('glass',78.37,10.2,5.74,.12)
 add('glass',84,10.2,.3,.12)
 add('wall',84.15,5.1,.16,10.2)
 add('bar',56.65,5.35,1.13,5.2)
 add('bar',82.31,4.76,1,5.75)
 for(const [x,y] of [[53.5,4.5],[58.5,9.78],[62,3.3],[48,14.55],[93,14],[97,22],[106,17]])add('column',x,y,.57,.57)
 for(const [x,y] of [[62.9,2],[63,5.1],[63,8.5],[57.2,1.15],[79.85,8.5]])add('table',x,y,1.88,1.25)
 for(const y of [1.35,3.1,4.85,6.6])add('small',76.25,y,.95,1.21)
 for(const [x,y] of [[45.65,4],[51.35,2.9],[34,14.5],[68,10.88],[94,20],[108,20]])add('bench',x,y,x<53&&x>40?.68:3,x<53&&x>40?3:.68)
 for(const [x,y] of [[46,6.3],[51,5.2],[53,9.3],[61.1,1],[64.2,6.8],[29,24],[50,24],[91,17],[110,23]])add('plant',x,y,.9,.9)
 function height(x,y){
  for(const [cx,w,start,dir,landing] of flights){
   const run=(y-start)*dir
   if(landing&&x>cx-w/2&&x<(cx===60?65:81)&&run>=4.2&&run<4.2+landing)return 2.8
   if(Math.abs(x-cx)<w/2&&run>0&&run<=4.2)return Math.ceil(run/.3-1e-8)*.2
  }
  return 0
 }
 function blocked(x,y,px=x,py=y){
  if(x<.42||x>length-.42||y<.42||y>depth-.42||x<16.35&&y<10.55)return true
  const h=height(x,y)
  if(Math.abs(h-height(px,py))>.21)return true
  if(h>0&&y>=8)return y>=9.78||x>=64.62&&x<76
  return blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(y-b)<d)
 }
 return {items,height,blocked}
}
export function noirPortals(state,build){
 let room,previous
 const points=[]
 const place=pose=>Object.assign(state,{course:null,map:false,keys:{},stick:null,jumpHeight:0,jumpVelocity:0},pose)
 function enter(index){
  const [x,,street]=entrances[index]
  room??=build()
  previous={w:state.w,r:state.r,pitch:state.pitch}
  room.exit=()=>leave(index)
  const r=[.24,-.48,-.25,Math.PI][index]
  place({x:index===1?x+1.32:x,y:street?depth-2:2.28,elevation:0,w:20,pitch:.5,r,heading:Math.PI+r,interior:room})
 }
 function leave(index){
  const {x,y,elevation}=points[index*2]
  place({...previous,x,y,elevation,heading:1+(entrances[index][2]?Math.PI:0),interior:null})
 }
 entrances.forEach(([x,title,street],i)=>{
  const [a,b]=courtPoint(length-x,street?-depth-2:1.55)
  points.push({x:a,y:b,elevation:ground(a,b),title:'Войти · '+title,radius:1.75,travel:()=>enter(i)},
   {x,y:street?depth-.35:.35,title:street?'Выйти на Энгельса':'Выйти во двор',radius:1.55,elevation:0,indoor:true,building:'noir',travel:()=>leave(i)})
 })
 for(const [id,title,x,y] of [['surf','Surf Coffee',57.83,5.35],['grp','GRP',81.15,4.76]])
  points.push({id,title:'Бариста · '+title,x,y,elevation:0,radius:1.25,indoor:true,building:'noir',offer:'coffee',available:s=>id==='surf'?s.x>57.2:s.x<81.81})
 const [x,y]=courtPoint(pimsStation,1.55)
 points.push({id:'pims',x,y,elevation:ground(x,y),radius:1.75,title:'PIMS · закрыто',
  inspect:add=>add('p','Кофейня временно закрыта.')})
 return {points,enter}
}
