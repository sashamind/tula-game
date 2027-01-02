import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {playTimer} from '../engine/analytics.js'

test('Метрика отключена на всех публичных адресах игры',()=>{
 for(const file of ['play.html','dist/index.html']){
  const script=readFileSync(file,'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
  for(const url of ['https://gorod-t-game.ru/','https://www.gorod-t-game.ru/index.html','https://sashamind.github.io/tula-game/']){
   const window={}
   runInNewContext(script,{window,location:new URL(url)})
   assert.equal(window.ym,undefined)
   assert.equal(window.cityGoal,undefined)
  }
 }
})
test('При явном включении Метрика загружается только на странице игры и принимает игровые события',()=>{
 const script=readFileSync('play.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace('metrikaEnabled=false','metrikaEnabled=true')
 for(const [url,allowed] of [['https://gorod-t-game.ru/',true],['https://www.gorod-t-game.ru/index.html',true],['https://gorod-t-game.ru.example.org/',false],['file:///Tula.html',false],['http://127.0.0.1:8173/',false],['https://sashamind.github.io/other/',false],['https://sashamind.github.io/tula-game/?utm_source=test',true]]){
  const tags=[],window={}
  runInNewContext(script,{window,location:new URL(url),document:{createElement:()=>({}),head:{append:t=>tags.push(t)}}})
  assert.equal(tags.length,Number(allowed))
  if(allowed){
   assert.equal(tags[0].src,'https://mc.yandex.ru/metrika/tag.js?id=116264547')
   window.cityGoal('game_loaded')
   assert.equal(window.ym.a[0][1],'init')
   assert.deepEqual([...window.ym.a[1]],[116264547,'reachGoal','game_loaded'])
  }else assert.equal(window.cityGoal,undefined)
 }
})
test('Игровое время не включает загрузку, скрытую вкладку и простой дольше минуты',()=>{
 const events=[],timer=playTimer(e=>events.push(e))
 timer.tick(70000)
 timer.input(80000)
 timer.pause(95000)
 timer.tick(200000)
 timer.input(210000)
 timer.tick(225000)
 timer.tick(255000)
 timer.tick(400000)
 assert.deepEqual(events,['game_started','active_30s','active_30s','play_1min'])
 for(let i=0;i<3600;i++)timer.input(401000+i*1000)
 assert.deepEqual(events.filter(e=>e.startsWith('play_')), [1,5,10,20,30,60].map(n=>'play_'+n+'min'))
})
