import test from 'node:test'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {bevels} from '../src/world/boxes.ts'

const bridge=[
 [66,1.364,.135,.644,.009],[20,.258,1.05,.258,.017],
 [60,.336,.088,.336,.011],[18,.19,.152,1.42,.02],
 [2,.73,.84,.79,.044],[2,.94,.115,.94,.023],[1,3.32,.948,.22,.043]
]
test('Bridge bevels keep every vertex attribute, face seam and triangle',()=>{
 const box=bevels()
 for(const [,w,h,d,r] of bridge){
   const reference=new RoundedBoxGeometry(w,h,d,1,r)
   const copy=box(w,h,d,r)
   copy.rotateY(.7).translate(2,3,4)
   const expanded=box(w,h,d,r).toNonIndexed()
   for(const key of ['normal','position','uv'])assert.deepEqual(expanded.attributes[key].array,reference.attributes[key].array)
 }
})

if(process.env.BENCH_BOXES){
 function build(indexed){
   const box=indexed?bevels():(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,1,r)
   let triangles=0
   for(const [count,...args] of bridge)for(let j=0;j<count;j++){
     const g=box(...args).translate(j,0,0)
     triangles+=(g.index||g.attributes.position).count/3
   }
   return triangles
 }
 const samples=[[],[]]
 for(let lap=0;lap<25;lap++)for(const version of lap%2?[1,0]:[0,1]){
   const start=performance.now()
   assert.equal(build(version),169*108)
   if(lap>=4)samples[version].push(performance.now()-start)
 }
 console.log(JSON.stringify(samples.map(list=>list.sort((a,b)=>a-b)[10])))
}
