/* ==== CURSED CRATES (25 Dec, Jarred) ====
   Any crate can be cursed, and none of them show it. Open one and a single curse lands on you, then the crate pays out as normal: a random con
   on top of the pro you picked. "That way there's no 'pick the least bad each time'."

   A curse belongs to the squad that opened the crate (e.tm), so it works the same in the Ascent and in Skirmish, against the CPU or online.
   State is plain data in S.cu, so it travels in the online snapshot:
     S.cu = { a: [curses in force], used: [ids this climb or match has had], fl: how many this floor }
     a curse = { id, tm: squad, w: who opened it, f: the other one (Trade places, Bound), on: in force yet, left: turns, d: its own bits }
   When it bites: 'now' at once; 'floor' from now until the floor ends (four turns in Skirmish); a number is that many of the squad's own turns,
   starting with the NEXT one, so you always get one last normal turn with whatever you just picked.
   Hooks are one-liners in index.html, all named cu*. EVERY NUMBER IS IN CUW. #curse in the address curses every crate and puts a list of them
   in the pause menu; #curse=moon (any id) makes it always that one. */
var CUW={odds:1/6,oddsMP:1/5,floor:2,perFloor:1,mpTurns:4,hold:2.6,show:1700,
  moon:.42,soft:2,softMax:60,slip:[1.42,1.12],rise:46,wobble:1.6,
  pop:{r:32,dmg:30},potato:{r:40,dmg:42},back:{r:.85,rMax:46,dmg:.6,dMax:60},pin:.72,gift:2.4,dark:.955,darkR:.75,darkI:1.03,/* (26 Dec, Jarred: "15% darker") the dark itself, how far a light reaches into it, how much it clears. Measured: the field is 15% dimmer than at .94, .8, 1.1 */
  warp:[3.2,2,1.2]};
var CU={
  water:{n:'High water',at:'now',s:c=>'The sump rises, right now.'},
  swap:{n:'Trade places',at:'now',s:c=>`${c.a} just swapped spots with ${c.b}.`},
  gift:{n:'Parting gift',at:'now',s:c=>`There's a live mine at ${c.a}'s feet. Run.`},
  moon:{n:'Moonfall',at:'floor',s:c=>`Gravity lets go ${c.till}.`},
  soft:{n:'Soft stone',at:'floor',s:c=>`Every blast digs twice as deep ${c.till}.`},
  slip:{n:'Slippery',at:'floor',s:c=>`${c.Y} squad gets knocked twice as far ${c.till}.`},
  vol:{n:'Volatile',at:'floor',s:c=>`Anyone who dies blows up ${c.till}.`},
  bound:{n:'Bound',at:'floor',s:c=>`${c.a} and ${c.b} are tied together. Hurt one and you hurt both.`},
  potato:{n:'Hot potato',at:'hold',t:3,s:c=>`${c.a} is holding a live charge. Hit someone to pass it on. It blows in three turns.`},
  mark:{n:'Marked',at:'hold',t:2,s:c=>`They all go for ${c.a} for two rounds.`},
  stag:{n:'Seized up',t:1,s:c=>`From ${c.y} next turn, nobody can move for a round. Everybody can still shoot.`},
  frag:{n:'Frags only',t:3,s:c=>`For ${c.y} next three turns.`},
  dip:{n:'Lucky dip',t:3,s:c=>`A random weapon every turn, for ${c.y} next three.`},
  dark:{n:'Lights out',t:2,s:c=>`For ${c.y} next two turns.`},
  cross:{n:'Crossed wires',t:2,s:c=>`Left is right and up is down, for ${c.y} next two turns.`},
  head:{n:'Headstand',t:1,s:c=>`${c.Y} next turn is upside down.`},
  poss:{n:'Possessed',t:1,s:c=>`Something else plays ${c.y} next turn. It's on ${c.y} side. Mostly.`},
  gale:{n:'Gale',t:3,s:c=>`Full wind for ${c.y} next three turns.`},
  pin:{n:'Pinball',t:3,s:c=>`${c.Y} shells bounce once before they blow, for three turns.`},
  back:{n:'Return to sender',t:3,s:c=>`For three turns, any shell that misses comes back.`},
  sleep:{n:'Sleepwalker',t:3,s:c=>`${c.Y} squad wakes up somewhere else, three turns running.`}};
