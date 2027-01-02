/* ==== GRIMSPIRE 2.0: the Risen ==== The Ascent's enemies, for real: drowned, armoured, lit like everyone else.
   1. numbers and the two new kinds  2. the rush  3. deaths and arrivals  4. pixel puppets  5. drawing  6. tags
   Sim code here is seeded like the rest (rnd / Math.random inside the sim); draw code uses RR(), v2h and time only. */
const RISEN={col:'#ff7a4a',rgb:[255,108,54],
  pavise:{hp:60,light:.8,
    front:.4,        // share of a blast's damage that gets round the door
    brace:.31,       // share of its shove (a plain Mortar shell slides them back; Concussion floors them)
    hard:22,hits:3,  // a hit this hard cracks the door; this many cracks and it's gone
    bash:10,push:255,lift:-125, // the shove: damage, sideways and upward speed
    sp:.72,run:1.4, // rush speed and time against a Peon's
    tuck:2,near:92,free:62}, // Peons that walk behind it, how near they must start, and how near their prey is when they break out
  pontifex:{hp:45,light:1,sp:.9,run:1.1, // the bridge-builder: lays a girder where the others can't get across
    hit:8,push:150,look:260, // what its hammer does; how far it can throw a girder
    gap:164,lost:14,worth:2.2,think:16,most:14}, // the widest gap one girder and a jump can beat; what being stuck counts as, in seconds; what a short cut has to save between them; how many it tries; when it stops
  thurifer:{hp:30,light:1.6,sp:1.3,run:.85,
    fuse:.3,r:34,dmg:28,shove:.5,fires:4,cap:6}}; // the censer: a beat before it bursts, radius, damage, fires spilled, most bursts in one turn
Object.assign(GT_FOES,{
  pavise:{name:'Pavise',hp:RISEN.pavise.hp,light:RISEN.pavise.light,dmgK:.45,more:{bh:30,sh:0,shA:0,shT:-9,shC:0}},
  pontifex:{name:'Pontifex',hp:RISEN.pontifex.hp,light:RISEN.pontifex.light,dmgK:.45},
  thurifer:{name:'Thurifer',hp:RISEN.thurifer.hp,light:RISEN.thurifer.light,dmgK:.45}});
GT_FOES.prior.more={bh:33,bw:2};
/* Who turns up. HP and one rush's worth of melee, against 1.0 in brackets:
   Purge 1: 260 HP, 48 + one censer (270, 60) · Purge 2: 320, 46 (300, 48) · Purge 3: 310, 34 + censer (300, 48)
   Hunt 2: 320, 22 (300, 24) · Hunt 3: 310, 10 + censer (300, 24) · Tide 2: 210, 34 (190, 36) · Tide 3: 200, 22 + censer (190, 36) · Boss escort: 170, 22 (150, 24) */
// floor 4 is floor 3 with one more Peon (27 Dec, when the climb went to five floors)
const fourth=(st,F)=>st>=4?F.concat('peon'):F;
GT_FIGHTS.purge.foes=st=>fourth(st,st<=1?['peon','acolyte','peon','peon','thurifer','peon']:st===2?['peon','acolyte','pavise','peon','acolyte','pontifex']:['peon','acolyte','pavise','pontifex','acolyte','thurifer']);
GT_FIGHTS.hunt.foes=st=>fourth(st,st<=2?['prior','peon','acolyte','pavise']:['prior','thurifer','acolyte','pavise']);
GT_FIGHTS.hunt.waves={every:2,foes:[['peon','peon'],['thurifer','pontifex'],['pavise','peon']]};
GT_FIGHTS.tide.foes=st=>fourth(st,st<=2?['peon','acolyte','pavise','pontifex']:['pontifex','acolyte','pavise','thurifer']);
GT_FIGHTS.tide.waves={every:2,foes:[['peon','acolyte'],['thurifer','acolyte']]};
GT_FIGHTS.boss.foes=()=>['warden','peon','pavise','acolyte'];
const GT_CENSER=Object.assign({},WP.frag,{id:'gtcenser',name:'Censer',r:RISEN.thurifer.r,dmg:RISEN.thurifer.dmg});

function risenRusher(o){return o.gk==='peon'||o.gk==='pavise'||o.gk==='thurifer'||o.gk==='pontifex'||o.gk==='penitent'}
// a wave list can hold several waves, taken in turn
function risenWave(L){const F=L.waves.foes;return Array.isArray(F[0])?F[Math.max(0,Math.floor(GT.myTurns/L.waves.every)-1)%F.length]:F}

/* ---- the Pavise's door ----
   It covers the front while the bearer has their feet under them. Thrown, floored, climbing, swimming or Staggered, it covers nothing. */
function risenDoor(t){return t.gk==='pavise'&&t.sh<RISEN.pavise.hits&&t.alive&&!t.air&&!t.knocked&&!t.skid&&!(t.down>0)&&!t.wet&&!t.stag&&!t.gtClimb&&!t.rapt}
// does the door stop something travelling this way?
function risenGuard(t,dx,dy){if(t.gk==='penitent')return trHard(t)&&!trSteep(dx,dy);return risenDoor(t)&&dx*t.face<0&&Math.abs(dy)<=Math.abs(dx)*1.2}
// a blast in front of the door: the share that gets round it. Above, behind or under their feet: all of it
function risenBlast(t,x,y,d,R,dmg){if(t.gk==='penitent')return trBlast(t,x,y);if(t.gk!=='pavise'||!risenDoor(t))return 1;const ex=(x-t.x)*t.face,up=t.y-12-y;if(ex<2||up>ex*1.1+6)return 1;
  if(d<R&&dmg*(1-.55*Math.pow(d/R,1.3))>=RISEN.pavise.hard)risenCrack(t);return RISEN.pavise.front}
// a slug, pellet or beam on the door. One volley can crack it once
function risenClang(r,dx,dy,d){const t=r.shield;if(t.gk==='penitent'){trGlance(r,dx,dy,d);return}if(!(time-t.shT<.6)){t.shA=0;t.shC=0}t.shT=time;t.shA+=d;sparks(r.x,r.y,d>15?9:2);risenSfx('door');shake=Math.min(8,shake+(d>15?2.5:.4));
  // a tiny shove, never off an edge
  for(let i=0,s=Math.sign(dx);i<(d>15?3:1);i++){const nx=t.x+s;if(isSolid(nx+s*3,t.y-10)||isSolid(nx,t.y)||!isSolid(nx+s*4,t.y+1))break;t.x=nx}
  if(t.shA>=RISEN.pavise.hard&&!t.shC){t.shC=1;risenCrack(t)}}
function risenCrack(t){t.sh++;const x=t.x+t.face*10,y=t.y-16,gone=t.sh>=RISEN.pavise.hits;
  for(let i=0;i<(gone?22:7);i++)parts.push({k:'debris',x:x+rnd(-4,4),y:y+rnd(-14,12),vx:t.face*rnd(-40,gone?190:110),vy:rnd(-190,-20),life:rnd(.6,1.4),max:1.4,s:rnd(1.4,gone?4:2.6),col:i%3?'#4a423a':'#8f8577'});
  risenSfx(gone?'splinter':'crack');if(!gone)return;shake=Math.min(16,shake+7);texts.push({x:t.x,y:t.y-52,txt:'Door broken',life:1.6,col:BONE,small:true});
  if(typeof roseEvent==='function')roseEvent('shieldbreak',{x,y})}

/* (24 Dec) they stand in formation: a Pavise with its Peons already behind the door, so the floor shows you its puzzle on turn one */
function risenForm(){for(const v of troopers.filter(t=>t.gk==='pavise')){let k=0;for(const p of troopers)if(p.gk==='peon'&&k<RISEN.pavise.tuck&&!p.formed){
    for(let q=16+k*13;q<70;q+=4){const x=v.x-v.face*q,y=stands(x,v.y-24,v.y+24).find(y=>y<sump-14&&bodyClear(Math.round(x),y)&&!troopers.some(o=>o!==p&&o.alive&&Math.abs(o.x-x)<9&&Math.abs(o.y-y)<20));if(y===undefined)continue;p.x=x;p.y=y;p.face=v.face;p.formed=1;k++;break}}}}
/* cut off for good? Three rushes with no way to you and it lets go, sinks, and hauls itself up somewhere that has one (Jarred: it's too easy to lock them out).
   You still win those rushes, and you see it come up before your turn */
const RZSINK={after:3,near:1.1,far:3.4};
function risenSink(e,a){const p=a.p;if(!p.alive||p.hp<=0||p.air||p.wet||p.gtFrost||p.gtSub||p.thief)return;const n=gtNavAt(e.M,p);if(n||gtInReach(p,a.target,GT_RUSH.lunge)){p.gtLost=0;return}
  if((p.gtLost=(p.gtLost||0)+1)<RZSINK.after)return;const L=e.M.N.filter(n=>n.d>RZSINK.near&&n.d<RZSINK.far&&n.y<sump-20&&Math.abs(n.x-W/2)<W/2-30&&!troopers.some(o=>o.alive&&Math.abs(o.x-n.x)<(o.team===GT.me?90:16)&&Math.abs(o.y-n.y)<30));if(!L.length)return;
  const q=L[Math.floor(Math.random()*L.length)];const dig=p.gk==='peon'&&!p.mos;risenGhost(p,dig);if(dig)for(let i=0;i<16;i++)debris(p.x,p.y-4,.8);risenSfx(dig?'splinter':'fall');texts.push({x:p.x,y:p.y-46,txt:p.name+(dig?' digs out of sight':' sinks out of sight'),life:1.8,col:'#ff786a',small:true});
  p.gtLost=0;p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.gin=0;p.sx=undefined;const t=gtPrey(p);if(t)p.face=Math.sign(t.x-p.x)||p.face}
/* ---- the Pontifex ---- (rewritten 30 Dec. Jarred: "let's try and give some AI intelligence where they don't just put bridges randomly; they try to read the scene and either help
   themselves OR their allies. Like if an ally is stuck somewhere, he should build them a bridge. Even proactively. It should always look like there's a plan in place")
   It reads the same map of footholds the rush walks by (gtNavBuild). For everybody in the rush, itself included: where can they get to, and where could they get to you from? A girder goes
   wherever joins the two best. Every one it thinks of is tried on a scrap of the map first, so it never lays one that nobody can use:
     1 somebody has no way to you, and one girder gives them one           "A bridge for Peon II"
     2 nobody's stuck, but a girder would save them real time              "A short cut for the others"
     3 somebody's stuck and it'd take two: it lays the first, and carries on from the end of it next time
   Too far off to throw? It walks to where it can, and lays it when it gets there. One girder a rush. It's an ordinary girder: walk it, or shoot it out from under them.
   Numbers in RISEN.pontifex */
const pontAt=(M,p)=>{let best=null,bd=1e9;const i=Math.round(p.x/GTN.c);for(let k=-1;k<=1;k++)for(const n of M.col[i+k]||[]){const d=Math.abs(n.x-p.x)+Math.abs(n.y-p.y)*1.5;if(Math.abs(n.y-p.y)<13&&d<bd){bd=d;best=n}}return best};
// how long from these footholds to everywhere else. L: the links to follow, D: where to write it
function pontFlow(L,D,seeds){const B=[],push=i=>{const k=Math.floor(D[i]*20);(B[k]||(B[k]=[])).push(i)};for(const[i,d]of seeds)if(d<D[i]){D[i]=d;push(i)}
  for(let k=0;k<B.length&&k<1200;k++){const q=B[k];if(!q)continue;for(let h=0;h<q.length;h++){const i=q[h];if(Math.floor(D[i]*20)!==k)continue;for(const[j,w]of L[i]){const d=D[i]+w;if(d<D[j]-1e-6){D[j]=d;push(j)}}}}return D}
const pontBack=M=>M.N.map(n=>n.r.map(l=>[l[0].i,l[1]])),pontFore=M=>{const L=M.N.map(()=>[]);for(const n of M.N)for(const[a,w,k]of n.r)L[a.i].push([n.i,w,k]);return L};
// room for it: on the map, out of the water, not through anybody, not on top of another, and mostly across open air
function pontFits(g){const c=Math.cos(g.rot),s=Math.sin(g.rot);if(g.x<50||g.x>W-50||g.y<40||g.y+Math.abs(s)*48>sump-8||girders.some(q=>Math.hypot(q.x-g.x,q.y-g.y)<30))return false;
  for(const o of troopers)if(o.alive)for(const up of[4,12,22]){const dx=o.x-g.x,dy=o.y-up-g.y;if(Math.abs(dx*c+dy*s)<52&&Math.abs(-dx*s+dy*c)<8)return false}
  let air=0;for(let k=-4;k<=4;k++)if(!isSolid(Math.round(g.x+c*k*11),Math.round(g.y+s*k*11)))air++;return air>=5}
