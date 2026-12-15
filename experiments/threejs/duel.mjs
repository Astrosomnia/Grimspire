// A local match shares all its movement and terrain rules with Traversal.
// Every input and shot is expressed in world units, independent of the display.
import {generate,clamp,random,W} from './arena.mjs'
import {trial,STEP,tick,breach} from './motion.mjs'

export const TEAMS=['Ash Legion','Neon Choir'], STRIDE=380
export const GRACE=72, SECOND_BONUS=10
// Degree lookup, scaled by 100000. Aim is quantised once at input.
const sin=[0,1745,3490,5234,6976,8716,10453,12187,13917,15643,17365,19081,20791,22495,24192,25882,27564,29237,30902,32557,34202,35837,37461,39073,40674,42262,43837,45399,46947,48481,50000,51504,52992,54464,55919,57358,58779,60182,61566,62932,64279,65606,66913,68200,69466,70711,71934,73135,74314,75471,76604,77715,78801,79864,80902,81915,82904,83867,84805,85717,86603,87462,88295,89101,89879,90631,91355,92050,92718,93358,93969,94552,95106,95630,96126,96593,97030,97437,97815,98163,98481,98769,99027,99255,99452,99619,99756,99863,99939,99985,100000]
export const vector=({angle,dir})=>[dir*sin[90-Math.abs(angle)]/100000,Math.sign(angle)*sin[Math.abs(angle)]/100000]
export const active=s=>s.actors[s.active]
export const aim=s=>s.aims[s.active]
export function duel(seed,first=0){
  const arena=generate(seed)
  const s=trial(arena)
  s.actors=[s.actors[0],s.actors[2]]
  for(const a of s.actors)Object.assign(a,{hp:a.team===first?100:100+SECOND_BONUS,dead:false,thrown:false})
  arena.actors=s.actors;arena.cuts=s.cuts
  return Object.assign(s,{duel:true,active:first,first,turn:1,phase:'play',left:STRIDE,wait:0,
    winner:null,aims:[{angle:33,power:81,dir:1},{angle:33,power:81,dir:-1}],
    stats:[0,1].map(()=>({shots:0,hits:0,damage:0})), orb:null,last:null,reason:''})
}
function event(s,kind,pos,team=s.active,more={}){
  s.events.push({kind,team,x:pos.x,y:pos.y,...more})
}
export function setAim(s,angle,power,dir=aim(s).dir){
  if(s.phase!=='play'||!Number.isFinite(angle+power+dir))return
  Object.assign(aim(s),{angle:clamp(Math.round(angle),-85,90),power:clamp(Math.round(power),10,100),dir:dir<0?-1:1})
}
export const ready=s=>s.phase==='play'&&active(s).grounded&&!active(s).dead
function spawn(a,input){
  const [dx,dy]=vector(input), v=input.power*10.6
  return {x:a.x,y:a.y+29,vx:dx*v,vy:dy*v,age:0,team:a.team}
}
function contact(s,o){
  if(o.x<0||o.x>=W)return 'wide'
  if(o.y<=0)return 'water'
  const c=s.field[Math.floor(o.x)]
  for(let i=0;i<c.length;i+=2)if(o.y>=c[i]&&o.y<=c[i+1])return 'stone'
  for(const a of s.actors){
    if(a.dead||a.team===o.team&&o.age<14)continue
    if(Math.abs(o.x-a.x)<=12&&Math.abs(o.y-a.y-23)<=26)return 'body'
  }
}
function advance(s,o){
  o.age++
  o.vy-=620*STEP
  const n=Math.ceil(Math.max(Math.abs(o.vx),Math.abs(o.vy))*STEP/1.7)||1
  for(let i=0;i<n;i++){
    o.x+=o.vx*STEP/n;o.y+=o.vy*STEP/n
    const hit=contact(s,o)
    if(hit)return hit
  }
  if(o.age>600)return 'wide'
}
// The visible guide uses exactly the same integration as a live pulse.
export function castPath(s,input=aim(s),limit=601,sample=4){
  const o=spawn(active(s),input), points=[]
  let hit
  while(!hit&&o.age<limit){
    hit=advance(s,o)
    if(sample && (!(o.age%sample)||hit))points.push([o.x,o.y])
  }
  return {x:o.x,y:o.y,hit,points,age:o.age}
}
export function fire(s){
  if(!ready(s))return false
  const a=active(s)
  a.face=aim(s).dir;a.vx=0;a.buffer=0
  s.orb=spawn(a,aim(s))
  s.stats[s.active].shots++;s.phase='flight';s.last=null;s.reason=''
  event(s,'launch',s.orb)
  return true
}
const distance=(o,a)=>Math.sqrt((o.x-a.x)*(o.x-a.x)+(o.y-a.y-22)*(o.y-a.y-22))
function impact(s,hit){
  const o=s.orb
  s.orb=null;s.last={x:o.x,y:o.y,hit,team:s.active}
  s.phase='settle';s.wait=0
  if(hit==='wide'){s.reason='Miss';event(s,'miss',o);return}
  if(hit==='water'){s.reason='Lost to the flood';event(s,'splash',o);return}
  const cut=breach(s,o.x,o.y)
  if(!cut)event(s,'break',o)
  const burst=s.events[s.events.length-1]
  burst.team=o.team
  s.reason=cut?'Stone breached':'Miss'
  for(const a of s.actors){
    const d=distance(o,a)
    if(d>121||a.dead)continue
    const impulse=Math.min(1,(122-d)/96)
    const dmg=Math.max(1,Math.round(54*impulse))
    const lost=Math.min(a.hp,dmg)
    a.hp-=lost
    const other=a.team!==o.team
    if(other){
      const stats=s.stats[s.active]
      stats.hits++;stats.damage+=lost
      s.reason=(hit==='body'?'Direct hit':'Shockwave')+'  −'+lost
    }else s.reason='Backlash  −'+lost
    event(s,'hurt',a,a.team,{lost})
    if(!a.hp){a.dead=true;event(s,'out',a,a.team);continue}
    a.vx=(Math.sign(a.x-o.x)||Math.sign(o.vx)||1)*impulse*208
    a.vy=125+impulse*178
    a.thrown=true;a.grounded=false;a.grace=a.buffer=0;a.land=0
  }
}
function end(s){
  const alive=s.actors.filter(a=>!a.dead)
  s.phase='won';s.winner=alive.length?alive[0].team:-1
  event(s,'end',active(s),s.winner)
}
function handoff(s){
  if(s.actors.some(a=>a.dead)){end(s);return}
  s.active=1-s.active;s.left=STRIDE;s.turn++;s.phase='play';s.wait=0
  const a=active(s)
  aim(s).dir=Math.sign(s.actors[1-s.active].x-a.x)||a.face
  a.face=aim(s).dir;a.buffer=0
  event(s,'turn',a)
}
export function step(s,dir=0,jump=false){
  if(s.phase==='won')return
  const a=active(s),x=a.x
  if(s.phase==='flight'){
    s.step++
    const hit=advance(s,s.orb)
    if(hit)impact(s,hit)
    return
  }
  if(s.phase==='play'){
    tick(s,s.left>0?dir:0,jump)
    s.left=Math.max(0,s.left-Math.abs(a.x-x))
    if(s.actors.some(t=>t.dead)){s.reason='Claimed by the flood';s.phase='settle';s.wait=0}
    return
  }
  tick(s)
  s.wait++
  if(s.actors.some(t=>t.dead&&t.y===0))s.reason='Claimed by the flood'
  if(s.wait>=GRACE && s.actors.every(t=>t.dead||t.grounded&&Math.abs(t.vx)<.001))handoff(s)
}

