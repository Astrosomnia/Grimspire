/* ==== WAKE UP ==== (2 Jan 2027, Jarred: "Wake up, learn to walk, learn to jump, learn how to shoot, learn that you can change guns, full mini battle with turns. And then... Somehow moving us with
   impetus onto an Ascent", "a highlight on the different buttons and stuff that you're meant to open as you learn. Classic tutorial vibes", "The wake up could even begin with a short preamble/narrative screen")
   You wake in the Ark itself, the same room you'll come home to, with nothing in it yet (2 Jan, Jarred: "It really needs to be the same space that we see, empty"). ARK.wk is on for that part, and it's walked the way the Ark is.
   WHY YOU CLIMB, AND WHY SHE STILL FLOATS: it's a tide, and the bell brings it in (docs/LORE-DRAFT.md, the tide). One of them will be too high for her, so somebody has to stop the bell. The last of the boarders runs to ring it, you go
   after him, and whoever's left behind shuts the hatch ("Go! We'll patch her!", Jarred). When you come home the tide's out. Nobody says how many have gone before you (Jarred: "I like not knowing how long it's been").
   Then one hand-made map: the Ark's hold (the vats, the hold, the flooded hold), the deck over it, and the side of the Spire she's run into.
   Everything below the deck is real time, the way Free Fire is (S.train='wake'): no turns, no clock, nobody shooting back, and you can't be hurt. The fight on the deck is the ordinary game, turns and all.
   Walking, jumping, aiming and firing are the game's own throughout: the rooms do the asking, and a room that's too hard is the room's fault.
   You've nothing in your hands until the Arms Chest on the pile (2 Jan, Jarred: "a pile of equipment with an arms chest a little walk away after the basic locomotion training, and that gives you your starting guns ...
   That way they learn about chests, too"). V.gear: you've opened it.
   It's a floor of a climb that isn't kept (GT.test), so nothing in here counts toward a Relic, a Feat or the Gunsmith's wall.
   ARK.wk.st, then S.wake.st, is where you're up to: say, glass, walk, hatch; then walk, jump, gear, aim, fire, guns, pick, shot, cross, up, fight, climb, gone.
   The pictures are tools/ark/hold.mjs (python3 tools/ark/hold.py), which reads WK below, so the art and the stone can't disagree. EVERY LINE HERE IS CLAUDE'S DRAFT */
const WK={w:1800,h:900,deck:600,floor:770,sump:812,flood:642/* and where it's got to by the fight, so a hole in the deck is a hole in the deck */,spire:330,
  // stone, iron and timber you can stand on: [what it is, x0, y0, x1, y1]
  solid:[['hull',330,600,346,900],['hull',330,770,1200,900],['hull',1200,880,1380,900],['hull',1380,770,1800,900],['hull',1560,614,1800,900],['deck',330,600,1600,614],['stern',1600,560,1800,614],
    ['bulk',700,614,714,724],['bulk',1100,614,1114,724],['beam',1188,614,1404,690],
    ['foot',388,760,432,770],['foot',448,760,492,770],['foot',508,760,552,770],['foot',568,760,612,770],
    ['crate',800,740,836,770],['crate',892,732,936,770],['crate',936,732,984,770],
    ['crate',1404,570,1440,600],['house',1060,558,1190,600],['crate',820,572,852,600],['chest',852,580,884,600],['crate',590,570,624,600],['crate',624,570,660,600],['crate',606,542,640,570]],
  in:364,vats:[410,470,530,590],crack:[1101,724,1113,770],grate:{x0:1194,x1:1386,y:770,h:7,up:694},hatch:[1504,1546],rungs:[727,685,643],
  // the way up inside the Spire: a ledge either side, a standing jump apart
  ledge:[[60,168,558],[192,300,516],[60,168,474],[192,300,432],[60,168,390],[192,300,348],[60,168,306],[192,300,264]],out:[246,264],
  chest:[950,731],foe:1446,mate:1584,fight:[['peon',1262,30],['acolyte',1168,30]]/* who, where, and how much health: one good shot each */};
/* the words. k: which control to ring, and whose keys to show. t: on a keyboard, h: on a phone (if it's different) */
const WKSAY={open:['Every time the bell rings, the water comes up.','One of these nights it\u2019ll come up over the Ark.','So somebody goes up the Spire to stop it. Somebody always has.','Wake up. It\u2019s your turn.'],
  run:['It\u2019s going for the bell!','Go! We\u2019ll patch her!'],
  glass:{t:'Press any key to wake up',h:'Tap to wake up',any:1},walk:{t:'Walk',k:['left','right'],b:['#sWalk']},hatch:{t:'Something\u2019s aboard. Out through the hatch'},jump:{t:'Jump',k:['jump'],b:['#bJump']},
  gear:{t:'Your gear. Walk into a chest to open it'},
  aim:{t:'Aim at the crack',k:['up','down'],b:['#sAim']},fire:{t:'Hold to charge. Release to fire',h:'Hold Fire to charge. Release to fire',k:['fire'],b:['#bFire']},
  guns:{t:'The roof\u2019s too low to lob it. Change guns',k:['arsenal'],b:['#bArs','#dArs']},pick:{t:'The Lancet Rifle shoots straight',tile:'rail'},shot:{t:'Shoot him',k:['up','down','fire'],b:['#sAim','#bFire']},
  up:{t:'Jump up through the rungs',k:['jump'],b:['#bJump']},
  mine:{t:'Your turn. The clock starts when you move'},act:{t:'Attack before time runs out'},more:{t:'One more shot',k:['fire'],b:['#bFire']},hide:{t:'Get to cover',k:['left','right'],b:['#sWalk']},theirs:{t:'Their turn'},swap:{t:'Two of you. Swap before you move',k:['swap'],b:['#bSwap']},
  again:{t:'There\u2019s another of you in the glass'},climb:{t:'After it!'},bell:{t:'Here comes the water. Get into the Spire'},high:{t:'Up'}};
const WKART={back:null,front:null,wait:null};
function wakeLoad(){return WKART.wait||(WKART.wait=Promise.all(['back','front'].map(k=>new Promise(ok=>{const i=new Image();i.onload=()=>{WKART[k]=i;ok()};i.onerror=()=>ok();/* no picture, then it's plain stone */i.src='assets/ark/hold-'+k+'.webp'}))))}
const wakeOn=()=>!!S.wake,wakeMe=()=>S.active&&S.active.team===GT.me?S.active:troopers[0];

