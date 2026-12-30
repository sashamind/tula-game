import test from 'node:test'
import assert from 'node:assert/strict'
import {stops,walker} from '../characters/pedestrians.js'
import {sidewalkPoints,round,play} from '../ui/sidewalk.js'

test('Камень, ножницы, бумага — все девять исходов',()=>{
 assert.deepEqual([0,1,2].map(i=>[0,1,2].map(j=>round(i,j))),[[0,1,-1],[-1,0,1],[1,-1,0]])
})

test('Уличные беседы меняются, на остановке остаётся только разговор',()=>{
 const points=sidewalkPoints(stops,stops.map(s=>walker(s)))
 assert.equal(points.length,8)
 let rows=[],closed=false
 const panel={replaceChildren(){rows=[]},close(){closed=true}}
 function add(tag,text){const row={tag,text};rows.push(row);return row}
 for(const point of points){
  const questions=new Set()
  for(let i=0;i<3;i++){
   panel.replaceChildren()
   point.smallTalk(panel,add)
   assert.equal(/^(Привет|Здравствуйте|Извините)/.test(rows[1].text),i===0)
   questions.add(rows[1].text)
   rows[1].onclick()
   assert.equal(rows[1].className,'speech')
  }
  assert.equal(questions.size,3)
  panel.replaceChildren()
  point.smallTalk(panel,add)
  assert.doesNotMatch(rows[1].text,/^(Привет|Здравствуйте|Извините)/)
 }
 panel.replaceChildren()
 points[0].smallTalk(panel,add)
 rows[1].onclick()
 assert.equal(rows.length,3)
 assert.equal(rows[2].text,"До встречи")
 play(panel,add)
 assert.equal(rows[3].text,'Камень')
 rows[3].onclick()
 rows.at(-1).onclick()
 assert.ok(closed)
})