// try it: put it in the stone, map the footholds round it, take it out again
function pontTry(g){const c=Math.cos(g.rot),s=Math.sin(g.rot),ex=Math.abs(c)*48+Math.abs(s)*5,ey=Math.abs(s)*48+Math.abs(c)*5,was=[];
  for(let y=Math.max(0,g.y-ey|0);y<=Math.min(H-1,g.y+ey|0);y++)for(let x=Math.max(0,g.x-ex|0);x<=Math.min(W-1,g.x+ex|0);x++){const dx=x-g.x,dy=y-g.y;if(Math.abs(dx*c+dy*s)<=48&&Math.abs(-dx*s+dy*c)<=5&&!solid[y*W+x]){solid[y*W+x]=1;was.push(y*W+x)}}
  try{return gtNavBuild(Math.floor((g.x-150)/GTN.c),Math.ceil((g.x+150)/GTN.c))}finally{for(const i of was)solid[i]=0}}
function pontSees(p,g){const y=p.y-26,n=Math.ceil(Math.hypot(g.x-p.x,g.y-y)/8);let k=0;for(let i=2;i<n;i++)if(isSolid(Math.round(p.x+(g.x-p.x)*i/n),Math.round(y+(g.y-y)*i/n)))k++;return k<=n*.4}
function pontPlan(M,wave,p){const Q=RISEN.pontifex,fore=pontFore(M),K=[];
  for(const a of wave){const q=a.p;if(!q.alive||q.hp<=0||q.air||q.wet||q.gtSub||q.thief)continue;const n=pontAt(M,q);if(!n)continue;K.push({q,was:n.d,f:pontFlow(fore,new Float64Array(M.N.length).fill(1e9),[[n.i,0]])})}
  if(!K.length)return null;const cut=k=>k.was>=1e9,cost=k=>Math.min(k.was,Q.lost),stuck=K.filter(cut),tries=[];
  const gain=(i,t)=>{let v=0;for(const k of K){const d=cost(k)-(k.f[i]+t);if(d>0&&(cut(k)||d>.8))v+=d*(cut(k)?2:1)}return v};
  // every edge they can walk to, and what's across from it
  for(const a of M.N){if(!K.some(k=>k.f[a.i]<Q.lost))continue;for(const s of[-1,1]){if(fore[a.i].some(([j,,e])=>e==='w'&&(M.N[j].x-a.x)*s>0))continue;const i=Math.round(a.x/GTN.c);let best=null,far=null;
      for(let k=2;k*GTN.c<=Q.gap*2;k++)for(const b of M.col[i+s*k]||[]){if(b.d>=1e9)continue;const dx=k*GTN.c,dy=b.y-a.y;if(dy<-150||dy>130)continue;
        if(dx<=Q.gap){const v=gain(a.i,b.d+dx/98+Math.abs(dy)/90+.2)-dx/400;if(v>0&&(!best||v>best.v))best={a,b,s,v}}
        else if(stuck.some(k=>k.f[a.i]<Q.lost)&&(!far||dx+Math.abs(dy)<far.w))far={a,b,s,w:dx+Math.abs(dy),half:1,v:2-(dx+Math.abs(dy))/400}}
      if(best)tries.push(best);if(far)tries.push(far)}}
  tries.sort((x,y)=>(x.half||0)-(y.half||0)||y.v-x.v);
  let near=null,away=null,n=0;const R=pontAt(M,p),mine=(K.find(k=>k.q===p)||{}).f;
  for(const t of tries){if(n>=Q.think||t.half&&(near||away))break;const{a,b,s}=t,at=Math.atan2(b.y-a.y,Math.abs(b.x-a.x)),lean=clamp(at,-.8,.7),
      // from their side, from yours, level, or propped against the face in the way
      G=[[a,lean,1],[a,0,1],[b,lean,-1],[a,-.62,1],[a,-.8,1]];const seen=[];
    for(const[o,r,w]of t.half?G.slice(0,2):G){if((r===-.62||r===-.8)&&b.y>a.y-60)continue;const g={x:Math.round(o.x+s*w*42*Math.cos(r)),y:Math.round(o.y+6+w*42*Math.sin(r)),rot:s*r};if(seen.some(q=>Math.abs(q.x-g.x)+Math.abs(q.y-g.y)<8))continue;seen.push(g);if(!pontFits(g))continue;
      const reach=Math.hypot(g.x-p.x,g.y-p.y+26)<=Q.look&&pontSees(p,g);if(!reach&&(t.half||!mine))continue;n++;
      const m=pontTry(g),old=new Map();for(const q of m.N){const o=(M.col[Math.round(q.x/GTN.c)]||[]).find(z=>Math.abs(z.y-q.y)<2);if(o)old.set(q.i,o)}
      if(t.half){// does it at least carry them out over the gap?
        const st=[...old].find(([,o])=>o===a);if(!st)continue;const f=pontFlow(pontFore(m),new Float64Array(m.N.length).fill(1e9),[[st[0],0]]);if(!m.N.some(q=>f[q.i]<1e9&&(q.x-a.x)*s>60&&!old.has(q.i)))continue;
        near={g,half:1,v:t.v,who:stuck.filter(k=>k.f[a.i]<Q.lost).map(k=>k.q),freed:[]};break}
      const d=pontFlow(pontBack(m),new Float64Array(m.N.length).fill(1e9),[...old].filter(([,o])=>o.d<1e9).map(([i,o])=>[i,o.d]));
      let v=0;const freed=[],who=[];for(const k of K){let t2=1e9;for(const[i,o]of old)if(k.f[o.i]+d[i]<t2)t2=k.f[o.i]+d[i];const save=cost(k)-t2;if(cut(k)?t2<1e9:save>.8&&save>k.was*.2){v+=Math.max(save,cut(k)?3:0)*(cut(k)?2:1);who.push(k.q);if(cut(k))freed.push(k.q)}}
      if(!freed.length&&v<Q.worth)continue;const plan={g,v,freed,who};if(reach){if(!near||near.half||v>near.v)near=plan}else if(freed.length&&(!away||v>away.v))away=plan}}
  // it would rather lay the good one now. If the only one that frees somebody is out of reach, it goes there
  if(near&&(near.freed.length||!away))return near;
  if(away&&R&&mine){const go=M.N.filter(q=>mine[q.i]<1e9&&Math.hypot(away.g.x-q.x,away.g.y-q.y+26)<Q.look*.8&&pontSees(q,away.g));if(go.length){go.sort((x,y)=>mine[x.i]-mine[y.i]);return{walk:go[0],...away}}}
  return near}
const pontReady=p=>p.gk==='pontifex'&&p.alive&&p.hp>0&&!p.air&&!p.wet&&!p.gtFrost&&!p.stag&&!p.gtSub&&!(p.down>0);
function pontSay(p,P){const n=P.freed.length?P.freed:P.who,up=Math.abs(P.g.rot)>.45,it=up?'A ramp':'A bridge';if(P.half)return girders.some(q=>q.pont&&Math.hypot(q.x-P.g.x,q.y-P.g.y)<115)?'The bridge goes on':'It starts a bridge';if(!P.freed.length)return n.length===1&&n[0]===p?'It lays itself a short cut':'A short cut for '+(n.length===1?n[0].name:'the others');
  const o=n.filter(q=>q!==p);return!o.length?(up?'It raises its own way up':'It bridges its own way across'):it+' for '+(o.length===1?o[0].name:'the others')}
// late: they've done their running. It'll see to whoever got left behind before your turn
function risenSpan(M,wave,late){if(girders.length>=RISEN.pontifex.most)return false;for(const a of wave){const p=a.p;if(!pontReady(p))continue;const P=pontPlan(M,wave,p);if(!P)continue;
    if(P.walk){if(late)continue;const N=gtNavBuild(),n=pontAt(N,P.walk);if(!n)continue;const D=pontFlow(pontBack(N),new Float64Array(N.N.length).fill(1e9),[[n.i,0]]);
      for(const q of N.N)q.d=D[q.i];for(const q of N.N)for(const[z,w,e]of q.r)if(z.d<1e9&&Math.abs(q.d+w-z.d)<1e-6&&!z.nx&&z!==n){z.nx=q;z.e=e}a.M=N;a.site=1;continue}
    const g=P.g;p.face=Math.sign(g.x-p.x)||p.face;for(const q of P.who)if(q!==p)q.face=Math.sign(g.x-q.x)||q.face;builds.push({x:g.x,y:g.y,rot:g.rot,len:1,t:0,pont:1});Object.assign(S.ev,{st:'span',at:0,focus:p,spun:1,then:late?'next':''});p.gtClaw=time;sfx('assemble');banner('The Pontifex',pontSay(p,P),'#ff786a');return true}
  return false}

/* ---- the rush ---- */
// it squares up to whoever is nearest as the enemy phase starts, and never during your turn
function risenFace(){for(const p of troopers)if(p.alive&&p.gk==='pavise'){const t=gtPrey(p);if(t)p.face=Math.sign(t.x-p.x)||p.face}}
function risenRush(wave){const P=RISEN.pavise;for(const a of wave){const K=RISEN[a.p.gk];if(K){a.sp=K.sp;a.run*=K.run}}
  for(const v of wave)if(v.p.gk==='pavise'&&risenDoor(v.p)){let n=0;
    const L=wave.filter(a=>a.p.gk==='peon'&&!a.tuck&&Math.abs(a.p.x-v.p.x)<P.near&&Math.abs(a.p.y-v.p.y)<26&&(a.p.x-v.p.x)*v.p.face<14).sort((a,b)=>Math.abs(a.p.x-v.p.x)-Math.abs(b.p.x-v.p.x));
    for(const a of L.slice(0,P.tuck))a.tuck={p:v.p,d:13+11*n++}}}
function risenRushLine(w){const k=w[0].p.gk;return w.every(a=>a.p.gk===k)?(w.length===1?'One '+GT_FOES[k].name+' advances':w.length+' '+GT_FOES[k].name+'s advance'):w.length+' of them advance'}
// keeping behind the door: true while this Peon waits for it to move on
function risenTucked(a,t){const v=a.tuck.p,p=a.p;if(!risenDoor(v)||v.hp<=0||Math.abs(t.x-p.x)<RISEN.pavise.free||Math.abs(v.y-p.y)>40){a.tuck=null;return false}
  if((p.x-v.x)*v.face<=2-a.tuck.d)return false;p.face=v.face;return true}
// their turn to strike has come: the Pavise shoves, the Thurifer is the weapon
function risenStrike(e,a,p,t){e.st='hold';e.at=0;e.vic=null;if(!gtInReach(p,t))return;a.hit=true;e.vic=t;
  if(p.gk==='thurifer'){p.hp=0;killTrooper(p);return}
  if(p.gk==='pontifex'){const Q=RISEN.pontifex;hurt(t,Q.hit);shove(t,p.face*Q.push,-90);sparks(t.x,t.y-11,8);risenSfx('door');shake=Math.min(10,shake+4);texts.push({x:p.x,y:p.y-50,txt:GT_FOES.pontifex.name,life:1.1,col:'#ff786a',small:true});return}
  const P=RISEN.pavise;hurt(t,P.bash);shove(t,p.face*P.push,P.lift);sparks(t.x,t.y-11,9);risenSfx('door');shake=Math.min(12,shake+6);
  texts.push({x:p.x,y:p.y-52,txt:GT_FOES.pavise.name,life:1.1,col:'#ff786a',small:true})}

/* ---- deaths ---- */
// called by killTrooper. They go back to water; a Thurifer's censer comes off its chain and bursts a beat later.
// A body dies once, so a chain of them is only ever as long as the number standing (and RISEN.thurifer.cap). Drowning never comes here: the water puts it out
function risenFall(t){risenGhost(t);
  for(let i=0;i<14;i++)parts.push({k:'splash',x:t.x+rnd(-6,6),y:t.y-rnd(2,22),vx:rnd(-70,70),vy:rnd(-130,-10),life:rnd(.35,.8),max:.8});
  for(let i=0;i<8;i++)parts.push({k:'mote',x:t.x+rnd(-6,6),y:t.y-rnd(4,26),vx:rnd(-16,16),vy:rnd(-55,-15),life:rnd(.6,1.3),max:1.3,col:i%3?'#ff6a3c':'#ffc48a'});
  flashes.push({x:t.x,y:t.y-14,r:40,c:RISEN.rgb,life:.3,max:.3,i:.5});risenSfx('fall');
  if(t.gk==='thurifer'&&t.y<sump-3)projs.push({w:GT_CENSER,x:t.x+t.face*4,y:t.y-15,vx:t.face*18,vy:-60,owner:t,age:0,fuse:RISEN.thurifer.fuse,rest:false});
  return true}
function risenCenser(p){const K=RISEN.thurifer,c=GT.cens&&GT.cens.turn===S.turnN?GT.cens:GT.cens={turn:S.turnN,n:0};if(++c.n>K.cap){sparks(p.x,p.y,12);return}
  const near=troopers.filter(t=>t.alive&&t.hp>0&&t.team===GT.foe),was=near.map(t=>t.hp);{HBY='censer';try{explode(p.x,p.y,K.r,K.dmg,{shove:K.shove,col:[255,120,44],ring:[255,190,120]})}finally{HBY=''}};const n=near.filter((t,i)=>was[i]-t.hp>=8).length;
  for(let i=0;i<K.fires;i++)fires.push({x:p.x+rnd(-K.r*.7,K.r*.7),y:p.y-rnd(2,10),vy:-rnd(40,130),air:true,life:rnd(5,8),tick:rnd(0,.5),by:byNow()});
  if(n&&typeof roseEvent==='function')roseEvent('censer',{x:p.x,y:p.y,n})}// n: how many of its own it caught

