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
    hit:8,push:150,look:230},  // what its hammer does; how far ahead of itself it will look for the gap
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

function risenRusher(o){return o.gk==='peon'||o.gk==='pavise'||o.gk==='thurifer'||o.gk==='pontifex'}
// a wave list can hold several waves, taken in turn
function risenWave(L){const F=L.waves.foes;return Array.isArray(F[0])?F[Math.max(0,Math.floor(GT.myTurns/L.waves.every)-1)%F.length]:F}

/* ---- the Pavise's door ----
   It covers the front while the bearer has their feet under them. Thrown, floored, climbing, swimming or Staggered, it covers nothing. */
function risenDoor(t){return t.gk==='pavise'&&t.sh<RISEN.pavise.hits&&t.alive&&!t.air&&!t.knocked&&!t.skid&&!(t.down>0)&&!t.wet&&!t.stag&&!t.gtClimb&&!t.rapt}
// does the door stop something travelling this way?
function risenGuard(t,dx,dy){return risenDoor(t)&&dx*t.face<0&&Math.abs(dy)<=Math.abs(dx)*1.2}
// a blast in front of the door: the share that gets round it. Above, behind or under their feet: all of it
function risenBlast(t,x,y,d,R,dmg){if(t.gk!=='pavise'||!risenDoor(t))return 1;const ex=(x-t.x)*t.face,up=t.y-12-y;if(ex<2||up>ex*1.1+6)return 1;
  if(d<R&&dmg*(1-.55*Math.pow(d/R,1.3))>=RISEN.pavise.hard)risenCrack(t);return RISEN.pavise.front}
// a slug, pellet or beam on the door. One volley can crack it once
function risenClang(r,dx,dy,d){const t=r.shield;if(!(time-t.shT<.6)){t.shA=0;t.shC=0}t.shT=time;t.shA+=d;sparks(r.x,r.y,d>15?9:2);risenSfx('door');shake=Math.min(8,shake+(d>15?2.5:.4));
  // a tiny shove, never off an edge
  for(let i=0,s=Math.sign(dx);i<(d>15?3:1);i++){const nx=t.x+s;if(isSolid(nx+s*3,t.y-10)||isSolid(nx,t.y)||!isSolid(nx+s*4,t.y+1))break;t.x=nx}
  if(t.shA>=RISEN.pavise.hard&&!t.shC){t.shC=1;risenCrack(t)}}
function risenCrack(t){t.sh++;const x=t.x+t.face*10,y=t.y-16,gone=t.sh>=RISEN.pavise.hits;
  for(let i=0;i<(gone?22:7);i++)parts.push({k:'debris',x:x+rnd(-4,4),y:y+rnd(-14,12),vx:t.face*rnd(-40,gone?190:110),vy:rnd(-190,-20),life:rnd(.6,1.4),max:1.4,s:rnd(1.4,gone?4:2.6),col:i%3?'#6a4a34':'#a88058'});
  risenSfx(gone?'splinter':'crack');if(!gone)return;shake=Math.min(16,shake+7);texts.push({x:t.x,y:t.y-52,txt:'Door broken',life:1.6,col:BONE,small:true});
  if(typeof roseEvent==='function')roseEvent('shieldbreak',{x,y})}

/* (24 Dec) they stand in formation: a Pavise with its Peons already behind the door, so the floor shows you its puzzle on turn one */
function risenForm(){for(const v of troopers.filter(t=>t.gk==='pavise')){let k=0;for(const p of troopers)if(p.gk==='peon'&&k<RISEN.pavise.tuck&&!p.formed){
    for(let q=16+k*13;q<70;q+=4){const x=v.x-v.face*q,y=stands(x,v.y-24,v.y+24).find(y=>y<sump-14&&bodyClear(Math.round(x),y)&&!troopers.some(o=>o!==p&&o.alive&&Math.abs(o.x-x)<9&&Math.abs(o.y-y)<20));if(y===undefined)continue;p.x=x;p.y=y;p.face=v.face;p.formed=1;k++;break}}}}
/* cut off for good? Three rushes with no way to you and it lets go, sinks, and hauls itself up somewhere that has one (Jarred: it's too easy to lock them out).
   You still win those rushes, and you see it come up before your turn */
const RZSINK={after:3,near:1.1,far:3.4};
function risenSink(e,a){const p=a.p;if(!p.alive||p.hp<=0||p.air||p.wet||p.gtFrost)return;const n=gtNavAt(e.M,p);if(n||gtInReach(p,a.target,GT_RUSH.lunge)){p.gtLost=0;return}
  if((p.gtLost=(p.gtLost||0)+1)<RZSINK.after)return;const L=e.M.N.filter(n=>n.d>RZSINK.near&&n.d<RZSINK.far&&n.y<sump-20&&Math.abs(n.x-W/2)<W/2-30&&!troopers.some(o=>o.alive&&Math.abs(o.x-n.x)<(o.team===GT.me?90:16)&&Math.abs(o.y-n.y)<30));if(!L.length)return;
  const q=L[Math.floor(Math.random()*L.length)];risenGhost(p);risenSfx('fall');texts.push({x:p.x,y:p.y-46,txt:p.name+' sinks out of sight',life:1.8,col:'#ff786a',small:true});
  p.gtLost=0;p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.gin=0;p.sx=undefined;const t=gtPrey(p);if(t)p.face=Math.sign(t.x-p.x)||p.face}
/* the Pontifex: when somebody in the rush has no way to you, it throws a girder across the gap, or up the face that's in the way.
   One a rush. The bridge is an ordinary girder: walk it, shoot it out from under them */
function risenSpan(M,wave){const stuck=wave.some(a=>{const n=gtNavAt(M,a.p);return!n||n.d>=1e9});if(!stuck)return false;
  for(const a of wave){const p=a.p;if(p.gk!=='pontifex'||p.air||p.wet||p.gtFrost||p.stag||p.down>0)continue;const t=a.target,d0=Math.sign(t.x-p.x)||p.face;let b=null;
    for(const d of[d0,-d0]){b=pontSpot(p,d,t);if(b)break}if(!b)continue;
    p.face=Math.sign(b.x-p.x)||p.face;builds.push({x:b.x,y:b.y,rot:b.rot,len:1,t:0});Object.assign(S.ev,{st:'span',at:0,focus:p});p.gtClaw=time;sfx('assemble');banner('The Pontifex',b.rot?'It raises a ramp':'It lays a bridge','#ff786a');return true}
  return false}
function pontSpot(p,d,t){let x=p.x,y=p.y;for(let i=0;i*2<RISEN.pontifex.look;i++){const nx=x+d*2;if(nx<30||nx>W-30)return null;let up=0;while(up<12&&isSolid(nx,y-up))up++;
    if(up>=12){const gx=x+d*34,gy=y-27;if(t.y>y-30||gy<40)return null;return pontOk(gx,gy)?{x:gx,y:gy,rot:-d*.62}:null}// a face: a ramp up it
    y-=up;let k=0;while(k<40&&!isSolid(nx,y+1+k))k++;
    if(k>=40){const gx=nx+d*44,gy=y+3;return gy<sump-8&&pontOk(gx,gy)?{x:gx,y:gy,rot:0}:null}y+=k;x=nx}return null}