/* ---- the map ---- called by genTerrain in place of the generator, like the Deluge's tower */
function wakeGen(D){if(RGN){rangeGen(D);return}const{g,both,backWall}=D;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);sctx.clearRect(0,0,W,H);hollow.getContext('2d').clearRect(0,0,W,H);
  const box=(x0,y0,x1,y1)=>both(c=>c.fillRect(x0,y0,x1-x0,y1-y0)),cut=(x0,y0,x1,y1)=>both(c=>{c.globalCompositeOperation='destination-out';c.fillRect(x0,y0,x1-x0,y1-y0);c.globalCompositeOperation='source-over'}),rung=(x0,x1,y)=>{box(x0,y,x1,y+3);NS.labRungs.push([x0,y,x1-x0])};
  const T={kind:'wake',cracks:[],crumb:[],x0:0,x1:W};
  // the Spire, with the hole she's put in it
  backWall(0,0,332,900,'#171a22');box(0,0,330,900);cut(60,222,300,600);both(c=>{c.globalCompositeOperation='destination-out';poly(c,[[296,600],[296,512],[304,506],[309,517],[316,509],[322,526],[331,520],[331,600]]);c.globalCompositeOperation='source-over'});
  const keep=(x0,x1,y,h)=>T.crumb.push({x0,x1,y,h,t:-1});
  for(const[a,b,y]of WK.ledge){both(c=>poly(c,a<100?[[a-2,y],[b,y],[b,y+5],[b-7,y+10],[a+16,y+11],[a-2,y+24]]:[[a,y],[b+2,y],[b+2,y+24],[b-16,y+11],[a+7,y+10],[a,y+5]]));keep(a,b,y,9)}
  for(const[,x0,y0,x1,y1]of WK.solid)box(x0,y0,x1,y1);
  {const[a,b]=WK.hatch;cut(a,599,b,615);rung(a-1,b+1,WK.deck);keep(a-1,b+1,WK.deck,3);for(const y of WK.rungs){rung(a-1,b+1,y);keep(a-1,b+1,y,3)}}
  {const[a,b,c,d]=WK.crack;box(a,b,c,d);T.cracks.push({x0:a,x1:c,y0:b,y1:d,open:false})}
  const d=g.getImageData(0,0,W,H).data;for(let i=0;i<W*H;i++)solid[i]=d[i*4+3]>127?1:0;
  NS.falls=[];NS.sewers=[];NS.pools=[];NS.water=[];NS.gas=[];NS.sewerFit=0;S.gasq=[];rungM.fill(0);gratM.fill(0);waterM.fill(0);for(const[x,y,w]of NS.labRungs)for(let j=y;j<y+3;j++)for(let i=x;i<x+w;i++)rungM[j*W+i]=1;
  fixtures=[];barrels=[];puddles=[];NS.tpl=T;const lamp=(x,y,r,c,i,h=.04)=>NS.roomLights.push({x,y,r,c,i,h,ph:NS.roomLights.length});
  const cold=[170,200,255],warm=[255,178,100],teal=[120,235,215];for(const x of WK.vats)lamp(x,736,62,teal,.42);lamp(655,650,130,cold,.6);
  for(const x of[770,1040])lamp(x,650,150,warm,.72);lamp(950,664,120,warm,.7);lamp(1150,650,120,warm,.7);lamp(1290,740,130,[120,190,240],.5);lamp(1446,660,130,warm,.75);lamp(1525,690,110,cold,.62);
  for(const x of[480,760,1020,1300,1560])lamp(x,540,230,cold,.5);lamp(1125,536,90,warm,.6);for(const[i,y]of[[0,560],[1,470],[0,380],[1,300]])lamp(i?250:110,y-26,120,warm,.6);lamp(WK.out[0],WK.out[1]-24,130,[255,214,150],1);
  paintTerrain();if(WKART.front){tctx.globalCompositeOperation='source-atop';tctx.drawImage(WKART.front,0,0);tctx.globalCompositeOperation='source-over'}
  if(WKART.back){baCtx.drawImage(WKART.back,0,0);NS.backArt=true}carvRelief();struct.width=1;struct.height=1;carv.width=1;carv.height=1;rimDirty=true}

/* aim low in the hold and you only scuff the floor: there's iron under it, so a bad shot never costs anybody the next lesson. Called round every hole that's cut (carve) */
function wakeSpare(x,y,r){if(RGN||x>1230||y<690||y+r<WK.floor+6)return null;const X=Math.max(346,x-r-18|0),Y=WK.floor+6,w=Math.min(1194,x+r+18|0)-X,h=Math.min(H,y+r+18|0)-Y;if(w<1||h<1)return null;const A=crumbArt(),K=A.map(q=>{const k=mk(w,h);k.getContext('2d').drawImage(q.canvas,-X,-Y);return k}),z=[];for(let j=0;j<h;j++)z.push(solid.slice((Y+j)*W+X,(Y+j)*W+X+w));
  return()=>{A.forEach((q,i)=>{q.clearRect(X,Y,w,h);q.drawImage(K[i],X,Y)});z.forEach((l,j)=>solid.set(l,(Y+j)*W+X));rimDirty=true}}

/* ---- getting in ---- */
function wakeStart(){initAudio();return Promise.all([wakeLoad(),arkLoad()]).then(()=>{RGN=null;ARK.home=null;if(S.phase!=='title')quitToTitle();ARK.wk={st:'say',t:0,knock:0,said:''};arkMode('save');arkOpen('vat0');const t=ARK.t;t.y=Math.round(WKV.y1*ARK.k)-2;t.face=1;arkPlates();wakeDom();wakeSay()})}
// through the hatch, and down into the hold
function wakeHold(){const V=ARK.wk;if(!V)return;const F=wakeDark();F.classList.add('cut','on');ARK.wk=null;ARK.home=null;arkOff();FLOW.last=0;gtStart(true);GT.plan[0]={type:'purge',name:'Boarders',foes:[],diff:'recruit',tpl:'wake',wake:1,reward:null,sub:'',how:['You go, then they go.','Move and attack before time runs out.','The clock starts when you move.']};gtFloor();setTimeout(()=>{F.classList.remove('cut');F.classList.remove('on')},80)}
const wakeDark=()=>{let F=$('#wakeF');if(!F){F=document.createElement('div');F.id='wakeF';document.body.append(F)}return F};
/* ---- aboard ---- in the Ark's own pixels (ark.js). WKV: the glass of your vat. true: hold everything else */
const WKV={x:72,x0:45,x1:99,y0:636,y1:736};
function wakeAboard(dt){const V=ARK.wk,t=ARK.t,x=t.x/ARK.k;V.t+=dt;if(V.st==='say'||V.st==='gone'||V.st==='glass'){updParts(dt);return true}if(V.st==='walk'&&x>WKV.x+150)wakeGo('hatch');if(x>1688&&!t.air&&!ARK.knock&&!(ARK.wipe&&ARK.wipe.mid))arkEnter(ARKS.find(s=>s.id==='ascent'));return false}
function wakeGlass(){const V=ARK.wk,t=reduce?0:time,z=WKV;if(V.st==='say'||V.st==='glass'){/* it breathes at you if you just sit there, and jumps when you hit it */const pu=V.st==='glass'&&!reduce?(V.t>2?.13*(.5-.5*Math.cos((V.t-2)*2.6)):0)+(V.knock&&V.t<.22?.3*(1-V.t/.22):0):0;ctx.fillStyle=`rgba(${96+pu*300|0},${220+pu*100|0},${200+pu*130|0},${(.36+pu).toFixed(3)})`;ctx.fillRect(z.x0,z.y0,z.x1-z.x0,z.y1-z.y0);if(pu>.02){ctx.fillStyle=`rgba(110,240,214,${(pu*.5).toFixed(3)})`;ctx.fillRect(z.x0-10,z.y0-6,z.x1-z.x0+20,z.y1-z.y0+10)}ctx.fillStyle='rgba(220,255,248,.5)';ctx.fillRect(z.x0+4,z.y0+8,2,82);ctx.fillRect(z.x0+8,z.y0+14,2,40);
    for(let i=0;i<14;i++){const u=((t*.22+v2h(i,3))%1+1)%1,s=i%3?2:4;ctx.fillRect(Math.round((z.x0+6+v2h(i,5)*42+Math.sin(t*2+i)*2)/2)*2,Math.round((z.y1-4-u*92)/2)*2,s,s)}
    const crk=(w,o)=>WKGL.slice(0,V.knock?V.knock*3+2:0).forEach(([a,b,c,d],i)=>{for(let u=0;u<1;u+=.03)ctx.fillRect(Math.round((z.x+(a+(c-a)*u)*2.1)/2)*2+o,Math.round((z.y1-4+(b+(d-b)*u)*2.3)/2)*2+o,i<4?w:2,i<4?w:2)});if(V.knock){ctx.fillStyle='#04181a';crk(4,2);ctx.fillStyle='#f2fffc';crk(4,0);/* where your fist went */ctx.fillRect(z.x+8,z.y1-68,8,4);ctx.fillRect(z.x+10,z.y1-72,4,12)}}
  if(V.st==='hatch')wakeArrow(1690,640+Math.round(Math.abs(Math.sin(time*3.4))*-6)*2,2);wakeTell()}
