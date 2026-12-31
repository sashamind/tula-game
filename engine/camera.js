import {ladderLabel} from './rooftops.js'
import {stopX,stopY} from '../world/locations.js'
import {defaultPitch} from './look.js'
export function syncView(state,camera,canopy){
 const {x,y,r,w,map,elevation,pitch}=state
 let a=map?-95:x,b=map?-12:y,h=map?Math.max(340,280*innerWidth/innerHeight):w*Math.max(.48,innerWidth/innerHeight/1.55),d=h*innerHeight/innerWidth
 Object.assign(camera,{left:-h/2,right:h/2,top:d/2,bottom:-d/2});camera.updateProjectionMatrix()
 const upstairs=elevation>4.95
 if(canopy)canopy.visible=map||!upstairs
 let lift=map?0:elevation+Math.min(4,w*.071);
 const angle=map?defaultPitch:pitch
 if(map){
  // Pan just enough to keep the player in view on narrow screens and at district edges.
  const horizontal=(x-a)*Math.cos(r)+(y-b)*Math.sin(r)
  const vertical=(y-b)*Math.cos(r)-(x-a)*Math.sin(r)
  const overflow=(value,limit)=>Math.sign(value)*Math.max(0,Math.abs(value)-limit)
  const shiftX=overflow(horizontal,h*.42)
  const shiftY=overflow(vertical,d*.35/Math.sin(angle))
  a+=shiftX*Math.cos(r)-shiftY*Math.sin(r)
  b+=shiftX*Math.sin(r)+shiftY*Math.cos(r)
 }
 const distance=438*Math.cos(angle)
 camera.position.set(a+distance*Math.sin(r),438*Math.sin(angle)+lift,-b+distance*Math.cos(r))
 camera.lookAt(a,lift,-b)
 const west=(27.5-x)*.842+(y-17.5)*.54,south=(27.5-x)*.54+(17.5-y)*.842
 document.getElementById('loc').textContent=map?'Обзор квартала':state.title||ladderLabel(state)|| (west>139&&west<153&&south>20&&south<55?'Арка':west>33&&west<80&&south>210&&south<245-.21*(west-56.5)?'Учётный переулок':west>23&&west<33&&south>259?'Зерновая':west>16&&west<104&&south>242-.19*(west-56)&&south<269-.19*(west-56)?'Учётный переулок':Math.hypot(x-stopX,y-stopY)<9?'Остановка «Проспект Ленина»':upstairs?'Октава · веранда':Math.abs(.847*(x+219.67)-.532*(y+72.51)-21)<24&&Math.abs(.532*(x+219.67)+.847*(y+72.51)+39)<42?'Октава · двор':Math.abs(.84*(x+180)-.54*(y-68)-33)<7.8&&Math.abs(.54*(x+180)+.84*(y-68)+48)<48?'Двор Нуар Дома':Math.abs(.84*(x+180)-.54*(y-68))<40&&Math.abs(.54*(x+180)+.84*(y-68)+56)<73?'Нуар Дом · Энгельса, 1':Math.hypot(x+114,y+60)<32?'Мятный сквер':y>18-.64*x-17?'Советская улица':x>.64*y-19?'Проспект Ленина':x<.64*y-210?'Улица Фридриха Энгельса':'Центральный переулок')
}
