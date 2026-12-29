import {test} from 'node:test'
import assert from 'node:assert/strict'
import {giveCoin,coinDialogue} from '../ui/coin.js'

test('Подсказка за один подарок больше 100 ₽, мелкие суммы не складываются',()=>{
 const wallet={money:301}
 for(const value of ['100','100']){
  assert.ok(giveCoin(wallet,value))
  assert.ok(!wallet.paintingStory)
 }
 assert.equal(wallet.money,101)
 for(const value of ['','0','-1','1.5','1e2','102','NaN']){
  assert.equal(giveCoin(wallet,value),false)
  assert.equal(wallet.money,101)
 }
 assert.ok(giveCoin(wallet,'101'))
 assert.equal(wallet.money,0)
 assert.ok(wallet.paintingStory)
})

test('Диалог с мужчиной у стены допускает отказ и не списывает сумму дважды',()=>{
 const wallet={money:500}
 let saves=0,stories=0
 const elements=[]
 const panel={replaceChildren(){elements.length=0},close(){this.replaceChildren()}}
 function add(tag,textContent){
  const element={tag,textContent,setAttribute(){}}
  elements.push(element)
  return element
 }
 const talk=()=>coinDialogue(wallet,()=>saves++,panel,add,()=>stories++)
 talk()
 elements.at(-1).onclick()
 assert.equal(wallet.money,500)
 for(const amount of ['100','101']){
  talk()
  const input=elements.find(o=>o.tag==='input')
  const give=elements.find(o=>o.tag==='button')
  input.value=amount
  input.oninput()
  give.onclick()
  give.onclick()
  assert.equal(stories,amount==='100'?0:1)
  panel.close()
 }
 talk()
 assert.equal(stories,2)
 assert.equal(saves,2)
 assert.equal(wallet.money,299)
})