// 3 px wide to 1, whatever a pixel is here
function wakeArrow(x,y,p){for(const[c,o]of[['#04050a',1],[TEAM[0].col,0]])for(const[r,n]of[[3,7],[2,5],[1,3],[0,1]]){ctx.fillStyle=c;ctx.fillRect(x-(n/2+o)*p,y-(r*2+o)*p,(n+o*2)*p,(2+o*2)*p)}}
// inside gtSetup, in place of everything a floor puts out
function wakeSetup(mine){if(RGN){rangeSetup(mine);return}const t=mine[0],m=mine[1];S.wake={st:'walk',t:0,lim:708,dark:1,mate:m,two:[t.name,m.name],shots:0,turns:0,drop:null,said:'',ring:'',ck:{x:WK.in,y:WK.floor-1},deckT:0,left:0};
  S.armed=true;troopers=[t];t.x=WK.in;t.y=WK.floor-1;t.face=1;t.aim=-.35;t.air=false;t.vx=t.vy=0;crates=[{x:WK.chest[0],y:WK.chest[1],vy:0,type:'arms',landed:true,para:false}];mines=[];sump=WK.sump;for(const c of NS.tpl.crumb)crumbKeep(c);for(const w of ARS)if(w.ammo>=0)S.ammo[GT.me][w.id]=0;S.train='wake';NS.trainSpawn=[t.x,t.y];wakeDom()}
// inside nextTurn, until the fight
function wakeTurn(){S.turnN++;S.team=GT.me;S.active=troopers[0];S.phase='aim';S.armed=false;S.charging=S.fired=S.ars=S.locked=S.second=S.mobile=false;S.charge=0;S.wait=0;S.timer=TURN_SECS;S.wind=0;S.events=[];S.ev=null;S.camSnap=true;S.weapon[S.team]=S.wake.tr?S.wake.tr.w:S.wake.gear?'mortar':'jet'/* empty hands: nothing's drawn in them */;S.shots=curW().shots||1;updWeapUI()}
const wakeLive=()=>S.wake&&S.wake.st!=='fight';
function wakeGo(st){const V=S.wake||ARK.wk;if(V.st===st)return;V.st=st;V.t=0;V.n=0}
function wakeMate(){const V=S.wake,t=V.mate;t.x=WK.mate;t.y=WK.deck-1;t.hp=100;t.alive=true;t.face=-1;t.air=false;t.vx=t.vy=0;return t}
function wakeFight(again){const V=S.wake,me=GT.me;wakeGo('fight');V.gear=1;V.turns=0;V.was=null;S.train=null;S.cd={};projs=[];if(again){const t=troopers.find(o=>o===V.me)||V.me;Object.assign(t,{x:WK.hatch[0]-26,y:WK.deck-1,hp:100,alive:true,face:-1,air:false,vx:0,vy:0,wet:false,down:0,knocked:false,skid:false});troopers=[t];corpses=[];graves=[]}
  else V.me=troopers[0];V.me.face=-1;V.me.hp=100;troopers=[V.me,wakeMate()];for(const t of troopers){t.kc=0;t.gtMax=100}
  const s0=sump;sump=WK.sump;/* gtMakeFoe looks for somewhere dry first, and there's nowhere once she's flooded */GT.n={};for(const[k,x,hp]of WK.fight){const n=troopers.length;gtMakeFoe(k);const o=troopers[n];if(!o)continue;let y=WK.deck-90;while(y<WK.deck+40&&!isSolid(x,y+1))y++;o.x=x;o.y=y;o.face=1;o.air=false;o.gtMax=o.hp=hp;o.dmgK*=.7;o.gin=1}
  sump=s0;GT.myTurns=0;GT.pend=[];GT.resting=null;S.ptr=[-1,-1,-1,-1];S.team=GT.foe;S.rnd=0;S.active=null;S.weapon[me]='mortar';S.lastAtk[me]='mortar';S.armed=false;V.open=again?0:2.9;V.shotAt=0;if(again){nextTurn();V.redo=3.2}else S.active=V.me/* somebody for the view to stay on */}
/* before anybody's had a turn, the one on the roof has a go at you. It can't hit anybody: it takes the corner off the crate beside you, which tells you what they do and what a crate's for */
function wakeOpen(dt){const V=S.wake,o=troopers.find(q=>q.gk==='acolyte'),[x,y]=[1409,576];V.open-=dt;updParts(dt);if(o&&V.open<1.5&&!V.shotAt){V.shotAt=1;o.aim=.08;sfx('rail');const x0=o.x+13,y0=o.y-13;V.ray={x0,y0,x,y,t:.5};sparks(x,y,14);carve(x,y,13);flashes.push({x,y,r:90,c:[1,.5,.4],life:.3,max:.3,i:1});sfx('boom',14);shake=Math.min(12,shake+6);rangeBits(x,y,'#b98f63')}
  if(V.ray&&(V.ray.t-=dt)<=0)V.ray=null;if(V.open<=0){V.ray=null;S.armed=false;S.active=null;nextTurn()}}
