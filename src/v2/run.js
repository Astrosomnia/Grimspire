/* ==== THE RUN: relics, deeds, the Reliquary ====
   A Relic bends a rule for the rest of the run (three at most). Three are known from the start; a Deed puts each of the
   others in the pool for good. EVERY NUMBER IS IN RELW. State: GT.relics (ids, carried and restored with the run), GT.tally
   (this run's counts, for Deeds), GT.fl (this floor). What's unlocked lives in the browser with the run record. */
const RELW={max:3,tollR:300,firstK:2,firstMax:50,lantern:60,psalter:1.75,halo:4,tithePanes:1,titheHeal:15,charterHp:15,nail:.25,censer:3,forge:5,coin:5,clear:5,tooth:30,toothFall:25,ropes:2,bare:1/3,bareAt:3};
const RELICS={
  first:{n:'First Blood',s:'Your first hit on each floor does double, up to 50 more.',open:1},
  tithe:{n:'Tithe Box',s:'Every crate lights a pane and heals whoever opens it for 15.',open:1},
  lantern:{n:'Grave Lantern',s:'Anyone you kneel for comes back on 60 health.',open:1},
  bell:{n:'Drowned Bell',s:'Drown one and it tolls: every Risen nearby is staggered.',deed:'Drown five in one run',k:'drown',at:5},
  psalter:{n:'Iron Psalter',s:'Amen is far easier to catch.',deed:'Say Amen four times in one run',k:'amen',at:4},
  halo:{n:'Broken Halo',s:'Every floor starts with four panes lit.',deed:'Break the window twice in one run',k:'smash',at:2},
  charter:{n:'Sump Charter',s:'The first of yours to drown on each floor crawls out on 15 health.',deed:'Lose a trooper to the water',k:'lost',at:1},
  nail:{n:'Martyr\u2019s Nail',s:'For each of yours who has fallen on this floor, the rest do 25% more. Not if you did it.',deed:'Clear a floor with one trooper standing',k:'lone',at:1},
  censer:{n:'Censer Chain',s:'Your blasts leave the ground burning.',deed:'Kill three in one turn',k:'three',at:1},
  shard:{n:'Shard of the Rose',s:'Breaking the window no longer ends your turn.',deed:'Bring down the Bellwarden',k:'boss',at:1},
  coin:{n:'Ferryman\u2019s Coin',s:'The sump takes nothing from your squad for the first five seconds in it.',deed:'Swim ashore twice in one run',k:'ashore',at:2},
  tooth:{n:'Gargoyle\u2019s Tooth',s:'No fall hurts your squad. Land beside a Risen and it takes 30.',deed:'Walk away from a long fall',k:'fall',at:1},
  vane:{n:'Weathercock',s:'On your turns the wind always blows at the Risen.',deed:'Land three long shots in one run',k:'long',at:3},
  hourglass:{n:'Cracked Hourglass',s:'Kill on your turn and you get five more seconds to get clear.',deed:'Clear a floor inside four turns',k:'quick',at:1},
  rope:{n:'Bellringer\u2019s Rope',s:'Two Tolling Bells at the start of every floor.',deed:'Drop a chandelier on somebody',k:'chand',at:1},
  hood:{n:'Headsman\u2019s Hood',s:'Every Mortar shell can drop like a Guillotine. A long drop adds twice as much.',deed:'Kill with a falling Guillotine',k:'blade',at:1},
  paneless:{n:'Paneless',s:'Anyone without a Pane takes a third less damage.',deed:'Clear the third floor with no Panes on anybody',k:'bare',at:1}};
