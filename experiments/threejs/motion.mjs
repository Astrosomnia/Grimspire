// World-space collision, independent of Three, device pixels and art.
import clip from 'polygon-clipping'
import {W, TOP, clamp, random, parts} from './arena.mjs'

export const STEP=1/120, HEIGHT=45, HALF=8
const STEP_HEIGHT=12
// Rasterise vertical spans once, to the nearest world unit. Concave shapes and
// holes use an even-odd fill. A moving body tests every column across its width.
export function compile(arena) {
  const field=Array.from({length:W},()=>[])
  for (const t of arena.terrain) for (const rings of parts(t)) {
    for(let i=Math.max(0,t.left);i<t.right;i++){
      const x=i+.5, hits=[]
      for(const ring of rings)for(let j=0,k=ring.length-1;j<ring.length;k=j++){
        const a=ring[j], b=ring[k]
        if((a[0]>x)!==(b[0]>x))hits.push(Math.round(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])))
      }
      hits.sort((a,b)=>a-b)
      for(let n=0;n<hits.length;n+=2)if(hits[n+1]>hits[n])field[i].push(hits[n],hits[n+1])
    }
  }
  return field
}
export function blocked(field,x,y){
  const mid=Math.round(x)
  if(mid<HALF || mid>W-HALF || y+HEIGHT>TOP-4)return true
  for(let dx=-HALF;dx<HALF;dx++){
    const spans=field[mid+dx], inset=Math.max(0,Math.abs(dx+.5)-5.5)
    for(let i=0;i<spans.length;i+=2){
      if(spans[i]<y+HEIGHT-inset && spans[i+1]>y+inset)return true
    }
  }
  return false
}
function body({team,x,y}){
  return {team,x,y,face:team?-1:1,vx:0,vy:0,grounded:true,boost:true,grace:10,
    buffer:0,climb:STEP_HEIGHT,walk:0,kick:0,land:0,respawn:0}
}
export function trial(arena){
  return {arena,field:compile(arena),actors:arena.starts.map(body),active:0,step:0,cuts:[],events:[]}
}
function emit(s,kind,p){s.events.push({kind,x:p.x,y:p.y,team:p.team})}
export function recover(s,id){
  const start=s.arena.starts[id]
  const {field}=s
  // A destroyed spawn must not produce an endless sequence of falls.
  let best=Infinity, destination
  for(let x=HALF;x<=W-HALF;x++){
    const dx=x-start.x
    if(dx*dx>best)continue
    const col=field[x]
    for(let j=1;j<col.length;j+=2){
      const y=col[j],score=dx*dx+(y-start.y)**2
      if(y>5 && score<best && !blocked(field,x,y) && !s.actors.some((a,i)=>i!==id && !a.respawn && Math.abs(a.x-x)<24 && Math.abs(a.y-y)<HEIGHT)){
        destination={x,y,team:start.team};best=score
      }
    }
  }
  if(!destination){s.events.push({kind:'empty'});return}
  const a=s.actors[id]=body(destination)
  emit(s,'restore',a)
}
function approach(v,target,rate){return v+clamp(target-v,-rate,rate)}
function advance(s,a,id,dir,jump){
  if(a.dead)return
  if(a.respawn){if(!--a.respawn)recover(s,id);return}
  const field=s.field
  const hit=(x,y)=>blocked(field,x,y)
  if(a.grounded && !hit(a.x,a.y-1)){a.grounded=false;a.grace=0}
  a.kick=Math.max(0,a.kick-1)
  a.land=Math.max(0,a.land-1)
  a.buffer=jump?12:Math.max(0,a.buffer-1)
  if(dir)a.face=dir
  // A thrown body keeps its momentum until it lands. Ordinary walk and
  // jump acceleration stays the same in the sandbox and the duel.
  if(a.thrown&&!a.grounded)a.vx=approach(a.vx,0,.43)
  else{a.thrown=false;a.vx=approach(a.vx,dir*198,a.grounded?23:12)}
  if(a.buffer && (a.grace || a.boost) && !hit(a.x,a.y+2)){
    const boost=!a.grace
    if(boost)a.boost=false
    a.vy=boost?398:428
    a.grounded=false;a.grace=0;a.buffer=0;a.kick=boost?20:10
    emit(s,boost?'boost':'jump',a)
  }
  const before=a.x, horizontal=a.vx*STEP
  const slices=Math.max(1,Math.ceil(Math.abs(horizontal)))
  for(let j=0;j<slices;j++){
    const tx=a.x+horizontal/slices
    let ty=a.y
    if(hit(tx,ty)){
      if(!a.grounded){a.vx=0;break}
      // A short step is traversable, a wall stays a wall. Check the ceiling
      // throughout the climb and cap compound rises on near-vertical rock.
      let rise=0
      while(rise<a.climb && hit(tx,ty+rise) && !hit(a.x,ty+rise+1))rise++
      if(hit(tx,ty+rise)){a.vx=0;break}
      ty+=rise;a.climb-=rise
    }
    a.x=tx;a.y=ty
    a.climb=Math.min(STEP_HEIGHT,a.climb+Math.abs(horizontal/slices)*2.6)
    if(a.grounded&&!hit(a.x,a.y-1)){
      let down=1
      while(down<=STEP_HEIGHT && !hit(a.x,a.y-down-1))down++
      if(down<=STEP_HEIGHT)a.y-=down
      else a.grounded=false
    }
  }
  if(a.grounded){
    a.walk+=Math.abs(a.x-before)
    a.grace=10
    if(a.x===before)a.climb=STEP_HEIGHT
    return
  }
  a.grace=Math.max(0,a.grace-1)
  a.vy=Math.max(a.vy-900*STEP,-690)
  const dy=a.vy*STEP, steps=Math.ceil(Math.abs(dy))
  for(let j=0;j<steps;j++){
    if(!hit(a.x,a.y+dy/steps)){a.y+=dy/steps;continue}
    if(a.vy<0){
      a.y=Math.floor(a.y+1e-8)
      a.grounded=a.boost=true;a.grace=10;a.climb=STEP_HEIGHT
      if(a.vy< -135){a.land=13;emit(s,'land',a)}
    }
    a.vy=0;break
  }
  if(a.y<=0){
    a.y=0;a.vx=a.vy=0
    if(s.duel){a.hp=0;a.dead=true}
    else a.respawn=66
    emit(s,'splash',a)
  }
}
export function tick(s,axis=0,jump=false){
  s.step++
  s.actors.forEach((a,i)=>advance(s,a,i,i===s.active?Math.sign(axis):0,jump && i===s.active))
}

