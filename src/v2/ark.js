/* ==== THE ARK ==== (1 Jan 2027, Jarred: "this should let us build a basic test space")
   The room you come home to, walked with the game's own trooper, legs and jump. A TEST SPACE: it only opens from #ark in the address, or from the title in a test build.
   The picture is drawn by tools/ark (room.mjs is the room, with the same kit as the rooms between floors) at 887 x 444: one of its pixels is two of the picture's.
   assets/ark/ark.json says where each piece goes, what it's in front of and what has to be true for it to be there
   ("vat.1.occupied", "saint.lit", "smith"), and lists every candle flame. Everything that moves is drawn here: rain, sea, candles, whoever's in the vats, the frames over the Glazier, the two doors.
   Everything below is in the picture's own pixels (1774 x 887). ARK.k is how many of ours one of theirs is. A third (Jarred: "we should go bigger trooper") makes each corner somebody's own place.
   S.ark is on while you're in here. S.phase stays 'title' (nothing of a battle runs, and every menu behaves as it does on the title) except inside arkAs, which lends the trooper an
   'aim' so walk, jump and updTrooper treat them as yours. Hooks in index.html, one line each: update, render, newGame, quitToTitle */
const ARKW=1774,ARKH=887,ARKF={deck:788,shelf:476,sill:750,foot:696,tip:772,end:388,jump:800};
const ARK={k:1/3,D:null,im:[],has:new Set(),mode:'save',team:0,room:null,front:null,glass:null,glow:null,near:null,goal:null,home:null,lines:false,names:false,lay:'',crew:[],see:0,look:false,pane:'',seeK:'',sway:1,rl:0,rv:0,rs:0,ro:0,oh:0,pn:''};
/* the stops. x,up: where you stand. d: how near counts. f: the way you face. r: what you can point at. when: what has to be there first, in ark.json's words. door: it's through one. thru: you go through it, so the picture breaks up and goes dark on the way (arkWipe) */
const ARKS=[
  {id:'range',thru:1,n:'Training Grounds',x:146,up:1,f:-1,d:66,r:[0,278,210,198],go:()=>{$('#trainM').hidden=false}},
  {id:'smith',thru:1,n:'The Gunsmith',when:'smith',door:'arms',x:270,up:1,f:1,d:62,r:[212,292,276,184],go:()=>arkSmith()},
  ...[0,1,2,3].map(i=>({id:'vat'+i,vat:i,n:'Clone Vats',x:72+86*i,f:-1,d:43,r:[30+86*i,575,84,213],go:()=>arkWake(i)})),
  {id:'window',thru:1,n:'The Great Window',x:887,f:1,d:110,r:[566,78,642,556],go:()=>arkLook(true)},
  {id:'glazier',thru:1,n:'The Glazier',when:'glazier',door:'glz',x:1592,up:1,f:1,d:90,r:[1500,292,274,184],go:()=>arkGlazier()},
  {id:'relics',n:'Reliquary',when:'reliquary',x:1400,f:1,d:110,r:[1244,494,274,294],go:()=>arkMeet()||relShow('rel')},
  {id:'ascent',thru:1,n:'The Ascent',x:1706,f:1,d:80,r:[1524,490,250,298],go:()=>$('#goAscent').click()}];
const arkHere=s=>!s.when||ARK.has.has(s.when);
const arkAsked=()=>!!window.GS_ARK||/(^#|&)ark\b/.test(location.hash),arkTest=()=>DBG.on||!!window.GS_TEST||arkAsked()||/(^#|&)test\b/.test(location.hash);

/* ---- who's here ---- */
// your own game: who you've grown, whose window you've bought, who you've met. When the squad, the stores and the Reliquary turn up are Claude's guesses
function arkSave(){const o=relRec(),F=new Set(),on=(c,...k)=>{if(c)k.forEach(q=>F.add(q))};for(let i=0;i<4;i++)on(facOpen(i),`vat.${i}.active`,`vat.${i}.occupied`);
  for(const id of GLZ_ART)on(glzBought(id)||glzMet()&&glzDrawn(id),id+(glzBought(id)?'.lit':'.drawn'));on(o.runs>0,'squad');on(o.scholar,'scholar');
  for(const k in ARK_GROW)arkGrow(k,arkStage(k,o),F);return F}
/* ---- the corners fill up ---- (2 Jan, Jarred: "build up slowly as well. So the shelves and a candle and some of the goods to start. Or just the book on the plinth. And then more goods, more candles etc. as
   you unlock things") Each has four goes at it, drawn by tools/ark. Nothing there at all until the first number, then one more go at each of the others. EVERY NUMBER IS HERE
     smith      guns on his wall that you found, once you've met him      glazier    people you've brought home, once you've met him
     stores     climbs                                                    reliquary  Relics found, the ones you start with not counted. The book's there from your first climb on */
const ARK_GROW={smith:[0,3,7,12],glazier:[0,3,6,10],stores:[1,3,6,12],reliquary:[0,4,8,14]};
const arkStage=(k,o)=>{const n=k==='smith'?o.smith&&o.smith.met?Object.keys(o.guns||{}).filter(id=>o.guns[id]&&o.guns[id].c).length:-1:k==='glazier'?glzMet()?GLZ_ART.filter(glzBought).length:-1:k==='stores'?o.runs|0:(o.runs|0)+(o.relics||[]).length?(o.relics||[]).filter(id=>RELICS[id]&&!RELICS[id].open).length:-1;return ARK_GROW[k].filter(v=>n>=v).length};
const arkGrow=(k,n,F=ARK.has)=>{for(const q of[k,k+'.1',k+'.2',k+'.3',k+'.4'])F.delete(q);if(n>0)F.add(k);for(let i=1;i<=n;i++)F.add(k+'.'+i)},arkAt=k=>[1,2,3,4].filter(n=>ARK.has.has(k+'.'+n)).length;
const arkPreset=m=>{if(m==='save')return arkSave();const F=new Set(ARK.D.presets[m]);for(const k in ARK_GROW)arkGrow(k,F.has(k)?m==='open'?4:2:0,F);if(m==='open')F.add('scholar');return F};
const arkGrown=i=>i===ARK.team||ARK.has.has(`vat.${i}.occupied`);
// whoever you are, your vat's lit and standing open. All fourteen lit: the rose has its heart
function arkNow(){const F=new Set(ARK.has);F.add(`vat.${ARK.team}.active`);F.delete(`vat.${ARK.team}.occupied`);if(GLZ_ART.every(id=>F.has(id+'.lit')))F.add('complete');return F}
function arkMode(m){ARK.mode=m;ARK.has=arkPreset(m);if(!ARK.has.has(`vat.${ARK.team}.occupied`))arkBe(0);arkBuild()}
function arkBe(i){ARK.team=i;if(ARK.t){ARK.t.team=i;S.team=i}}
// somebody else steps out, and you go back in
function arkWake(i){if(i===ARK.team||!arkGrown(i))return;ARK.has.add(`vat.${ARK.team}.active`).add(`vat.${ARK.team}.occupied`);ARK.team=i;FLOW.last=i;arkBuild();arkOpen('vat'+i);const t=ARK.t;warpFx(t.x,t.y-12,TEAM[i].col);sfx('lance')}

/* ---- the floor ---- the stairs stop short of the deck, or there'd be no walking past them (Jarred). Their last few steps are low enough to be in a trooper's way, so those are only there
   for somebody who's over them: on the deck you go by in front, and a hop puts you on */
function arkFloor(){const k=ARK.k,R=v=>Math.round(v*k);setMapSize(R(ARKW),R(ARKH));solid.fill(0);rungM.fill(0);waterM.fill(0);NS.water=[];sump=H+400;const F=ARKF,n=22,low=[],
    put=(x0,x1,y,h,rung,lo)=>{for(const[a,b]of[[R(x0),R(x1)],[W-R(x1),W-R(x0)]])for(let v=Math.max(0,y);v<Math.min(H,y+h);v++){if(lo)low.push([v*W+a,v*W+b]);solid.fill(1,v*W+a,v*W+b);if(rung)rungM.fill(1,v*W+a,v*W+b)}};
  put(0,ARKW/2+2,R(F.deck),H);put(0,F.end,R(F.shelf),R(24));put(0,6,0,H);
  for(let i=0;i<n;i++)put(F.end+i*14,F.end+i*14+14,R(F.shelf+i*(F.sill-F.shelf)/n),i>15?2:R(22),i>15,i>15);
  put(F.foot,F.tip,R(F.sill),2,true,true);ARK.low=low;ARK.lowOn=true}
function arkLow(t){const on=t.y+1<=Math.round(ARKF.sill*ARK.k)||t.air&&t.vy>0&&t.y+1<Math.round(ARKF.deck*ARK.k)-9;if(on===ARK.lowOn)return;ARK.lowOn=on;for(const[a,b]of ARK.low)solid.fill(on?1:0,a,b)}

/* ---- the picture ---- put together whenever something changes, in lots: the weather outside, the room, the glass of the vats (over whoever's in them), the light, and what goes over the trooper */
const arkLay=(g,l,a=l.opacity)=>{const k=l.k||1;g.globalAlpha=a;g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,l.x,l.y,l.w*k,l.h*k)};
// a piece four times up with hard edges, for anything that's drawn leaning or moving: brought back down it keeps its pixels
const ARK_UP={},arkUp=(k,a,sx,sy,w,h)=>{let c=ARK_UP[k];if(!c){c=ARK_UP[k]=mk(w*4,h*4);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(ARK.im[a],sx,sy,w,h,0,0,w*4,h*4)}return c};
const arkIs=(l,p)=>l.path.startsWith(p);
function arkBuild(){const F=arkNow(),L=ARK.D.layers.filter(l=>l.when==='always'||F.has(l.when)),set=(k,w,h)=>{const c=ARK[k]||(ARK[k]=mk(w,h)),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;return g};
  const g=set('room',ARKW,ARKH),f=set('front',ARKW,60),v=set('glass',380,200);f.setTransform(1,0,0,1,0,-420);v.setTransform(1,0,0,1,0,-590);
  for(const l of L)if(!arkIs(l,'00-'))arkLay(l.over?f:/^vat\/.\/(glass|led)/.test(l.path)?v:g,l);
  /* the window by itself, for up close */{const q=set('alone',ARKW,ARKH);for(const l of ARK.D.layers)if(l.when==='look'||arkIs(l,'02-window/')&&(l.when==='always'||F.has(l.when)))arkLay(q,l)}
  arkPlain(F);ARK.win=ARK.D.panes.filter(p=>F.has(p.id+'.lit'));ARK.wetR=arkWet(ARK_WET,ARK.room,true);ARK.wetL=arkWet(ARK_POOL,arkPool(),false);
  g.globalAlpha=1;ARK.hang=ARK.D.swing.filter(q=>q.when==='always'||F.has(q.when));ARK.sky=L.filter(l=>arkIs(l,'00-'));ARK.wet=[0,1,2,3].filter(i=>F.has(`vat.${i}.active`));ARK.body=[0,1,2,3].filter(i=>F.has(`vat.${i}.occupied`));ARK.fire=ARK.D.flames.filter(q=>F.has(q[3]));ARK.glowT=-1;
  // what he's working on: found, and not bought. Four on the front hooks, any more behind them
  ARK.hung=F.has('glazier')?GLZ_ART.filter(id=>F.has(id+'.drawn')&&!F.has(id+'.lit')).slice(0,7).map((id,i)=>({id,x:i<4?1290+71*i:1326+71*(i-4),y:i<4?[178,196,182,204][i]:166,back:i>3})):[];
  ARK.crew=F.has('squad')?[1548,1592,1640].map((x,i)=>({team:ARK.team,name:'',x:x*ARK.k,y:ARKF.deck*ARK.k-1,vx:0,vy:0,hp:100,alive:true,face:i===1?-1:1,aim:.62,air:false,anim:0,moving:false,lastPow:{}})):[];arkLights(F);arkPlates()}