const relOn=()=>!!(S.cfg&&S.cfg.gaunt&&GT);
const relHas=id=>relOn()&&!!GT.relics&&GT.relics.includes(id);
function relRec(){try{return typeof v2Run==='function'?v2Run():JSON.parse(localStorage.getItem('gs2-run')||'{}')||{}}catch(e){return{}}}
function relSave(o){try{if(typeof v2RunSave==='function')v2RunSave(o);else localStorage.setItem('gs2-run',JSON.stringify(o))}catch(e){}}
const relOpen=id=>!!RELICS[id].open||(relRec().relics||[]).includes(id)||(GT&&GT.newRel||[]).includes(id);
function relOffer(skip){const ids=Object.keys(RELICS).filter(r=>relOpen(r)&&!(GT.relics||[]).includes(r)&&!skip.includes('rel'+r)&&(r!=='paneless'||relBare()));if(!ids.length||(GT.relics||[]).length>=RELW.max)return null;const r=ids[Math.floor(Math.random()*ids.length)],R=RELICS[r];
  return{id:'rel'+r,kind:'relic',relic:r,tag:'Relic',col:'#e6d3a0',name:R.n,sub:R.s,go:()=>{(GT.relics||(GT.relics=[])).push(r)}}}
/* Paneless (27 Dec, Jarred): the other way to play it. A white Pane is a Pane; a broken one isn't. Never dealt to a squad that's all in glass */
const bareOf=t=>!t.clr&&!(t.pane&&t.pane.st!=='broken');
const relBare=()=>PANEW.on&&!!(GT.roster||[]).some(t=>!(GT.clear||{})[t.name]&&!((GT.panes||{})[t.name]&&GT.panes[t.name].st!=='broken'));
function runBare(t,d){if(!relHas('paneless')||t.team!==GT.me||!bareOf(t))return d;if(d>1&&GT.fl&&!GT.fl.pl){GT.fl.pl=1;texts.push({x:t.x,y:t.y-62,txt:'Paneless',life:1.6,col:'#e6d3a0',small:true})}return Math.max(1,Math.round(d*(1-RELW.bare)))}
const relAny=()=>!!relOffer([]);
function runEntry(){Object.assign(GT.entry,structuredClone({relics:GT.relics||[],forged:GT.forged||0,tally:GT.tally||{},glass:GT.glass||0,heap:GT.heap||{},broke:{},hue:GT.hue||{},bench:GT.bench||null}))}
/* Deeds: counts for this run; the first time one is met its Relic joins the pool, this run included */
function deed(k,n=1){if(!relOn()||GT.test)return;const T=GT.tally||(GT.tally={});T[k]=(T[k]||0)+n;for(const id in RELICS){const R=RELICS[id];if(R.k!==k||T[k]<R.at||relOpen(id))continue;
    const o=relRec();o.relics=(o.relics||[]).concat(id);relSave(o);(GT.newRel||(GT.newRel=[])).push(id);RUNX.found.push(id)}}
