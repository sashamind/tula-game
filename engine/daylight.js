import SunCalc from 'suncalc'

const time=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'})
const rad=Math.PI/180
function smooth(lo,hi,x){
 const t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)))
 return t*t*(3-2*t)
}
export function daylight(date){
 const {altitude,azimuth}=SunCalc.getPosition(date,54.192,37.616)
 const degrees=altitude/rad
 return {clock:time.format(date),altitude,azimuth,day:smooth(-7,8,degrees),
  direct:smooth(-1,11,degrees),warm:smooth(-6,0,degrees)*(1-smooth(2,18,degrees)),
  lamps:1-smooth(-5,2,degrees)}
}

// The avenue lamp closest to spawn. All street lamps share one indexed mesh.
const nearLamp=(x,z)=>Math.hypot(x+33.52,z-56.58)<.85
function isolateLamp(T,mesh){
 const g=mesh.geometry, pos=g.attributes.position
 const indices=g.index.array,normal=[],single=[],p=new T.Vector3()
 for(let i=0;i<indices.length;i+=3){
  p.fromBufferAttribute(pos,indices[i]).applyMatrix4(mesh.matrixWorld)
  const target=nearLamp(p.x,p.z)?single:normal
  target.push(indices[i],indices[i+1],indices[i+2])
 }
 if(!single.length)return
 const bulb=mesh.material.clone()
 g.setIndex(normal.concat(single))
 g.addGroup(0,normal.length,0)
 g.addGroup(normal.length,single.length,1)
 mesh.material=[mesh.material,bulb]
 return bulb
}

export function lampBrightness(seconds){
 const t=seconds%17
 let brightness=1
 for(const [start,duration] of [[2,.19],[2.46,.32],[8.7,.45],[15.1,.16]]){
  brightness-=.98*smooth(start,start+.055,t)*(1-smooth(start+duration,start+duration+.09,t))
 }
 return brightness
}

function nightLights(T,city){
 let bulb,spot
 const lights=new Set(),centres=new Map()
 const lit=['f6c477','ffd689','ffdb8d','ffda89','50687b','698498','ffce71']
 city.updateMatrixWorld(true)
 city.traverse(o=>{
  if(!o.isMesh)return
  const name=o.material.name
  if(name==='faf7e9'||lit.includes(name))lights.add(o.material)
  const park=name==='ffedce'&&o.parent.userData.name?.includes('Мятный')
  if(name!=='ffd689'&&!park)return
  if(name==='ffd689'&&!bulb)bulb=isolateLamp(T,o)
  const p=new T.Vector3(),pos=o.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
   if(p.y<4.6||p.y>5.7)continue
   const key=centres.size
   let centre
   for(const c of centres.values())if(Math.hypot(c.x/c.n-p.x,c.z/c.n-p.z)<1.6){centre=c;break}
   if(!centre){centre={x:0,z:0,n:0};centres.set(key,centre)}
   centre.x+=p.x;centre.z+=p.z;centre.n++
  }
 })
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffd782');g.addColorStop(.5,'#ffb35855');g.addColorStop(1,'#ffb35800')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const pool=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const plane=new T.PlaneGeometry(12,12)
 for(const {x,z,n} of centres.values()){
  const m=new T.Mesh(plane,pool)
  m.position.set(x/n,.21,z/n);m.rotation.x=-Math.PI/2
  if(bulb&&nearLamp(x/n,z/n))spot=m.material=pool.clone()
  city.add(m)
 }
 for(const m of lights)m.emissive.setRGB(1,m.name==='faf7e9'?.93:.48,m.name==='faf7e9'?.82:.12)
 if(bulb)bulb.emissive.setRGB(1,.48,.12)
 return (level,seconds,refresh)=>{
  const intensity=level*lampBrightness(seconds)
  if(spot)spot.opacity=.36*intensity
  if(bulb)bulb.emissiveIntensity=1.5*intensity
  if(!refresh)return
  pool.opacity=.36*level
  for(const m of lights)m.emissiveIntensity=level*(m.name.startsWith('ffd')?1.5:.64)
 }
}

export function createDaylight(T,{sun,sky,renderer},city,setVehicleLights){
 const lamps=nightLights(T,city)
 const label=document.getElementById('tulaTime')
 const preview=new URLSearchParams(location.search).get('time')
 const fixed=/^([01]\d|2[0-3]):[0-5]\d$/.test(preview)
 const color=hex=>new T.Color(hex)
 let last,levelNow=0
 const start=performance.now()
 return state=>{
  const now=Date.now(),minute=Math.floor(now/60000)
  const seconds=(performance.now()-start)/1000
  if(last===minute)return lamps(levelNow,seconds,false)
  last=minute
  const date=fixed?new Date(new Date(now+10800000).toISOString().slice(0,10)+'T'+preview+':00+03:00'):new Date(now)
  const {clock,altitude,azimuth,day,direct,warm,lamps:level}=daylight(date)
  state.hour=Number(clock.slice(0,2))
  label.textContent=clock+(fixed?' · просмотр':'')
  sky.color.setHex(0x405eaa).lerp(color(0xe4f0ff),day).lerp(color(0xff9784),warm*.32)
  sky.groundColor.setHex(0x282044).lerp(color(0xffddb5),day)
  sky.intensity=.32+.29*day
  sun.color.setHex(0x7390ec).lerp(color(0xffebce),day).lerp(color(0xff863b),warm)
  sun.intensity=.19*(1-smooth(-5,0,altitude/rad))+.88*direct
  // SunCalc measures azimuth westward from south. Three.js has north along -Z.
  const a=Math.max(altitude,6*rad)
  sun.position.set(-Math.sin(azimuth)*Math.cos(a),Math.sin(a),Math.cos(azimuth)*Math.cos(a))
  if(altitude<0)sun.position.set(-.6,.85,.55).normalize()
  sun.position.multiplyScalar(370).add(sun.target.position)
  levelNow=level
  lamps(level,seconds,true)
  setVehicleLights(level)
  renderer.shadowMap.needsUpdate=true
 }
}
