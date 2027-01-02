/* ==== THE RW ====
   Every squad carries a rose window of twelve panes. Good shots light panes (Feats), a full window is a Miracle.
   Sim state: S.rose[team] = colour index per lit pane; S.feat = this turn's tally; S.mir = a Miracle in progress. Everything
   else here (shards, notes, the window itself) is drawing and sound, and never feeds back into the sim.
   TUNING: RW and FEATS hold every number. */
const RW={n:12,solid:55,// damage in one turn that lights a plain pane (27 Dec, Jarred: was 30, which any decent hit did. A Mortar on its own does 52)
  amen:{early:.06,late:.12,rise:240},// Amen: seconds before and after the top of the arc (thumbs and screens run late); least upward speed. It lights a pane, nothing else
  cons:{cost:4,dmg:1.25},// Consecrate: break this many panes before you fire and the turn hits this much harder
  named:{prior:75,boss:90},// the most one Miracle can take off somebody with a name
  sin:3,// Fratricide: two panes each, for at most this many a turn
  long:560,// px ACROSS, not down (28 Dec, Jarred: a grenade dropped from a height isn't a long shot)
  own:['lance','rapture','moth','cherub','pod'],// these find their own way there, so they never count as one
  steep:3.73,// Straight down: falling this many times faster than it travels, about 15 degrees off plumb
  hang:2.5,// Hang time: seconds in the air. (30 Dec, Jarred: "longer than, say 3.5s") A Mortar at full power tops out at 2.9 on level ground, so 3.5 could hardly happen; 2.5 needs near enough full power, aimed about 60 degrees or steeper
  high:200,highA:1,// Uphill: how far above you they were when the shot left, in px, and how steep: at least this many up for one across, so 45 degrees (30 Dec, Jarred: "way more uphill... nothing less than a 45º angle?")
  shave:90,// Close shave: how near another of your own they have to be when it lands, in px. A Mortar's blast still stings at 72, so this is about as near as you dare
  paid:3,// Paid back: how many of your turns you have to settle it (30 Dec, Jarred: "3 turns? Otherwise it might never hit")
  fling:300,over:35};
ICONS.miracle='<g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M12 9V2.5M12 15v6.5M9 12H2.5M15 12h6.5M9.9 9.9 5.3 5.3M14.1 9.9l4.6-4.6M9.9 14.1l-4.6 4.6M14.1 14.1l4.6 4.6"/></g>';
const RC=['cyan','amber','cobalt','viridian','violet','magenta','ruby','opal','gold'];
// white (7, opal) is only ever a kill or a solid turn (25 Dec, Jarred). The bonus Feats, a chandelier, a Pavise's door and the last one standing, are white too, since they belong to nobody (30 Dec). They say so too now (26 Dec: "one white, and one red. None of them said what or why")
/* Sixteen good ones, two to a colour, and each belongs to one person in the Great Window (PANES.feat in panes.js): (28 Dec, Jarred) "a window for every deed, and then we
   have a really nice closed loop". Two still have nobody: Sent flying (violet) and Hang time (gold). Orange had five of the sixteen, so four moved: Clear the pews to
   pale blue, Bring it down to blue, Shieldbreaker to green, Chain reaction to pink.
   Off the wall went the same day ("It's too random to get"), and so did Over the wall, which was half of all kills. Straight down (29 Dec) is roseSteep. Uphill (30 Dec) took over blue from Bring it down, which is a bonus now: only the Nave has chandeliers.
   Hang time (30 Dec) took over gold from Last one standing, which is a bonus now with a chandelier and a Pavise's door (Jarred: "I like what that Feat does ... They have no
   window associated, but they give you glass nonetheless. And that would be those more specific case ones"). A bonus pays white, so it fills the Rose but recharges nobody.
   Close shave took over green from Shieldbreaker the same way: not every floor has a Pavise on it */
const FEATS={drown:{n:'Baptised',p:1,c:0,max:3},two:{n:'Two at once',p:1,c:1},three:{n:'Three at once',p:2,c:1},many:{n:'Clear the pews',p:2,c:0},
  long:{n:'Long shot',p:1,c:2},steep:{n:'Straight down',p:1,c:3},bowl:{n:'Bowled over',p:1,c:4,max:2},fling:{n:'Sent flying',p:1,c:4},
  close:{n:'Up close',p:1,c:6,max:2},over:{n:'Overkill',p:1,c:5},paid:{n:'Paid back',p:2,c:6,max:2},last:{n:'Last one standing',p:1,c:7,max:3},
  amen:{n:'Amen',p:1,c:8},aloft:{n:'Hang time',p:1,c:8},high:{n:'Uphill',p:1,c:2,max:2},chandelier:{n:'Bring it down',p:1,c:7},shave:{n:'Close shave',p:1,c:3,max:2},shieldbreak:{n:'Shieldbreaker',p:1,c:7,max:2},censer:{n:'Chain reaction',p:1,c:5,max:3},
  sin:{n:'Fratricide',p:-2,c:5,max:RW.sin}};
const MIR=[
  {name:'Pillar of Fire',kind:'target',c:[255,176,70],desc:'Fire from heaven. Walk it left and right while it burns.'},
  {name:'Chorus',kind:'target',c:[63,243,255],desc:'Every trooper you have left fires on one spot, through anything.'},
  {name:'The Maw',kind:'target',c:[151,235,106],desc:'The ground opens and drags in everyone near it. Yours too.'},
  {name:'Resurrection',kind:'miracle',c:[255,216,74],desc:'Your last fallen rises. The squad heals, and anyone close is thrown back.'}];
const PILLAR={build:.8,burn:3.4,speed:150,drift:34,half:17,dmg:8,tick:.11,r:15,dry:40,end:[44,30]};
const CHORUS={gather:.6,gap:.17,hold:.4,line:15,r:34,rEach:6,dmg:24,dmgEach:9};
const MAW={crack:.5,pull:1.6,R:170,v:135,w:30,end:3.1};
const RISE={hp:80,heal:40,R:120,end:1.5};
/* the weapon the full window becomes. Name, targeting and words follow whoever's turn it is */
{const w={id:'miracle',cat:'Wrath',ammo:0,get name(){return MIR[S.team||0].name},get short(){return MIR[S.team||0].name},get kind(){return MIR[S.team||0].kind},get desc(){return MIR[S.team||0].desc}};
  ARS.push(w);WP.miracle=w}
function roseFull(team){const R=S.rose&&S.rose[team];return!!R&&R.length>=roseNeed(team)}
const roseOn=team=>!!(S.rose&&S.rose[team]&&!S.train&&!S.esc&&!S.wake&&!(S.cfg&&S.cfg.gaunt&&GT&&team!==GT.me));
function roseReset(){S.rose=[[],[],[],[]];S.feat=null;S.lateF=null;S.mir=null;S.cons=0;S.dead=[];AMK=0;PLM=0;HNG=0;HBY='';V2R.shards=[];V2R.feats=[];V2R.brk=[];V2R.late=null;V2R.view=null;V2R.turn=null;V2R.pop=[];V2R.held=0;V2R.rite=null;if(V2R.pur)purReset();if(V2R.fe)V2R.fe.replaceChildren();FXL.length=0;FXM.length=0}
function roseCarry(){}// (24 Dec, Jarred) no glass goes forward between floors: worth spending, not hoarding
let HBY='';// what is doing the hurting when it isn't somebody's shot: 'fire', 'mine'
let HNG=0;// set while a shell that was up a long time is going off
let PLM=0;// set while a shell that came straight down is going off
let AMK=0;// set while a consecrated shell is going off, so the damage it does knows where it came from
const V2R={shards:[],feats:[],brk:[],pop:[],view:null,turn:null,held:0,flash:0,cv:null,ov:null,pulse:0};
function roseTally(){if(!S.feat||S.feat.n!==S.turnN)S.feat={n:S.turnN,k:0,d:0,sol:0,g:{}};return S.feat}
// f: the name on screen that this glass comes out of. Without one it's a plain pane, and flies straight from whoever was hit
function roseLight(team,n,c,x,y,f){const R=S.rose[team],was=R.length;
  if(n<0){const cs=R.slice(Math.max(0,was+n));for(let i=0;i<-n&&R.length;i++)R.pop();roseGiven(team,R.length,was-R.length);if(R.length<was)V2R.brk.push({cs,at:R.length,team});return}
  let q0=.2;for(const s of V2R.shards)if(!s.hit&&!s.from)q0=Math.min(q0,s.t);/* one queue for the plain ones in flight, so the notes climb in pane order */
  for(let i=0;i<n&&R.length<roseNeed(team);i++){const s={x,y,c,i:R.length,team,t:0,a:RR()*6.28,s:RR()<.5?-1:1};R.push(c);if(f)f.sh.push(s);else{s.t=q0-=.2;V2R.shards.push(s)}}
  /* (30 Dec, Jarred) no room: it breaks against the lead, and in the climb it's in the purse (purse.js). Nothing waits behind the window any more */
  {const over=was+n-R.length,home=over>0&&glzHome(team);if(home)glzBroke(team,Array(over).fill(c));for(let i=0;i<over;i++){const s={x,y,c,i:roseNeed(team)+i,team,over:1,home,t:0,a:RR()*6.28,s:RR()<.5?-1:1};if(f)f.sh.push(s);else{s.t=q0-=.2;V2R.shards.push(s)}}}
  runPanes(team,n,x,y);
  if(was<roseNeed(team)&&R.length>=roseNeed(team)){V2R.pulse=1;if(!isCPU()){updWeapUI();voice('full',S.active)}}}
function roseFeat(id,x,y,team=S.active&&S.active.team){if(team===undefined||team===null||!roseOn(team))return;const f=FEATS[id];if(f&&f.p>0&&pnMute(team))return;const F=roseTally(),n=F.g[id]||0;if(!f||n>=(f.max||1))return;F.g[id]=n+1;if(S.cfg&&S.cfg.gaunt&&GT){const T=GT.feats||(GT.feats={});T[id]=(T[id]||0)+1;if(team===GT.me){if(id==='long')deed('long');if(id==='chandelier')deed('chand')}}
  const say=roseSay(f.n,f.p,f.c,team);roseLight(team,f.p,f.c,x,y,say);pnFeat(id);glzFeat(id,team)}
// puts a name on screen, and hands back what holds the glass it will turn into
function roseSay(n,p,c,team){const o=p>0&&V2R.feats.find(f=>f.n===n&&f.c===c&&f.team===team&&f.p>0&&!f.gone&&f.m===undefined);if(o){o.p+=p;return o}/* the same thing twice is one name with more glass beside it */const f={n,p,c,team,t:0,sh:[]};V2R.feats.push(f);return f}
/* other modules report what happened through here */
function roseEvent(k,o={}){const a=S.active;if(!a||!S.rose||S.phase==='event'||(S.feat&&S.feat.n===S.turnN&&S.feat.mir))return;const t=o.t;
  /* (29 Dec, Jarred: "Slammed is definitely the main one") it was: the floors are nearly all wall, so anybody thrown was slammed. Walls still hurt and stagger, they just don't pay */
  if(k==='bowl'){if(!t||!foe(a.team,t.team))return;const M=t.mos&&t.mos.includes('violet');if((o.down||M)&&foe(a.team,o.by.team))roseFeat('bowl',t.x,t.y-12);if(M)mosBreak(t,'violet')}// whole glass hardly shifts, so being hit by somebody is enough
  else if(k==='wall'){if(t&&foe(a.team,t.team)&&t.alive&&o.by.team===a.team)roseFeat('bowl',t.x,t.y-12)}// thrown into the Anchor. The Mosaic's purple glass still wants somebody thrown into it
  else if(k==='fling'){if(t&&foe(a.team,t.team)&&o.d>=RW.fling){roseFeat('fling',t.x,t.y-12);mosBreak(t,'violet')}}
  else if(FEATS[k])roseFeat(k,o.x,o.y)}
