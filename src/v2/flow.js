/* ==== THE WAY IN: the walk from the title into a run, and the screens between floors ====
   1. factions, traits, unlocks  2. the screens (their own rooms, not boxes over the battle)  3. the dive into the Spire
   4. card pictures: glass is kept for Oaths, Relics and factions; Doctrines are pages, Mods come off the anvil, Arms out of a crate
   5. keyboard: arrows or WASD, Enter, Escape, everywhere. Traits are sim code (seeded, saved with the run); the rest is looks. */

/* ---- 1. factions ---- one trait each for now. Weapons are the same for everyone */
const TRAITW={sub:40,subPush:240,subRun:1.8,subSing:15,deep:5,deepMax:30,given:15,bless:50};
const TRAITS=[
  {n:'Last Stand',s:'Once a floor, a killing blow leaves a trooper on 1 health instead.'},
  {n:'Subvert',get s(){return`Once a floor, the first of the Risen you hit with the ${GT&&GT.oath==='gunner'?'Mortar':'Lancet'} fights for you on its next turn. Not the Bellwarden.`}},
  {n:'The Deep Gives',s:'The first of yours to drown on each floor is given back. Drown one of the Risen and your whole squad heals 5, up to 30 a floor.'},
  {n:'Benediction',s:'Kneeling at a grave doesn\u2019t end your turn, and they come back on 50 health.'}];
const FACLOCK=[null,{s:'Bring down the Bellwarden.'},{s:'Drown 100 of the Risen.',k:'drowned',at:100},{s:'Reach the top without losing a trooper.'}];
const facOpen=i=>i===0||FLOW.all||(relRec().fac||[]).includes(i);
const facIs=i=>relOn()&&GT.me===i;
function facEarn(i){if(GT&&GT.test||(relRec().fac||[]).includes(i))return;const o=relRec();o.fac=(o.fac||[]).concat(i);relSave(o);(GT.newFac||(GT.newFac=[])).push(i)}
function facDrown(t){if(!relOn()||t.team!==GT.foe||!(SLOWK?gtYours(t):roseMine(t,GT.me)))return;// yours only: hit, thrown or dug out by you this turn or your last, or put in the water by you whenever it was
  if(!GT.test){const o=relRec();o.drowned=(o.drowned||0)+1;relSave(o);if(o.drowned>=FACLOCK[2].at)facEarn(2)}
  if(facIs(2)&&GT.fl&&(GT.fl.deep||0)<TRAITW.deepMax){const n=Math.min(TRAITW.deep,TRAITW.deepMax-(GT.fl.deep||0));GT.fl.deep=(GT.fl.deep||0)+n;for(const o of troopers)if(o.alive&&o.hp>0&&o.team===GT.me){const h=Math.max(o.hp,Math.min(Math.max(100,o.gtMax||0),o.hp+n))-o.hp;if(h>0){o.hp+=h;facPing(o);texts.push({x:o.x,y:o.y-38,txt:'+'+h,life:1.4,col:'#a0ff46'})}}}}
// Last Stand: called with somebody's health at nothing
/* the first time your Trait does its job on a floor, it's named (27 Dec, Jarred: "when your Trait pings, it should acknowledge it"). Under the Feats' place, in your
   squad's colour, with the trooper it happened to lit up. After that the small words over their head are enough. Looks only, but for the flag */
function facPing(t){if(!GT||!GT.fl||GT.fl.ping)return;GT.fl.ping=1;let e=$('#facPing');if(!e){e=document.createElement('div');e.id='facPing';e.setAttribute('role','status');document.body.append(e)}
  e.style.setProperty('--fc',TEAM[GT.me].col);e.replaceChildren(Object.assign(document.createElement('small'),{textContent:TEAM[GT.me].name}),Object.assign(document.createElement('b'),{textContent:TRAITS[GT.me].n}));e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
  if(t){flashes.push({x:t.x,y:t.y-16,r:150,c:TEAM[GT.me].rgb,life:.8,max:.8,i:1.2});for(let i=0;i<24;i++)parts.push({k:'mote',x:t.x+(RR()-.5)*18,y:t.y-RR()*32,vx:(RR()-.5)*34,vy:-12-RR()*52,life:.6+RR()*.8,max:1.4,col:i%3?TEAM[GT.me].col:'#ffffff'})}sfx('relbell')}
/* (30 Dec, Jarred: "Last Stand shouldn't trigger from sump ticks; it gets wasted") nor on anybody in the water, whatever finished them: they'd only drown on 1 health */
function facStand(t){if(!facIs(0)||t.team!==GT.me||!GT.fl||GT.fl.stand||S.esc||t.wet||t.y>=sump-2||wAt(t.x,t.y-13))return false;GT.fl.stand=1;t.hp=1;texts.push({x:t.x,y:t.y-62,txt:'Last Stand',life:2,col:'#e6d3a0',small:true});flashes.push({x:t.x,y:t.y-14,r:70,c:TEAM[t.team].rgb,life:.4,max:.4,i:.9});facPing(t);return true}
/* Subvert (30 Dec, Jarred: "How do we limit it so it's not OP, while making it as good as Last Stand?"): once a floor, any of them but the Bellwarden. The Lancet marks the mind
   (the Mortar, for a Gunner, who hasn't got one). A gunner takes the next shot, at its own side. One that rushes goes for the nearest of them instead of you, and stays yours until it
   lands one. A Thurifer goes off in the middle of them. A Chorister sings to your squad */
