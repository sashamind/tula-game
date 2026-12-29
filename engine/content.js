import points from '../world/points.json' with {type:'json'}
import npc from '../characters/npcs.json' with {type:'json'}
import dialogue from '../dialogues/index.json' with {type:'json'}
import quest from '../quests/index.json' with {type:'json'}
import meme from '../memes/index.json' with {type:'json'}
import game from '../minigames/index.js'
import {ground} from '../world/navigation.js'

export const catalog={points,npc,dialogue,quest,meme,game}

export function compile(data=catalog){
 const index={}
 for(const kind of Object.keys(catalog)){
  const entries=index[kind]=new Map()
  for(const item of data[kind]){
   if(typeof item.id!=='string'||!item.id.trim()||entries.has(item.id))
    throw Error(kind+' — неверный или повторный id '+item.id)
   if(kind==='game'&&typeof item.run!=='function')throw Error('Нет run у '+item.id)
   if(kind==='dialogue'&&!Array.isArray(item.lines))throw Error('Нет lines у '+item.id)
   entries.set(item.id,item)
  }
 }
 return data.points.map(p=>{
  const point={radius:2.5,elevation:ground(p.x,p.y),...p}
  if(![point.x,point.y,point.radius,point.elevation].every(Number.isFinite)||point.radius<=0||!point.title)
   throw Error('Проверь точку '+p.id)
  for(const kind of ['npc','dialogue','game','quest','meme']){
   const id=p[kind+'Id']
   if(id==null)continue
   point[kind]=index[kind].get(id)
   if(!point[kind])throw Error(p.id+' — неизвестный '+kind+' '+id)
  }
  return point
 })
}

export function nearest(points,state){
 if(state.map)return
 let best, distance=Infinity
 for(const p of points){
  if(!!p.indoor!==!!state.interior||p.hidden||p.radius<=0)continue
  if(p.indoor&&p.building!==state.interior.building)continue
  const d=Math.hypot(p.x-state.x,p.y-state.y)
  if(d<=p.radius&&d<distance&&Math.abs(p.elevation-state.elevation)<1&&(!p.available||p.available(state))){
   best=p
   distance=d
  }
 }
 return best
}