// The computer plays by the same rules. It can see the current geometry,
// but has imprecise aim. When boxed in, it tries to open a route.
export function plan(s){
  const a=active(s),enemy=s.actors[1-s.active]
  const r=random(s.arena.seed^Math.imul(s.turn,123457))
  const dir=Math.sign(enemy.x-a.x)||1
  let best
  for(let angle=-68;angle<=86;angle+=3){
    for(let power=15;power<=100;power+=5){
      const o=castPath(s,{angle,power,dir},601,0)
      if(o.hit==='wide')continue
      const d=distance(o,enemy),self=distance(o,a)
      const score=d+(o.hit==='water'?300:0)+Math.max(0,123-self)*3+o.age*.04+r()*16
      if(!best||best.score>score)best={score,angle,power,dir}
    }
  }
  if(!best)return {angle:36,dir,power:75}
  const spread=s.stats[s.active].shots%3===2?1:3
  return {angle:clamp(best.angle+r.int(-spread,spread),-85,90),power:clamp(best.power+r.int(-spread,spread),10,100),dir}
}

// Look for safe repositioning only if a shot from here looks unpromising.
// A preview gets its own bodies and event list. It shares read-only terrain,
// and executes the exact same fixed steps as the live turn.
export function strategy(s){
  function evaluate(state,route){
    const target=plan(state)
    const o=castPath(state,target,601,0)
    const enemy=state.actors[1-state.active],a=active(state)
    const risk=Math.max(0,124-distance(o,a))
    const miss=(o.hit==='water'||o.hit==='wide')?240:0
    const score=distance(o,enemy)+risk*4+miss+route.length*.08
    return {target,route,score}
  }
  let best=evaluate(s,[])
  if(best.score<140)return best
  const forward=Math.sign(s.actors[1-s.active].x-active(s).x)||1
  for(const [dir,pace,leap] of [[forward,48,false],[forward,110,true],[-forward,53,false],[forward,183,true],[-forward,99,true]]){
    const test={...s,events:[],actors:s.actors.map(a=>({...a}))}
    const route=[]
    for(let i=0;i<320;i++){
      const axis=i<pace?dir:0,jump=leap&&(i===4||i===56)
      step(test,axis,jump);route.push([axis,jump])
      if(test.phase!=='play'||(!axis&&active(test).grounded&&active(test).vx===0))break
    }
    const a=active(test)
    if(!ready(test)||Math.abs(a.x-active(s).x)<24&&a.y===active(s).y)continue
    const alt=evaluate(test,route)
    if(alt.score<best.score-16)best=alt
    if(best.score<90)break
  }
  return best
}
