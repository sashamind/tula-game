import {courtPoint,ground,walk} from '../world/navigation.js'

// Plan viewed from the courtyard. Metres from the southern end of the main wing.
export const length=112.73,depth=25.77
const bay=i=>length-((i+.5)*walk.end/16+(i%2?.79:-.79))
export const entrances=[
 [48.5,'Нуар Дом · двор',false,bay(10)],[bay(9),'Surf Coffee'],[bay(5),'GRP'],[length-12,'Нуар Дом · Энгельса',true]
]
// The PIMS storefront uses the reversed pair of windows in bay 6 (court.py).
export const pimsStation=6.5*walk.end/16+.79
export const grpStation=length-entrances[2][0]
export const flights=[
 // x, width, foot, direction, top landing depth, step count, tread depth
 [60,1.9,4.44,1,2.3,14,.24],[77.55,1.32,3.8,1,3,14,.24],[86.6,3.7,9,-1,0,14]
]
export const grpDeck={left:75.76,front:flights[1][2]+flights[1][5]*flights[1][6],back:10.16,right:81,tableX:80.1,tableY:8.66}
export const surfDeck={left:59.05,right:64.74,front:6.2,landing:flights[0][2]+flights[0][5]*flights[0][6],edge:60.95,back:10.16,tableX:63.28,rows:[7.2,9.12]}
// End of the countertop sits flush with the gallery glazing frame.
export const grpBarY=.07+(5.75+.15)/2
export const surfBarY=10.2-.07-(5.2+.15)/2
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
 add('wall',(84.15+90)/2,0,90-84.15,.16)
 add('shelf',52.28,2.32,.42,2.55)
 add('armchair',52.83,4.85,1.18,1.38)
 add('bar',56.65,surfBarY,1.13,5.2)
 add('bar',82.31,grpBarY,1,5.75)
 for(const [x,y] of [[48,14.55],[93,14],[97,22],[106,17]])add('column',x,y,.57,.57)
 for(const [x,y] of [[62.9,2],[63,5.1],[63,8.5],[57.2,1.15],[79.85,8.5]])add('table',x,y,1.88,1.25)
 add('small',77.72,8.86,.95,1.52)
 for(const y of [1.35,3.1])add('small',76.25,y,.95,1.21)
 for(const [x,y] of [[45.65,4],[51.35,2.9],[34,14.5],[68,10.88],[94,20],[108,20]])add('bench',x,y,x<53&&x>40?.68:3,x<53&&x>40?3:.68)
 for(const [x,y] of [[46,6.3],[51,5.2],[53,9.3],[64.1,.85],[64.2,6.8],[29,24],[50,24],[91,17],[110,23]])add('plant',x,y,.9,.9)
 // Only the stair landing is single-level. The seating area has floor space beneath.
 function height(x,y,level=0){
  if(level>2.5&&x>=grpDeck.left&&x<grpDeck.right&&y>=grpDeck.front&&y<grpDeck.back)return 2.8
  if(level>2.5&&x>=surfDeck.edge&&x<surfDeck.right&&y>=surfDeck.front&&y<10.1)return 2.8
  for(const [cx,w,start,dir,landing,count,tread=.3] of flights){
   const run=(y-start)*dir,span=count*tread
   if(landing&&cx===60&&x>cx-w/2&&x<cx+w/2&&run>=span&&run<span+landing)return 2.8
   if(Math.abs(x-cx)<w/2&&run>0&&run<=span)return Math.ceil(run/tread-1e-8)*2.8/count
  }
  return 0
 }
 function blocked(x,y,px=x,py=y,level=0){
  if(x<.42||x>length-.42||y<.42||y>depth-.42||x<16.35&&y<10.55)return true
  const h=height(x,y,level)
  if(Math.abs(h-height(px,py,level))>.21)return true
  if(h>0&&y>=surfDeck.front&&x<65){
   if(y>=9.78||x<surfDeck.left+.3||x>surfDeck.right-.3)return true
   // Leave the stair opening clear, but prevent stepping through the side rail.
   if(y<surfDeck.landing+.3&&Math.abs(x-surfDeck.edge)<.29)return true
   if(y<surfDeck.front+.3&&x>=surfDeck.edge)return true
   return Math.abs(x-surfDeck.tableX)<1.34&&surfDeck.rows.some(b=>Math.abs(y-b)<.8)
  }
  if(h>0&&x>75&&x<=grpDeck.right&&y>=grpDeck.front){
   if(y>=9.78||x<grpDeck.left+.3||x>grpDeck.right-.3)return true
   const [center,width]=flights[1]
   if(y<grpDeck.front+.3&&Math.abs(x-center)>width/2-.3)return true
   return Math.abs(x-grpDeck.tableX)<.65&&Math.abs(y-grpDeck.tableY)<1.07
  }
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
 // The courtyard facade follows the window grid, the inner door follows the lobby axis.
 entrances.forEach(([x,title,street,facade=x],i)=>{
  const [a,b]=courtPoint(length-facade,street?-depth-2:1.55)
  points.push({x:a,y:b,elevation:ground(a,b),title:'Войти · '+title,radius:1.75,travel:()=>enter(i)},
   {x,y:street?depth-.35:.35,title:street?'Выйти на Энгельса':'Выйти во двор',radius:1.55,elevation:0,indoor:true,building:'noir',travel:()=>leave(i)})
 })
 for(const [id,title,x,y] of [['surf','Surf Coffee',55.47,surfBarY],['grp','GRP',81.15,grpBarY]])
  points.push({id,title:'Бариста · '+title,x,y,elevation:0,radius:1.25,indoor:true,building:'noir',offer:'coffee',available:s=>id==='surf'?s.x<56.085:s.x<81.81})
 const [x,y]=courtPoint(pimsStation,1.55)
 points.push({id:'pims',x,y,elevation:ground(x,y),radius:1.75,title:'PIMS · закрыто',
  inspect:add=>add('p','Кофейня временно закрыта.')})
 return {points,enter}
}
