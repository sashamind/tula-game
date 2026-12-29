// Short, local Web Audio cues. All times are relative to the action.
export function effects(ctx,out){
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function voice(kind,hz,end,volume,length,delay=0){
  const t=ctx.currentTime+delay,amp=ctx.createGain()
  const src=kind==='noise'?ctx.createBufferSource():ctx.createOscillator()
  let filter=src
  if(kind==='noise'){
   src.buffer=noise
   filter=ctx.createBiquadFilter()
   filter.type='bandpass'
   filter.Q.value=.75
   src.connect(filter)
  }else src.type=kind
  filter.frequency.setValueAtTime(hz,t)
  filter.frequency.exponentialRampToValueAtTime(end,t+length)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(volume,t+Math.min(.016,length*.12))
  amp.gain.exponentialRampToValueAtTime(.00001,t+length)
  filter.connect(amp).connect(out)
  src.start(t)
  src.stop(t+length+.005)
 }
 const tone=(...args)=>voice('sine',...args)
 const rustle=(...args)=>voice('noise',...args)
 function bell(hz,delay=0){
  tone(hz,hz,.045,.36,delay)
  tone(hz*2.03,hz*2.03,.012,.16,delay)
 }
 return {
  snowThrow(){rustle(1100,420,.065,.17)},
  snowHit(){rustle(2100,390,.15,.14);tone(175,76,.045,.09)},
  ping(){tone(970,620,.095,.075);rustle(3400,1700,.07,.032)},
  bounce(){tone(630,430,.064,.06);rustle(2300,1450,.04,.027)},
  carDoor(){rustle(2100,450,.17,.1);tone(132,49,.15,.23,.055);rustle(530,115,.32,.24,.05)},
  carStart(){
   this.carDoor()
   for(let i=0;i<4;i++){
    const t=.23+i*.078
    rustle(1050,280,.14,.12,t)
    tone(86+i*10,48,.07,.105,t)
   }
  },
  jump(){rustle(420,2150,.23,.32);tone(145,318,.052,.23)},
  land(){tone(116,48,.13,.21);rustle(620,140,.19,.22)},
  talk(){tone(370,440,.044,.11);tone(554,550,.032,.17,.062)},
  answer(){tone(470,360,.034,.088);rustle(1400,800,.04,.055)},
  menu(){rustle(800,3100,.13,.18);tone(265,330,.04,.13)},
  map(){rustle(1650,490,.15,.23);rustle(580,1900,.1,.18,.09)},
  bag(){rustle(430,3300,.16,.28);tone(214,110,.06,.12,.14)},
  shop(){bell(1047);bell(784,.095)},
  buy(){bell(1319);bell(1760,.1)},
  sip(){rustle(1200,680,.1,.38);tone(290,162,.055,.15,.09);tone(360,190,.05,.17,.24)},
  search(){rustle(700,2300,.17,.24);rustle(2450,670,.18,.29,.12);tone(380,310,.04,.16,.26)},
  find(){bell(659,.06);bell(988,.17);bell(1319,.29)},
  brake(){rustle(1350,420,.29,.85);tone(1160,810,.018,.56);tone(144,70,.09,.38,.41)},
  doors(){rustle(3100,480,.36,.78);tone(150,76,.12,.18,.43);rustle(600,180,.21,.18,.44)},
  shut(){rustle(690,2450,.29,.52);tone(164,64,.15,.22,.38);tone(102,58,.12,.24,.46)}
 }
}