function facRail(t){if(!facIs(1)||!GT.fl||GT.fl.subv||t.team!==GT.foe||t.warden||!t.gk||t.hp<=0||S.phase==='event')return;GT.fl.subv=1;t.gtSub=1;texts.push({x:t.x,y:t.y-(t.bh||BH)-32,txt:'Subverted',life:2,col:'#3ff3ff',small:true});facPing(t);for(let i=0;i<12;i++)parts.push({k:'mote',x:t.x+rnd(-8,8),y:t.y-rnd(8,34),vx:rnd(-14,14),vy:rnd(-40,-8),life:rnd(.5,1.1),max:1.1,col:'#3ff3ff'})}
const facKin=(a,o)=>o!==a&&o.alive&&o.hp>0&&o.team===a.team&&!(o.gin<1)&&!o.podded;
// the nearest of its own side: who a subverted one goes for
function facPrey(p){let b=null,bd=1e9;for(const o of troopers)if(facKin(p,o)){const d=Math.abs(o.x-p.x)+1.3*Math.abs(o.y-p.y);if(d<bd){bd=d;b=o}}return b}
function facStrike(e,a,p,t){e.st='hold';e.at=0;e.vic=null;if(!gtInReach(p,t))return;a.hit=true;e.vic=t;facHit(p,t);if(p.gk==='thurifer'){p.hp=0;killTrooper(p)}}
// what it does to them. Nobody's shot: your Relics and Oath have no part in it
function facHit(p,t){const s=S.active;S.active=null;try{hurt(t,TRAITW.sub);shove(t,p.face*TRAITW.subPush,-120)}finally{S.active=s}p.gtSub=0;sparks(t.x,t.y-12,14);sfx('clank');shake=Math.min(12,shake+5);texts.push({x:p.x,y:p.y-(p.bh||BH)-26,txt:'It turns on its own',life:1.6,col:'#3ff3ff',small:true})}
function facTurn(a){if(!a||!a.gtSub||!a.alive||risenRusher(a)||risenStill(a))return false;a.gtSub=0;const L=troopers.filter(o=>facKin(a,o)).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y)),q=L.find(o=>los(a.x,a.y-14,o.x,o.y-12))||L[0];
  if(q){a.face=Math.sign(q.x-a.x)||a.face;a.aim=clamp(Math.atan2(q.y-12-(a.y-14),Math.abs(q.x-a.x)),-1.4,1.4);tracers.push({x0:a.x+a.face*10,y0:a.y-14,x1:q.x,y1:q.y-12,life:.6,max:.6,col:[63,243,255],w:2.4});sfx('rail');facHit(a,q);S.deathCam={x:(a.x+q.x)/2,y:(a.y+q.y)/2-10,t:1.1}}
  banner(a.name,q?'Subverted. It turns on its own':'Subverted. It has nobody to shoot','#3ff3ff');S.phase='end';S.wait=1.1;S.charging=false;return true}