// gameOver comes here. Lose, and there's another of you in the glass
function wakeOver(w){const V=S.wake;if(V.st!=='fight')return;if(w!==S.ally[GT.me]){wakeFight(true);return}
  const t=troopers.find(o=>o.alive&&o.team===GT.me&&o===S.active)||troopers.find(o=>o.alive&&o.team===GT.me),o=troopers.find(q=>q.alive&&q.team===GT.me&&q!==t);S.train='wake';S.wind=0;S.cine=0;S.slow=null;S.deathCam=null;S.events=[];S.ev=null;S.team=GT.me;S.active=t;t.hp=Math.max(t.hp,1);
  // somebody stays with her: whoever's left, or whoever's next
  troopers=[t];const m=o||(t===V.me?V.mate:V.me),p=wakeWash(1590)||[1640,559];Object.assign(m,{x:p[0],y:p[1],hp:Math.max(m.hp,40),alive:true,face:-1,air:false,wet:false,knocked:false,skid:false,down:0,vx:0,vy:0});troopers.push(m);V.pal=m;
  // whoever's ended up down a hole starts on top of it
  if(t.y>WK.deck+16){for(let d=0;d<700;d+=4){const q=[t.x-d,t.x+d].find(X=>X>350&&X<1590&&isSolid(X,WK.deck+1)&&!isSolid(X,WK.deck-1)&&bodyClear(X,WK.deck-1));if(q!==undefined){t.x=q;t.y=WK.deck-1;t.air=t.wet=t.knocked=t.skid=false;t.vx=t.vy=0;t.down=0;warpFx(t.x,t.y-12,TEAM[t.team].col);break}}}
  GT.n={};V.ck={x:t.x,y:t.y};wakeGo('climb');V.bell=0;/* and one of them runs for it */{const n=troopers.length,s0=sump;sump=WK.sump;gtMakeFoe('peon');sump=s0;const r=troopers[n];if(r){troopers.length=n;r.x=clamp(t.x-210,352,WK.mate-60);r.y=WK.deck-1;r.face=-1;r.up=0;V.run=r;warpFx(r.x,r.y-12,'#ff2b3d')}}trainRearm();S.camSnap=true}

/* ---- every step ---- true: hold the rest of the world this step */
function wakeUpdate(dt){const V=S.wake;if(V.tr)return rangeUpdate(dt);V.t+=dt;if(V.redo>0)V.redo-=dt;const t=wakeMe(),T=NS.tpl;
  if(V.st==='gone'){updParts(dt);return true}
  wakeKeep(dt);
  if(V.st==='fight'||V.st==='climb')V.dark=Math.max(0,V.dark-dt*1.6);
  if(V.st==='fight'&&V.open>0){if(sump>WK.flood)sump=Math.max(WK.flood,sump-dt*58);wakeOpen(dt);return true}
  if(V.st==='fight'){if(sump>WK.flood)sump=Math.max(WK.flood,sump-dt*58);wakeTurns();return false}
  S.wind=0;if(!t)return false;if(S.ars){if(V.st==='guns')wakeGo('pick');return false}
  const on=!t.air&&!t.wet&&isSolid(t.x,t.y+1),x=t.x,c=T.cracks[0],foe=troopers.find(o=>o.risen);
  // in the water, or off the edge of anything: back to the last place you stood
  V.wet=t.wet||t.y>sump+4?(V.wet||0)+dt:0;if(V.wet>.9){splash(t.x,sump);t.wet=t.air=t.knocked=t.skid=false;t.vx=t.vy=0;t.down=0;t.x=V.ck.x;t.y=V.ck.y;warpFx(t.x,t.y-12,TEAM[t.team].col);sfx('lance');V.wet=0;S.camSnap=true}
  else if(on&&!(V.st==='climb'?V.ck.x<300&&V.ck.y<570&&t.y>V.ck.y-6:V.st!=='cross'&&x>1180&&x<1390)&&bodyClear(x,t.y)){V.ck={x,y:t.y};NS.trainSpawn=[x,t.y]}
  // a hole in the deck can be wider than a jump. Go in on the way to the Spire and the water leaves you on the far side of it
  if(V.st==='climb'&&!on&&x>350&&t.y>WK.deck-4){const q=wakeWash(x-8);if(q){V.ck={x:q[0],y:q[1]};NS.trainSpawn=q}}
  /* the fight can leave a dip at the foot of something that was only just a jump. Push at it for a moment and a wave takes you over (the bot got stuck by the deckhouse, 2 Jan) */
  if(V.st==='climb'&&x>350){if(V.sx===undefined||Math.abs(x-V.sx)>5){V.sx=x;V.push=0}else if(key('left')&&(V.push+=dt)>1.3){const q=wakeWash(x-16);V.push=0;if(q){splash(x,t.y);t.x=q[0];t.y=q[1];t.air=t.knocked=t.skid=false;t.vx=t.vy=0;V.ck={x:q[0],y:q[1]};NS.trainSpawn=q;splash(q[0],q[1]);sfx('splash')}}}
  const lim=x>1085||c.open?x>1112?1580:1186:x>676?1107:708;V.lim+=(Math.max(V.lim,lim)-V.lim)*Math.min(1,dt*3.2);
  if(V.st==='walk'){if(x>722)wakeGo('jump')}
  else if(V.st==='jump'){if(x>988||x>880&&on&&t.y<745)wakeGo('gear')}
  else if(V.st==='aim'){if(V.a0===undefined)V.a0=t.aim;if(Math.abs(t.aim-V.a0)>.14||S.charging||c.open)wakeGo('fire')}
  if((V.st==='aim'||V.st==='fire'||V.st==='jump')&&c.open&&x>1116){wakeGo('guns');wakeFoe()}
  else if(V.st==='guns'){if(S.ars||!$('#arsenal').hidden)wakeGo('pick');else if(curW().id==='rail')wakeGo('shot')}
  else if(V.st==='pick'){if(curW().id==='rail')wakeGo('shot');else if(V.t>.4&&$('#arsenal').hidden&&!S.ars)wakeGo('guns')}
  if((V.st==='guns'||V.st==='pick'||V.st==='shot')&&V.risen&&!troopers.some(o=>o===V.risen&&o.alive&&o.hp>0)){wakeGo('cross');V.drop={y:WK.grate.up,v:0}}
  if(V.risen&&V.risen.alive&&V.risen.hp<=0&&(V.fell=(V.fell||0)+dt)>.45)killTrooper(V.risen);
  const d=V.drop;if(d&&!d.done){/* the handle goes, then the chain, then all of it */d.w=(d.w||0)+dt;if(d.w<.55){if((d.c=(d.c||0)-dt)<0){d.c=.12;sfx('clank');shake=Math.max(shake,2)}}else d.v+=dt*340;d.y+=d.v*dt;if(d.y>=WK.grate.y){d.y=WK.grate.y;d.done=1;wakeBridge();shake=Math.min(14,shake+7);sfx('boom',8);sfx('clank');sfx('thud');for(let i=0;i<14;i++)parts.push({k:'debris',x:rnd(WK.grate.x0,WK.grate.x1),y:WK.grate.y+4,vx:rnd(-30,30),vy:rnd(-70,-10),life:.8,max:.8,s:rnd(1,2.4),col:'#6d717b'})}}
  if(V.st==='cross'&&x>1470)wakeGo('up');
  /* there's a fight going on up there, and you hear it before you see it */if((V.st==='cross'||V.st==='up')&&x>1210&&(V.hear=(V.hear===undefined?.3:V.hear)-dt)<0){V.hear=1+RR()*.9;const X=1420+RR()*170;sfx('boom',2);if(RR()<.5)sfx('bolt');shake=Math.min(8,shake+3.4);for(let i=0;i<16;i++)parts.push({k:'debris',x:X+rnd(-46,46),y:WK.deck+17,vx:rnd(-8,8),vy:rnd(0,30),life:rnd(.5,1.1),max:1.1,s:rnd(1,1.8),col:'#6d717b'});flashes.push({x:1525,y:WK.deck-6,r:90,c:[1,.72,.45],life:.22,max:.22,i:.8})}
  if(V.st==='cross'||V.st==='up'){if(on&&t.y<WK.deck+1){wakeFight();return true}}
  if(t.y<WK.deck+70&&V.st!=='climb')V.dark=Math.max(0,V.dark-dt*1.6);
  if(V.st==='climb')wakeWater(dt,t,on);
  return false}