/* ---- arrivals: they haul themselves up ---- (looks only: nothing is carved, and the timing is GT_IN's) */
const risenWetAt=o=>o.y>sump-58;
function risenRise(o){const wet=risenWetAt(o),u=o.gin;
  for(let i=0;i<2;i++)if(wet)parts.push({k:'splash',x:o.x+(RR()-.5)*26,y:o.y-RR()*16*u,vx:(RR()-.5)*120,vy:-60-RR()*150,life:.3+RR()*.4,max:.7});
    else parts.push({k:'debris',x:o.x+(RR()-.5)*20,y:o.y-1,vx:(RR()-.5)*130,vy:-50-RR()*150,life:.4+RR()*.6,max:1,s:1.2+RR()*2.2,col:RR()<.5?'#3a3d45':'#6d717b'});
  if(RR()<.5)parts.push({k:'smoke',x:o.x+(RR()-.5)*18,y:o.y-3,vx:(RR()-.5)*50,vy:-10-RR()*25,life:.5+RR()*.5,max:1,s:3+RR()*4,c:wet?46:88})}
function risenUp(o){foeMeet([rzKind(o)]);flashes.push({x:o.x,y:o.y-14,r:46,c:RISEN.rgb,life:.4,max:.4,i:.55});if(risenWetAt(o))splash(o.x,Math.min(o.y,sump));else puff(o.x,o.y);risenSfx('rise');shake=Math.min(8,shake+2.5);
  if(o.gk==='pavise'){const t=gtPrey(o);if(t)o.face=Math.sign(t.x-o.x)||o.face}}

/* ---- sound ---- */
const RISEN_SND={};
function risenSfx(k){const gap={door:.1,crack:.1}[k]||.05;if(time-(RISEN_SND[k]??-9)<gap&&time>=(RISEN_SND[k]??-9))return;RISEN_SND[k]=time;
  if(k==='door'){tone(168,150,.55,.22,'triangle');tone(94,88,.95,.3);tone(411,390,.3,.06,'square');noise(.05,2400,.22,'bandpass')}
  else if(k==='crack'){noise(.12,1500,.5,'bandpass');tone(210,90,.14,.16,'square');tone(94,80,.6,.22)}
  else if(k==='splinter'){noise(.4,1300,.6,'bandpass');noise(.8,420,.45);tone(150,40,.5,.35);tone(90,60,.9,.2,'sawtooth')}
  else if(k==='fall'){noise(.35,700,.28);tone(130,48,.4,.16,'sawtooth')}
  else if(k==='rise'){tone(62,88,.4,.22,'sawtooth');noise(.4,520,.32)}}

/* ==== 4. pixel puppets ====
   Each of them is drawn in code on the art grid (PX world px to the art pixel), one pose at a time: flat tones, heavy inner seams,
   an ink outline. A pose is painted once into a small canvas the first time it's needed and kept; nothing is rotated or resampled after. */
const RZQ={W:112,H:100,OX:50,OY:88,low:0,big:{},lit:1e9,/* big: a wider canvas for a wider body. lit: colours from here on in the ramps aren't dimmed (mosaic.js adds both) */
  // material ramps, dark to light. The lit renderer multiplies these by the light, so they're kept pale; anything bright AND saturated burns
  pal:['','#0a0c12',/*2 steel*/'#29333d','#4c5c69','#8297a1','#bccdd0',/*6 flesh*/'#3e4b4d','#71868a','#a6b9b6','#d6dfd6',/*10 oxblood*/'#2e151b','#5b2a2f','#874b46','#a87468',
    /*14 vestment*/'#48414d','#7b727f','#b1a4a4','#dccfc7',/*18 wood*/'#33231b','#614534','#8f6d50','#bb9c7a',/*22 iron*/'#151a22','#323c48','#5f6d7a','#93a2ac',
    /*26 weed*/'#1b3226','#37593c','#628550',/*29 bone*/'#6b6657','#aaa28b','#e3dcc6',/*32 rust*/'#472d20','#7a4f37',/*34 ember*/'#b3300f','#ff6420','#ffae48','#fff0c0',/*38 sea cloth*/'#152428','#2b454b','#4a6b70','#7b9c9c']};
const RZM={steel:[2,3,4,5],flesh:[6,7,8,9],ox:[10,11,12,13],vest:[14,15,16,17],wood:[18,19,20,21],iron:[22,23,24,25],weed:[26,27,28,28],bone:[29,30,31,31],rust:[32,33,33,33],emb:[34,35,36,37],sea:[38,39,40,41]};
const RZK=1;// ink
let RZL=null,RZB=null,RZ0=0,RZ1=0;// the layer being drawn, the finished pose under it, and the rows it has touched
const rzp=(x,y,c)=>{x=Math.round(x)+RZQ.OX;y=Math.round(y)+RZQ.OY;if(x>=0&&y>=0&&x<RZQ.W&&y<RZQ.H){RZL[y*RZQ.W+x]=c;if(y<RZ0)RZ0=y;if(y>RZ1)RZ1=y}};
const rzr=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)rzp(x+i,y+j,c)};
// paint a part on its own layer, then set it down over the pose with an inked seam where it overlaps (seam 0: none)
function rzPart(fn,seam=RZK){const W=RZQ.W,L=RZL=new Uint8Array(W*RZQ.H);RZ0=1e9;RZ1=-1;fn();const i0=RZ0*W,i1=(RZ1+1)*W;
  for(let i=i0;i<i1;i++)if(L[i]){if(seam)for(const d of[1,-1,W,-W])if(!L[i+d]&&RZB[i+d]&&(RZB[i+d]<34||RZB[i+d]>37))RZB[i+d]=seam}for(let i=i0;i<i1;i++)if(L[i])RZB[i]=L[i]===255?0:L[i]}
const rzTone=(t,M)=>t>.78?M[3]:t>.28?M[2]:t>-.36?M[1]:M[0];
// a tapered limb in three planes, lit from above and a little ahead
function rzLimb(ax,ay,ra,bx,by,rb,M,hi=0){const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1,r=Math.max(ra,rb)+1;
  for(let y=Math.floor(Math.min(ay,by)-r);y<=Math.max(ay,by)+r;y++)for(let x=Math.floor(Math.min(ax,bx)-r);x<=Math.max(ax,bx)+r;x++){
    const u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L2)),px=x-ax-dx*u,py=y-ay-dy*u,R=ra+(rb-ra)*u,d=Math.hypot(px,py);if(d>R)continue;
    const t=(px*.42-py*.9)/Math.max(1,R);rzp(x,y,rzTone(hi?t:Math.min(t,.7),M))}}
function rzBlob(cx,cy,rx,ry,rot,M,hi=1){const c=Math.cos(rot),s=Math.sin(rot),r=Math.max(rx,ry)+1;
  for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const X=x-cx,Y=y-cy,u=(X*c+Y*s)/rx,v=(-X*s+Y*c)/ry,d=u*u+v*v;if(d>1)continue;
    const nx=u*c-v*s,ny=u*s+v*c,t=nx*.42-ny*.9;rzp(x,y,rzTone(hi?t:Math.min(t,.7),M))}}
function rzPoly(P,c){let y0=1e9,y1=-1e9;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  for(let y=Math.ceil(y0);y<=y1;y++){const X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=y)!==(b[1]<=y))X.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}X.sort((a,b)=>a-b);
    for(let k=0;k+1<X.length;k+=2)for(let x=Math.ceil(X[k]-.5);x<=X[k+1]-.5;x++)rzp(x,y,typeof c==='function'?c(x,y):c)}}
function rzLine(ax,ay,bx,by,c,w=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay))));for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;for(let k=0;k<w;k++)Math.abs(bx-ax)>Math.abs(by-ay)?rzp(x,y+k,c):rzp(x+k,y,c)}}
// links hanging between two points
function rzChain(ax,ay,bx,by,sag=0,c1=24,c2=22){const n=Math.max(2,Math.round(Math.hypot(bx-ax,by-ay)/2.4));for(let i=0;i<=n;i++){const u=i/n,x=ax+(bx-ax)*u,y=ay+(by-ay)*u+sag*4*u*(1-u);if(i%2){rzp(x,y,c1);rzp(x+1,y,c1)}else{rzp(x,y,c2);rzp(x,y+1,c1)}}}
// the joint between two bones: s picks the side it bends to
function rzIK(ax,ay,bx,by,l1,l2,s){const dx=bx-ax,dy=by-ay,D=Math.min(Math.hypot(dx,dy)||1,l1+l2-.1),a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a)),ux=dx/(Math.hypot(dx,dy)||1),uy=dy/(Math.hypot(dx,dy)||1);return[ax+ux*a-uy*h*s,ay+uy*a+ux*h*s,ax+ux*D,ay+uy*D]}
function rzLeg(hx,hy,fx,fy,l1,l2,r,M,boot,far){const k=rzIK(hx,hy,fx,fy-3,l1,l2,-1),Q=far?[M[0],M[0],M[1],M[1]]:M;
  rzPart(()=>{rzLimb(hx,hy,r+1,k[0],k[1],r,Q);rzLimb(k[0],k[1],r,k[2],k[3],r-.6,Q)});
  rzPart(()=>{const B=far?[boot[0],boot[0],boot[1],boot[1]]:boot;rzLimb(k[2]-1,k[3],r-.2,k[2],fy-1.4,r,B);rzr(k[2]-2,fy-3,8,3,B[1]);rzr(k[2]-2,fy-3,7,1,B[2]);rzr(k[2]-2,fy,8,1,B[0])});return k}
const rzArm=(sx,sy,hx,hy,l1,l2,s,r,M,M2=M)=>{const k=rzIK(sx,sy,hx,hy,l1,l2,s);rzPart(()=>rzLimb(sx,sy,r,k[0],k[1],r-.7,M));rzPart(()=>rzLimb(k[0],k[1],r-.3,k[2],k[3],r-1,M2));return k};
// weed trailing off something: a strand that thins
function rzWeed(x,y,n,sway,w=2){for(let i=0;i<n;i++){const X=x+Math.round(Math.sin(i*.55+sway)*(1+i*.12)),W=i<n*.6?w:1;for(let k=0;k<W;k++)rzp(X+k,y+i,k===0?28:i<2?27:26+(i%4<2?1:0))}}
const rzBarn=(x,y)=>{rzr(x,y,3,2,30);rzp(x,y,31);rzp(x+1,y,22);rzp(x+2,y+1,29)};

/* ---- the five of them ---- pose p: {f:gait phase or null, b:breath -1..1, a:what they're doing} */
const RZA={};
// the Peon's body is the Delver's, in trades.js
// Pontifex: a Peon's bones under a yoke, an iron girder roped across its back as long as it is tall, a lamp swinging off the end
RZA.pontifex=p=>{TRLAMP=0;RZA.peon(p);TRLAMP=1;const w=p.f!=null,s=w?Math.sin(p.f):0,run=p.a==='run',cl=p.a==='claw'||p.a==='wind',by=(w?-Math.abs(s)*1.6:p.b*.8),sy=-40+by+(run?2:0)-(cl?3:0),tl=(run?-.1:.12)+(p.a==='flinch'?.2:0)+(p.a==='air'?.35:0),X=-3,at=(u,v)=>[X+u,sy+v-u*tl];
  rzPart(()=>{for(let u=-27;u<=27;u++){const a=at(u,0);for(let v=0;v<8;v++){const c=v===0?25:v===1?24:v===6?23:v===7?22:((u+60)%9<2||Math.abs(((u+60)%9)-5.5)<Math.abs(v-3.5)*.9+.6?23:1);rzp(a[0],a[1]+v,c)}}});
  rzPart(()=>{for(const u of[-8,6]){const a=at(u,-1);rzr(a[0],a[1],3,11,20);rzr(a[0],a[1],1,11,18)}for(const u of[-22,-13,14,23]){const a=at(u,3);rzr(a[0],a[1],2,2,33)}},0);
  const q=at(26,8),sw=Math.round(Math.sin((p.f||0)+p.b)*2);rzPart(()=>{rzChain(q[0],q[1],q[0]+sw,q[1]+6,0);rzr(q[0]+sw-2,q[1]+7,5,6,22);rzr(q[0]+sw-1,q[1]+8,3,4,35);rzp(q[0]+sw,q[1]+9,37)})};

// Acolyte: the lamplighter. A long coat, a cowl, a short ladder on its back and an oil can at its hip. The pole is a separate pose laid over this (RZA.gun), arms and all
// (28 Dec, Jarred: "a refine ... the Acolyte's arms still read as upside down". The shoulder plate hid the whole upper arm, so the forearm seemed to come out of the waist)
function rzShin(hx,hy,X,Y,l1,l2,r,M,n=2){const k=rzIK(hx,hy,X,Y-4,l1,l2,-1);rzPart(()=>moBone(hx,hy,r+.8,k[0],k[1],r,M,n));rzPart(()=>moBone(k[0],k[1],r,k[2],k[3],r-.7,M,n+1));rzPart(()=>rzBlob(k[0]+.5,k[1],r+.2,r+.2,0,M));
  rzPart(()=>rzPoly([[X-3.4,Y],[X-3.6,Y-4.6],[X+.8,Y-5.4],[X+5.6,Y-2.6],[X+7.4,Y]],(x,y)=>y<Y-3?M[3]:y<Y-1?M[2]:M[1]));return k}