/* the light, at half size, redrawn eight times a second like the rooms. Cloud goes past behind the window, so each pane's light comes and goes in its turn */
let ARK_GLO=null;const arkGlo=()=>{if(!ARK_GLO){ARK_GLO=mk(64,64);const g=ARK_GLO.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,170,82,.55)');q.addColorStop(.35,'rgba(255,140,52,.2)');q.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}return ARK_GLO};
/* candlelight goes down before anybody does, so they stand in front of it (2 Jan, Jarred: "the candles float in front of the character"). Everything else is light in the air, and goes over them */const ARK_LAMPS=[[382,628],[558,712],[592,744],[1216,712],[1182,744],[1466,704]],ARK_OVER=[[630,226],[768,142],[1006,142],[1144,226]];
function arkGlow(){const t=time,n=Math.floor(t*8);if(ARK.glowT===n)return;ARK.glowT=n;const c=ARK.glow||(ARK.glow=mk(ARKW/2,Math.ceil(ARKH/2)));let g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(.5,0,0,.5,0,0);g.globalCompositeOperation='lighter';
  const q=reduce?0:t;arkBloom(g,q);
  // the four lamps in front of the window, and the one over the range
  for(const[x,y,r]of[...ARK_OVER,[254,216,.7]]){const k=r||1,v=g.createLinearGradient(0,y,0,y+210*k);v.addColorStop(0,'rgba(206,220,255,.2)');v.addColorStop(1,'rgba(206,220,255,0)');g.globalAlpha=1;g.fillStyle=v;g.beginPath();g.moveTo(x-28,y);g.lineTo(x+28,y);g.lineTo(x+92*k,y+210*k);g.lineTo(x-92*k,y+210*k);g.fill()}
  for(const i of ARK.wet){const x=72+86*i,C=ARK.body.includes(i)?TEAM[i].rgb:[190,214,255],z=g.createRadialGradient(x,690,10,x,690,118),a=.26+.03*Math.sin(q*1.6+i*2);z.addColorStop(0,`rgba(${C},${a})`);z.addColorStop(1,`rgba(${C},0)`);g.fillStyle=z;g.fillRect(x-118,572,236,236)}
  /* whoever's in a vat is between you and its lamp */g.globalCompositeOperation='destination-out';g.globalAlpha=.86;for(const i of ARK.body)g.fillRect(46+86*i,640,52,94);g.globalCompositeOperation='lighter';
  const G=arkGlo(),sp=(x,y,r,a)=>{g.globalAlpha=Math.min(1,a);g.drawImage(G,x-r,y-r,r*2,r*2)};arkOver(g,n);{const c=ARK.glowB||(ARK.glowB=mk(ARKW/2,Math.ceil(ARKH/2)));g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(.5,0,0,.5,0,0);g.globalCompositeOperation='lighter'}ARK.fire.forEach(([x,y,h],i)=>sp(x,y-h,22+h*3,.16+.3*(reduce?.5:v2h(n+i*3,i,2))));sp(382,628,56,.3+.2*(reduce?.5:v2h(n>>1,1,9)));if(ARK.has.has('reliquary.2'))sp(1436,568,56,.3+.2*(reduce?.5:v2h(n>>1,2,9)));}
// what comes out of the two doors
function arkOver(g,n){for(const s of ARKS)if(s.door&&arkHere(s)){const on=arkAjar(s),C=s.door==='arms'?[90,184,255]:[255,198,74],y=ARKF.shelf-26,r=on?156:88,w=s.door==='arms'?.55+.45*v2h(n,7):.85+.15*v2h(n>>1,8),z=g.createRadialGradient(s.x,y,0,s.x,y,r);z.addColorStop(0,`rgba(${C},${(on?.34:.2)*w})`);z.addColorStop(1,`rgba(${C},0)`);g.globalAlpha=1;g.fillStyle=z;const fy=ARKF.shelf;g.fillRect(s.x-r,y-r,r*2,r+fy-y);/* and over the lip of the gallery, where it gives out sooner. (1 Jan, Jarred: "cut off at the bottom") */g.save();g.translate(0,fy);g.scale(1,.42);g.translate(0,-fy);g.fillRect(s.x-r,fy,r*2,r);g.restore()}}
/* round each light in the window, its colour on the stone, and a shaft leaning out from the middle: the same as the window at the end of a climb (winScene). The glass keeps its blacks: what a pane gets is
   its own colour coming up, and the leaded glass round it the same */
function arkBloom(g,q){const sky=(x,y)=>winSky((x-550)/75,y>400?2.7:0,q);for(const p of ARK.win){const C=PNC[PANES[p.id].c][3].join(),mx=p.x+33,my=p.y+90,r=172,z=g.createRadialGradient(mx,my,20,mx,my,r),a=sky(p.x,p.y),e=(mx-887)*.12,v=g.createLinearGradient(0,my,0,770);z.addColorStop(0,`rgba(${C},${.17*a})`);z.addColorStop(1,`rgba(${C},0)`);g.globalAlpha=1;g.fillStyle=z;g.fillRect(mx-r,my-r,r*2,r*2);
    v.addColorStop(0,`rgba(${C},${.07*a})`);v.addColorStop(1,`rgba(${C},.02)`);g.fillStyle=v;g.beginPath();g.moveTo(mx-30,my);g.lineTo(mx+30,my);g.lineTo(mx+36+e,770);g.lineTo(mx-36+e,770);g.fill()}
  if(ARK.win.length){g.globalCompositeOperation='destination-out';g.globalAlpha=.94;{const c=arkRing().cut;for(const p of ARK.D.panes)g.drawImage(c,p.x-12,p.y-12)}g.globalCompositeOperation='lighter';for(const l of ARK.D.layers)if(arkIs(l,'02-window/lit/')||arkIs(l,'02-window/ornament/')){const p=ARK.win.find(o=>o.id+'.lit'===l.when);if(p)arkLay(g,l,clamp((sky(p.x,p.y)-.75)*.5,0,.5))}}}
/* what light there is, for the trooper's edges */
function arkLights(F){const k=ARK.k,C=[184,206,242],A=[255,178,96],L=[[254,240,190,C,.6],...ARK_LAMPS.map(([x,y])=>[x,y,84,A,.5]),[1690,640,240,C,.6],[887,480,420,C,.35]],on=(c,...l)=>{if(c)L.push(l)};
  on(F.has('smith'),270,430,140,[90,184,255],.7);on(F.has('glazier'),1592,430,140,[255,198,74],.7);on(F.has('reliquary'),1424,720,130,A,.6);on(F.has('reliquary'),1184,740,110,A,.6);on(F.has('stores'),590,740,110,A,.6);for(let i=0;i<4;i++)on(F.has(`vat.${i}.active`),72+86*i,680,110,F.has(`vat.${i}.occupied`)?TEAM[i].rgb:[170,214,255],.6);
  for(const p of ARK.D.panes)on(F.has(p.id+'.lit'),p.x+33,750,110,(PNC[PANES[p.id].c]||[])[3]||C,p.row?.8:.3);ARK.L=L.map(([x,y,r,c,i])=>({x:x*k,y:y*k,r:r*k,c,i,h:.02}))}

/* ---- in and out ---- */
function arkLoad(){return ARK.wait||(ARK.wait=fetch('assets/ark/ark.json').then(r=>{if(!r.ok)throw new Error('assets/ark/ark.json: '+r.status);return r.json()}).then(D=>Promise.all(D.atlases.map(f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('assets/ark/'+f+' didn\u2019t load'));i.src='assets/ark/'+f}))).then(im=>{ARK.D=D;ARK.im=im;arkDom();arkMode(relRec().runs>0?'save':'first')})))}
function arkOpen(id){if(!ARK.D){arkLoad().then(()=>arkOpen(id)).catch(e=>{ARK.wait=null;console.error(e)});return}
  if(!S.ark&&ARK.mode==='save')arkMode('save');// whatever you've done since
  arkFloor();$('#banner').classList.remove('show');const s=ARKS.find(q=>q.id===(id||'vat'+ARK.team)),T=ARK.team,t={team:T,name:TEAM[T].names[0],x:s.x*ARK.k,y:Math.round((s.up?ARKF.shelf:ARKF.deck)*ARK.k)-1,vx:0,vy:0,hp:100,alive:true,face:id?s.f:1,aim:0,air:false,anim:0,moving:false,lastPow:{}};
  S.mode='hot';S.cfg=Object.assign(mkCfg('hot',[T],false),{mode:'hot'});S.train=S.esc=S.cut=S.jet=S.saw=S.nave=S.rose=null;S.stag=false;S.paused=false;S.team=T;S.active=t;S.weapon=['jet','jet','jet','jet'];
  troopers=[t];projs=[];parts=[];texts=[];corpses=[];LH.clear();LP.clear();LS.x=LS.y=0;shake=0;if(!S.ark){ARK.snap=true;ARK.look=false;ARK.see=0}ARK.t=t;ARK.goal=ARK.home=ARK.near=ARK.knock=null;ARK.lay='';S.ark=true;
  $('#ov').hidden=true;document.body.classList.add('ark','intitle');$('#ark').hidden=false;arkPlates()}
// a battle's starting (it may have been started from in here), or you're going back to the title
function arkOff(){if(!S.ark)return;S.ark=false;ARK.was=false;arkUnwipe();ARK.goal=null;arkLook(false);document.body.classList.remove('ark');$('#ark').hidden=true}
function arkQuit(){ARK.home=null;arkOff();$('#ov').hidden=false}
// back from whatever you left the room to do: you're standing where you left it
function arkHome(){const id=ARK.home;if(id)arkOpen(id)}

/* ---- walking ---- */
const arkAs=fn=>{const p=S.phase;S.phase='aim';try{return fn()}finally{S.phase=p}};
function arkUpdate(dt){const t=ARK.t;updParts(dt);t.moving=false;ARK.see=ARK.look?1:0;/* through a door and back out of it: the room comes back the way it went */{const m=flowTop(),w=!!m&&/^(gunM|glzM)$/.test(m.id);if(ARK.was&&!m)arkWipe();ARK.was=w}if(flowTop()){ARK.goal=null;LH.clear();LP.clear();arkAs(()=>updTrooper(t,dt));return}
  arkLow(t);let ax=axX(),jmp=pressed('jump');if(ARK.knock||ARK.wipe&&ARK.wipe.mid)ax=0,jmp=false;if(ax||jmp){ARK.goal=null;if(ARK.look){arkLeave();ax=0;jmp=false}}const free=!t.air&&!t.skid&&!(t.down>0)&&!(t.crouch>0)&&!(t.recover>0);
  if(ARK.goal&&free)[ax,jmp]=arkSteer(t,ARK.goal);
  arkAs(()=>{if(free){if(ax){t.face=Math.sign(ax);walk(t,Math.sign(ax),dt,Math.max(.45,Math.abs(ax)))}if(jmp)jump(t)}updTrooper(t,dt)});if(ARK.t!==t)return;/* somebody else has stepped out */
  const px=t.x/ARK.k,py=(t.y+1)/ARK.k,n=t.air?null:ARKS.filter(s=>arkHere(s)&&Math.abs(px-s.x)<s.d&&Math.abs(py-(s.up?ARKF.shelf:ARKF.deck))<7).sort((a,b)=>Math.abs(px-a.x)-Math.abs(px-b.x))[0];if((n||null)!==ARK.near){ARK.near=n||null;arkPlates()}}
/* the way to a spot: up is round to the end of the nearer stairs and a hop onto them, down is off the end */
function arkSteer(t,g){const k=ARK.k,x=t.x/k,dx=g.x-x,near=1.3/k,deck=(t.y+1)/k>ARKF.deck-7,m=ARKW/2,side=q=>q<m?-1:1;
  if(!g.up===deck&&(!g.up||side(x)===side(g.x))&&Math.abs(dx)<near){ARK.goal=null;if(g.s){t.face=g.s.f;arkEnter(g.s)}return[0,false]}
  if(g.up&&deck){const s=side(g.x),j=s<0?ARKF.jump:ARKW-ARKF.jump;if(Math.abs(j-x)>=near)return[Math.sign(j-x),false];t.face=s;return[0,true]}
  if(!deck&&(!g.up||side(x)!==side(g.x)))return[x<m?1:-1,false];
  return[Math.sign(dx),false]}