// what the chest's got in it: everything you start a climb with
function wakeGear(c,t){const V=S.wake;if(V.tr||V.gear)return;V.gear=1;let i=0;for(const w of ARS)if(w.ammo<0&&!w.off)texts.push({x:c.x,y:c.y-26-i++*13,txt:w.name,life:2.6+i*.15,col:CRATE.arms.col,small:true});sparks(c.x,c.y-8,16);sfx('pickup');flashes.push({x:c.x,y:c.y-10,r:80,c:CRATE.arms.rgb,life:.35,max:.35,i:.9});selectWeapon('mortar');updWeapUI();wakeGo('aim')}
// he was holding the bridge up, on the winch
function wakeFoe(){const V=S.wake;if(V.risen)return;const n=troopers.length;gtMakeFoe('peon');const o=troopers[n];if(!o)return;o.x=WK.foe;o.y=WK.floor-1;o.face=-1;o.hp=34;o.gtMax=34;o.air=false;V.risen=o}
function wakeBridge(){const{x0,x1,y,h}=WK.grate,c={x0,x1,y,h,t:-1};for(const q of[tctx,mctx])wakeGrate(q,x0,y);for(let j=y;j<y+h;j++)for(let i=x0;i<x1;i++)solid[j*W+i]=1;NS.tpl.crumb.push(c);crumbKeep(c);rimDirty=true;toplMark(x0-6,x1+6);litDirty(x0-20,y-20,x1+20,y+h+20)}
function wakeGrate(g,x,y){const w=WK.grate.x1-WK.grate.x0,h=WK.grate.h;g.fillStyle='#5d6880';g.fillRect(x,y,w,h);g.fillStyle='#98a5bd';g.fillRect(x,y,w,2);g.fillStyle='#2b3242';for(let i=4;i<w-3;i+=8)g.fillRect(x+i,y+3,5,h-4)}
// what you need to get on is never gone for long, whatever you've done to it
function wakeKeep(dt){const V=S.wake,t=wakeMe();for(const c of NS.tpl.crumb){if(c.t===-2){c.back-=dt;if(c.back<=0&&c.y<sump-8&&!troopers.some(o=>o.alive&&o.x>c.x0-10&&o.x<c.x1+10&&o.y>c.y-2&&o.y-BH<c.y+c.h+4))crumbBack(c)}else if((c.chk=(c.chk||0)-dt)<0){c.chk=.5;if(crumbLeft(c)<.75){c.t=-2;c.back=1.6}}}}
/* the last of them, running for the bell. Nothing touches him and you never quite catch him: he hangs back when you do, and once he's in the Spire he's up it like a rat. At the top, he rings it */
function wakeRun(dt,t){const V=S.wake,r=V.run;if(!r||r.gone)return;r.moving=true;r.anim+=dt*9;r.gin=1;
  if(r.up){r.up+=dt/.3;const P=[[314,WK.deck-1],...WK.ledge.map(l=>[(l[0]+l[1])/2,l[2]-1]),[WK.out[0],WK.out[1]-1]],i=Math.floor(r.up-1),u=r.up-1-i;if(i>=P.length-1){r.gone=1;return}const a=P[i],b=P[i+1];r.face=Math.sign(b[0]-a[0])||r.face;r.x=a[0]+(b[0]-a[0])*u;r.y=a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*16;r.air=true;return}
  const gap=t.x-r.x,v=gap<150?158:gap>330?57:104;r.face=-1;r.x-=v*dt;const g=wakeWash(r.x),y=g&&g[0]>r.x-26?g[1]:WK.deck-10;r.y+=clamp(y-r.y,-190*dt,230*dt);r.air=Math.abs(y-r.y)>3;if(r.x<=WK.spire-14)r.up=1}
/* whoever stays. He says it, then he's down the hatch and it's shut */
function wakePal(dt){const V=S.wake,m=V.pal;if(!m||m.gone)return;if(!V.s1&&V.t>.5){V.s1=1;wakeCall(m,0)}if(!V.s2&&V.t>3){V.s2=1;wakeCall(m,1)}if(V.t<5.4&&wakeMe().x>1180)return;if(V.t<3.4)return;
  const x=(WK.hatch[0]+WK.hatch[1])/2,d=x-m.x;if(Math.abs(d)>3){m.face=Math.sign(d);m.x+=m.face*62*dt;m.moving=true;m.anim+=dt*8;const g=wakeWash(m.x+2);if(g&&Math.abs(g[0]-m.x)<5)m.y=g[1];return}
  m.gone=1;troopers=troopers.filter(o=>o!==m);VOX.now=[];wakeLid();sfx('clank');sfx('thud')}
const wakeCall=(t,i)=>{VOX.now=[{t,s:WKSAY.run[i],at:time,k:'wake'}];VOX.last=time};
function wakeLid(){const[a,b]=WK.hatch,y=WK.deck;NS.tpl.crumb=NS.tpl.crumb.filter(c=>c.x0!==a-1);for(const q of[tctx,mctx]){q.fillStyle='#4a4f5c';q.fillRect(a-3,y,b-a+6,6);q.fillStyle='#8b93a6';q.fillRect(a-3,y,b-a+6,1);q.fillStyle='#22262f';for(let x=a+5;x<b;x+=9)q.fillRect(x,y+1,1,5);q.fillStyle='#aab2c4';for(const x of[a+1,b-3])q.fillRect(x,y+2,2,2)}for(let j=y;j<y+6;j++)for(let i=a-3;i<b+3;i++)solid[j*W+i]=1;rimDirty=true;toplMark(a-8,b+8);litDirty(a-20,y-20,b+20,y+20)}
/* the bell goes, and the tide comes up over the deck after you. It's right behind you however quick you are, and it never catches you while you're standing on something */
function wakeWater(dt,t,on){const V=S.wake;wakeRun(dt,t);wakePal(dt);if(V.run&&!V.run.gone)return;if(!V.bell){V.bell=1;V.bt=V.t;sfx('relbell');sfx('rise');shake=Math.min(16,shake+10)}if(V.t<V.bt+.5)return;
  const deck=sump>WK.deck+6,v=deck?44:17+Math.max(0,sump-t.y-130)*.5,low=t.x>WK.spire-20?WK.deck+5:t.y+30;V.v=(V.v||0)+(v-(V.v||0))*Math.min(1,dt*1.5);const to=Math.max(low,sump-V.v*dt);if(to<sump)sump=to;shake=Math.max(shake,deck?2.4:1.1);
  if(RR()<.6){const x=cam.x+RR()*cw/scale;if(!isSolid(x,sump-2))parts.push({k:'splash',x,y:sump,vx:(RR()-.5)*60,vy:-20-RR()*60,life:.5,max:.5})}
  if(t.x<WK.spire&&!V.in){V.in=1}
  if(on&&t.y<WK.out[1]+2&&Math.abs(t.x-WK.out[0])<20)wakeEnd()}