// who nobody could have shot straight at: stone in the way of their feet, their middle and their head. Taken as the shot leaves (finish), before it changes anything
/* Straight down (29 Dec, Jarred, of Over the wall: "still too standard. It's basically what the aim of the game is"): the shell you fired yourself, landing within about
   15 degrees of plumb. Not what splits off it or rains after it, and not the two that turn themselves nose-down (Breacher, Guillotine) */
/* Hang time (30 Dec, Jarred: "Killed an enemy with a shot that was in the air for longer than, say 3.5s"). The shell you fired yourself, so not what splits off it, not a grenade
   sitting out its fuse, and not a Breacher, which spends its time in stone */
const roseHang=p=>!!(p.shot&&p.w.kind==='shell'&&!p.w.bore&&p.age>=RW.hang);
const roseSteep=p=>!!(p.shot&&p.w.kind==='shell'&&!p.w.bore&&!p.gl&&!p.gd&&p.vy>Math.abs(p.vx)*RW.steep);
/* Uphill (30 Dec, Jarred: "all feats should be achievable on all levels") took over from Bring it down as the Steeplejack's: only the Nave has chandeliers. Who's above you is
   settled as the shot leaves, so blowing somebody into the air doesn't make it one */
function roseMark(){const a=S.active;if(a)for(const t of troopers)if(t!==a&&t.alive&&foe(a.team,t.team)){t.hpS=t.hp;t.hpT=S.turnN;t.upT=a.y-t.y>=RW.high&&a.y-t.y>=Math.abs(t.x-a.x)*RW.highA?S.turnN:0}}
const roseFar=(a,t)=>Math.abs(t.x-a.x)>=RW.long&&!RW.own.includes(curW().id);
function roseHurt(t,d,raw){if(d>0){t.hurtN=S.turnN;runCut(t)}voiceHurt(t,d);const a=S.active;if(!a||a===t||!S.rose||S.phase==='event'||!foe(a.team,t.team)||!roseOn(a.team))return;mosHit(t,d,raw);if(GT&&GT.oath==='gunner'&&curW().id==='mortar')facRail(t);const F=roseTally();F.d+=d;runHurt(t,d,raw);
  const hit=Math.max(d,t.mosRaw||0);// on whole glass, what you landed
  if(hit>=10&&roseFar(a,t)&&!F.mir)roseFeat('long',t.x,t.y-14);
  if(AMK&&hit>=8){const n=F.g.amen||0;roseFeat('amen',t.x,t.y-14)}
F.sx=t.x;F.sy=t.y-14;
  if(t.hp===0&&HNG&&!F.mir)roseFeat('aloft',t.x,t.y-14);
  if(t.hp===0&&PLM&&!F.mir)roseFeat('steep',t.x,t.y-14);
  if(t.hp===0&&raw-d>=RW.over&&!F.mir)roseFeat('over',t.x,t.y-14)}
/* (28 Dec, Jarred: 8 glass from one Mortar was "exciting, but probably a little generous") a turn that kills is paid for the kills instead. (29 Dec) Paid once everything's
   settled: paid on the hit, somebody blown into the sump was a solid turn first and a kill after */
function roseSolid(){const a=S.active;if(!a||!S.rose||!roseOn(a.team)||pnMute(a.team))return;const F=roseTally();if(F.sol||F.mir||F.k||F.d<RW.solid)return;F.sol=1;roseLight(a.team,1,7,F.sx,F.sy,roseSay(RW.solid+' damage',1,7,a.team))}
/* Close shave (30 Dec): kill one right beside another of yours without hurting them. The blast can catch your own a moment after it kills, so it waits until everything's settled */
function roseShave(){const F=S.feat&&S.feat.n===S.turnN&&S.feat;if(!F||!F.shv||F.mir)return;for(const[o,x,y]of F.shv.splice(0))if(o.alive&&o.hp>0&&o.hurtN!==S.turnN)roseFeat('shave',x,y)}
function roseKill(t,aby){try{roseKill2(t,aby)}finally{voiceKill(t,aby)}}
function roseKill2(t,aby){if(S.dead){const i=troopers.indexOf(t);S.dead=S.dead.filter(q=>q!==i);if(!aby)S.dead.push(i)}/* the sump keeps its own: no Miracle brings back the drowned */const a=S.active;
  /* somebody you put in the water or set alight, finished by it later: the kill, its Tessera and the Feat for a drowning. Not the ones for how many at once, or for how you shot. On its own count, so it
     can't use up what the squad whose turn it is can earn */
  if(LATE){if(S.rose&&roseOn(a.team))V2R.late=a.team;a.blood=(a.blood||0)|1<<t.team;a.bloodT=S.turnN;if(!S.rose||!roseOn(a.team))return;const x=clamp(t.x,20,W-20),y=Math.min(t.y-14,sump-12),was=S.feat;S.feat=S.lateF&&S.lateF.n===S.turnN?S.lateF:S.lateF={n:S.turnN,k:0,d:0,sol:0,g:{}};
    try{if(!pnMute(a.team)){roseLight(a.team,1,7,x,y,roseSay('Kill',1,7,a.team));mosKill(t)}if(aby)roseFeat('drown',x,y)}finally{S.feat=was}return}
  if(S.phase==='event'){const r=t.rushBy;if(r&&r.alive&&t.rushT===S.turnN){r.blood=(r.blood||0)|1<<t.team;r.bloodT=S.turnN}return}if(!a||!S.rose||a===t)return;
  if(!foe(a.team,t.team)){if(a.team===t.team&&!HBY&&!(S.feat&&S.feat.n===S.turnN&&S.feat.mir)){t.bySin=1;if(roseOn(a.team)&&S.rose[a.team].length)roseFeat('sin',t.x,t.y-14)}return}
  if(!roseMine(t,a.team))return;a.blood=(a.blood||0)|1<<t.team;a.bloodT=S.turnN;if(!roseOn(a.team))return;const F=roseTally(),x=clamp(t.x,20,W-20),y=Math.min(t.y-14,sump-12);F.k++;
  if(F.mir)return;// a Miracle doesn't pay for the next one
  if(!pnMute(a.team))roseLight(a.team,1,7,x,y,roseSay('Kill',1,7,a.team));
  if(!pnMute(a.team))mosKill(t);if(aby)roseFeat('drown',x,y);if(F.k===2)roseFeat('two',x,y);else if(F.k===3){roseFeat('three',x,y);deed('three')}else if(F.k>=4){roseFeat('many',x,y);if(F.k===4)deed('four')}
  if(F.k>=3)V2R.impact=.085;
  if(t.blood&&S.turnN-t.bloodT<=RW.paid*Math.max(2,(S.order||[]).length)&&troopers.some(o=>o.team!==t.team&&!foe(o.team,a.team)&&t.blood>>o.team&1))roseFeat('paid',x,y);
  if(t.upT===S.turnN)roseFeat('high',x,y);
  if(!aby&&!['melee','saw'].includes(curW().kind)){const o=troopers.find(o=>o.team===a.team&&o!==a&&o.alive&&o.hp>0&&Math.hypot(o.x-t.x,(o.y-t.y)*1.3)<=RW.shave);if(o)(F.shv||(F.shv=[])).push([o,x,y])}
  if(['melee','saw'].includes(curW().kind)&&S.team===a.team&&!aby){roseFeat('close',x,y);if(curW().kind==='saw'&&!t.warden){clawMoment((a.x+t.x)/2,t.y-14,TEAM[a.team].rgb);for(let i=0;i<14;i++)debris(t.x,t.y-14)}}
  const mine=troopers.filter(o=>o.team===a.team);if(mine.length>=3&&mine.filter(o=>o.alive).length===1&&a.alive)roseFeat('last',x,y)}

/* ---- Amen: press fire at the very top of the arc ---- */
const amenEase=()=>relHas('psalter')?RELW.psalter:1;
// how far past the top of its arc a shell is, in seconds: negative while it still climbs
const amenIn=p=>{const u=p.vy/G,k=amenEase();return u<-RW.amen.early*k?-1:u>RW.amen.late*k?1:0};
function amenArm(p){if(p&&!isCPU()&&roseOn(S.active.team)&&p.owner===S.active&&(p.w.kind==='shell'||p.w.kind==='grenade')&&p.vy<-RW.amen.rise)p.am=0}
const amenLive=()=>projs.some(p=>p.am===0);// while a shell is asking for its Amen, fire does only that
function amenSay(p){deed('amen');for(const o of projs)if(o.owner===p.owner){o.am=1;o.bl=1}V2R.amen={x:p.x,y:p.y,t:0,ok:1}}
function amenStep(p){if(p.am!==0)return;const q=amenIn(p);
  if(press.has('fire')&&S.phase!=='aim'&&p.age>.08){press.delete('fire');if(q===0)amenSay(p)
    else{p.am=-1;V2R.amen={x:p.x,y:p.y,t:0,ok:0,late:0}}}
  else if(q>0){p.am=-2;p.amL=.35}}
// a press just after the window: say so, instead of nothing at all
function amenLate(p,dt){if(p.am!==-2)return;p.amL-=dt;if(press.has('fire')){p.am=-1;V2R.amen={x:p.x,y:p.y,t:0,ok:0,late:1}}else if(p.amL<=0)p.am=-1}

/* ---- Consecrate: spend four panes on this turn's shot ---- */
const consCan=()=>{const t=S.active;return!!(t&&t.alive&&S.phase==='aim'&&!S.fired&&!S.charging&&!consOn()&&roseOn(S.team)&&S.rose[S.team].length>=RW.cons.cost&&curW().id!=='miracle'&&!(gtOath('glass')&&S.team===GT.me))};
function consGo(){if(!consCan())return false;const R=S.rose[S.team],t=S.active;const at=Math.max(0,R.length-RW.cons.cost),cs=R.splice(at,RW.cons.cost),given=roseGiven(S.team,at,cs.length),home=glzHome(S.team);glzBroke(S.team,cs.slice(given));if(S.cfg&&S.cfg.gaunt&&GT&&!GT.test&&!isCPU()&&!relRec().cons){const o=relRec();o.cons=1;relSave(o)}S.cons=S.turnN||1;voice('cons',t);V2R.brk.push({cs,at,team:S.team,given,home});V2R.key=null;
  flashes.push({x:t.x,y:t.y-14,r:60,c:[255,216,120],life:.45,max:.45,i:.8});for(let i=0;i<14;i++)parts.push({k:'mote',x:t.x+rnd(-9,9),y:t.y-rnd(2,30),vx:rnd(-14,14),vy:rnd(-60,-14),life:rnd(.5,1.1),max:1.1,col:i%2?'#ffd84a':'#fff6dc'});sfx('relbell');return true}
