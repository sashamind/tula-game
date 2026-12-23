// Both beams share one road decal and one texture across the entire fleet.
export function headlights(T){
 const width=128,height=64,pixels=new Uint8Array(width*height*4)
 for(let row=0;row<height;row++){
  const z=((row+.5)/height-.5)*6
  for(let col=0;col<width;col++){
   const t=(col+.5)/width
   let glow=0
   for(const side of [-1,1]){
    const offset=(z-side*(.62+.26*t))/(.26+1.24*t)
    glow+=Math.exp(-offset*offset*1.6)
   }
   const alpha=Math.min(1,glow)*Math.min(1,t*18)*(1-t)**1.45
   pixels.set([255,233,173,Math.round(255*alpha)],4*(row*width+col))
  }
 }
 const map=new T.DataTexture(pixels,width,height,T.RGBAFormat)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const material=options=>new T.MeshBasicMaterial({...options,transparent:true,depthWrite:false})
 const front=material({color:0xfff6cf}),rear=material({color:0xdf1810})
 const road=material({map,blending:T.AdditiveBlending})
 function setLevel(level){
  front.opacity=rear.opacity=level
  road.opacity=.69*level
  front.visible=rear.visible=road.visible=level>.001
 }
 setLevel(0)
 function attach(mesh,cube,part){
  for(const s of [-1,1]){
   part(mesh,cube,front,2.15,1.02,s*.62,.097,.26,.48)
   part(mesh,cube,rear,-2.14,1.015,s*.61,.07,.25,.47)
  }
  return part(mesh,plane,road,6.65,.184,0,9,1,6)
 }
 return {attach,setLevel}
}