RZA.acolyte=p=>{const S=MOI.stone,D=MOI.dark,La=MOI.lamp,N=[D[1],D[2],S[1],S[2]],F=[D[0],D[1],D[2],D[3]],w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*1.4:p.b*.6,air=p.a==='air',fl=p.a==='flinch',haul=p.a==='haul',ln=fl?-3:w?1.5:0,z=Math.sin(p.b*1.2+(p.f||0))*1.6,X=6+ln,Y=-51+by-(fl?2:0);
  let fN=w?[1+c*10,-Math.max(0,-s)*5]:[6,0],fF=w?[-2-c*10,-Math.max(0,s)*5]:[-7,0];if(air){fN=p.i%2?[8,-5]:[2,-1];fF=p.i%2?[-9,-2]:[-6,-7]}
  // the ladder: two rails and the rungs between, slung across its back
  {const a=[-19+ln,-20+by],b=[-12+ln*1.4,-66+by],n=[6.4,1],at=(u,k)=>[a[0]+(b[0]-a[0])*u+n[0]*k,a[1]+(b[1]-a[1])*u+n[1]*k];rzPart(()=>{for(let i=0;i<9;i++){const q=at(.06+i*.112,0),r=at(.06+i*.112,1);rzLine(q[0],q[1],r[0],r[1],S[1])}for(const k of[0,1]){const q=at(0,k),r=at(1,k);rzLine(q[0],q[1],r[0],r[1],k?S[2]:S[3]);rzLine(q[0]+1,q[1],r[0]+1,r[1],S[0])}})}
  rzShin(-3,-24+by,fF[0],fF[1],11,11,2.7,F);
  // the back of the coat, open at the vent
  rzPart(()=>rzPoly([[-8+ln,-42+by],[1,-40+by],[1-c*2,-9],[-2-c*2,-4],[-5-c*2+z*.3,-10],[-9-c*3+z*.5,-3],[-13-c*3+z,-8],[-11,-24+by]],(x,y)=>x<-8?D[1]:x<-4?D[2]:D[1]));
  rzShin(2,-24+by,fN[0],fN[1],11,11,3,N);
  // the front of it, buttoned to the belt, the hem in rags
  rzPart(()=>rzPoly([[-6,-31+by],[8,-31+by],[10+c*2,-14],[8+c*2,-8],[5.5+c*1.5,-13],[3+c*1.6,-6],[0,-12],[-3+c,-6],[-6-c,-13]],(x,y)=>x>6?S[1]:x>2?S[0]:x>1?D[0]:x>-3?D[3]:D[2]));
  rzPart(()=>rzPoly([[-8+ln,-42+by],[-4+ln,-45+by],[5+ln,-45+by],[9+ln*.7,-40+by],[8,-29+by],[-6,-29+by],[-9+ln*.5,-35+by]],(x,y)=>x>6+ln*.6?S[1]:x>1+ln*.6?S[0]:x>-3?D[3]:D[2]));
  rzPart(()=>{rzr(-7,-31+by,16,2,D[0]);rzr(2,-32+by,3,4,S[2]);rzp(3,-31+by,D[0]);for(let i=0;i<4;i++)rzp(4+ln*.6,-42+by+i*3,S[3])},0);
  // the can, with its spout
  rzPart(()=>{rzPoly([[-13,-23+by],[-13,-29+by],[-11,-31+by],[-7,-31+by],[-5,-29+by],[-5,-23+by]],(x,y)=>x>-7?S[1]:x>-10?S[2]:S[1]);rzLine(-12,-30+by,-16,-34+by,S[2]);rzr(-13,-26+by,8,1,S[0])});
  // strap over the shoulder
  rzPart(()=>{for(let i=0;i<14;i++)rzr(-7+i*1.05+ln*.8,-43+i*.9+by,2,1,i%4?D[1]:S[2])},0);
  if(air||haul){const g=p.i*1.57;if(haul){rzArm(4,-41,14,-56-p.b*5,10,10,1,2.6,F);rzArm(-3,-41,12,-48+p.b*5,10,10,1,3,N)}else{rzArm(4,-41,14+Math.cos(g)*8,-50+Math.sin(g)*9,11,12,1,2.6,F);rzArm(-4,-41,-13+Math.sin(g)*8,-48+Math.cos(g)*9,11,12,-1,3,N)}}
  // the cowl: up over the mask, its point fallen down behind
  rzPart(()=>rzPoly([[X-6,Y-8],[X-11,Y-5],[X-14,Y+3],[X-17+z*.5,Y+12],[X-14+z*.4,Y+13],[X-10,Y+7],[X-5,Y+4]],(x,y)=>y<Y?D[3]:D[2]));
  rzPart(()=>rzPoly([[X-9,Y+10],[X-10,Y],[X-8,Y-8],[X-2,Y-12.6],[X+4,Y-12],[X+8,Y-7],[X+8,Y+4],[X+5,Y+11]],(x,y)=>{const u=x-X;return y<Y-8+Math.abs(u+1)*.3&&u>-6?S[1]:u<-6?D[2]:u<-2?D[3]:D[1]}));
  moMask(X+1.6,Y+1,.84,fl);
  rzPart(()=>rzPoly([[X-8,Y-5],[X-5,Y-10],[X-1,Y-12.6],[X+4,Y-12],[X+8,Y-8],[X+9,Y-4],[X+5,Y-8.4],[X,Y-9],[X-4,Y-6],[X-5,Y+2],[X-7,Y+8],[X-9,Y+4]],(x,y)=>y<Y-9?S[2]:x>X+5?S[1]:x<X-5?D[3]:S[1]));
  // a collar of the coat, turned up under it
  rzPart(()=>rzPoly([[X-10,Y+8],[X-6,Y+6],[X-2,Y+11],[X-4,Y+13],[X-10,Y+12]],(x,y)=>y<Y+9?S[1]:S[0]))};
// the pole, held like a rifle: near hand at the grip with its elbow hanging, far hand out under the barrel. Swung in steps: aim a in radians, down is +
const RZGUNY=-38;// the height it's held at; shots leave the end of it (grip.js)
RZA.gun=p=>{const S=MOI.stone,D=MOI.dark,O=MOI.oak,N=[D[2],S[1],S[2],S[3]],F=[D[0],D[1],D[2],D[3]],C=Math.cos(p.a),Z=Math.sin(p.a),at=(u,v)=>[1+C*u-Z*v,RZGUNY+Z*u+C*v],bar=(u0,v0,u1,v1,r0,r1,M)=>{const a=at(u0,v0),b=at(u1,v1);rzLimb(a[0],a[1],r0,b[0],b[1],r1,M,1)};
  const hf=at(24,3),hn=at(9,4),B=[S[1],S[2],S[3],MOI.mask[3]];
  // far arm first: it goes under the barrel
  {const k=rzIK(6,-40,hf[0],hf[1],12,13,1);rzPart(()=>moBone(6,-40,3,k[0],k[1],2.5,F,2));rzPart(()=>moBone(k[0],k[1],2.5,hf[0],hf[1],2,F,2))}
  // the pole: a stock of black wood, then one straight tube with three collars on it
  rzPart(()=>{const P=[[-8,-.4],[-8,5],[-3,4.2],[4,2.6],[13,1.8],[13,-1.8],[1,-1.8]].map(q=>at(...q));rzPoly(P,(x,y)=>{const v=(y-RZGUNY)*C-(x-1)*Z;return v<-.4?O[3]:v<1.6?O[2]:O[1]})});
  rzPart(()=>{const a=at(12,-.8),b=at(42,-.8),c=at(12,.6),d=at(42,.6);rzLine(c[0],c[1],d[0],d[1],S[0]);rzLine(a[0],a[1],b[0],b[1],S[3]);const e=at(12,1.4),f=at(26,1.4);rzLine(e[0],e[1],f[0],f[1],D[3])});
  rzPart(()=>{for(const u of[13,27,37]){const a=at(u,-2.2),b=at(u,2);rzLine(a[0],a[1],b[0],b[1],S[2],2)}},0);
  // the end of it: the hook for the gas tap, and the wick in its cage
  rzPart(()=>{const a=at(38,-2),b=at(40,-6),c=at(44,-7),d=at(46,-5);rzLine(a[0],a[1],b[0],b[1],S[2]);rzLine(b[0],b[1],c[0],c[1],S[3]);rzLine(c[0],c[1],d[0],d[1],S[3])});
  rzPart(()=>{const a=at(43.6,-.2),b=at(48,-.6);rzLimb(a[0],a[1],2.3,b[0],b[1],1.2,[35,36,37,37],1)});rzPart(()=>{for(const v of[-2.6,2.2]){const a=at(41,v),b=at(46,v*.9);rzLine(a[0],a[1],b[0],b[1],S[1])}},0);
  // far hand: fingers up round the barrel
  rzPart(()=>{for(const o of[-1.8,0,1.8]){const a=at(24+o,3.4),b=at(24.4+o,-1.2);rzLimb(a[0],a[1],1.2,b[0],b[1],.8,[D[2],D[3],S[1],S[2]],1)}});
  // near arm: down from the shoulder to an elbow that hangs, and up again to the grip
  {const k=rzIK(-4,-40,hn[0],hn[1],11.5,12.5,1);rzPart(()=>moBone(-4,-40,3.6,k[0],k[1],3,N,3));rzPart(()=>moBone(k[0],k[1],3,hn[0]-1,hn[1]+.6,2.2,N,3));rzPart(()=>rzBlob(k[0],k[1]+.4,3,3,0,N))}
  rzPart(()=>{for(const o of[-1.6,0,1.6]){const a=at(8.4+o,1.4),b=at(9.6+o,5);rzLimb(a[0],a[1],1.2,b[0],b[1],.9,B,1)}});
  // a cap on the point of the shoulder, small enough to leave the arm showing
  rzPart(()=>rzPoly([[-9,-40],[-8,-44],[-4,-46],[0,-44.6],[1,-41],[-1,-38.6],[-7,-38]],(x,y)=>y<-43?S[3]:x>-2?S[2]:x>-6?S[1]:S[0]))};