const consOn=()=>!!S.cons&&S.cons===(S.turnN||1);
function consDmg(t,d){const a=S.active;return consOn()&&a&&a!==t&&!HBY&&S.phase!=='event'&&!S.mir?Math.max(1,Math.round(d*RW.cons.dmg)):d}

/* ---- Miracles ---- */
// somebody with a name survives any one Miracle: the glass can turn the Hunt or the boss, never end it on its own
function mirCap(t,d){const M=S.mir;if(!M||!(t.prior||t.warden))return d;const i='c'+troopers.indexOf(t),u=M[i]||0,n=Math.max(0,Math.min(d,(t.warden?RW.named.boss:RW.named.prior)-u));M[i]=u+n;return n}
function roseCast(){const t=S.active,k=S.team;if(!t||t.air||!roseFull(k))return;const T=S.target;let x=T?clamp(T.x,8,W-8):t.x,y=t.y;
  if(k!==3){const near=troopers.filter(o=>o.alive&&foe(o.team,k)&&Math.abs(o.x-x)<30&&(!T||!T.y||T.y<30||Math.abs(o.y-T.y)<90)).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
    y=k===1&&near?near.y-11:k===1&&T&&T.y>30?Math.min(T.y,sump-8):surf(x);if(k===2&&near)y=near.y;y=Math.min(y,sump-4)}
  roseTally().mir=1;deed('smash');const need=roseNeed(k),cs=S.rose[k].slice(0,need),given=roseGiven(k,0,need);glzBroke(k,cs.slice(given));S.rose[k]=S.rose[k].slice(need);S.mir={k,x,y,t:0,tk:0,vx:0,d:t.face,n:0,i:troopers.indexOf(t),who:-1,done:false,by:0};
  if(k===3){for(let i=(S.dead||[]).length-1;i>=0;i--){const o=troopers[S.dead[i]];if(o&&!o.alive&&o.team===k){S.mir.who=S.dead[i];break}}}
  S.lastAtk[k]=S.lastAtk[k]||'mortar';S.moved=true;S.weapon[k]=S.lastAtk[k];S.active.wpn=S.weapon[k];finish();V2R.smash={team:k,t:0,cs,given,home:glzHome(k)};S.hitstop=.12;shake=Math.min(30,shake+12)}
function mirImpact(x){for(let y=0;y<sump;y+=3)if(isSolid(x,y))return y;return sump}
function updMiracle(dt){const M=S.mir;if(!M)return;const t=troopers[M.i];M.t+=dt;
  if(M.k===0){const P=PILLAR;if(M.t<P.build)return;const u=M.t-P.build;
    if(u<P.burn){let want=0;if(isCPU()){const f=troopers.filter(o=>o.alive&&o.hp>0&&foe(o.team,S.team)&&!o.wet).sort((a,b)=>Math.abs(a.x-M.x)-Math.abs(b.x-M.x))[0];want=f?clamp((f.x-M.x)/26,-1,1)*.75:0}
        else want=axX();if(want)M.d=want<0?-1:1;const v=want?want*P.speed:M.d*P.drift;M.vx+=(v-M.vx)*Math.min(1,dt*6);M.x=clamp(M.x+M.vx*dt,6,W-6);M.by=mirImpact(M.x);
      M.tk-=dt;while(M.tk<=0){M.tk+=P.tick;const y=M.by;if(y<sump-2){if(y<sump-P.dry)carve(M.x,y+5,P.r,true,true);for(let i=0;i<3;i++)debris(M.x+rnd(-8,8),y);sparks(M.x,y,3)}else steam(M.x,sump,3);
        for(const o of troopers)if(o.alive&&Math.abs(o.x-M.x)<P.half+(o.bw||0)&&o.y<y+30){hurt(o,P.dmg,true);if(!o.warden){o.vy=Math.min(o.vy,-24);if(!o.air){o.air=true;o.y-=1}o.knocked=true}}
        for(const b of barrels)if(b.alive&&b.fuse<0&&Math.abs(b.x-M.x)<20&&b.y<y+30)ignite(b);if(Math.random()<.4)addFire(M.x+rnd(-14,14),y);shake=Math.min(12,shake+2.2)}}
    else if(!M.done){M.done=true;explode(M.x,Math.min(M.by,sump-6),P.end[0],P.end[1],{col:MIR[0].c,ring:[255,230,180]})}
    if(u>P.burn+.5)S.mir=null;return}
  if(M.k===1){const C=CHORUS,sing=troopers.filter(o=>o.alive&&o.team===1);
    while(M.n<sing.length&&M.t>=C.gather+M.n*C.gap){const o=sing[M.n++],ox=o.x,oy=o.y-14,L=Math.hypot(M.x-ox,M.y-oy)||1,dx=(M.x-ox)/L,dy=(M.y-oy)/L;
      for(const v of troopers){if(!v.alive||!foe(v.team,1))continue;const px=v.x-ox,py=v.y-11-oy,s=px*dx+py*dy;if(s<0||s>L+6)continue;if(Math.abs(px*dy-py*dx)<8+(v.bw||0))hurt(v,C.line,true)}
      V2R.beams=(V2R.beams||[]).concat({x0:ox,y0:oy,x1:M.x,y1:M.y,t:0,n:M.n});o.face=Math.sign(M.x-ox)||o.face;flashes.push({x:ox,y:oy,r:90,c:MIR[1].c,life:.25,max:.25,i:1});sfx('las');shake=Math.min(16,shake+4)}
    if(!M.done&&M.t>=C.gather+sing.length*C.gap+C.hold){M.done=true;M.t2=M.t;explode(M.x,M.y,C.r+C.rEach*sing.length,C.dmg+C.dmgEach*sing.length,{col:MIR[1].c,ring:[210,255,255],hot:true})}
    if(M.done&&M.t>M.t2+.6)S.mir=null;return}
  if(M.k===2){const Q=MAW;if(M.t<Q.crack){if(Math.random()<.5)debris(M.x+rnd(-20,20),M.y);shake=Math.min(8,shake+1);return}
    if(M.t<Q.crack+Q.pull){for(const o of troopers){if(!o.alive||o.warden||o.gin<1)continue;const dx=M.x-o.x,dy=M.y-(o.y-6),d=Math.hypot(dx,dy);if(d>Q.R||d<6)continue;
          const sp=Q.v*(1-.45*d/Q.R);o.rope=null;o.haul=null;if(!o.air){o.air=true;o.skid=false;o.y-=1}o.vx=dx/d*sp;o.vy=Math.min(o.vy,dy/d*sp*.6-10);o.knocked=false}shake=Math.min(10,shake+.8);return}
    if(!M.done){M.done=true;const named=troopers.some(o=>o.alive&&(o.warden||o.prior)&&Math.abs(o.x-M.x)<Q.w+(o.bw||0)+26);/* the ground won't open under somebody with a name: they take the bite instead */if(named)explode(M.x,M.y-4,46,60,{col:MIR[2].c,ring:[190,255,150]});else for(let y=M.y;y<sump+30;y+=16)carve(M.x+((y/16|0)%2?5:-5),y,Q.w,true,true);for(let i=0;i<30;i++)debris(M.x+rnd(-26,26),M.y+rnd(0,20));shake=Math.min(30,shake+22);sfx('gloomp');sfx('nuke');}
    if(M.t>Q.end)S.mir=null;return}
  if(M.k===3){if(!M.done&&M.t>.7){M.done=true;const o=troopers[M.who];
      if(o&&!o.alive){let bx=null,by=0;for(const q of[14,-14,24,-24,36,-36,50,-50]){const x=clamp(t.x+q,8,W-8),s=stands(x,Math.max(1,t.y-60),t.y+60|0).filter(v=>v<sump-6&&!wAt(x,v-13)).sort((a,b)=>Math.abs(a-t.y)-Math.abs(b-t.y))[0];if(s!==undefined&&!troopers.some(z=>z.alive&&z!==t&&Math.abs(z.x-x)<9&&Math.abs(z.y-s)<20)){bx=x;by=s;break}}
        if(bx===null){bx=t.x;by=t.y}
        for(let i=graves.length-1;i>=0;i--)if(graves[i].name===o.name&&graves[i].team===o.team)graves.splice(i,1);for(let i=corpses.length-1;i>=0;i--)if(corpses[i].name===o.name&&corpses[i].team===o.team)corpses.splice(i,1);
        Object.assign(o,{alive:true,kc:0,down:0,stag:false,skid:false,crouch:0,breath:0,fy:undefined,hp:RISE.hp,x:bx,y:by,vx:0,vy:0,air:false,wet:false,rope:null,haul:null,dissolve:0,rapt:0,knocked:false,blood:0,face:t.face});
        if(o.team===S.team)gtBack(o);S.dead=S.dead.filter(i=>i!==M.who);for(let i=0;i<40;i++)parts.push({k:'mote',x:o.x+rnd(-9,9),y:o.y-rnd(0,34),vx:rnd(-12,12),vy:rnd(-70,-10),life:rnd(.6,1.6),max:1.6,col:i%2?'#ffd84a':'#fff6dc'})}
      for(const o2 of troopers)if(o2.alive&&o2.team===S.team&&o2!==o){const max=Math.max(100,o2.gtMax||100),h=Math.min(RISE.heal,Math.max(0,max-o2.hp));if(h>0){o2.hp+=h;texts.push({x:o2.x,y:o2.y-38,txt:'+'+h,life:1.5,col:'#a0ff46'})}}
      for(const v of troopers)if(v.alive&&foe(v.team,S.team)){const d=Math.hypot(v.x-t.x,v.y-t.y);if(d<RISE.R)shove(v,(Math.sign(v.x-t.x)||1)*330*(1-d/RISE.R*.5),-190)}
      parts.push({k:'ring',x:t.x,y:t.y-12,vx:0,vy:0,life:.6,max:.6,r:RISE.R*1.5,col:MIR[3].c});flashes.push({x:t.x,y:t.y-14,r:200,c:MIR[3].c,life:.8,max:.8,i:1.2});sfx('pickup')}
    if(M.t>RISE.end)S.mir=null}}
function mirFocus(){const M=S.mir;return M.k===0?[M.x,(M.t<PILLAR.build?mirImpact(M.x):M.by)-70]:M.k===3?[M.x,troopers[M.i].y-30]:[M.x,M.y-30]}
/* the machine breaks its window as soon as there's somebody worth it */
function roseAI(){const t=S.active;if(!t||t.air||t.wet||S.fired||!roseFull(S.team)||S.timer>TURN_SECS-1.6)return false;const k=S.team,fs=troopers.filter(o=>o.alive&&foe(o.team,k)&&!o.wet);if(!fs.length)return false;
  if(k===3){const down=troopers.some(o=>o.team===3&&!o.alive),hurtN=troopers.filter(o=>o.team===3&&o.alive&&o.hp<75).length;if(!down&&hurtN<2)return false;S.weapon[k]='miracle';S.target=null;roseCast();return true}
  const R=k===0?110:k===1?64:110;let best=null,bs=.5;for(const f of fs){let s=0;for(const o of troopers)if(o.alive&&Math.hypot(o.x-f.x,(o.y-f.y)*(k===0?.3:1))<R)s+=foe(o.team,k)?1:-1.6;if(k===2&&(f.warden||f.prior))s-=1;if(s>bs){bs=s;best=f}}
  if(!best)return false;S.weapon[k]='miracle';S.target={x:best.x,y:best.y};roseCast();return true}