const pontOk=(x,y)=>x>50&&x<W-50&&!girders.some(g=>Math.hypot(g.x-x,g.y-y)<40)&&!troopers.some(o=>o.alive&&Math.abs(o.x-x)<50&&o.y>y-2&&o.y-(o.bh||BH)<y+6);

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
  for(let i=0;i<K.fires;i++)fires.push({x:p.x+rnd(-K.r*.7,K.r*.7),y:p.y-rnd(2,10),vy:-rnd(40,130),air:true,life:rnd(5,8),tick:rnd(0,.5)});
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
const RZQ={W:112,H:100,OX:50,OY:88,big:{},lit:1e9,/* big: a wider canvas for a wider body. lit: colours from here on in the ramps aren't dimmed (mosaic.js adds both) */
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
// Peon: a hunched, drowned labourer under a shell of barnacled plate. All back, arms and hooks; the head hangs below the shoulders
RZA.peon=p=>{const w=p.f!=null,run=p.a==='run',c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=(w?-Math.abs(s)*1.6:p.b*.8),L=run?4:w?2:0,wind=p.a==='wind',cl=p.a==='claw'?p.i:-1,air=p.a==='air',fl=p.a==='flinch',haul=p.a==='haul',up=p.a==='climb',
    grip=(q,a,b,out)=>{q=((p.i/8+q)%1+1)%1;return q<.62?[0,a+(b-a)*q/.62]:[-out*Math.sin((q-.62)/.38*3.1416),b+(a-b)*(q-.62)/.38]},gN=up&&grip(0,-51,-30,5),gF=up&&grip(.5,-52,-31,4),kn=up&&grip(.5,-11,1,3),kf=up&&grip(0,-10,1,3);// (26 Dec) up a face: each hand and foot holds its place on the stone while the body goes past it, then lets go and reaches
  const hx=up?-4:-6,hy=(up?-16+Math.sin(p.i*1.5708):-17)+by,sx=up?1:5+L+(wind?-6:0)+(cl>=0?4:0)-(fl?5:0),sy=up?-33-Math.sin(p.i*1.5708):-31+by+(wind?-5:0)+(cl>=0?cl:0)+(run?2:0);
  let fN=w?[1+c*10,-Math.max(0,-s)*6]:[4,0],fF=w?[-5-c*10,-Math.max(0,s)*6]:[-9,0];if(air){const q=p.i*1.57;fN=[4+Math.cos(q)*7,-3+Math.sin(q)*5];fF=[-8+Math.sin(q)*6,-2+Math.cos(q)*5]}if(cl>=0){fN=[9,0];fF=[-12,0]}if(wind){fN=[3,0];fF=[-12,0]}
  let hN=[14+(p.b||0),-6],hF=[9-(p.b||0),-8];if(run){hN=[21+c*-5,-15+s*4];hF=[22+c*5,-22-s*4]}else if(w){hN=[12-c*8,-7-Math.abs(s)*2];hF=[8+c*8,-8]}
  if(wind){hN=[-9,-47];hF=[3,-51]}if(cl===0){hN=[24,-41];hF=[27,-33]}if(cl===1){hN=[29,-22];hF=[27,-15]}if(cl===2){hN=[20,-7];hF=[17,-9]}
  if(air){const q=p.i*1.57;hN=[12+Math.cos(q)*11,-36+Math.sin(q)*13];hF=[2+Math.cos(q+2)*14,-38+Math.sin(q+2)*10]}if(fl){hN=[17,-24];hF=[12,-34]}if(haul){hN=[17,-2];hF=[-14,-2]}
  if(up){hN=[13+gN[0],gN[1]];hF=[14+gF[0],gF[1]];fN=[4+kn[0],kn[1]];fF=[3+kf[0],kf[1]]}
  const claw=(x,y,dx,dy,far)=>rzPart(()=>{const n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,B=far?30:31;rzBlob(x,y,3.2,3,0,far?[6,6,7,7]:RZM.flesh);for(const o of[-2.6,0,2.6]){const ax=x-uy*o+ux*2,ay=y+ux*o+uy*2,bx=ax+ux*5,cy=ay+uy*5;rzLine(ax,ay,bx,cy,B,2);rzLine(bx,cy,bx+ux*2+uy*2.4*(p.a==='claw'?1:-1)*0+ux,cy+uy*2+1.6,B)}});
  const dirOf=(k,h)=>[h[0]-k[0],h[1]-k[1]];
  // far side
  const kF=rzArm(sx+3,sy+2,hF[0],hF[1],14,14,1,4,[6,6,7,7]);claw(kF[2],kF[3],...(haul?[-.6,1]:up?[1,.35]:wind?[-.5,-1]:run?[1,.1]:cl===0?[1,-.2]:cl>=0?[.7,1]:[.35,1]),1);
  rzLeg(hx-2,hy+1,fF[0],fF[1],9,9,3.4,RZM.flesh,[22,22,23,23],1);
  // rags off the hip
  rzPart(()=>rzPoly([[hx-6,hy-2],[hx+7,hy-1],[hx+6-c,hy+9],[hx+2,hy+6],[hx-1-c*2,hy+12],[hx-4,hy+7],[hx-8-c*2,hy+10]],(x,y)=>x>hx+2?11:y>hy+5?10:12));
  rzLeg(hx+2,hy+1,fN[0],fN[1],9,9,3.8,RZM.flesh,RZM.iron,0);
  // the trunk, bent double
  rzPart(()=>{rzLimb(hx,hy-1,7,sx,sy+2,8.6,RZM.flesh,1);for(let i=0;i<3;i++)rzLine(sx+1-i*3.4,sy+6+i*2.2,sx+5-i*3.4,sy+10+i*1.6,6)});
  // the shell on its back: three plates, riveted, crusted
  rzPart(()=>{rzPoly([[hx-8,hy+1],[hx-9,hy-7],[hx-4,sy-3],[sx-6,sy-9],[sx+4,sy-8],[sx+6,sy-3],[sx-3,sy+1],[hx+1,hy-7],[hx-2,hy+1]],(x,y)=>{const u=(x-hx)*.55-(y-hy);return u>19?5:u>11?4:u>3?3:2})});
  rzPart(()=>{rzLine(hx-8,hy-7,hx-1,hy-9,1);rzLine(sx-12,sy-3,sx-6,sy+2,1)},0);
  rzPart(()=>{for(const[u,v]of[[-9,-12],[-3,-17],[4,-19]]){const X=hx+u+(v<-15?(sx-5)*.9:0),Y=v<-15?sy+v+8:hy+v+3;rzPoly([[X-2.6,Y+4],[X-1,Y-4],[X+2.8,Y+3]],(x,y)=>x<X?30:31)}});
  rzPart(()=>{rzBarn(hx-7,hy-5);rzBarn(sx-8,sy-4);rzWeed(hx-8,hy-3,11,p.b+(p.f||0),2);rzWeed(sx-11,sy+1,9,1+p.b+(p.f||0),2)},0);
  // the head, slung low and forward
  const X=sx+(up?7:9)+(wind?-1:0)+(fl?-3:0),Y=sy+(up?-6:4)+(wind?-5:0)+(p.b||0)*.5-(fl?5:0),open=wind||cl>=0||run||air?3:1;
  rzPart(()=>{rzLimb(sx+2,sy,4.2,X-2,Y,3.6,RZM.flesh);rzBlob(X,Y+1,4.8,4.6,.3,RZM.flesh);rzPoly([[X-2,Y+3],[X+5,Y+3],[X+5,Y+6+open],[X+2,Y+8+open],[X-2,Y+6+open]],(x,y)=>x>X+2?8:7);rzr(X,Y+4,6,open+1,1);for(const i of[1,3,5])rzp(X+i,Y+4,31);for(const i of[0,2,4])rzp(X+i,Y+4+open,31)});
  rzPart(()=>{rzPoly([[X-7,Y+1],[X-6,Y-4],[X-2,Y-8],[X+3,Y-7],[X+6,Y-3],[X+9,Y+1],[X+3,Y+2]],(x,y)=>y<Y-5?5:x>X+3?4:x>X-3?33:32);rzLine(X-7,Y+1,X+9,Y+1,2);rzp(X-1,Y-3,2);rzr(X+1,Y-6,1,4,3)});
  rzPart(()=>{rzr(X+1,Y+1,6,3,1);rzr(X+2,Y+1,2,2,35);rzr(X+5,Y+1,2,2,35);rzp(X+6,Y+1,37);rzp(X+3,Y+1,36)},0);
  // near arm over everything, a broken shackle on the wrist
  const kN=rzArm(sx-1,sy+1,hN[0],hN[1],14,15,1,4.8,RZM.flesh);claw(kN[2],kN[3],...(haul?[.6,1]:up?[1,.35]:wind?[-.8,-1]:run?[1,.25]:cl===0?[1,-.4]:cl===1?[1,.7]:cl===2?[.2,1]:fl?[1,-.6]:air?dirOf(kN,hN):[.45,1]),0);
  rzPart(()=>{const ux=kN[2]-kN[0],uy=kN[3]-kN[1],n=Math.hypot(ux,uy)||1,q=[kN[0]+ux*.72,kN[1]+uy*.72];rzLimb(q[0]-uy/n*3.4,q[1]+ux/n*3.4,1.2,q[0]+uy/n*3.4,q[1]-ux/n*3.4,1.2,RZM.iron)});
  if(up)rzPart(()=>rzChain(kN[0]+(kN[2]-kN[0])*.7-1,kN[1]+(kN[3]-kN[1])*.7+3,kN[2]-6,kN[3]+20,0),0);
  if(!air&&!haul&&!wind&&!up)rzPart(()=>rzChain(kN[0]+(kN[2]-kN[0])*.7-2,kN[1]+(kN[3]-kN[1])*.7+3,kN[2]-6-c*3,Math.min(-1,kN[3]+7),0),0);
  if(cl===0||cl===1)rzPart(()=>{for(const o of[0,4,8]){const r=31-o;for(let a=(cl?-.55:-1.15);a<(cl?.45:-.2);a+=.03)rzp(-2+Math.cos(a)*r,-24+Math.sin(a)*r,o===4?36:31)}},0)};

// Pontifex: a Peon's bones under a yoke, an iron girder roped across its back as long as it is tall, a lamp swinging off the end
RZA.pontifex=p=>{RZA.peon(p);const w=p.f!=null,s=w?Math.sin(p.f):0,run=p.a==='run',cl=p.a==='claw'||p.a==='wind',by=(w?-Math.abs(s)*1.6:p.b*.8),sy=-40+by+(run?2:0)-(cl?3:0),tl=(run?-.1:.12)+(p.a==='flinch'?.2:0)+(p.a==='air'?.35:0),X=-3,at=(u,v)=>[X+u,sy+v-u*tl];
  rzPart(()=>{for(let u=-27;u<=27;u++){const a=at(u,0);for(let v=0;v<8;v++){const c=v===0?25:v===1?24:v===6?23:v===7?22:((u+60)%9<2||Math.abs(((u+60)%9)-5.5)<Math.abs(v-3.5)*.9+.6?23:1);rzp(a[0],a[1]+v,c)}}});
  rzPart(()=>{for(const u of[-8,6]){const a=at(u,-1);rzr(a[0],a[1],3,11,20);rzr(a[0],a[1],1,11,18)}for(const u of[-22,-13,14,23]){const a=at(u,3);rzr(a[0],a[1],2,2,33)}},0);
  const q=at(26,8),sw=Math.round(Math.sin((p.f||0)+p.b)*2);rzPart(()=>{rzChain(q[0],q[1],q[0]+sw,q[1]+6,0);rzr(q[0]+sw-2,q[1]+7,5,6,22);rzr(q[0]+sw-1,q[1]+8,3,4,35);rzp(q[0]+sw,q[1]+9,37)})};

// Acolyte: upright, narrow, a tall hood bent back at the tip. The long gun is a separate pose laid over this (RZA.gun)
RZA.acolyte=p=>{const w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*1.4:p.b*.6,air=p.a==='air',fl=p.a==='flinch',ln=fl?-3:w?1.5:0;
  let fN=w?[1+c*10,-Math.max(0,-s)*5]:[4,0],fF=w?[-2-c*10,-Math.max(0,s)*5]:[-6,0];if(air){fN=p.i%2?[8,-5]:[2,-1];fF=p.i%2?[-9,-2]:[-6,-7]}
  rzLeg(-3,-23+by,fF[0],fF[1],11,11,3,RZM.steel,RZM.iron,1);
  // the back of the coat
  rzPart(()=>rzPoly([[-7,-29+by],[2,-28+by],[1-c*2,-8],[-3-c*2,-4+c],[-6-c*3,-9],[-11-c*3,-4]],(x,y)=>x<-6?38:39));
  rzLeg(2,-23+by,fN[0],fN[1],11,11,3.4,RZM.steel,RZM.iron,0);
  // the front skirts, split and rotten at the hem
  rzPart(()=>rzPoly([[-5,-30+by],[7,-30+by],[9+c*2,-13],[7+c*2,-9],[5+c,-13],[3+c*2,-7],[0,-12],[-2+c,-8],[-5,-13]],(x,y)=>x>5?41:x>1?40:39));
  // cuirass, belt, a cross-strap of shot
  rzPart(()=>rzPoly([[-7+ln,-43+by],[6+ln,-44+by],[9+ln*.6,-37+by],[7,-28+by],[-5,-28+by],[-8+ln*.5,-35+by]],(x,y)=>x>5?5:x>1?4:x>-4?3:2));
  rzPart(()=>{rzr(-5,-30+by,13,2,33);rzr(2,-31+by,3,4,31);for(let i=0;i<5;i++)rzr(-4+i*2.4+ln*.5,-41+i*2+by,2,2,i%2?33:30)},0);
  // the cowl: peaked hard forward, its tail hanging behind to the waist
  const X=2+ln,Y=-49+by,q=Math.sin(p.b*1.2+(p.f||0))*1.4;
  rzPart(()=>rzPoly([[X-5,Y-6],[X-10,Y-2],[X-12+q*.3,Y+8],[X-15+q,Y+19],[X-12+q,Y+24],[X-9+q*.6,Y+16],[X-6,Y+7]],(x,y)=>x<X-10?38:39));
  rzPart(()=>rzPoly([[X-8,Y+9],[X-9,Y],[X-7,Y-7],[X-1,Y-11],[X+6,Y-8],[X+11,Y-1],[X+8,Y+3],[X+7,Y+9]],(x,y)=>{const u=x-X-(Y-y)*.15;return y<Y-8+Math.abs(x-X)*.5&&u>-5?41:u>4?41:u>-3?40:39}));
  rzPart(()=>{rzPoly([[X+1,Y-3],[X+8,Y-1],[X+7,Y+8],[X+2,Y+9],[X-1,Y+3]],1);rzr(X+2,Y,6,3,34);rzr(X+3,Y,5,2,35);rzr(X+5,Y,3,2,37);rzWeed(X-7,Y+4,13,p.b+(p.f||0),2)},0);
  if(air){const g=p.i*1.57;rzArm(3,-39,12+Math.cos(g)*8,-48+Math.sin(g)*9,11,12,1,3,[2,2,3,3]);rzArm(-3,-39,-12+Math.sin(g)*8,-46+Math.cos(g)*9,11,12,-1,3.6,RZM.steel)}
  // a breathing hose from under it to the pack
  rzPart(()=>{for(let i=0;i<7;i++){const u=i/6;rzr(X+4-u*11,Y+8+Math.sin(u*3.14)*5,2,2,i%2?24:23)}},0)};
// a long gun held in both hands, swung in steps: aim a in radians, down is +
const RZGUNY=-33;// the height it's held at; shots leave the end of it (grip.js)
RZA.gun=p=>{const C=Math.cos(p.a),Z=Math.sin(p.a),at=(u,v)=>[1+C*u-Z*v,RZGUNY+Z*u+C*v];
  const bar=(u0,v0,u1,v1,r0,r1,M)=>{const a=at(u0,v0),b=at(u1,v1);rzLimb(a[0],a[1],r0,b[0],b[1],r1,M,1)};
  const hf=at(20,2),hn=at(8,3.5),sh=[1,-38];
  {const k=rzIK(sh[0]+3,sh[1],hf[0],hf[1],12,13,1);rzPart(()=>rzLimb(sh[0]+3,sh[1],3,k[0],k[1],2.6,[2,2,3,3]));rzPart(()=>rzLimb(k[0],k[1],2.6,hf[0],hf[1],2.2,[2,2,3,3]))}
  rzPart(()=>{bar(-8,2.4,3,.6,3,2,RZM.wood);bar(3,0,15,0,2.6,2.4,RZM.iron)});
  rzPart(()=>{bar(14,-.4,40,-.4,1.7,1.7,RZM.iron);bar(39,-.4,43,-.4,2.4,3,RZM.rust)});
  rzPart(()=>{const a=at(44,-.4),b=at(46,-.4);rzLimb(a[0],a[1],1.5,b[0],b[1],1,[35,35,36,37],1);const m=at(26,2),n=at(27,2);rzLine(m[0],m[1],m[0]-1,m[1]+7,26,2);rzLine(n[0]+1,n[1],n[0]+1,n[1]+4,27);const g=at(12,-3);rzr(g[0]-1,g[1],3,2,35)},0);
  rzPart(()=>{rzBlob(hf[0],hf[1],2.6,2.6,0,RZM.flesh)});
  {const k=rzIK(sh[0]-2,sh[1]+1,hn[0],hn[1],10,10,1);rzPart(()=>rzLimb(sh[0]-2,sh[1]+1,3.6,k[0],k[1],3,RZM.steel));rzPart(()=>rzLimb(k[0],k[1],3,hn[0],hn[1],2.6,RZM.steel));rzPart(()=>rzBlob(hn[0],hn[1],2.8,2.8,0,RZM.flesh))}
  // pauldron, with the lamp
  rzPart(()=>{rzBlob(-3,-40,6,5,.2,RZM.steel);rzLine(-8,-38,2,-37,2)});rzPart(()=>{rzr(-5,-44,4,4,22);rzr(-4,-43,3,2,35);rzp(-3,-43,37)})};

// Pavise: a drowned knight in a bucket helm behind a church door. d = cracks (3: no door), up = the door is held square
RZA.pavise=p=>{const w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*1.2:p.b*.5,air=p.a==='air',fl=p.a==='flinch',wind=p.a==='wind',bash=p.a==='bash',haul=p.a==='haul',D=p.d<3,ln=(w?2:0)+(wind?-5:0)+(bash?7:0)-(fl?3:0);
  let fN=w?[0+c*7,-Math.max(0,-s)*4]:[3,0],fF=w?[-6-c*7,-Math.max(0,s)*4]:[-11,0];if(wind){fN=[2,0];fF=[-15,0]}if(bash){fN=[12,0];fF=[-13,0]}if(air){const q=p.i*1.57;fN=[4+Math.cos(q)*6,-4];fF=[-10+Math.sin(q)*6,-3]}
  const hx=-6+ln*.5,hy=-22+by,sx=-5+ln,sy=-42+by;
  // weed and rag down the back
  rzPart(()=>rzPoly([[sx-9,sy-1],[sx+2,sy-3],[hx+3,hy+4],[hx-3-c*2,hy+15],[hx-6-c*2,hy+10],[hx-10-c*3,hy+17],[hx-11,hy+4]],(x,y)=>(x+y*.3|0)%7<2?10:x<sx-5?10:11));
  // the far arm braces the door
  if(!D||!p.up){const h=air?[sx+14,sy-8]:[sx+15,sy+18+(bash?-14:0)],k=rzIK(sx+4,sy+4,h[0],h[1],12,12,1);rzPart(()=>{rzLimb(sx+4,sy+4,4,k[0],k[1],3.6,[2,2,3,3]);rzLimb(k[0],k[1],3.6,k[2],k[3],3.4,[2,2,3,3])});rzPart(()=>rzBlob(k[2],k[3],4,4,0,[2,3,4,4]))}
  rzLeg(hx-3,hy,fF[0],fF[1],11,11,4.4,RZM.steel,RZM.iron,1);rzLeg(hx+3,hy,fN[0],fN[1],11,11,4.8,RZM.steel,RZM.iron,0);
  // mail skirt, breast and back
  rzPart(()=>{rzPoly([[hx-8,hy-4],[hx+9,hy-4],[hx+10,hy+7],[hx+4,hy+5],[hx+1,hy+8],[hx-5,hy+5],[hx-9,hy+8]],(x,y)=>(x+y)%4===0?2:x>hx+3?4:3)});
  rzPart(()=>{rzLimb(hx,hy-3,8.6,sx,sy+4,10.5,RZM.steel,1)});
  rzPart(()=>{rzr(hx-8,hy-5,17,3,33);rzr(hx-1,hy-6,4,5,30);rzBarn(sx-8,sy+8);rzBarn(sx-10,sy+4);rzWeed(sx-9,sy+9,14,p.b+(p.f||0),2)},0);
  // the great helm: a flat-topped bucket, a cross of light in it
  const X=sx+1+(wind?-1:0)+(bash?2:0),Y=sy-13;
  rzPart(()=>{rzPoly([[X-7,Y+9],[X-7,Y-6],[X-5,Y-8],[X+6,Y-8],[X+8,Y-5],[X+8,Y+7],[X+3,Y+10]],(x,y)=>x>X+5?5:x>X?4:x>X-4?3:2)});
  rzPart(()=>{rzr(X-6,Y-8,13,2,5);rzr(X-7,Y+4,15,1,2);rzr(X+1,Y-2,8,3,1);rzr(X+4,Y-6,3,12,1);rzr(X+2,Y-1,7,1,35);rzr(X+5,Y-4,1,8,35);rzr(X+4,Y-1,3,1,37);rzr(X-6,Y+7,4,2,30);rzp(X-3,Y-5,2);rzp(X-3,Y+1,2)},0);
  // near arm: behind the door when it's up, a fist when there isn't one
  const lift=D?(wind?-3:bash?-5:w?-3:0):0,dx=(p.up?11:9)+ln+(bash?9:0)+(wind?-2:0),sh=p.up?(wind?-.14:bash?.2:w?.05:0):(air?-.55:.42),dy=p.up?by*.4+lift:(air?-10:3);
  if(D){// the door stands dx ahead, sheared by sh
    const q=[dx-10+sh*24,-24+dy],k=rzIK(sx-4,sy+5,q[0],q[1],12,12,1);rzPart(()=>rzLimb(sx-4,sy+5,4.8,k[0],k[1],4.2,RZM.steel));rzPart(()=>rzLimb(k[0],k[1],4.2,q[0]+2,q[1],3.8,RZM.steel));
    rzPart(()=>rzDoor(dx+(air?-6:0),dy,sh,p.d,p.b+(p.f||0)));rzPart(()=>rzBlob(dx-13+sh*26,-26+dy,3.2,4,0,RZM.iron))}
  else{const h=wind?[sx-9,sy-12]:bash?[sx+25,sy+6]:air?[sx-10,sy-14]:[sx+9-c*5,sy+23],k=rzIK(sx-3,sy+4,h[0],h[1],13,13,wind||air?-1:1);rzPart(()=>rzLimb(sx-3,sy+4,5,k[0],k[1],4.4,RZM.steel));rzPart(()=>rzLimb(k[0],k[1],4.4,k[2],k[3],4,RZM.steel));rzPart(()=>rzBlob(k[2],k[3],5,4.6,0,RZM.iron));
    rzPart(()=>{rzr(k[2]-3,k[3]-9,3,8,20);rzr(k[2]-3,k[3]-9,1,8,18);rzp(k[2]-1,k[3]-10,21)},0)}// a splinter of it still strapped on
  rzPart(()=>{rzBlob(sx-4,sy+2,7.5,6.5,.15,RZM.steel);rzLine(sx-10,sy+4,sx+2,sy+5,2);rzr(sx-6,sy-2,2,2,5)});rzPart(()=>{rzBarn(sx-7,sy-3)},0)};
// a pointed church door, 23 wide and 57 tall, foot at (x,y): planks, straps, a barred squint with the light coming through
function rzDoor(X,Y,sh,d,sway){const HH=57,hw=y=>{const t=HH+y;if(t>=17)return 11.5;const R=17.8;return Math.max(0,Math.sqrt(Math.max(0,R*R-(17-t)*(17-t)))-(R-11.5))};
  const chunk=(u,v)=>d>=2&&v<-30+(u<4?(4-u)*2.6:0)+((u*7|0)%3)*1.4&&u>-1+((v*3|0)%2)&&v<-28;// what the second hit takes off
  for(let v=-HH;v<=0;v++){const h=hw(v),o=Math.round(-v*sh);if(h<=0)continue;for(let u=-Math.ceil(h)-3;u<=h;u++){const x=X+u+o,y=Y+v;if(chunk(u,v))continue;
      if(u<-h){if(u>=-h-3)rzp(x,y,v%9===0?1:18);continue}// its thickness
      const rim=u<-h+2||u>h-2||v<-HH+3&&0,pl=Math.floor((u+12)/6),j=(u+12)%6===0;let c=j?18:[20,19,20,21][pl&3];if(!j&&(u+12)%6===1)c=Math.min(21,c+1);if(v>-7)c=j?18:19;if(v>-3)c=27;if(rim)c=u>0?24:23;rzp(x,y,c)}}
  const at=(u,v)=>[X+u+Math.round(-v*sh),Y+v],put=(u,v,W,H,c)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!chunk(u+i,v+j)){const a=at(u+i,v+j);rzp(a[0],a[1],c)}};
  for(const v of[-40,-14]){put(-11,v-1,23,1,1);put(-11,v,23,1,25);put(-11,v+1,23,2,23);put(-11,v+3,23,1,1);for(const u of[-9,-3,3,8])put(u,v,2,2,31)}
  put(-4,-33,9,10,1);put(-3,-32,7,8,34);put(-3,-30,7,3,35);put(-1,-29,3,2,37);for(const u of[-3,0,3])put(u,-32,1,8,1);// the squint
  put(-1,-20,4,1,25);put(-2,-19,1,3,24);put(3,-19,1,3,23);put(-1,-16,4,1,23);
  const B=(u,v)=>{const a=at(u,v);rzBarn(a[0],a[1])};B(-10,-6);B(-7,-4);B(5,-5);B(7,-8);if(d<2)B(6,-46);
  {const a=at(-9,-41);rzWeed(a[0],a[1],16,sway,2);if(d<2){const b=at(4,-50);rzWeed(b[0],b[1],10,1+sway,2)}}
  // cracks run only where there's still wood
  const crack=(a,b)=>{const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])));for(let i=0;i<=n;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/n),y=Math.round(a[1]+(b[1]-a[1])*i/n),o=(y+RZQ.OY)*RZQ.W+x+RZQ.OX;if(RZL[o]){RZL[o]=1;if(RZL[o+1])RZL[o+1]=1;if(RZL[o-1])RZL[o-1]=21}}};
  if(d>=1){const Z=[[9,-47],[3,-41],[6,-36],[-2,-24],[1,-20],[-6,-9]];for(let i=0;i+1<Z.length;i++){const a=at(...Z[i]),b=at(...Z[i+1]);crack(a,b)}}
  if(d>=2){const Z=[[-10,-30],[-4,-25],[-7,-19],[3,-11],[1,-6],[7,-1]];for(let i=0;i+1<Z.length;i++){const a=at(...Z[i]),b=at(...Z[i+1]);crack(a,b)}}}