function wakeWash(x){for(;x>344;x-=3)for(let y=WK.deck-62;y<WK.deck+2;y++)if(isSolid(x,y+1)&&!isSolid(x,y)&&bodyClear(x,y))return[x,y];return null}
/* the fight: one line the first time each thing happens, and then it leaves you alone */
function wakeTurns(){const V=S.wake;/* by your third go, anything that lands does it */if(GT.myTurns>=3)for(const o of troopers)if(o.risen&&o.alive&&o.hp>18)o.hp=18;const mine=S.team===GT.me,k=(mine?'m':'t')+GT.myTurns+(S.phase==='retreat'?'r':'');if(V.was!==k){V.was=k;V.t=0}}
function wakeKnock(){const V=ARK.wk;if(!V||V.t<.18)return;V.t=0;V.knock++;const k=ARK.k,x=WKV.x*k,y=(WKV.y0+50)*k;ARK.rl+=.002;sfx(V.knock<3?'clink':'rosebreak');sfx('thud');if(V.knock<3)for(let i=0;i<16;i++)parts.push({k:'mote',x:x+rnd(-3,9),y:y+rnd(-12,8),vx:rnd(10,90),vy:rnd(-70,10),g:1,life:rnd(.4,.9),max:.9,col:['#bff5ea','#6fcfc0','#e9fffb'][i%3]});
  if(V.knock<3)return;for(let i=0;i<60;i++)parts.push({k:'mote',x:x+rnd(-9,9),y:y+rnd(-15,15),vx:rnd(-40,110),vy:rnd(-110,20),g:1,life:rnd(.5,1.2),max:1.2,col:['#bff5ea','#6fcfc0','#e9fffb'][i%3]});sfx('splash');const t=ARK.t;t.air=true;t.vy=10;wakeGo('walk');LP.clear();LH.clear();press.clear()}

/* ---- drawing ---- behind the troopers, in the map's own pixels */
function wakeBehind(){const V=S.wake;if(!V||!NS.tpl||NS.tpl.kind!=='wake')return;if(V.tr){rangeBehind();return}const G=WK.grate,t=reduce?0:time;ctx.save();ctx.imageSmoothingEnabled=false;
  // whoever's next
  if(sump>WK.floor-56)WK.vats.forEach((x,i)=>{const c=arkBod(i),y=WK.floor-51+Math.round(Math.sin(t*.6+i*1.9)*1.6);ctx.fillStyle='rgba(84,214,190,.42)';ctx.fillRect(x-13,WK.floor-54,26,44);ctx.fillStyle='rgba(150,255,236,.16)';ctx.fillRect(x-9,WK.floor-54,18,44);ctx.globalAlpha=.86;ctx.drawImage(c,x-11,y,22,36);ctx.globalAlpha=1;ctx.fillStyle='rgba(226,255,250,.6)';ctx.fillRect(x-11,WK.floor-51,1,38);for(let j=0;j<5;j++){const u=((t*(.1+.05*v2h(i,j))+v2h(j,i,4))%1+1)%1;ctx.fillRect(Math.round(x-9+v2h(j,i)*18),Math.round(WK.floor-12-u*40),1,j%2?2:1)}});
  // a candle on every ledge
  WK.ledge.forEach(([a,b,y],i)=>{if(y>sump)return;const x=(a<100?a+12:b-14),Y=y-(a<100?8:7),u=v2h(Math.floor(t*9),i);ctx.fillStyle='#ff8a1e';ctx.fillRect(x,Y-3,2,3);ctx.fillStyle='#ffd27a';ctx.fillRect(x+(u>.8?1:0),Y-(u>.4?5:4),1,3);ctx.fillStyle='rgba(255,160,60,.14)';ctx.fillRect(x-4,Y-8,10,11)});
  if(V.run&&!V.run.gone&&V.st==='climb')drawRisen(V.run);
  // the bridge on its chains
  if(!V.drop||!V.drop.done){const y=V.drop?V.drop.y:G.up;ctx.fillStyle='#39435a';for(const x of[G.x0+14,G.x1-16])for(let q=690;q<y;q+=5){ctx.fillRect(x,q,2,3)}wakeGrate(ctx,G.x0,y|0)}
  {/* the winch he's holding, and its chain: up to the beam, along under it, and down to the bridge */const d=V.drop,y=d?d.y:G.up,a=d?(d.w||0)*(d.done?0:26)+(d.y-G.up)*.3:0,X=1428,Y=WK.floor-15,R=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},o=d?Math.floor((d.y-G.up)+(d.w||0)*20)%5:0;if(sump>WK.floor-10){if(!d||!d.done){ctx.fillStyle='#39435a';for(let q=Y-9;q>694;q-=5)ctx.fillRect(X,q-o,2,3);for(let q=X;q>G.x1-18;q-=5)ctx.fillRect(q-o,692,3,2)}
    /* the drum's in the picture (hold.mjs). Only the handle turns */const hx=Math.round(Math.cos(a)*8),hy=Math.round(Math.sin(a)*8);for(let u=0;u<=1;u+=.12)R('#566075',Math.round(X+hx*1.25*u)-1,Math.round(Y+hy*1.25*u)-1,2,2);R('#8b96ab',Math.round(X+hx*1.25)-1,Math.round(Y+hy*1.25)-2,3,3)}}
  ctx.restore()}
