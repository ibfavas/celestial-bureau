import test from 'node:test'
import assert from 'node:assert/strict'
import {landscape,portrait,chapters,doorAngle,gateX,chapterAt} from '../src/world/route.ts'
for(const camera of [landscape, portrait]) test(camera===portrait?'portrait':'landscape',()=>{
 let prev=camera(0).eye
 const samples=[]
 for(let i=0;i<=10000;i++){
   const p=i/100, {eye,aim}=camera(p), {x,y,z}=eye
   samples.push(eye)
   assert.ok(eye.distanceTo(prev)<.12 && eye.distanceTo(aim)>1, 'jump at '+p)
   if(p<39){
     assert.ok(z>3||x<-.1, 'desk at '+p)
     if(z<.7&&z>-21.5)assert.ok(Math.abs(x-gateX)<1.45,'bridge at '+p)
     if(z< -20.5&&z> -23)assert.ok(doorAngle(p)>1.4,'threshold')
     if(z< -31.9&&z> -34)assert.ok(x<gateX-.35 && x>gateX-2.1,'cabinet at '+p)
     assert.ok(y>1.28+Math.max(0,Math.min(1.2,(-z-14)*.45)),'steps at '+p)
   }
   prev=eye
 }
 for(let i=10000;i>=0;i--)assert.deepEqual(camera(i/100).eye,samples[i])
 chapters.forEach((c,i)=>assert.equal(chapterAt(c.at),i))
})
import {Vector3} from 'three'
import {frameAt} from '../src/world/route.ts'
test('world-space passage at the angled study, threshold, observatory and watch',()=>{
 const pivot=new Vector3(gateX,0,.4), up=new Vector3(0,1,0)
 for(const tall of [true,false])for(let i=0;i<=5000;i++){
  const p=i/50,{eye}=frameAt(p,tall)
  const local=eye.clone().sub(pivot).applyAxisAngle(up,.76).add(pivot)
  if(p<10){
   for(const post of [-5.1,-1.81,2.18,4.7])assert.ok(Math.hypot(local.x-post,local.z-.54)>.35,'column '+p)
   assert.ok(local.z<.21||local.z>3.02||local.x> -4.27,'lattice '+p)
   if(local.z<.64)assert.ok(local.x< -2.02,'balustrade '+p)
  }
  if(Math.abs(eye.z+21)<1.8&&p<30)assert.ok(Math.abs(eye.x-gateX)<1.15 && doorAngle(p)>1.35,'door '+p)
  assert.ok(Math.hypot(eye.x-gateX-1,eye.z+51)>1.08,'observatory '+p)
  if(p>53&&p<70)for(const x of [16.6,23.4])for(const z of [-54,-46])assert.ok(Math.hypot(eye.x-x,eye.z-z)>.44,'watch '+p)
 }
})
