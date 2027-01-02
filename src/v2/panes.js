/* ==== PANES (26 Dec, Jarred) ==== the Ascent only
   A Pane is a piece of coloured glass one trooper carries. It changes that trooper and nobody else.
     lit     ready. Every Pane starts lit
     dim     spent. Pull any Feat of the same colour with that trooper and it lights again: red glass lights a red Pane
     broken  gone until the Glazier mends it (glazier.js)
   A dim Pane can be broken on purpose to use it one last time. Damage never breaks one: "You decide when something precious is worth destroying."
   It belongs to one trooper and dies with them: no drops, no picking one up. Nobody starts a climb with one: they're bought from the Glazier.
   Nothing goes off by itself (Jarred, 26 Dec: "It should always be a choice. It can pop up to engage it, but it should be a triggered moment"). When a
   Pane has its moment, the button (V) lights up and offers it. Leave it alone and the Pane stays as it was.
   Light it one turn, use it the next (Jarred, 26 Dec, after his first go: "Butcher just looped like crazy"): a Pane spent this turn can't be relit until the
   next, and one relit this turn can't be used until the next. And the Butcher's second strike lights nothing in the Rose: it buys the kill, not the glass.
   Show, don't tell (Jarred, 26 Dec, of "relights the Butcher"): the Feat's word on screen, the same word waiting on the dim Pane's button, one colour, and a
   thread of glass running from one to the other. No sentence explains it.
   State: t.pane = { id, st, u: turn it was last used or relit } on the trooper, GT.panes[name] = { id, st } between floors.
   Until your next turn: t.gh unseen, t.arm damage left to swallow, t.anc can't be shoved, t.dive the sump gives them back, t.go2 won't sit out the next turn, t.stj their Grapnel has no end to
   its line, t.ban nobody of theirs nearby can be shoved.
   At the start of your turn: t.px/t.py where they stood, t.h0 the health each of the Risen had. t.sunk: the turn the sump took them.
   S.pn = { hit: turn a melee hit landed, took: health the last melee kill had, m: turn that's melee only }. Hooks in index.html are one-liners, all named pn*.
   EVERY NUMBER IS IN PANEW. PANEW.on=false (or #panes=off in the address) takes the whole thing out, the Glazier too. */
