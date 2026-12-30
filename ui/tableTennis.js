import {match} from '../engine/tableTennis.js'

function court(c,m){
 const width=z=>134+90*z
 const x=(a,z)=>300+a*width(z)
 const y=z=>60+346*z
 function oval(a,b,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(a,b,w,h,0,0,Math.PI*2);c.fill()
 }
 function line(a,b,u,v,color,w){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()
 }
 c.fillStyle='#10232c';c.fillRect(0,0,600,480)
 c.fillStyle='#195358';c.fillRect(76,406,448,11)
 for(const z of [0,.5]){
  c.beginPath()
  for(const [a,b] of [[-1,z],[1,z],[1,z+.5],[-1,z+.5]])c.lineTo(x(a,b),y(b))
  c.closePath();c.fillStyle=z?'#287e78':'#236d69';c.fill()
  c.strokeStyle='#e3f3df';c.lineWidth=4;c.stroke()
 }
 line(300,60,300,406,'#c7e6d9',2)
 c.fillStyle='#0c2431cc';c.fillRect(111,208,378,25)
 for(let i=112;i<490;i+=7)line(i,208,i,233,'#a6cbca77',1)
 for(let j=213;j<233;j+=6)line(111,j,489,j,'#a6cbca77',1)
 line(111,208,489,208,'#fff5db',4)
 function paddle(a,z,color){
  const px=x(a,z),py=y(z)-9,w=width(z)*.21
  line(px,py,px+7,py+(z?38:-32),'#dcaa74',12)
  oval(px,py+4,w,15,'#edc68f');oval(px,py,w,15,color)
  oval(px,py-5,w*.72,3,'#ffffff33')
 }
 paddle(m.bot,0,'#ff694e')
 paddle(m.bat,1,'#ffca60')
 const bx=x(m.x,m.z),by=y(m.z),r=7+4*m.z
 oval(bx,by,r+2,5,'#08192377')
 oval(bx,by-m.height*136,r,r,'#fffdf1')
}

export function tennis(panel,add,signal,sound){
 add('h2','У теннисного стола')
 add('p','Привет! Сыграем до пяти? А то я уже минут десять сам себе подаю.').className='speech'
 add('button','Давай!').onclick=()=>{
  panel.replaceChildren()
  const score=add('strong','')
  score.className='tennis-score'
  const canvas=add('canvas','')
  canvas.width=1200;canvas.height=960
  canvas.setAttribute('aria-label','Настольный теннис. Ваша ракетка внизу.')
  const c=canvas.getContext('2d')
  c.scale(2,2)
  const hint=add('div','')
  const again=add('button','Реванш')
  add('button','Вернуться во двор').onclick=()=>panel.close()
  let game,last,frame
  const keys=new Set()
  function pointer(e){
   const rect=canvas.getBoundingClientRect()
   game.bat=Math.max(-1,Math.min(1,((e.clientX-rect.left)/rect.width*600-300)/224))
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer(e)}
  canvas.onpointermove=pointer
  for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
   if(!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))return
   e.preventDefault()
   if(type==='keydown')keys.add(e.code)
   else keys.delete(e.code)
  },{signal})
  window.addEventListener('blur',()=>keys.clear(),{signal})
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true})
  function draw(now){
   if(!panel.open||signal.aborted)return
   const dt=Math.min(.05,(now-last)/1000)
   last=now
   const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
   game.bat=Math.max(-1,Math.min(1,game.bat+dir*dt*2.7))
   game.step(dt)
   court(c,game)
   const label='Вы   '+game.you+'   :   '+game.rival+'   Соперник'
   if(score.textContent!==label)score.textContent=label
   if(game.over){
    hint.textContent=game.you===5?'Ловко ты по углам кладёшь! Ещё одну?':'Пять! Давай ещё, я только разыгрался.'
    again.hidden=false
   }else frame=requestAnimationFrame(draw)
  }
  function start(){
   again.hidden=true
   hint.textContent='Вы снизу. Двигайте ракетку мышью, пальцем или ← →. Удар автоматический. Краем ракетки можно направить мяч в угол.'
   game=match(Math.random,sound)
   last=performance.now()
   frame=requestAnimationFrame(draw)
  }
  again.onclick=start
  start()
 }
 add('button','Может, позже').onclick=()=>panel.close()
}