// Thurifer: a starved figure under a wide ragged cope, head bowed in a deep hood, one bare arm out on the chain. The censer is drawn live (risenCenserAt)
const RZHAND={thurifer:p=>{const w=p.f!=null,by=w?-Math.abs(Math.sin(p.f))*2:p.b*.7;return p.a==='air'?[10,-56]:p.a==='flinch'?[8,-48]:p.a==='run'?[9,-61+by]:[18+(w?2:0),-41+by]}};
RZA.thurifer=p=>{const w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*2:p.b*.7,run=p.a==='run',air=p.a==='air',fl=p.a==='flinch',L=run?6:w?2:0,k=(run?6:w?2:0)+(air?3:0);
  let fN=w?[2+c*12,-Math.max(0,-s)*7]:[4,0],fF=w?[-4-c*12,-Math.max(0,s)*7]:[-5,0];if(air){fN=p.i%2?[9,-6]:[3,-2];fF=p.i%2?[-9,-3]:[-8,-9]}
  const hx=-1,hy=-19+by,sx=L-(fl?4:0),sy=-37+by,q=Math.sin((p.f||0)*1+p.b)*1.5;
  rzLeg(hx-2,hy,fF[0],fF[1],9,9.5,2.4,RZM.flesh,[6,6,7,7],1);
  // the lining and the far fall of the cope
  rzPart(()=>rzPoly([[sx-2,sy-2],[sx+8,sy+4],[sx+10,sy+18],[sx+5,sy+24],[sx-2,sy+21],[sx-9-k,sy+26],[sx-13-k,sy+17]],(x,y)=>x>sx+3?11:10));
  rzLeg(hx+2,hy,fN[0],fN[1],9,9.5,2.8,[6,6,7,8],[6,6,7,8],0);
  // a gown under it, to the shins
  rzPart(()=>rzPoly([[sx-6,sy+6],[sx+7,sy+4],[hx+9+c*3,hy+6],[hx+9+c*4,-6-Math.max(0,s)*3],[hx+5+c*3,-9],[hx+2+c,-5],[hx-2-c*2,-8],[hx-5-c*4,-5-Math.max(0,-s)*3],[hx-8-c*3,-9],[hx-8,hy]],(x,y)=>x>hx+6?13:x>hx+1?12:x>hx-4?11:10));
  // the cope: a bell of rotten linen, open at the front, a dark orphrey down its edge
  rzPart(()=>rzPoly([[sx-5,sy-5],[sx+4,sy-5],[sx+6,sy+2],[sx+3-q*.3,sy+13],[sx+2-q,sy+24],[sx-1-q,sy+20],[sx-4-k*.5-q,sy+28],[sx-8-k*.8-q,sy+22],[sx-12-k*1.4-q,sy+29],[sx-16-k*1.7-q,sy+21],[sx-13-k,sy+8],[sx-9,sy-2]],(x,y)=>{const u=x-sx+(y-sy)*(.12+k*.035);return u>3.4?11:u>1.4?13:u>-3?17:u>-8?16:u>-9.5?14:u>-13?15:14}));
  rzPart(()=>{rzWeed(sx-9-k*.5,sy+6,12,p.b+(p.f||0),2);rzr(sx-4,sy-5,8,2,33);rzr(sx+1,sy-5,3,4,31)},0);
  // the hood, bowed: a peak over two coals, no face
  const X=sx+4+(run?2:0),Y=sy-9+(fl?-3:0)+(run?1:0);
  rzPart(()=>rzPoly([[X-8,Y+7],[X-10,Y],[X-7,Y-7],[X-1,Y-10],[X+4,Y-8],[X+8,Y-2],[X+8,Y+3],[X+4,Y+8],[X-1,Y+9]],(x,y)=>{const u=x-X+(y-Y)*.2;return y<Y-5&&u>-5?17:u>3?17:u>-4?16:u>-7?15:14}));
  rzPart(()=>{rzPoly([[X+1,Y-3],[X+7,Y-2],[X+8,Y+3],[X+5,Y+8],[X+1,Y+7],[X-1,Y+2]],1);rzr(X+2,Y,2,2,35);rzr(X+5,Y,3,2,35);rzp(X+3,Y,37);rzp(X+6,Y,37);rzp(X+7,Y,37);rzr(X+3,Y+7,1,4,7);rzr(X+5,Y+7,1,3,7)},0);
  // the arm on the chain, bare to the shoulder, all bone and rope
  const h=RZHAND.thurifer(p),e=rzIK(sx+3,sy+1,h[0],h[1],run?14:10,run?14:10,run?-1:1);rzPart(()=>{rzLimb(sx+3,sy+1,3,e[0],e[1],2.5,RZM.flesh);rzLimb(e[0],e[1],2.5,e[2],e[3],2,RZM.flesh)});rzPart(()=>rzBlob(e[2],e[3],3,3,0,RZM.flesh));
  rzPart(()=>rzPoly([[sx-4,sy-3],[sx+3,sy-4],[sx+4+(e[0]-sx)*.45,sy-1+(e[1]-sy)*.5],[sx+4+(e[0]-sx)*.35,sy+6+(e[1]-sy)*.4],[sx+1,sy+9],[sx-3,sy+5]],(x,y)=>y<sy+1?17:16))};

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
  // a skull under a drowned cowl
  rzPart(()=>rzPoly([[X-9,Y+9],[X-9,Y-3],[X-5,Y-9],[X+2,Y-10],[X+8,Y-5],[X+8,Y+1],[X+3,Y+9]],(x,y)=>x>X+4?13:x>X-3?12:11));
  rzPart(()=>{rzPoly([[X-2,Y-4],[X+3,Y-6],[X+8,Y-3],[X+9,Y+2],[X+7,Y+4],[X+7,Y+8],[X+1,Y+8],[X-1,Y+3]],(x,y)=>x>X+5?31:30)});
  rzPart(()=>{rzr(X+1,Y-1,3,3,1);rzr(X+6,Y-1,3,3,1);rzr(X+2,Y,2,2,35);rzr(X+7,Y,2,2,35);rzp(X+2,Y,37);rzp(X+7,Y,37);rzp(X+5,Y+3,1);rzr(X+2,Y+6,6,1,1);for(const i of[3,5,7])rzp(X+i,Y+7,1)},0);
  if(air){const g=p.i*1.57;rzArm(6,-45,18+Math.cos(g)*7,-56+Math.sin(g)*9,13,13,1,4,[10,10,11,12]);rzArm(-4,-45,-17+Math.sin(g)*7,-54+Math.cos(g)*9,13,13,-1,5,RZM.ox)}};