var PANEW={on:!/[#&]panes=off/.test(location.hash),order:['butcher','ghost','saint','martyr'],
  again:12,// seconds the Butcher gets for the second strike
  offer:6,// seconds after a melee hit to decide on it
  blast:{r:44,dmg:38},// the Martyr
  at:{x:-6.5,top:30.5,mid:3.5,foot:21.5},// where the glass stands: pixels ahead of the feet, pixels up to its tip, down to its middle, and where its bracket meets the pack. Any higher and the name tag covers it
  // (30 Dec, Jarred: "raise them up off their back again, and maybe give them a little more glow (like an aura) when they're lit". On the back, from 27 Dec, it was lost against the pack)
  rose:false,// does the Butcher's second strike light the Rose?
  glow:{r:10,a:.6,light:36,i:.36},// a lit one: the aura round it (pixels, strength) and what it throws on the trooper
  sure:3,read:4,// seconds a first tap on Break stays live
  fly:1.05,
  swallow:40,// the Glutton
  hand:150,// the most health the Red Hand can leave somebody on
  ferry:35,// health the Ferryman brings them back on
  wall:{x:24,len:.36},
  clear:8,// a white Pane: hits smaller than this don't break it (burning, scratches, one round of a burst)
  steeple:{v:1.3,g:.5,haul:2.4},// the Steeplejack's hook: how much faster it flies, how little it falls, how much faster it hauls. The line has no end
  banner:110};// how far the Banner Bearer reaches
/* c: its colour, and so what lights it: either Feat of that colour. feat: the deed they're known for, and nobody shares one. deed: how many times you do it before the
   Glazier has the drawing, counted for good, over every climb. Three for the everyday ones, once for the ones that hardly come up (28 Dec: three or fewer in thirty
   machine-played fights). dear: costs more
   (28 Dec, Jarred: "Deed per person makes sense, as long as they're clear and the same deeds we have". Before, any Feat of a colour counted, three for its first person and
   up to nine for its second, which made the second look like the better one) */
var PANES={
  butcher:{n:'The Butcher',c:'ruby',feat:'close',go:'Go again',lit:'Hit somebody up close, then go again',brk:'Break it to go again',now:'You hit. Move and strike again',deed:3},
  redhand:{n:'The Red Hand',c:'ruby',feat:'paid',go:'Take it',lit:'Kill somebody up close and take the health they had',brk:'Break it to take their health',now:'Take the health they had',deed:1},
  martyr:{n:'The Martyr',c:'magenta',feat:'censer',go:'Go off',lit:'Blow up where you stand. It doesn\u2019t hurt you',brk:'Break it to go off',deed:1},
  glutton:{n:'The Glutton',c:'magenta',feat:'over',go:'Swallow it',lit:'Swallow the next 40 damage before your next turn',brk:'Break it to swallow 40',deed:3},
  saint:{n:'The Saint',c:'gold',feat:'amen',go:'Kneel, keep your shot',now:'Bring them back and still fire',lit:'Kneel for someone and keep your shot',brk:'Break it: kneel and keep your shot',deed:10/* (31 Dec, Jarred, of three: "That's nothin'. Let's do 10 times total") */},
  ghost:{n:'The Ghost',c:'cobalt',feat:'long',go:'Vanish',lit:'The Risen can\u2019t find you until your next turn',brk:'Break it to vanish',deed:3},
  steeplejack:{n:'The Steeplejack',c:'cobalt',feat:'high',go:'Climb',lit:'Your next Grapnel reaches anywhere',brk:'Break it: a Grapnel that reaches anywhere',deed:3},
  mason:{n:'The Mason',c:'viridian',feat:'steep',go:'Raise it',lit:'Raise a wall in front of you',brk:'Break it to raise a wall',deed:3},
  escape:{n:'The Escape Artist',c:'viridian',feat:'shave',go:'Go back',lit:'Go back to where you started your turn',brk:'Break it to go back',deed:2},
  diver:{n:'The Diver',c:'cyan',feat:'drown',go:'Hold your breath',lit:'If you go in the water before your next turn, it gives you back',brk:'Break it to hold your breath',deed:3},
  ferryman:{n:'The Ferryman',c:'cyan',feat:'many',go:'Bring them back',lit:'Bring back the last of yours to drown',brk:'Break it to bring them back',deed:1,dear:1},
  anchor:{n:'The Anchor',c:'violet',feat:'bowl',go:'Drop anchor',lit:'Nothing can throw you until your next turn. Anyone thrown into you is Bowled over',brk:'Break it to drop anchor',deed:3},
  banner:{n:'The Banner Bearer',c:'amber',feat:'two',go:'Raise the banner',lit:'Nobody else near you can be thrown until your next turn',brk:'Break it to raise the banner',deed:3},
  unresting:{n:'The Unrelenting',c:'amber',feat:'three',go:'Don\u2019t rest',lit:'Go again next turn, when you\u2019d usually rest',brk:'Break it to go again next turn',deed:1}};
/* glass, glint, ember (dim), light */
/* White Panes (27 Dec, Jarred: "maybe white panes are always there. Smaller or something"). Clear glass with nobody in it, so it isn't in PANES: no Feat, no button,
   nothing to learn. It takes one hit whole, then it's gone. Anybody can wear one as well as their own Pane, one at a time. t.clr on the trooper, GT.clear[name] between floors */
var PNW=['#dfeaf6','#ffffff','#5d6b80',[225,238,255]];
function pnWhite(t){t.clr=0;if(GT&&GT.clear)delete GT.clear[t.name]}
function pnTake(t){pnWhite(t);const x=t.x,y=t.y-20;texts.push({x:t.x,y:t.y-52,txt:'Blocked',life:1.6,col:V2.C.opal,small:true});HITFX.set(t,time);flashes.push({x,y,r:95,c:PNW[3],life:.4,max:.4,i:1.1});sfx('glass',400);
  for(let i=0;i<20;i++)parts.push({k:'spark',x:x+(RR()-.5)*8,y:y+(RR()-.5)*12,vx:(RR()-.5)*210,vy:-RR()*170-10,life:.35+RR()*.5,max:.85,c:i%3?PNW[3]:[255,255,255]})}
// (30 Dec, Jarred: "Yellow and Amber look REALLY alike. As do Pink and Red") gold went to lemon, amber to a true orange, pink paler and red deeper: here, V2.C and the ramps in mosaic.js
var PNC={ruby:['#d40c14','#ff9c90','#52100f',[245,36,34]],cobalt:['#1248ff','#b0ccff','#152a63',[60,110,255]],gold:['#ffe838','#fffbd0','#5c5518',[255,232,96]],magenta:['#ff62c6','#ffdcf2','#5e2650',[255,120,210]],
  viridian:['#14c878','#b4ffd8','#0f4a30',[50,220,140]],cyan:['#22e6f0','#d4ffff','#145058',[80,235,245]],violet:['#8a4cff','#dcc8ff','#33205e',[150,95,255]],amber:['#ff7410','#ffd0a4','#5e2c0c',[255,128,36]]};
var PN={safe:null,show:new Map(),th:[],sure:0,key:''};// safe: who the blast going off can't touch. The rest is drawing
const pnOn=()=>!!(PANEW.on&&!S.wake&&S.cfg&&S.cfg.gaunt&&GT);
const pnMine=t=>!!(pnOn()&&t&&t.pane&&t.team===GT.me);
function pnSet(t,st){if(!t.pane)return;t.pane.st=st;if(GT.panes)GT.panes[t.name]={id:t.pane.id,st}}
// a floor starts: whoever carried a Pane still does, in the state they left it. A test build (#test) hands out the first four
function pnSetup(mine){PN.show.clear();PN.th=[];S.pn={hit:0,m:0};for(const t of mine){t.pane=null;pnClear(t);t.go2=0;t.clr=0;t.sunk=0;t.px=t.x;t.py=t.y}if(!pnOn())return;
  const live=mine.filter(t=>!t.gone);if(!GT.panes){GT.panes={};if(GT.test)live.forEach((t,i)=>{const id=PANEW.order[i];if(id)GT.panes[t.name]={id,st:'lit'}})}
  for(const t of live){if((GT.clear||{})[t.name])t.clr=1;const p=GT.panes[t.name];if(p)t.pane={id:p.id,st:p.st,u:-1}}}
function pnClear(t){t.gh=0;t.arm=0;t.anc=0;t.dive=0;t.stj=0;t.ban=0}
const pnNear=(b,o)=>Math.hypot(o.x-b.x,o.y-b.y)<=PANEW.banner;
// somebody whose feet are staying where they are
// (29 Dec, Jarred) the banner holds the others, never whoever raises it: holding yourself is what the Anchor's for
const pnHeld=o=>!!(o.anc||pnOn()&&o.team===GT.me&&troopers.some(b=>b!==o&&b.ban&&b.alive&&b.team===o.team&&pnNear(b,o)));
function pnTurn(){if(S.pn)S.pn={hit:0,m:0};if(pnOn()&&S.team===GT.me)for(const t of troopers)if(t.team===GT.me){pnClear(t);t.px=t.x;t.py=t.y}else t.h0=t.hp}
// the Unrelenting: whoever went last goes first again, and nobody has to sit out. Called as the next one is picked
function pnRest(list,at){const t=list[at];if(!t||!t.go2)return null;t.go2=0;if(!pnOn()||!t.alive||t.hp<=0)return null;GT.resting=null;return t}
// the Glutton: what's left of a hit
function pnSoak(t,d){d=runShroud(t,d);if(!d)return 0;if(t.clr&&pnOn()&&d>=PANEW.clear&&!(t.arm>=d)){pnTake(t);return 0}if(!(t.arm>0)||!pnOn())return d;const n=Math.min(t.arm,d);t.arm-=n;HITFX.set(t,time);texts.push({x:t.x,y:t.y-52,txt:'Swallowed '+n,life:1.5,col:V2.C.magenta,small:true});return d-n}
// the Diver: called before a drowning counts
const pnDive=t=>!!(t.dive&&pnOn()&&t.team===GT.me&&t.hp>0&&!S.esc);
const pnSunk=()=>troopers.filter(o=>o.team===GT.me&&!o.alive&&o.sunk).sort((a,b)=>b.sunk-a.sunk)[0]||null;
// somewhere to stand beside (x,y), or nothing
function pnSpot(x0,y0,who){for(const q of[14,-14,22,-22,32,-32,44,-44]){const x=clamp(x0+q,8,W-8),y=stands(x,Math.max(1,y0-60),y0+60|0).filter(v=>v<sump-8&&bodyClear(x,v)&&!wAt(x,v-13)).sort((a,b)=>Math.abs(a-y0)-Math.abs(b-y0))[0];if(y!==undefined&&!troopers.some(z=>z.alive&&z!==who&&Math.abs(z.x-x)<9&&Math.abs(z.y-y)<20))return[x,y]}for(const q of[7,-7,0])if(bodyClear(x0+q,y0-1))return[x0+q,y0];return null}
const pnBack=t=>t.px!==undefined&&Math.hypot(t.x-t.px,t.y-t.py)>24&&t.py<sump-8&&bodyClear(t.px,t.py-1)&&!troopers.some(z=>z.alive&&z!==t&&Math.abs(z.x-t.px)<8&&Math.abs(z.y-t.py)<18);
const pnWall=t=>{const x=t.x+t.face*PANEW.wall.x;return!t.air&&x>12&&x<W-12&&!troopers.some(z=>z.alive&&Math.abs(z.x-x)<11&&Math.abs(z.y-t.y)<34)}
function pnDeath(t){pnWhite(t);if(t.pane&&t.pane.st==='lit')pnSet(t,'dim');pnClear(t);t.go2=0}
// can the Risen go for this one? If a Ghost is all that's left, they find them
const pnSeen=t=>!t.gh||!troopers.some(o=>o.team===t.team&&o.alive&&o.hp>0&&!o.podded&&!o.gh);
// spend it: lit goes dim, dim breaks. Only ever called from the button
function pnSpend(t){const st=t.pane.st;pnSet(t,st==='lit'?'dim':'broken');t.pane.u=S.turnN;pnFx(t,st==='dim')}
// any Feat of its own colour relights it, if its carrier pulled it
function pnFeat(id){const t=S.active;if(!pnMine(t)||t.pane.st!=='dim'||t.pane.u===S.turnN||!(FEATS[id].p>0)||RC[FEATS[id].c]!==PANES[t.pane.id].c)return;pnSet(t,'lit');t.pane.u=S.turnN;pnThread(t,id)}
// the Butcher is on his second strike: the Rose isn't looking
const pnMute=team=>!!(!PANEW.rose&&pnOn()&&S.pn&&S.pn.m&&S.pn.m===S.turnN&&team===GT.me);
// a melee hit on one of them
function pnHurt(t){const a=S.active;if(S.pn&&pnMine(a)&&foe(a.team,t.team)&&S.phase!=='event'&&['melee','saw'].includes(curW().kind)){S.pn.hit=S.turnN;if(t.hp<=0&&!t.warden)S.pn.took=Math.max(S.pn.took||0,t.h0||0)}}
// the Butcher landed one: time to decide whether to go again
const pnHit=t=>!!(pnMine(t)&&t.pane.id==='butcher'&&t.pane.st!=='broken'&&t.pane.u!==S.turnN&&t.alive&&!t.wet&&S.pn&&S.pn.hit===S.turnN&&troopers.some(o=>o.alive&&o.hp>0&&o.team===GT.foe));
const PNRET=['butcher','redhand','escape'];// offered once the shot's away: they get a few seconds to decide
const pnStay=s=>S.active&&S.active.pane&&PNRET.includes(S.active.pane.id)&&pnCan()?Math.max(s,PANEW.offer):s;
const pnLocked=(team,w)=>!!(pnOn()&&S.pn&&S.pn.m&&S.pn.m===S.turnN&&GT&&team===GT.me&&w.cat!=='Melee'&&w.cat!=='Tools');
// the Saint: true if this kneel was asked to leave the shot
function pnKneel(t){if(!PN.kneel)return false;PN.kneel=0;pnSpend(t);return true}
/* what the button can do now: '' nothing, 'go' use a lit one, 'break' break a dim one */
function pnCan(){const t=S.active;if(!pnMine(t)||!t.alive||t.hp<=0||S.esc||isCPU()||S.paused||S.ars||S.charging||S.cut||S.hook||S.jet&&!S.jet.parked||t.rope||t.haul||t.wet||t.pane.u===S.turnN)return'';
  const id=t.pane.id,st=t.pane.st,aim=S.phase==='aim'&&!S.fired,after=S.phase==='retreat',any=aim||after;if(st==='broken')return'';
  if(!(id==='butcher'?after&&pnHit(t):id==='redhand'?after&&S.pn&&S.pn.hit===S.turnN&&S.pn.took>0&&t.hp<PANEW.hand:id==='saint'?gtKneelGrave():id==='ghost'?any&&!t.gh:id==='glutton'?any&&!t.arm:id==='anchor'?any&&!t.anc:id==='diver'?any&&!t.dive:
    id==='unresting'?any&&!t.go2:id==='banner'?any&&!t.ban:id==='steeplejack'?aim&&!t.stj:id==='escape'?any&&!t.air&&pnBack(t):id==='mason'?any&&pnWall(t):id==='ferryman'?aim&&!t.air&&pnSunk()&&pnSpot(t.x,t.y,t):aim))return'';
  return st==='lit'?'go':'break'}
function pnGo(brk){const c=pnCan();if(!c||(c==='break')!==!!brk)return;const t=S.active,id=t.pane.id;S.moved=true;
  if(id==='saint'){PN.kneel=1;gtKneel();PN.kneel=0;return}
  pnSpend(t);
  if(id==='butcher'){S.pn.m=S.turnN;S.phase='aim';S.fired=false;S.locked=false;S.second=false;S.mobile=false;S.stag=false;S.shots=gtShots(curW());S.timer=PANEW.again;S.armed=true;S.camSnap=true;S.camFree=false;updWeapUI();
    texts.push({x:t.x,y:t.y-58,txt:'Again',life:1.4,col:V2.C.ruby,small:true});return}
  if(id==='ghost'){t.gh=1;texts.push({x:t.x,y:t.y-58,txt:'Gone',life:1.6,col:V2.C.cobalt,small:true});for(let i=0;i<26;i++)parts.push({k:'mote',x:t.x+rnd(-8,8),y:t.y-rnd(0,30),vx:rnd(-16,16),vy:rnd(-46,-6),life:rnd(.5,1.2),max:1.2,col:i%3?'#6f9bff':'#dfe8ff'});return}
  const say=(txt,k=PANES[id].c)=>texts.push({x:t.x,y:t.y-58,txt,life:1.6,col:V2.C[k],small:true}),mote=(x,y,n=22)=>{for(let i=0;i<n;i++)parts.push({k:'mote',x:x+rnd(-8,8),y:y-rnd(0,30),vx:rnd(-16,16),vy:rnd(-46,-6),life:rnd(.5,1.2),max:1.2,col:PNC[PANES[id].c][i%3?0:1]})};
  if(id==='redhand'){const h=Math.min(PANEW.hand,t.hp+S.pn.took)-t.hp;t.hp+=h;S.pn.took=0;say('+'+h);mote(t.x,t.y);return}
  if(id==='glutton'){t.arm=PANEW.swallow;say('Hungry');mote(t.x,t.y,14);return}
  if(id==='anchor'){t.anc=1;say('Held fast');puff(t.x-6,t.y);puff(t.x+6,t.y);sfx('thud');return}
  if(id==='steeplejack'){t.stj=1;const A=S.ammo[t.team];A.grapnel=Math.max(1,A.grapnel||0);selectWeapon('grapnel');say('Up');mote(t.x,t.y,14);return}
  if(id==='banner'){t.ban=1;say('Stand fast');for(const o of troopers)if(o!==t&&o.alive&&o.team===t.team&&pnNear(t,o)){mote(o.x,o.y,12);puff(o.x-6,o.y);puff(o.x+6,o.y)}sfx('thud');return}
  if(id==='diver'){t.dive=1;say('One breath');mote(t.x,t.y,14);return}
  if(id==='unresting'){t.go2=1;say('Not done yet');mote(t.x,t.y,14);return}
  if(id==='escape'){mote(t.x,t.y);[t.x,t.y]=[t.px,t.py];t.vx=t.vy=0;t.skid=t.knocked=false;t.fy=undefined;t.air=!isSolid(t.x,t.y+1);S.camSnap=true;S.camFree=false;mote(t.x,t.y);say('Gone');return}
  if(id==='mason'){builds.push({x:t.x+t.face*PANEW.wall.x,y:t.y-15,rot:Math.PI/2,len:PANEW.wall.len,t:0});sfx('fab');return}
  if(id==='ferryman'){const o=pnSunk(),p=pnSpot(t.x,t.y,t);if(!o||!p)return;Object.assign(o,{alive:true,kc:0,down:0,stag:false,skid:false,crouch:0,breath:0,gtRide:false,fy:undefined,hp:PANEW.ferry,x:p[0],y:p[1],vx:0,vy:0,air:false,wet:false,rope:null,haul:null,dissolve:0,rapt:0,knocked:false,blood:0,sunk:0,px:p[0],py:p[1],face:-t.face});gtBack(o);splash(o.x,o.y);mote(o.x,o.y,30);flashes.push({x:o.x,y:o.y-16,r:70,c:PNC.cyan[3],life:.5,max:.5,i:.9});sfx('pickup');voice('back',o);return}
  // the Martyr: no crater, or they'd drop through the floor they're standing on
  const was=GT_SHOT,B=PANEW.blast;PN.safe=t;GT_SHOT={d:1,r:1,k:1,effs:[],split:0,hail:false,nocarve:true};try{explode(t.x,t.y-11,B.r,B.dmg,{col:PNC.magenta[3],ring:[255,190,225]})}finally{GT_SHOT=was;PN.safe=null}}

/* ==== drawing and sound from here down: nothing below writes sim state ==== */
function pnTone(f,d,g,at=0,det=1){if(!AC||!soundOn())return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*det,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.003);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(bus());if(V2R.verb)a.connect(V2R.verb);o.start(t);o.stop(t+d+.05)}
function pnClink(){noise(.03,7600,.1,'highpass');pnTone(2637,.5,.09);pnTone(3951,.32,.05,.004);pnTone(5274*1.02,.18,.025,.008);pnTone(1318.5,.7,.03,.01)}
function pnFx(t,broke){const C=PNC[PANES[t.pane.id].c],x=t.x+t.face*PANEW.at.x,y=t.y-PANEW.at.top+PANEW.at.mid;
  if(!broke){flashes.push({x,y,r:70,c:C[3],life:.4,max:.4,i:1});pnTone(1318.5,.5,.05,0,.5);return}
  flashes.push({x,y,r:120,c:C[3],life:.55,max:.55,i:1.4});sfx('glass',400);pnTone(220,.9,.12,0,.6);shake=Math.min(12,shake+5);
  for(let i=0;i<22;i++)parts.push({k:'spark',x:x+(RR()-.5)*4,y:y+(RR()-.5)*5,vx:(RR()-.5)*230,vy:-RR()*190-10,life:.35+RR()*.6,max:.95,c:i%4?C[3]:[255,255,255]});
  buzz([18,30,46])}