// Pavise: the doorkeeper. Bent under its own shoulders, keys at its belt, and the door it was told to hold. d = cracks (3: no door), up = the door is held square
RZA.pavise=p=>{const S=MOI.stone,D=MOI.dark,N=[D[1],D[2],S[1],S[2]],F=[D[0],D[1],D[2],D[3]],w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*1.2:p.b*.5,air=p.a==='air',fl=p.a==='flinch',wind=p.a==='wind',bash=p.a==='bash',Do=p.d<3,ln=(w?2:0)+(wind?-5:0)+(bash?7:0)-(fl?3:0),z=Math.sin(p.b*1.2+(p.f||0))*1.4;
  let fN=w?[0+c*7,-Math.max(0,-s)*4]:[1,0],fF=w?[-9-c*7,-Math.max(0,s)*4]:[-16,0];if(wind){fN=[0,0];fF=[-18,0]}if(bash){fN=[10,0];fF=[-16,0]}if(air){const q=p.i*1.57;fN=[2+Math.cos(q)*6,-4];fF=[-12+Math.sin(q)*6,-3]}
  const hx=-10+ln*.5,hy=-21+by,sx=-9+ln,sy=-42+by,X=sx+7+(wind?-1:0)+(bash?2:0),Y=sy-9+(fl?-2:0);
  // rag down its back
  rzPart(()=>rzPoly([[sx-13,sy+4],[sx-3,sy+2],[hx,hy+4],[hx-5-c*2+z*.4,hy+15],[hx-8-c*2,hy+9],[hx-12-c*3+z,hy+17],[hx-13,hy+3]],(x,y)=>x<sx-9?D[0]:D[1]));
  // the far arm, reaching round to the back of the door
  if(!Do||!p.up){const h=air?[sx+18,sy-6]:[sx+19,sy+19+(bash?-14:0)],k=rzIK(sx+6,sy+5,h[0],h[1],13,13,1);rzPart(()=>moBone(sx+6,sy+5,4.4,k[0],k[1],3.8,F,2));rzPart(()=>moBone(k[0],k[1],3.8,k[2],k[3],3.4,F,2));rzPart(()=>rzBlob(k[2],k[3],4.2,4,0,F))}
  const leg=(x,f,M)=>{const k=rzIK(x,hy,f[0],f[1]-5,11.5,11,-1);rzPart(()=>moBone(x,hy,6,k[0],k[1],5,M,2));rzPart(()=>moBone(k[0],k[1],5,k[2],k[3],4.2,M,2));rzPart(()=>{rzBlob(k[0]+1,k[1],5,4.6,0,M);rzp(k[0]+2,k[1]-1,M[3])});rzPart(()=>rzPoly([[f[0]-5,f[1]],[f[0]-5,f[1]-6],[f[0]+2,f[1]-7],[f[0]+8,f[1]-4],[f[0]+10,f[1]]],(a,b)=>b<f[1]-5?M[3]:b<f[1]-2?M[2]:M[1]))};
  leg(hx-3,fF,F);leg(hx+4,fN,N);
  // an apron of leather, split
  rzPart(()=>rzPoly([[hx-8,hy-5],[hx+10,hy-5],[hx+12+c,hy+9],[hx+6+c,hy+13],[hx+3,hy+8],[hx-1-c,hy+13],[hx-8-c,hy+10]],(x,y)=>x>hx+7?S[0]:x>hx+3?D[3]:x>hx-3?D[2]:D[1]));
  // the trunk: plates lapped one over the next, up into the hump
  rzPart(()=>{rzLimb(hx,hy-3,9.6,sx,sy+6,12.6,[D[1],D[2],S[0],S[1]],1);for(let i=0;i<3;i++)for(let x=-12;x<=12;x++){const y=hy-7-i*6+Math.abs(x)*.22;rzp(hx+x+ln*.12*i,y,D[0]);rzp(hx+x+ln*.12*i,y+1,x>-4?S[1]:S[0])}});
  rzPart(()=>{rzBlob(sx-4,sy-1,15,11,-.12,[D[1],D[2],S[0],S[1]]);for(const o of[-9,-3,3])for(let a=-1.5;a<.9;a+=.07)rzp(sx-4+o+Math.sin(a)*4,sy-1-Math.cos(a)*(11-Math.abs(o+3)*.35)+a*3.4,D[1])});
  // the ring of keys
  rzPart(()=>{rzr(hx-9,hy-7,20,3,D[0]);rzr(hx+1,hy-8,4,5,S[2]);rzp(hx+2,hy-6,D[0])},0);
  rzPart(()=>{const kx=hx-6,ky=hy+1;for(let a=0;a<6.28;a+=.22)rzp(kx+Math.cos(a)*4.2,ky+Math.sin(a)*4.2,a>3?S[2]:S[3]);for(const[a,n]of[[-3,8],[0,10],[3,7]]){const x=kx+a+z*.5;rzLine(kx+a*.8,ky+4,x,ky+4+n,S[2]);rzr(x,ky+2+n,3,1,S[3]);rzr(x,ky+4+n,2,1,S[3])}});
  // the head hangs forward out of the hump, under an iron collar
  rzPart(()=>rzLimb(sx+2,sy+1,5,X-4,Y+2,4.6,D));rzPart(()=>{rzBlob(X-4,Y-2,8,9.6,.15,D);for(let a=2.3;a<4.4;a+=.08)rzp(X-4+Math.cos(a)*7,Y-2+Math.sin(a)*8,S[0])});
  moMask(X,Y,.98,fl);
  rzPart(()=>{rzPoly([[sx-6,sy+4],[sx-4,sy-4],[X-7,Y+3],[X-3,Y+9],[X+3,Y+13],[X+4,Y+17],[sx+4,sy+8]],(x,y)=>y<sy-1?S[1]:x>X-1?S[1]:S[0]);rzp(X,Y+14,S[3]);rzp(X-5,Y+9,S[3])});
  // near arm: behind the door when it's up, a fist when there isn't one
  const lift=Do?(wind?-3:bash?-5:w?-3:0):0,dx=(p.up?13:10)+ln+(bash?9:0)+(wind?-2:0),sh=p.up?(wind?-.14:bash?.2:w?.05:0):(air?-.55:.42),dy=p.up?by*.4+lift:(air?-10:3);
  const arm=(h,l,e)=>{const k=rzIK(sx-6,sy+6,h[0],h[1],l,l,e);rzPart(()=>moBone(sx-6,sy+6,5.6,k[0],k[1],4.8,N,2));rzPart(()=>moBone(k[0],k[1],4.8,k[2],k[3],4,N,3));rzPart(()=>rzBlob(k[0],k[1],4.8,4.4,0,N));return k};
  if(Do){const q=[dx-11+sh*24,-22+dy];arm(q,13,1);rzPart(()=>rzDoor(dx+(air?-6:0),dy,sh,p.d,p.b+(p.f||0)));
    rzPart(()=>{for(const o of[-3,-1,1,3])rzLimb(dx-15+sh*24,-23+dy+o*1.5,1.6,dx-10+sh*24,-23.4+dy+o*1.6,1.3,[S[0],S[1],S[2],S[3]],1)})}
  else{const h=wind?[sx-9,sy-12]:bash?[sx+27,sy+6]:air?[sx-10,sy-14]:[sx+9-c*5,sy+25],k=arm(h,14,wind||air?-1:1);rzPart(()=>rzBlob(k[2],k[3],5.4,5,0,[S[0],S[1],S[2],S[3]]));
    rzPart(()=>{const O=MOI.oak;rzr(k[2]-3,k[3]-10,3,9,O[2]);rzr(k[2]-3,k[3]-10,1,9,O[0]);rzp(k[2]-1,k[3]-11,O[3])},0)}// a splinter of it still strapped on
  // the shoulder: a bracket of iron, bolted
  rzPart(()=>{rzPoly([[sx-14,sy+9],[sx-14,sy+2],[sx-10,sy-3],[sx-3,sy-4],[sx+2,sy+1],[sx+2,sy+8],[sx-6,sy+11]],(x,y)=>y<sy-1?S[3]:y>sy+7?D[3]:x>sx-2?S[1]:x<sx-11?S[0]:S[1]);rzp(sx-11,sy+2,S[3]);rzp(sx-1,sy+3,S[3]);rzp(sx-6,sy+7,D[0]);rzLine(sx-12,sy+6,sx,sy+6,S[0])})};
// a pointed church door, 23 wide and 57 tall, foot at (x,y): planks, straps, a barred squint with the light coming through
function rzDoor(X,Y,sh,d,sway){const O=MOI.oak,S=MOI.stone,DK=MOI.dark,HH=57,hw=y=>{const t=HH+y;if(t>=17)return 11.5;const R=17.8;return Math.max(0,Math.sqrt(Math.max(0,R*R-(17-t)*(17-t)))-(R-11.5))};
  const chunk=(u,v)=>d>=2&&v<-30+(u<4?(4-u)*2.6:0)+((u*7|0)%3)*1.4&&u>-1+((v*3|0)%2)&&v<-28;// what the second hit takes off
  for(let v=-HH;v<=0;v++){const h=hw(v),o=Math.round(-v*sh);if(h<=0)continue;for(let u=-Math.ceil(h)-3;u<=h;u++){const x=X+u+o,y=Y+v;if(chunk(u,v))continue;
      if(u<-h){if(u>=-h-3)rzp(x,y,v%9===0?1:O[0]);continue}// its thickness
      const rim=u<-h+2||u>h-2,pl=Math.floor((u+12)/6),j=(u+12)%6===0,g=v2h(pl*5+1,Math.floor(v/7)+40);let c=j?1:[O[2],O[1],O[2],O[3]][pl&3];if(!j&&(u+12)%6===1)c=O[3];else if(!j&&g>.7&&(u+12)%6===3)c=O[1];if(v>-7&&!j)c=O[1];if(v>-3)c=DK[2];if(rim)c=u>0?S[2]:S[1];rzp(x,y,c)}}
  const at=(u,v)=>[X+u+Math.round(-v*sh),Y+v],put=(u,v,W,H,c)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!chunk(u+i,v+j)){const a=at(u+i,v+j);rzp(a[0],a[1],c)}};
  for(const v of[-41,-13]){put(-11,v-1,23,1,1);put(-11,v,23,1,S[3]);put(-11,v+1,23,2,S[1]);put(-11,v+3,23,1,1);for(const u of[-8,-2,4,9])put(u,v,1,2,S[3])}
  for(const[u,v,q]of[[-6,-45,1],[6,-45,-1],[-6,-8,1],[6,-8,-1]]){put(u,v,1,3,S[2]);put(u+q,v-1,2,1,S[2])}// the hinges, curled
  put(-5,-34,11,12,1);put(-4,-33,9,10,S[1]);put(-3,-32,7,8,34);put(-3,-30,7,4,35);put(-1,-29,3,2,37);for(const u of[-3,0,3])put(u,-32,1,8,1);put(-3,-28,7,1,1);// the squint
  put(-1,-20,5,1,S[3]);put(-2,-19,1,4,S[2]);put(3,-19,1,4,S[1]);put(-1,-15,4,1,S[2]);put(0,-21,2,2,S[3]);// the ring
  // cracks run only where there's still wood
  const crack=(a,b)=>{const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])));for(let i=0;i<=n;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/n),y=Math.round(a[1]+(b[1]-a[1])*i/n),o=(y+RZQ.OY)*RZQ.W+x+RZQ.OX;if(RZL[o]){RZL[o]=1;if(RZL[o+1])RZL[o+1]=1;if(RZL[o-1])RZL[o-1]=O[3]}}};
  if(d>=1){const Z=[[9,-47],[3,-41],[6,-36],[-2,-24],[1,-20],[-6,-9]];for(let i=0;i+1<Z.length;i++){const a=at(...Z[i]),b=at(...Z[i+1]);crack(a,b)}}
  if(d>=2){const Z=[[-10,-30],[-4,-25],[-7,-19],[3,-11],[1,-6],[7,-1]];for(let i=0;i+1<Z.length;i++){const a=at(...Z[i]),b=at(...Z[i+1]);crack(a,b)}}}

// Thurifer: the incense-bearer. All bone under a wide ragged cope, bowed, one arm out on the chain. The censer is drawn live (risenCenserAt)
const RZHAND={thurifer:p=>{const w=p.f!=null,by=w?-Math.abs(Math.sin(p.f))*2:p.b*.7;return p.a==='air'?[10,-56]:p.a==='flinch'?[8,-48]:p.a==='run'?[9,-63+by]:[20+(w?2:0),-42+by]}};
RZA.thurifer=p=>{const S=MOI.stone,D=MOI.dark,Li=MOI.linen,N=[D[1],D[2],S[1],S[2]],F=[D[0],D[1],D[2],D[3]],w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*2:p.b*.7,run=p.a==='run',air=p.a==='air',fl=p.a==='flinch',L=run?6:w?2:0,k=(run?7:w?2:0)+(air?3:0);
  let fN=w?[2+c*12,-Math.max(0,-s)*7]:[5,0],fF=w?[-4-c*12,-Math.max(0,s)*7]:[-6,0];if(air){fN=p.i%2?[9,-6]:[3,-2];fF=p.i%2?[-9,-3]:[-8,-9]}
  const hx=-1,hy=-20+by,sx=L-(fl?4:0),sy=-39+by,q=Math.sin((p.f||0)*1+p.b)*1.6;
  rzShin(hx-2,hy,fF[0],fF[1],9.5,9.5,2.1,F);
  // the lining and the far fall of the cope
  rzPart(()=>rzPoly([[sx-2,sy-2],[sx+8,sy+3],[sx+11,sy+15],[sx+8,sy+24],[sx+5,sy+18],[sx,sy+25],[sx-9-k,sy+28],[sx-14-k,sy+17]],(x,y)=>x>sx+7?S[0]:D[1]));
  // ribs, bare at the front where it hangs open, and the spine under them
  rzPart(()=>{rzLimb(hx,hy,3.4,sx+1,sy+4,6,[D[0],D[1],D[2],D[3]],1);for(let i=0;i<4;i++){const y=sy+4+i*3.6,x=sx+1-(sx+1-hx)*(i/5);for(let a=0;a<=6-i*.7;a++)rzp(x+a,y+a*a*.09,a>3?S[2]:S[1])}});
  rzShin(hx+2,hy,fN[0],fN[1],9.5,9.5,2.5,N);
  // a cloth about its hips
  rzPart(()=>rzPoly([[hx-7,hy-3],[hx+7,hy-4],[hx+9+c*3,-9-Math.max(0,s)*3],[hx+6+c*2,-13],[hx+3+c,-7],[hx-1-c,-12],[hx-4-c*3,-6],[hx-8-c*2,-12]],(x,y)=>x>hx+5?S[0]:x>hx+1?D[3]:x>hx-3?D[2]:D[1]));
  rzPart(()=>{rzr(hx-6,hy-4,13,2,S[2]);rzLine(hx+4,hy-2,hx+5+c,hy+9,S[2]);rzr(hx+4+c,hy+9,3,3,S[3])},0);
  // the cope: a bell of rotten linen, its edge banded, its hem in ribbons
  rzPart(()=>rzPoly([[sx-6,sy-4],[sx+3,sy-5],[sx+6,sy+1],[sx+3-q*.3,sy+12],[sx+2-q,sy+25],[sx-1-q,sy+19],[sx-4-k*.5-q,sy+30],[sx-7-k*.7-q,sy+22],[sx-10-k*1.1-q,sy+32],[sx-13-k*1.4-q,sy+23],[sx-18-k*1.8-q*1.4,sy+29],[sx-17-k*1.4-q,sy+17],[sx-13-k*.6,sy+6],[sx-10,sy-2]],(x,y)=>{const u=x-sx+(y-sy)*(.12+k*.035),f=(u+20+(y-sy)*.05)%5;return u>3.6?D[2]:u>1.2?((Math.round(y)+60)%5===0?D[1]:S[1]):f<1&&y>sy+5?Li[0]:u>-3?Li[3]:u>-8?Li[2]:u>-13?Li[1]:Li[0]}));
  // the hood, bowed: a peak of the same cloth
  const X=sx+6+(run?2:0),Y=sy-9+(fl?-3:0)+(run?1:0);
  rzPart(()=>rzPoly([[X-10,Y+9],[X-13,Y+2],[X-12,Y-5],[X-7,Y-10.6],[X,Y-12.4],[X+5,Y-10],[X+7,Y-3],[X+6,Y+6],[X+1,Y+11],[X-5,Y+11]],(x,y)=>{const u=x-X+(y-Y)*.2;return y<Y-7&&u>-7?Li[3]:u>-3?D[1]:u>-7?Li[2]:u>-10?Li[1]:Li[0]}));
  moMask(X+1,Y+1.4,.84,fl);
  rzPart(()=>rzPoly([[X-8,Y-7],[X-4,Y-11.6],[X,Y-12.4],[X+5,Y-10],[X+8,Y-5],[X+4,Y-8.4],[X-1,Y-9],[X-5,Y-5],[X-6,Y+3],[X-8,Y+9],[X-10,Y+3]],(x,y)=>x>X+2?Li[3]:y<Y-7?Li[3]:Li[2]));
  // the arm on the chain, bone to the shoulder
  const h=RZHAND.thurifer(p),l=run?14:11.5,e=rzIK(sx+2,sy+2,h[0],h[1],l,l,run?-1:1);rzPart(()=>moBone(sx+2,sy+2,2.7,e[0],e[1],2.2,N,3));rzPart(()=>moBone(e[0],e[1],2.2,e[2],e[3],1.8,N,3));rzPart(()=>rzBlob(e[0],e[1],2.4,2.4,0,N));
  rzPart(()=>{for(const o of[-1.6,0,1.6])rzLimb(e[2]-1.4,e[3]+o,1.3,e[2]+1.8,e[3]+o*.9,1,[S[1],S[2],S[3],MOI.mask[3]],1)});
  // the cope falls over the top of it
  rzPart(()=>rzPoly([[sx-6,sy-2],[sx,sy-5],[sx+4,sy-3],[sx+3+(e[0]-sx)*.5,sy+(e[1]-sy)*.5-2],[sx+4+(e[0]-sx)*.36,sy+7+(e[1]-sy)*.4],[sx+1,sy+11],[sx-3,sy+7]],(x,y)=>y<sy?Li[3]:x>sx+3?Li[2]:x>sx-2?Li[3]:Li[2]))};