function mirLights(L){const M=S.mir;if(!M)return;const c=MIR[M.k].c;
  if(M.k===0){const u=M.t-PILLAR.build,on=u>0&&u<PILLAR.burn;if(!on){L.push({x:M.x,y:mirImpact(M.x)-10,r:80,c,i:.35+.3*Math.min(1,M.t/PILLAR.build),h:.05});return}for(let y=Math.max(cam.y,0);y<M.by;y+=110)L.push({x:M.x,y,r:150,c,i:.75,h:.1});L.push({x:M.x,y:M.by-6,r:230,c,i:1.25,h:.16})}
  else if(M.k===1){for(const o of troopers)if(o.alive&&o.team===1)L.push({x:o.x,y:o.y-14,r:80,c,i:Math.min(1,M.t/CHORUS.gather),h:.08});L.push({x:M.x,y:M.y,r:120,c,i:.8,h:.1})}
  else if(M.k===2)L.push({x:M.x,y:M.y-6,r:190,c,i:Math.min(1.1,M.t),h:.14});
  else L.push({x:M.x,y:troopers[M.i].y-16,r:180,c,i:Math.min(1.2,M.t*1.6),h:.12})}

/* ==== drawing and sound from here down: nothing below writes sim state ==== */
const ROSEC=RC.map(k=>v2rgb(V2.C[k]));
/* the window: worked out once per pixel. cls: 0 empty, 1 lead/iron dark, 2 iron, 3 iron lit, 4 oculus, 10+i pane i. shade: which of three flat tones */
// n: how many lights it has. Twelve, or eight for the Oath of the Glass (30 Dec)
const roseK=()=>S.cfg&&V2R.view!==null?roseNeed(V2R.view):RW.n;
function roseMap(N,n=RW.n){const key=N+'_'+n;if(roseMap[key])return roseMap[key];const cls=new Uint8Array(N*N),sh=new Uint8Array(N*N),st=Math.PI/n,c=(N-1)/2,R=N/2,r0=R*.42,r1=R*(n<12?.61:.7),hw=r1*Math.sin(st)-.5,rd=R*.865;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x-c,dy=y-c,r=Math.hypot(dx,dy),i=y*N+x;if(r>R)continue;
    let a=Math.atan2(dx,-dy);if(a<0)a+=Math.PI*2;const s=Math.round(a/(st*2))%n;let da=a-s*st*2;if(da>Math.PI)da-=Math.PI*2;const ed=st-Math.abs(da),q=ed*r,w=da*r,top=dx+dy<0;
    if(r>R-2.4){cls[i]=r>R-1?1:top?3:2;continue}if(r>R-3.3){cls[i]=1;continue}
    if(r<r0-1){cls[i]=4;continue}if(r<r0+.6){cls[i]=top?3:2;continue}
    const u=r-r1,cap=u<=0||(u*u*.62+w*w<hw*hw);// each light: straight sides, a pointed-round head
    if(q>.62&&r>r0+1.5&&cap&&(u<=0||Math.abs(w)<hw)){cls[i]=10+s;const v=(r-r0)/(r1+hw*1.2-r0);sh[i]=v<.3?0:v<.68?1:2;if(w<-hw*.42&&v>.14&&v<.8)sh[i]=0;continue}
    const rx=ed*rd,ry=r-rd;if(rx*rx+ry*ry<(N>50?3.2:1.7)){cls[i]=rx*rx+ry*ry<(N>50?1.1:.4)?3:1;continue}
    cls[i]=u>1&&q>1.2?2:1}
  return roseMap[key]={cls,sh,N}}
function rosePaint(cv,lit,wave,dead,kin={},dim=0,nk=RW.n){const N=cv.width,M=roseMap(N,nk),g=cv.getContext('2d'),im=g.createImageData(N,N),d=im.data;
  const IR=[[0,0,0],[13,16,24],[42,48,62],[92,102,124]];
  for(let i=0;i<N*N;i++){const k=M.cls[i];if(!k)continue;const o=i*4;let c;
    if(k===4)c=[7,9,15];else if(k<4){c=IR[k]}// plain iron all round (24 Dec, Jarred: a coloured rim penned the glass in)
    else{const p=k-10,l=lit[p],s=M.sh[i];if(l===undefined)c=s===0?[30,37,54]:s===1?[21,26,40]:[15,18,29];
      else{const q=ROSEC[l],w=Math.max(kin[p]||0,wave===null?0:Math.max(0,1-Math.abs(((p-wave+nk*1.5)%nk)-nk/2)/2.2)*.75);const m=s===0?1.18:s===1?.86:.56,ad=(s===0?38:0)+w*120,z=Math.min(1,255/(Math.max(...q)*m));c=q.map(v=>{const n=v*m*z;return n+ad*(1-n/255)});if(dim){const D=s===0?[30,37,54]:s===1?[21,26,40]:[15,18,29];c=c.map((v,j)=>v+(D[j]-v)*dim)}}/* lightened without drifting: amber used to come out yellow, so it didn't match the name it came from */
      if(dead)c=c.map(v=>v*.45)}
    d[o]=Math.min(255,c[0]);d[o+1]=Math.min(255,c[1]);d[o+2]=Math.min(255,c[2]);d[o+3]=255}
  g.putImageData(im,0,0)}
v2Var('pane4',v2px(['....kk....','...kyyk...','..kyYyyk..','.kkyyyykk.','kookkkkook','koOokkoOok','.kookkook.','..kkyykk..','..kyYyyk..','...kyyk...'].map(r=>r),{k:'#14100a',y:'#ffd98a',Y:'#fff6d8',o:'#e2963a',O:'#ffc873'}));
/* the button is the four panes it would break, in their own glass (26 Dec, Jarred: "it takes up a lot of room"). Broken, only the lead is left and the weapon has the light */
const CONSC=c=>RC[c]==='opal'?['#c9d3e2','#ffffff','#5d6a80']:PNC[RC[c]];
function consPaint(cs){const g=V2R.cbc.getContext('2d'),R=(k,x,y,w=1,h=1)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};g.clearRect(0,0,22,22);
  for(let i=0;i<4;i++){const ox=[11,16,11,6][i],oy=[6,11,16,11][i],C=cs&&CONSC(cs[i]);for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const d=Math.abs(x)+Math.abs(y);if(d>5)continue;R(d===5?'#04050a':!C?(d===4?'#4a3a1c':'#0b0d13'):x+y<-2||d===4&&y<0?C[1]:x+y>2?C[2]:C[0],ox+x,oy+y)}}}
/* to the left of the weapon tile on a desktop. On a phone it's beside the Rose, where the glass it spends is: above the arsenal, under the same thumb, it was pressed by accident
   all the time (30 Dec, Jarred) */
function consPlace(){const b=V2R.cb,t=$(coarse?'#bArs':'#dArs').getBoundingClientRect();if(b.hidden||!t.width)return;const w=b.offsetWidth,h=b.offsetHeight,r=V2R.cv.getBoundingClientRect(),x=coarse?r.right+4:t.left-w-10,y=coarse?r.bottom-h+18:t.top+(t.height-h)/2-8;b.classList.toggle('far',coarse);b.style.transform=`translate(${Math.round(Math.max(6,x))}px,${Math.round(y)}px)`}
{const row=document.querySelector('#hud .trow'),cv=document.createElement('canvas');cv.id='glass';cv.width=cv.height=64;cv.setAttribute('aria-hidden','true');
  const gl=document.createElement('i');gl.id='glassGlow';row.prepend(gl,cv);
  const cue=document.createElement('button');cue.type='button';cue.id='mirCue';cue.hidden=true;document.body.append(cue);
  const cb=document.createElement('button');cb.type='button';cb.id='consCue';cb.hidden=true;V2R.cbc=mk(22,22);V2R.cbs=document.createElement('span');V2R.cbk=document.createElement('kbd');V2R.cbk.textContent='G';cb.append(V2R.cbc,V2R.cbk,V2R.cbs);document.body.append(cb);V2R.cb=cb;cb.addEventListener('click',e=>{e.stopPropagation();if(consCan()&&!isCPU()&&localTurn()){initAudio();act('cons',1)}});
  const fe=document.createElement('div');fe.id='feats';fe.setAttribute('aria-live','polite');document.body.append(fe);
  const ov=document.createElement('canvas');ov.id='glassFx';ov.hidden=true;document.body.append(ov);V2R.cv=cv;V2R.ov=ov;V2R.glow=gl;V2R.cue=cue;V2R.fe=fe;
  const go=e=>{e.stopPropagation();if(roseFull(S.team)&&canPick()&&localTurn()){initAudio();act('w','miracle')}};cv.addEventListener('click',e=>{if(roseFull(S.team)&&canPick()&&localTurn())return go(e);e.stopPropagation();if(!S.paused&&S.rose&&S.phase!=='title'&&S.phase!=='over'){setPause(true);if(S.paused){$('#pGlass').click();V2R.peek=1}}});cue.addEventListener('click',go);
  addEventListener('keydown',e=>{if(e.code==='KeyG'&&!S.paused&&!flowTop()&&$('#arsenal').hidden&&$('#gtPick').hidden&&consCan()&&!isCPU()&&localTurn()){e.preventDefault();act('cons',1);return}
    if(e.code==='KeyR'&&S.phase==='aim'&&!S.paused&&$('#arsenal').hidden&&$('#gtPick').hidden&&!(typeof gtKneelGrave==='function'&&gtKneelGrave())&&roseFull(S.team)&&canPick()&&localTurn()){e.preventDefault();act('w','miracle')}})}
const roseView=()=>S.cfg&&S.cfg.gaunt&&GT?GT.me:S.team;
function roseHudAt(){const r=V2R.cv.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]}
/* ---- a name turns into its glass ---- (25 Dec, Jarred: "Maybe the feats appear onscreen, and those sort of dissolve into the glass that flies up to the top";
   then, of the first go: "a little too jaunty, erring playful")
   Names fade up one under another and wait to be read, then go in the same order. The word unravels from one end and is already rising as it does:
   it turns into its panes on the way, one leading the next along a slight curve, and each peels off into the place it lights. ("let's just have it turn
   into three as they move up. They can sorta lead each other with a little organic curve") Nothing stops between the word and the window. No spin, no
   bounce, no sparkle, and one low bell for each name. Seconds.
   (26 Dec) Each name has its own glass beside it, the very panes it lights, and they leave from there. And nothing comes up while a Chainblade is still running
   or the camera is in close on a kill: it was all said over the top of the fight, and gone by the time you could look. */