// what a CPU squad can be given: the rest are about what a person sees or presses
var CU_CPU=['water','swap','gift','moon','soft','slip','vol','bound','potato','stag','frag','dip','gale','pin','back','sleep'];
// Lucky dip: what can come up, and how often. The CPU only gets what it knows how to fire
var CU_DIP=[['mortar',2],['rail',2],['chain',2],['fist',3],['scatter',3],['bolter',3],['las',3],['flamer',3],['moth',2],['bell',3],['mine',2],['sun',2],['votive',2],['buster',2],['lance',1],['minigun',1],['cherub',1],['pod',1]],CU_DIPCPU=['mortar','rail','chain','fist','scatter','bolter','las','flamer','moth','sun','lance','minigun','cherub'];
var CU_HASH=(()=>{const m=/(?:^#|&)curse(?:=(\w+))?(?:&|$)/.exec(location.hash);return m?m[1]&&CU[m[1]]?m[1]:'all':''})();
// the #curse switch is one player's, so it never counts online: two devices with different odds would play two different matches (netplay.py turns it on for both)
function cuForce(){return S.mode==='online'&&!window.CU_NET?'':CU_HASH}
var CURSE_COL={ink:'#0a0304',deep:'#4a0711',mid:'#c3122b',hot:'#ff4a3d',core:'#ffd7a8',txt:'#ff6a5e'};
var CUH=0,CUB=0,CUT=0;// foes hurt so far, a bond already passing damage on, the card's timer

/* ---- asking ---- */
function cuGet(id,tm){const q=S.cu;if(!q||!q.a.length)return null;for(const e of q.a)if(e.id===id&&e.on&&(tm===undefined||e.tm===tm))return e;return null}
function cuOn(id,tm){return !!cuGet(id,tm)}
const cuAsc=()=>!!(S.cfg&&S.cfg.gaunt&&GT);
const cuCpu=tm=>!!(S.ctl&&S.ctl[tm]==='c');
// does this turn look different? The cursed player's own turns. Online both screens show it (Jarred: "They're basically seeing how their opponent is playing")
function cuMine(id){return S.phase!=='title'&&S.phase!=='over'&&S.phase!=='event'&&!!S.active&&S.active.team===S.team&&cuOn(id,S.team)&&!cuCpu(S.team)}
const cuFlip=()=>cuMine('head');
function cuTool(w){return w.cat==='Tools'}
// Frags only and Lucky dip put everything else away; Possessed keeps its hands off anything you can run out of. Tools always work
function cuLocked(tm,w){if(!S.cu||!S.cu.a.length||cuTool(w))return false;const e=cuGet('frag',tm)||cuGet('dip',tm);if(e)return w.id!==(e.id==='frag'?'frag':e.d.id);return w.ammo>=0&&cuOn('poss',tm)}
function cuHand(tm){const e=cuGet('dip',tm);return e?e.d.id:cuOn('frag',tm)?'frag':'mortar'}
function cuHold(tm){const id=cuHand(tm),w=WP[id],t=S.active;S.weapon[tm]=id;S.shots=gtShots(w);S.target=null;if(w.kind==='target'&&t){const f=foesOf(t).sort((a,b)=>Math.abs(a.x-t.x)-Math.abs(b.x-t.x))[0];S.target={x:f?f.x:t.x+t.face*150,y:0}}if(w.kind==='pod'&&t)t.aim=Math.min(t.aim,-.87);updWeapUI()}
// left is right, up is down
function cuX(){return S.cu&&S.cu.a.length&&cuOn('cross',S.team)&&!isCPU()?-1:1}
function cuTap(v,y0=24){const a=S.active;return cuX()<0&&a&&v?[Math.round(2*a.x-v[0]),Math.round(2*(a.y-y0)-v[1])]:v}
// Marked: who a CPU has been told to go for
function cuMarkFor(t){const e=cuGet('mark');if(!e||!t||!cuCpu(t.team)||!foe(t.team,e.tm))return null;const m=troopers[e.w];return m&&m.alive&&m.hp>0&&!m.podded?m:null}

/* ---- the roll ---- */
function cuLowest(t){let y=0;for(const o of troopers)if(o.alive&&!o.gk&&!o.warden&&!o.wet&&(!cuAsc()||o.team===t.team))y=Math.max(y,o.y);return y}
function cuRiseTo(t){return Math.max(60,sump-CUW.rise,cuLowest(t)+5)}// up to somebody's boots, never over them
function cuFoes(t){return troopers.filter(o=>o.alive&&o.hp>0&&foe(o.team,t.team)&&!o.warden&&!o.boss&&!o.prior&&!(o.gin<1)&&!o.air&&!o.wet&&!o.rope&&!o.haul&&!o.podded)}
function cuCan(id,t){if(cuCpu(t.team)&&!CU_CPU.includes(id))return false;
  switch(id){
    case'water':return !(GT&&cuAsc()&&GT.tide)&&!S.flood&&sump-cuRiseTo(t)>=14;
    case'swap':return !t.air&&!t.wet&&!t.rope&&!t.haul&&cuFoes(t).length>0;
    case'bound':return cuFoes(t).some(o=>o.hp>=15);
    case'gift':return !t.air&&!t.wet&&(S.phase==='aim'||S.phase==='retreat')&&t===S.active;
    case'mark':return t.hp>=40&&troopers.some(o=>o.alive&&foe(o.team,t.team)&&cuCpu(o.team));
    case'moon':case'soft':case'vol':case'stag':return !cuOn(id);// already the case for everyone
  }return true}
function cuNew(id,t){const e={id,tm:t.team,w:troopers.indexOf(t),f:-1,on:0,left:0,fresh:0,d:{}};
  if(id==='swap'||id==='bound'){const F=cuFoes(t);if(!F.length)return null;e.f=troopers.indexOf(F[Math.floor(Math.random()*F.length)])}return e}
function cuRoll(t){if(!t||!t.alive||t.hp<=0||S.train||S.esc||S.prep||NS.labTestOn)return null;const q=S.cu||(S.cu={a:[],used:[],fl:0}),A=cuAsc();
  if(q.a.some(e=>e.tm===t.team))return null;
  const X=cuForce();if(!X){if(A&&(GT.floor<CUW.floor||q.fl>=CUW.perFloor))return null;if(Math.random()>=(A?CUW.odds:CUW.oddsMP))return null}
  if(X&&X!=='all')return cuNew(X,t);
  const C=Object.keys(CU).filter(id=>!q.used.includes(id)&&cuCan(id,t));return C.length?cuNew(C[Math.floor(Math.random()*C.length)],t):null}
// what it says. The Ascent talks to you; in Skirmish everyone's reading, so it's "their"
function cuText(e){const A=cuAsc(),n=i=>troopers[i]?troopers[i].name:'someone';return CU[e.id].s({a:n(e.w),b:n(e.f),y:A?'your':'their',Y:A?'Your':'Their',till:A?'until the floor ends':'for the next four rounds'})}

/* ---- it lands ---- */
function cuFx(x,y,big){flashes.push({x,y,r:big?190:120,c:[255,42,44],life:.6,max:.6,i:big?.62:.5});parts.push({k:'ring',x,y,vx:0,vy:0,life:.5,max:.5,r:big?90:50,col:[255,70,60]});
  for(let i=0;i<(big?26:12);i++){const a=rnd(0,6.283),s=rnd(30,150);parts.push({k:'mote',x:x+rnd(-5,5),y:y+rnd(-10,8),vx:Math.cos(a)*s*.5,vy:Math.sin(a)*s-30,life:rnd(.4,1),max:1,col:i%3?'#ff4a3d':'#ffd7a8'})}}
function cuSfx(k){if(k==='open'){tone(98,46,1.5,.3,'sawtooth');tone(147,69,1.5,.2,'triangle');noise(1.1,900,.22);tone(311,294,1.7,.09,'sine')}else if(k==='tick'){tone(880,620,.09,.12,'square')}else tone(220,330,.35,.12,'triangle')}
function cuLand(e){const q=S.cu||(S.cu={a:[],used:[],fl:0}),t=troopers[e.w],o=troopers[e.f],K=CU[e.id];q.used.push(e.id);q.fl++;if(cuAsc())GT.cursed=q.used.slice();
  if(!t)return;cuFx(t.x,t.y-12,true);shake=Math.min(16,shake+7);
  if(K.at==='now'){
    if(e.id==='water'){S.flood={x:t.x,t:0,from:sump,to:cuRiseTo(t)};sfx('rise')}
    else if(e.id==='swap'&&t.alive&&o&&o.alive){const p=[t.x,t.y],put=(a,x,y)=>{warpFx(a.x,a.y-12,TEAM[a.team].col);Object.assign(a,{x,y,vx:0,vy:0,rope:null,haul:null,wet:false,knocked:false,skid:false,crouch:0,down:0});a.air=!isSolid(x,y+1);warpFx(x,y-12,TEAM[a.team].col)};
      put(t,o.x,o.y);put(o,p[0],p[1]);sfx('lance');S.camSnap=true;S.camFree=false}
    else if(e.id==='gift'){mines.push({x:t.x-t.face*4,y:t.y-3,vy:0,rest:false,arm:CUW.gift,armed:false,trig:-1,age:0});sfx('mineDrop');if(S.phase==='retreat')S.retreat=Math.max(S.retreat,5);else if(S.phase==='aim')S.timer=Math.max(S.timer,6)}
    return}
  e.on=K.at?1:0;e.left=K.at==='floor'?(cuAsc()?99:CUW.mpTurns):K.t;if(cuAsc()&&e.tm===GT.me){deed('cursed');if(relHas('water')&&typeof K.t==='number'&&e.left>1)e.left--}e.fresh=e.on;if(e.id==='potato')e.d.h=e.w;
  q.a.push(e);cuGrav()}
function cuGrav(){G=G0*(cuOn('moon')?CUW.moon:1)}
function cuLift(e,quiet){const q=S.cu;if(!q)return;const i=q.a.indexOf(e);if(i<0)return;q.a.splice(i,1);
  if(e.id==='poss'&&e.on)S.ctl[e.tm]=e.d.ctl;
  if(e.id==='dip')cuUndeal(e);
  if(e.id==='moon')cuGrav();
  if(!quiet&&e.on)cuSfx('lift')}
function cuClear(){clearTimeout(CUT);S.cuNow=S.cuPend=S.cuShow=null;S.cuHold=0;if(S.cu)for(const e of S.cu.a.slice())cuLift(e,true);S.cu=null;G=G0;cuHide();cuFlipSet()}
function cuNewGame(){cuClear();CUOPEN=null;S.cu={a:[],used:cuAsc()?(GT.cursed||[]).slice():[],fl:0}}

/* ---- turn by turn ---- */
// a squad's turn has just ended. Potato runs out here: 'boom' tells nextTurn to play it
function cuTurnEnd(ev){const q=S.cu;if(!q||q.n===S.turnN)return;q.n=S.turnN;
  for(const e of q.a.slice())if(e.tm===S.team&&e.on&&e.id!=='stag'&&e.id!=='mark'){if(e.fresh){e.fresh=0;continue}if(e.left<90&&--e.left<=0){if(e.id==='potato')ev.unshift('cuboom');else cuLift(e)}else if(e.id==='dip')cuUndeal(e);else if(e.id==='potato')cuSfx('tick')}}
// a squad's turn begins: before the clock and the controls are handed out
function cuBegin(){const q=S.cu;if(!q||!q.a.length)return;
  for(const e of q.a.slice()){if(e.tm!==S.team)continue;
    if(e.id==='stag'&&e.on||e.id==='mark'&&--e.left<=0){cuLift(e);continue}
    if(!e.on){e.on=1;cuFx(S.active?S.active.x:W/2,S.active?S.active.y-12:H/2);cuSfx('open')}
    if(e.id==='poss'){e.d.ctl=S.ctl[e.tm];S.ctl[e.tm]='c'}
    if(e.id==='dip')cuDeal(e);
    if(e.id==='sleep')cuWander(e.tm)}}
// ... and after the weapon, the wind and the CPU's head have been reset
function cuReady(){const q=S.cu;if(!q||!q.a.length)return;const tm=S.team;
  if(cuOn('stag')&&S.active)S.stag=true;
  if(cuOn('gale',tm))S.wind=S.wind<0?-1:1;
  if(cuOn('poss',tm))AI.swapLooked=true;
  if(cuLocked(tm,curW())){S.lastAtk[tm]=cuHand(tm);cuHold(tm)}
  else if(cuOn('dip',tm)||cuOn('frag',tm)){S.lastAtk[tm]=cuHand(tm);if(cuTool(curW()))cuHold(tm)}
  const d=cuGet('dip',tm);if(d&&S.active)texts.push({x:S.active.x,y:S.active.y-70,txt:WP[d.d.id].name,life:2.6,col:CURSE_COL.txt,small:true})}
function cuDeal(e){const P=(cuCpu(e.tm)?CU_DIP.filter(p=>CU_DIPCPU.includes(p[0])):CU_DIP).filter(p=>p[0]!==e.d.id&&WP[p[0]]&&!WP[p[0]].off);let r=Math.random()*P.reduce((a,p)=>a+p[1],0),id=P[0][0];for(const[k,w]of P){if(r<w){id=k;break}r-=w}
  e.d={id,n:-1};if(WP[id].ammo>=0){S.ammo[e.tm][id]=(S.ammo[e.tm][id]||0)+1;e.d.n=S.ammo[e.tm][id]}}
// it was only ever a loan: an unused one goes back
function cuUndeal(e){const{id,n}=e.d;if(id&&n>=0&&S.ammo[e.tm]&&S.ammo[e.tm][id]>=n)S.ammo[e.tm][id]--;if(e.d)e.d.n=-1}
// everywhere you could get to from here through open air, on a grid of ten: nobody is ever put in a sealed hole
function cuAir(x,y){const C=10,gw=Math.ceil(W/C),gh=Math.ceil(H/C)+12,o=12,seen=new Uint8Array(gw*gh),free=(i,j)=>j<o||!isSolid(i*C+5,(j-o)*C+5),st=[];let i=clamp(x/C|0,0,gw-1),j=clamp((y/C|0)+o,0,gh-1);
  for(let k=0;k<6&&!free(i,j);k++)j=Math.max(0,j-1);seen[j*gw+i]=1;st.push(j*gw+i);
  while(st.length){const c=st.pop(),a=c%gw,b=c/gw|0;for(const[p,q]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(p>=0&&q>=0&&p<gw&&q<gh&&!seen[q*gw+p]&&free(p,q)){seen[q*gw+p]=1;st.push(q*gw+p)}}
  return(px,py)=>!!seen[(clamp((py/C|0)+o,0,gh-1))*gw+clamp(px/C|0,0,gw-1)]}
function cuWander(tm){const L=troopers.filter(t=>t.alive&&t.hp>0&&t.team===tm&&!t.podded);if(!L.length)return;const a=L.find(t=>!t.wet)||L[0],air=cuAir(a.x,a.y-12),got=[];
  for(const t of L){let best=null;for(let k=0;k<260&&!best;k++){const x=rnd(50,W-50),ys=stands(x,60,sump-50).filter(y=>!wAt(x,y-4)&&!isSolid(x-4,y-14)&&!isSolid(x+4,y-14)&&air(x,y-13)&&!zones.some(z=>Math.hypot(z.x-x,z.y-y)<zoneR(z))&&!fires.some(f=>Math.hypot(f.x-x,f.y-y)<26)&&!mines.some(m=>Math.hypot(m.x-x,m.y-y)<60));
      if(!ys.length)continue;const y=ys[Math.floor(rnd(0,ys.length))];if(Math.hypot(x-t.x,y-t.y)<120&&k<200)continue;if(got.concat(troopers.filter(o=>o.alive&&!L.includes(o))).some(o=>Math.hypot(o.x-x,o.y-y)<46))continue;best={x,y}}
    if(!best)continue;got.push(best);warpFx(t.x,t.y-12,TEAM[tm].col);Object.assign(t,{x:best.x,y:best.y,vx:0,vy:0,rope:null,haul:null,wire:null,wet:false,air:false,knocked:false,skid:false,crouch:0,down:0,recover:0});warpFx(t.x,t.y-12,TEAM[tm].col)}
  if(got.length)sfx('lance')}
/* one step of a turn: a card's curse lands once the world is moving again, and a locked weapon never stays in hand */
function cuTick(){if(S.cuPend){const e=S.cuPend;S.cuPend=null;cuLand(e)}
  const q=S.cu;if(!q||!q.a.length)return;
  for(const e of q.a.slice()){const A=troopers[e.w],B=troopers[e.f],up=t=>t&&t.alive;if(e.id==='bound'&&(!up(A)||!up(B))||e.id==='mark'&&!up(A))cuLift(e)}
  if(S.phase==='aim'&&S.active&&!S.charging&&!S.fired&&!S.cut&&!S.second&&(!S.jet||S.jet.parked)&&cuLocked(S.team,curW()))cuHold(S.team)}

/* ---- hits, deaths, shells ---- */
function cuHurt(t,d){if(!(d>0))return;const a=S.active;if(a&&foe(t.team,a.team))CUH++;const q=S.cu;if(!q||!q.a.length||CUB)return;
  for(const e of q.a.slice())if(e.id==='bound'&&e.on){const A=troopers[e.w],B=troopers[e.f],o=t===A?B:t===B?A:null;if(!o||!o.alive||o.hp<=0)continue;
    CUB=1;try{const k=o===A?Math.min(d,o.hp-1):d;if(k>0){hurt(o,k,true);e.d.t0=time}}finally{CUB=0}}// it never finishes off whoever opened the crate
  const p=cuGet('potato');if(p&&a&&a===troopers[p.d.h]&&t!==a&&t.alive&&!t.warden){p.d.h=troopers.indexOf(t);texts.push({x:t.x,y:t.y-62,txt:'Catch',life:1.6,col:CURSE_COL.txt,small:true});cuSfx('tick')}}
// Soft stone
function cuDig(r){return cuOn('soft')?Math.min(r*CUW.soft,r+CUW.softMax):r}
// a CPU's plan, when what it wanted has been put away: whatever's in hand, lobbed or pointed at the nearest
function cuPlan(t,pl){if(!pl||!WP[pl.w]||!cuLocked(t.team,WP[pl.w]))return pl;const id=cuHand(t.team),w=WP[id],e=nearestFoe(t,foesOf(t)),A=e?aimAt(t,e):{face:t.face,aim:-.6,d:300};return Object.assign({w:id,face:A.face,P:{x:t.x},s:0},w.charge?{aim:-.95,power:clamp(Math.sqrt(A.d/900),.3,.95),fuse:3}:{aim:A.aim,target:e})}
function cuPop(x,y,P){explode(x,y,P.r,P.dmg,{col:[255,70,50],ring:[255,150,120]})}
function cuDeath(t){const q=S.cu;if(!q||!q.a.length)return;const p=cuGet('potato');
  if(p&&troopers[p.d.h]===t){cuLift(p,true);cuPop(t.x,t.y-10,CUW.potato)}
  else if(cuOn('vol')&&!t.warden)cuPop(t.x,t.y-9,CUW.pop)}
function cuBoom(){const p=cuGet('potato');S.ev={k:'cuboom',t:0};if(!p)return;const h=troopers[p.d.h];cuLift(p,true);if(h&&h.alive){S.camSnap=true;cuPop(h.x,h.y-10,CUW.potato)}}
// Pinball: one bounce off stone. Someone standing in the way still gets it in the face
function cuBounce(p,nx,ny){if(p.pb||p.gl||p.cuBack||!p.owner||!cuOn('pin',p.owner.team)||p.w.kind!=='shell'||!solidP(nx,ny)||hitTrooper(nx,ny,p)||barrelAt(nx,ny))return false;
  const[mx,my]=normalAt(nx,ny),d=p.vx*mx+p.vy*my;p.pb=1;if(d<0){p.vx-=2*d*mx;p.vy-=2*d*my}p.vx*=CUW.pin;p.vy*=CUW.pin;p.gtSeek=null;sfx('clink');sparks(nx,ny,8);cuFx(nx,ny);return true}
// Return to sender: a shell or a throw that hurts nobody on the other side is lobbed straight back at whoever sent it
function cuMiss(p,n0){const t=p.owner,q=S.cu;if(!q||!q.a.length||!t||!t.alive||t.hp<=0||t!==S.active||p.cuBack||p.w.nuke||p.w.toll||/^gt/.test(p.w.id)||CUH!==n0||q.bt===S.turnN||!cuOn('back',t.team))return;
  q.bt=S.turnN;const B=CUW.back,x=clamp(p.x,4,W-4),y=Math.min(p.y,sump-2)-8,dx=t.x-x,dy=t.y-10-y,T=clamp(1.25+Math.hypot(dx,dy)/620,1.3,2.5),w=Object.assign({},WP.mortar,{id:'cuback',name:p.w.name,wind:false,bore:false,r:Math.round(Math.min(B.rMax,p.w.r*B.r)),dmg:Math.round(Math.min(B.dMax,p.w.dmg)*B.dmg)});
  projs.push({w,x,y,vx:dx/T,vy:(dy-.5*G*T*T)/T,owner:t,age:0,fuse:0,rest:false,cuBack:1,ghost:T*.6});S.mobile=true;S.rb=Math.max(S.rb||0,1);sfx('launch')}

/* ---- the card ---- */
function curseMarks(){const m=[],S=(a,b,c,d,w)=>m.push([0,a,b,c,d,w/2]),A=(x,y,r,a0,a1,w)=>m.push([1,x,y,r,a0*Math.PI/180,a1*Math.PI/180,w/2]),D=(x,y,r)=>m.push([2,x,y,r]);const X=60,Y=68;
  // a halo, broken where it hit the ground
  A(X,Y,52,72,398,3);A(X+3,Y+3,52,45,64,3);A(X,Y,44,-62,205,1.2);A(X,Y,44,216,286,1.2);
  // the hand running round it
  for(let i=0;i<30;i++){const a=(i*12+4)*Math.PI/180,q=(i*7)%5,p=r=>[X+Math.cos(a)*r,Y+Math.sin(a)*r],t=(r,o)=>[X+Math.cos(a+o)*r,Y+Math.sin(a+o)*r];if(i>2&&i<6)continue;
    if(q===0)S(...p(46.5),...p(49),1.2);else if(q===1){S(...t(46.5,-.035),...p(49),1);S(...t(46.5,.035),...p(49),1)}else if(q===2)D(...p(47.8),1.1);else if(q===3){S(...t(46.5,-.04),...t(49,-.04),1);S(...t(46.5,.04),...t(49,.04),1)}else S(...t(47.8,-.05),...t(47.8,.05),1)}
  // the lancet turned on its head
  S(23,45,97,45,1.8);S(24,45,60,124,1.8);S(96,45,60,124,1.8);
  // the staff: horns above, a ship's anchor below
  S(X,8,X,55,3);S(X,81,X,133,3);A(X,12,10,8,172,2.6);S(50,13,47,4,2);S(70,13,73,4,2);S(48,31,72,31,2.4);S(48,31,48,36,2);S(72,31,72,36,2);
  A(X,99,25,12,168,3);S(35.5,104,29,99,2.4);S(35.5,104,41,99,2.4);S(84.5,104,91,99,2.4);S(84.5,104,79,99,2.4);S(X,137,X,130,1.6);
  // the eye
  A(X,Y+15.5,29,212,328,2.8);A(X,Y-15.5,29,32,148,2.8);A(X,Y,8.5,0,360,2);S(X,Y-6,X,Y+6,2.6);
  // corners: a ring one side, a hook the other
  S(35,Y,25,Y,2);A(20.5,Y,4,0,360,1.8);S(85,Y,95,Y,2);A(95,Y+5,5,-90,90,2);S(95,Y+10,91,Y+10,2);
  // and it weeps
  S(49,83,49,90,1.6);D(49,94,1.8);S(71,83,71,96,1.6);D(71,100,1.8);
  return m}
var CURSE_F=null;
function curseField(){if(CURSE_F)return CURSE_F;const W=120,H=142,M=curseMarks(),F=new Float32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let b=99;const px=x+.5,py=y+.5;for(const k of M){let d;if(k[0]===0){const vx=k[3]-k[1],vy=k[4]-k[2],t=Math.max(0,Math.min(1,((px-k[1])*vx+(py-k[2])*vy)/(vx*vx+vy*vy||1)));d=Math.hypot(px-k[1]-vx*t,py-k[2]-vy*t)-k[5]}
      else if(k[0]===1){let a=Math.atan2(py-k[2],px-k[1]);while(a<k[4])a+=6.28319;while(a-6.28319>=k[4])a-=6.28319;if(a<=k[5])d=Math.abs(Math.hypot(px-k[1],py-k[2])-k[3])-k[6];else{const e=q=>Math.hypot(px-k[1]-Math.cos(q)*k[3],py-k[2]-Math.sin(q)*k[3]);d=Math.min(e(k[4]),e(k[5]))-k[6]}}
      else d=Math.hypot(px-k[1],py-k[2])-k[3];if(d<b)b=d}F[y*W+x]=b}
  return CURSE_F={W,H,F}}
// w,h in art pixels; the brand sits in the middle at full size, or scaled down as a plain mark when small
function cursePic(w,h,C){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),R=(k,x,y,a=1,b=1)=>{g.fillStyle=k;g.fillRect(x|0,y|0,a,b)},hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  const {W,H,F}=curseField(),ox=(w-W)>>1,oy=(h-H)>>1,mix=(a,b,k)=>{const p=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
  const ph=18,wood=['#17110e','#120d0b','#1b1410','#150f0d'];
  for(let y=0;y<h;y++){const p=y/ph|0,r=y%ph,base=wood[(p*3+1)%4];for(let x=0;x<w;x++){let k=r===ph-1?'#050303':r===0?'#2a1f18':base;const joint=(hs(p,5)*w)|0;if(x===joint&&r<ph-1)k='#050303';
      // grain: short level strokes
      const gr=hs(p*31+r,(x+hs(p,r)*40|0)/14|0);if(r>1&&r<ph-2&&gr>.86)k='#0b0706';else if(r>1&&r<ph-2&&gr<.07)k='#241a14';
      const sx=x-ox,sy=y-oy,d=sx>=0&&sy>=0&&sx<W&&sy<H?F[sy*W+sx]:Math.max(4,Math.hypot(Math.max(0,-sx,sx-W+1),Math.max(0,-sy,sy-H+1))+16);
      // the plank it's burnt into: charred at the line, lit further out, in flat steps with a ragged edge
      const j=(hs(sx>>2,sy>>1)-.5)*3;if(d<1.6)k=C.ink;else if(d<4.5+j*.5)k=mix(k,C.deep,.85);else if(d<9+j)k=mix(k,C.deep,.5);else if(d<15+j)k=mix(k,C.deep,.22);
      if(d<=0){const heat=.5+.5*Math.sin(sx*.09+1)*Math.cos(sy*.07+.4);k=d<-1.05?(heat>.38?C.core:C.hot):d<-.45?(heat>.22?C.hot:C.mid):C.mid}
      R(k,x,y)}}
  // nails and a scorched frame
  for(let p=0;p*ph<h;p++)for(const x of[5,w-7]){R('#050303',x-1,p*ph+7,4,4);R('#4a4f5a',x,p*ph+8,2,2);R('#8b93a3',x,p*ph+8)}
  // embers let go of it
  for(let i=0;i<26;i++){const x=ox+hs(i,1)*W,y=oy+hs(i,2)*H;R(i%3?C.hot:C.core,x,y,1,i%4===0?2:1)}
  return c}
/* the same mark cut down to a chip: broken ring, lancet, eye */
function curseChip(C){const W=21,H=24,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=["....#...........#....",".....#....#....#.....","......#...#...#......",".......#######.......",".....##...#...##.....","....#.....#.....#....","...#......#......#...","..#..###########..#..","..#...#...#...#...#..",".#....#..###..#....#.",".#.....##.#.##.....#.",".#....#..#o#..#....#.",".#...#...#o#...#...#.",".#....#..#o#..#....#.",".#.....##.#.##.....#.","..#.....#####.....#..","..#......###.........","...#.....###......#..","....#.....#.....##...",".....##...#...##.....",".......#######.......","..........#..........","..........#..........",".........###........."];
  const on=(x,y)=>r[y]&&r[y][x]&&r[y][x]!=='.';for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(on(x,y)){g.fillStyle=r[y][x]==='o'?C.core:y<8||x<6?C.hot:y>17?C.mid:C.hot;g.fillRect(x,y,1,1)}}return c}

function cuDom(){let m=$('#cuM');if(m)return m;m=document.createElement('div');m.id='cuM';m.className='modal cursed';m.hidden=true;m.innerHTML='<div class="apanel" role="alertdialog" aria-labelledby="cuH"><div class="ahead"><h2 id="cuH">Cursed</h2></div><div class="cucard"><span class="v2pic" aria-hidden="true"></span><b></b><p></p><small></small></div></div>';document.body.append(m);
  m.querySelector('.v2pic').append(cursePic(136,154,CURSE_COL));m.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(m._go&&performance.now()-m._t>350)m._go()});return m}