/* ---- 2. the screens ---- */
const FLOW={back:null,all:/(^#|&)unlock\b/.test(location.hash),last:0,cv:null,bk:''};
function flowScreen(on,back){const P=$('#gtPick');P.classList.remove('glz','hasb','wayP','clP');P.classList.toggle('scr',!!on);FLOW.back=back||null;$('#gtBuild').hidden=true;const b=$('#gtBackB');b.hidden=!back;if(on)flowBack();P.scrollTop=0}
$('#gtBackB').addEventListener('click',()=>{const f=FLOW.back;if(f)f()});
function flowStart(){const t=S.phase==='title'&&!$('#ov').hidden&&!ftCalm();flowDive(1);clearTimeout(FLOW.to);FLOW.to=setTimeout(flowFactions,t?1050:0)}
function flowOut(){$('#gtPick').hidden=true;flowDive(0);const b=$('#goAscent');if(b)b.focus({preventScroll:true})}
function flowFactions(){if(!GT)return;const o=relRec(),L=$('#gtPickL');$('#gtPickH').textContent=ARK.home==='ascent'?'Confirm your faction':'Choose your squad'/* on the Ark you chose it at the vats (Jarred) */;$('#gtPickTxt').hidden=true;
  L.replaceChildren(...TEAM.map((T,i)=>{const open=facOpen(i),b=document.createElement('button');b.type='button';b.className='go alt gtopt v2card faccard'+(open?'':' shut');b.style.setProperty('--gc',T.col);b.setAttribute('aria-disabled',String(!open));
    const pic=document.createElement('span');pic.className='v2pic';pic.setAttribute('aria-hidden','true');const w=document.createElement('i');w.className='fwin';w.style.setProperty('--i',i);pic.append(w);if(!open)pic.append(flowLock());
    const n=document.createElement('b');n.className='gtn';n.textContent=T.name;const d=document.createElement('span');d.className='fdesc';
    const row=(k,v,x)=>{const p=document.createElement('span'),a=document.createElement('b'),e=document.createElement('small');e.textContent=k;a.textContent=v;p.append(e,a,document.createTextNode(x));return p};
    if(open)d.append(row('Trait',TRAITS[i].n,TRAITS[i].s),row('Miracle',MIR[i].name,MIR[i].desc));else{const K=FACLOCK[i],p=row('Locked','',K.s+(K.k?` ${Math.min(K.at,o[K.k]||0)} so far.`:''));d.append(p,row('Miracle',MIR[i].name,MIR[i].desc))}
    b.append(pic,n,d);b.addEventListener('click',()=>{if(!facOpen(i)){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx('clink');return}FLOW.last=i;GT.me=i;GT.foe=(i+2)%4;flowOath()});return b}));
  $('#gtPick').classList.remove('crate');$('#gtPick').hidden=false;flowScreen(1,flowOut);const f=L.children[facOpen(FLOW.last)?FLOW.last:0];if(f)f.focus({preventScroll:true})}
function flowOath(){GT.oath=null;const offer=GT.offer||(GT.offer=gtOathOffer());gtChoose('Take an Oath','',offer,gtFloor);flowScreen(1,flowFactions)}
/* a run ends: back through the front door, so nothing of the last battle is left running underneath */
function flowAgain(){climbClear();quitToTitle();gtStart()}

/* the room behind the cards: a chapel at the foot of the Spire, painted once per size. Glass takes your squad's colour */
function flowBack(){const w=innerWidth,h=innerHeight,k=Math.max(2,Math.round(h/300)),W=Math.ceil(w/k),H=Math.ceil(h/k),fac=GT?GT.me:0,fl=GT?GT.floor:1,road=!!document.querySelector('#gtPickL .gtwin'),key=[W,H,fac,fl,road].join();const cv=$('#gtBackCv');cv.style.width=W*k+'px';cv.style.height=H*k+'px';if(FLOW.bk===key)return;FLOW.bk=key;
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),e=mk(W,H),q=e.getContext('2d'),rnd=ftRnd(41+fl),fy=Math.round(H*.84),cx=W>>1;const P={o:'#04050a',a:'#070a12',b:'#0b101b',c:'#111827',d:'#192236',e:'#26324b',r:'#3d4c6d'};
  ftR(g,P.a,0,0,W,H);ftBlocks(g,0,0,W,fy,rnd,P.o,P);
  const bay=Math.max(74,Math.round(H*.36)),n=Math.ceil(W/bay/2)+1,cols=road?['#1a2134','#1a2134','#1a2134','#1a2134']:[TEAM[fac].col,V2.C.cobalt,TEAM[fac].col,V2.C.amber];
  for(let i=-n;i<=n;i++){const x=cx+i*bay,far=Math.abs(i),lit=road?.05:far===0?.5:Math.max(.12,.42-.09*far),aw=Math.round(bay*.52),ay=Math.round(H*.12);
    ftLan(g,P.o,x-aw/2-5,ay-7,aw+10,fy-ay-H*.16);ftLan(g,P.c,x-aw/2-4,ay-6,aw+8,fy-ay-H*.16);ftLan(g,P.e,x-aw/2-4,ay-6,aw+8,2);
    if(road&&!i)continue;/* the road screen hangs its own window here */const gw=Math.round(aw*.4),gh=Math.round((fy-ay)*.55);for(const s of[-1,1])ftGlass(g,[g,q],Math.round(x+s*(gw/2+2)-gw/2),ay+Math.round(aw*.52),gw,gh,cols[(i+8)%4],lit,{fr:P.d});
    ftRose(g,[g,q],x,ay+Math.round(aw*.38),Math.round(aw*.15),road?cols.slice(1):[cols[(i+8)%4],V2.C.amber,V2.C.opal],lit,6)}
  for(let i=-n;i<=n+1;i++){const x=Math.round(cx+(i-.5)*bay);ftPier(g,x,0,fy,11,[Math.round(H*.08),Math.round(fy-H*.1)],P);
    for(let r=0;r<bay*.5;r++){const y=Math.round(H*.02+Math.pow(r/(bay*.5),2)*H*.09);ftR(g,P.o,x+r,y-2,1,6);ftR(g,P.d,x+r,y-1,1,3);ftR(g,P.o,x-r,y-2,1,6);ftR(g,P.c,x-r,y-1,1,3)}}
  // floor: flags, then the windows lying in the wet
  ftR(g,P.o,0,fy-1,W,H);for(let y=fy,r=0;y<H;r++){const t=3+r*3;ftR(g,r%2?P.b:P.a,0,y,W,t);ftR(g,P.d,0,y,W,1);const s=26+r*13;for(let x=(cx%s)-s+(r%2?s/2:0);x<W;x+=s)ftR(g,P.o,x|0,y,1,t);y+=t}
  g.save();g.globalAlpha=.34;g.globalCompositeOperation='lighter';for(let y=0;y<H-fy;y++){const o=Math.round(Math.sin(y*1.7)*(1+y*.05));g.drawImage(e,0,Math.max(0,fy-6-y*4),W,1,o,fy+y,W,1)}g.restore();
  // the glow off the glass, blocky, and candles along the step
  {const a=mk(Math.ceil(W/10),Math.ceil(H/10)),z=a.getContext('2d');z.drawImage(e,0,0,a.width,a.height);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.imageSmoothingEnabled=true;g.drawImage(a,0,0,W,H);g.restore()}
  for(let i=0;i<Math.round(W/13);i++){const x=rnd()*W|0;if(Math.abs(x-cx)<W*.1)continue;const t=2+rnd()*7|0;ftR(g,'#b8ae98',x,fy-t,2,t);ftR(g,'#6f6654',x+1,fy-t,1,t);ftR(g,'#ffb21e',x,fy-t-3,2,2);ftR(g,'#fff0c0',x,fy-t-2,1,1);ftR(g,'rgba(255,150,40,.10)',x-4,fy-t-7,10,9)}
  // dark toward the edges and behind the cards, in four flat steps
  for(let i=0;i<4;i++){g.fillStyle='rgba(4,5,10,.13)';g.fillRect(0,0,W*(.05+i*.05)|0,H);g.fillRect(W-(W*(.05+i*.05)|0),0,W,H);g.fillRect(0,0,W,H*(.03+i*.03)|0)}
  g.fillStyle='rgba(4,5,10,.38)';g.fillRect(0,0,W,H)}
addEventListener('resize',()=>{if(!$('#gtPick').hidden&&$('#gtPick').classList.contains('scr'))flowBack()});

/* ---- 3. the dive: the menu drops away and the view runs in through the rose window, pixels and all ---- */
function flowDive(on){const ov=$('#ov'),cv=$('#ftCv');if(!cv)return;ov.classList.toggle('dive',!!on);if(on&&FT.S){cv.style.transformOrigin=`${FT.S.scx*FT.k}px ${(FT.S.doorY||FT.S.hz-80)*FT.k}px`;if(S.phase==='title'&&!ov.hidden){initAudio();sfx('assemble')}}}

/* ---- 4. card pictures ---- */
const flowInk=(m,c)=>ftTint(m,c);
// put a one-colour mark down with a hard edge round it
function flowMark(g,m,x,y,col,edge){if(edge){const k=ftTint(m,edge);for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])g.drawImage(k,x+a,y+b)}g.drawImage(ftTint(m,col),x,y)}
const flowGlyph=(o,s)=>ftMask(ftG(o.id)||ftG(o.kind)||ftG('mod'),s);
function flowPic(o,w,h){return({doc:flowPage,mod:flowAnvil,arms:flowCrate,wrath:flowCrate,rites:flowCloth,med:flowCloth,relic:o.relic?flowRelic:null}[o.kind]||v2Win)(o,w,h)}
// a Doctrine: a leaf out of a book, one painted square and a few lines of hand
function flowPage(o,w,h){const c=mk(w,h),g=c.getContext('2d'),big=w>70,col=FT_IDC[o.id]||FT_KC.doc,R=(k,x,y,W=1,H=1)=>ftR(g,k,x,y,W,H),rnd=ftRnd(7+(o.id||'x').length*31+(o.id||'x').charCodeAt(0));const x0=big?6:2,x1=w-(big?6:2),y0=big?4:1,y1=h-(big?4:1);
  for(let y=y0;y<y1;y++){const a=v2h(y>>1,3)*2|0,b=v2h(y>>1,9)*2|0;R('#04050a',x0-1+a,y,x1-x0+2-a-b);R('#c3ad80',x0+a,y,x1-x0-a-b);R('#dfcea4',x0+a,y,2);R('#8f7a52',x1-b-2,y,2)}
  R('#ecdfba',x0+2,y0+1,x1-x0-5);R('#8f7a52',x0+2,y1-2,x1-x0-5);for(let i=0;i<(big?26:9);i++)R(i%3?'#b59e70':'#a68f62',x0+4+rnd()*(x1-x0-9)|0,y0+4+rnd()*(y1-y0-9)|0,1+rnd()*4|0,1);
  const s=big?64:30,X=(w-s)>>1,Y=y0+(big?9:5);R('#3a1a1c',X-2,Y-2,s+4,s+4);R('#d9a53a',X-1,Y-1,s+2,s+2);R('#f4d98a',X-1,Y-1,s+2,1);const T=t=>ftMix('#0a0c14',col,t);R(T(.75),X+1,Y+1,s-2,s-2);
  for(let y=1;y<s-1;y++)for(let x=1;x<s-1;x++){const q=big?8:6;if((x+y)%q===0||(x-y+99*q)%q===0)R(T(.52),X+x,Y+y)}if(big)for(const[a,b]of[[2,2],[s-6,2],[2,s-6],[s-6,s-6]]){R('#d9a53a',X+a,Y+b,4,4);R('#f7e6a8',X+a,Y+b,2,2)}
  const m=flowGlyph(o,big?50:25);flowMark(g,m,X+(s-m.width>>1),Y+(s-m.height>>1),'#f7eccb','#1a1016');
  let y=Y+s+(big?10:5);R('#a31b36',X,y-1,big?9:5,big?11:6);R('#c3ad80',X+(big?3:2),y+1,big?3:1,big?3:2);for(let r=0;y<y1-(big?7:3);r++,y+=big?6:4){let x=X+(r<2?(big?13:7):0);while(x<X+s-3){const n=2+rnd()*(big?9:5)|0;R(r===3?'#8e2436':'#4a3626',x,y,Math.min(n,X+s-x),big?2:1);x+=n+2}}
  return c}
