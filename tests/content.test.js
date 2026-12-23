import test from 'node:test'
import assert from 'node:assert/strict'
import {compile,nearest} from '../engine/content.js'
import {createProgress} from '../saves/progress.js'
import {interactions} from '../ui/interactions.js'

const point={id:'demo',x:-114,y:-60,title:'Тест',npcId:'n',dialogueId:'d',gameId:'g',questId:'q',memeId:'m'}
const data={points:[point],npc:[{id:'n',name:'Тестовый персонаж'}],
 dialogue:[{id:'d',lines:['Привет']}],quest:[{id:'q',title:'Тест'}],
 meme:[{id:'m',text:'Награда'}],game:[{id:'g',run:async()=>({completed:true,score:42})}]}
const state={x:-114,y:-60,elevation:0}
test('Проверка ссылок и уникальности',()=>{
 assert.throws(()=>compile({...data,npc:[]}),/npc/)
 assert.throws(()=>compile({...data,points:[point,point]}),/id/)
})
test('Радиус, этаж и обзор карты',()=>{
 const points=compile(data)
 assert.equal(nearest(points,state).id,'demo')
 for(const change of [{map:true},{elevation:5.4},{x:0}])
  assert.equal(nearest(points,{...state,...change}),undefined)
})
test('Диалог, игра, награда и восстановление рекорда',async()=>{
 const storage={getItem(){return this.value},setItem(k,v){this.value=v}}
 const children=[]
 const panel={replaceChildren(){children.length=0},append(e){children.push(e)},showModal(){this.open=true}}
 const prompt={}
 globalThis.document={querySelector:q=>q==='#prompt'?prompt:panel,createElement:()=>({})}
 const ui=interactions(compile(data),{...state},createProgress(storage))
 ui.update()
 assert.match(prompt.textContent,/Тест/)
 ui.open()
 assert.equal(children[0].textContent,'Тестовый персонаж')
 assert.equal(children[1].textContent,'Привет')
 await children.find(e=>e.textContent==='Играть').onclick()
 assert(children.some(e=>e.textContent==='Награда'))
 createProgress(storage).complete(point,10)
 assert.deepEqual(createProgress(storage).get('demo'),{best:42,completed:true,questId:'q',memeId:'m'})
})