function cuCard(e,note,go){const m=cuDom();m.querySelector('b').textContent=CU[e.id].n;m.querySelector('p').textContent=cuText(e);const s=m.querySelector('small');s.textContent=note||'';s.hidden=!note;m._go=go||null;m._t=performance.now();m.hidden=false;m.classList.remove('in');void m.offsetWidth;m.classList.add('in');cuSfx('open')}
function cuHide(){const m=$('#cuM');if(m){m.hidden=true;m._go=null}const b=$('#cuBar');if(b)b.remove()}
addEventListener('keydown',e=>{const m=$('#cuM');if(!m||m.hidden||S.phase==='title')return;e.preventDefault();e.stopImmediatePropagation();if(m._go&&!e.repeat&&performance.now()-m._t>350)m._go()},true);
// the Ascent: the sigil first, held for a beat (a tap moves it on), then the crate you were going to get anyway, with the curse in a bar over it
function cuCrate(c,t){if(S.cuNow)return false;const e=cuRoll(t);if(!e)return false;S.cuNow=e;S.paused=true;S.charging=false;clearTimeout(CUT);
  const go=()=>{clearTimeout(CUT);const m=$('#cuM');if(m){m.hidden=true;m._go=null}if(S.cuNow!==e||S.phase==='title')return;gtCrate(c,t);cuBar(e)};
  cuCard(e,'',go);CUT=setTimeout(go,CUW.show);return true}
