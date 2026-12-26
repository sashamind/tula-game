import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {roofEdges} from '../engine/roofTrim.js'

test('Кромка только по периметру крыши, без диагоналей и линий по земле',()=>{
 const scene=new T.Scene()
 for(const height of [0,12]){
  const mesh=new T.Mesh(new T.PlaneGeometry(12,9).toNonIndexed())
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=height
  scene.add(mesh)
 }
 const edges=roofEdges(T,scene)
 assert.equal(edges.length,4)
 for(const [a,b] of edges){
  assert.ok(Math.abs(a.y-12)<.001)
  assert.ok(a.distanceTo(b)<=12)
 }
})