RZA.cannon=p=>{const C=Math.cos(p.a),Z=Math.sin(p.a),at=(u,v)=>[4+C*u-Z*v,-36+Z*u+C*v],bar=(u0,v0,u1,v1,r0,r1,M)=>{const a=at(u0,v0),b=at(u1,v1);rzLimb(a[0],a[1],r0,b[0],b[1],r1,M,1)},hf=at(20,3),hn=at(9,4.5);
  {const k=rzIK(6,-45,hf[0],hf[1],12,13,-1);rzPart(()=>{rzLimb(6,-45,3.4,k[0],k[1],3.2,[10,10,11,12]);rzLimb(k[0],k[1],3.2,hf[0],hf[1],2.4,[10,10,11,12])})}
  rzPart(()=>bar(0,1,28,0,4,4,RZM.iron));rzPart(()=>bar(26,0,33,0,4.6,6.6,RZM.iron));rzPart(()=>bar(34,-5.4,34,5.4,2,2,RZM.iron));rzPart(()=>{bar(6,0,8,0,5,5,RZM.bone);bar(18,0,20,0,5,5,RZM.bone)});
  rzPart(()=>{const a=at(35,-3),b=at(35,3),m=at(35.5,-1.5),n=at(35.5,1.5);rzLimb(a[0],a[1],1.6,b[0],b[1],1.6,[35,35,35,35],1);rzLimb(m[0],m[1],1,n[0],n[1],1,[37,37,37,37],1);const g=at(13,-1);rzr(g[0]-1,g[1]-1,3,3,35);rzp(g[0],g[1],37)},0);
  rzPart(()=>rzBlob(hf[0],hf[1],2.6,2.6,0,RZM.bone));
  {const k=rzIK(-2,-46,hn[0],hn[1],11,11,-1);rzPart(()=>{rzLimb(-2,-46,5,k[0],k[1],5,RZM.ox);rzLimb(k[0],k[1],5,hn[0],hn[1],3.6,RZM.ox)});rzPart(()=>rzBlob(hn[0],hn[1],3.2,3.2,0,RZM.bone))}};