// first press walks you there and goes in. Pressing it again on the way goes straight in
function arkTo(s){if(ARK.near===s||ARK.goal&&ARK.goal.s===s){ARK.goal=null;arkEnter(s);return}ARK.goal={x:s.x,up:s.up,s}}
function arkEnter(s){initAudio();LH.clear();LP.clear();if(ARK.knock||ARK.wipe&&ARK.wipe.mid)return;if(s.vat!==undefined){s.go();return}ARK.home=s.id;if(!s.thru){s.go();return}
  // a door swings in, and then you're through it
  ARK.knock=s;if(s.door)sfx('thud');arkWipe(()=>{if(ARK.knock!==s)return;ARK.knock=null;if(S.ark)s.go()},s.door?110:0)}
/* ---- going through ---- (Jarred: "a quick pixellate + fade to black transition. Just real quick to give a sense of temporal shift") The picture goes to bigger and bigger squares as it goes dark, whatever
   you've gone to opens in the black, and it comes back the same way. Under half a second. With nothing to do in the middle, it's only the coming back. lead: a moment for the door to move first */
function arkWipe(mid,lead=0){if(ARK.wipe&&ARK.wipe.mid)return;if(reduce){if(mid)mid();return}const now=performance.now(),w=ARK.wipe={t:now+lead,mid,u:mid?0:now};if(mid)setTimeout(()=>{if(ARK.wipe!==w)return;w.mid=null;w.u=performance.now();mid()},lead+170)}
function arkUnwipe(){ARK.wipe=null;document.body.classList.remove('arkwipe');const f=$('#arkF');if(f)f.style.opacity=0}
function arkBreak(){const w=ARK.wipe;if(!w)return;const now=performance.now(),k=w.mid?clamp((now-w.t)/150,0,1):1-clamp((now-w.u-30)/210,0,1);if(!w.mid&&k<=0){arkUnwipe();return}const i=Math.round(k*6),f=$('#arkF');document.body.classList.toggle('arkwipe',i>0);if(f)f.style.opacity=[0,.04,.16,.36,.62,.86,1][i];if(!i)return;
  const n=Math.round([1,3,6,10,16,24,34][i]*DPR),W2=Math.max(1,Math.ceil(cv.width/n)),H2=Math.max(1,Math.ceil(cv.height/n)),c=ARK.sq||(ARK.sq=mk(1,1)),g=c.getContext('2d');c.width=W2;c.height=H2;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(cv,0,0,cv.width,cv.height,0,0,cv.width/n,cv.height/n);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,W2*n,H2*n)}
const arkLeave=()=>{if(ARK.look&&!(ARK.wipe&&ARK.wipe.mid))arkWipe(()=>arkLook(false))};
const arkAjar=s=>ARK.knock===s||ARK.near===s||ARK.over===s.id;

/* ---- drawing ---- */
/* ---- afloat ---- (Jarred: "a SMALL amount of roil to the Ark to make it feel afloat?") Two swells that never quite agree. The room leans about a third of a degree and lifts a little; whatever
   hangs hangs straight, so it swings; and the sea outside leans the other way. It settles while you're up close, and there's none for anyone who's asked for less motion.
   rl, rv: the room's lean and lift. rs: what hangs. ro, oh: the view outside */
const ARK_SWAY=[0,1,2.2],ARK_LEAN=.0056;
function arkSwell(){const A=reduce?0:ARK_SWAY[ARK.sway],t=time,a=u=>Math.sin(u*.61)*.62+Math.sin(u*.41+1.7)*.38,c=ARK.see?0:1;ARK.rl=a(t)*ARK_LEAN*A*c;ARK.rv=(Math.sin(t*.73+.6)*.6+Math.sin(t*.37)*.4)*1.1*A*c;
  ARK.rs=-a(t-.55)*ARK_LEAN*A*3.6;ARK.ro=-a(t)*ARK_LEAN*A*2.6;ARK.oh=(Math.sin(t*.52+2)*.65+Math.sin(t*.83)*.35)*7*A}
function arkFit(){const pad=coarse?(ch>cw?118:34):0,A=reduce?0:ARK_SWAY[ARK.sway],z=Math.max(cw/W,(ch-pad)/H,coarse?.65/ARK.k:0),mx=ch/z/2*ARK_LEAN*A+.4,my=cw/z/2*ARK_LEAN*A+1.2*A;scale=Math.max(cw/(W-2*mx),(ch-pad)/(H-2*my),coarse?.65/ARK.k:0);return[cw/scale,ch/scale,pad/scale,mx,my]}
// up close it's the window and the light it throws, and nothing of the ship (Jarred: "an abstracted version without any of the rest of the ship"). It takes whatever room the card leaves it
const ARK_SEE=()=>ch<520?[566,40,642,672]:[546,24,682,838];
function arkSee(){const tall=ch>cw,c=$('#arkC'),w=cw-(tall?0:c.offsetWidth+14),h=ch-(tall?c.offsetHeight+8:0)-20,[x,y,a,b]=ARK_SEE(),s=Math.min(w/a,h/b);return[s/ARK.k,(x+a/2-w/2/s)*ARK.k,(y+b/2-(h/2+10)/s)*ARK.k]}
function arkAlone(pic){pic();ctx.save();/* the city, inside the arch */ctx.beginPath();ctx.moveTo(548,620);ctx.lineTo(548,584);ctx.arc(1155,584,607,Math.PI,Math.PI+1.118);ctx.lineTo(887,40);ctx.arc(619,584,607,-1.118,0);ctx.lineTo(1226,620);ctx.closePath();ctx.clip();const l=ARK.sky[0],x=l.x+l.w,y=l.y+l.h;ctx.translate(x,y+ARK.oh*.6);ctx.rotate(ARK.ro);ctx.translate(-x,-y);ctx.drawImage(arkUp(l.path,l.atlas,l.sx,l.sy,l.w,l.h),l.x,l.y,l.w*2,l.h*2);arkStorm(l);ctx.restore();ctx.save();ctx.beginPath();ctx.rect(548,20,678,604);ctx.clip();arkRain();ctx.restore();ctx.globalAlpha=1;
  /* the rain's only behind glass */ctx.fillStyle='#020306';ctx.beginPath();ctx.rect(300,-400,1174,1024);ctx.moveTo(548,624);ctx.lineTo(548,584);ctx.arc(1155,584,607,Math.PI,Math.PI+1.118);ctx.lineTo(887,40);ctx.arc(619,584,607,-1.118,0);ctx.lineTo(1226,624);ctx.closePath();ctx.fill('evenodd');
  ctx.drawImage(ARK.alone,0,0);arkFlashIn(1);arkShine(ARK.wetL);const n=Math.floor((reduce?0:time)*8);if(ARK.bloomT!==n){ARK.bloomT=n;const c=ARK.bloom||(ARK.bloom=mk(ARKW/2,500)),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(.5,0,0,.5,0,0);g.globalCompositeOperation='lighter';arkBloom(g,n/8)}
  ctx.globalCompositeOperation='lighter';ctx.drawImage(ARK.bloom,0,0,ARKW,1000);ctx.globalCompositeOperation='source-over';arkMark()}