function featGlass(f){if(f.ic===f.sh.length)return;f.ic=f.sh.length;let e=f.el.lastChild;if(e.nodeName!=='SPAN'){e=document.createElement('span');f.el.append(e)}
  e.replaceChildren(...f.sh.map(s=>{const o=rosePane(s.i,s.c),c=mk(o.width,o.height);c.getContext('2d').drawImage(o,0,0);c.style.width=o.width*2+'px';return c}))}
const FT_ROSE={gap:.25,hold:1.5,wait:6,step:.75,fly:1.45,lag:.17,loose:.42,join:.5,max:4,turn:.5,kindle:.55};
const roseEase=u=>u*u*(3-2*u);
// where a piece of glass is, t seconds after it set off: a long shallow S from the word (or the hit) round to its place, coming at the window from outside
function rosePath(s,t){const[cx,cy,w]=roseHudAt(),[hx,hy]=roseAt(s.i),u=Math.max(0,Math.min(1,t/FT_ROSE.fly)),e=roseEase(u),R=w/2;let a=(s.i%roseK())*Math.PI*2/roseK();if(a>Math.PI)a-=2*Math.PI;
  const sd=s.sd||1,b=Math.abs(a)<.01?.6*sd:a+Math.sign(a)*Math.min(.6,Math.PI-Math.abs(a)),ox=s.i<roseK()?cx+Math.sin(b)*R*1.25:cx,oy=s.i<roseK()?cy-Math.cos(b)*R*1.25:cy+R,dy=s.sy-oy,sw=Math.min(46,Math.abs(dy)*.3+10);
  const x1=s.sx-sd*sw,y1=s.sy-dy*.42,x2=ox+sd*sw*.35,y2=oy+dy*.12,n=1-e,A=n*n*n,B=3*n*n*e,C=3*n*e*e,D=e*e*e;return[A*s.sx+B*x1+C*x2+D*hx,A*s.sy+B*y1+C*y2+D*hy]}
// pane i in colour c, cut from the window itself, at four stages of coming together
function rosePane(i,c,st=3){const N=V2R.cv.width,nk=roseK(),p=i%nk,k='pn'+N+'_'+nk+'_'+p+'_'+c+'_'+st;if(V2.img[k])return V2.img[k];const M=roseMap(N,nk);let x0=N,x1=0,y0=N,y1=0;for(let j=0;j<N*N;j++)if(M.cls[j]===10+p){const x=j%N,y=j/N|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const o=mk(x1-x0+1,y1-y0+1),g=o.getContext('2d'),q=ROSEC[c],Y=[[0,2],[3,1]];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const j=y*N+x;if(M.cls[j]!==10+p||Y[y&1][x&1]>st)continue;const s=M.sh[j],m=s===0?1.18:s===1?.86:.56,z=Math.min(1,255/(Math.max(...q)*m)),a=s===0?38:0;g.fillStyle=`rgb(${q.map(v=>{const n=v*m*z;return Math.round(n+a*(1-n/255))})})`;g.fillRect(x-x0,y-y0,1,1)}
  o.dx=(x0+x1+1)/2-N/2;o.dy=(y0+y1+1)/2-N/2;return V2.img[k]=o}
function paneAt(g,i,c,x,y,st,al=1){const o=rosePane(i,c,st);g.globalAlpha=al;g.drawImage(o,Math.round(x-o.width/2),Math.round(y-o.height/2));g.globalAlpha=1}
function featDust(f){const b=f.el.firstChild,r=b.getBoundingClientRect(),cs=getComputedStyle(b),w=Math.ceil(r.width/2)+2,h=Math.ceil(r.height/2)+2,c=mk(Math.max(1,w),Math.max(1,h)),g=c.getContext('2d',{willReadFrequently:true}),q=[];
  g.font=`400 ${parseFloat(cs.fontSize)/2}px ${cs.fontFamily}`;g.fillStyle='#fff';const m=g.measureText(f.n),A=m.fontBoundingBoxAscent||h*.7,D=m.fontBoundingBoxDescent||h*.2;g.fillText(f.n,0,(r.height/2-A-D)/2+A);
  const d=g.getImageData(0,0,c.width,c.height).data;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>96)q.push([x,y]);const st=Math.max(1,Math.ceil(q.length/800));
  // the end nearer the glass's side of the window goes first, and leads
  const N=V2R.cv.width,n=f.sh.length,[cx]=roseHudAt(),mx=f.sh.reduce((a,s)=>a+roseAt(s.i)[0],0)/n-cx,sd=mx<-1?-1:1,L=FT_ROSE;f.sh.forEach((s,j)=>{const z=(j+.5)/n;s.from=1;s.sd=sd;const q=f.el.lastChild.children[j],u=q&&q.getBoundingClientRect();s.sx=u&&u.width?u.left+u.width/2:r.left+r.width*(sd>0?1-z:z)*.5+r.width*.25;s.sy=u&&u.width?u.top+u.height/2:r.top+r.height/2;s.st=3;s.t=-j*L.lag;s.q=j<n-1});
  f.dust=reduce?[]:q.filter((_,i)=>i%st===0).map(([x,y])=>{const z=Math.min(.999,Math.max(0,sd>0?1-x/w:x/w)),j=z*n|0;return{x:r.left/2+x,y:r.top/2+y,d:j*L.lag+L.loose*(.7*(z*n-j)+.3*RR()),j,a:(RR()-.5)*N*.17,b:(RR()-.5)*N*.17}});f.end=(n-1)*L.lag+L.loose+L.join}
// where pane i sits in the window on screen. One there's no room for meets the bottom of the rim
function roseAt(i){const[x,y,w]=roseHudAt();if(i>=roseK())return[x+(i-roseK())%3*w*.06-w*.06,y+w*.47];const o=rosePane(i,0),z=w/V2R.cv.width;return[x+o.dx*z,y+o.dy*z]}
function roseNames(dt){const V=V2R,top=flowTop();V.sp=0;if(S.paused||top&&top.id!=='end')return;const sp=V.sp=dt*(V.feats.length>5?1.6:1);
  let live=V.feats.filter(f=>f.el);if(live.length&&live.every(f=>f.gone)){V.fe.replaceChildren();V.feats=V.feats.filter(f=>!f.el);live=[]}
  if((S.saw||S.punch)&&V.feats.some(f=>!f.el)&&(V.sit=(V.sit||0)+dt)<FT_ROSE.wait&&!live.length)return;if(!S.saw&&!S.punch)V.sit=0;
  const next=V.feats.find(f=>!f.el),last=live[live.length-1];
  if(next&&live.length<FT_ROSE.max&&(!last||last.t>=FT_ROSE.gap)){const e=next.el=document.createElement('div');e.className='feat'+(next.p<0?' bad':'');e.style.setProperty('--fc',V2.C[RC[next.c]]);const b=document.createElement('b');b.textContent=next.n;e.append(b);V.fe.append(e);if(next.p<0)roseNote(0,true);live.push(next)}
  V.mq=Math.max(0,(V.mq||0)-sp);
  for(const f of live){f.t+=sp;if(f.gone)continue;if(f.m===undefined)featGlass(f);
    if(f.m!==undefined){f.m+=sp;if(f.m>=f.end){f.gone=1;f.dust=null}continue}
    if(f.t<FT_ROSE.hold||V.mq>0||live.some(o=>o!==f&&!o.gone&&live.indexOf(o)<live.indexOf(f)&&o.m===undefined))continue;V.mq=FT_ROSE.step;
    if(f.sh.length){f.m=0;featDust(f);f.el.classList.add('melt');V.shards.push(...f.sh)}else{f.gone=1;f.el.classList.add('fout')}}}
/* the window belongs to one squad at a time. It waits for the last of that squad's glass, then goes dark, and the next one's lights */
function roseTurn(dt){const V=V2R;if(V.late!=null&&!(V.feats.some(f=>f.team===V.late&&!f.gone)||V.pop.some(p=>p.team===V.late)||V.shards.some(s=>s.team===V.late)))V.late=null;
  const want=V.late!=null?V.late:roseView();/* glass for a kill that came late, on somebody else's turn: the window goes back to whoever's it is, to take it */if(V.view===null||S.cfg&&S.cfg.gaunt){V.view=want;V.held=0}
  if(want===V.view&&!V.turn){V.held=0;return want}
  if(!V.turn){V.held+=dt;if(V.held<5&&(V.feats.some(f=>f.team===V.view&&!f.gone)||V.pop.length||V.shards.some(s=>s.team===V.view)))return want;if(reduce){V.view=want;V.key=null;return want}V.turn={t:0}}
  const T=V.turn;T.t+=dt;const u=Math.min(1,T.t/FT_ROSE.turn);if(u>=.5&&V.view!==want){V.view=want;V.key=null}
  V.dim=u<1?Math.round((1-Math.abs(1-2*u))*6)/6:0;if(u>=1){V.turn=null;V.held=0}return want}
