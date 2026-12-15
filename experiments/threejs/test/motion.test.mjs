import {test} from 'node:test'
import assert from 'node:assert/strict'
import {generate, solid, parts, random} from '../arena.mjs'
import {tick, trial, blocked, recover, breach} from '../motion.mjs'

function run(s,ticks,axis,jumps=[]){
  for(let i=0;i<ticks;i++){
    tick(s,axis,jumps.includes(i))
    for(const a of s.actors)if(!a.respawn)
      assert.ok(!blocked(s.field,a.x,a.y),'penetration '+JSON.stringify(a))
  }
  return s.actors[s.active]
}
test('walk from each of the twelve saved starts and replay the same journey',()=>{
  for(const k of [7,6,2])for(let j=0;j<4;j++){
    function replay(){
      const s=trial(generate(k));s.active=j
      const a=run(s,52,j<2?1:-1)
      assert.ok(Math.abs(a.x-s.arena.starts[j].x)>48)
      run(s,360,j<2?1:-1,[2,53,168,211])
      return s.actors
    }
    assert.deepEqual(replay(),replay())
  }
})
test('a first jump and one midair boost, then a precise landing',()=>{
  const s=trial(generate(7)),a=s.actors[0]
  run(s,54,0,[0]);assert.ok(a.y>520 && a.boost)
  run(s,49,0,[0,22]);assert.ok(a.y>610 && !a.boost)
  run(s,100,0);assert.equal(a.y,428);assert.ok(a.grounded && a.boost)
  assert.equal(s.events.filter(e=>e.kind==='boost').length,1)
})
test('stone stairs work both ways with no jump',()=>{
  const s=trial(generate(7)),a=s.actors[0]
  Object.assign(a,{x:1450,y:236})
  run(s,97,1);assert.ok(a.x>1579 && a.grounded);assert.equal(a.y,149)
  run(s,106,-1);assert.equal(a.y,236)
})
test('walk into the sump, then recover at the start',()=>{
  const s=trial(generate(2));s.active=3
  const a=run(s,110,-1)
  assert.ok(a.respawn)
  assert.equal(run(s,92,0).x,1216)
})
test('breach under a standing trooper, then recover with the old footing gone',()=>{
  const s=trial(generate(7))
  assert.equal(breach(s,300,600),false)
  assert.ok(solid(s.arena,472,425))
  assert.ok(breach(s,472,428))
  assert.ok(!solid(s.arena,472,425))
  assert.equal(run(s,120,0).y,268)
  recover(s,0)
  const a=run(s,20,0)
  assert.ok(a.grounded&&a.x!==472)
})
test('interior holes, repeated cuts and mixed movement stay valid',()=>{
  const s=trial(generate(6))
  assert.ok(breach(s,710,143))
  assert.ok(s.arena.terrain.some(t=>parts(t).some(r=>r.length>1)))
  assert.ok(!solid(s.arena,710,143))
  const r=random(147)
  for(let i=0;i<64;i++){
    breach(s,r.int(0,1800),r.int(40,440))
    run(s,35,r.pick([-1,1]),[3])
  }
})

test('the lip in the touch demo breaks away and repeated cuts replay exactly',()=>{
  function replay(){
    const s=trial(generate(7))
    assert.ok(breach(s,472,420))
    assert.ok(!solid(s.arena,424,376))
    assert.equal(run(s,100,0).y,268)
    assert.equal(breach(s,472,420),false)
    assert.ok(breach(s,472,263))
    assert.ok(breach(s,515,252))
    run(s,160,0)
    return [s.actors,s.cuts,s.arena.terrain.map(parts)]
  }
  assert.deepEqual(replay(),replay())
})