function arkDraw(dt){if(ARK.was&&!ARK.wipe)return;/* somebody's room is over the top of all of it */arkSwell();const t=ARK.t,[vw,vh,pad,mx,my]=arkFit(),in_=(v,a,b)=>a>b?(a+b)/2:clamp(v,a,b),tx=in_(t.x-vw/2+t.face*Math.min(18,vw*.05),mx,W-mx-vw),ty=in_(t.y-vh*.66,my,H+pad-my-vh),k=ARK.snap?1:1-Math.exp(-dt*4),c=ARK.cam||(ARK.cam={x:tx,y:ty});c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;ARK.snap=false;cam.x=c.x;cam.y=c.y;
  if(ARK.see>0){const e=ARK.see*ARK.see*(3-2*ARK.see),[s,x,y]=arkSee(),z=1/(1/scale+(1/s-1/scale)*e);cam.x+=(x-cam.x)*e;cam.y+=(y-cam.y)*e;scale=z}
  const z=DPR*scale,q=z*ARK.k,cs=Math.cos(ARK.rl),sn=Math.sin(ARK.rl),CX=cv.width/2,CY=cv.height/2,lean=(v,dx=0,dy=0)=>{const ex=-cam.x*z-CX+dx,ey=(ARK.rv-cam.y)*z-CY+dy;ctx.setTransform(v*cs,v*sn,-v*sn,v*cs,CX+ex*cs-ey*sn,CY+ex*sn+ey*cs)},pic=()=>{lean(q);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'},room=()=>lean(z);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowColor='transparent';ctx.fillStyle='#030407';ctx.fillRect(0,0,cv.width,cv.height);
  if(ARK.see>0){arkAlone(pic);arkBreak();arkPlace();return}
  pic();for(const l of ARK.sky){const x=l.x+l.w,y=l.y+l.h,sea=l.path==='00-vistas/flood';ctx.save();if(l.path!=='00-vistas/porthole'){ctx.translate(x,y+ARK.oh*(sea?1:.6));ctx.rotate(ARK.ro);ctx.translate(-x,-y)}ctx.globalAlpha=1;ctx.drawImage(arkUp(l.path,l.atlas,l.sx,l.sy,l.w,l.h),l.x,l.y,l.w*2,l.h*2);arkStorm(l);if(sea)arkSea();ctx.restore()}arkRain();arkSpray();ctx.globalAlpha=1;
  ctx.drawImage(ARK.room,0,0);arkFlashIn();arkShine(ARK.wetR);arkMark();arkPort();arkKettle();arkBodies();arkHang();arkSwing();arkDoors();arkGlow();ctx.globalCompositeOperation='lighter';ctx.drawImage(ARK.glowB,0,0,ARKW,ARK.glowB.height*2);ctx.globalCompositeOperation='source-over';arkFlames();
  // a little light behind anyone, so a dark trooper stands off a dark room, and a shadow under their feet
  room();FRAME_L=ARK.L;FRAME_DT=dt;const one=o=>{const g=ctx.createRadialGradient(o.x,o.y-13,0,o.x,o.y-13,30);g.addColorStop(0,'rgba(196,214,250,.2)');g.addColorStop(1,'rgba(196,214,250,0)');ctx.fillStyle=g;ctx.fillRect(o.x-30,o.y-43,60,60);if(!o.air){ctx.fillStyle='rgba(2,3,8,.6)';ctx.fillRect(o.x-7,o.y,14,1.5)}arkAs(()=>drawTrooper(o))};
  for(const o of ARK.crew)one(o);
  for(const p of parts)if(p.k==='smoke'){const a=Math.max(0,p.life/p.max);ctx.fillStyle=`rgba(190,202,224,${a*.3})`;const s=p.s*(1.5-a*.5);ctx.fillRect(p.x-s/2,p.y-s/2,s,s)}
  one(t);for(const p of parts)if(p.k==='mote'){ctx.globalAlpha=Math.max(0,Math.min(1,p.life/p.max*1.4));ctx.fillStyle=p.col;ctx.fillRect(p.x-.7,p.y-.7,1.4,1.4)}ctx.globalAlpha=1;
  pic();ctx.globalCompositeOperation='lighter';ctx.drawImage(ARK.glow,0,0,ARKW,ARK.glow.height*2);ctx.globalCompositeOperation='source-over';ctx.drawImage(ARK.front,0,420);
  if(ARK.lines){room();ctx.fillStyle='rgba(96,232,255,.9)';for(let x=0;x<W;x++)for(let y=1;y<H;y++)if(solid[y*W+x]&&!solid[(y-1)*W+x])ctx.fillRect(x,y,1,1)}
  arkBreak();arkPlace()}
/* ---- lightning ---- (2 Jan, Jarred: "When there's lightning out the Great Window while some panes are empty, you should still see the lightning through those, over the city. Likewise, through the uncoloured
   glass") the same strikes that already came up in the coloured lights (winSky). The cloud goes pale with the city black against it, a bolt comes down behind the towers, and every bit of plain glass lights up.
   arkBoltT: how long since this one struck, and which it is */
const arkBoltT=()=>{const u=(reduce?10:time)+9,n=Math.floor(u/31);return[u-n*31,n]},arkFlash=()=>{const z=arkBoltT()[0];return z<.12?1:z<.24?.16:z<.4?.72:z<.7?.26*(1-(z-.4)/.3):0};
function arkStorm(l){const f=arkFlash();if(!f)return;const q=ARK.D.layers.find(o=>o.path==='flash/'+l.path.slice(10));if(!q)return;ctx.globalAlpha=.94*f;ctx.drawImage(arkUp(q.path,q.atlas,q.sx,q.sy,q.w,q.h),q.x,q.y,q.w*2,q.h*2);
  const[z,n]=arkBoltT(),key=n+q.path;if(z<.4&&(z<.13||z>.24)){if(ARK.boltK!==key){ARK.boltK=key;ARK.bolt=arkBolt(q,n)}ctx.globalAlpha=Math.min(1,f*1.3);ctx.imageSmoothingEnabled=false;ctx.drawImage(ARK.bolt,q.x,q.y,q.w*2,q.h*2);ctx.imageSmoothingEnabled=true}ctx.globalAlpha=1}
// one bolt: it only ever shows where there's sky, so the towers stand in front of it
function arkBolt(q,n){const c=mk(q.w,q.h),g=c.getContext('2d'),sea=q.w<200,x0=sea?24+v2h(n,1,71)*64:q.w*(.14+.72*v2h(n,1,70)),y1=sea?92:300,run=(x,y,to,w,s,d)=>{for(let i=0;y<to&&i<400;i++){const L=3+v2h(i,s,72)*9|0,dx=(v2h(i,s,73)-.5)*1.9+d;for(let j=0;j<L&&y<to;j++,y++){x+=dx;g.fillStyle='rgba(190,212,255,.5)';g.fillRect((x|0)-1,y|0,w+2,1);g.fillStyle='#fff';g.fillRect(x|0,y|0,w,1)}if(w>1&&v2h(i,s,74)<.3&&y<to*.8)run(x,y,y+18+v2h(i,s,75)*(sea?18:64),1,s*7+i,(v2h(i,s,76)<.5?-1:1)*(.5+v2h(i,s,77)*.7))}};
  run(x0,0,y1,sea?1:2,n+3,(.5-x0/q.w)*.3);g.globalCompositeOperation='destination-in';const k=mk(q.w,q.h),h=k.getContext('2d',{willReadFrequently:true});h.drawImage(ARK.im[q.atlas],q.sx,q.sy,q.w,q.h,0,0,q.w,q.h);const I=h.getImageData(0,0,q.w,q.h),D=I.data;for(let i=3;i<D.length;i+=4)D[i]=D[i]===255?255:0;h.putImageData(I,0,0);g.drawImage(k,0,0);return c}
// the plain glass, and what comes through it onto the stone
function arkFlashIn(alone){const f=arkFlash();if(!f)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=f*.9;ctx.imageSmoothingEnabled=false;if(ARK.plain)ctx.drawImage(ARK.plain,...ARK.plainAt);ctx.imageSmoothingEnabled=true;ctx.globalAlpha=f;
  const empty=1-ARK.win.length/ARK.D.panes.length,z=ctx.createRadialGradient(887,520,60,887,520,470);z.addColorStop(0,`rgba(176,198,240,${.16+.16*empty})`);z.addColorStop(1,'rgba(176,198,240,0)');ctx.fillStyle=z;if(!alone)ctx.fillRect(417,620,940,270);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
/* the glass nobody's colour is in: its own shapes, pale, as they'd be with the sky lit behind them */
function arkPlain(F){const l=ARK.D.layers.find(q=>q.path==='02-window/glass'),c=mk(l.w,l.h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,0,0,l.w,l.h);g.globalCompositeOperation='destination-out';for(const q of ARK.D.layers)if(arkIs(q,'02-window/ornament/')&&F.has(q.when))g.drawImage(ARK.im[q.atlas],q.sx,q.sy,q.w,q.h,(q.x-l.x)/2,(q.y-l.y)/2,q.w,q.h);
  const I=g.getImageData(0,0,l.w,l.h),D=I.data;for(let i=0;i<D.length;i+=4){const y=(i/4/l.w|0)*2+l.y,v=D[i+2];if(y>612||v<18){D[i+3]=0;continue}const k=Math.min(1,.25+(v-18)/60);D[i]=150*k+40;D[i+1]=170*k+44;D[i+2]=212*k+46}g.putImageData(I,0,0);ARK.plain=c;ARK.plainAt=[l.x,l.y,l.w*2,l.h*2]}
/* the rain is outside: it goes down behind the room, so the lead and the hull cut it out for themselves */
const arkDrop=(x,y,n)=>{/* a slanting run of its pixels */for(let r=0;r<n;r+=2)ctx.rect(Math.round((x-r*.84)/2)*2,Math.round(y/2)*2+r*2,2,4)};
function arkRain(){const t=reduce?0:time;for(let b=0;b<4;b++){ctx.beginPath();for(let i=b;i<480;i+=4){const sea=i<140,w=sea?250:780,z=(b+v2h(i,22))/4,h=sea?340:760,y=(v2h(i,7)*h+(240+340*z)*t)%h+(sea?480:-30),x=(sea?1560:500)+((v2h(i,97)*w-y*.42)%w+w)%w;arkDrop(x,y,3+z*7|0)}ctx.fillStyle=`rgba(221,232,254,${.13+.1*b})`;ctx.fill()}}
// and down the porthole, which is painted shut
function arkPort(){const t=reduce?0:time;ctx.save();ctx.beginPath();ctx.arc(1553,265,28,0,6.2832);ctx.clip();ctx.beginPath();for(let i=0;i<22;i++){const z=v2h(i,5,3),y=(v2h(i,6,3)*80+(200+160*z)*t)%80+222,x=1524+((v2h(i,7,3)*64-y*.42)%64+64)%64;arkDrop(x,y,3+z*4|0)}ctx.fillStyle='rgba(221,232,254,.36)';ctx.fill();ctx.restore()}
/* the sea past the hatch. (Jarred: "needs to change a bit more. It's currently just moving laterally") Ridges of water that come AT the ship: each one starts out in the mist, grows as it gets here,
   heaps up, whitens along the top, has the wind take the top off it, and goes down under the rail. Every ridge has a shape of its own and keeps changing it. Laid from the far one to the near one. In its
   own pixels, two of the picture's to one, ten times a second, in the painting's colours */
const arkNz=(x,a)=>{const i=Math.floor(x),u=x-i,k=u*u*(3-2*u);return v2h(i,a,31)*(1-k)+v2h(i+1,a,31)*k};
const ARK_SEAC=(()=>{const P=[[15,21,33],[24,32,49],[35,46,67],[51,64,88],[74,89,116],[106,121,149],[148,163,189],[206,217,235]],o=[];for(let i=0;i<29;i++){const u=i/4,a=Math.min(6,Math.floor(u)),f=u-a;o.push(P[a].map((v,c)=>Math.round(v+(P[a+1][c]-v)*f)))}return o})();
function arkSea(){const w=108,h=80,t=reduce?4:time,n=Math.floor(t*10);if(ARK.seaT!==n){ARK.seaT=n;const c=ARK.sea||(ARK.sea=mk(w,h)),g=c.getContext('2d'),I=ARK.seaI||(ARK.seaI=g.createImageData(w,h)),D=I.data,V=ARK.seaV||(ARK.seaV=new Float32Array(w*h)),u=n/10,go=u*.21,f=go-Math.floor(go),K=Math.floor(go);V.fill(-1);
    for(let i=13;i>=0;i--){const z=.95+(i+1-f)*1.55,id=i+K,far=Math.min(1,Math.pow(z/19,.7)),S=78/z,y0=9+S,big=.72+.5*v2h(id,1,50),p1=v2h(id,2,50)*6.28,p2=v2h(id,3,50)*6.28,p3=v2h(id,4,50)*6.28,way=v2h(id,5,50)<.5?-1:1,
        /* they come up out of nothing at the back, and sink at the front */on=Math.min(1,(13-i+f)/2.5)*(1+.22*(1-far)),H=X=>big*on*(.34+.30*Math.sin(X*.95+p1+way*u*.34)+.17*Math.sin(X*2.1+p2-way*u*.52)+.06*Math.sin(X*4.7+p3+u*1.1));
      for(let x=0;x<w;x++){const X=(x-w/2)*z/62,a=H(X),sl=i>7?0:(H(X+.04*z)-H(X-.04*z))/(.08*z),y=Math.round(y0-S*a),top=a/(big*on+.01),cap=top>.5&&i<10?Math.max(0,(top-.5)*2.6+(arkNz(X*2.2+u*.3,id)-.5)*1.5)*(1-.55*far):0,th=cap>.35?Math.max(1,Math.round(cap*(1+3.4*(1-far))*(.5+arkNz(X*7+u*.6,id+60)))):0,wall=S*.85;
        if(y>=h)continue;const to=Math.min(h,y+Math.ceil(S*1.5)+8);
        for(let q=Math.max(0,y);q<to;q++){const d=q-y,e=d/wall;let v=1.05+3.9*far+2.3*(1-.35*far)*Math.exp(-d/(1+wall*.11))-sl*1.1*(1-far)*Math.max(0,1-e)+1.15*Math.min(1,e)*(1-far*.6);
          v+=(arkNz(X*2.4+d*.05,(d/(1.6+2*(1-far))|0)+id*17)-.5)*1.05*(1-far*.7);
          if(d<th)v=7-d*.25;else if(th&&d<wall*.62&&arkNz(X*8.5/(1+z*.12)+d*.045*way,id+90)>.7+.25*e)v+=2*(1-e)*(1-far*.5);/* and it runs down the back of it in threads */V[q*w+x]=v}
        if(th)for(let m=1;m<5+4*(1-far);m++){const xx=x-Math.round(m*.9),yy=y-m;if(xx<0||yy<0)continue;const o=yy*w+xx,b=V[o]<0?5.2:V[o];if(V[o]>=0)V[o]=b+(6.6-b)*.3*cap*Math.max(0,1-m/(5+4*(1-far)))}}}
    for(let q=0;q<h;q++)for(let x=0;x<w;x++){const o=q*w+x,i=o*4;if(V[o]<0){D[i+3]=0;continue}const C=ARK_SEAC[Math.max(0,Math.min(28,Math.floor(V[o]*4+(RABAY[(q&3)*4+(x&3)]+.5)/16)))];D[i]=C[0];D[i+1]=C[1];D[i+2]=C[2];D[i+3]=Math.min(255,40+Math.max(0,q-9)*26)}
    g.putImageData(I,0,0)}ctx.imageSmoothingEnabled=false;ctx.drawImage(ARK.sea,1576,648,w*2,h*2);ctx.imageSmoothingEnabled=true}
// now and then one hits the hull, and comes up over the rail
function arkSpray(){if(reduce)return;const T=time+4,n=Math.floor(T/7.6),u=T-n*7.6;if(u>1.9||v2h(n,5,40)<.25)return;const cx=1630+v2h(n,1,40)*100;ctx.save();ctx.beginPath();ctx.rect(1590,500,184,288);ctx.clip();for(let i=0;i<46;i++){const a=v2h(i,n,41),b=v2h(i,n,42),t=u-b*.22;if(t<0)continue;const x=cx+(a-.5)*(30+150*t)-14*t,y=792-(150+150*v2h(i,n,43))*t+205*t*t;if(y>790)continue;ctx.fillStyle=`rgba(224,234,250,${Math.max(0,(.85-t*.5)*(.4+.6*b))})`;const s=b>.7?3:2;ctx.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,s,s)}ctx.restore()}
/* the candles. Each flame's a few pixels leaning on a draught that goes round the room, and now and then one nearly goes out */
function arkFlames(){const t=reduce?0:time;ARK.fire.forEach(([x,y,h],i)=>{const T=(Math.floor(t*9)+v2h(i,3,6)*9),u=Math.sin(T*1.3+i)+Math.sin(T*2.1+i*.6)*.6,X=Math.round(x/2)*2-2,Y=y,big=h>6,H=(big?5:4)+(u>.4?1:0)-(v2h(Math.floor(t*9)>>4,i,6)>.95?2:0),l=u>.9?2:u<-.9?-2:0,F=(c,a,b,w,q)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y-b*2,w*2,q*2)};ctx.globalAlpha=1;F('#ff8a1e',0,2,2,2);F('#ffd27a',0,H-1,2,H-2);if(big)F('#ff8a1e',-1,3,1,2),F('#ffd27a',2,2,1,1);F('#fff6dc',u>0?1:0,big?3:2,1,2);ctx.fillStyle='#ff8a1e';ctx.fillRect(X+(u>0?2:0)+l,Y-H*2,2,2)})}
/* ---- in the vats ---- (Jarred: "dark, obscured humanoid shapes very gently bobbing, not the sprites") a shape hanging in the murk on its line. Drawn small and stretched, so there's never an edge to it */
const ARK_BOD=[];function arkBod(i){if(ARK_BOD[i])return ARK_BOD[i];const w=32,h=52,c=mk(w,h),g=c.getContext('2d'),f=i%2?-1:1,L=(...p)=>{for(const[x0,y0,r0,x1,y1,r1]of p)for(let u=0;u<=1;u+=.04){g.beginPath();g.arc(16+f*(x0+(x1-x0)*u),y0+(y1-y0)*u,r0+(r1-r0)*u,0,6.2832);g.fill()}};g.fillStyle='#070a11';const q=[0,1.2,-1,.6][i];
  L([1,6.4,3.1,2.4,8,2.7],[.8,10,1.7,0,13,2.2],[-4.3,14.5,2.5,4.3,14.5,2.5],[0,15,4.9,-.3,22,4],[-.3,22,4,0,27,4.1]);// head bowed, neck, shoulders, chest, hips
  L([-5.6,15,2.2,-7.4,22,1.8],[-7.4,22,1.8,-6.2+q,29,1.4],[-6.2+q,29,1.5,-5.8+q,31.5,1.1],[5.6,15,2.2,7.6,21.5,1.8],[7.6,21.5,1.8,8+q*.6,28.5,1.4],[8+q*.6,28.5,1.5,8.2+q*.6,31,1.1]);// arms, floating off the sides
  L([-2.2,27,2.9,-3.2+q*.4,35.5,2.2],[-3.2+q*.4,35.5,2.2,-2.4,43.5,1.6],[-2.4,43.5,1.5,-1.6,47,1.1],[2.2,27,2.9,3.8,34.5,2.2],[3.8,34.5,2.2,2.6-q*.5,42,1.6],[2.6-q*.5,42,1.5,3.2-q*.5,45.5,1.1]);// legs, toes down
  return ARK_BOD[i]=c}