// A test cut is a local world edit. Keep the original contour for texture
// projection and store the surviving polygons, including holes, on the piece.
const teeth=[[1024,0],[1004,200],[946,392],[851,569],[724,724],[569,851],[392,946],[200,1004]]
function fracture(x,y,radius,seed){
  const r=random(seed), points=[]
  for(let i=0;i<4;i++)for(const [a,b] of teeth){
    const scale=(radius+r.int(-4,4))/1024
    const dx=Math.round(a*scale),dy=Math.round(b*scale)
    points.push([x+[dx,-dy,-dx,dy][i],y+[dy,dx,-dy,-dx][i]])
  }
  return points
}
function area(mp){
  let sum=0
  for(const polygon of mp)polygon.forEach((ring,k)=>{
    let v=0
    for(let j=0,i=ring.length-1;j<ring.length;i=j++)v+=ring[j][0]*ring[i][1]-ring[i][0]*ring[j][1]
    sum+=(k?-1:1)*Math.abs(v)*.5
  })
  return sum
}
export const RADIUS=61
export function breach(s,px,py){
  const x=Math.round(px),y=Math.round(py),r=RADIUS+5
  if(!Number.isFinite(x+y)||x<0||x>W||y<0||y>TOP)return false
  const ring=fracture(x,y,RADIUS,s.arena.seed^Math.imul(x,13)^Math.imul(y,71))
  const edits=[]
  for(const t of s.arena.terrain){
    if(x+r<t.left||x-r>t.right||y+r<t.low||y-r>t.high)continue
    const before=parts(t)
    if(!before.length)continue
    // Clear small chips instead of leaving floating slivers of collision.
    const after=clip.difference(before,[ring]).filter(p=>area([p])>96)
    if(area(before)-area(after)>.01)edits.push([t,after])
  }
  if(!edits.length)return false
  for(const [t,after] of edits)t.parts=after
  s.cuts.push({ring,x,y})
  s.field=compile(s.arena)
  emit(s,'break',{x,y,team:x>W/2?1:0})
  return true
}
