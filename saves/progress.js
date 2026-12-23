const key='tula.progress.v1'
export function createProgress(storage){
 let records=new Map()
 try{records=new Map(JSON.parse(storage.getItem(key)||'[]'))}
 catch(error){console.warn('Прогресс доступен только в этой вкладке',error);storage=null}
 return {
  get:id=>records.get(id),
  complete(point,score){
   const old=records.get(point.id)
   const best=Number.isFinite(score)?Math.max(old?.best??-Infinity,score):old?.best
   records.set(point.id,{completed:true,best,questId:point.questId,memeId:point.memeId})
   if(!storage)return false
   try{storage.setItem(key,JSON.stringify([...records]));return true}
   catch(error){console.warn(error);return false}
  }
 }
}
export function localProgress(){
 let storage
 try{storage=window.localStorage}catch{}
 return createProgress(storage)
}