const ARK_VT=[];function arkBodies(){const t=reduce?0:time;for(const i of ARK.body){const S=ctx,v=ARK_VT[i]||(ARK_VT[i]=mk(28,50)),n=Math.floor(t*10);if(v._n!==n){v._n=n;const g=v.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.fillStyle='rgba(0,0,0,0)';g.fillRect(0,0,28,50);g.globalCompositeOperation='source-over';g.setTransform(.5,0,0,.5,-(44+86*i)/2,-318);arkBody(g,i,n/10)}ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;ctx.drawImage(v,44+86*i,636,56,100);ctx.imageSmoothingEnabled=true}
  arkMotes();ctx.globalAlpha=1;ctx.drawImage(ARK.glass,0,590)}
function arkBody(ctx,i,t){{const x=72+86*i,c=arkBod(i),[R,G,B]=TEAM[i].rgb,y=691+4*Math.sin(t*.62+i*1.9)+1.5*Math.sin(t*.27+i);ctx.save();ctx.beginPath();ctx.rect(x-27,637,54,99);ctx.clip();
    ctx.translate(x+1.6*Math.sin(t*.33+i*1.3),y);ctx.rotate([-.07,.05,-.04,.08][i]+.035*Math.sin(t*.41+i*2.3));ctx.imageSmoothingEnabled=true;ctx.globalAlpha=.4;ctx.drawImage(c,-29,-47,58,94);ctx.globalAlpha=.95;ctx.drawImage(c,-25,-42,50,83);ctx.restore();
    // and the murk it's in, which thickens towards the bottom
    const m=ctx.createLinearGradient(0,650,0,736),C=[R,G,B].map(v=>v*.3+62|0);m.addColorStop(0,`rgba(${C},0)`);m.addColorStop(1,`rgba(${C},.5)`);ctx.globalAlpha=1;ctx.fillStyle=m;ctx.fillRect(x-27,637,54,99)}
}
// what's rising through the vats that are on
function arkMotes(){const t=reduce?3:time;for(const i of ARK.wet)for(let j=0;j<13;j++){const a=i*20+j,z=v2h(a,4),y=730-(v2h(a,2)*84+t*(7+z*21))%84;ctx.fillStyle=`rgba(240,247,255,${.15+.45*z})`;ctx.fillRect(Math.round((72+86*i+(v2h(a,29)-.5)*44+Math.sin(t*1.7+a)*2)/2)*2,Math.round(y/2)*2,2,z>.7?4:2)}}
/* ---- over the Glazier ---- (Jarred: "sketched ones hanging above him ... Not sketches, either ... The empty frames") the leading of whoever he's working on, with a few bits of their glass in */
function arkHang(){const t=reduce?0:time,L=ARK.hung;for(const back of[true,false])L.forEach((o,i)=>{if(o.back!==back)return;const[a,sx,sy,w,h]=ARK.D.frames[o.id],on=ARK.over===o.id;ctx.save();ctx.globalAlpha=back?.55:1;ctx.translate(o.x,164);ctx.rotate(ARK.rs*(.8+.1*(i%3))+.006*Math.sin(t*.7+i*1.4));ctx.fillStyle='#4b566d';for(let y=0;y<o.y-164;y+=5)ctx.fillRect(-1,y,2,3);
    ctx.translate(0,o.y-168);ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(120,140,180,.07)';ctx.fillRect(-30,24,60,158);ctx.imageSmoothingEnabled=true;const fr=arkUp('f/'+o.id,a,sx,sy,w,h);ctx.drawImage(fr,-33,4,66,180);if(on){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;ctx.drawImage(fr,-33,4,66,180)}ctx.restore()})}
// lamps, lanterns and the cherub, each on its own chain
function arkSwing(){ARK.hang.forEach((q,i)=>{ctx.save();ctx.translate(q.px,q.py);ctx.rotate(ARK.rs*q.amp*(1+.12*Math.sin(time*.9+i*2)));ctx.drawImage(arkUp('s/'+q.id,q.atlas,q.sx,q.sy,q.w,q.h),q.x-q.px,q.y-q.py,q.w*2,q.h*2);ctx.restore()})}
// the Gunsmith's kettle
function arkKettle(){if(!ARK.has.has('smith.2'))return;const t=reduce?2:time;for(let i=0;i<8;i++){const u=((t*.34+i/8)%1+1)%1,r=2.5+u*7,x=496+Math.sin(u*4+i*1.7+t*.5)*3*u+u*7,y=372-u*50,G=v=>Math.round(v/2)*2;ctx.fillStyle=`rgba(196,204,220,${.34*Math.sin(Math.min(1,u*1.15)*Math.PI)})`;ctx.fillRect(G(x-r/2),G(y-r/2),G(r)||2,G(r)||2);if(r>5)ctx.fillRect(G(x-r/2)+2,G(y-r/2)-2,G(r)-4||2,G(r)+4)}}
/* ---- their light, lying down ---- (Jarred, of the window at the end of a climb: "I actually also preferred your glow on the ground in that one") the same strips, laid down the wall under the window
   and out over the wet: one to each person, ragged, a couple of pixels deep, coming and going with the cloud like their glass. arkWet keeps the stone as painted; arkShine lights it */
const ARK_WET={x:580,y:712,w:307,h:38},ARK_POOL={x:460,y:714,w:427,h:72};
// the floor up close: flags running away from you into nothing
function arkPool(){const{w,h}=ARK_POOL;if(!ARK.pool){const R=raNew(w,h);R.floor(0,0,w,h,.5,w/2,{});raLight(R,[{x:w/2,y:-26,z:30,r:150,c:[.72,.82,1.05],i:.75}]);ARK.pool=raShow(R,mk(w,h),[1])}return ARK.pool}
function arkWet(Z,src,room){const{x,y,w,h}=Z,c=mk(w,h),q=c.getContext('2d',{willReadFrequently:true});if(room){if(!ARK.win.length)return null;q.drawImage(src,x,y,w*2,h*2,0,0,w,h)}else q.drawImage(src,0,0);
  try{const B=q.getImageData(0,0,w,h).data,A=new Uint8Array(w*h),S=new Float32Array(w*h*3);
    if(room){/* not on the stairs, which are nearer: their own shape */const l=ARK.D.layers.find(o=>o.path==='room/stairs'),k=mk(w,h),g=k.getContext('2d',{willReadFrequently:true});g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,(l.x-x)/2,(l.y-y)/2,l.w,l.h);const D=g.getImageData(0,0,w,h).data;for(let i=0;i<A.length;i++)if(D[i*4+3])A[i]=1}
    else for(let r=0;r<h;r++)for(let v=0;v<w;v++){/* it gives out at the sides and towards you */const u=Math.abs(v-w/2)/(w/2),k=Math.max(0,1-Math.pow(u,3))*Math.max(0,1-Math.pow(r/h,2.2)),j=(r*w+v)*4;for(let o=0;o<3;o++)B[j+o]*=k}
    /* two people one over the other get half the width each, side by side: on top of each other they only made white */
    ARK.win.forEach((p,i)=>{const C=PNC[PANES[p.id].c][3],two=ARK.win.some(o=>o!==p&&Math.abs(o.x-p.x)<20),mx=p.x+33+(two?p.y<400?-18:18:0),lean=(mx-887)*(room?.1:.42),wd=two?.62:1;for(let r=0;r<h;r++){const u=r/h,wet=!room||r>28,j=(v2h(r,i+3)-.5)*(wet?room?9:3+u*13:3+u*4),W2=Math.round(wd*(wet?30+(room?0:u*18):24+u*3)*(wet?.62+.62*v2h(r,i,3):.84+.28*v2h(r,i,3))),x0=Math.round((mx+lean*u-x)/2-W2/2+j/2),a=room?wet?.62:.3+.26*u:.58*(1-Math.pow(u,1.5));for(let v=Math.max(0,x0);v<Math.min(w,x0+W2);v++){const k=(r*w+v)*3;for(let o=0;o<3;o++)S[k+o]+=Math.max(0,C[o]*1.34-Math.min(...C)*.5-24)*a}}});
    return{Z,B:B.slice(),A,S,c,q,I:q.createImageData(w,h),T:-1,all:!room}}catch(_){return null}}
function arkShine(R){if(!R)return;const{x,y,w,h}=R.Z,n=Math.floor((reduce?0:time)*8);if(R.T!==n){R.T=n;const{B,A,S}=R,D=R.I.data,f=new Float32Array(w),t=n/8;for(let v=0;v<w;v++)f[v]=Math.max(.3,1+(winSky((x+v*2-550)/75,3.6,t)*1.12-1.1)*1.5);
    for(let r=0;r<h;r++)for(let v=0;v<w;v++){const i=r*w+v,j=i*4,k=i*3;if(A[i]){D[j+3]=0;continue}const sh=.5+(B[j]+B[j+1]+B[j+2])/3/110,th=(RABAY[(r&3)*4+(v&3)]+.5)/16,e=f[v]*Math.min(1.4,sh);let any=0;for(let o=0;o<3;o++){const l=S[k+o]*e;any+=l;D[j+o]=Math.min(255,Math.floor(Math.min(1,(B[j+o]*(R.all?1:.8)+l)/255)*17+th*.9)*15)}D[j+3]=(R.all?D[j]+D[j+1]+D[j+2]>0:any>5)?255:0}R.q.putImageData(R.I,0,0)}
  ctx.imageSmoothingEnabled=false;ctx.drawImage(R.c,x,y,w*2,h*2);ctx.imageSmoothingEnabled=true}
/* whichever light you're pointing at, or have picked: a line of cream round the arch and their colour round that, as on the page at the end of a climb */
let ARK_RING=null;function arkRing(){if(ARK_RING)return ARK_RING;const l=ARK.D.layers.find(q=>arkIs(q,'02-window/lit/')),w=l.w+24,h=l.h+24,cut=mk(w,h),g=cut.getContext('2d');g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,12,12,l.w,l.h);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w,h);
  const ring=(r,n)=>{const c=mk(w,h),q=c.getContext('2d');for(let i=0;i<n;i++)q.drawImage(cut,Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r);q.globalCompositeOperation='destination-out';q.drawImage(cut,0,0);return c};return ARK_RING={cut,line:ring(2.5,16),halo:[4,6,8,10].map(r=>ring(r,20)),t:mk(w,h)}}