const RUNX={found:[],t:0,el:null};
/* one call a frame, from roseFrame: shows a Relic you've just earned */
function runFrame(dt){if(RUNX.el){RUNX.t-=dt;if(RUNX.t<=0){RUNX.el.remove();RUNX.el=null}return}if(!RUNX.found.length||S.phase==='title')return;const id=RUNX.found.shift();if(id.pane){glzFound(id.pane,id.by);return}const R=RELICS[id],e=document.createElement('div');e.id='relFound';e.append(relIcon(id,3));const d=document.createElement('div'),b=document.createElement('b'),p=document.createElement('span');b.textContent=R.n;p.textContent=R.deed+'. It can turn up on the climb from now on.';d.append(b,p);e.append(d);document.body.append(e);RUNX.el=e;RUNX.t=5.2;sfx('assemble')}
/* hooks */
function runFloor(){GT.fl={forge:0,first:0,saved:0,bare:!Object.keys(GT.panes||{}).length&&!Object.keys(GT.clear||{}).length};if(relHas('halo')){const R=S.rose[GT.me],a=R.length;while(R.length<RELW.halo)R.push(8);if(R.length>a){const f=roseSay(RELICS.halo.n,R.length-a,8,GT.me);for(let i=a;i<R.length;i++)f.sh.push({c:8,i,team:GT.me,t:0,a:i,s:i%2?1:-1})}}if(relHas('rope')){const A=S.ammo[GT.me];A.bell=(A.bell||0)+RELW.ropes}/* straight into hand: what the squad carries has been dealt out by now */}
function runWind(){if(!relHas('vane')||S.team!==GT.me||!S.active)return;const f=troopers.filter(o=>o.alive&&o.team===GT.foe&&!(o.gin<1)).sort((a,b)=>Math.abs(a.x-S.active.x)-Math.abs(b.x-S.active.x))[0];if(f)S.wind=Math.abs(S.wind)*(Math.sign(f.x-S.active.x)||1)}
function runClear(){return relHas('hourglass')&&S.team===GT.me&&S.feat&&S.feat.n===S.turnN&&S.feat.k>0?RELW.clear:0}
function runAshore(t){if(relOn()&&t.team===GT.me&&!S.esc)deed('ashore')}
/* a long drop: true damage in, what they take out */
// a landing that really cost HP: the deed for Gargoyle's Tooth. Jetpack landings, and falls a Pane takes, cost nothing, so they never count
function runFell(t,hp0){if(relOn()&&t.team===GT.me&&!S.esc&&t.alive&&t.hp>0&&hp0-t.hp>=RELW.toothFall)deed('fall')}
function runFall(t,d){if(!relOn()||t.team!==GT.me||S.esc)return d;if(!relHas('tooth'))return d;for(const o of troopers)if(o.alive&&o.team===GT.foe&&!(o.gin<1)&&Math.abs(o.x-t.x)<26&&Math.abs(o.y-t.y)<22){hurt(o,RELW.tooth);shove(o,Math.sign(o.x-t.x||1)*180,-140)}parts.push({k:'ring',x:t.x,y:t.y-2,vx:0,vy:0,life:.35,max:.35,r:34,col:[226,190,120]});shake=Math.min(12,shake+4);return 0}
function runDmg(t,d){const a=S.active;d=runBare(t,d);if(!relOn()||!a||a.team!==GT.me||t.team!==GT.foe||!GT.fl)return d;if(relHas('first')&&!GT.fl.first&&d>=4){GT.fl.first=1;d=Math.min(d+RELW.firstMax,Math.round(d*RELW.firstK));texts.push({x:t.x,y:t.y-62,txt:'First Blood',life:1.6,col:'#e6d3a0',small:true})}
  if(relHas('nail')){const n=troopers.filter(o=>o.team===GT.me&&!o.alive&&!o.bySin).length;if(n)d=Math.round(d*(1+RELW.nail*Math.min(3,n)))}return d}
function runDrown(t){if(!relOn())return;facDrown(t);if(t.team===GT.me){t.sunk=S.turnN+1;pnDeath(t);deed('lost');return}foeDown(t);if(S.active&&S.active.team===GT.me)deed('drown');if(!relHas('bell')||!S.active||S.active.team!==GT.me)return;let n=0;
  for(const o of troopers)if(o.alive&&o!==t&&o.team===GT.foe&&!o.warden&&!(o.gin<1)&&Math.hypot(o.x-t.x,o.y-t.y)<RELW.tollR){o.stag=true;n++}parts.push({k:'ring',x:t.x,y:Math.min(t.y,sump-6),vx:0,vy:0,life:.8,max:.8,r:RELW.tollR,col:[226,190,120]});if(n)texts.push({x:clamp(t.x,40,W-40),y:sump-62,txt:'The bell tolls',life:1.8,col:'#e6d3a0',small:true});sfx('relbell')}
