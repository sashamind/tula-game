import {outfit} from '../characters/outfit.js'

export const characterKey='gorod-t.character.v1'
export function savedCharacter(storage){
 try{
  const id=(storage??localStorage).getItem(characterKey)
  if(id==='girl'||id==='boy')return id
 }catch{}
 return null
}

export function chooseCharacter(choice,storage){
 const id=savedCharacter(storage)??choice
 try{(storage??localStorage).setItem(characterKey,id)}catch{}
 return id
}

// Render both portraits with the game renderer before the first city frame.
function portraits(T,renderer,layer){
 const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio()
 const camera=new T.OrthographicCamera(-1.22,1.22,1.525,-1.525,.1,20)
 camera.position.set(0,3.3,8)
 camera.lookAt(0,1.24,0)
 renderer.setPixelRatio(1)
 renderer.setSize(320,400,false)
 for(const label of layer.querySelectorAll('label')){
  const scene=new T.Scene(),hero=new T.Group(),sun=new T.DirectionalLight(0xffedd5,1.18)
  sun.position.set(-3,6,5)
  scene.background=new T.Color(0xfff1d5).convertSRGBToLinear()
  scene.add(hero,sun,new T.HemisphereLight(0xfffaff,0xb7bed5,1.05))
  const id=label.querySelector('input').value
  hero.rotation.y=id==='girl'?-.46:.46
  const {parts,animate}=outfit(T,hero,id)
  animate({tick:0})
  renderer.clear()
  renderer.render(scene,camera)
  label.querySelector('canvas').getContext('2d').drawImage(renderer.domElement,0,0)
  for(const part of parts)part.geometry.dispose()
  parts[0].material.dispose()
 }
 renderer.setPixelRatio(ratio)
 renderer.setSize(size.x,size.y)
 renderer.shadowMap.needsUpdate=true
}

export function welcome(T,world,resume,begin){
 const layer=document.querySelector('#welcome'),button=layer.querySelector('button')
 const snapshot=layer.querySelector('canvas')
 const {renderer,scene,camera}=world
 const locked=savedCharacter()??(resume?'boy':null)
 const options=layer.querySelector('fieldset')
 options.hidden=options.disabled=!!locked
 if(!locked)portraits(T,renderer,layer)
 document.body.classList.add('arriving')
 layer.hidden=false
 if(resume)button.textContent='Продолжить игру'
 button.onclick=()=>{
  const id=chooseCharacter(locked??layer.querySelector('input:checked').value)
  // Hold the last city view while the camera cuts to the bus or saved position.
  renderer.clear()
  renderer.render(scene,camera)
  snapshot.width=renderer.domElement.width
  snapshot.height=renderer.domElement.height
  snapshot.getContext('2d').drawImage(renderer.domElement,0,0)
  layer.inert=true
  layer.classList.add('leaving')
  document.body.classList.remove('arriving')
  begin(id)
  setTimeout(()=>{layer.hidden=true;snapshot.width=1},1100)
 }
}
