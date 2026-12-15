// All distances are in world units. Y increases upwards. Water is at zero.
// This module deliberately has no DOM, artwork, renderer or wall-clock dependencies.
export const W = 1800, TOP = 764, DEEP = 136
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
export const families = ['Aqueduct', 'Gorge', 'Crown', 'Skerries', 'Descent']
export const MAX_SEED = 0xffffffff

export function random(seed) {
  let state = seed >>> 0
  const r = () => {
    let x = state = (state + 0x6d2b79f5) >>> 0
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
  r.int = (min, max) => min + Math.floor(r() * (max - min + 1))
  r.pick = arr => arr[r.int(0, arr.length - 1)]
  return r
}

// Fixed polygon edges are also the future collision boundary. Never sample pixels
// from the artwork. At a vertex the half-open interval counts each edge once.
export function inside(poly,x,y) {
  let hit = false
  for (let i=0,j=poly.length-1; i<poly.length; j=i++) {
    const [a,b] = poly[i], [c,d] = poly[j]
    if ((b>y)!==(d>y) && x < a+(c-a)*(y-b)/(d-b)) hit=!hit
  }
  return hit
}
export const parts = t => t.parts ?? [[t.poly]]
export const solid = (arena,x,y) => arena.terrain.some(t => x>=t.left && x<=t.right && y<=t.high && y>=t.low && parts(t).some(([outer,...holes])=>inside(outer,x,y)&&!holes.some(r=>inside(r,x,y))))

export function canStand(arena,x,y) {
  if (y < 10 || x < 15 || x > W-15) return false
  for (const dx of [-12,0,12]) {
    if (!solid(arena,x+dx,y-1)) return false
    for (let dy=1;dy<52;dy+=5) if (solid(arena,x+dx,y+dy)) return false
  }
  return true
}

export function generate(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > MAX_SEED) throw new RangeError('Invalid seed')
  const r=random(seed), type=r.int(0,4), flip=r()<.5
  const n=r.int(13,17), edges=[0]
  for(let i=1;i<n;i++) edges.push(Math.round(W*i/n)+r.int(-15,15))
  edges.push(W)
  const profile=[
    [95,140,60,65,40,95,65,115,100],
    [265,230,155,85,20,35,105,175,255],
    [90,55,85,165,270,225,115,70,85],
    [150,80,110,60,90,110,110,70,125],
    [300,260,195,180,125,95,110,50,70]
  ][type]
  const shift=r.int(-1,1), holes=new Set()
  if (type===0) holes.add((n>>1)+shift)
  if (type===1 && r()<.85) holes.add((n>>1)+shift)
  if (type===2) holes.add(r.pick([3,n-4]))
  if (type===3) for(let k=r.int(2,3);k<n-2;k+=r.int(2,4)) holes.add(k)
  if (type===4 && r()<.75) holes.add(r.int(3,n-4))
  const ground=[]
  for(let i=0;i<n;i++){
    const t=clamp(((flip?n-i-.5:i+.5)+shift*.42)*8/n,0,7.999)
    const h=profile[t|0]+(t%1)*(profile[(t|0)+1]-profile[t|0])
    ground.push(holes.has(i)?0:clamp(Math.round((h+r.int(-41,41))/6)*6,30,330))
  }
  const terrain=[], starts=[], sites=[], roofs=ground.slice(), galleries=[]
  function add(kind,poly,extra={}) {
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1])
    const t={kind,poly,left:Math.min(...xs),right:Math.max(...xs),low:Math.min(...ys),high:Math.max(...ys),...extra}
    terrain.push(t)
    return t
  }
  // Leave a flat shoulder in each bay for spawning. Mix bevels, cliffs, slopes
  // and eroded surfaces. Keep the same points for geometry and simulation.
  for(let i=0;i<n;){
    if (!ground[i]) {i++;continue}
    const first=i, top=[]
    while(i<n && ground[i]){
      const h=ground[i], x=edges[i], b=edges[i+1], m=Math.round((x+b)/2)
      if(i===first) top.push([x,h-r.int(12,26)])
      const dx=r.int(19,27)
      top.push([m-dx,h],[m+dx,h])
      if(ground[i+1]){
        const next=ground[i+1], d=next-h
        if (Math.abs(d)>35 && r()<.54) {
          const s=r.int(3,9)
          top.push([b-s,h],[b+s,next])
        } else top.push([b,Math.round(h+d*.5)+r.int(-7,6)])
      } else top.push([b,h-r.int(9,22)])
      sites.push({i,x:m,y:h})
      i++
    }
    add('rock',[...top,[edges[i],-50],[edges[first],-50]],{top,first,end:i})
  }
  // A span can bridge a water gap but it must bear on land at both ends.
  function gallery(i,end,level=1) {
    const a=edges[i],b=edges[end]
    const max=Math.max(...roofs.slice(i,end))
    const h=max+r.int(128,170)
    const y=Math.round(h/4)*4
    if(y>574) return
    const cuts=edges.slice(i,end+1),rise=r.int(33,52)
    const poly=[[a,y],[b,y]]
    const vaults=[]
    for(let k=end-1;k>=i;k--){
      const l=edges[k],rr=edges[k+1]
      const depth=18
      // Rib profile in integer coordinates, from spring to pointed apex.
      const u=[0,.034,.116,.248,.5,.752,.884,.966,1],v=[0,.32,.55,.76,1,.76,.55,.32,0]
      const arc=u.map((f,j)=>[l+Math.round(f*(rr-l)),y-depth-Math.round((1-v[j])*rise)])
      poly.push(...arc.slice().reverse().slice(k===end-1?0:1))
      vaults.push(arc)
      roofs[k]=y
      sites.push({i:k,x:Math.round((l+rr)/2),y})
    }
    const g=add('gallery',poly,{cuts,y,vaults,level,first:i,end})
    galleries.push(g)
    return g
  }
  let i=r.int(0,1)
  while (i<n) {
    if (!ground[i]){i++;continue}
    let len=type===0?r.int(3,6):type===3?r.int(1,2):r.int(1,4)
    let e=Math.min(i+len,n)
    if(!ground[e-1]) e--
    if(e>i){
      const g=gallery(i,e)
      if(g && e-i>=2 && r()<(type===0?.35:.57)){
        const lo=r.int(i,e-2)
        let hi=r.int(lo+1,e)
        if(!ground[lo]) { if(hi-lo>1) gallery(lo+1,hi,2) }
        else gallery(lo,hi,2)
      }
    }
    i=Math.max(i+1,e)+r.int(1,type===0?1:3)
  }
  // Stair treads are real surfaces; keep the underside open.
  for(const g of galleries){
    const left=g.first-1, right=g.end
    const choices=[left,right].filter(k=>ground[k] && roofs[k]===ground[k] &&
      g.y-ground[k]>=36 && g.y-ground[k]<=173)
    if(!choices.length || g.level===2 || r()<.32) continue
    const k=r.pick(choices), dir=k===left?1:-1
    const x=dir>0?g.left:g.right,y=ground[k], rise=g.y-y
    const span=Math.abs(edges[k+1]-edges[k])-10
    const count=Math.ceil(rise/11), points=[]
    for(let j=0;j<count;j++){
      const tx=x-dir*Math.round(span*(1-j/count))
      points.push([tx,y+Math.round(j*rise/count)],[tx,y+Math.round((j+1)*rise/count)])
    }
    points.push([x,g.y],[x,g.y-16],[x-dir*span,y-12])
    add('stairs',points,{count})
    roofs[k]=g.y
  }
  const result={seed,type,family:families[type],ground,edges,terrain,starts}
  // Pick two starts per squad. Prefer one open roof and one lower position.
  for (const team of [0,1]){
    const side=sites.filter(p=>(team?p.x>W*.56:p.x<W*.44) && canStand(result,p.x,p.y))
    const outside = side.filter(p=>team?p.x>W*.7:p.x<W*.3)
    const pick=(pool,score)=>pool.map(p=>({...p,score:score(p)+r.int(0,90)})).sort((a,b)=>b.score-a.score)[0]
    const a=pick(outside.length?outside:side,p=>p.y)
    const b=pick(side.filter(p=>p.i!==a.i),p=>Math.abs(a.x-p.x)*.36+Math.abs(p.y-a.y)*.6)
    for(const {x,y} of [a,b]) starts.push({team,x,y})
  }
  const names=random(seed^0x8bc0ee5)
  const district=names.pick(['Vesper','Mourning','Harrow','Gloam','Cinder','Orison','Pall','Sable','Mercy','Ashen','Martyr’s','Veil','Ember','Tithe','Evensong','Vigil'])
  const zone=names.pick([['Arcade','Passage','Crossing','Causeway'],['Rift','Approach','Cut','Hollow'],['Heights','Rise','Crown','Bastion'],['Reach','Straits','Shallows','Isles'],['Steps','Incline','Fall','Descent']][type])
  result.name=district+' '+zone
  return result
}