/* true if the Charter pulls them out: called before a drowning or a fall out of the world is final */
function runSave(t){const dv=pnDive(t);if(!dv&&(!relHas('charter')||!GT.fl||GT.fl.saved)||t.team!==GT.me||t.hp<=0||S.esc)return false;let best=null,bd=1e9;for(let q=0;q<W;q+=12){for(const s of[-1,1]){const x=clamp(t.x+s*q,14,W-14),y=stands(x,60,sump-12|0).pop();if(y===undefined)continue;const d=Math.abs(x-t.x)+Math.abs(y-sump)*.4;if(d<bd){bd=d;best=[x,y]}}if(best&&q>bd)break}
  if(!best)return false;if(dv)t.dive=0;else{GT.fl.saved=1;t.hp=RELW.charterHp}[t.x,t.y]=best;t.vx=t.vy=0;t.air=t.wet=t.skid=t.knocked=false;t.rope=t.haul=null;t.breath=0;bubbles(t.x,t.y,10);texts.push({x:t.x,y:t.y-44,txt:t.name+' crawls out',life:2.4,col:'#e6d3a0',small:true});sfx('splash');if(t===S.active&&S.phase==='aim')S.phase='end';return true}
function runBlast(x,y){if(!relHas('censer')||!S.active||S.active.team!==GT.me)return;for(let i=0;i<RELW.censer;i++)fires.push({x:x+rnd(-26,26),y:y-rnd(4,18),vy:-rnd(20,90),air:true,life:rnd(6,9),tick:rnd(0,.5)})}
function runCrate(t){if(!relHas('tithe')||!t||t.team!==GT.me)return;RUNX.tithe=1;try{roseLight(GT.me,RELW.tithePanes,8,t.x,t.y-14,roseSay(RELICS.tithe.n,RELW.tithePanes,8,GT.me))}finally{RUNX.tithe=0}t.hp=Math.max(t.hp,Math.min(Math.max(100,t.gtMax||0),t.hp+RELW.titheHeal));texts.push({x:t.x,y:t.y-38,txt:'+'+RELW.titheHeal,life:1.5,col:'#a0ff46'})}
/* a brilliant turn pays: the first turn in a run that lights five panes drops a Forge crate where it happened */
function runPanes(team,n,x,y){if(!relOn()||team!==GT.me||S.esc||n<=0||!GT.fl||RUNX.tithe)return;const F=roseTally();F.p=(F.p||0)+n;if(F.mir||F.p<RELW.forge||GT.forged)return;GT.forged=1;const cx=clamp(S.active?S.active.x+S.active.face*24:x,20,W-20);crates.push({x:cx,y:(S.active?S.active.y:y)-90,vy:0,type:'forge',landed:false,para:true});texts.push({x:cx,y:(S.active?S.active.y:y)-104,txt:'A Forge crate for that',life:2.4,col:'#ff9a62',small:true})}
/* Shard of the Rose: the turn carries on after a Miracle */
function runAgain(t){const F=S.feat;if(!relHas('shard')||!F||!F.mir||F.again||!t||!t.alive||t.wet||t.team!==GT.me||!troopers.some(o=>o.alive&&o.team===GT.foe))return false;F.again=1;S.phase='aim';S.fired=false;S.locked=false;S.second=false;S.mobile=false;S.shots=gtShots(curW());S.timer=Math.max(S.timer,15);S.armed=true;S.camSnap=true;S.camFree=false;updWeapUI();return true}
function runOver(won){if(!relOn())return;if(won&&GT.myTurns<=4&&gtL().type!=='boss'&&gtL().type!=='escape')deed('quick');if(troopers.filter(t=>t.team===GT.me&&t.alive).length===1&&won)deed('lone');if(won&&PANEW.on&&GT.floor>=RELW.bareAt&&GT.fl&&GT.fl.bare)deed('bare')}

