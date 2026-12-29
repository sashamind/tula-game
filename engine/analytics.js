// Only the production HTML installs the counter and provides this function.
export function goal(name){
 try{globalThis.cityGoal?.(name)}catch{/* A blocked counter must not stop the game. */}
}

export function playTimer(send){
 const milestones=[1,5,10,20,30,60]
 let last,until=0,total=0,reported=0
 function tick(now){
  if(last===undefined)return
  total+=Math.max(0,Math.min(now,until)-last)
  last=now
  if(total-reported>=30000){
   reported+=30000
   send('active_30s')
  }
  while(milestones.length&&total>=milestones[0]*60000)send('play_'+milestones.shift()+'min')
 }
 return {
  tick,
  input(now){
   if(last===undefined)send('game_started')
   tick(now)
   last=now
   until=now+60000
  },
  pause(now){tick(now);until=0}
 }
}

export function startAnalytics(){
 if(!globalThis.cityGoal)return
 goal('game_loaded')
 const timer=playTimer(goal)
 const input=()=>{if(!document.hidden)timer.input(performance.now())}
 const pause=()=>timer.pause(performance.now())
 for(const event of ['pointerdown','wheel','keydown'])window.addEventListener(event,input,{capture:true,passive:true})
 window.addEventListener('pointermove',e=>{if(e.buttons||document.pointerLockElement)input()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 window.addEventListener('pagehide',pause)
 window.addEventListener('blur',pause)
 document.addEventListener('click',e=>{if(e.target.closest?.('a.support'))goal('support_click')},true)
 setInterval(()=>timer.tick(performance.now()),1000)
}