// a found weapon as the game's own buttons draw it (PUNCH_ART), for the front of its crate
function flowPunch(id){const A=typeof PUNCH_ART!=='undefined'&&PUNCH_ART[id];if(!A)return null;let x0=99,x1=-1,y0=99,y1=-1;A.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]!=='.'){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}});if(x1<0)return null;
  const w=x1-x0+1,h=y1-y0+1,at=(x,y)=>{const r=A[y+y0];return x<0||y<0||x>=w||y>=h?'.':r&&r[x+x0]||'.'},m=mk(w,h),q=m.getContext('2d');for(let y=0;y<h;y++)for(let x=0;x<w;x++)if('#o'.includes(at(x,y)))ftR(q,'#fff',x,y);return m}
// a Mod goes on one of three things, so the plate says which in the plainest shape there is: a bazooka, a grenade, a rifle (27 Dec, Jarred: "idiot-proof").
// Not the arsenal's pictures. [x,y,w,h], solid then the seams cut into it. Two sizes, each drawn for itself
const GTSH={
  mortar:[[68,24,[[8,5,44,8],[4,4,4,10],[0,2,4,14],[52,3,3,12],[55,2,4,14],[59,4,4,10],[63,6,3,6],[66,8,2,2],[35,0,8,2],[38,2,3,3],[14,13,9,2],[27,13,4,10],[26,21,5,3],[41,13,4,9],[40,20,5,3],[31,14,5,1],[35,14,1,4],[31,17,5,1]],[[15,5,1,8],[47,5,1,8],[58,3,1,12]]],
          [34,13,[[4,3,22,4],[2,2,2,6],[0,1,2,8],[26,2,2,6],[28,1,2,8],[30,2,2,6],[32,4,2,2],[17,0,5,1],[19,1,1,2],[13,7,2,6],[20,7,2,5]],[[8,3,1,4]]]],
  frag:[[28,33,[[9,9,12,2],[7,11,16,2],[5,13,20,3],[4,16,22,10],[5,26,20,3],[7,29,16,2],[10,31,10,2],[11,4,8,5],[9,2,12,3],[19,1,6,2],[23,3,3,3],[25,6,3,12],[2,0,5,1],[1,1,1,1],[7,1,1,1],[0,2,1,4],[8,2,1,1],[1,6,1,1],[2,7,5,1],[7,6,1,1],[8,4,1,2]],[[10,11,1,20],[15,10,1,22],[20,11,1,20],[5,15,20,1],[4,20,22,1],[4,25,22,1]]],
        [16,20,[[5,6,7,1],[3,7,11,2],[2,9,13,7],[3,16,11,2],[5,18,7,1],[6,3,5,3],[5,1,7,2],[11,0,3,1],[13,1,2,2],[14,3,2,6],[1,0,2,1],[0,1,1,2],[3,1,1,2],[1,3,2,1]],[[6,8,1,10],[10,8,1,10],[2,10,13,1],[2,14,13,1]]]],
  rail:[[74,23,[[48,8,22,3],[68,7,6,5],[35,7,15,6],[19,7,17,8],[24,0,18,5],[21,1,3,3],[42,1,3,3],[27,5,3,2],[36,5,3,2],[12,8,8,5],[0,7,13,9],[0,16,10,2],[0,18,6,1],[20,15,5,3],[19,18,5,3],[18,20,5,3],[25,15,1,3],[25,18,5,1],[29,15,1,3],[32,15,6,6],[33,21,6,2]],[[35,8,1,6],[5,9,1,8],[40,10,8,1]]],
        [38,12,[[25,4,11,1],[35,3,3,3],[18,3,8,4],[10,3,9,4],[12,0,9,2],[14,2,1,1],[19,2,1,1],[6,4,4,3],[0,3,7,5],[0,8,4,1],[10,7,3,2],[9,9,3,3],[17,7,3,4]],[[18,4,1,3]]]]};