// Prior: a third again as tall, robed to the ground, a broken iron ring standing behind the skull. The hand-cannon is laid over (RZA.cannon)
RZA.prior=p=>{const w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*1.4:p.b*.7,air=p.a==='air',fl=p.a==='flinch',ln=fl?-4:w?1.5:0,sx=ln,sy=-52+by,X=sx+2,Y=-64+by,q=w?c*2:p.b*.8;
  // the ring
  const hy=Y-1+Math.round(p.b*.8);
  rzPart(()=>{const R=15.5;for(let y=-20;y<=20;y++)for(let x=-20;x<=20;x++){const d=Math.hypot(x,y),a=Math.atan2(y,x);if(d>R+1.6||d<R-2.2)continue;if(a>-1.02&&a<-.62)continue;rzp(X-3+x,hy+y,d>R+.5?25:d>R-1?24:23)}
    for(let k=0;k<12;k++){const a=k*Math.PI/6;if(a>4.9&&a<5.9)continue;rzLimb(X-3+Math.cos(a)*(R+1),hy+Math.sin(a)*(R+1),1.4,X-3+Math.cos(a)*(R+(k%3?3.4:6.4)),hy+Math.sin(a)*(R+(k%3?3.4:6.4)),.5,RZM.iron)}});
  rzPart(()=>{for(const a of[-1.06,-.58])for(let r=13;r<18;r++)rzr(X-3+Math.cos(a)*r,hy+Math.sin(a)*r,2,2,r>15?36:35);for(const[a0,n]of[[2.5,5],[1.1,4]])for(let i=0;i<n;i++)rzp(X-3+Math.cos(a0+i*.05)*(13.6+i*.9),hy+Math.sin(a0+i*.05)*(13.6+i*.9),35)},0);
  if(air){rzLeg(-4,-24,-11,-3,12,12,4,RZM.iron,RZM.iron,1);rzLeg(4,-24,10,-6,12,12,4,RZM.iron,RZM.iron,0)}
  // robe to the ground
  const hem=air?-9:0;
  rzPart(()=>rzPoly([[sx-9,sy+4],[sx+9,sy+4],[14,-22],[19+q,hem],[13+q,hem-3],[8+q,hem],[2,hem-2],[-4+q,hem],[-10+q,hem-3],[-15+q,hem],[-21+q*1.4,hem-1],[-14,-24]],(x,y)=>{const u=x-sx*(1+y/52),v=u/(9+(y-sy)*.2);return v>.72?13:v>.42?12:v>.3?10:v>-.12?12:v>-.24?10:v>-.62?11:10}));
  if(w&&!air)rzPart(()=>{rzr(6+c*7,-3,8,3,22);rzr(-9-c*7,-3,7,3,22)});
  // the stole, bone, with a burning thread
  rzPart(()=>{rzPoly([[sx+1,sy+2],[sx+8,sy+3],[11+q*.5,-12],[8+q*.5,-9],[5+q*.5,-12]],(x,y)=>x>sx+6?17:16)});rzPart(()=>{for(let i=0;i<4;i++){const y=sy+11+i*8,x=sx+5+i*1;rzr(x-1,y,3,1,33);rzr(x,y-1,1,4,33)}},0);
  // chains across the robe, keys
  rzPart(()=>{rzChain(sx-11,sy+16,sx+4,sy+22,5);rzChain(sx-12,sy+24,sx+3,sy+25,7);rzr(sx-5,sy+33,2,6,33);rzr(sx-6,sy+38,4,2,33);rzr(sx-1,sy+33,2,5,30)},0);
  // the mantle: a great crusted collar
  rzPart(()=>{rzPoly([[sx-6,sy-6],[sx+7,sy-6],[sx+14,sy+1],[sx+16,sy+9],[sx+10,sy+7],[sx+7,sy+12],[sx+2,sy+8],[sx-4,sy+13],[sx-8,sy+8],[sx-14,sy+12],[sx-16,sy+3],[sx-12,sy-3]],(x,y)=>{const u=x-sx;return y<sy-1&&u>-6?17:u>7?17:u>-2?16:u>-9?15:14})});
  rzPart(()=>{for(const[a,b]of[[-12,1],[-9,4],[-13,5],[10,2],[12,5]])rzBarn(sx+a,sy+b);rzWeed(sx-13,sy+8,17,p.b+(p.f||0),2);rzWeed(sx-8,sy+9,11,1+p.b+(p.f||0),2)},0);
  // the mask, under a drowned cowl
  rzPart(()=>rzPoly([[X-9,Y+9],[X-9,Y-3],[X-5,Y-9],[X+2,Y-10],[X+8,Y-5],[X+8,Y+1],[X+3,Y+9]],(x,y)=>x>X+4?13:x>X-3?12:11));
  moMask(X+2.6,Y+1,.96,fl);
  rzPart(()=>rzPoly([[X-9,Y-3],[X-5,Y-9],[X+2,Y-11],[X+8,Y-7],[X+9,Y-2],[X+6,Y-6],[X+1,Y-7],[X-4,Y-4],[X-6,Y+2]],(x,y)=>x>X+3?13:12));
  if(air){const g=p.i*1.57;rzArm(6,-45,18+Math.cos(g)*7,-56+Math.sin(g)*9,13,13,1,4,[10,10,11,12]);rzArm(-4,-45,-17+Math.sin(g)*7,-54+Math.cos(g)*9,13,13,-1,5,RZM.ox)}};
RZA.cannon=p=>{const C=Math.cos(p.a),Z=Math.sin(p.a),at=(u,v)=>[4+C*u-Z*v,-36+Z*u+C*v],bar=(u0,v0,u1,v1,r0,r1,M)=>{const a=at(u0,v0),b=at(u1,v1);rzLimb(a[0],a[1],r0,b[0],b[1],r1,M,1)},hf=at(20,3),hn=at(9,4.5);
  {const k=rzIK(6,-45,hf[0],hf[1],12,13,-1);rzPart(()=>{rzLimb(6,-45,3.4,k[0],k[1],3.2,[10,10,11,12]);rzLimb(k[0],k[1],3.2,hf[0],hf[1],2.4,[10,10,11,12])})}
  rzPart(()=>bar(0,1,28,0,4,4,RZM.iron));rzPart(()=>bar(26,0,33,0,4.6,6.6,RZM.iron));rzPart(()=>bar(34,-5.4,34,5.4,2,2,RZM.iron));rzPart(()=>{bar(6,0,8,0,5,5,RZM.bone);bar(18,0,20,0,5,5,RZM.bone)});
  rzPart(()=>{const a=at(35,-3),b=at(35,3),m=at(35.5,-1.5),n=at(35.5,1.5);rzLimb(a[0],a[1],1.6,b[0],b[1],1.6,[35,35,35,35],1);rzLimb(m[0],m[1],1,n[0],n[1],1,[37,37,37,37],1);const g=at(13,-1);rzr(g[0]-1,g[1]-1,3,3,35);rzp(g[0],g[1],37)},0);
  rzPart(()=>rzBlob(hf[0],hf[1],2.6,2.6,0,RZM.bone));
  {const k=rzIK(-2,-46,hn[0],hn[1],11,11,-1);rzPart(()=>{rzLimb(-2,-46,5,k[0],k[1],5,RZM.ox);rzLimb(k[0],k[1],5,hn[0],hn[1],3.6,RZM.ox)});rzPart(()=>rzBlob(hn[0],hn[1],3.2,3.2,0,RZM.bone))}};

/* ---- baking ---- a finished pose becomes: the body with its outline, and the outline's lit edges as masks for the rim light */
const RZF=new Map();
function rzBake(kind,p){const q=RZQ.big[kind];if(!q)return rzBake1(kind,p);const k={W:RZQ.W,H:RZQ.H,OX:RZQ.OX,OY:RZQ.OY,low:0};Object.assign(RZQ,q);try{return rzBake1(kind,p)}finally{Object.assign(RZQ,k)}}
function rzBake1(kind,p){const W=RZQ.W,H=RZQ.H;if(!RZRGB)rzPal();RZB=new Uint8Array(W*H);RZA[kind](p);const B=RZB,o=new Uint8Array(W*H);RZL=RZB=null;B.fill(0,(RZQ.OY+1+(RZQ.low||0))*W);// nothing below the soles, unless a hand has to reach down for the ground (low)

  let x0=W,y0=H,x1=0,y1=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!B[i]&&(B[i-1]||B[i+1]||B[i-W]||B[i+W]))o[i]=1;if(B[i]||o[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const w=x1-x0+1,h=y1-y0+1,out=()=>{const c=mk(w,h),g=c.getContext('2d');return{c,g,d:g.createImageData(w,h)}},b=out(),l=out(),r=out(),set=(L,x,y,c,a=255)=>{const j=((y-y0)*w+x-x0)*4;L.d.data[j]=c[0];L.d.data[j+1]=c[1];L.d.data[j+2]=c[2];L.d.data[j+3]=a},WH=[255,255,255];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(B[i])set(b,x,y,rzCloth(kind,B[i],RZRGB[B[i]]));else if(o[i]){set(b,x,y,RZRGB[1]);const up=B[i+W];if(B[i+1]||up)set(l,x,y,WH,B[i+1]?255:150);if(B[i-1]||up)set(r,x,y,WH,B[i-1]?255:150)}}
  for(const L of[b,l,r])L.g.putImageData(L.d,0,0);
  // the burning pixels, gathered into a few glows
  const cell={};for(let i=0;i<B.length;i++)if(B[i]>=35&&B[i]<38){const x=i%W,y=(i-x)/W,q=(x>>3)+','+(y>>3),e=cell[q]||(cell[q]=[0,0,0]);e[0]+=x;e[1]+=y;e[2]++}
  const g=Object.values(cell).filter(e=>e[2]>2).map(e=>[e[0]/e[2]-RZQ.OX+.5,e[1]/e[2]-RZQ.OY+.5,Math.min(15,6+e[2]*.7)]);
  return{g,b:b.c,l:l.c,r:r.c,x:x0-RZQ.OX,y:y0-RZQ.OY,w,h}}
// their value under the game's light, in one place: the lit renderer lifts everything that stands near a lamp, so they start darker there
const RZDIM={lit:.45,classic:.58,sat:1.6,cloth:.52};// sat: how far their cloth is pushed from grey (30 Dec, Jarred: "a little *too* monochrome amongst everything else")
let RZRGB=null;
/* (30 Dec) each trade's own cloth, worn thin: weed on the Peons, sea-wool on the Acolytes, rust, saffron, sackcloth, choir blue, verdigris. Only cloth takes it, by its own brightness.
   [colour, how much of it] */
const RZCLOTH={peon:['#4f7a4a',.8],acolyte:['#26808a',.9],pavise:['#9a4c28',.75],thurifer:['#c08a1e',.9],penitent:['#8f5a30',.85],chorister:['#3f5cba',.9],pontifex:['#2f8a6c',.85],prior:['#b02028',.25]};
const RZCLSET={};
function rzCloth(kind,i,c){const h=RZCLOTH[kind];if(!h)return c;let M=RZCLSET.m;if(!M){M=RZCLSET.m=new Map();const put=(L,k)=>{for(const q of L||[])if(!M.has(q))M.set(q,k)};for(const k of['vest','ox','sea','weed'])put(RZM[k],1);for(const[k,a]of[['dark',1],['linen',1],['cold',.8],['stone',.45]])put(MOI[k],a)}
  const m=M.get(i);if(!m)return c;const q=v2rgb(h[0]),L=a=>a[0]*.3+a[1]*.59+a[2]*.11,s=L(c)/L(q),k=h[1]*m*RZDIM.cloth;return[0,1,2].map(j=>clamp(Math.round(c[j]+(q[j]*s-c[j])*k),0,255))}
