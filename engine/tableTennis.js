import {outside} from './oktavaInterior.js'

// Second table at (16,24) in oktava.py, on the side between the two tables.
export function tennisPlayer(){
 return {...outside(85.6-13.9,24),title:'Сыграть в настольный теннис',tennis:true,
  elevation:0,radius:2.3,heading:-.56,height:.94,coat:0xe75a39,legs:0x233349,
  scarf:0xf9df94,hat:0x234d56,skin:0xe7ab82,phase:0,pace:0,step(){}}
}
const clamp=x=>Math.max(-1,Math.min(1,x))
export function match(random=Math.random,sound=()=>{}){
 // Lateral coordinates in half-widths, depth from far end (0) to player (1).
 const m={you:0,rival:0,bat:0,bot:0,x:0,z:0,height:0,hits:0,wait:1,over:false}
 let from=0,to=0,t=0,incoming=true,error=0
 function hit(target){
  from=m.x
  to=target
  t=0
  error=(random()-.5)*Math.min(.74,.24+m.hits*.055)
  sound('ping')
 }
 function aim(){return (random()-.5)*1.8}
 m.step=dt=>{
  if(m.over)return
  if(m.wait>0){
   m.wait=Math.max(0,m.wait-dt)
   m.x=m.bot;m.z=0;m.height=.19
   if(!m.wait)hit(aim())
   return
  }
  const last=t
  t=Math.min(1,t+dt/Math.max(.49,.92-m.hits*.038))
  m.z=incoming?t:1-t
  m.x=from+(to-from)*t
  // One bounce on the receiving half, then rise to paddle height.
  const u=t/.74
  m.height=t<.74?(1-u)*(.19+u*.88):.19*(1-((1-t)/.26)**2)
  if(last<.74&&t>=.74)sound('bounce')
  const target=incoming?0:t<.19?m.bot:clamp(to+error)
  const speed=incoming ? .72 : 1.35
  m.bot+=Math.max(-speed*dt,Math.min(speed*dt,target-m.bot))
  if(t<1)return
  const offset=m.x-(incoming?m.bat:m.bot)
  if(Math.abs(offset)>.245){
   if(incoming)m.rival++
   else m.you++
   m.over=Math.max(m.you,m.rival)===5
   m.wait=1.15
   m.hits=0
   incoming=true
   m.bot=0
   return
  }
  m.hits++
  incoming=!incoming
  hit(incoming?aim():clamp(-m.x*.7+offset*4))
 }
 return m
}