/* ---- baking ---- a finished pose becomes: the body with its outline, and the outline's lit edges as masks for the rim light */
const RZF=new Map();
function rzBake(kind,p){const q=RZQ.big[kind];if(!q)return rzBake1(kind,p);const k={W:RZQ.W,H:RZQ.H,OX:RZQ.OX,OY:RZQ.OY};Object.assign(RZQ,q);try{return rzBake1(kind,p)}finally{Object.assign(RZQ,k)}}
function rzBake1(kind,p){const W=RZQ.W,H=RZQ.H;if(!RZRGB)rzPal();RZB=new Uint8Array(W*H);RZA[kind](p);const B=RZB,o=new Uint8Array(W*H);RZL=RZB=null;B.fill(0,(RZQ.OY+1)*W);// nothing below the soles

  let x0=W,y0=H,x1=0,y1=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!B[i]&&(B[i-1]||B[i+1]||B[i-W]||B[i+W]))o[i]=1;if(B[i]||o[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const w=x1-x0+1,h=y1-y0+1,out=()=>{const c=mk(w,h),g=c.getContext('2d');return{c,g,d:g.createImageData(w,h)}},b=out(),l=out(),r=out(),set=(L,x,y,c,a=255)=>{const j=((y-y0)*w+x-x0)*4;L.d.data[j]=c[0];L.d.data[j+1]=c[1];L.d.data[j+2]=c[2];L.d.data[j+3]=a},WH=[255,255,255];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(B[i])set(b,x,y,RZRGB[B[i]]);else if(o[i]){set(b,x,y,RZRGB[1]);const up=B[i+W];if(B[i+1]||up)set(l,x,y,WH,B[i+1]?255:150);if(B[i-1]||up)set(r,x,y,WH,B[i-1]?255:150)}}
  for(const L of[b,l,r])L.g.putImageData(L.d,0,0);
  // the burning pixels, gathered into a few glows
  const cell={};for(let i=0;i<B.length;i++)if(B[i]>=35&&B[i]<38){const x=i%W,y=(i-x)/W,q=(x>>3)+','+(y>>3),e=cell[q]||(cell[q]=[0,0,0]);e[0]+=x;e[1]+=y;e[2]++}
  const g=Object.values(cell).filter(e=>e[2]>2).map(e=>[e[0]/e[2]-RZQ.OX+.5,e[1]/e[2]-RZQ.OY+.5,Math.min(15,6+e[2]*.7)]);
  return{g,b:b.c,l:l.c,r:r.c,x:x0-RZQ.OX,y:y0-RZQ.OY,w,h}}
