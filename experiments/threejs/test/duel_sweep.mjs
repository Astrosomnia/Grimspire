// Manual comparison on both initiative orders, independent of rendering.
// node test/duel_sweep.mjs [number of seeds] [second-player bonus]
import {duel,step,fire,setAim,strategy,SECOND_BONUS} from '../duel.mjs'
import {blocked} from '../motion.mjs'
import assert from 'node:assert/strict'
const count=Number(process.argv[2]??120)
const bonus=Number(process.argv[3]??SECOND_BONUS)
const results={bonus,first:0,second:0,draw:0,turns:0,unfinished:[]}
for(let seed=0;seed<count;seed++)for(const first of [0,1]){
  const s=duel(seed,first)
  s.actors[1-first].hp=100+bonus
  for(let round=1;round<=16 && s.phase!=='won';round++){
    const {target,route}=strategy(s)
    for(const [dir,jump] of route)step(s,dir,jump)
    setAim(s,target.angle,target.power,target.dir)
    assert.ok(fire(s),'failed to fire on '+seed)
    for(let t=0;t<1500 && !['won','play'].includes(s.phase);t++)step(s)
    assert.ok(['play','won'].includes(s.phase),'stuck on '+seed)
    for(const a of s.actors)if(!a.dead)assert.ok(!blocked(s.field,a.x,a.y))
    s.events.length=0
  }
  if(s.phase==='won'){
    results[s.winner<0?'draw':s.winner===first?'first':'second']++
    results.turns+=s.turn
  }else results.unfinished.push({seed,first})
}
console.log(JSON.stringify(results))
