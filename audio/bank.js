export function decodeSteps(bytes,walk=[10,7920],run=[8,6240]){
 const pcm=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 let offset=0
 function read(count,length){
  return Array.from({length:count},()=>{
   const step=new Float32Array(length)
   for(let i=0;i<length;i++,offset+=2)step[i]=pcm.getInt16(offset,true)/32768
   return step
  })
 }
 return {walk:read(...walk),run:read(...run)}
}