function arkMark(){for(const id of new Set([ARK.look?ARK.pane:'',ARK.pn])){const p=id&&ARK.D.panes.find(q=>q.id===id);if(!p)continue;const R=arkRing(),lit=ARK.has.has(id+'.lit'),on=ARK.look&&ARK.pane===id,ink=(c,col,a)=>{const g=R.t.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,R.t.width,R.t.height);ctx.globalAlpha=a;ctx.drawImage(R.t,p.x-12,p.y-12)};
    if(lit)for(const c of R.halo)ink(c,V2.C[PANES[id].c],.2);ink(R.line,on?'#f4e3b4':'#c9d3e6',on?1:.9);
    if(ARK.pn===id){const l=lit&&ARK.D.layers.find(q=>q.path===`02-window/lit/${id}.png`);if(l){ctx.globalCompositeOperation='lighter';arkLay(ctx,l,.24);ctx.globalCompositeOperation='source-over'}else ink(R.cut,'#c9d6f0',.14)}ctx.globalAlpha=1}}
/* ---- two doors ---- (Jarred: "Should gunsmith and glazier actually be through doors?") drawn with the room. Ajar when you're by them, with what's behind them coming and going */
function arkDoors(){const n=Math.floor((reduce?0:time)*9);for(const s of ARKS){if(!s.door||!arkHere(s))continue;const o=arkAjar(s)?1:0,a=ARK.D.doors[s.door+o],c=arkUp('d/'+s.door+o,...a),f=s.door==='arms'?.1+.3*v2h(n,7):.05+.12*v2h(n>>1,8);ctx.globalAlpha=1;ctx.drawImage(c,s.x-58,ARKF.shelf+2-172,116,180);if(o&&!reduce){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=f*.5;ctx.drawImage(c,s.x-58,ARKF.shelf+2-172,116,180);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}}

/* ---- the window, up close ---- (Jarred: "It's right there on the ark") it isn't a screen: the room comes nearer, each light is something you can press, and a card says who */
function arkLook(on,id){if(ARK.look===!!on)return;ARK.look=!!on;document.body.classList.toggle('arklook',ARK.look);const c=$('#arkC');if(!c)return;c.hidden=!on;c.dataset.id='';if(on){ARK.goal=null;arkPane(id&&PANES[id]?id:ARK.pane||GLZ_ART.find(q=>ARK.has.has(q+'.lit'))||GLZ_ART[0])}}
function arkPane(id){const again=ARK.pane===id&&ARK.look&&$('#arkC').dataset.id===id;ARK.pane=id;const lit=ARK.has.has(id+'.lit'),t=$('#arkCt');if(again&&lit){winBig(id);return}$('#arkC').dataset.id=id;for(const b of document.querySelectorAll('.arkw'))b.setAttribute('aria-pressed',String(b.dataset.id===id));winCard(t,id,lit,ARK.has.has(id+'.drawn'),arkBy(id));$('#arkCn').textContent=`${GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).length} of ${GLZ_ART.length}`}
// who found them, and when. The test buttons have no history, so theirs is made up
function arkBy(id){const o=relRec(),w=(o.who||{})[id],i=GLZ_ART.indexOf(id);return ARK.mode==='save'||w?{by:w?w+winWhen(id):'',met:glzMet()}:{by:`${TEAM[i%4].names[i*5%12]} on the ${winTh(2+i*3%11)} ascent`,met:ARK.has.has('glazier')}}
// from the end of a climb: straight to whoever you've just brought home
/* (test builds) into any of the rooms on a climb, with a made-up squad and a pocketful of glass, and back here after */
function arkVisit(r){initAudio();const on=()=>{arkOff();const back=()=>{$('#gtPick').hidden=true;quitToTitle();arkOpen();if(!reduce)arkWipe()};back.end=1;/* no doors to go back to: it's the end of the visit */gtDevRoom('',2,r,back)};if(reduce)on();else arkWipe(on)}
function arkShow(id){if(!arkTest()||!ARK.D)return false;ARK.home='window';quitToTitle();arkLook(true,id);return true}

/* ---- through the doors ---- (1 Jan, Jarred: "transition to a full screen version") the rooms they have on a climb, filling the screen (halls.js), with a list down the right */
function arkRoom(id,title,sc){const E=glzEl;let P=$('#'+id);if(!P){P=E('div','modal arkm');P.id=id;document.body.append(P)}P.replaceChildren();const p=E('div','apanel'),h=E('div','ahead'),x=E('button','','Close'),out=()=>{P.hidden=true;P.replaceChildren()};p.setAttribute('role','dialog');p.setAttribute('aria-label',title);x.type='button';x.addEventListener('click',out);const n=E('span');n.id=id+'N';h.append(E('h2','',title),n,x);const b=E('div','arkb');p.append(h,b);P.append(p);P.hidden=false;hallIn(P,sc);sc.go();if(!coarse)x.focus({preventScroll:true});return b}
const arkSide=id=>()=>{const b=document.querySelector('#'+id+' .arkb'),r=b&&b.getBoundingClientRect();return r&&r.left>60?Math.round(r.left-30):innerWidth};
const arkSaid={};const arkSay=(k,L)=>{const i=((arkSaid[k]===undefined?Math.random()*L.length|0:arkSaid[k]+1))%L.length;arkSaid[k]=i;return L[i]};
// his wall, in the Armoury on a climb (rooms.js) or behind his door
function arkWall(st){const o=relRec(),up=gunWall().flatMap(q=>q[1]).filter(id=>gunUp(o,id)&&!GT_WRATH.includes(id)&&!['chain','fist'].includes(id)).reverse().slice(0,3),sc=hallScene('arms',st||{t0:performance.now()/1000,wall:(up.length===3?up:['rail','mortar','frag']).map(id=>({id})),cage:{}},{side:arkSide('gunM'),tall:.515}),b=arkRoom('gunM','The Gunsmith',sc);b.append(glzEl('h3','arkh','His wall'),$('#gunL')||ARK.gunL);ARK.gunL=$('#gunL');ARK.gunL.hidden=false;gunShow();return sc}
function gunOpen(st){if(arkTest())arkWall(st);else relShow('guns')}
function arkSmith(){arkWall().talk(arkSay('smith',SMITH.any))}
function arkGlazier(){const R=['home','waits','hand','city','nap','sparrow','ruby'],k=arkSay('room',R),L=GLZ_ART.filter(id=>ARK.has.has(id+'.drawn')&&!ARK.has.has(id+'.lit')),sc=hallScene('glz.'+k,{hue:L[0]?V2.C[PANES[L[0]].c]:''},{side:arkSide('glzM'),tall:.515});
  const b=arkRoom('glzM','The Glazier',sc);sc.talk(arkSay('g'+k,GLZ_ROOM[k].say));b.append(glzEl('h3','arkh',L.length?'On his hooks':'Nothing on his hooks'));const g=glzEl('div','arkf');for(const id of L){const Q=PANES[id],e=glzEl('div','arkfr'),c=mk(66,180),[a,sx,sy,w,h]=ARK.D.frames[id],d=glzEl('div');c.getContext('2d').drawImage(arkUp('f/'+id,a,sx,sy,w,h),0,0,66,180);e.style.setProperty('--pc',V2.C[Q.c]);d.append(glzEl('b','',Q.n),glzEl('u','',FEATS[Q.feat].n),glzEl('p','',Q.lit+'.'));e.append(c,d);g.append(e)}
  b.append(g,glzEl('p','arkn',L.length?'He finishes them on the climb, for glass.':'He makes a frame when you\u2019ve done what somebody\u2019s remembered for.'))}

/* ---- the Scholar ---- (1 Jan, Jarred: "a monk scholar of some kind for the Reliquary who explains he wants to track down the relics and inhabitants of the city ... he can just pop up the once, and then be hanging
   around afterwards", then: "just bring him up, cropped to about the hands, in the foreground, with the background down to like 10% brightness ... Slightly spooky, but also just like a weird solitary monk. The idea is that he
   has nothing but his book of history, and he'd love to take up refuge and help locate more", and "Maybe HE lets us know what the things we need to do to unlock things are")
   The first time you go to the Reliquary with a Relic you've found yourself, he's there, and he knows what it is. After that he's stood by the book, and the shelves say how to find the rest, and who the Risen were
   (relTold: run.js, foes.js). Until then they don't. o.scholar: the climb you met him after. He's one picture, assets/rooms/scholar.webp (tools/rooms/scholar.py), and he doesn't move.
   EVERY WORD HE SAYS IS CLAUDE'S DRAFT, FOR JARRED TO CHANGE, but not his name: Jarred picked Scholar over Scribe */
const SCHOLAR={n:'The Scholar',call:{paneless:'an empty window'},read:['rope','tooth','charter','censer','shard'],// the ones he'll read you out of the book. The first you haven't got
  say:(it,R)=>['My, you\u2019ve been busy.',`Is that ${it}? I\u2019ve been looking for that for a very long time.`,'This book is all I have. It\u2019s the history of that city. Everything they kept, and everyone who kept it.',
    ...(R?[`It\u2019s quite clear about where the rest went. \u201c${R.deed}.\u201d That\u2019s the ${R.n}.`]:[]),'The ones who try to stop you are in here as well. They had names, once. Most of them had jobs.','I\u2019d be most interested in any more you can find. I don\u2019t take up much room.'],on:'Go on',end:'He can stay'};
const arkMet=()=>ARK.has.has('scholar'),relFound=()=>(relRec().relics||[]).filter(id=>RELICS[id]&&!RELICS[id].open),relTold=()=>!arkTest()&&!S.ark||(S.ark?arkMet():!!relRec().scholar);
function arkMeet(){const F=relFound();if(arkMet()||ARK.mode==='save'&&!F.length)return false;const E=glzEl,id=F[F.length-1]||'bell',L=SCHOLAR.say(SCHOLAR.call[id]||'the '+RELICS[id].n,RELICS[SCHOLAR.read.find(q=>q!==id&&!relOpen(q))]);let P=$('#schM'),i=0;if(!P){P=E('div','modal');P.id='schM';document.body.append(P)}
  const cv=document.createElement('canvas'),say=E('p','gsay'),go=E('button','go'),x=E('button','schx','Close'),im=new Image(),box=E('div','schb'),hd=E('div','ahead');P.setAttribute('role','dialog');P.setAttribute('aria-label',SCHOLAR.n);say.setAttribute('aria-live','polite');go.type=x.type='button';box.append(say,go);hd.append(E('h2','',SCHOLAR.n),x);P.replaceChildren(cv,hd,box);
  /* as big as the rooms are (halls.js), with his hands just over the button. On a phone on its side he's over to the left, and what he says is beside him */
  const fit=()=>{if(!P.isConnected||P.hidden){removeEventListener('resize',fit);return}if(!im.width)return;const w=P.clientWidth,h=P.clientHeight,tall=h>w*1.05,s=tall?Math.min(w/250,h*.72/400):Math.max(w/1100,h/436),n=Math.max(1,Math.min(4,Math.ceil(s*(devicePixelRatio||1)-.05)));cv.width=im.width*n;cv.height=im.height*n;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,cv.width,cv.height);
    const X=Math.round((h<=480&&!tall?w*.3:w/2)-im.width*s/2),Y=Math.round(tall?h*.055:h*.012);cv.style.cssText=`width:${im.width*s}px;height:${im.height*s}px;left:${X}px;top:${Y}px`;P.style.setProperty('--sx',Math.round(X+im.width*s*.8)+'px');P.style.setProperty('--sy',Math.round(Y+96*s)+'px');P.classList.toggle('tall',tall)};
  const tell=()=>{say.textContent=L[i];say.classList.remove('in');void say.offsetWidth;say.classList.add('in');go.textContent=i<L.length-1?SCHOLAR.on:SCHOLAR.end};
  const out=on=>{if(P.hidden)return;ARK.has.add('scholar');if(ARK.mode==='save'){const o=relRec();o.scholar=Math.max(1,o.runs|0);relSave(o)}P.hidden=true;P.replaceChildren();arkBuild();/* you get a moment to see he's still there */if(on)setTimeout(()=>{if(S.ark&&!flowTop())relShow('rel')},reduce?0:700)},next=()=>{if(++i<L.length)tell();else out(true)};
  go.addEventListener('click',next);x.addEventListener('click',()=>out());P.onclick=e=>{if(e.target===P||e.target===cv)next()};im.onload=()=>{fit();P.classList.add('up')};im.src='assets/rooms/scholar.webp';P.classList.remove('up');P.hidden=false;addEventListener('resize',fit);tell();if(!coarse)go.focus({preventScroll:true});return true}