function cuBar(e){const o=$('#cuBar');if(o)o.remove();if(!e)return;const b=document.createElement('div');b.id='cuBar';const x=document.createElement('div'),n=document.createElement('b'),s=document.createElement('span');n.textContent=CU[e.id].n;s.textContent=cuText(e);x.append(n,s);b.append(curseChip(CURSE_COL),x);$('#gtPickL').before(b)}
function cuPicked(){const o=$('#cuBar');if(o)o.remove();if(S.cuNow){S.cuPend=S.cuNow;S.cuNow=null}}
// Skirmish: no choice to make, so the world stops and everyone reads it
function cuLoot(c,t,txt){const e=cuRoll(t);if(!e)return;e.d.note=t.name+' opened it. '+txt;S.cuShow=e;S.cuHold=CUW.hold;S.charging=false}

/* ---- what you see while it lasts ---- */
/* The mark by a cursed squad's name (Jarred: "just the curse icon roundel in the top corner"). The numeral inside is turns left; a curse that lasts
   the whole floor shows its sigil instead, and one that hasn't started yet is dim. Point at it, or tap it, and it opens to say what it does */
function cuRoundel(e){const n=cuTurns(e),C=CURSE_COL,W=19,H=21,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),wait=!e.on,B=Array.from({length:H},()=>Array(W).fill(0)),
    r=["..#...........#..","..##.........##..","...##.......##...",".....#######.....","....#.......#....","...#.........#...","..#...........#..","..#...........#..","..#...........#..","..#...........#..","..#...........#..","..#...........#..","..#...........#..","...#.........#...","....#.......#....",".....#######.....",".......###.......","........#........","........#........"];
  r.forEach((q,y)=>[...q].forEach((k,x)=>{if(k==='#')B[y+1][x+1]=1}));
  for(let y=5;y<16;y++){const a=B[y].indexOf(1),b=B[y].lastIndexOf(1);for(let x=a+1;x<b;x++)if(!B[y][x])B[y][x]=2}
  const D={1:["####",".##.",".##.",".##.",".##.",".##.","####"],2:["#######",".##.##.",".##.##.",".##.##.",".##.##.",".##.##.","#######"],3:["##########",".##.##.##.",".##.##.##.",".##.##.##.",".##.##.##.",".##.##.##.","##########"],4:["#########","##.##.##.","##.##.##.","##.##.##.","##.##.##.","##..###..","##...#..."],
    0:["#########",".#..#..#.","..#.o.#..","...#o#...","....o....","...#o#...","..#####..","...###...","....#...."]}[n]||[];
  const gw=D.length?D[0].length:0,ox=1+Math.round((17-gw)/2),oy=n?7:6;D.forEach((q,y)=>[...q].forEach((k,x)=>{if(k!=='.')B[y+oy][x+ox]=k==='o'?4:3}));
  const at=(x,y)=>B[y]&&B[y][x]||0,pal=wait?{1:C.mid,2:'#1a060a',3:'#c98a84',4:'#c98a84'}:{1:C.hot,2:'#26070c',3:C.core,4:'#fff6ea'};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=at(x,y);if(v){g.fillStyle=v===1&&!wait&&y>12?C.mid:pal[v];g.fillRect(x,y,1,1)}else if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(x+a,y+b)===1)){g.fillStyle=C.ink;g.fillRect(x,y,1,1)}}return c}
