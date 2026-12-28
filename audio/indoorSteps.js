import bytes from './indoor.pcm'
import {decodeSteps} from './bank.js'

// Six 250 ms impacts per gait, including short room reflections.
export function indoorSteps(){
 const bank=decodeSteps(bytes,[6,6000],[6,6000])
 // Soften the low heel thump while keeping the sole's initial tap.
 const alpha=1-Math.exp(-2*Math.PI*165/24000)
 for(const samples of [...bank.walk,...bank.run]){
  let low=0
  for(let i=0;i<samples.length;i++){
   low+=alpha*(samples[i]-low)
   samples[i]-=.85*low
  }
 }
 return bank
}