/* ---- names, and the test bar ---- */
function arkDom(){if($('#ark'))return;const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},B=(x,f,c)=>{const b=E('button',c,x);b.type='button';b.addEventListener('click',()=>{initAudio();f(b);b.blur()});return b},A=E('div'),at=(b,x,y,w,h)=>{b.style.cssText=`left:${x/17.74}%;top:${y/8.87}%;width:${w/17.74}%;height:${h/8.87}%`},over=(b,id)=>{b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')ARK.over=id});b.addEventListener('pointerleave',()=>{if(ARK.over===id)ARK.over=''})};A.id='ark';A.hidden=true;
  const I=E('div');I.id='arkIn';for(const s of ARKS){const b=E('button','arks');b.type='button';b.dataset.id=s.id;at(b,...s.r);over(b,s.id);const p=E('span');p.append(E('b','',s.n),E('small'));b.append(p);b.addEventListener('click',()=>arkTo(s));I.append(b)}
  const Hg=E('div');Hg.id='arkH';I.append(Hg);ARK.setHung=()=>{Hg.replaceChildren(...ARK.hung.map(o=>{const b=E('button','arks arkhg'),p=E('span'),Q=PANES[o.id];b.type='button';at(b,o.x-33,o.y,66,180);over(b,o.id);p.append(E('b','',Q.n),E('small','',FEATS[Q.feat].n));b.append(p);b.setAttribute('aria-label',Q.n+', on the Glazier\u2019s hooks');b.addEventListener('click',()=>arkTo(ARKS.find(s=>s.id==='glazier')));return b}))};
  for(const p of ARK.D.panes){const b=E('button','arkw');b.type='button';b.dataset.id=p.id;b.style.setProperty('--pc',V2.C[PANES[p.id].c]);at(b,p.x,p.y,p.w,p.h);const pl=E('span');pl.append(E('b'),E('small'));b.append(pl);b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')ARK.pn=p.id});b.addEventListener('pointerleave',()=>{if(ARK.pn===p.id)ARK.pn=''});
    /* from across the room you walk over and look at that one */b.addEventListener('click',()=>{if(ARK.look){arkPane(p.id);return}ARK.pane=p.id;arkTo(ARKS.find(q=>q.id==='window'))});I.append(b)}
  const C=E('aside');C.id='arkC';C.hidden=true;const ct=E('div');ct.id='arkCt';ct.setAttribute('aria-live','polite');const cn=E('small');cn.id='arkCn';const cb=B('Back',arkLeave);C.append(cn,ct,cb);
  const T=E('div');T.id='arkT';const P=E('div','arkp');P.hidden=coarse;T.append(B('Test',()=>{P.hidden=!P.hidden},'arkx'),P);const r1=E('div'),r2=E('div'),r3=E('div'),did=f=>()=>{ARK.mode='';f();arkBuild()},flip=(...k)=>{const on=!ARK.has.has(k[0]);k.forEach(q=>on?ARK.has.add(q):ARK.has.delete(q))};
  for(const[m,n]of[['save','Your save'],['first','First waking'],['returning','Returning'],['open','Fully open']]){const b=B(n,()=>arkMode(m));b.dataset.m=m;r1.append(b)}
  // one more each press, and round to none
  {const b=B('',did(()=>{const id=GLZ_ART.find(q=>!ARK.has.has(q+'.lit'));for(const q of GLZ_ART)if(!id)ARK.has.delete(q+'.lit');if(id){ARK.has.delete(id+'.drawn');ARK.has.add(id+'.lit')}}));b.dataset.c='win';r2.append(b)}
  {const b=B('',did(()=>{const L=GLZ_ART.filter(q=>!ARK.has.has(q+'.lit')),id=L.slice().reverse().find(q=>!ARK.has.has(q+'.drawn'));if(!id||L.filter(q=>ARK.has.has(q+'.drawn')).length>6)for(const q of L)ARK.has.delete(q+'.drawn');else{ARK.has.add(id+'.drawn');if(!arkAt('glazier'))arkGrow('glazier',1)}}));b.dataset.c='hung';r2.append(b)}
  {const b=B('',did(()=>{const i=[0,1,2,3].find(q=>!arkGrown(q));if(i===undefined)arkBe(0);for(let q=0;q<4;q++)if(i===undefined)for(const w of['.active','.occupied'])ARK.has.delete('vat.'+q+w);if(i!==undefined)for(const w of['.active','.occupied'])ARK.has.add('vat.'+i+w)}));b.dataset.c='vat';r2.append(b)}
  /* one more go each press, and round to nothing */for(const[n,k]of[['Gunsmith','smith'],['Glazier','glazier'],['Reliquary','reliquary'],['Stores','stores']]){const b=B(n,did(()=>arkGrow(k,(arkAt(k)+1)%5)));b.dataset.k=k;b.dataset.n=n;r2.append(b)}{const b=B('Squad',did(()=>flip('squad')));b.dataset.k='squad';r2.append(b)}r2.append(B('Meet the Scholar',did(()=>{ARK.has.delete('scholar');if(!arkAt('reliquary'))arkGrow('reliquary',1);arkMeet()})));
  for(const[k,n]of[['names','All names'],['lines','Floor lines']]){const b=B(n,()=>{ARK[k]=!ARK[k];arkPlates()});b.dataset.t=k;r3.append(b)}{const w=E('div','arkseg');w.append(E('i','','Roll'));['Off','Small','Bigger'].forEach((n,i)=>{const b=E('button','',n);b.type='button';b.dataset.r=i;const go=()=>{ARK.sway=i;ARK.snap=true;arkPlates()};b.addEventListener('pointerdown',go);b.addEventListener('click',go);w.append(b)});r3.append(w)}{const s=E('select','arkrm'),o=E('option','','Rooms on the climb');o.value='';s.append(o,...[...$('#gtDevRoom').children].filter(q=>q.value!==''&&q.value!=='collect').map(q=>q.cloneNode(true)));s.setAttribute('aria-label','Rooms on the climb');s.addEventListener('change',()=>{const r=s.value;s.value='';s.blur();if(r)arkVisit(r)});r3.append(s)}r3.append(B('Back to title',arkQuit));P.append(r1,r2,r3);
  const G=E('button','rbtn','Open');G.type='button';G.id='arkG';G.hidden=true;G.addEventListener('click',()=>{if(ARK.near)arkEnter(ARK.near)});A.append(I,T,G,C);document.body.insertBefore(A,$('#hud'));const Fd=E('div');Fd.id='arkF';document.body.append(Fd);
  // anywhere else you press, you walk to
  cv.addEventListener('pointerdown',e=>{if(!S.ark)return;e.stopImmediatePropagation();initAudio();if(ARK.look){arkLeave();return}const x=clamp((e.clientX/scale+cam.x)/ARK.k,16,ARKW-16),y=(e.clientY/scale+cam.y)/ARK.k,q=Math.min(x,ARKW-x),F=ARKF;/* above the stairs, or on a gallery, means up */ARK.goal={x,up:q<F.end?y<F.shelf+16:q<F.foot&&y<F.shelf+(q-F.end)*.89+28}},true);
  addEventListener('keydown',e=>{if(!S.ark||$('#winBig'))return;/* Escape closes whatever's open over the room before it leaves the room */{const m=flowTop();if(m&&e.code==='Escape'){const b=[...m.querySelectorAll('button')].find(q=>/^(Close|Back|Cancel)$/.test(q.textContent.trim())&&q.offsetParent);if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}return}}
    if(flowTop()||!$('#gtPick').hidden||e.altKey||e.metaKey||e.ctrlKey)return;const k=KEYMAP[e.code];if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(ARK.look)arkLeave();else arkQuit();return}
    // at the window, left and right go along it
    if(ARK.look&&!(document.activeElement&&document.activeElement.closest('#arkC'))){const i=GLZ_ART.indexOf(ARK.pane),j=k==='left'?i-1:k==='right'?i+1:k==='up'?(i>5?Math.max(0,Math.min(5,i-7)):i):k==='down'?(i<6?i+7:i):-9;if(j!==-9){e.preventDefault();e.stopImmediatePropagation();const id=GLZ_ART[(j+GLZ_ART.length)%GLZ_ART.length];if(id!==ARK.pane)arkPane(id);return}if(k==='fire'||k==='jump'||e.code==='KeyR'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&ARK.has.has(ARK.pane+'.lit'))winBig(ARK.pane);return}}
    if((e.code==='Enter'||e.code==='Space')&&document.activeElement&&document.activeElement.closest('#ark'))return;/* a button with the focus keeps its own keys */
    if(k==='left'||k==='right'||k==='jump'){e.preventDefault();e.stopImmediatePropagation();if(!LH.has(k))LP.add(k);LH.add(k);return}
    if(!e.repeat&&(k==='up'||k==='fire'||e.code==='KeyR')){e.preventDefault();e.stopImmediatePropagation();if(ARK.near)arkEnter(ARK.near)}},true)}
function arkPlates(){const A=$('#ark');if(!A)return;const key=coarse?'':'Up or R to ';{const k=ARK.hung.map(o=>o.id+o.x).join();if(ARK.hungK!==k){ARK.hungK=k;ARK.setHung()}}
  for(const b of A.querySelectorAll('.arks[data-id]')){const s=ARKS.find(q=>q.id===b.dataset.id),near=ARK.near===s,v=s.vat,who=v===undefined?'':TEAM[v].name,me=v===ARK.team;
    b.hidden=!arkHere(s);b.classList.toggle('on',near||ARK.names&&(v===undefined||me));b.classList.toggle('near',near);b.setAttribute('aria-label',who?s.n+', '+who:s.n);
    b.querySelector('b').textContent=who&&(me||arkGrown(v))?who:s.n;b.querySelector('small').textContent=who?me?'Your vat':!arkGrown(v)?'Nobody in this one yet':near&&key?key+'swap places':'Clone Vats':near&&key?key+(s.door?'go in':s.id==='window'?'look closer':'open'):''}
  for(const b of A.querySelectorAll('.arkw')){const id=b.dataset.id,l=ARK.has.has(id+'.lit'),d=ARK.has.has(id+'.drawn'),o=arkBy(id),n=l||d?PANES[id].n:'Somebody\u2019s missing',x=l?o.by?'First carried by '+o.by:FEATS[PANES[id].feat].n:d?'On the Glazier\u2019s hooks':o.met?glzDeed(id):'';b.querySelector('span>b').textContent=n;b.querySelector('span>small').textContent=x;b.setAttribute('aria-label',x?n+'. '+x:n)}
  const lit=GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).length;A.querySelector('[data-c=win]').textContent=`Window ${lit} of ${GLZ_ART.length}`;A.querySelector('[data-c=hung]').textContent=`On his hooks ${ARK.hung.length}`;A.querySelector('[data-c=vat]').textContent=`Factions ${[0,1,2,3].filter(arkGrown).length} of 4`;
  const press=(q,f)=>{for(const b of A.querySelectorAll(q))b.setAttribute('aria-pressed',String(!!f(b.dataset)))};press('[data-k]',d=>ARK.has.has(d.k));for(const b of A.querySelectorAll('[data-n]'))b.textContent=`${b.dataset.n} ${arkAt(b.dataset.k)} of 4`;press('[data-t]',d=>ARK[d.t]);press('[data-m]',d=>ARK.mode===d.m);press('[data-r]',d=>+d.r===ARK.sway);
  const n=ARK.near;$('#arkG').hidden=!coarse||!n||n.vat!==undefined&&(n.vat===ARK.team||!arkGrown(n.vat));$('#arkG').textContent=n&&n.vat!==undefined?'Swap':n&&n.id==='window'?'Look':'Open'}
