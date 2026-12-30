import {courtPoint,walk} from '../world/navigation.js'
import {fittings} from './fittings.js'
import {grpStation,pimsStation,entrances,length,depth} from './noirPlan.js'

export function noirFront(T,scene){
 const front=new T.Group()
 const [x,y]=courtPoint(grpStation,0)
 front.position.set(x,.96,-y)
 front.rotation.y=Math.atan2(-walk.uy,-walk.ux)
 scene.add(front)
 const {box,sign,light,finish}=fittings(T,front)
 const frame=0x252326,brass=0xc99b61
 // The facade's existing glazing begins 22 cm in front of the brickwork.
 box(0,-.26,0,2.52,.12,3.98,frame)
 for(const side of [-1,1]){
  box(side*.567,-.34,.09,1.06,.06,2.74,0x56352b)
  box(side*.567,-.38,.35,.92,.035,2.36,0x29303a)
  box(side*.567,-.41,2.16,.94,.045,.045,brass)
  box(side*.13,-.46,.86,.046,.09,.83,brass)
  box(side*1.21,-.37,0,.1,.25,3,frame)
 }
 box(0,-.48,2.88,2.75,.78,.11,frame)
 light(0,-.81,2.855,2.46,.04,.034)
 box(0,-.37,3,2.56,.19,.86,frame)
 sign('G R P',0,-.48,3.43,2.48,.78,frame,0,0xffe6ad)
 sign('ЗАКРЫТО',grpStation-pimsStation,-.31,1.51,1.44,.42,0x813832)
 // Courtyard transom and the outer edge of the canopy on Engels.
 for(const i of [0,3]){
  const [inside,,street,offset=inside]=entrances[i]
  const x=grpStation-(length-offset),y=street?depth+2.28:-.24
  const side=street?1:-1,w=street?4.22:2.52,h=street?.92:.74
  const z=(street?4.96:4.39)-front.position.y
  box(x,y+side*(street ? .075 : -.01),z-h/2,w,street ? .15 : .32,h,frame)
  sign('ДОМ НУАР',x,y+side*.158,z,w-.08,h-.08,frame,street?Math.PI:0,0xffedc4)
  light(x,y+side*.12,z-h/2-.022,w-.14,.052,.025,0xffd69a)
 }
 finish()
}
