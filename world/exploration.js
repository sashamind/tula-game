import walls from '../walls.json' with {type:'json'}

export const size=512, west=-370, south=-260
const radius=36, fade=7

function distanceToFootprint(p,x,y){
 let inside=false, nearest=Infinity
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[j], [c,d]=p[i]
  const u=c-a,v=d-b
  if((b>y)!=(d>y)&&x<a+(y-b)*u/v)inside=!inside
  const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)))
  nearest=Math.min(nearest,(x-a-u*t)**2+(y-b-v*t)**2)
 }
 return inside?0:Math.sqrt(nearest)
}

// Some pitched roofs span the full oriented rectangle of a nearly rectangular house.
function roof(p){
 let area=0, longest=0, angle=0
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[j],[c,d]=p[i]
  area+=a*d-b*c
  const length=Math.hypot(c-a,d-b)
  if(length>longest){longest=length;angle=Math.atan2(d-b,c-a)}
 }
 if(Math.abs(area)<80)return null
 const u=Math.cos(angle),v=Math.sin(angle)
 const X=p.map(([x,y])=>x*u+y*v),Y=p.map(([x,y])=>y*u-x*v)
 const a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y)
 if(Math.abs(area)/2>.83*(b-a)*(d-c))
  return [[a,c],[b,c],[b,d],[a,d]].map(([x,y])=>[x*u-y*v,x*v+y*u])
 return p
}

export function exploration(polygons=walls){
 const pending=new Set(polygons.map(roof).filter(Boolean))
 const data=new Uint8Array(size*size*4)
 let last
 function reveal({x,y,map}){
  if(map||last&&Math.hypot(last.x-x,last.y-y)<.25)return false
  last={x,y}
  let changed=false
  function paint(left,right,bottom,top,opacity){
   for(let j=Math.max(0,Math.floor(bottom-south));j<Math.min(size,top-south);j++){
    for(let i=Math.max(0,Math.floor(left-west));i<Math.min(size,right-west);i++){
     const k=4*(j*size+i)
     if(data[k]===255)continue
     const alpha=Math.round(255*Math.min(1,opacity(i+west+.5,j+south+.5)))
     if(alpha>data[k]){data[k]=alpha;changed=true}
    }
   }
  }
  paint(x-radius,x+radius,y-radius,y+radius,(a,b)=>(radius-Math.hypot(a-x,b-y))/fade)
  for(const p of pending){
   if(distanceToFootprint(p,x,y)>radius)continue
   const X=p.map(q=>q[0]),Y=p.map(q=>q[1])
   // Leave space for cornices and texture filtering, then soften the border.
   paint(Math.min(...X)-5,Math.max(...X)+5,Math.min(...Y)-5,Math.max(...Y)+5,
    (a,b)=>(5-distanceToFootprint(p,a,b))/3)
   pending.delete(p)
  }
  return changed
 }
 return {data,reveal}
}