/* the glass itself, on a bracket off the pack, drawn in the trooper's own frame so it leans and turns with them. Half-pixels, 7 by 14. Three states you can tell apart by
   shape and not only by colour: full and glowing, hollow, a snapped stump. The button (pnIcon) draws the same three */
const PNG=['...o...','..oHo..','..oHxo.','.oHHxo.','.oHxxo.','oHHxxxo','oHxxxdo','oHxxxdo','oxxxxdo','.oxxddo','.oxxdo.','..oxdo.','..oddo.','...oo..'],
  PNBR=['.......','.......','.......','.......','.......','.......','o.....o','o....oo','oo..oxo','.oo.odo','.oxodo.','..oxdo.','..oddo.','...oo..'];
function pnShard(g,x,y,k,C,st){const R=(a,b,c)=>{g.fillStyle=c;g.fillRect(x+a*k,y+b*k,k,k)},M=st==='broken'?PNBR:PNG,rim=C[3].map(v=>Math.round(v*.62)).join();
  for(let b=0;b<14;b++)for(let a=0;a<7;a++){const c=M[b][a];if(c==='.')continue;
    if(st==='lit')R(a,b,c==='o'?'#07090d':c==='H'?C[1]:c==='d'?C[2]:C[0]);
    else if(st==='dim')R(a,b,c==='o'?`rgb(${rim})`:c==='H'&&(M[b][a-1]==='o')?'#3a414d':'#0b0e14');
    else R(a,b,c==='o'?'#59626f':'#1b2028')}}