function flowStamp(id,big){const D=GTSH[id];if(!D)return null;const[w,h,A,B]=D[big?0:1],m=mk(w,h),q=m.getContext('2d'),c=mk(w,h+1),g=c.getContext('2d');for(const a of A)ftR(q,'#fff',...a);for(const a of B)q.clearRect(...a);g.drawImage(ftTint(m,FI.e),0,1);g.drawImage(ftTint(m,'#04050a'),0,0);return c}
// a Mod: a plate hung over the anvil, the mark still hot in it, the weapon it goes on stamped below
function flowAnvil(o,w,h){const c=mk(w,h),g=c.getContext('2d'),big=w>70,col=FT_RC[o.rar]||'#8f9a94',hot=o.rar==='Common'?'#ffb46a':ftMix(col,'#ffffff',.35),R=(k,x,y,W=1,H=1)=>ftR(g,k,x,y,W,H),y0=big?14:5;
  for(const x of[Math.round(w*.24),Math.round(w*.76)])for(let y=0;y<y0+2;y+=4){R(FI.o,x-2,y,5,4);R(FI.e,x-1,y,1,3);R(FI.d,x+1,y,1,3);R(FI.r,x,y+3,1,2)}
  const cut=big?7:4,px=(k,i)=>{for(let y=y0+i;y<h-i;y++){const e=Math.max(0,cut-Math.min(y-y0-i,h-i-1-y));R(k,i+e,y,w-(i+e)*2)}};px(FI.o,0);px(FI.r,1);px(FI.d,2);px(FI.c,big?4:3);
  R(FI.R,cut+2,y0+1,w-cut*2-4);R(FI.a,cut+2,h-2,w-cut*2-4);for(const[x,y]of[[5,y0+7],[w-8,y0+7],[5,h-11],[w-8,h-11]])if(big)fiRivet((k,a,b,W,H)=>R(k,a,b,W,H),x,y);
  const m=flowGlyph(o,big?50:25),st=o.weapon&&flowStamp(o.weapon,big),hy=o.weapon?Math.round((h-y0)*(big||!st?.36:.3)):Math.round((h-y0)*.5),x=(w-m.width)>>1,y=y0+hy-(m.height>>1);
  // the heat round the mark, in three steps, then the mark itself: dark lip, colour, white core
  for(const[r,k]of[[big?7:4,.16],[big?4:2,.3],[2,.55]]){const t=ftTint(m,ftMix(FI.c,col,k));for(let a=-r;a<=r;a+=Math.max(1,r>>1))for(let b=-r;b<=r;b+=Math.max(1,r>>1))if(a*a+b*b<=r*r+1)g.drawImage(t,x+a,y+b)}
  flowMark(g,m,x,y,hot,'#170b08');{const t=ftTint(m,'#fffbe8'),q=t.getContext('2d');q.globalCompositeOperation='destination-in';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])q.drawImage(m,a,b);if(big)for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]])q.drawImage(m,a,b);g.drawImage(t,x,y)}
  if(o.weapon){const ic=ftIcon(o.weapon,o.again),s=big?36:16,sy=y0+Math.round((h-y0)*(big||!st?.69:.56));R(FI.o,cut+3,sy-2,w-cut*2-6);R(FI.e,cut+3,sy-1,w-cut*2-6);if(st)g.drawImage(st,(w-st.width)>>1,sy+Math.round((h-sy-st.height)/2)-(big?1:0));else if(ic){const k=ftMask(ic,s),X=(w-s)>>1,Y=sy+Math.round((h-sy-s)/2)-1;g.drawImage(ftTint(k,FI.e),X,Y+1);g.drawImage(ftTint(k,FI.o),X,Y)}}
  if(big)for(let i=0;i<14;i++){const a=v2h(i,5),b=v2h(i,8);R(i%3?hot:'#fff0c0',8+a*(w-16)|0,y0+10+b*(h-y0-24)|0,1+(i%4===0),1)}
  return c}
