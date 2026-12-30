import {createFootprints} from './footprints.js'
const monthInTula=new Intl.DateTimeFormat('en',{timeZone:'Europe/Moscow',month:'numeric'})
export function seasonAt(date){
 const m=Number(monthInTula.format(date))
 return m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn'
}

const foliage=new Set(['769537','53824a','398061','92ab44','568546','bba832','538438','568847'])
export function gameSeason(preview){
 return ['spring','summer','autumn','winter'].includes(preview)?preview:seasonAt(new Date())
}
const winterGround={
 '76964c':0xcbdde9,bcb8ad:0xc6d1de,aaa39a:0xb1bfca,
 ccbdac:0xb6c8da,'91b461':0xcbdde9,e6d3ad:0xbacddd,e0d3bd:0x98acbf,
 a5a09a:0xb1bfca,'49babf':0xb1d1e4,b9917b:0xc2cbd2,aeaba3:0xc6d1de
}
function surfaces(T,city){
 const winter={value:0},colors=new Map()
 city.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.normal)return
  for(const mat of [o.material].flat()){
   if(!mat.isMeshStandardMaterial||colors.has(mat))continue
   colors.set(mat,mat.color.clone())
   // Preserve the discovery shader. Only upper faces above street level collect snow.
   const previous=mat.onBeforeCompile
   mat.customProgramCacheKey=()=> 'city-season-v1'
   mat.onBeforeCompile=(shader,renderer)=>{
    previous.call(mat,shader,renderer)
    shader.uniforms.winter=winter
    shader.vertexShader='varying float snowCover; uniform float winter;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     float heightAboveStreet=(modelMatrix*vec4(transformed,1.)).y;
     float slope=abs(normalize(mat3(modelMatrix)*normal).y);
     snowCover=winter*smoothstep(0.52,0.93,slope)*smoothstep(0.55,1.15,heightAboveStreet);
    `)
    shader.fragmentShader='varying float snowCover;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.985,1.),snowCover*.96);
    `)
   }
  }
 })
 return season=>{
  winter.value=Number(season==='winter')
  for(const [mat,original] of colors){
   mat.color.copy(original)
   const id=mat.name
   if(winter.value&&winterGround[id])mat.color.setHex(winterGround[id]).convertSRGBToLinear()
   if(!foliage.has(id))continue
   if(winter.value)mat.color.setHex(0x779096).convertSRGBToLinear()
   if(season==='spring')mat.color.lerp(new T.Color(0x95cf57).convertSRGBToLinear(),.48)
   if(season==='autumn'){
    const palette=[0xc86b32,0xdd9a32,0xab5031,0xe9b84b,0x93904a,0xd78b32]
    mat.color.setHex(palette[[...foliage].indexOf(id)%6]).convertSRGBToLinear()
   }
  }
 }
}

export function snowfall(t,duration){
 const fade=Math.max(0,Math.min(1,t/5,(duration-t)/8))
 return fade*fade*(3-2*fade)
}

export function winterSpell(random=Math.random){
 const storm=random()<.08
 return {storm,duration:storm?40+random()*30:35+random()*50,rest:60+random()*90}
}

export function createWeather(T,{scene,camera,renderer},city,trim,square){
 const paint=surfaces(T,city)
 const footprints=createFootprints(T,scene,city,winterGround)
 const params=new URLSearchParams(location.search)
 const preview=params.get('season')
 const demo=params.get('weather')==='blizzard'
 const count=matchMedia('(pointer:coarse)').matches?2100:5000
 const seeds=new Float32Array(count*3*5)
 for(let i=0;i<seeds.length;i++)seeds[i]=Math.random()
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(seeds,3))
 const uniforms={wind:{value:0},gust:{value:0},light:{value:1},centre:{value:new T.Vector2()},elapsed:{value:0},strength:{value:0},scale:{value:1}}
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform vec2 centre;
   uniform float elapsed,scale,wind,gust;
   varying float opacity;
   void main(){
    float phase=position.x*37.;
    float h=fract(position.y-elapsed*(.035+.038*position.z));
    vec2 drift=vec2(.48,.16)*elapsed+vec2(sin(elapsed*.95+phase),cos(elapsed*.7+phase))*.54;
    drift+=vec2(1.,-.44)*wind*(.74+.52*position.z)+gust*vec2(sin(phase+elapsed*2.),cos(phase+elapsed));
    vec2 p=mod(position.xz*96.+drift-centre+48.,96.)-48.;
    opacity=(1.-smoothstep(37.,48.,length(p)))*smoothstep(0.,.04,h)*(1.-smoothstep(.88,1.,h));
    gl_Position=projectionMatrix*viewMatrix*vec4(p.x+centre.x,h*31.+.15,p.y+centre.y,1.);
    gl_PointSize=(1.+gust*.5)*clamp(scale*(.055+.105*position.z),1.35+position.z,7.);
   }`,
  fragmentShader:`
   uniform float strength;
   varying float opacity;
   void main(){
    float edge=1.-smoothstep(.15,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(.94,.97,1.,edge*opacity*strength);
   }`
 })
 const flakes=new T.Points(geometry,material)
 flakes.frustumCulled=false
 flakes.visible=false
 scene.add(flakes)
 // Translucent sheets of windblown snow, thinner around the player.
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 p;
   void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}`,
  fragmentShader:`
   varying vec2 p;
   uniform float gust,elapsed,light;
   void main(){
    float band=p.y+.24*p.x;
    float swirl=sin(9.*band+sin(4.*p.x-elapsed)-elapsed*1.6);
    float haze=.16+.25*smoothstep(.08,1.3,length(p))+.07*swirl+.04*sin(25.*band+swirl-elapsed*3.);
    gl_FragColor=vec4(vec3(.82,.89,.97)*light,haze*gust);
   }`
 }))
 veil.frustumCulled=false
 veil.renderOrder=1000
 veil.visible=false
 scene.add(veil)
 let season,minute,t=demo?14:3,spell=winterSpell()
 if(demo)spell.storm=true
 return (state,dt)=>{
  const now=Math.floor(Date.now()/60000)
  if(minute!==now){
   minute=now
   const next=gameSeason(preview)
   if(next!==season){season=next;paint(season);square.visible=trim.visible=season==='winter'}
  }
  state.winter=season==='winter'
  footprints(state,dt,state.winter)
  veil.visible=flakes.visible=false
  if(season!=='winter')return
  t+=dt
  if(t>spell.duration+spell.rest){
   t=0;spell=winterSpell()
   uniforms.wind.value=0
  }
  const {storm,duration}=spell
  const fade=snowfall(t,duration)
  const gust=storm?fade*(.85+.22*Math.sin(t*1.2)+.12*Math.sin(t*2.7)):0
  uniforms.wind.value+=dt*gust*10
  if(state.map||!fade||state.w>=135)return
  const zoom=Math.min(1,(135-state.w)/70)
  geometry.setDrawRange(0,count*(storm?5:1))
  veil.visible=storm
  uniforms.light.value=state.hour<8||state.hour>=17?.62:1
  uniforms.gust.value=gust*zoom
  flakes.visible=true
  uniforms.elapsed.value=t
  uniforms.centre.value.set(state.x,-state.y)
  uniforms.scale.value=renderer.domElement.width/(camera.right-camera.left)
  uniforms.strength.value=fade*.86*zoom
 }
}