function cuTurns(e){return e.id==='stag'?1:!e.on?CU[e.id].t||0:e.left>=90?0:Math.min(4,e.left)}
// what it does, without the turns: the numeral has those
var CU_IS={moon:()=>'Gravity has let go.',soft:()=>'Every blast digs twice as deep.',slip:()=>'This squad gets knocked twice as far.',vol:()=>'Anyone who dies blows up.',bound:(a,b)=>`${a} and ${b} are tied together. Hurt one and you hurt both.`,
  potato:(a,b,h)=>`${h} is holding a live charge. Hit someone to pass it on.`,mark:a=>`They all go for ${a}.`,stag:()=>'Nobody can move. Everybody can still shoot.',frag:()=>'Frags and nothing else.',dip:()=>'A random weapon every turn.',dark:()=>'Somebody put the lights out.',
  cross:()=>'Left is right and up is down.',head:()=>'The world is upside down.',poss:()=>'Something else plays this turn.',gale:()=>'Full wind.',pin:()=>"This squad's shells bounce once before they blow.",back:()=>'Any shell that misses comes back.',sleep:()=>'This squad wakes up somewhere else every turn.'};
function cuWhen(e){const n=e.left,w=e.id==='mark'?'round':'turn';if(!e.on)return'Starts next turn';if(e.id==='stag')return'This round';if(n>=90)return'Until the floor ends';const c=`${n} ${w}${n===1?'':'s'}`;return e.id==='potato'?`Blows in ${c}`:`${c} left`}
var CUHS='',CUHT=0,CUOPEN=null;// the squad whose mark is open
function cuOpen(tm){CUOPEN=tm;for(const o of document.querySelectorAll('.cuchip')){const on=o._tm===tm;o.classList.toggle('open',on);o.setAttribute('aria-expanded',on)}}
addEventListener('pointerdown',e=>{if(CUOPEN!==null&&!(e.target.closest&&e.target.closest('.cuchip')))cuOpen(null)},true);
function cuHud(){const live=S.phase!=='title'&&S.phase!=='over';cuFlipSet();
  if(live&&S.cuShow&&S.cuHold>0){const m=$('#cuM');if(!m||m.hidden||m._e!==S.cuShow){cuCard(S.cuShow,S.cuShow.d.note);$('#cuM')._e=S.cuShow}}
  else if(!S.cuNow){const m=$('#cuM');if(m&&!m.hidden){m.hidden=true;m._e=null}}
  const A=live&&S.cu?S.cu.a:[],key=A.map(e=>[e.id,e.tm,e.on,e.left,e.d.h].join()).join('|')+S.order;
  if(key===CUHS&&A.every(e=>document.getElementById('cuC'+e.tm))){if(A.length&&++CUHT%30===0)cuPlace();return}CUHS=key;
  for(const o of document.querySelectorAll('.cuchip'))o.remove();if(!A.some(e=>e.tm===CUOPEN))CUOPEN=null;
  const nm=i=>troopers[i]?troopers[i].name:'Someone';
  for(const e of A){const d=document.createElement('button'),t=document.createElement('span'),b=document.createElement('b'),p=document.createElement('span'),s=document.createElement('small');
    d.type='button';d.tabIndex=-1;d.className='cuchip'+(e.on?'':' wait');d.id='cuC'+e.tm;d._tm=e.tm;t.className='cutip';b.textContent=CU[e.id].n;p.textContent=CU_IS[e.id]?CU_IS[e.id](nm(e.w),nm(e.f),nm(e.d.h)):'';s.textContent=cuWhen(e);t.append(b,p,s);d.append(cuRoundel(e),t);
    d.setAttribute('aria-label',`${TEAM[e.tm].name}, cursed. ${b.textContent}. ${p.textContent} ${s.textContent}`);
    // a mouse opens it by pointing, a finger by tapping
    d.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse')cuOpen(e.tm)});d.addEventListener('pointerleave',v=>{if(v.pointerType==='mouse')cuOpen(null)});
    d.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();if(v.pointerType!=='mouse')cuOpen(CUOPEN===e.tm?null:e.tm)});d.addEventListener('click',v=>{v.preventDefault();d.blur()});
    document.body.append(d)}
  cuPlace();cuOpen(CUOPEN)}