const WKGL=[[-2,-38,5,-27],[5,-27,-3,-17],[5,-27,12,-31],[-3,-17,7,-7],[-3,-17,-12,-21],[7,-7,12,-2],[-12,-21,-9,-36]];
// over them, in the screen's. k is the scale
function wakeDraw(k){const V=S.wake;if(!V||!NS.tpl||NS.tpl.kind!=='wake')return;if(V.tr){rangeDraw(k);return}const X=x=>(x-cam.x)*k,Y=y=>(y-cam.y)*k,t=reduce?0:time;ctx.save();
  // the Spire goes on up, and on back, past where the map stops
  ctx.fillStyle='#07080c';if(Y(0)>0)ctx.fillRect(0,0,Math.max(0,X(WK.spire)),Y(0)+1);if(X(0)>0)ctx.fillRect(0,0,X(0)+1,ch);
  for(const c of NS.tpl.cracks)if(!c.open){crackDraw(c,k);if(V.st==='aim'||V.st==='fire'){const u=reduce?.6:.45+.4*Math.sin(time*5),x0=X(c.x0-5),x1=X(c.x1+5),y0=Y(c.y0-4),y1=Y(c.y1),n=10*k,w=2*k;ctx.globalAlpha=u;ctx.fillStyle='#ffb04a';ctx.fillRect(x0,y0,(x1-x0),y1-y0);ctx.globalAlpha=1;ctx.fillStyle='#ffe08a';for(const[a,b,cc,d]of[[x0,y0,n*.7,w],[x0,y0,w,n],[x1-n*.7,y0,n*.7,w],[x1-w,y0,w,n],[x0,y1-w,n*.7,w],[x0,y1-n,w,n],[x1-n*.7,y1-w,n*.7,w],[x1-w,y1-n,w,n]])ctx.fillRect(a,b,cc,d);crackDraw(c,k)}}
  if(V.ray){const r=V.ray,u=r.t/.5;ctx.strokeStyle=`rgba(255,70,70,${u})`;ctx.lineWidth=(1+4*u)*k;ctx.beginPath();ctx.moveTo(X(r.x0),Y(r.y0));ctx.lineTo(X(r.x),Y(r.y));ctx.stroke();ctx.strokeStyle=`rgba(255,235,225,${u})`;ctx.lineWidth=1.4*k;ctx.stroke()}
  ctx.fillStyle='rgba(150,190,215,.55)';for(const[x,y,w]of NS.labRungs)for(let q=x;q<x+w-2;q+=6)if(isSolid(q+1,y+1))ctx.fillRect(X(q),Y(y),4*k,1.1*k);
  // which way
  const a=wakeAt();if(a&&!S.ars){const[x,y]=a,b=Math.round(Math.abs(Math.sin(time*3.4))*5),c=TEAM[GT.me].col;for(const[q,w]of[[0,1],[1,3],[2,5],[3,7]]){ctx.fillStyle='#04050a';ctx.fillRect(X(x-w/2-1),Y(y-b-q*2-1),(w+2)*k,3.6*k)}for(const[q,w]of[[0,1],[1,3],[2,5],[3,7]]){ctx.fillStyle=c;ctx.fillRect(X(x-w/2),Y(y-b-q*2),w*k,2*k)}}
  // the rest of the ship stays dark until you're in it
  if(V.dark>0){const L=X(346-16),Q=X(V.lim),y0=Y(WK.deck+1),s=7*k;for(let i=0;i<6;i++){ctx.fillStyle=`rgba(3,4,8,${([.16,.2,.28,.4,.6,1][i]*V.dark).toFixed(3)})`;const o=i*s;ctx.fillRect(Q+o-s*2,0,Math.max(0,cw-Q-o+s*2),ch)}
    ctx.fillStyle=`rgba(3,4,8,${V.dark.toFixed(3)})`;ctx.fillRect(0,0,cw,Math.max(0,y0));ctx.fillRect(0,0,Math.max(0,L),ch);
    // and the sea's on the other side of her: you only see water where it's got in
    for(const[a,b]of[[330,1200],[1380,1800]])for(let i=0;i<4;i++){ctx.fillStyle=`rgba(3,4,8,${([.3,.45,.7,1][i]*V.dark).toFixed(3)})`;ctx.fillRect(X(a),Y(WK.floor+14+i*8),(b-a)*k,i===3?ch:8*k+1)}}
  ctx.restore();wakeTell()}
function wakeAt(){const V=S.wake,c=NS.tpl.cracks[0];if(V.st==='gear'||V.st==='jump')return[WK.chest[0],WK.chest[1]-32];if(V.st==='fire'||V.st==='aim')return c.open?null:[1096,712];if((V.st==='shot'||V.st==='guns')&&V.risen&&V.risen.alive)return[V.risen.x,V.risen.y-46];if(V.st==='up')return[1525,WK.rungs[0]-8];if(V.st==='climb'){const t=wakeMe();if(!t)return null;if(t.x>WK.spire-20&&t.y>540)return[314,488];const n=WK.ledge.find(l=>l[2]<t.y-20);return n?[(n[0]+n[1])/2,n[2]-20]:[WK.out[0],WK.out[1]-52]}return null}
// no aim to look at until you've been shown how
const wakeBlind=()=>['walk','jump','gear','gone','climb'].includes(S.wake.st)&&!S.charging;
/* below deck the view keeps to the ship: no acres of black past her side, and the room in the middle of the screen */
function wakeCam(vw,vh){const V=S.wake,u=V.dark;if(V.tr){const F=V.tr.fit;if(F){const c=(F[0]+F[1])/2-vw/2;if(vw>=F[1]-F[0]-2)cam.x=c;cam.y=clamp(cam.y,V.tr.sump+30-vh,wakeMe().y-70);return}if(V.tr.down)cam.y=Math.max(cam.y,Math.min(V.tr.down-vh,wakeMe().y-90));const m=V.tr.edge;if(m&&wakeMe().x<m-20){cam.x=Math.min(cam.x,m-vw);cam.y=Math.max(cam.y,Math.min(V.tr.sump+(coarse&&ch>cw?190:26)-vh,wakeMe().y-90))}return}/* in the fight, both of them are on the screen with you */if(V.st==='fight'&&(V.open>0||S.team===GT.me&&S.phase==='aim'&&!S.charging)&&vw>430){const to=1118-Math.max(0,vw-640)*.3;V.lx=V.lx===undefined?cam.x:V.lx+(to-V.lx)*Math.min(1,(FRAME_DT||.016)*4);cam.x=Math.min(cam.x,V.lx)}else V.lx=undefined;
  if(u<=0||V.st==='climb'||V.st==='fight')return;const a=x=>x+(cam.x-x)*(1-u),lo=330-Math.min(40,vw*.05);if(cam.x<lo)cam.x=a(lo);const tall=coarse&&ch>cw,y=tall?WK.floor-vh*.56:Math.min(WK.deck+(WK.floor+44-WK.deck)/2-vh*.47,WK.deck+4);if(V.st!=='up'||wakeMe().y>WK.floor-50)cam.y+=(y-cam.y)*u}
// the camera's closer below deck. 1 on it
function wakeZoom(){const V=S.wake;if(!V)return 1;const to=V.tr?V.tr.fit?rangeFit():V.tr.down?clamp(ch/((V.tr.down-186)*scale),.7,1):V.tr.z||1:V.dark>0&&V.st!=='fight'?(coarse&&ch>cw?1.18:1.35):V.st==='climb'&&!(coarse&&ch>cw)?1.1:1;V.z=V.z===undefined?to:V.z+(to-V.z)*Math.min(1,(FRAME_DT||.016)*2);return V.z}

