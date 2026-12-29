import {defaultPitch} from './look.js'
// A soft, irregular edge for each bank of cloud. Bake it once on first map use.
function cloudTexture(T){
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=192
 const ctx=canvas.getContext('2d')
 const field=ctx.createImageData(canvas.width,canvas.height)
 const grid=Float32Array.from({length:128*128},()=>Math.random())
 const smooth=x=>x*x*(3-2*x)
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
  const k=i+j*128
  return (grid[k]*(1-u)+grid[k+1]*u)*(1-v)+(grid[k+128]*(1-u)+grid[k+129]*u)*v
 }
 for(let j=0;j<192;j++)for(let i=0;i<384;i++){
  const x=i/96,y=j/96,k=(j*384+i)*4
  let billow=0
  for(let f=2;f<=16;f*=2)billow+=(noise(x*f,y*f)-.5)/f
  const density=1-Math.hypot((x-2)*.69,(y-1)*1.58)+billow*1.35
  const light=225+30*Math.min(1,1-y*.45+billow)
  field.data.set([light-7,light,255,255*smooth(Math.max(0,Math.min(1,density)))],k)
 }
 ctx.putImageData(field,0,0)
 const map=new T.CanvasTexture(canvas)
 map.encoding=T.sRGBEncoding
 return map
}

function flock(T,sky){
 const group=new T.Group()
 sky.add(group)
 const dark=new T.MeshBasicMaterial({color:0x202c3b,side:T.DoubleSide})
 const body=new T.SphereGeometry(1,7,5)
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([
  -.45,0,0, .34,0,0, .2,.13,.86, -.34,.1,1.56, -.27,.04,.69
 ],3))
 wing.setIndex([0,1,2,0,2,4,4,2,3])
 const birds=Array.from({length:7},()=>{
  const bird=new T.Group(),torso=new T.Mesh(body,dark)
  torso.scale.set(.67,.14,.18)
  bird.add(torso)
  bird.scale.setScalar(1.65)
  group.add(bird)
  const wings=[-1,1].map(side=>{
   const mesh=new T.Mesh(wing,dark)
   mesh.scale.z=side
   bird.add(mesh)
   return mesh
  })
  return {bird,wings,phase:Math.random()*6}
 })
 let time=-2,duration=0,count,level,slope,dir
 return (dt,w,h)=>{
  time+=dt
  group.visible=time>=0
  if(time<0)return
  if(!duration){
   duration=10+Math.random()*5
   count=3+Math.floor(Math.random()*5)
   dir=Math.random()<.5?-1:1
   level=(Math.random()-.5)*.48
   slope=(Math.random()-.5)*.41
   group.rotation.y=dir<0?Math.PI:0
   group.rotation.y-=Math.atan2(slope*h,w)*dir
  }
  const progress=time/duration-.5
  group.position.set(dir*progress*(w+70),5,h*(level+progress*slope))
  for(const [i,{bird,wings,phase}] of birds.entries()){
   bird.visible=i<count
   const row=Math.ceil(i/2),side=i%2?1:-1
   bird.position.set(-row*5+Math.sin(phase+time),0,side*row*3.4+.55*Math.sin(phase+time*.9))
   const flap=Math.sin(time*14+phase)*Math.max(0,Math.min(1,1+1.6*Math.sin(time*1.7+phase)))
   wings[0].rotation.x=.23+.72*flap
   wings[1].rotation.x=-wings[0].rotation.x
  }
  if(time>=duration){time=-22-Math.random()*36;duration=0;group.visible=false}
 }
}

export function mapSky(T,{scene,camera,sun}){
 const sky=new T.Group()
 sky.visible=false
 scene.add(sky)
 let banks,fly,elapsed=0,fade=0
 return (state,dt)=>{
  sky.visible=state.map
  if(!state.map){fade=0;return}
  if(!banks){
   const texture=cloudTexture(T)
   banks=Array.from({length:10},(_,i)=>{
    const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false,rotation:(Math.random()-.5)*.72}))
    sprite.renderOrder=1200
    sky.add(sprite)
    return {sprite,start:(i*.618)%1,level:(i+.5)/10-.5,speed:5+Math.random()*5,size:125+Math.random()*79}
   })
   fly=flock(T,sky)
  }
  elapsed+=dt
  fade=Math.min(1,fade+dt*1.4)
  const w=camera.right-camera.left,h=camera.top-camera.bottom
  const pitch=defaultPitch
  sky.rotation.y=state.r
  sky.position.copy(camera.position)
  sky.translateZ(-(camera.position.y-100)/Math.tan(pitch))
  sky.position.y=100
  const height=h/Math.sin(pitch)
  for(const {sprite,start,level,speed,size} of banks){
   const t=(start+elapsed*speed/(w+size*1.2))%1
   sprite.position.set((t-.5)*(w+size*1.2),0,(level+.15*(t-.5))*height)
   sprite.scale.set(size,size*.5,1)
   sprite.material.color.setScalar(.38+.55*Math.min(1,sun.intensity))
   sprite.material.opacity=fade*(.42+.24*Math.abs(level))
  }
  fly(dt,w,height)
 }
}