// beside the squad's name and pips, on the side nearer the clock; it opens toward the clock if there's room, and downward if not
function cuPlace(){const G=document.querySelector('#hud .trow')||$('#timer'),K=G?G.getBoundingClientRect():{left:innerWidth/2,right:innerWidth/2};
  for(const d of document.querySelectorAll('.cuchip')){const box=(hudEls['b'+d._tm]);if(!box||!box.isConnected){d.hidden=true;continue}d.hidden=false;const b=cuSpan(box),left=b.left+b.right<innerWidth,w=d.offsetWidth,h=d.offsetHeight,t=d.lastChild,x=Math.round(left?b.right+8:b.left-8-w),y=Math.round(Math.max(4,(b.top+b.bottom-h)/2));
    d.style.left=x+'px';d.style.top=y+'px';d.classList.toggle('r',!left);const tw=t.offsetWidth,room=left?K.left-x-w:x-K.right,side=room>=tw+14;d.classList.toggle('down',!side);t.style.left=side?'':Math.round(Math.min(innerWidth-8-tw,Math.max(8,left?b.left:b.right-tw))-x)+'px'}}
addEventListener('resize',()=>{CUHS=''});
// where a squad's own name and pips really end: their boxes run the width of the panel
function cuSpan(box){const q=[],n=box.querySelector('.tname');if(n&&n.firstChild){const r=document.createRange();r.selectNodeContents(n);q.push(r.getBoundingClientRect())}for(const o of box.querySelectorAll('.lans>*'))q.push(o.getBoundingClientRect());
  const u=q.filter(r=>r.width);if(!u.length)return box.getBoundingClientRect();return{left:Math.min(...u.map(r=>r.left)),right:Math.max(...u.map(r=>r.right)),top:Math.min(...u.map(r=>r.top)),bottom:Math.max(...u.map(r=>r.bottom))}}