// their value under the game's light, in one place: the lit renderer lifts everything that stands near a lamp, so they start darker there
const RZDIM={lit:.42,classic:.56};let RZRGB=null;
function rzPal(){const k=LIT.ok?RZDIM.lit:RZDIM.classic;return RZRGB=RZQ.pal.map((c,i)=>{if(!c)return[0,0,0];const a=v2rgb(c);if(i<2||i>33&&i<38||i>=RZQ.lit)return a;const m=(a[0]+a[1]+a[2])/3;return a.map(v=>clamp(Math.round((m+(v-m)*1.22)*k),0,255))})}
function rzFrame(kind,p){const k=kind+JSON.stringify(p);let f=RZF.get(k);if(!f)RZF.set(k,f=rzBake(kind,p));return f}

/* ==== 5. drawing ==== */
const RZV=new WeakMap(),RZT=new Map();let RZG=[],RZGLOW=null;
function risenOn(t){return !S.train&&!!t.risen&&!t.warden&&!!RZA[t.gk]}
const RZTOP={pontifex:29,peon:23,acolyte:31,pavise:36,thurifer:33,prior:46,mosaic:43,tessera:34};// how tall each one looks, in world px, for the tags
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
  if(Z!==K)moPose(t,v,P);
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
function risenGhost(t){if(!risenOn(t))return;RZG.push({K:rzKind(t),m:t.mos?mosGlass(t):0,x:t.x,y:t.y,f:t.face,t0:time,d:t.sh||0,air:!!(t.air||t.wet)});if(RZG.length>14)RZG.shift()}
function risenFallen(){if(!RZG.length)return;RZG=RZG.filter(g=>time>=g.t0&&time-g.t0<1.5);for(const g of RZG){const u=(time-g.t0)/.5,P={b:0,a:'flinch'};if(g.K==='pavise'){P.d=g.d;P.up=0}if(g.m)P.m=g.m;
    ctx.save();ctx.translate(g.x,g.y+1);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=scale*DPR*PX<.95;ctx.scale(g.f*PX,PX);
    if(u<1){const f=rzFrame(g.K,P),dy=Math.round(u*u*-f.y);ctx.save();ctx.beginPath();ctx.rect(-80,-140,160,140);ctx.clip();if(g.air)ctx.globalAlpha=1-u;ctx.translate(Math.round(Math.sin(u*22)*1.5),0);ctx.drawImage(f.b,f.x,f.y+dy);rzGlows(f,0,dy,1-u);ctx.restore()}
    if(!g.air){const w=Math.round(Math.sin(Math.min(1,(time-g.t0)/1.5)*3.1416)*17);ctx.fillStyle='#0a1016';ctx.fillRect(-w,-1,w*2,2);ctx.fillRect(-w+3,-2,w*2-6,1);ctx.fillStyle='#4f7f8c';ctx.fillRect(-w+4,-2,Math.max(0,w-3),1)}
    ctx.imageSmoothingEnabled=sm;ctx.restore()}}