function rzPal(){const k=LIT.ok?RZDIM.lit:RZDIM.classic;return RZRGB=RZQ.pal.map((c,i)=>{if(!c)return[0,0,0];const a=v2rgb(c);if(i<2||i>33&&i<38||i>=RZQ.lit)return a;const m=(a[0]+a[1]+a[2])/3;return a.map(v=>clamp(Math.round((m+(v-m)*RZDIM.sat)*k),0,255))})}
function rzFrame(kind,p){const k=kind+JSON.stringify(p);let f=RZF.get(k);if(!f)RZF.set(k,f=rzBake(kind,p));return f}

/* ==== 5. drawing ==== */
const RZV=new WeakMap(),RZT=new Map();let RZG=[],RZGLOW=null;
function risenOn(t){return (!S.train||!!S.wake)&&!!t.risen&&!t.warden&&!!RZA[t.gk]}
const RZTOP={pontifex:29,peon:23,acolyte:31,pavise:36,thurifer:33,prior:46,mosaic:43,tessera:34,penitent:23,chorister:47};// how tall each one looks, in world px, for the tags
function rzGlow(){if(RZGLOW)return RZGLOW;const c=RZGLOW=mk(33,33),g=c.getContext('2d'),q=g.createRadialGradient(16.5,16.5,0,16.5,16.5,16);q.addColorStop(0,'rgba(255,120,50,.42)');q.addColorStop(.3,'rgba(255,92,30,.15)');q.addColorStop(1,'rgba(255,70,20,0)');g.fillStyle=q;g.fillRect(0,0,33,33);return c}
// a rim mask in the colour of the light that catches it (colours are rounded so few are ever needed)
function rzTint(m,c){const q=c.map(v=>Math.min(255,(v>>5<<5)+24)),k=q.join();let M=RZT.get(m);if(!M){if(RZT.size>700)RZT.clear();RZT.set(m,M=new Map())}let o=M.get(k);if(!o){o=mk(m.width,m.height);const g=o.getContext('2d');g.drawImage(m,0,0);g.globalCompositeOperation='source-in';g.fillStyle=`rgb(${k})`;g.fillRect(0,0,o.width,o.height);M.set(k,o)}return o}
function rzState(t){let v=RZV.get(t);if(!v){v={ph:v2h(t.x|0,t.y|0)*6.28,aim:.12,ca:.4,cv:0,r0:null,seen:time};RZV.set(t,v)}return v}
// climbing: v.cs once it has left the ground, v.cu while it's going up the face (the hands go by height, so they never slide), not while it swings over the lip
function rzUp(t,v){if(v.cy===undefined||time-(v.ct0||0)>.25){v.cs=v.cu=false;v.cy=t.y;v.cx=t.x}v.ct0=time;
  if(t.y<v.cy-.01){v.cs=v.cu=true}else if(t.x!==v.cx)v.cu=false;v.cy=t.y;v.cx=t.x;return v.cs}
// half the lips they climb to have nothing under them but air: there they go up their own chain, hooked over the edge
function rzHook(t,v){const a=S.ev&&S.ev.wave&&S.ev.wave.find(a=>a.p===t),c=a&&a.climb;if(!c||!v.cs)return;
  if(v.hk!==c){v.hk=c;v.hl=null;const d=Math.sign(c[0]-c[2])||t.face,y=c[1]+1;let x=c[2];while(x!==c[0]&&(x-c[0])*d<0&&!isSolid(x,y))x+=d;let n=0,m=0;for(let q=y+5;q<t.y-3;q+=2){n++;for(let k=3;k<12;k+=2)if(isSolid(c[2]+d*k,q)){m++;break}}
    if(n>2&&m<n*.6)v.hl=[c[2]+d*7,x,y,t.y-2,d]}
  const h=v.hl;if(!h)return;const g=(x,y,i)=>{x=Math.round(x);y=Math.round(y);ctx.fillStyle='#0a0c12';ctx.fillRect(x-1,y-1,i?3:2,3);ctx.fillStyle=i?'#93a2ac':'#5f6d7a';if(i)ctx.fillRect(x-1,y,2,1);else ctx.fillRect(x,y-1,1,2)};
  for(let y=h[2],i=0;y<h[3];y+=2,i++)g(h[0]+(y>t.y?Math.sin(time*7+y*.12)*Math.min(2,(y-t.y)*.08):0),y,i%2);const L=Math.abs(h[1]-h[0]);for(let k=0;k<=L+3;k+=2)g(h[0]+Math.sign(h[1]-h[0]||h[4])*k,h[2]-1,k%4)}
// which pose they're in, and what's laid over it
function rzPose(t,v){const K=t.gk,Z=rzKind(t),b=Math.round(Math.sin(time*1.7+v.ph)*2)/2,gun=Z!==K?null:K==='acolyte'?'gun':K==='prior'?'cannon':null,rush=S.ev&&S.ev.k==='rush',P={b};
  const hit=HITFX.get(t),since=t.gtClaw!==undefined?time-t.gtClaw:9,flung=(t.air||t.skid)&&t.knocked||t.down>0;
  if(K==='pavise'){P.d=t.sh||0;P.up=risenDoor(t)?1:0}
  if(flung||t.air||t.wet){P.b=0;P.a='air';P.i=t.down>0?0:Math.floor(time*(flung?9:4)+v.ph)%4}
  else if(t.gtLeap){P.b=0;P.a='air';P.i=Math.floor(time*8)%4}
  else if(t.gtClimb&&rzUp(t,v)){P.b=0;if(v.cu&&(K==='peon'||K==='pontifex')){P.a='climb';P.i=(Math.floor(-t.y/2.6)%8+8)%8}else{P.a='haul';if(Math.floor(time*7)%2)P.b=1}}
  else if(t.gtWind){P.b=0;P.a=K==='thurifer'?'run':'wind';if(K==='thurifer')P.f=0}
  else if(since>=0&&since<.33&&K!=='thurifer'){P.b=0;P.a=K==='pavise'?'bash':'claw';if(K==='peon'||K==='pontifex')P.i=Math.min(2,Math.floor(since/.11))}
  else if(hit!==undefined&&time-hit>=0&&time-hit<.2){P.b=0;P.a='flinch'}
  else if(t.moving){P.b=0;P.f=Math.round((((t.anim||0)%6.2832)+6.2832)%6.2832/.7854)%8*.7854;if(rush&&K!=='pavise')P.a='run'}
  if(Z!==K)moPose(t,v,P);else if(risenStill(t)||K==='penitent')trPose(t,v,P);
  let over=null;if(gun&&!(P.a==='air')){const act=t===S.active,to=act?clamp(t.aim??0,-1.5,1.45):.12,k=1-Math.exp(-(FRAME_DT||.016)*(act?30:5));v.aim+=(to-v.aim)*k;over=[gun,{a:Math.round(v.aim*10)/10}]}
  return[Z,P,over]}
function rzPut(f,x,y,LT,blast,face){ctx.drawImage(f.b,x+f.x,y+f.y);
  for(const i of[0,1]){const o=LT.rims[i];if(o.w<.03)continue;const m=(i===0)===(face>0)?f.l:f.r;ctx.globalAlpha=TRA*Math.min(.95,.12+o.w*.9);ctx.drawImage(rzTint(m,o.c),x+f.x,y+f.y);ctx.globalAlpha=TRA}
  if(blast>.03){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=TRA*Math.min(.45,blast*.6);ctx.drawImage(f.b,x+f.x,y+f.y);ctx.globalAlpha=TRA;ctx.globalCompositeOperation='source-over'}}
function rzGlows(f,x,y,k=1){if(!f.g.length)return;const G=rzGlow();ctx.globalCompositeOperation='lighter';for(const[a,b,r]of f.g){const z=r*k;ctx.drawImage(G,x+a-z,y+b-z,z*2,z*2)}ctx.globalCompositeOperation='source-over'}
// where the censer hangs, in the sprite's own pixels: a pendulum when still, whirled overhead in the rush
function risenCenserAt(t,v,P){const h=RZHAND.thurifer(P),dt=Math.min(.05,FRAME_DT||.016),L=P.a==='run'?21:19;
  if(v.ct!==time){v.ct=time;if(P.a==='run'){v.cv+=(12-v.cv)*Math.min(1,dt*7);v.ca+=v.cv*dt}
    else{if(Math.abs(v.ca)>3.1416)v.ca=((v.ca+3.1416)%6.2832+6.2832)%6.2832-3.1416;const e=v.cv*v.cv/2+30*(1-Math.cos(v.ca));v.cv+=(-30*Math.sin(v.ca)+(e<5?(v.cv>=0?1:-1)*5:-v.cv*1.6))*dt;v.ca+=v.cv*dt}}
  return[h[0],h[1],h[0]+Math.sin(v.ca)*L,h[1]+Math.cos(v.ca)*L*(P.a==='run'?.62:1)]}
let RZC=null;function rzCenser(){if(RZC)return RZC;const E={k:'#0a0c12',i:'#323c48',j:'#5f6d7a',h:'#93a2ac',a:'#b3300f',o:'#ff6420',y:'#ffae48',w:'#fff0c0'};
  return RZC=v2px(['.....kk.....','....khhk....','...kjhhik...','..kijhhjik..','.kkkkkkkkkk.','kjikjiikjiik','kiyoywwyoyik','koywwwwwwyok','koywwwwwwyok','kioywwwwyoik','kikoyyyyokik','.kjikooikjk.','..kijiijik..','...kkkkkk...'],E)}
function rzCenserPut(ax,ay,x,y,lit=1){const X=Math.round(x),Y=Math.round(y),n=Math.max(2,Math.round(Math.hypot(X-ax,Y-ay)/2));for(let i=0;i<n;i++){const u=i/n;ctx.fillStyle=i%2?'#5f6d7a':'#12151c';ctx.fillRect(Math.round(ax+(X-ax)*u),Math.round(ay+(Y-ay)*u),2,2)}
  if(lit){const q=Math.floor(time*9);ctx.fillStyle='#ff6420';for(let i=0;i<5;i++){const h=3+Math.floor(v2h(i,q)*7);ctx.fillRect(X-5+i*2,Y+1-h,2,h+2)}ctx.fillStyle='#ffae48';for(let i=1;i<4;i++){const h=2+Math.floor(v2h(i+9,q)*4);ctx.fillRect(X-5+i*2,Y+2-h,2,h+1)}}
  ctx.drawImage(rzCenser(),X-6,Y-1);if(lit){const z=20;ctx.globalCompositeOperation='lighter';ctx.drawImage(rzGlow(),X-z,Y+4-z,z*2,z*2);ctx.globalCompositeOperation='source-over'}}
const RZRISE=.95;// seconds the hauling-up takes to look finished (they're solid, and playing, from GT_IN.each)
function risenDraw(t){const v=rzState(t),k=scale*DPR*PX;let rise=1;
  if(t.gin<1&&v.r0===null)v.r0=time;if(v.r0!==null){rise=(time-v.r0)/RZRISE;if(rise>=1||rise<0){v.r0=null;rise=1}}
  const[K,P,over]=rzPose(t,v),A=animPose(t),LT=lightOn(t),hit=HITFX.get(t),fl=hit!==undefined&&time-hit>=0&&time-hit<.08?.55:0;
  if(rise<1&&(K==='peon'||K==='pontifex'||K==='tessera')){P.b=0;P.a='haul';delete P.f}
  const f=rzFrame(K,P),bob=t.wet?Math.sin(time*2.4+t.x)*1.2:0,sq=Math.max(t.sq||0,A.sq*.6);
  if(t.gtClimb&&!t.gtLeap&&P.a!=='air')rzHook(t,v);
  ctx.save();ctx.translate(t.x,t.y+1+bob);if(A.tilt){ctx.translate(0,-10*Math.min(1,Math.abs(A.tilt)));ctx.rotate(A.tilt);ctx.translate(0,10*Math.min(1,Math.abs(A.tilt)))}ctx.scale(t.face*PX*A.sx*(1+sq*.16),PX*(1-sq*.22));
  const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=k<.95;if(k<.95)ctx.imageSmoothingQuality='high';
  let dy=0;if(rise<1){const e=1-Math.pow(1-rise,2.2);dy=Math.round((1-e)*-f.y*(K==='peon'?.86:1));ctx.beginPath();ctx.rect(-80,-140,160,140);ctx.clip();ctx.translate(Math.round(Math.sin(time*46)*(1-rise)*1.4),0)}
  const bl=Math.max(LT.blast,fl),thu=K==='thurifer'?risenCenserAt(t,v,P):null,rec=over&&RECOIL.get(t),kick=rec!==undefined&&rec!==null&&time-rec>=0&&time-rec<.16?Math.round(5*(1-(time-rec)/.16)):0;
  if(thu&&P.a==='run'&&Math.cos(v.ca)<0)rzCenserPut(thu[0],thu[1]+dy,thu[2],thu[3]+dy);
  rzPut(f,0,dy,LT,bl,t.face);rzGlows(f,0,dy);
  if(over){const g=rzFrame(over[0],over[1]),wob=P.f!=null?Math.round(-Math.abs(Math.sin(P.f))*1.4):Math.round(P.b*.6);rzPut(g,-kick,dy+wob,LT,bl,t.face);rzGlows(g,-kick,dy+wob)}
  if(thu&&!(P.a==='run'&&Math.cos(v.ca)<0))rzCenserPut(thu[0],thu[1]+dy,thu[2],thu[3]+dy);
  ctx.imageSmoothingEnabled=sm;ctx.restore();
  // they never stop dripping; embers come off a lit censer
  if(!S.paused&&RR()<(FRAME_DT||.016)*(rise<1||time-(v.up||-9)<1.5?14:1.6))parts.push({k:'splash',x:t.x+(RR()-.5)*13,y:t.y-3-RR()*18,vx:0,vy:10+RR()*30,life:.35,max:.6});
  if(thu&&!S.paused&&RR()<(FRAME_DT||.016)*9)parts.push({k:'ember',x:t.x+t.face*thu[2]*PX,y:t.y+thu[3]*PX,vx:(RR()-.5)*26,vy:-20-RR()*40,life:.4+RR()*.5,max:.9});
  if(rise<1)v.up=time}