function cuFlipSet(){const on=cuFlip();if(document.body.classList.contains('cuflip')!==on)document.body.classList.toggle('cuflip',on)}
/* Crossed wires: something is askew. The world swims by a couple of pixels and splits red and blue where a slow band passes over it. It hits
   harder for the first second, then settles. The shader half is in light.js (uCW); names, the reticle and the interface stay put, so you can still aim */
var CUWP={k:0,t0:0,on:0};
function cuWarpU(F){const want=cuMine('cross')?1:0;if(want&&!CUWP.on)CUWP.t0=time;CUWP.on=want;CUWP.k+=(want-CUWP.k)*.08;if(CUWP.k<.02)CUWP.k=want?.02:0;
  if(!CUWP.k){v2U(F,'uCW',[0,0,0,1]);return}
  const c=LIT.cv,px=(LIT.rt&&LIT.rt.w||c.width)/Math.max(1,cw),kick=1+CUW.warp[2]*Math.exp(-Math.max(0,time-CUWP.t0)*2.2);
  v2U(F,'uCW',[CUW.warp[0]*px*CUWP.k*kick,reduce?1.7:time,CUW.warp[1]*px*CUWP.k*kick,cw/Math.max(1,ch)])}
/* Lights out: the dark is a sheet over the finished picture with holes punched in it by whatever's burning. Flat steps, four world pixels to a cell */
var CUDK={k:0,c:null,s:null};
function cuShade(L,WT){const want=cuMine('dark')?1:0;CUDK.k+=(want-CUDK.k)*.09;if(CUDK.k<.02){CUDK.k=0;return}const C=4,x0=Math.floor(cam.x/C)-3,y0=Math.floor(cam.y/C)-3,w=Math.ceil(cw/scale/C)+7,h=Math.ceil(ch/scale/C)+7;
  const c=CUDK.c||(CUDK.c=document.createElement('canvas'));if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');
  if(!CUDK.s){const s=CUDK.s=document.createElement('canvas'),n=48;s.width=s.height=n*2;const q=s.getContext('2d'),im=q.createImageData(n*2,n*2);for(let y=0;y<n*2;y++)for(let x=0;x<n*2;x++){const d=Math.hypot(x-n+.5,y-n+.5)/n;im.data[(y*n*2+x)*4+3]=d<.34?255:d<.56?190:d<.78?110:d<1?48:0}q.putImageData(im,0,0)}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.fillStyle='rgba(2,3,7,'+(CUW.dark*Math.round(CUDK.k*6)/6)+')';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';g.imageSmoothingEnabled=false;
  for(const l of L){if(!l||!(l.i>.06))continue;const r=Math.max(2,Math.round(l.r*CUW.darkR/C)),x=Math.round(l.x/C)-x0,y=Math.round(l.y/C)-y0;if(x<-r||y<-r||x>w+r||y>h+r)continue;g.globalAlpha=Math.min(1,l.i*CUW.darkI);g.drawImage(CUDK.s,x-r,y-r,r*2,r*2)}
  g.globalAlpha=1;ctx.save();ctx.setTransform(...WT);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='source-over';ctx.drawImage(c,x0*C,y0*C,w*C,h*C);ctx.restore()}