/* ---- the words and the rings ---- */
function wakeSayNow(){const V=S.wake||ARK.wk;if(V.st==='fight'){if(V.redo>0)return'again';if(V.open>0)return'';if(!$('#gtIntro').hidden||S.phase==='event')return'';const mine=S.team===GT.me;if(!mine)return GT.myTurns===1?'theirs':'';if(S.phase==='retreat')return GT.myTurns===1?'hide':'';if(S.phase==='aim'&&S.second&&!S.charging)return'more';if(S.phase!=='aim'||S.fired)return'';if(GT.myTurns===1)return S.charging?'':S.moved||S.armed?'act':'mine';return GT.myTurns===2&&!S.moved&&canSwitch()?'swap':''}
  if(V.st==='climb')return V.t<1.4?'':!V.bell?'climb':wakeMe().x<WK.spire-24?V.t<V.bt+12?'high':'':'bell';if(V===ARK.wk)return V.st==='glass'||V.st==='hatch'&&V.t<6||V.st==='walk'&&V.t>.5?V.st:'';if(V.st==='cross'||V.st==='fire'&&NS.tpl.cracks[0].open)return'';if(V.st==='walk')return'';return WKSAY[V.st]?V.st:''}
function wakeDom(){let P=$('#wakeP');if(!P){P=document.createElement('div');P.id='wakeP';P.setAttribute('role','status');const R=document.createElement('div');R.id='wakeR';R.append(document.createElement('i'),document.createElement('i'));const X=document.createElement('button');X.id='wakeX';X.type='button';X.textContent='Skip';X.addEventListener('click',e=>{e.stopPropagation();if(rangeLive())rangeLeave();else wakeEnd()});document.body.append(P,R,X)}
  P.classList.remove('on');for(const q of $('#wakeR').children)q.classList.remove('on');$('#wakeX').textContent='Skip';document.body.classList.remove('ranging','wkc');document.body.classList.add('waking')}
const WKSEE={walk:1,hatch:2,jump:2,gear:2,aim:3,fire:4,guns:5,pick:5,shot:5,cross:5,up:5,fight:6,climb:5};
function wakeTell(){const V=S.wake||ARK.wk,P=$('#wakeP'),k=S.paused||S.ars&&V.st!=='pick'?'':wakeSayNow(),Q=WKSAY[k],key=k+(coarse?'t':'')+KEYS.jump+KEYS.fire;
  document.body.dataset.wk=V===S.wake&&V.st==='walk'?2:WKSEE[V.st]||0;document.body.classList.toggle('wkc',V.st==='fight'&&!(V.open>0)&&!canSwitch());P.classList.toggle('low',V.st==='pick');
  if(V.said!==key){V.said=key;P.replaceChildren();P.classList.remove('on');if(Q){const s=document.createElement('span');s.textContent=coarse&&Q.h||Q.t;if(!coarse&&Q.k)for(const a of Q.k){const b=document.createElement('kbd');b.textContent=keyName(a==='left'||a==='right'||a==='up'||a==='down'?KEYS[a][1]||KEYS[a][0]:KEYS[a][0]);P.append(b)}P.append(s);void P.offsetWidth;P.classList.add('on')}}
  // the ring goes round whatever's being asked for, wherever it is on this screen
  const L=!Q?[]:Q.tile?arsPeek===Q.tile&&coarse?['#aArm']:[`#agrid .tile[data-w="${Q.tile}"]`]:Q.b||[],R=$('#wakeR'),I=R.children;for(let i=0;i<2;i++){const e=L[i]&&document.querySelector(L[i]),r=e&&e.getClientRects().length?e.getBoundingClientRect():null,on=!!r&&r.width>0;I[i].classList.toggle('on',on);if(on){const d=5,q=[r.left-d,r.top-d,r.width+d*2,r.height+d*2].map(Math.round).join();if(I[i]._q!==q){I[i]._q=q;const[x,y,w,h]=q.split(',');I[i].style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`}}}}
/* the opening: one line at a time on black. A tap or a key hurries it on, and the last one opens your eyes */
function wakeSay(){const V=ARK.wk;let N=$('#wakeN');if(!N){N=document.createElement('div');N.id='wakeN';N.className='modal';document.body.append(N)}N.replaceChildren();N.hidden=false;N.classList.remove('out');let i=-1,to=0;const B=document.createElement('div'),F=document.createElement('small');F.textContent=coarse?'Tap to go on':'Any key to go on';N.append(B,F);
  const next=()=>{clearTimeout(to);if(ARK.wk!==V||V.st!=='say'){N.hidden=true;return}i++;if(i>=WKSAY.open.length){N.classList.add('out');wakeGo('glass');setTimeout(()=>{N.hidden=true},reduce?0:900);return}const p=document.createElement('p');p.textContent=WKSAY.open[i];for(const q of B.children)q.classList.add('was');B.append(p);if(i===0)sfx('relbell');to=setTimeout(next,i===WKSAY.open.length-1?3600:3100)};
  V.next=next;to=setTimeout(next,500)}
function wakeEat(e){const V=ARK.wk;if(!V)return;if(e.target&&e.target.closest&&e.target.closest('#wakeX,#pauseBtn'))return;
  if(V.st==='say'){if(e.type==='keydown'&&(e.code==='Escape'||e.ctrlKey||e.metaKey||e.altKey))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)V.next()}else if(V.st==='glass'&&e.type==='pointerdown'){e.preventDefault();e.stopImmediatePropagation();wakeKnock()}
  else if(V.st==='glass'&&!e.repeat&&!/^(Escape|KeyP|F\d+|Tab)$/.test(e.code)&&!(e.ctrlKey||e.metaKey||e.altKey)){e.preventDefault();e.stopImmediatePropagation();wakeKnock()}}
addEventListener('keydown',wakeEat,true);addEventListener('pointerdown',wakeEat,true);

/* ---- and out ---- straight onto floor one: no faction to pick, no Oath. They're for when you know what they are */
function wakeEnd(){const V=S.wake||ARK.wk;if(!V||V.st==='gone')return;wakeGo('gone');V.said='-';$('#wakeP').classList.remove('on');for(const q of $('#wakeR').children)q.classList.remove('on');const F=wakeDark();F.classList.remove('cut');F.classList.add('on');sfx('relbell');
  setTimeout(()=>{if((S.wake||ARK.wk)!==V)return;wakeOff();arkOff();const o=relRec();o.woke=1;relSave(o);ARK.home=null;$('#gtIntro').hidden=true;FLOW.last=0;gtStart(true);GT.test=false;gtFloor();setTimeout(()=>F.classList.remove('on'),60)},reduce?60:900)}
function wakeOff(){if(!S.wake&&!ARK.wk)return;ARK.wk=null;if(S.wake)S.train=null;S.wake=null;document.body.classList.remove('waking','ranging');{const C=$('#rgC');if(C)C.hidden=true}delete document.body.dataset.wk;for(const q of['#wakeP','#wakeR>i:first-child','#wakeR>i:last-child','#wakeF']){const e=$(q);if(e)e.classList.remove('on')}const N=$('#wakeN');if(N)N.hidden=true}