const ftBig=(m,k)=>{const c=mk(m.width*k,m.height*k),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(m,0,0,c.width,c.height);return c};
// Arms and Wrath: the crate itself with its lid up
function flowCrate(o,w,h){const c=mk(w,h),g=c.getContext('2d'),big=w>70,wr=o.kind==='wrath',lit=wr?'#ff4a5a':'#ffc46a',R=(k,x,y,W=1,H=1)=>ftR(g,k,x,y,W,H),W3=['#241a14','#3d2c20','#55402d','#73583c','#94754f'],top=Math.round(h*(big?.34:.36)),b=big?5:3;
  // light coming up out of it
  for(let i=0;i<4;i++){const y=top-i*(big?9:4)-1,k=[.7,.42,.24,.12][i];g.globalAlpha=k;for(let r=0;r<(big?10:5);r++){const q=(i*(big?10:5)+r)*.55;R(lit,b+4+q,y-r,w-b*2-8-q*2)}}g.globalAlpha=1;
  // the lid, thrown back
  const ly=big?6:2;for(let r=0;r<(big?20:10);r++){const q=Math.round((big?20:10)-r)*.3;R(FI.o,b-2+q,ly+r,w-(b-2+q)*2);R(r%(big?7:4)===0?W3[0]:W3[1],b-1+q,ly+r,w-(b-1+q)*2)}R(FI.e,b+3,ly,w-b*2-6,big?3:1);R(FI.r,b+3,ly,w-b*2-6);
  // the box
  R(FI.o,b-2,top-1,w-b*2+4,h-top+1);const bh=h-top-2,pl=big?14:7;for(let y=0;y<bh;y++){const j=y%pl,k=j===0?W3[0]:j===1?W3[4]:v2h(y/pl|0,4)<.5?W3[2]:W3[3];R(k,b-1,top+y,w-b*2+2)}
  for(let i=0;i<(big?22:6);i++){const y=top+3+v2h(i,1)*(bh-6)|0;R(W3[1],b+3+v2h(i,2)*(w-b*2-18)|0,y,3+v2h(i,6)*9|0,1)}
  const sw=big?9:4;for(const x of[b-1,w-b+1-sw]){R(FI.o,x-1,top,sw+2,bh);R(FI.d,x,top,sw,bh);R(FI.e,x,top,1,bh);R(FI.a,x+sw-1,top,1,bh);if(big)for(let y=top+5;y<h-6;y+=18)fiRivet((k,a,q,W,H)=>R(k,a,q,W,H),x+3,y)}
  R(FI.o,b-2,top-1,w-b*2+4,big?6:3);R(FI.e,b-1,top,w-b*2+2,big?4:2);R(FI.R,b-1,top,w-b*2+2);
  // stencilled on the front
  const ic=o.weapon&&ftIcon(o.weapon,o.again),s=Math.round(w*(big?.56:.6)),sp=o.weapon&&flowPunch(o.weapon),m=sp?ftBig(sp,big?2:1):ic?ftMask(ic,s):flowGlyph(o,big?50:25),X=(w-m.width)>>1,Y=top+Math.round((bh-m.height)/2)+(big?2:1);g.drawImage(ftTint(m,W3[0]),X,Y+1);const st=ftTint(m,wr?'#ff8a86':'#f1e2bd'),q=st.getContext('2d');q.globalCompositeOperation='destination-out';q.fillStyle='#000';for(let y=(top-Y)%pl+pl*3;y>-pl;y-=pl)q.fillRect(0,y,m.width,2);g.drawImage(st,X,Y);
  if(wr){R('#5d0f1c',(w>>1)-(big?9:4),top-(big?3:2),big?18:8,big?11:6);R('#c4203f',(w>>1)-(big?8:3),top-(big?2:1),big?16:6,big?9:4);R('#ff8a94',(w>>1)-(big?8:3),top-(big?2:1),big?16:6)}
  return c}
// Rites: an altar cloth on its rail, the mark sewn into it, a candle either side
function flowCloth(o,w,h){const c=mk(w,h),g=c.getContext('2d'),big=w>70,R=(k,x,y,W=1,H=1)=>ftR(g,k,x,y,W,H),x0=big?15:7,x1=w-x0,y0=big?12:5,y1=h-(big?12:5);R(FI.o,3,y0-4,w-6,big?6:4);R(FI.e,4,y0-3,w-8,big?4:2);R(FI.R,4,y0-3,w-8);
  for(let x=x0;x<x1;x++){const f=Math.sin((x-x0)*.42)*.5+.5,L=y1-Math.round(Math.abs(Math.sin((x-x0)*.21))*(big?5:2)),k=f>.72?'#e9e3d0':f>.35?'#cfc8b2':f>.12?'#aaa28b':'#7f7863';R(k,x,y0,1,L-y0);R('#0c1512',x,L,1,1);if((x-x0)%3!==2)R(f>.4?'#d9a53a':'#9a6f22',x,L+1,1,big?5:2)}
  R('#04050a',x0-1,y0,1,y1-y0-2);R('#04050a',x1,y0,1,y1-y0-2);for(const y of[y0+(big?8:4),y1-(big?16:8)]){R('#1f5b3c',x0,y,x1-x0,big?5:2);R('#2f9a5e',x0,y,x1-x0,big?2:1);R('#d9a53a',x0,y-1,x1-x0)}
  const m=flowGlyph(o,big?50:25),X=(w-m.width)>>1,Y=Math.round((y0+y1-m.height)/2)-(big?2:1);g.drawImage(ftTint(m,'#8a5f1e'),X+1,Y+1);flowMark(g,m,X,Y,'#1f6b46','#d9a53a');
  for(const x of[big?6:2,w-(big?9:4)]){const t=big?38:18,y=y1-t+(big?6:3);R('#04050a',x-1,y-1,big?5:3,t+2);R('#d8cfb8',x,y,big?3:1,t);if(big)R('#8f866f',x+2,y,1,t);R('#ffb21e',x,y-(big?7:4),big?3:1,big?6:3);R('#fff3cf',x+(big?1:0),y-(big?4:2),1,big?3:1);g.globalAlpha=.16;R('#ff9a30',x-(big?6:3),y-(big?13:7),big?15:8,big?17:9);g.globalAlpha=1}
  return c}