// marks in the world: the sigil over whoever's marked, the tie between two, the charge somebody's stuck with
function cuDraw(s){const q=S.cu;if(!q||!q.a.length)return;ctx.save();ctx.imageSmoothingEnabled=false;
  for(const e of q.a){if(!e.on)continue;const A=troopers[e.w];
    if(e.id==='mark'&&A&&A.alive){const c=CUDK.m||(CUDK.m=curseChip(CURSE_COL)),w=c.width*2*s,h=c.height*2*s;ctx.drawImage(c,A.x-w/2,A.y-52*1-h-18*s+Math.sin(time*3)*1.5*s,w,h)}
    if(e.id==='bound'){const B=troopers[e.f];if(!A||!B||!A.alive||!B.alive)continue;const x0=A.x,y0=A.y-13,x1=B.x,y1=B.y-13,D=Math.hypot(x1-x0,y1-y0),n=Math.min(200,Math.ceil(D/6)),sag=Math.min(90,20+D*.16),hot=e.d.t0&&time-e.d.t0<.5;
      for(let i=1;i<n;i++){const u=i/n,x=Math.round((x0+(x1-x0)*u)/PX)*PX,y=Math.round((y0+(y1-y0)*u+sag*4*u*(1-u))/PX)*PX,L=i%2;ctx.fillStyle=hot?CURSE_COL.core:L?CURSE_COL.hot:CURSE_COL.mid;ctx.globalAlpha=hot?1:.8;const z=PX*2;ctx.fillRect(x-z*(L?1:.5),y-z*(L?.5:1),z*(L?2:1),z*(L?1:2))}ctx.globalAlpha=1}
    if(e.id==='potato'){const h=troopers[e.d.h];if(!h||!h.alive)continue;const x=Math.round((h.x+h.face*7)/PX)*PX,y=Math.round((h.y-15)/PX)*PX,on=Math.sin(time*(5+(3-e.left)*5))>0,R=(k,a,b,c,d)=>{ctx.fillStyle=k;ctx.fillRect(x+a*PX,y+b*PX,c*PX,d*PX)};
      R('#07090f',-6,-6,13,12);R('#8f1f18',-5,-5,11,10);R('#e0483a',-5,-5,11,2);R('#5a1210',-5,3,11,2);R('#07090f',-2,-5,1,10);R('#07090f',2,-5,1,10);R('#f4efe2',-5,-1,11,2);R('#07090f',-3,-10,7,5);R(on?'#ffe9c4':'#7a1010',-2,-9,5,3);
      ctx.font=`700 ${13*s}px "Chakra Petch",monospace`;ctx.textAlign='center';ctx.lineWidth=3*s;ctx.strokeStyle='#07090f';ctx.fillStyle=CURSE_COL.txt;const ty=h.y-(h.bh?h.bh+12:30)-34*s;ctx.strokeText(e.left,h.x,ty);ctx.fillText(e.left,h.x,ty)}}
  ctx.restore()}

/* ---- trying them out: #curse puts the list in the pause menu ---- */
if(CU_HASH)setTimeout(()=>{const box=document.querySelector('#pause .pbtns');if(!box)return;const d=document.createElement('div');d.id='cuTry';const h=document.createElement('p');h.textContent='Curse whoever is up';d.append(h);
  for(const id in CU){const b=document.createElement('button');b.type='button';b.textContent=CU[id].n;b.addEventListener('click',()=>{const t=S.active;if(!t||S.phase!=='aim'||!S.cu||S.mode==='online')return;for(const e of S.cu.a.slice())if(e.tm===t.team)cuLift(e,true);const e=cuNew(id,t);if(!e)return;setPause(false);if(cuAsc())S.cuPend=e;else{e.d.note=t.name+' opened it.';S.cuShow=e;S.cuHold=CUW.hold}});d.append(b)}
  box.querySelector('#pResume').after(d)},0);
