const colors=[0xffbd19,0x33c987,0xff653b]
export function dressCourier(p,i){
 p.pack=colors[i%colors.length]
 p.frame=p.pack
 p.hat=p.pack
 p.coat=i%2?0x273c55:0x264445
 p.scarf=0x20232b
 p.bag=false
 p.long=false
 p.height=.87
}

export function deliveryPack(p,put,box,bob){
 const y=1.27+bob,z=p.bike?-.49:-.58
 put(box,p.pack,0,y,z,.99,.96,.58)
 put(box,0x25313c,0,y+.34,z,1.01,.058,.6)
 put(box,p.pack,0,y+.44,z,1.03,.14,.62)
 put(box,0xfff3cd,0,y-.28,z,.998,.086,.598)
 put(box,0x263346,0,y+.04,z-.3,.38,.16,.03)
}

export function drawBike(p,put,box,round,rim){
 const dark=0x1d2531,metal=0xa8b5bd
 // Connect two points in the bicycle's vertical plane.
 function bar(color,x,y,z,h,d,width){
  put(box,color,x,(y+h)/2,(z+d)/2,width,Math.hypot(h-y,d-z),width,Math.atan2(d-z,h-y))
 }
 for(const z of [-.63,.67]){
  put(rim,dark,0,.4,z,1,1,1,p.wheel)
  for(let j=0;j<4;j++)put(box,metal,0,.4,z,.015,.73,.015,p.wheel+j*Math.PI/4)
  put(box,dark,0,.4,z,.13,.09,.09)
 }
 bar(p.frame,0,.4,-.63,.4,0,.07)
 bar(p.frame,0,.4,-.63,.92,-.17,.07)
 bar(p.frame,0,.4,0,1.07,-.2,.08)
 bar(p.frame,0,.4,0,.93,.49,.09)
 bar(p.frame,0,.92,-.17,.93,.49,.075)
 bar(dark,0,.4,.67,1.27,.4,.07)
 put(box,dark,0,1.07,-.2,.32,.11,.39)
 put(box,dark,0,1.28,.4,.83,.07,.07)
 put(box,0xff5746,0,.85,-.69,.13,.08,.07)
 put(round,p.coat,0,1.43,-.025,.78,.96,.62,.34)
 put(round,p.skin,0,1.99,.16,.57,.59,.56)
 put(round,p.hat,0,2.17,.13,.7,.42,.76)
 put(box,dark,0,2.1,.39,.56,.05,.33)
 if(p.radio){
  // Rear rack, orange speaker cabinet, two drivers and a carry handle.
  put(box,dark,0,.86,-.68,.73,.08,.56)
  put(box,0xef7825,0,1.18,-.69,.98,.59,.46)
  put(box,dark,0,1.18,-.94,.91,.52,.05)
  put(box,dark,0,1.54,-.69,.41,.07,.07)
  for(const side of [-1,1]){
   put(box,dark,side*.18,1.49,-.69,.06,.12,.07)
   put(round,0xffdb70,side*.225,1.18,-.97,.395,.395,.07)
   put(round,dark,side*.225,1.18,-1,.31,.31,.07)
   put(round,metal,side*.225,1.18,-1.03,.12,.12,.06)
  }
  put(box,0x513927,0,1.91,.427,.32,.068,.045)
  put(box,dark,0,2.025,.435,.51,.1,.047)
 }else deliveryPack(p,put,box,.19)
 for(const side of [-1,1]){
  const y=.43+side*.19*Math.cos(p.phase),z=side*.19*Math.sin(p.phase)
  const kneeY=(1.1+y)/2+.11,kneeZ=.26+z*.55
  bar(p.legs,side*.18,1.1,-.15,kneeY,kneeZ,.235)
  bar(p.legs,side*.18,kneeY,kneeZ,y,z,.18)
  bar(metal,side*.13,.43,0,y,z,.045)
  put(box,dark,side*.19,y,z,.2,.13,.34)
  bar(p.coat,side*.34,1.69,.07,1.3,.4,.2)
  put(round,p.skin,side*.34,1.29,.41,.19,.19,.19)
 }
}
