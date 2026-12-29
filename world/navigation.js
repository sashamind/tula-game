import walk from '../walkway.json' with {type:'json'}
import walls from '../walls.json' with {type:'json'}
function courtPoint(s,d){
 const {origin,ux,uy}=walk
 return [origin[0]+s*ux-d*uy,origin[1]+s*uy+d*ux]
}
function oktavaLocal(a,b){
 const dx=a+219.67184,dy=b+72.51195
 return [-.531251*dx-.847215*dy,.847215*dx-.531251*dy]
}
function onVeranda(s,d){
 return (s>=32.28&&s<=77.56&&d>=-10.34&&d<=-.61)||
        (s>=32.28&&s<=34.06&&d>=-.65&&d<=1.56)
}

function ground(a,b){
 const west=(ox-a)*east+(b-oy)*north,south=(ox-a)*north+(oy-b)*east
 // Buklya steps follow the angled shopfront.
 if(Math.abs(west-62)<2.2&&Math.abs(south-244)<3){
  const u=west-62,v=south-243.84,n=Math.hypot(1,.21)
  const depth=(v+.21*u)/n
  if(Math.abs(u-.21*v)<1.475*n&&depth>=1.08&&depth<=2.48)return depth<=2.16?.3:.15
 }
 if(Math.abs(west-28)<2.28&&south>=259.78&&south<264.46)
  return .135*Math.min(3,1+Math.floor((south-259.78)/.35))
 const [along,out]=oktavaLocal(a,b)
 if(onVeranda(along,out))return 5.4
 if(out>=1.55 && out<=3.94 && along>=29.55 && along<48.5){
  const flight=along>=39.8?0:1
  const tread=Math.min(16,Math.ceil(((flight?39.8:48.5)-along)/.40625))
  return flight*2.7+tread*.16875
 }
 const {origin,ux,uy,end,depth,steps,run,center,width,rise}=walk
 const s=(a-origin[0])*ux+(b-origin[1])*uy,d=(b-origin[1])*ux-(a-origin[0])*uy
 if(s<0||s>end||d<-.5||d>=depth+steps*run)return 0
 if(d<=depth)return rise
 const side=Math.abs(s-center)
 if(side>width/2)return side<width/2+.3?Infinity:0
 return rise*(steps-1-Math.floor((d-depth)/run))/steps
}
// Block coordinates in metres from the intersection, aligned with the streets.
import limits from './limits.json' with {type:'json'}
const {origin:[ox,oy],axis:[ex,ey],minWest,maxWest,minSouth,minX,minY}=limits
const norm=Math.hypot(ex,ey),east=ex/norm,north=ey/norm
function blockPoint(west,south){
 return [ox-east*west-north*south,oy+north*west-east*south]
}
function curb(a,b){
 const west=(ox-a)*east+(b-oy)*north
 const south=(ox-a)*north+(oy-b)*east
 return blockPoint(Math.max(minWest,Math.min(maxWest,west)),Math.max(minSouth,south))
}
export const ecoPoint={s:76.15,d:37.5,width:6.06,depth:2.44}
function blocked(a,b,x=a,y=b){
 if(!Number.isFinite(ground(a,b)))return true
 const [cx,cy]=curb(a,b)
 if(Math.hypot(cx-a,cy-b)>1e-6)return true
 if(Math.abs(ground(a,b)-ground(x,y))>.2)return true
 const [s,d]=oktavaLocal(a,b)
 if(Math.abs(s-ecoPoint.s)<ecoPoint.depth/2+.3&&Math.abs(d-ecoPoint.d)<ecoPoint.width/2+.3)return true
 if(onVeranda(s,d)){
  if(d<-7.77&&(Math.abs(s-45)<2.57||Math.abs(s-62)<2.57))return true
  if(d>-1.55&&[37,45,53,70,75].some(mid=>Math.abs(mid-s)<1.9))return true
  return false
 }
 if(a<minX)return true
 const west=(ox-a)*east+(b-oy)*north
 if(west<limits.uchetny.endWest){
  if((ox-a)*north+(oy-b)*east>limits.uchetny.south)return true
 }else if(b<minY)return true
 return walls.some(p=>{let inside=false;for(let i=1;i<p.length;i++){let [u,v]=p[i-1],[s,t]=p[i];if((v>b)!=(t>b)&&a<u+(b-v)*(s-u)/(t-v))inside=!inside}return inside})
}

export {walk,courtPoint,oktavaLocal,onVeranda,ground,blockPoint,curb,blocked,east,north}