/* the dead go back to water: they fold and sink where they stood, and a black pool closes over them */
function risenGhost(t,dig){if(!risenOn(t))return;RZG.push({K:rzKind(t),dig,m:t.mos?mosGlass(t):0,x:t.x,y:t.y,f:t.face,t0:time,d:t.sh||0,air:!!(t.air||t.wet)});if(RZG.length>14)RZG.shift()}
function risenFallen(){if(!RZG.length)return;RZG=RZG.filter(g=>time>=g.t0&&time-g.t0<1.5);for(const g of RZG){const u=(time-g.t0)/(g.dig?.95:.5),P={b:0,a:'flinch'};if(g.K==='pavise'){P.d=g.d;P.up=0}if(g.m)P.m=g.m;if(g.dig){P.a='dig';P.i=Math.floor(u*7)%2}if(g.K==='penitent')P.s=0;
    ctx.save();ctx.translate(g.x,g.y+1);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=scale*DPR*PX<.95;ctx.scale(g.f*PX,PX);
    if(u<1){const f=rzFrame(g.K,P),dy=Math.round(u*u*-f.y);ctx.save();ctx.beginPath();ctx.rect(-80,-140,160,140);ctx.clip();if(g.air)ctx.globalAlpha=1-u;ctx.translate(Math.round(Math.sin(u*22)*1.5),0);ctx.drawImage(f.b,f.x,f.y+dy);rzGlows(f,0,dy,1-u);ctx.restore()}
    if(!g.air){const w=Math.round(Math.sin(Math.min(1,(time-g.t0)/1.5)*3.1416)*17);ctx.fillStyle='#0a1016';ctx.fillRect(-w,-1,w*2,2);ctx.fillRect(-w+3,-2,w*2-6,1);ctx.fillStyle='#4f7f8c';ctx.fillRect(-w+4,-2,Math.max(0,w-3),1)}
    ctx.imageSmoothingEnabled=sm;ctx.restore()}}
function risenCenserDraw(p){ctx.save();ctx.translate(p.x,p.y);ctx.scale(PX,PX);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;rzCenserPut(-Math.round(p.vx*.05)-3,-15,0,-5);ctx.imageSmoothingEnabled=sm;ctx.restore()}
// their light: a sick ember, never a faction's colour
function risenLight(L,t){if(!risenOn(t))return false;if(t.gin<=0)return true;const s=Math.sin(time*2.1+t.x)*.05;
  if(t.gk==='thurifer'){const v=rzState(t),h=RZHAND.thurifer({b:0});L.push({x:t.x+t.face*(h[0]+Math.sin(v.ca)*19)*PX,y:t.y+(h[1]+6+Math.cos(v.ca)*19)*PX,r:84,c:[255,128,48],i:.36+s,h:.05})}
  else if(mosLight(L,t));
  else if(!t.mos&&trLight(L,t));
  else if(t.gk==='prior')L.push({x:t.x,y:t.y-36,r:60,c:RISEN.rgb,i:.2+s,h:.04});
  else L.push({x:t.x+t.face*6,y:t.y-(t.gk==='peon'?14:20),r:32,c:RISEN.rgb,i:.11+s*.5,h:0});
  return true}
// in the Ascent the side you fight wears the ember, not some faction's colour
let RZTEAM=null;
function risenSkin(starting){const f=S.cfg&&S.cfg.gaunt&&GT&&(starting||S.phase!=='title')&&(!S.train||S.wake)&&!gtRival()?GT.foe:-1;if(RZTEAM&&RZTEAM.f!==f){Object.assign(TEAM[RZTEAM.f],{col:RZTEAM.col,rgb:RZTEAM.rgb});RZTEAM=null}
  if(f>=0&&!RZTEAM){RZTEAM={f,col:TEAM[f].col,rgb:TEAM[f].rgb};Object.assign(TEAM[f],{col:RISEN.col,rgb:RISEN.rgb})}}
// the ember down the hole lights the stone round it, so you can find it from across the map
function omenLights(L){if(!GT||!GT.shimmer||GT.hush||!(S.cfg&&S.cfg.gaunt))return;for(const o of GT.pend)if(risenOn(o))L.push({x:o.x,y:o.y-10,r:92+Math.sin(time*5+o.x)*10,c:RISEN.rgb,i:.5+.14*Math.sin(time*5+o.x),h:.05})}
// where the next of them will come up: the stone splits and glows (or the water boils)
function risenOmen(o,k){if(!risenOn(o))return false;const z=PX*k,wet=risenWetAt(o),seed=o.x|0,f=.5+.5*Math.sin(time*5+o.x);ctx.save();ctx.translate((o.x-cam.x)*k,(o.y+1-cam.y)*k);ctx.scale(z,z);
  if(wet){for(let i=0;i<3;i++){const u=(time*.7+i/3)%1,w=Math.round(6+u*20);ctx.globalAlpha=(1-u)*.9;ctx.fillStyle='#05080c';ctx.fillRect(-w,-1-i,w*2,2);ctx.fillStyle='#7fb0bc';ctx.fillRect(-w,-2-i,5,1);ctx.fillRect(w-5,-2-i,5,1)}ctx.globalAlpha=1;
    for(let i=0;i<6;i++){const u=(time*1.3+v2h(seed,i))%1;ctx.fillStyle='#9fc6cf';ctx.fillRect(Math.round((v2h(i,seed)-.5)*26),Math.round(-u*13),2,2)}}
  else{// (30 Dec, Jarred) "the little orange indicator we had originally, but made slightly more obvious": the crack and its embers, half as wide again, white-hot in the middle, with the glow standing over it. No sign, nobody in it
    const gy=x=>{const X=Math.round(o.x+x*PX),Y=Math.round(o.y)+1;if(X<0||X>=W)return null;for(let d=0;d<27;d++)for(const e of d?[d,-d]:[0]){const y=Y+e;if(y>1&&y<H&&solid[y*W+X]&&!solid[(y-1)*W+X])return Math.round(e/PX)}return null};// it runs along the stone, and stops where the stone does
    ctx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const h=12+i*9,w=22-i*4;ctx.globalAlpha=(.1+.07*f)*(1-i*.14);ctx.fillStyle='#ff6420';ctx.fillRect(-w,-h,w*2,h)}ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    const n=15,P=[[-30,0]];for(let i=0;i<n;i++)P.push([-26+i*4,-1-Math.round(v2h(seed,i)*4)]);const Q=P.map(([x])=>gy(x+2)),mid=n>>1;for(const s of[-1,1])for(let i=mid+s,last=Q[mid]??0;i>=0&&i<n;i+=s){if(Q[i]===null||last===null||Math.abs(Q[i]-last)>4)Q[i]=last=null;else last=Q[i]}for(let i=0;i<n;i++){const g=Q[i];if(g===null)continue;const x=P[i][0],y=P[i][1]+g,Y=P[i+1][1]+g;ctx.fillStyle='#07090f';ctx.fillRect(x-1,Math.min(y,Y)-2,6,7)}
    for(let i=0;i<n;i++){const g=Q[i];if(g===null)continue;const x=P[i][0],m=Math.round((P[i][1]+P[i+1][1])/2)+g,c=Math.abs(i-(n-1)/2);ctx.fillStyle=f>.4?'#ff6420':'#d8460f';ctx.fillRect(x,m-1,4,c<5?3:2);if(c<4.5){ctx.fillStyle=f>.4?'#ffd08a':'#ff9a4a';ctx.fillRect(x,m,4,1)}}
    for(let i=0;i<11;i++){const u=(time*.9+v2h(seed,i+20))%1,q=i%3?3:2;ctx.fillStyle=i%4===3?'#6d717b':i%2?'#ffb35c':'#ff7a2c';ctx.globalAlpha=1-u*u;ctx.fillRect(Math.round((v2h(i,seed+3)-.5)*46+Math.sin(time*2+i)*2),Math.round(-u*(i%4===3?12:46)),q,q)}ctx.globalAlpha=1}
  ctx.restore();return true}

/* ==== 6. tags ==== rank and file: a sign and their HP in tens. The Prior, the Bellwarden and your own squad keep their names */
const RZSIGN={penitent:['...x.x...','.x.....x.','x.......x','...xxx...','.xxxxxx..','xxxxxxxxx','xx....xxx','.........','.........'],
  chorister:['......xx.','...xx.xx.','...xx.xx.','xx.xx.xx.','xx.xx.xx.','xx.xx.xx.','xx.xx.xx.','xxxxxxxx.','.xxxxxx..'],
  peon:['x..x..x..','xx.xx.xx.','.x..x..x.','.xx.xx.xx','..x..x..x','..x..x..x','.xxxxxxx.','.xxxxxx..','..xxxx...'],
  acolyte:['.........','.........','xx......x','xxxxxxxxx','xxxxxxxxx','.xx.x....','.xx......','xx.......','.........'],
  pavise:['...xxx...','..xxxxx..','.xxxxxxx.','.xx.x.xx.','.xx.x.xx.','.xxxxxxx.','.xxxxxxx.','.xxxxxxx.','.xxxxxxx.'],
  pontifex:['.........','x.......x','xx.....xx','xxxxxxxxx','.xxxxxxx.','.x.x.x.x.','.x.x.x.x.','xx.x.x.xx','.........'],
  thurifer:['...x.....','....x....','...x.....','....x....','..xxxxx..','.xx.x.xx.','.x.x.x.x.','.xxxxxxx.','..xxxxx..'],
  mosaic:['..xxxxx..','.x..x..x.','x...x...x','x...x...x','xxxxxxxxx','x...x...x','x...x...x','.x..x..x.','..xxxxx..'],
  tessera:['....x....','...xxx...','..xx.xx..','.xx...xx.','xxx.x.xxx','.xx...xx.','..xx.xx..','...xxx...','....x....'],
  prior:['..xxx.x..','.x.....x.','x......xx','x.......x','x.......x','x.......x','x.......x','.x.....x.','..xxxxx..']};
const RZGL={};function rzGlyph(k){if(RZGL[k])return RZGL[k];const R=RZSIGN[k],c=mk(11,11),g=c.getContext('2d'),a=v2px(R,{x:'#07090f'}),b=v2px(R,{x:RISEN.col});for(const[x,y]of[[0,1],[2,1],[1,0],[1,2]])g.drawImage(a,x,y);g.drawImage(b,1,1);return RZGL[k]=c}
function risenTag(t,s){if(!risenOn(t)||t.prior)return false;const n0=Math.max(1,Math.ceil((t.gtMax||t.hp)/10)),n=Math.max(n0,Math.ceil(t.hp/10)),pw=(coarse?1.9:3)*s,gp=(coarse?.7:1)*s,w=n*(pw+gp)-gp,g=(coarse?8.5:11)*s,h=(coarse?4.5:6)*s,W0=g+2.5*s+w,x=t.x-W0/2,y=t.y-RZTOP[rzKind(t)]-(coarse?1:4)-g-(t.load?15:0);
  ctx.fillStyle='rgba(5,7,11,.8)';ctx.fillRect(x-1.5*s,y-1*s,W0+3*s,g+2*s);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(rzGlyph(rzKind(t)),x-.5*s,y-.5*s,g+1*s,g+1*s);ctx.imageSmoothingEnabled=sm;
  for(let i=0;i<n;i++){const u=clamp(t.hp/((t.gtMax||n0*10)/n0)-i,0,1)/* every pip full at full health, 45 included */,X=x+g+2.5*s+i*(pw+gp);ctx.fillStyle='rgba(120,60,44,.55)';ctx.fillRect(X,y+(g-h)/2,pw,h);if(u>0){ctx.fillStyle=i<n0?RISEN.col:'#eef1ff';/* sung past full (trades.js) */ctx.fillRect(X,y+(g-h)/2+h*(1-u),pw,h*u)}}
  return true}
