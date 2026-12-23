import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync} from 'node:fs'
import {compile} from '../engine/content.js'

compile()
const result=await build({entryPoints:['engine/boot.js'],bundle:true,loader:{'.pcm':'binary','.mp3':'dataurl'},format:'iife',write:false,minify:true})
const js='/*! '+read('node_modules/three/LICENSE','utf8')+'\n'+read('node_modules/suncalc/LICENSE','utf8')+' */\n'+result.outputFiles[0].text
const css=read('ui/game.css','utf8')
const template=read('play.html','utf8')
const page=(styles,scripts)=>template.replace('<!--styles-->',()=>styles).replace('<!--game-->',()=>scripts)
mkdirSync('dist',{recursive:true})
copyFileSync('Tula.glb','dist/Tula.glb')
write('dist/game.js',js)
write('dist/game.css',css)
write('dist/index.html',page('<link rel="stylesheet" href="game.css">','<script src="game.js"></script>'))
const data=read('Tula.glb').toString('base64')
write('Tula.html',page('<style>'+css+'</style>',
 '<script id="city-data" type="application/octet-stream">'+data+'</script><script>'+js.replaceAll(/<\/script/gi,'<\\/script')+'</script>'))
