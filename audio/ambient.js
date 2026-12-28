import track from './tula-dusk.mp3'

export function bindMusic(){
 const music=new Audio(track)
 music.loop=true
 music.volume=0
 const hint=document.querySelector('#musicHint')
 let enabled=true,started=false,frame
 function fade(){
  cancelAnimationFrame(frame)
  const target=enabled&&!document.hidden ? .085 : 0
  const from=music.volume,start=performance.now()
  function tick(now){
   const t=Math.min(1,(now-start)/(target?2800:350))
   music.volume=from+(target-from)*t
   if(t<1)frame=requestAnimationFrame(tick)
   else if(!target)music.pause()
  }
  frame=requestAnimationFrame(tick)
 }
 function play(){
  if(!enabled||document.hidden||!music.paused)return
  music.play().then(()=>{started=true;fade()}).catch(()=>{})
 }
 function input(e){
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='KeyN'&&!document.querySelector('#interaction').open){
   enabled=!enabled
   hint.textContent=enabled?'N · выкл. музыку':'N · вкл. музыку'
   fade()
  }
  play()
 }
 window.addEventListener('keydown',input)
 window.addEventListener('pointerdown',input)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   cancelAnimationFrame(frame)
   music.pause()
   music.volume=0
  }else if(started)play()
 })
 return ()=>enabled&&!document.hidden
}