// the names ride with the room. Right up close, the panes are the real portraits instead of the room's small ones
function arkPlace(){const I=$('#arkIn'),k=[scale.toFixed(4),W].join();if(ARK.lay!==k){ARK.lay=k;I.style.width=W*scale+'px';I.style.height=H*scale+'px'}I.style.transform=`translate(${(-cam.x*scale).toFixed(1)}px,${((ARK.rv-cam.y)*scale).toFixed(1)}px)`;
  const set=ARK.see===1?GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).join():'';if(set!==ARK.seeK){ARK.seeK=set;for(const b of I.querySelectorAll('.arkw')){const p=b.querySelector('.port');if(p)p.remove();if(set&&ARK.has.has(b.dataset.id+'.lit'))b.prepend(glzPort(b.dataset.id,true))}}}
function arkFront(){if(!arkTest())return;if(/(^#|&)ark\b/.test(location.hash)){arkOpen();return}if(arkAsked()){climbBtn();arkLoad().catch(()=>{ARK.wait=null});return}const b=document.createElement('button');b.type='button';b.id='goArk';b.innerHTML='The Ark<span>Test space</span>';b.addEventListener('click',()=>arkBoard(true));$('#ftMenu').append(b)}

/* ---- on the title ---- (Jarred: "have an Ark somewhere somehow in the Main Title, so when you click Ascent/Continue it zooms down to it and fades to black so it feels like you've entered that area")
   A cathedral of a ship, riding at anchor on the black water under the Spire. Its big window has whoever you've found in it. u: how big. In the title's own colours */
function arkShip(u){const w=Math.round(150*u),h=Math.round(104*u),c=mk(w,h+4),g=c.getContext('2d'),P={o:'#050506',a:'#0c0c0e',b:'#16161a',c:'#212126',d:'#2e2e34',e:'#4e4e57',r:'#a3a3b0'}/* the title's stone, which is grey */,e=mk(w,h+4),q=e.getContext('2d'),R=(k,x,y,a=1,b=1)=>ftR(g,k,Math.round(x*u),Math.round(y*u),Math.max(1,Math.round(a*u)),Math.max(1,Math.round(b*u))),lit=(k,x,y,a=1,b=1)=>{R(k,x,y,a,b);ftR(q,k,Math.round(x*u),Math.round(y*u),Math.max(1,Math.round(a*u)),Math.max(1,Math.round(b*u)))},top=x=>/* the sheer of her: high at both ends */72-Math.pow(Math.abs(x-70)/70,2.6)*(x>70?17:12),lean=y=>Math.max(0,(y-58)/46);
  // the hull: black iron plates, a pale edge where the moon gets it
  for(let X=0;X<w;X++){const x=X/u,y0=top(x);for(let Y=Math.round(y0*u);Y<h;Y++){const y=Y/u,a=5+lean(y)*13,b=145-Math.pow(lean(y),1.4)*27;if(x<a||x>b)continue;const row=Math.floor((y-y0)/6),e_=x<a+1.6/u,seam=(y-y0)%6<1/u||(Math.floor(x)+row*9)%18<1;ftR(g,Y===Math.round(y0*u)?P.r||P.e:e_?P.e:seam?P.o:row<1?P.c:y>92?P.a:P.b,X,Y)}}
  R(P.o,8,71,2,1);for(const x of[18,30,42,98,110,122])R(P.a,x,74,3,22),R(P.d,x,74,1,20);/* ribs */
  for(const[x,y]of[[24,82],[36,83],[48,84],[92,84],[104,83],[116,82],[128,80]]){R(P.o,x-1,y-1,5,5);lit((x*7)%3?'#ffb21e':'#8a5a1e',x,y,3,3)}
  // her house: a nave amidships, lower aisles, buttresses stepping down to the rail
  const block=(x,y,a,b,k)=>{R(P.o,x-1,y-1,a+2,b+1);R(k||P.b,x,y,a,b);R(P.e,x,y,1,b);R(P.e,x,y,a,1);R(P.a,x+a-2,y+1,2,b-1)},spike=(x,y,a,b)=>{for(let i=0;i<b*u;i++){const v=i/(b*u),W2=Math.max(1,a*u*v);ftR(g,P.b,Math.round(x*u-W2/2),Math.round((y-b)*u)+i,W2,1);ftR(g,P.e,Math.round(x*u-W2/2),Math.round((y-b)*u)+i,1,1)}R(P.e,x-.5,y-b-3,1,4)};
  block(22,56,98,18);block(34,46,74,28);for(let x=24;x<118;x+=9)if(x<46||x>94)lit(x%2?'#ffb21e':'#cfe0ff',x+2,61,2,6);
  for(const[x,y]of[[22,56],[33,46],[108,46],[119,56]]){block(x-2,y-4,5,20,P.c);spike(x+.5,y-4,6,11)}
  // the gable over the window, and two towers
  for(let i=0;i<30*u;i++){const v=i/(30*u),W2=Math.round(46*u*v);ftR(g,P.o,Math.round(71*u-W2/2)-1,Math.round(17*u)+i,W2+2,1);ftR(g,P.b,Math.round(71*u-W2/2),Math.round(17*u)+i,W2,1);ftR(g,P.e,Math.round(71*u-W2/2),Math.round(17*u)+i,1,1);ftR(g,P.c,Math.round(71*u+W2/2)-1,Math.round(17*u)+i,1,1)}R(P.b,48,46,46,26);
  block(40,26,8,46,P.b);block(94,26,8,46,P.b);spike(44,26,10,20);spike(98,26,10,20);lit('#ffb21e',43,34,2,5);lit('#ffb21e',97,34,2,5);R(P.e,70.5,6,1,12);R(P.e,68.5,9,5,1);
  // the Great Window, in little
  {const X=Math.round(53*u),Y=Math.round(26*u),W2=Math.round(36*u),H2=Math.round(45*u);ftLan(g,P.o,X-2,Y-2,W2+4,H2+3);ftLan(g,P.e,X-1,Y-1,W2+2,H2+1);ftLan(g,'#0a0d16',X,Y,W2,H2);const m=GLZ_ART.map(id=>glzBought(id)),n=m.filter(Boolean).length,rn=(a,b)=>v2h(a,b,17);
    const pane=(k,x,y,a,b,i)=>{ftLan(g,k,x,y,a,b);if(!m[i])return;ftLan(q,k,x,y,a,b);if(a>2)ftR(g,ftMix(k,'#ffffff',.45),x+(a>>1),y+Math.max(1,a>>1),1,Math.max(1,b>>2))},cw=(W2-2)/8,cold=i=>['#323a4c','#2a3142','#3b4458'][i%3];/* nobody in it yet: the night through plain glass */
    GLZ_ART.forEach((id,i)=>{const r=i<6?0:1,j=r?i-6:i,x=X+1+Math.round((r?j:j+1)*cw),a=Math.max(1,Math.round(cw)-1),b=Math.round(13*u);pane(m[i]?PNC[PANES[id].c][0]:cold(i),x,Y+Math.round((r?28:13)*u),a,b,i)});
    for(const f of[g,q]){const cx=X+W2/2,cy=Y+Math.round(8*u),r=Math.max(1,3.6*u);for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.hypot(a,b)<=r){const i=Math.floor(((Math.atan2(a,-b)/6.2832+1)%1)*14);if(f===q&&!m[i])continue;ftR(f,Math.hypot(a,b)<r*.34?'#fff6dc':m[i]?PNC[PANES[GLZ_ART[i]].c][0]:cold(i),cx+a,cy+b)}}}
  // the hatch, a lantern at each end, chains
  {const x=Math.round(128*u),y=Math.round(64*u);ftLan(g,P.o,x-1,y-1,Math.round(9*u)+2,Math.round(14*u)+1);ftLan(g,'#ffcf7a',x,y,Math.round(9*u),Math.round(13*u));ftLan(q,'#ffcf7a',x,y,Math.round(9*u),Math.round(13*u))}
  R(P.c,8,50,1,14);R(P.c,8,50,5,1);lit('#ffb21e',11,52,3,4);R(P.c,140,44,1,16);R(P.c,140,44,4,1);lit('#ffb21e',142,46,3,4);for(let i=0;i<9;i++)R(P.c,10+i*1.3-(i*i)*.06,86+i*2,1,1);
  const k=Math.max(2,Math.round(5*u)),sm=mk(Math.ceil(w/k),Math.ceil(h/k)),s=sm.getContext('2d');s.drawImage(e,0,0,sm.width,sm.height);const gl=mk(w,h+4),z=gl.getContext('2d');z.drawImage(sm,0,0,w,h);return{c,gl,w,h,u,wx:71*u,wy:48*u}}
function arkMoor(S){if(!arkTest())return;const u=S.port?.6:S.W/S.H>2?.84:1,k=[u,GLZ_ART.map(i=>glzBought(i)?1:0).join('')].join();if(ARK.shipK!==k){ARK.ship=arkShip(u);ARK.shipK=k}const A=ARK.ship;S.L.ark=A;S.ax=Math.round(S.port?S.W*.72-A.w/2:S.W*.315-A.w/2);S.ay=S.hz+(S.port?10:22)-A.h}
function arkAfloat(g,S,t,dx,dy){const A=S.L.ark,b=ftCalm()?0:Math.sin(t*.8)*1.3+Math.sin(t*.47+1)*.8,x=S.ax+dx,y=Math.round(S.ay+dy+b),wl=Math.round(y+A.h-3*A.u-b*.6);
  // herself in the water: upside down, in broken strokes
  for(let r=0;r<A.h*.62;r++){const sy=Math.round(A.h-4-r*1.35);if(sy<0)break;if(v2h(r,(t*3|0),21)<.16+r/A.h*.5)continue;const o=Math.round(Math.sin(r*.9+t*1.9)*(.6+r*.07));g.globalAlpha=.5*(1-r/(A.h*.72));g.drawImage(A.c,0,sy,A.w,1,x+o,wl+r,A.w,1);g.globalAlpha=.7*(1-r/(A.h*.72));g.drawImage(A.gl,0,sy,A.w,1,x+o,wl+r,A.w,1)}
  g.globalAlpha=1;g.drawImage(A.c,0,0,A.w,wl-y,x,y,A.w,wl-y);g.globalCompositeOperation='lighter';g.globalAlpha=.5+.08*Math.sin(t*1.3);g.drawImage(A.gl,0,0,A.w,wl-y,x,y,A.w,wl-y);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  for(let i=0;i<11*A.u;i++){const u=(i*.37+.1)%1,w=(6+i*7%15)*A.u;ftR(g,i%3?'#303036':'#8a8a98',x+10*A.u+u*(A.w-28*A.u)+Math.sin(t*.9+i)*2,wl-1+(i%3),w,1)}}
/* from the title: the menu goes, the view drops to her window and through it, and it's dark by the time you're there */
function arkBoard(now){if(S.ark||!(now||arkAsked()))return false;if(ARK.boarding)return true;initAudio();const ov=$('#ov'),cv=$('#ftCv'),f=$('#arkF')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'arkF'})),end=()=>{ov.classList.remove('board');cv.style.transformOrigin='';f.classList.remove('slow');f.style.opacity=0;ARK.boarding=false};
  const go=()=>arkLoad().then(()=>{arkOpen();end();if(!reduce)arkWipe()}).catch(e=>{ARK.wait=null;console.error(e);end()});if(reduce||ftCalm()||!FT.S||!FT.S.L.ark){ARK.boarding=true;go();return true}
  ARK.boarding=true;FT.skip=true;arkLoad().catch(()=>{});const t0=performance.now(),wait=()=>{if(FT.cam>.01&&performance.now()-t0<1500){setTimeout(wait,40);return}const A=FT.S.L.ark;cv.style.transformOrigin=`${(FT.S.ax+A.wx)*FT.k}px ${(FT.S.ay+A.wy)*FT.k}px`;ov.classList.add('board');sfx('assemble');setTimeout(()=>{f.classList.add('slow');f.style.opacity=1},520);setTimeout(go,1060)};wait();return true}