/* ---- the ten, drawn on a 20 x 20 grid ---- */
const RELPAL={k:'#07090f',i:'#2a303e',l:'#59647a',w:'#c9cedb',b:'#e6e4de',g:'#e2b04a',G:'#8a5f1e',r:'#c8234a',R:'#6d1230',c:'#3ff3ff',C:'#17727f',o:'#ff8a3c',y:'#ffe08a',v:'#8b5cff',e:'#21c78a',m:'#ff2e88',s:'#7f7468',S:'#4c443d'};
const RELPX={
first:['.........k..........','........kbk.........','........kwk.........','........kwk.........','.......kbwlk........','.......kwwlk........','.......kwwlk........','.......kwwlk........','.......kwrlk........','.......krrlk........','.......krrRk........','.......krrRk........','.....kkkrRRkkk......','....kgggggGGGGk.....','.....kkkkGkkkk......','........kGk.........','........kGk....kk...','........kgGk..krrk..','.........kk...krRk..','...............kk...'],
tithe:['....................','....................','........kkkk........','......kkyyggkk......','.....kygkkkkgGk.....','......kkiiiikk......','...kkkkkkkkkkkkkk...','..kllllllllllllllk..','..kliiiiiiiiiiiilk..','..kiiiiikkkkiiiiik..','..kiggggkyykggggik..','..kiiiiikggkiiiiik..','..kiiiiiikkiiiiiik..','..kiiiiiiiiiiiiiik..','..kiggggggggggggik..','..kiiiiiiiiiiiiiik..','..kkkkkkkkkkkkkkkk..','...kk..........kk...','....................','....................'],
lantern:['.........kk.........','........kllk........','.......kl..lk.......','........kllk........','.......kkkkkk.......','......kllllllk......','.....kkkkkkkkkk.....','.....kikyyyykik.....','.....kikyooykik.....','.....kikyooykik.....','.....kiyobboyik.....','.....kiyobboyik.....','.....kikyooykik.....','.....kikyyyykik.....','.....kikkyykkik.....','.....kkkkkkkkkk.....','......kllllllk......','.......kkkkkk.......','....................','....................'],
bell:['.........kk.........','........kggk........','........kGGk........','.......kkkkkk.......','......kyggggGk......','......kyggggGk......','.....kyggggggGk.....','.....kygkkkkgGk.....','.....kygkggkgGk.....','....kyggkGGkggGk....','....kygggkkgggGk....','....kygggggggGGk....','...kkkkkkkkkkkkkk...','...kygggggggggGGk...','...kkkkkkkkkkkkkk...','........kllk........','..cc.....kk.....cc..','.cCCcc.cccc..cccCCc.','..CCCCCCCCCCCCCCCC..','....CCC..CCCC..C....'],
psalter:['....................','...kkkkkkkkkkkkk....','..kllllllllllllik...','..kliiiiiiiiiiikbk..','..kliikkkkkkiiikwk..','..klikyggggGkiikbk..','..kliikkgGkkiiikwk..','..kliiikgGkiiiikbk..','..klikkkgGkkkiikwk..','..klikyggggGkiikbk..','..klikkkgGkkkiikwk..','..kliiikgGkiiiikbk..','..kliiikgGkiiiikwk..','..kliiiikkiiiiikbk..','..kliiiiiiiiiiikwk..','..kkkkkkkkkkkkkkbk..','..kwbwbwbwbwbwbwbk..','...kkkkkkkkkkkkkk...','....................','....................'],
halo:['....................','.......kkkkkk.......','.....kkyyggggkk.....','....kyygkkkkkggk....','...kygkk.....kkGk...','..kygk.........kk...','..kyk...............','.kygk............k..','.kyk............kGk.','.kyk............kGk.','.kgk............kGk.','.kgk............kGk.','.kggk..........kGGk.','..kgk..........kGk..','..kggk........kGGk..','...kggkk....kkGGk...','....kkgggkkgGGkk....','......kkkGGkkk......','.........kk.........','....................'],
charter:['....................','...kkkkkkkkkkkk.....','..kbbbbbbbbbbbwk....','..kwkbbbbbbbbbbk....','...kkbkkkkkkbbbk....','....kbbbbbbbbbbk....','....kbkkkkkkkbbk....','....kbbbbbbbbbbk....','....kbkkkkkbbbbk....','....kbbbbbbbbbbk....','....kbbbbkcCkbbk....','....kbbbkcCCCkbk....','....kbbbkCCCCkbkk...','....kwbbbkCCkbbbwk..','.....kkkkkCCkkkkk...','.........kCCk.......','.........kCkCk......','.........kk.kk......','....................','....................'],
nail:['....................','......kkkkkkkk......','.....kwwwllllik.....','.....kkkkkkkkkk.....','.......kwllik.......','........klik........','........klik........','........klik........','........klik........','........klik........','........klik........','........klik........','........klik........','........krik........','........krRk........','.........kRk........','.........rk.........','.........r..........','........rRr.........','.........R..........'],
censer:['..k..............k..','..klk..........klk..','...klk........klk...','....klk......klk....','.....klk....klk.....','......klkkkklk......','.......kyyggk.......','......kkkkkkkk......','.....kygkgkgkGk.....','....kygogogogoGk....','....kyoogoogoooGk...','....kkkkkkkkkkkkk...','....kygggggggggGk...','.....kyggggggGGk....','......kkggGGkkk.....','........kkkk........','.......kyggGk.......','........kkkk........','....................','....................'],
shard:['....................','..........kk........','.........kmmk.......','........kmmmk.......','.......kmmbmmk......','......kmmbbmmk......','.....kmmbbmmmmk.....','.....kmbbmmmvvk.....','....kmmbmmmvvvvk....','....kmmmmmvvvvvk....','...kkkkkkvvvvcck....','...kcckkkkkkccck....','...kcccccckkkkkk....','....kccbbcccCCk.....','....kcbbccccCk......','.....kbcccCCk.......','.....kccCCkk........','......kCkk..........','.......k............','....................']};
/* the later ones, in strokes rather than rows */
const RELFN={
coin:R=>{for(let y=0;y<14;y++){const h=Math.round(Math.sqrt(49-(y-6.5)**2));R(10-h,3+y,h*2,1,y<3?'#ffe08a':y>10?'#8a5f1e':'#e2b04a')}for(let y=0;y<10;y++){const h=Math.round(Math.sqrt(25-(y-4.5)**2));R(10-h,5+y,h*2,1,'#b67c33')}R(6,11,8,2,'#ffe08a');R(5,10,1,2,'#ffe08a');R(14,10,1,2,'#ffe08a');R(9,6,2,4,'#ffe08a');R(11,7,2,2,'#ffe08a')},
tooth:R=>{for(let i=0;i<15;i++){const w=Math.max(1,Math.round(8-i*.52)),x=4+Math.round(i*i*.035);R(x,2+i,w,1,'#c9cedb');R(x,2+i,Math.max(1,w>>2),1,'#f4efe2');R(x+w-Math.max(1,w>>2),2+i,Math.max(1,w>>2),1,'#59647a')}R(3,1,10,3,'#59647a');R(3,1,10,1,'#9aa6b8');R(5,4,2,1,'#2a303e');R(9,4,2,1,'#2a303e')},
vane:R=>{R(9,7,2,12,'#59647a');R(9,7,1,12,'#9aa6b8');R(6,18,8,1,'#2a303e');R(3,10,14,1,'#8a5f1e');R(2,9,2,3,'#e2b04a');R(16,9,2,3,'#e2b04a');R(5,3,7,4,'#e2b04a');R(11,1,3,4,'#e2b04a');R(14,2,2,1,'#ff8a3c');R(11,0,2,1,'#c8234a');R(3,1,2,5,'#ffe08a');R(4,2,2,4,'#e2b04a');R(12,2,1,1,'#07090f');R(6,6,5,1,'#8a5f1e')},
hourglass:R=>{R(4,1,12,2,'#e2b04a');R(4,1,12,1,'#ffe08a');R(4,17,12,2,'#e2b04a');R(4,18,12,1,'#8a5f1e');for(let i=0;i<7;i++){const h=5-Math.round(i*.62);R(10-h,3+i,h*2,1,i<3?'#17727f':'#ffe08a');R(10-h,16-i,h*2,1,i>3?'#17727f':'#e2b04a')}R(9,9,2,3,'#ffe08a');R(12,4,1,2,'#e6e4de');R(13,5,1,2,'#07090f');R(12,7,1,1,'#07090f')},
rope:R=>{for(let i=0;i<18;i++){R(8+((i>>1)%2),1+i,3,1,i%4<2?'#d9c69a':'#8f7b55')}R(6,4,8,3,'#c8234a');R(6,4,8,1,'#ff2e88');R(5,12,10,2,'#c8234a');for(let i=0;i<5;i++)R(6+i*2,16,1,3,'#d9c69a')},
hood:R=>{for(let i=0;i<16;i++){const h=i<4?1+i:i<11?5+(i>>3):7+((i-11)>>1);R(10-h,2+i,h*2,1,'#1d2230');R(10-h,2+i,Math.max(1,h>>1),1,'#2f3743')}R(6,9,3,2,'#ff6420');R(11,9,3,2,'#ff6420');R(7,9,1,1,'#fff0c0');R(12,9,1,1,'#fff0c0');R(4,17,12,1,'#6D1230')},
// a window with nothing left in it but the lead
paneless:R=>{for(let y=0;y<18;y++){const h=y<6?Math.round(Math.sqrt(49-(6.5-y)**2)):7;R(10-h,1+y,2,1,'#9aa6b8');R(8+h,1+y,2,1,'#59647a')}R(7,1,6,1,'#c9cedb');R(3,17,14,2,'#59647a');R(3,17,14,1,'#9aa6b8');R(10,3,1,8,'#3a4252');R(5,10,4,1,'#3a4252');R(12,10,3,1,'#3a4252');R(5,14,2,3,'#ff2e88');R(7,16,2,1,'#ff2e88');R(13,15,2,2,'#3ff3ff');R(14,13,1,2,'#3ff3ff');R(5,5,1,2,'#e2b04a')}};
function relIcon(id,k=2,dark){const key='rel'+id+(dark?'d':'');let c=V2.img[key];if(!c){c=V2.img[key]=RELFN[id]?v2art(20,20,RELFN[id]):v2px(RELPX[id],RELPAL);if(dark){const g=c.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle='#2f3a50';g.fillRect(0,0,c.width,c.height)}}
  const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);o.className='relico';o.style.width=c.width*k+'px';o.style.height=c.height*k+'px';return o}
