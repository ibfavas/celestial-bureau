import test from 'node:test'
import assert from 'node:assert/strict'
import { MotionQuality } from '../src/world/quality.ts'
test('quality ignores pauses, falls on sustained pressure and recovers after cooldown',()=>{
 const q=new MotionQuality()
 for(let i=0;i<30;i++)q.sample(500,i*500,false)
 assert.equal(q.level,0)
 for(let i=0;i<18;i++)q.sample(42,16000+i*42,true)
 assert.equal(q.level,1)
 assert.ok(q.scale(1.5,1440,true)<1.5)
 for(let i=0;i<40;i++)q.sample(16,17000+i*16,true)
 assert.equal(q.level,1)
 for(let i=0;i<36;i++)q.sample(16,20000+i*16,true)
 assert.equal(q.level,0)
})
test('isolated shader stalls do not trigger emergency travel resolution',()=>{
 const q=new MotionQuality()
 for(const [i,dt] of [410,330,16,16,16].entries())q.sample(dt,1000*i,true)
 assert.equal(q.level,0)
 for(let i=0;i<3;i++)q.sample(260,5000+i*260,true)
 assert.equal(q.scale(1,1200,true),.42)
 assert.equal(q.scale(1,390,true),.58)
})