function pnState(t){return PN.th.some(h=>h.t===t)?'dim':t.pane.st}
const pnLive=t=>t.gh||t.arm>0||t.anc||t.dive||t.go2||t.stj||t.ban;// still working: the glass stays lit until it stops
// the white one: a chip of glass on the other shoulder, half the size
function pnChip(t){if(!t.clr||!pnOn()||t.risen)return;const x=3,y=-16,R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};ctx.save();ctx.shadowColor='transparent';const g=ctx.createRadialGradient(x+1,y+1,0,x+1,y+1,5);g.addColorStop(0,`rgba(${PNW[3]},.5)`);g.addColorStop(1,`rgba(${PNW[3]},0)`);ctx.fillStyle=g;ctx.fillRect(x-4,y-4,10,10);R(x,y,2,3,PNW[0]);R(x,y,1,1,PNW[1]);R(x+1,y+2,1,1,PNW[2]);ctx.restore()}
function pnGlass(t){if(!t.pane||!pnOn()||t.risen)return;const A=PANEW.at,C=PNC[PANES[t.pane.id].c],st=pnState(t),off=t===S.active&&PN.pop,live=pnLive(t),on=st==='lit'||live||off,x0=A.x-1.75,y0=-A.top;
  ctx.save();ctx.shadowColor='transparent';
  // the bracket
  ctx.fillStyle='#07090d';ctx.fillRect(A.x-1,y0+6.5,2,A.top-6.5-A.foot);ctx.fillStyle='#6d7684';ctx.fillRect(A.x-.5,y0+6.5,.5,A.top-7-A.foot);ctx.fillStyle='#07090d';ctx.fillRect(A.x-1.5,-A.foot-2,3,1.5);ctx.fillStyle='#8a93a1';ctx.fillRect(A.x-1,-A.foot-1.5,1.5,.5);
  if(on){const cx=A.x,cy=y0+A.mid,b=reduce?0:Math.sin(time*2.1+t.x*.05),r=off?PANEW.glow.r+4+Math.sin(time*9)*2:PANEW.glow.r+b,q=off?1:PANEW.glow.a+b*.07,g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${C[3]},${q})`);g.addColorStop(.3,`rgba(${C[3]},${q*.5})`);g.addColorStop(.65,`rgba(${C[3]},${q*.16})`);g.addColorStop(1,`rgba(${C[3]},0)`);
    ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);ctx.globalCompositeOperation='source-over'}
  pnShard(ctx,x0,y0,.5,C,on?'lit':st);ctx.restore()}
{const g=gatherLights;gatherLights=function(){const L=g();if(pnOn())for(const t of troopers)if(t.alive&&t.pane&&(pnState(t)==='lit'||pnLive(t)))L.push({x:t.x+t.face*PANEW.at.x,y:t.y-PANEW.at.top+PANEW.at.mid,r:PANEW.glow.light,c:PNC[PANES[t.pane.id].c][3],i:PANEW.glow.i*(t.gh?.4:1),h:.12});return L}}
{const d=drawTrooper;drawTrooper=function(t){if(!t.gh||!t.alive)return d(t);const k=TRA;TRA=k*(.34+.06*Math.sin(time*2.6+t.x));ctx.save();ctx.globalAlpha*=TRA;try{d(t)}finally{ctx.restore();TRA=k}}}
// how far the banner reaches: faint while it could go up, brighter while it's up
{const d=drawTrooper;drawTrooper=function(t){const up=t.ban&&t.alive&&pnOn(),may=!up&&t===S.active&&t.alive&&pnMine(t)&&t.pane.id==='banner'&&(PN.hov||PN.open>0)&&pnCan();if(up||may){const n=44,r=PANEW.banner;ctx.save();for(let i=0;i<n;i++){const a=(i+(reduce?0:time*.5))/n*6.2832;ctx.globalAlpha=(up?.6:.3)*(i%2?.5:1);ctx.fillStyle=i%4?PNC.amber[0]:PNC.amber[1];ctx.fillRect(Math.round(t.x+Math.cos(a)*r)-1,Math.round(t.y+Math.sin(a)*r)-1,2,2)}ctx.restore()}return d(t)}}
/* the relight: as the Feat's name comes apart into the Rose's glass, a thread of the same colour peels off to the trooper who did it. Clink.
   It has to be impossible to miss: nothing on screen says it in words */
function pnThread(t,id){PN.th.push({t,id,n:FEATS[id].n,w:0,u:-1})}
function pnThreads(dt){const o=PN.ov;if(!PN.th.length){if(!o.hidden)o.hidden=true;return}
  const k=2,w=Math.ceil(cw/k),h=Math.ceil(ch/k);if(o.width!==w||o.height!==h){o.width=w;o.height=h}o.hidden=false;const g=o.getContext('2d');g.clearRect(0,0,w,h);const sp=S.paused?0:dt;
  for(const T of PN.th){T.w+=sp;const f=V2R.feats.find(f=>f.n===T.n&&f.el&&!f.gone);
    if(T.u<0){if(f&&f.m!==undefined||T.w>11||T.w>.4&&!V2R.feats.some(f=>f.n===T.n&&!f.gone)){const r=f?f.el.firstChild.getBoundingClientRect():null;T.sx=r?r.left+r.width/2:cw/2;T.sy=r?r.top+r.height/2:ch*.3;T.u=0}else continue}
    T.u+=sp/PANEW.fly;const ex=(T.t.x+T.t.face*PANEW.at.x-cam.x)*scale,ey=(T.t.y-PANEW.at.top+PANEW.at.mid-cam.y)*scale,C=PNC[PANES[T.t.pane.id].c],mx=(T.sx+ex)/2+(ex<T.sx?-1:1)*-60,my=T.sy+(ey-T.sy)*.2;
    if(T.u<1&&!reduce)for(let i=0;i<30;i++){const u=T.u-i*.016;if(u<0)continue;const e=u*u*(3-2*u),a=1-e,X=a*a*T.sx+2*a*e*mx+e*e*ex,Y=a*a*T.sy+2*a*e*my+e*e*ey,s=i<2?5:i<6?4:i<13?3:i<21?2:1;g.globalAlpha=1-i/31;g.fillStyle=i<2?C[1]:C[0];g.fillRect(Math.round(X/k-s/2),Math.round(Y/k-s/2),s,s)}
    g.globalAlpha=1;
    if(T.u>=1||reduce){T.done=1;if(T.t.alive){pnClink();PN.woke=1.3;const x=T.t.x+T.t.face*PANEW.at.x,y=T.t.y-PANEW.at.top+PANEW.at.mid;flashes.push({x,y,r:64,c:C[3],life:.6,max:.6,i:.8});for(let i=0;i<18;i++)parts.push({k:'spark',x,y,vx:(RR()-.5)*90,vy:(RR()-.6)*90,life:.2+RR()*.3,max:.5,c:C[3]})}}}
  PN.th=PN.th.filter(T=>!T.done)}
/* the button: whose Pane, what state it's in, and what it will do. The first tap on Break asks, the second does it.
   (26 Dec, Jarred: the descriptions "take up a whole lot of visual real estate") It's a tag now: the glass and one or two words, what it does or, if it's dark, the Feat
   it's waiting for. The whole description opens the first time a Pane is carried in a climb, under a mouse, on a tap that can't do anything else, and when it asks */
{const b=document.createElement('button');b.type='button';b.id='paneB';b.hidden=true;b.innerHTML='<i><canvas width="7" height="14"></canvas></i><span><b></b><small></small></span>';document.body.append(b);PN.b=b;
  const ov=document.createElement('canvas');ov.id='paneFx';ov.hidden=true;document.body.append(ov);PN.ov=ov;
  const go=()=>{const c=pnCan();if(!localTurn())return;if(!c){PN.open=PN.open>0?0:PANEW.read;return}initAudio();if(c==='go'){act('pane',0);return}if(PN.sure>0){PN.sure=0;act('pane',1)}else PN.sure=PANEW.sure};
  b.addEventListener('click',e=>{e.stopPropagation();go()});b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')PN.hov=true});b.addEventListener('pointerleave',()=>{PN.hov=false});
  addEventListener('keydown',e=>{if(e.code!=='KeyV'||e.repeat||S.paused||S.phase==='title'||S.phase==='over'||KEYMAP.KeyV||flowTop()||!$('#arsenal').hidden||!$('#gtPick').hidden||!pnCan())return;e.preventDefault();go()})}
function pnIcon(b,c,st){const g=b.querySelector('canvas').getContext('2d');g.clearRect(0,0,7,14);pnShard(g,0,0,1,PNC[c],st)}
function pnPlace(){const b=PN.b,t=$(coarse?'#bArs':'#dArs').getBoundingClientRect();if(b.hidden||!t.width)return;const w=b.offsetWidth,h=b.offsetHeight,c=V2R.cb,cw_=0,fits=w+cw_<=innerWidth-20,up=cw_&&!fits?c.offsetHeight+4:0,R=t.right,x=coarse?Math.min(innerWidth-10,t.right)-w-(fits?cw_:0):R+12,y=coarse?t.top-h-8-up:t.top+(t.height-h)/2-8;b.style.transform=`translate(${Math.round(Math.max(6,x))}px,${Math.round(y)}px)`}
/* (30 Dec, Jarred: "when they're used, This should say 'Recharge: Long Short or Uphill'"). What it's waiting for in its own colour, lifted a little so the dark ones can be read */
const PNW2=c=>{const[a,b,d]=PNC[c][3];return`rgb(${[a,b,d].map(v=>Math.round(v+(255-v)*.3)).join()})`},pnWord=c=>{const a=document.createElement('s'),w=document.createElement('q');a.textContent='Recharge: ';w.textContent=glzNames(c);w.style.color=PNW2(c);return[a,w]};
function pnFrame(dt){pnThreads(dt);const b=PN.b,t=S.active,show=pnMine(t)&&t.alive&&!S.esc&&!isCPU()&&localTurn()&&!S.paused&&!S.ars&&!rose&&!GT.lift&&['aim','resolve','retreat'].includes(S.phase);PN.sure=Math.max(0,PN.sure-dt);PN.woke=Math.max(0,(PN.woke||0)-dt);
  if(!show){if(!b.hidden)b.hidden=true;PN.key='';PN.sure=0;PN.pop=false;PN.open=0;PN.hov=false;return}
  const P=PANES[t.pane.id],st=pnState(t),c=pnCan(),pop=!!(c&&P.now);if(c!=='break')PN.sure=0;if(pop&&!PN.pop){pnTone(1975.5,.5,.05);pnTone(2637,.6,.04,.09)}PN.pop=pop;
  const R={n:'Recharge: '+glzNames(P.c)},rl=st==='dim'&&PN.sure<=0&&!pop,s=st==='broken'?'Broken. The Glazier can mend it':PN.sure>0?'Break it for good? '+(coarse?'Tap again':'[V] again'):pop?P.now:P.lit,
    a=c==='go'?P.go:c==='break'?(PN.sure>0?'':P.brk):'',seen=GT.pnSeen||(GT.pnSeen={}),big=(PN.open=Math.max(0,(PN.open||0)-dt),seen[t.pane.id]||(seen[t.pane.id]=1,PN.open=PANEW.read+1.5),PN.sure>0||(PN.open>0||!!PN.hov)&&!(coarse&&!V2R.cb.hidden&&V2R.cb.classList.contains('say'))),key=[big,P.n,st,c,s,a,PN.sure>0,rl,PN.woke>0,innerWidth,innerHeight,$('#dFuse').hidden,V2R.cb.hidden,time*2|0].join('|');if(key===PN.key)return;PN.key=key;
  b.hidden=false;b.className=st+(big?'':' tag')+(c?' can':'')+(PN.sure>0?' sure':'')+(pop?' pop':'')+(PN.woke>0?' woke':'');b.setAttribute('aria-disabled',c?'false':'true');pnIcon(b,P.c,pop?'lit':st);b.style.setProperty('--pc',PNC[P.c][0]);b.style.setProperty('--pd',PNC[P.c][2]);
  b.setAttribute('aria-label',[P.n,rl?R.n:s,a].join('. '));if(!big){const u=document.createElement('u'),q=b.querySelector('small');if(rl)u.append(...pnWord(P.c));else u.textContent=st==='broken'?'Broken':P.go;b.querySelector('b').textContent='';q.replaceChildren(u);if(c==='go'&&!coarse){const e=document.createElement('em');e.textContent='[V]';q.append(e)}pnPlace();return}
  b.querySelector('b').textContent=P.n;const q=b.querySelector('small');q.replaceChildren(s);if(rl){const u=document.createElement('u');u.append(...pnWord(P.c));q.replaceChildren(u,P.lit)}else if(st==='lit'&&!pop&&PN.sure<=0){const u=document.createElement('u'),w=document.createElement('q');w.textContent='Charged';w.style.color=PNW2(P.c);u.append(w);q.prepend(u)}if(a){const em=document.createElement('em');em.textContent=a+(coarse?'':'  [V]');q.append(em)}pnPlace()}
{const r=roseFrame;roseFrame=function(dt){r(dt);pnFrame(dt)}}
/* the pause menu's list of what lights the Glass gets whatever the squad is carrying on top */
{const g=glassList;glassList=function(){g();if(!pnOn())return;const rows=troopers.filter(t=>t.team===GT.me&&t.alive&&t.pane).map(t=>{const P=PANES[t.pane.id],l=document.createElement('li'),i=document.createElement('i'),d=document.createElement('span'),b=document.createElement('b'),s=document.createElement('small');i.style.background=PNC[P.c][t.pane.st==='lit'?0:2];b.textContent=P.n+', '+t.name;s.textContent=t.pane.st==='lit'?'Charged. '+P.lit:t.pane.st==='dim'?'Recharge: '+glzNames(P.c):'Broken. The Glazier can mend it';d.append(b,s);l.append(i,d,document.createElement('em'));return l});$('#gmList').prepend(...rows)}}