/* the Reliquary: every relic, and the deed that earns the ones you don't have */
function relShow(tab='win'){const foes=tab==='foes',win=tab==='win'&&PANEW.on;$('#relT2').hidden=!PANEW.on;$('#relT2').setAttribute('aria-selected',String(win));$('#winL').hidden=!win;$('#relM').hidden=false;$('#relT0').setAttribute('aria-selected',String(!foes&&!win));$('#relT1').setAttribute('aria-selected',String(foes));$('#relL').hidden=foes||win;$('#foeL').hidden=!foes;
  {const o=foeRec(),b=$('#relT1');b.textContent='Enemies';if(!foes&&FOES.some(F=>o.foes[F.id]&&!o.foes[F.id].seen))b.append(document.createElement('i'))}for(const q of['#winL','#relL','#foeL'])$(q).scrollTop=0;if(win)winShow();else if(foes)foeShow();else relList();if(!coarse)$(win?'#relT2':foes?'#relT1':'#relT0').focus({preventScroll:true})}
function relList(){const L=$('#relL');L.replaceChildren(...Object.keys(RELICS).map(id=>{const R=RELICS[id],open=relOpen(id),d=document.createElement('div');d.className='niche'+(open?'':' shut');d.append(relIcon(id,3,!open));const t=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');b.textContent=R.n;p.textContent=open?R.s:R.deed;t.append(b,p);d.append(t);return d}));
  const n=Object.keys(RELICS).filter(relOpen).length;$('#relN').textContent=`${n} of ${Object.keys(RELICS).length}`}
const relOut=()=>{$('#relM').hidden=true;$('#pause').hidden=!S.paused;if(S.paused)$('#pResume').focus()};
$('#relClose').addEventListener('click',relOut);$('#relM').addEventListener('click',e=>{if(e.target===$('#relM'))relOut()});
$('#relT0').addEventListener('click',()=>relShow('rel'));$('#relT2').addEventListener('click',()=>relShow('win'));$('#relT1').addEventListener('click',()=>relShow('foes'));
/* its plate on the title: a little gabled shrine with a light in it, and how much of it you've filled */
{const b=document.getElementById('goRelics');if(b){b.hidden=false;b.addEventListener('click',()=>relShow());
  v2Var('relq',v2px(['.....gg.....','....gggg....','.....gg.....','....aaaa....','...abbbba...','..abbbbbba..','.abbbccbbba.','aaaaaaaaaaaa','.ab.wyyw.ba.','.ab.yyyy.ba.','.ab.yYYy.ba.','.ab.yYYy.ba.','.aaaaaaaaaa.','aabbbbbbbbaa'],{a:'#c8973d',b:'#7a5320',c:'#e23a5a',g:'#ffd98a',w:'#fff3cf',y:'#ffb84a',Y:'#fff0c0'}));}}
/* ---- save and continue (27 Dec, Jarred: "add Saving/Continue") ----
   A climb is saved as it stands at the start of each floor: GT as plain JSON (everything in it is data; the fight tables' functions are already
   resolved into each route). Continue rebuilds that floor from its own seed, so a reload or a closed tab costs at most the floor you were on.
   The title's Ascent button says so and carries on; Restart the run starts a new one. The end of a climb, "End the climb" and Restart clear it.
   Never for test builds. Kept across GV changes, but anything that doesn't add up is thrown away rather than played */
const CLIMB_KEY='gs2-climb',CLIMB_V=1;
function climbSave(){if(!GT||GT.test)return;try{const o=JSON.parse(JSON.stringify(GT,(k,v)=>k==='entry'||k==='lift'||typeof v==='function'||v&&typeof v==='object'&&v.nodeType?undefined:v));o.runT=time-(GT.t0||0);
  localStorage.setItem(CLIMB_KEY,JSON.stringify({v:CLIMB_V,gv:GV,at:Date.now(),gt:o}))}catch(e){}climbBtn()}
function climbClear(){try{localStorage.removeItem(CLIMB_KEY)}catch(e){}climbBtn()}
function climbGet(){try{const d=JSON.parse(localStorage.getItem(CLIMB_KEY)||'null'),g=d&&d.gt;if(!d||d.v!==CLIMB_V||!g||!(g.floor>=1&&g.floor<=GT_STAGES)||!Array.isArray(g.plan)||!g.plan[g.floor-1]||!GT_FIGHTS[g.plan[g.floor-1].type]||!TEAM[g.me]||(g.roster==null?g.floor!==1:!Array.isArray(g.roster)||!g.roster.length))return null;// floor 1 picks its squad as it starts
  for(const k in g.panes||{})if(!PANES[g.panes[k].id])return null;return d}catch(e){return null}}
function climbGo(){const d=climbGet();if(!d)return false;const g=d.gt;try{initAudio();clearTimeout(gtPickTO);GT=g;GT.t0=time-(g.runT||0);delete GT.runT;GT.test=false;GT.lift=null;
  $('#trainM').hidden=true;$('#gtPick').hidden=true;$('#end').hidden=true;gtFloor();return true}catch(e){console.error('continue',e);climbClear();return false}}
function climbBtn(){const s=document.querySelector('#goAscent span');if(!s)return;const d=climbGet();s.textContent=d?'Continue from floor '+d.gt.floor:'Five floors, one squad'}
setTimeout(climbBtn,0);