// the padlock on a squad's window you haven't earned. The windows themselves are painted: .fwin in front.css
function flowLock(){const c=mk(16,20),g=c.getContext('2d'),x=1,y=8,z=14;ftR(g,FI.o,x-1,y-1,z+2,z-1);ftR(g,'#c9922a',x,y,z,z-3);ftR(g,'#f0c766',x,y,z,1);ftR(g,FI.o,x+z/2-1,y+3,2,5);for(const a of[x+2,x+z-4])ftR(g,FI.r,a,y-6,2,6);ftR(g,FI.r,x+2,y-7,z-4,2);c.className='flock';return c}
setTimeout(()=>{new Image().src='assets/glass/factions-1.webp'},1500);// there before anybody opens a screen that shows them

/* ---- 5. keyboard ---- arrows or WASD move between buttons by where they are on screen; the pointer and the keys share one highlight */
function flowTop(){const L=[...document.querySelectorAll('.modal')].filter(m=>m.id!=='ov'&&!m.hidden&&m.getClientRects().length);return L.pop()||(!$('#end').hidden?$('#end'):null)}
const flowBtns=m=>[...m.querySelectorAll('button,a[href],select,input[type=range],summary')].filter(b=>!b.disabled&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');
addEventListener('keydown',e=>{const m=flowTop();if(!m||$('#winBig')||m.id==='arsenal'||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement,typing=a&&(/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='range'||a.isContentEditable);if(typing&&e.code!=='Escape')return;
  if(m.querySelector('.kslot.on'))return;// waiting for a key to bind
  const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[e.code];
  if(e.code==='Escape'){const b=m.id==='gtPick'?FLOW.back?$('#gtBackB'):null:m.matches('#relM,.arkm')&&!$('#gtPick').hidden?m.querySelector('.ahead button'):null;/* his wall, over the Armoury */if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}return}
  if(!D)return;if(a&&a.type==='range'&&D[0])return;const L=flowBtns(m);if(!L.length)return;e.preventDefault();e.stopImmediatePropagation();document.body.classList.add('kb');
  if(!L.includes(a)){L[0].focus();return}const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=null,bs=1e9;
  for(const b of L){if(b===a)continue;const q=b.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,f=D[0]?(D[0]>0?q.left-r.right+8:r.left-q.right+8):(D[1]>0?q.top-r.bottom+8:r.top-q.bottom+8);if(f<0)continue;
    const side=D[0]?Math.max(0,Math.max(q.top-r.bottom,r.top-q.bottom)):Math.max(0,Math.max(q.left-r.right,r.left-q.right)),s=f+side*3+Math.abs(D[0]?y-cy:x-cx)*.35;if(s<bs){bs=s;best=b}}
  if(best){best.focus();best.scrollIntoView({block:'nearest'})}},true);
addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;document.body.classList.remove('kb');const b=e.target.closest&&e.target.closest('#gtPick button,#end .btns button,#pause button,#trainM button');if(b&&!b.disabled&&document.activeElement!==b)b.focus({preventScroll:true})});

/* ---- what you got, this time ---- (26 Dec, Jarred: every reward, crate and Oath; "I don't want it like a poker machine. No spinning... Maybe a flip over a card")
   Anything the climb offers you is dealt face down, one after another, and turned over left to right. A tap or a key turns them all at once, and never picks one:
   the quarter second after counts as the same tap. Seconds. */