function risenCenserDraw(p){ctx.save();ctx.translate(p.x,p.y);ctx.scale(PX,PX);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;rzCenserPut(-Math.round(p.vx*.05)-3,-15,0,-5);ctx.imageSmoothingEnabled=sm;ctx.restore()}
// their light: a sick ember, never a faction's colour
function risenLight(L,t){if(!risenOn(t))return false;if(t.gin<=0)return true;const s=Math.sin(time*2.1+t.x)*.05;
  if(t.gk==='thurifer'){const v=rzState(t),h=RZHAND.thurifer({b:0});L.push({x:t.x+t.face*(h[0]+Math.sin(v.ca)*19)*PX,y:t.y+(h[1]+6+Math.cos(v.ca)*19)*PX,r:84,c:[255,128,48],i:.36+s,h:.05})}
  else if(mosLight(L,t));
  else if(t.gk==='prior')L.push({x:t.x,y:t.y-36,r:60,c:RISEN.rgb,i:.2+s,h:.04});
  else L.push({x:t.x+t.face*6,y:t.y-(t.gk==='peon'?14:20),r:32,c:RISEN.rgb,i:.11+s*.5,h:0});
  return true}
// in the Ascent the side you fight wears the ember, not some faction's colour
let RZTEAM=null;
function risenSkin(starting){const f=S.cfg&&S.cfg.gaunt&&GT&&(starting||S.phase!=='title')&&!S.train?GT.foe:-1;if(RZTEAM&&RZTEAM.f!==f){Object.assign(TEAM[RZTEAM.f],{col:RZTEAM.col,rgb:RZTEAM.rgb});RZTEAM=null}
  if(f>=0&&!RZTEAM){RZTEAM={f,col:TEAM[f].col,rgb:TEAM[f].rgb};Object.assign(TEAM[f],{col:RISEN.col,rgb:RISEN.rgb})}}
