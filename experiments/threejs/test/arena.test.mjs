import {test} from 'node:test'
import assert from 'node:assert/strict'
import {W, MAX_SEED, canStand, families, generate} from '../arena.mjs'

const points = a=>a.terrain.map(t=>t.poly)
test('same coordinates and starts after changing seed, including seed zero and uint32 limit',()=>{
  for(const s of [0, 1, 17, 147, 2026, MAX_SEED]){
    const a=generate(s)
    assert.notDeepEqual(points(generate((s^1)>>>0)), points(a))
    assert.deepEqual(generate(s), a)
  }
  for (const s of [-1,NaN,1.5,MAX_SEED+1]) assert.throws(()=>generate(s),RangeError)
})

test('1,000 distinct worlds with four supported starts each',()=>{
  const seen=new Set(), types=new Set()
  for(let s=0;s<1000;s++){
    const arena=generate(s)
    types.add(arena.family)
    seen.add(JSON.stringify(points(arena)))
    assert.deepEqual(arena.starts.map(p=>p.team),[0,0,1,1])
    for (const {x,y,team} of arena.starts){
      assert.ok(canStand(arena,x,y),'bad spawn on '+s)
      assert.ok(team?x>W/2:x<W/2)
      assert.ok(arena.starts.every(p=>p.x===x?p.y===y:Math.abs(p.x-x)>35))
    }
    for(const t of arena.terrain) {
      assert.ok(t.left>=0 && t.right<=W && t.high<=574)
      assert.ok(t.poly.every(pt=>pt.every(Number.isInteger)))
      const area2=t.poly.reduce((acc,p,j)=>{
        const q=t.poly[(j+1)%t.poly.length]
        return acc+p[0]*q[1]-p[1]*q[0]
      },0)
      assert.ok(Math.abs(area2)>500)
    }
  }
  assert.equal(seen.size,1000)
  assert.equal(types.size,families.length)
})