/* called once a frame from frame(): the window, the names, the shards in flight */
function roseFrame(dt){runFrame(dt);if(!S.rose||S.phase==='title'){if(V2R.fe.firstChild)V2R.fe.replaceChildren();if(!V2R.ov.hidden)V2R.ov.hidden=true;V2R.rite=null;purFrame(dt);return}const V=V2R,NW=cw<=640||ch<=480?44:64;if(V.cv.width!==NW){V.cv.width=V.cv.height=NW;V.key=null}
  riteFrame(dt);purFrame(dt);roseNames(dt);const now=roseTurn(dt),tm=V.view,on=roseOn(tm),R=on?S.rose[tm]:[],air=t=>V.shards.concat(...V.feats.map(f=>f.gone?[]:f.sh)).filter(s=>!s.hit&&s.team===t&&s.i<roseK()),fly=air(tm);
  V.cv.classList.toggle('off',!on);
  const shown=R.filter((c,i)=>!fly.some(s=>s.i===i)),full=on&&R.length>=roseK()&&!fly.length,mine=roseOn(now)&&S.rose[now].length>=roseNeed(now)&&!air(now).length&&S.team===now&&S.phase==='aim'&&!isCPU()&&localTurn();
  const kin={};for(const p of V.pop)if(p.team===tm&&p.i<roseK())kin[p.i]=Math.round((1-p.t/FT_ROSE.kindle)*5)/5*.8;
  const wave=full&&!reduce?Math.floor(time*10)*.6%roseK():null,dim=V.turn?V.dim:0,key=JSON.stringify(kin)+dim+tm+'/'+roseK()+':'+R.map((c,i)=>fly.some(s=>s.i===i)?'-':c).join('')+':'+wave+':'+on;if(V.key!==key){V.key=key;const lit=[];R.forEach((c,i)=>{if(!fly.some(s=>s.i===i))lit[i]=c});rosePaint(V.cv,lit,wave,!on,kin,dim,roseK())}
  const g=full?1:0;if(V.gl!==g){V.gl=g;V.glow.classList.toggle('on',!!g);V.glow.style.setProperty('--mc',`rgb(${MIR[tm].c})`)}
  const cue=mine&&curW().id!=='miracle'&&!S.fired?MIR[now].name+(coarse||gtKneelGrave()?'':'  [R]'):'';if(V.ct!==cue){V.ct=cue;V.cue.hidden=!cue;V.cue.textContent=cue;V.cue.style.color=`rgb(${MIR[now].c})`}
  {const on=consOn()&&S.phase==='aim'&&!isCPU(),up=!(S.paused||rose||!$('#pause').hidden||S.ars)&&localTurn()&&(on||consCan()&&!isCPU()),b=V.cb,cs=up&&!on?R.slice(Math.max(0,Math.min(R.length,RW.n)-RW.cons.cost)).slice(0,4):null,asc=!!(S.cfg&&S.cfg.gaunt&&GT);
    for(const id of['#dArs','#bArs'])$(id).classList.toggle('cons',up&&on);
    // said out loud until they've done it once
    const say=up&&!on&&asc&&!GT.test&&!S.esc&&!(V.cbSaid===undefined?V.cbSaid=relRec().cons||0:V.cbSaid);if(on)V.cbSaid=1;
    const pk=up+'|'+on+'|'+(cs||[]).join('')+'|'+say+'|'+innerWidth+'|'+innerHeight+'|'+(time*2|0);if(V.cbp!==pk){V.cbp=pk;b.hidden=!up;if(up){b.classList.toggle('on',on);b.classList.toggle('say',say);consPaint(cs);V.cbs.textContent=on?'':'Break four panes. This shot hits harder.';b.setAttribute('aria-label',on?'This shot is consecrated':'Consecrate. '+V.cbs.textContent);consPlace();requestAnimationFrame(consPlace)}}}
  if(V.impact>0){if(!V.imp){V.imp=1;for(const c of[cv,LIT.cv])if(c)c.style.filter='grayscale(1) contrast(5) brightness(1.25)'}V.impact-=dt;if(V.impact<=0){V.imp=0;for(const c of[cv,LIT.cv])if(c)c.style.filter=''}}
  if(V.smash||V.brk.length){const ok=s=>s.over||s.i<S.rose[s.team].length&&!(V.smash&&V.smash.team===s.team);V.shards=V.shards.filter(ok);for(const f of V.feats)f.sh=f.sh.filter(ok)}
  if(V.smash){const M=V.smash;V.smash=null;roseSmash(M.cs,M.given,M.home);buzz([30,40,70])}
  mirSound();
  for(const b of V.brk)roseShatter(b.cs,b.at,6,b.given,b.home);V.brk=[];
  roseChoir(on?R.length:0,!!S.mir);
  {const am=isCPU()||!localTurn()?0:guilLive()?2:amenLive()?1:0;if(V.amb!==am){V.amb=am;const b=$('#bFire');b.textContent=['Fire','Amen','Drop'][am];b.classList.toggle('amen',am>0)}}
  // shards: from the body to the window
  for(const p of V.pop)p.t+=dt;V.pop=V.pop.filter(p=>p.t<FT_ROSE.kindle);
  const P=V.fall||(V.fall=[]),melt=V.feats.filter(f=>f.dust&&!f.gone);if(!V.shards.length&&!P.length&&!melt.length){if(!V.ov.hidden)V.ov.hidden=true;return}
  const o=V.ov,k=2,w=Math.ceil(cw/k),h=Math.ceil(ch/k);if(o.width!==w||o.height!==h){o.width=w;o.height=h}o.hidden=false;const c2=o.getContext('2d');c2.setTransform(1,0,0,1,0,0);c2.clearRect(0,0,w,h);
  for(const s of V.shards)s.t+=s.from?V.sp:dt;
  // letters not yet loose sit where they were; the rest chase the glass they're becoming, which has already set off
  for(const f of melt){const C=`rgb(${ROSEC[f.c]})`,at=f.sh.map(s=>rosePath(s,s.t)),in_=f.sh.map(()=>[0,0]),U=f.dust.map(p=>Math.max(0,Math.min(1,(f.m-p.d)/FT_ROSE.join)));
    c2.fillStyle='#05060a';f.dust.forEach((p,i)=>{if(!U[i])c2.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,3,3)});c2.fillStyle=C;
    f.dust.forEach((p,i)=>{const u=U[i],t=at[p.j],k2=in_[p.j];if(!t)return;k2[1]++;if(u>=1){k2[0]++;return}const e=u*u*(3-2*u);c2.fillRect(Math.round(p.x+(t[0]/k+p.a-p.x)*e),Math.round(p.y+(t[1]/k+p.b-p.y)*e),1,1)});
    f.sh.forEach((s,i)=>{s.st=3})}
  for(const s of V.shards){if(s.t<0||s.hit)continue;if(s.sx===undefined){s.sx=(s.x-cam.x)*scale;s.sy=(s.y-cam.y)*scale;s.sd=roseAt(s.i)[0]<s.sx?-1:1}
    const u=reduce?1:s.t/FT_ROSE.fly,st=s.from?s.st===undefined?3:s.st:Math.min(3,s.t/.3*4|0),P=t=>{const[x,y]=rosePath(s,t);return[x/k,y/k]};
    if(st===3&&u<.96)for(const[b,al]of[[.1,.12],[.05,.24]]){const[x,y]=P(s.t-b);paneAt(c2,s.i,s.c,x,y,3,al)}
    if(u<1){if(st>=0){const[x,y]=P(s.t);paneAt(c2,s.i,s.c,x,y,st)}}else if(s.over){s.hit=1;const[x,y,z]=roseHudAt(),q=roseAt(s.i);roseFall([q[0],q[1],z*.22],[s.c],7,s.home);noise(.05,5200,.12,'highpass');sfx('clink')}else{s.hit=1;if(!s.q)roseNote(s.i,false,true);V.pop.push({i:s.i,team:s.team,t:0})}}
  V.shards=V.shards.filter(s=>!s.hit);
  for(const p of P){p.t+=dt;p.a+=p.va*dt;if(p.h&&p.t>p.h){if(p.x0===undefined){p.x0=p.x;p.y0=p.y;p.s=Math.max(p.s,4)}const u=Math.min(1,(p.t-p.h)/PUR.fly),e=u*u,A=purAt(),b=Math.min(p.y0,A.my)-26;p.x=p.x0+(A.mx-p.x0)*u;p.y=(1-e)*(1-e)*p.y0+2*(1-e)*e*b+e*e*A.my;if(u>=1){p.y=1e9;if(p.v){p.v=0;purLand(p.c)}continue}}else{p.vy+=(p.h?420:900)*dt;p.x+=p.vx*dt*(p.h?.6:1);p.y+=p.vy*dt}roseShard(c2,p.x/k,p.y/k,p.a,p.c,p.s)}V.fall=P.filter(p=>p.y<ch+30)}
function roseShard(g,x,y,a,c,s){const q=ROSEC[c],co=Math.cos(a),si=Math.sin(a),T=[[-s,-s*.5],[s*.9,-s*.9],[s*.5,s],[-s*.6,s*.7]];g.beginPath();T.forEach(([u,v],i)=>{const X=x+u*co-v*si,Y=y+u*si+v*co;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fillStyle=`rgb(${q[0]},${q[1]},${q[2]})`;g.fill();g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x-s*.4|0,y-s*.4|0,1.5,1.5)}
// (26 Dec, Jarred: "only the actual colours fall, not a rainbow") every pane breaks where it hangs, into n pieces of its own glass. What falls is what you'd lit
function roseShatter(cs,at,n,given=0,home=0){const w=V2R.cv.getBoundingClientRect().width*.3;cs.forEach((c,i)=>{const[x,y]=roseAt(at+i);roseFall([x,y,w],[c],n,home&&i>=given)})}
// home: the first piece of it is what counts, and two more go with it. The rest just falls
function roseFall(at,cols,n,home){if(reduce&&home){purLand(cols[0]);home=0}const P=V2R.fall||(V2R.fall=[]);for(let i=0;i<n;i++){const a=RR()*6.28,s=80+RR()*420;P.push({x:at[0]+Math.cos(a)*at[2]*.38,y:at[1]+Math.sin(a)*at[2]*.38,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,a:RR()*6,va:(RR()-.5)*16,c:cols[RR()*cols.length|0],s:2+RR()*3.4,h:home&&i<3?.22+i*.07+RR()*.16:0,v:home&&i===0?1:0,t:0})}}
const buzz=p=>{try{if(coarse&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
/* each Miracle has a voice: a roar that walks, a chord built a trooper at a time, a throat, a sunrise */
function mirTone(f0,f1,t,d,g,type,det=0){const o=AC.createOscillator(),a=AC.createGain();o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+Math.min(.25,d*.2));a.gain.setValueAtTime(g,t+d*.7);a.gain.linearRampToValueAtTime(0,t+d);o.connect(a);a.connect(bus());if(V2R.verb)a.connect(V2R.verb);o.start(t);o.stop(t+d+.05)}
function mirSound(){const M=S.mir,V=V2R;if(!M){V.ms=null;return}const key=M.k+':'+(M.k===0?(M.t<PILLAR.build?0:1):M.k===1?(M.done?99:M.n):M.k===2?(M.t<MAW.crack?0:M.done?2:1):(M.done?1:0));if(V.ms===key)return;V.ms=key;if(!AC||!soundOn())return;const t=AC.currentTime,st=key.slice(2);
  if(M.k===0){if(st==='0'){mirTone(70,620,t,PILLAR.build,.12,'sawtooth');noise(PILLAR.build,900,.25,'bandpass')}else{noise(PILLAR.burn+.3,620,.85);noise(PILLAR.burn,3400,.14,'bandpass');for(const[f,d]of[[41.2,0],[82.4,-7],[82.4,7],[123.5,4]])mirTone(f,f*.97,t,PILLAR.burn+.3,.16,'sawtooth',d)}}
  else if(M.k===1){if(st==='99'){noise(1.2,1800,.4,'highpass');for(const f of[329.6,493.9,659.3,987.8])mirTone(f,f,t,1.8,.07,'triangle')}else if(+st>0){const f=[164.8,196,246.9,329.6,392,493.9][+st-1]||587;mirTone(f,f,t,1.5,.09,'sawtooth',3);mirTone(f*2,f*2,t,1.2,.05,'square',-4)}else mirTone(110,440,t,.6,.07,'sine')}
  else if(M.k===2){if(st==='0'){noise(.6,200,.9);mirTone(55,40,t,.6,.3,'sawtooth')}else if(st==='1'){mirTone(38,92,t,MAW.pull,.34,'sawtooth');mirTone(57,139,t,MAW.pull,.16,'square',9);noise(MAW.pull,420,.4,'bandpass')}else{noise(1.4,260,1);mirTone(90,24,t,1.2,.5,'sine')}}
  else if(st==='0'){for(const[i,f]of[164.8,207.7,246.9,329.6,415.3,493.9].entries())mirTone(f,f,t+i*.09,2.4-i*.09,.06,'triangle',i%2?4:-4)}}
function roseSmash(cs,given,home){roseShatter(cs,0,coarse?4:7,given,home);V2R.key=null;V2R.impact=.07;sfx('rosebreak');if(!AC||!soundOn())return;
  const t=AC.currentTime,f=[82.4,123.5,164.8,196,246.9,329.6];f.forEach((q,i)=>{for(const d of[-6,5]){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=q;o.detune.value=d;lp.type='lowpass';lp.frequency.setValueAtTime(400,t);lp.frequency.linearRampToValueAtTime(2600,t+.5);lp.frequency.linearRampToValueAtTime(300,t+3.6);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05/(1+i*.25),t+.12);g.gain.setValueAtTime(.05/(1+i*.25),t+2.2);g.gain.linearRampToValueAtTime(0,t+4);o.connect(lp).connect(g).connect(V2R.verb||bus());o.start(t);o.stop(t+4.1)}})}
/* twelve notes, one per pane, climbing: E phrygian, the battle score's own key */
const ROSEN=[329.6,349.2,392,493.9,523.3,587.3,659.3,784,987.8,1046.5,1174.7,1318.5];
// toll: the glass. An octave down, struck softer, left to ring
function roseNote(i,bad,toll){if(!AC||!soundOn())return;const t=AC.currentTime,f=bad?138.6:ROSEN[i%12]*(i>=12?2:1)*(toll?.5:1);for(const[k,a,d]of toll?[[1,.12,2.8],[2.76,.026,1.3],[.5,.085,3.2]]:[[1,.13,1.5],[2.76,.05,.9],[5.4,.022,.45],[.5,.05,1.1]]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+(toll?.014:.004));g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(bus());if(V2R.verb)g.connect(V2R.verb);o.start(t);o.stop(t+d+.05)}}
/* the choir under the battle score: a voice joins for every third pane; the lot when the glass goes */
function roseChoir(n,all){if(!AC||!MUS.started||!MUS.bat||!MUS.comp)return;const V=V2R;
  if(!V.vo){const out=AC.createGain();out.gain.value=.75;out.connect(MUS.comp);const rv=AC.createConvolver();if(MUS.rev)rv.buffer=MUS.rev.buffer;const wet=AC.createGain();wet.gain.value=.85;rv.connect(wet).connect(out);const dry=AC.createGain();dry.gain.value=.3;dry.connect(out);
    const vb=AC.createGain();vb.gain.value=.55;vb.connect(rv);V.verb=vb;V.vo={};for(const[k,F]of Object.entries({a:[[700,1,9],[1220,.5,10],[2600,.18,12]],o:[[450,1,9],[800,.45,10],[2830,.12,12]]})){const inp=AC.createGain();for(const[f,g,q]of F){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;const gg=AC.createGain();gg.gain.value=g*3;inp.connect(bp).connect(gg);gg.connect(dry);gg.connect(rv)}V.vo[k]=inp}V.cn=AC.currentTime+1}
  if(MUS.mode!=='battle'||S.paused){return}const now=AC.currentTime;if(now<V.cn-.4)return;if(V.cn<now)V.cn=now+.05;
  const lv=all?4:Math.floor(n/3),root=Math.pow(2,(MUS.root||0)/12),dur=all?3.6:5.2,ch=V.ci=((V.ci||0)+1)%4,shift=[1,1,1.0595,.8909][ch];
  if(lv>0){const save=MUS.vow;MUS.vow=V.vo;try{[82.4,123.5,164.8,196].slice(0,lv).forEach((f,i)=>chant(f*root*(i?shift:1),V.cn+i*.12,dur-.6,i%2?'o':'a',.028+.006*lv))}finally{MUS.vow=save}}
  V.cn+=dur}
/* world-space drawing, in the world transform */
function roseGlowSprite(col){const k='gl'+col;if(V2.img[k])return V2.img[k];const c=mk(64,64),g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,`rgba(${col},.95)`);r.addColorStop(.3,`rgba(${col},.42)`);r.addColorStop(1,`rgba(${col},0)`);g.fillStyle=r;g.fillRect(0,0,64,64);return V2.img[k]=c}
function mirStrip(){if(V2.img.strip)return V2.img.strip;const c=mk(64,1),g=c.getContext('2d'),r=g.createLinearGradient(0,0,64,0);for(const[p,q]of[[0,'255,90,20,0'],[.22,'255,110,30,.28'],[.36,'255,170,60,.75'],[.44,'255,240,200,1'],[.56,'255,240,200,1'],[.64,'255,170,60,.75'],[.78,'255,110,30,.28'],[1,'255,90,20,0']])r.addColorStop(p,`rgba(${q})`);g.fillStyle=r;g.fillRect(0,0,64,1);
  const s=mk(16,96),h=s.getContext('2d');for(let i=0;i<26;i++){h.fillStyle=i%3?'rgba(255,214,130,.5)':'rgba(255,255,240,.85)';h.fillRect(v2h(i,1)*16|0,v2h(i,2)*96|0,1,6+v2h(i,3)*20|0)}V2.img.streak=s;return V2.img.strip=c}