// where the next of them will come up: the stone splits and something looks out of it (or the water boils), with its sign over it
function risenOmen(o,k){if(!risenOn(o))return false;const z=PX*k,wet=risenWetAt(o),seed=o.x|0,f=.5+.5*Math.sin(time*5+o.x);ctx.save();ctx.translate((o.x-cam.x)*k,(o.y+1-cam.y)*k);ctx.scale(z,z);
  if(wet){for(let i=0;i<3;i++){const u=(time*.7+i/3)%1,w=Math.round(6+u*20);ctx.globalAlpha=(1-u)*.9;ctx.fillStyle='#05080c';ctx.fillRect(-w,-1-i,w*2,2);ctx.fillStyle='#7fb0bc';ctx.fillRect(-w,-2-i,5,1);ctx.fillRect(w-5,-2-i,5,1)}ctx.globalAlpha=1;
    for(let i=0;i<6;i++){const u=(time*1.3+v2h(seed,i))%1;ctx.fillStyle='#9fc6cf';ctx.fillRect(Math.round((v2h(i,seed)-.5)*26),Math.round(-u*13),2,2)}}
  else{let x=-20,y=0;ctx.globalAlpha=1;for(let i=0;i<10;i++){const X=x+4,Y=-1-Math.round(v2h(seed,i)*4);ctx.fillStyle='#07090f';ctx.fillRect(x,Math.min(y,Y)-1,5,5);ctx.fillStyle=f>.4?'#ff6420':'#b3300f';ctx.fillRect(x,Math.round((y+Y)/2),4,2);x=X;y=Y}
    for(let i=0;i<6;i++){const u=(time*.9+v2h(seed,i+20))%1;ctx.fillStyle=i%2?'#6d717b':'#ff8a3c';ctx.globalAlpha=1-u;ctx.fillRect(Math.round((v2h(i,seed+3)-.5)*34),Math.round(-u*(i%2?9:26)),2,2)}}
  ctx.globalAlpha=.75+.25*f;const g=rzGlyph(rzKind(o)),q=Math.max(1,1.6/z);ctx.scale(q,q);ctx.imageSmoothingEnabled=false;ctx.drawImage(g,-6,-30/q-6);ctx.restore();return true}

/* ==== 6. tags ==== rank and file: a sign and their HP in tens. The Prior, the Bellwarden and your own squad keep their names */
const RZSIGN={peon:['x..x..x..','xx.xx.xx.','.x..x..x.','.xx.xx.xx','..x..x..x','..x..x..x','.xxxxxxx.','.xxxxxx..','..xxxx...'],
  acolyte:['.........','.........','xx......x','xxxxxxxxx','xxxxxxxxx','.xx.x....','.xx......','xx.......','.........'],
  pavise:['...xxx...','..xxxxx..','.xxxxxxx.','.xx.x.xx.','.xx.x.xx.','.xxxxxxx.','.xxxxxxx.','.xxxxxxx.','.xxxxxxx.'],
  pontifex:['.........','x.......x','xx.....xx','xxxxxxxxx','.xxxxxxx.','.x.x.x.x.','.x.x.x.x.','xx.x.x.xx','.........'],
  thurifer:['...x.....','....x....','...x.....','....x....','..xxxxx..','.xx.x.xx.','.x.x.x.x.','.xxxxxxx.','..xxxxx..'],
  mosaic:['..xxxxx..','.x..x..x.','x...x...x','x...x...x','xxxxxxxxx','x...x...x','x...x...x','.x..x..x.','..xxxxx..'],
  tessera:['....x....','...xxx...','..xx.xx..','.xx...xx.','xxx.x.xxx','.xx...xx.','..xx.xx..','...xxx...','....x....'],
  prior:['..xxx.x..','.x.....x.','x......xx','x.......x','x.......x','x.......x','x.......x','.x.....x.','..xxxxx..']};
const RZGL={};function rzGlyph(k){if(RZGL[k])return RZGL[k];const R=RZSIGN[k],c=mk(11,11),g=c.getContext('2d'),a=v2px(R,{x:'#07090f'}),b=v2px(R,{x:RISEN.col});for(const[x,y]of[[0,1],[2,1],[1,0],[1,2]])g.drawImage(a,x,y);g.drawImage(b,1,1);return RZGL[k]=c}
function risenTag(t,s){if(!risenOn(t)||t.prior)return false;const n=Math.max(1,Math.ceil((t.gtMax||t.hp)/10)),pw=(coarse?1.9:3)*s,gp=(coarse?.7:1)*s,w=n*(pw+gp)-gp,g=(coarse?8.5:11)*s,h=(coarse?4.5:6)*s,W0=g+2.5*s+w,x=t.x-W0/2,y=t.y-RZTOP[rzKind(t)]-(coarse?1:4)-g;
  ctx.fillStyle='rgba(5,7,11,.8)';ctx.fillRect(x-1.5*s,y-1*s,W0+3*s,g+2*s);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(rzGlyph(rzKind(t)),x-.5*s,y-.5*s,g+1*s,g+1*s);ctx.imageSmoothingEnabled=sm;
  for(let i=0;i<n;i++){const u=clamp(t.hp/10-i,0,1),X=x+g+2.5*s+i*(pw+gp);ctx.fillStyle='rgba(120,60,44,.55)';ctx.fillRect(X,y+(g-h)/2,pw,h);if(u>0){ctx.fillStyle=RISEN.col;ctx.fillRect(X,y+(g-h)/2+h*(1-u),pw,h*u)}}
  return true}
