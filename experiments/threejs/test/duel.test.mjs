import {test} from 'node:test'
import assert from 'node:assert/strict'
import {duel,step,fire,plan,aim,setAim,active,castPath,STRIDE,strategy} from '../duel.mjs'
import {blocked} from '../motion.mjs'

function resolve(s){
  for(let i=0; i<1500 && s.phase!=='won' && s.phase!=='play';i++){
    step(s,i%2?1:-1,true)
    for(const a of s.actors)if(!a.dead)assert.ok(!blocked(s.field,a.x,a.y))
  }
  assert.ok(['won','play'].includes(s.phase))
}
test('pulse, prediction, cut, damage, impulse and a single handoff',()=>{
  const s=duel(7),start=s.actors[1].x
  const path=castPath(s)
  assert.ok(fire(s));assert.equal(fire(s),false)
  setAim(s,0,10)
  assert.equal(aim(s).angle,33)
  resolve(s)
  assert.equal(s.last.x,path.x);assert.equal(s.last.y,path.y)
  assert.equal(s.cuts.length,1);assert.equal(s.stats[0].damage,35)
  assert.equal(s.actors[1].hp,75);assert.ok(active(s).x>start)
  assert.equal(s.active,1);assert.equal(s.turn,2);assert.equal(s.left,STRIDE)
  assert.equal(s.actors[0].x,472)
})
test('free movement until the stride is spent, fire only from solid ground',()=>{
  const s=duel(7)
  step(s,1,true);assert.equal(fire(s),false)
  for(let i=0;i<400;i++)step(s,i%120<60?1:-1,i===20)
  assert.equal(s.left,0);const x=active(s).x
  for(let i=0;i<48;i++)step(s,1)
  assert.equal(active(s).x,x)
  assert.ok(fire(s));resolve(s);assert.equal(s.active,1)
})
test('loss in water is final, the same ward can start clean with the other player',()=>{
  const s=duel(7); Object.assign(active(s),{x:970,y:12,vy:-100,grounded:false})
  for(let i=0;i<24;i++)step(s)
  resolve(s);assert.equal(s.phase,'won');assert.equal(s.winner,1)
  assert.equal(fire(s),false)
  const copy=duel(7,1);assert.equal(copy.active,1);assert.equal(copy.cuts.length,0)
  assert.equal(copy.actors[0].hp,110)
})
test('mutual elimination is a draw',()=>{
  const s=duel(7)
  for(const a of s.actors)Object.assign(a,{x:472,y:428,hp:1})
  fire(s);resolve(s)
  assert.equal(s.winner,-1)
})
test('repeatable matches with computer decisions on all three saved wards',()=>{
  for(const seed of [7,6,2]){
    function match(){
      const s=duel(seed)
      for(let turn=1;turn<=20 && s.phase!=='won';turn++){
        assert.equal(s.turn,turn)
        const {angle,power,dir}=plan(s)
        setAim(s,angle,power,dir)
        assert.ok(fire(s));resolve(s)
      }
      assert.equal(s.phase,'won')
      assert.ok(s.winner!==null)
      return [s.winner,s.turn,s.stats,s.cuts,s.actors]
    }
    assert.deepEqual(match(),match())
  }
})
test('the computer finds a way through cover without changing the board while planning',()=>{
  for(const seed of [78,109]){
    const s=duel(seed)
    let moved=false
    while(s.turn<=16 && s.phase!=='won'){
      const before=JSON.stringify([s.actors,s.cuts,s.aims,s.turn,s.stats])
      const {target,route}=strategy(s)
      assert.equal(JSON.stringify([s.actors,s.cuts,s.aims,s.turn,s.stats]),before)
      moved||=route.length>0
      for(const [dir,jump] of route)step(s,dir,jump)
      setAim(s,target.angle,target.power,target.dir)
      assert.ok(fire(s));resolve(s)
    }
    assert.ok(moved)
    assert.equal(s.phase,'won')
  }
})