/* the big ones are drawn small, one pixel to a world px, and laid over the field on its own grid: same grain as everything they fall on */
let MIRL=null;function mirDraw(){const M=S.mir,B=V2R.beams&&V2R.beams.length;if(!M&&!B)return;const c=MIRL||(MIRL=mk(1,1)),w=Math.ceil(cw/scale)+18,h=Math.ceil(ch/scale)+18,ox=Math.floor(cam.x)-8,oy=Math.floor(cam.y)-8,old=ctx;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(1,0,0,1,-ox,-oy);
  ctx=g;try{mirDraw0()}finally{ctx=old}ctx.save();const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;if(!M||M.k!==2)ctx.globalCompositeOperation='lighter';ctx.drawImage(c,ox,oy);ctx.imageSmoothingEnabled=sm;ctx.restore()}
// a ring or a line in blocks
function pxArc(x,y,rx,ry,a0,a1,z,c){const n=Math.max(4,Math.round(Math.abs(a1-a0)*Math.max(rx,ry)/z*.95));ctx.fillStyle=c;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;ctx.fillRect(Math.round(x+Math.cos(a)*rx-z/2),Math.round(y+Math.sin(a)*ry-z/2),z,z)}}
function pxLine(x0,y0,x1,y1,z,c,on=1,off=0){const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/z)),k=on+off;ctx.fillStyle=c;for(let i=0;i<=n;i++)if(!off||i%k<on)ctx.fillRect(Math.round(x0+(x1-x0)*i/n-z/2),Math.round(y0+(y1-y0)*i/n-z/2),z,z)}
function mirDraw0(){const M=S.mir;for(const b of V2R.beams||[]){b.t+=FRAME_DT||.016;const a=1-b.t/.75;if(a<=0)continue;ctx.globalCompositeOperation='lighter';ctx.lineCap='round';for(const[w,c]of[[9*a+1,`rgba(30,190,220,${.35*a})`],[4*a+.8,`rgba(110,245,255,${.7*a})`],[1.4,`rgba(240,255,255,${a})`]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(b.x0,b.y0);ctx.lineTo(b.x1,b.y1);ctx.stroke()}ctx.lineCap='butt';ctx.globalCompositeOperation='source-over'}
  if(V2R.beams)V2R.beams=V2R.beams.filter(b=>b.t<.75);
  if(!M)return;const top=Math.min(cam.y-40,-40),sm=ctx.imageSmoothingEnabled;
  if(M.k===0){const u=M.t-PILLAR.build,st=mirStrip();ctx.globalCompositeOperation='lighter';
    if(u<0){const a=M.t/PILLAR.build,y=mirImpact(M.x);ctx.globalAlpha=.25+.6*a*a;ctx.drawImage(st,M.x-3-4*a,top,6+8*a,y-top);ctx.globalAlpha=a*.7;ctx.drawImage(roseGlowSprite('255,150,50'),M.x-40,y-46,80,80)}
    else if(u<PILLAR.burn+.4){const out=u>PILLAR.burn?1-(u-PILLAR.burn)/.4:1,wd=(46+5*Math.sin(time*31))*Math.min(1,u*7)*out,y=M.by+6;ctx.globalAlpha=1;ctx.drawImage(st,M.x-wd/2,top,wd,y-top);
      ctx.imageSmoothingEnabled=false;ctx.save();ctx.beginPath();ctx.rect(M.x-9,top,18,y-top);ctx.clip();ctx.globalAlpha=.8*out;const sh=(time*620)%96;for(let yy=top-96+sh;yy<y;yy+=96)ctx.drawImage(V2.img.streak,M.x-8,yy);ctx.restore();ctx.imageSmoothingEnabled=sm;
      ctx.globalAlpha=out;const f=95+8*Math.sin(time*23);ctx.drawImage(roseGlowSprite('255,190,90'),M.x-f/2,y-f*.62,f,f)}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  else if(M.k===1){ctx.globalCompositeOperation='lighter';const a=Math.min(1,M.t/CHORUS.gather);for(const o of troopers)if(o.alive&&o.team===1){ctx.globalAlpha=.7*a;ctx.drawImage(roseGlowSprite('63,243,255'),o.x-26*a,o.y-14-26*a,52*a,52*a)}ctx.globalAlpha=.9;const r=(M.done?0:26)*(1.15-.3*Math.sin(time*9)*.5)*a;ctx.drawImage(roseGlowSprite('120,250,255'),M.x-r,M.y-r,r*2,r*2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  else if(M.k===2){const a=Math.min(1,M.t/.6)*(M.done?Math.max(0,1-(M.t-MAW.crack-MAW.pull)/.8):1);if(a>0)mawDraw(M.x,M.y-4,a)}
  else{const a=Math.min(1,M.t*2)*Math.max(0,1-Math.max(0,M.t-1)/.5),o=troopers[M.who]&&troopers[M.who].alive?troopers[M.who]:troopers[M.i];ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.8*a;ctx.drawImage(mirStrip(),o.x-16,top,32,o.y-top+4);ctx.drawImage(roseGlowSprite('255,216,110'),o.x-60,o.y-74,120,120);ctx.globalAlpha=a;ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(o.x,o.y-36,13,4,0,0,6.283);ctx.stroke();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}
function mirAim(col){const T=S.target,k=S.team,c=MIR[k].c,x=T.x,s=1/scale;let y=surf(x);if(k){const near=troopers.filter(o=>o.alive&&foe(o.team,k)&&Math.abs(o.x-x)<30&&(!T.y||T.y<30||Math.abs(o.y-T.y)<90)).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(near)y=near.y-(k===1?11:0);else if(k===1&&T.y>30)y=Math.min(T.y,sump-8)}
  const C=`rgba(${c},.9)`,z=Math.max(1,Math.round(1.6/scale));ctx.save();
  if(k===0){ctx.globalAlpha=.5;ctx.drawImage(mirStrip(),x-5,cam.y-20,10,y-cam.y+20);ctx.globalAlpha=1;for(const d of[-1,1])for(let i=-3;i<=3;i++){ctx.fillStyle=C;ctx.fillRect(Math.round(x+d*(29-Math.abs(i))),Math.round(y-11+i),2,1)}}
  if(k===1)for(const o of troopers)if(o.alive&&o.team===1){ctx.globalAlpha=.45;pxLine(o.x,o.y-14,x,y,z,C,2,3);ctx.globalAlpha=1}
  if(k===2){ctx.globalAlpha=.45;const R=MAW.R*.7,n=44;for(let i=0;i<n;i++)if(i%2)pxArc(x,y,R,R,i/n*6.283+time*.2,(i+.8)/n*6.283+time*.2,z,C);ctx.globalAlpha=1}
  pxArc(x,y,12,12,0,6.283,z,C);for(const[u,v]of[[-1,0],[1,0],[0,-1],[0,1]])pxLine(x+u*8,y+v*8,x+u*17,y+v*17,z,C);ctx.restore()}
/* the ring that closes on the shell as it reaches the top of its arc */
function amenDraw(){for(const p of projs){
    // it's been up long enough: one gold glint, so you know before it lands
    if(roseHang(p)&&S.active&&roseOn(S.active.team)){if(!p.hgS){p.hgS=1;sfx('clink')}const u=(p.age-RW.hang)/.45;if(u<1){const r=5+20*u,C=`rgba(255,233,168,${(1-u).toFixed(2)})`;for(let i=0;i<4;i++){const q=i*1.571;pxLine(p.x+Math.cos(q)*r*.4,p.y+Math.sin(q)*r*.4,p.x+Math.cos(q)*r,p.y+Math.sin(q)*r,u<.4?2:1,C)}}}
if(p.am===0&&!isCPU()){const u=Math.abs(p.vy)/G,inW=amenIn(p)===0&&p.age>.08,r=5.5+Math.min(46,u*62),a=u>.75?0:Math.min(.95,(1-u/.75)*1.1);if(a<=0)continue;
      ctx.globalAlpha=inW?1:a*.85;pxArc(p.x,p.y,r,r,0,6.283,inW?2:1,inW?'#fff3cf':'#e2b04a');ctx.globalAlpha=1;
      if(!coarse&&amenLearnt()<3){const k=keyName(KEYS.fire&&KEYS.fire[0]||'Space'),s=1/scale;ctx.font=`600 ${12*s}px "Chakra Petch",monospace`;const w=ctx.measureText(k).width+12*s,y=p.y+(r+18*s);ctx.fillStyle='#07090f';ctx.fillRect(p.x-w/2-1.5*s,y-13*s,w+3*s,20*s);ctx.fillStyle=inW?'#ffe9a8':'#c9cedb';ctx.fillRect(p.x-w/2,y-11.5*s,w,17*s);ctx.fillStyle='#10131b';ctx.textAlign='center';ctx.fillText(k,p.x,y+1.5*s)}}
    if(p.bl){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.85;ctx.drawImage(roseGlowSprite('255,205,110'),p.x-17,p.y-17,34,34);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';pxArc(p.x,p.y-9,6.5,2.1,0,6.283,1,'#ffe9a8')}}
  if(consOn()&&S.active&&S.active.alive&&S.phase==='aim'){const t=S.active;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5+.14*Math.sin(time*5);ctx.drawImage(roseGlowSprite('255,205,110'),t.x-26,t.y-40,52,52);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  const A=V2R.amen;if(A){if(!A.s){A.s=1;if(A.ok){buzz(14);amenLearnt(1);roseNote(8);if(AC&&soundOn())bellSmall()}else sfx('clink')}A.t+=FRAME_DT||.016;const u=A.t/.5;if(u>=1)V2R.amen=null;else if(A.ok){const C=`rgba(255,233,168,${(1-u).toFixed(2)})`,z=u<.4?2:1;pxArc(A.x,A.y,8+58*u,8+58*u,0,6.283,z,C);for(let i=0;i<8;i++){const q=i*.785,r0=12+40*u,r1=r0+13*(1-u);pxLine(A.x+Math.cos(q)*r0,A.y+Math.sin(q)*r0,A.x+Math.cos(q)*r1,A.y+Math.sin(q)*r1,z,C)}}
      else for(let i=0;i<4;i++)pxArc(A.x,A.y+u*14,16,16,i*1.57+u,i*1.57+.9+u,1,`rgba(154,160,171,${(.8*(1-u)).toFixed(2)})`)}}
let amenN=null;function amenLearnt(add){if(amenN===null){try{amenN=+localStorage.getItem('gs2-amen')||0}catch(e){amenN=0}}if(add&&amenN<3){amenN++;try{localStorage.setItem('gs2-amen',amenN)}catch(e){}}return amenN}
function bellSmall(){const t=AC.currentTime;for(const[k,a,d]of[[1,.16,2.2],[2.01,.08,1.6],[2.42,.06,1.2],[3.01,.05,1],[4.2,.03,.7]]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=311*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.005);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(bus());o.start(t);o.stop(t+d+.05)}}
function roseGlassSfx(){if(!AC||!soundOn())return;noise(.5,5200,.45,'highpass');noise(.12,2400,.5,'bandpass');const t=AC.currentTime;for(let i=0;i<16;i++){const o=AC.createOscillator(),g=AC.createGain(),s=t+.02+RR()*.7,f=1800+RR()*5200;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.035,s+.003);g.gain.exponentialRampToValueAtTime(.0004,s+.12+RR()*.3);o.connect(g).connect(bus());o.start(s);o.stop(s+.5)}}
/* (2.0) how far to pull the camera back so a shell and where it will land are both on screen: 1 = not at all */
function shotFit(){if(!projs.length||S.train||S.phase==='title'||S.phase==='over')return 1;const p=projs[projs.length-1];if(p.rest||p.imp!==undefined)return 1;const L=shotLand(p),b=baseScale*S.zoom;
  const x1=L?L[0]:p.x,y1=L?L[1]:p.y,w=Math.abs(x1-p.x)+190,h=Math.abs(y1-p.y)+210;return clamp(Math.min(cw/(w*b),(ch-150)/(h*b)),.5,1)}

/* the Maw, a cell at a time: a throat, two rows of teeth grinding opposite ways, a wet lip, and what it's dragging in, turning */
let MAWC=null;function mawDraw(x,y,a){const Z=1.5,N=150,c=MAWC||(MAWC=mk(N,N)),g=c.getContext('2d'),im=g.createImageData(N,N),D=new Uint32Array(im.data.buffer),R=(40*a+2*Math.sin(time*9)*a)/Z,h=N/2,t=Math.floor(time*14)/14,C=(r,q,b,A=255)=>(A<<24|b<<16|q<<8|r)>>>0;
  const B=[C(240,232,206),C(196,186,148),C(134,124,92),C(70,62,48)],lip=[C(54,20,26),C(96,32,38),C(150,52,54)],swirl=[C(18,40,22,200),C(44,96,40,190),C(110,190,84,180),C(200,255,150,170)];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=i+.5-h,dy=(j+.5-h)*1.06,r=Math.hypot(dx,dy);if(r>h-1)continue;const q=Math.atan2(dy,dx),e=R*(1+.05*Math.sin(q*5+t*2)+.04*Math.sin(q*9-t*3)),u=r/e;let k=0;
    if(u<1){k=C(4,5,6);const tooth=(n,sp,o0,len,w)=>{const s=((q+t*sp)/6.2832*n%1+1)%1,d=Math.abs(s-.5)*2,L=len*(.78+.22*Math.sin(Math.floor((q+t*sp)/6.2832*n)*2.4)),v=(o0-u)/L;if(v<0||v>1||d>w*(1-v))return 0;const m=d/(w*(1-v)+.001);return m>.86?B[3]:s<.5?(v<.25?B[1]:B[0]):(v>.7?B[1]:B[2])};
      const T=tooth(13,.7,.98,.46,.9);if(T)k=T;else{const T2=tooth(9,-1.1,.62,.34,.85);if(T2)k=T2;else if(u<.3+.05*Math.sin(t*8))k=((i+j)&1)&&u>.18?C(30,70,28):C(60,130,44)}if(u<.12)k=C(190,255,130)}
    else if(u<1.13)k=lip[u<1.04?2:u<1.09?1:0];
    else{const s=(((q+Math.log(r)*2.3-t*3.2)/2.0944)%1+1)%1,f=(1-(r-e*1.13)/(h-1-e*1.13))*a,z=s<.34?1-s/.34:0,b=((i&3)*4+(j&3)*7+(i>>1&1)*3)%16/16;if(z*f>b*.9)k=swirl[Math.min(3,(z*f*3.6)|0)]}
    D[j*N+i]=k}
  g.putImageData(im,0,0);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(x-h*Z),Math.round(y-h*Z),N*Z,N*Z);ctx.imageSmoothingEnabled=sm}
/* ---- the list in the pause menu ---- written from FEATS and RW, so the numbers can't go stale */
const FEATHOW={drown:'One of them goes under in deep water',two:'Your second kill of the turn',three:'Your third kill of the turn',many:'Your fourth kill of the turn',long:'Hit somebody from most of a screen across',steep:'Kill with a shell that comes straight down on them',
  bowl:'Throw one of them into another who\u2019s still standing',fling:'Throw one of them a long way',close:'Kill with a melee weapon',over:`Kill somebody with ${RW.over} damage to spare`,paid:'Kill whoever recently killed one of yours',last:'Kill somebody with the only trooper you have left',
  amen:'Press fire again at the top of the shell\u2019s arc, then hit',aloft:`Kill with a shell that\u2019s been in the air ${RW.hang} seconds`,high:'Kill somebody well above you',chandelier:'Drop a chandelier on somebody',shave:'Kill one of them close to another of yours, without hurting your own',shieldbreak:'Break a Pavise\u2019s door',censer:'Something else\u2019s blast catches one of them: a brazier, a Thurifer, a Wrath crate',sin:'Kill one of your own'};
// by colour (30 Dec, Jarred: "ordered oddly. I'd group by colour?"), whites first and the one that costs you last. In a colour, the everyday one before the rare one
const FEATLIST=()=>{const C=['opal','ruby','amber','gold','viridian','cyan','cobalt','violet','magenta'],at=k=>FEATS[k].p<0?99:C.indexOf(RC[FEATS[k].c]),own=k=>{const p=Object.values(PANES).find(p=>p.feat===k);return p?p.deed:0};return Object.keys(FEATHOW).filter(k=>FEATS[k]).sort((a,b)=>at(a)-at(b)||own(b)-own(a))};
function glassList(){const row=(col,n,how,p,max)=>{const l=document.createElement('li'),i=document.createElement('i'),d=document.createElement('span'),b=document.createElement('b'),s=document.createElement('small'),e=document.createElement('em');
    i.style.background=col;b.textContent=n;s.textContent=how+(max>1?`. Up to ${max} times a turn`:'');d.append(b,s);e.textContent=p>0?'+'+p:'\u2212'+-p;if(p<0)l.className='bad';l.append(i,d,e);return l};
  $('#gmList').replaceChildren(row(V2.C.opal,'Any kill','On top of everything below',1),row(V2.C.opal,'A solid turn',`${RW.solid} damage in one turn, without a kill`,1),...FEATLIST().map(k=>{const f=FEATS[k];return row(V2.C[RC[f.c]],f.n,FEATHOW[k],f.p,f.max||1)}))}
$('#pGlass').addEventListener('click',()=>{glassList();$('#pause').hidden=true;$('#glassM').hidden=false;$('#gmClose').focus()});
$('#gmClose').addEventListener('click',()=>{$('#glassM').hidden=true;if(V2R.peek){V2R.peek=0;setPause(false);return}/* opened from the window itself: straight back to the fight */$('#pause').hidden=!S.paused;$('#pGlass').focus()});