const DEAL={in:.34,slide:.26,gap:.11,wait:.2,turn:.34,half:.13,calm:.25};
// in the middle of a fight nobody wants to wait: all down together, then flipflipflip (27 Dec, Jarred). About .7 s for three
const DEALQ={in:.02,slide:.15,gap:.03,wait:.05,turn:.085,half:.09,calm:.25};
function dealBack(b){const s=document.createElement('span'),c=document.createElement('canvas');s.className='cback';s.setAttribute('aria-hidden','true');c.width=c.height=44;rosePaint(c,[],null,false);s.append(c);b.append(s);return s}
function flowDeal(sel='.gtopt.v2card',key){if(FLOW.deal)FLOW.deal.end();const L=$('#gtPickL'),B=[...L.querySelectorAll(sel)];if(!B.length||ftCalm()||!B[0].animate)return;
  if(key){const S_=FLOW.dealt||(FLOW.dealt=new WeakSet());if(S_.has(key))return;S_.add(key)}// coming back to the same offer isn't a new one
  const D=$('#gtPick').classList.contains('scr')?DEAL:DEALQ,in_=D.in,t0=in_+D.slide+(B.length-1)*D.gap+D.wait;let left=B.length;if(L.contains(document.activeElement))document.activeElement.blur();
  const R=FLOW.deal={B,end(){for(const r of rows)r.up()}},rows=B.map((b,i)=>{const back=dealBack(b),w=b.offsetWidth>b.offsetHeight*1.3?'scaleY':'scaleX',A=[],an=(k,o)=>{const a=b.animate(k,o);A.push(a);return a};b.classList.add('facedown');b.setAttribute('aria-busy','true');
    an([{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],{duration:D.slide*1000,delay:(in_+i*D.gap)*1000,fill:'backwards',easing:'cubic-bezier(.2,.7,.3,1)'});
    const show=()=>{back.remove();b.classList.remove('facedown');b.removeAttribute('aria-busy')};
    const r={done:0,up(){if(r.done)return;r.done=1;for(const a of A)a.cancel();show();if(--left<=0){if(FLOW.deal===R)FLOW.deal=null;FLOW.dealAt=performance.now();if(b.isConnected&&!$('#gtPick').hidden&&!L.contains(document.activeElement)&&!(coarse&&sel==='.gcard')){const f=B.find(x=>!x.disabled&&x.matches(sel==='.gcard'?'.can:not(.short)':'*'))||B[0];f.focus({preventScroll:true})}}}};
    an([{transform:'none'},{transform:w+'(0)'}],{duration:D.half*1000,delay:(t0+i*D.turn)*1000,fill:'forwards',easing:'ease-in'}).onfinish=()=>{if(r.done)return;show();noise(.05,1500,.07);tone(150,78,.12,.12);an([{transform:w+'(0)',filter:'brightness(1.9)'},{transform:'none',filter:'none'}],{duration:D.half*1300,fill:'both',easing:'ease-out'}).onfinish=()=>r.up()};return r});
  setTimeout(()=>{if(FLOW.deal===R)R.end()},(t0+B.length*D.turn+1.5)*1000)}
// true if this press was only for turning the cards over
function dealTap(e){if(!e.isTrusted||e.target.closest&&e.target.closest('.gmore'))return false;const R=FLOW.deal,up=!$('#gtPick').hidden;if(R){if(!up||!R.B[0].isConnected){R.end();return false}e.preventDefault();e.stopImmediatePropagation();R.end();return true}
  if(up&&performance.now()-(FLOW.dealAt||-9e9)<DEAL.calm*1000){e.preventDefault();e.stopImmediatePropagation();return true}return false}
$('#gtPick').addEventListener('click',dealTap,true);
addEventListener('keydown',e=>{if(['Enter','Space','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab'].includes(e.code))dealTap(e)},true);

/* ---- your build ---- (27 Dec, Jarred: "a way to see my build. I want to know I'm choosing well") under any choice in a climb. Open or shut, it stays how you left it */
function flowBuild(on){const E=$('#gtBuild'),L=gtList;E.hidden=true;if(!GT||!GT.mods)return;const row=[];if(GT.oath)row.push([GT_OATHS[GT.oath].name,GT_OATHS[GT.oath].sub]);for(const d of GT.docs||[])row.push([GT_DOCS[d].name,GT_DOCS[d].sub]);
  for(const n in GT.panes||{})if((GT.roster||troopers.filter(t=>t.alive&&t.team===GT.me)).some(r=>r.name===n))row.push([PANES[GT.panes[n].id].n+', '+n,PANES[GT.panes[n].id].lit]);
  for(const n in GT.clear||{})if((GT.roster||troopers.filter(t=>t.alive&&t.team===GT.me)).some(r=>r.name===n))row.push(['White Pane, '+n,'Takes the next hit, then it\u2019s gone']);
  const rels=(GT.relics||[]).filter(k=>RELICS[k]);if(!rels.length&&!row.length&&!Object.keys(GT_MODS).some(k=>L(k).length))return;
  const box=glzEl('div','bb'),guns=glzEl('div','bguns'),btn=glzEl('button','','Your build');btn.type='button';
  for(const st in GT_MODS){const d=glzEl('div','bgun'+(on===st?' on':''));d.dataset.w=st;d.append(glzEl('b','',WP[st].name));for(let i=0;i<gtSock(st);i++){const m=L(st)[i],q=glzEl('div','bmod'+(m?'':' no'));if(m){const M=GT_MODS[st][m.id],T=GT_TIERS[m.tier];q.style.setProperty('--g',m.tier?T.c:'#fff3d2');q.append(glzEl('b','',M.name+(m.tier?' \u00b7 '+T.n:'')),glzEl('small','',(GT_BRIEF[m.id]||M.sub)(M.v[m.tier])))}else q.append(glzEl('span','','Empty socket'));d.append(q)}guns.append(d)}
  box.append(guns);
  /* (28 Dec, Jarred: "let's have relics with a little relic icon... Rather than cluttering the list") the things themselves in a row; the one you're on says what it does */
  if(rels.length){const r=glzEl('div','brel'),say=glzEl('p','brs');say.setAttribute('aria-live','polite');const on=k=>{if(FLOW.rel===k&&say.textContent&&on.tap){FLOW.rel='';say.textContent='';}else{FLOW.rel=k;say.replaceChildren(glzEl('b','',RELICS[k].n),' '+gtTxt(RELICS[k].s))}on.tap=0;for(const e of r.children)e.setAttribute('aria-pressed',String(e.dataset.k===FLOW.rel))};
    for(const k of rels){const b=glzEl('button');b.type='button';b.dataset.k=k;b.setAttribute('aria-label',RELICS[k].n);b.setAttribute('aria-pressed','false');b.append(relIcon(k,2));b.addEventListener('click',()=>{on.tap=coarse?1:0;on(k)});b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){on.tap=0;on(k)}});b.addEventListener('focus',()=>{if(!coarse)on(k)});r.append(b)}box.append(r,say);{const k=rels.includes(FLOW.rel)?FLOW.rel:rels[0];FLOW.rel='';on(k)}}if(row.length){const b=glzEl('div','brow');for(const[n,s]of row){const q=glzEl('span');q.append(glzEl('b','',n),glzEl('small','',gtTxt(s)));b.append(q)}box.append(b)}
  if(FLOW.bo===undefined)FLOW.bo=false;const set=()=>{E.classList.toggle('open',FLOW.bo);btn.setAttribute('aria-expanded',String(!!FLOW.bo))};btn.addEventListener('click',()=>{FLOW.bo=!FLOW.bo;set();if(FLOW.bo)E.scrollIntoView({block:'nearest'})});set();E.replaceChildren(btn,box);E.hidden=false;$('#gtPick').classList.add('hasb')}
// the weapon a Mod would go on is picked out while you're on its card
$('#gtPickL').addEventListener('focusin',e=>{const b=e.target.closest('.gtopt'),w=b&&b.dataset.on;for(const d of $('#gtBuild').querySelectorAll('.bgun'))d.classList.toggle('on',!!w&&d.dataset.w===w)});
