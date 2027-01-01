/* ==== THE ARK ==== (1 Jan 2027, Jarred: "this should let us build a basic test space")
   The room you come home to, walked with the game's own trooper, legs and jump. A TEST SPACE: it only opens from #ark in the address, or from the title in a test build.
   The picture is ChatGPT's layered kit, dressed by tools/ark/dress.py: assets/ark/ark.json says where each piece goes, what it's in front of and what has to be true for it to be there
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
  {id:'relics',n:'Reliquary',when:'reliquary',x:1400,f:1,d:110,r:[1244,494,274,294],go:()=>relShow('rel')},
  {id:'ascent',thru:1,n:'The Ascent',x:1706,f:1,d:80,r:[1524,490,250,298],go:()=>$('#goAscent').click()}];
const arkHere=s=>!s.when||ARK.has.has(s.when);
const arkAsked=()=>!!window.GS_ARK||/(^#|&)ark\b/.test(location.hash),arkTest=()=>DBG.on||!!window.GS_TEST||arkAsked()||/(^#|&)test\b/.test(location.hash);

/* ---- who's here ---- */
// your own game: who you've grown, whose window you've bought, who you've met. When the squad, the stores and the Reliquary turn up are Claude's guesses
function arkSave(){const o=relRec(),F=new Set(),on=(c,...k)=>{if(c)k.forEach(q=>F.add(q))};for(let i=0;i<4;i++)on(facOpen(i),`vat.${i}.active`,`vat.${i}.occupied`);
  for(const id of GLZ_ART)on(glzBought(id)||glzMet()&&glzDrawn(id),id+(glzBought(id)?'.lit':'.drawn'));on(glzMet(),'glazier');on(o.smith&&o.smith.met,'smith');on(o.runs>0,'squad','stores');on(o.best>1||o.wins,'reliquary');return F}
const arkPreset=m=>m==='save'?arkSave():new Set(ARK.D.presets[m]);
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
const arkLay=(g,l,a=l.opacity)=>{g.globalAlpha=a;g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,l.x,l.y,l.w,l.h)};
const arkIs=(l,p)=>l.path.startsWith(p);
function arkBuild(){const F=arkNow(),L=ARK.D.layers.filter(l=>l.when==='always'||F.has(l.when)),set=(k,w,h)=>{const c=ARK[k]||(ARK[k]=mk(w,h)),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;return g};
  const g=set('room',ARKW,ARKH),f=set('front',ARKW,60),v=set('glass',380,200);f.setTransform(1,0,0,1,0,-420);v.setTransform(1,0,0,1,0,-590);
  for(const l of L)if(!arkIs(l,'00-')&&l.blend!=='lighter')arkLay(l.over?f:/\/(glazing|indicator)\.png$/.test(l.path)?v:g,l);
  ARK.win=ARK.D.panes.filter(p=>F.has(p.id+'.lit'));arkWet(g,L);
  g.globalAlpha=1;ARK.lit=L.filter(l=>l.blend==='lighter'&&l.when!=='squad');ARK.hang=ARK.D.swing.filter(q=>q.when==='always'||F.has(q.when));ARK.sky=L.filter(l=>arkIs(l,'00-'));ARK.wet=[0,1,2,3].filter(i=>F.has(`vat.${i}.active`));ARK.body=[0,1,2,3].filter(i=>F.has(`vat.${i}.occupied`));ARK.fire=ARK.D.flames.filter(q=>F.has(q[3]));ARK.glowT=-1;
  // what he's working on: found, and not bought. Four on the front hooks, any more behind them
  ARK.hung=F.has('glazier')?GLZ_ART.filter(id=>F.has(id+'.drawn')&&!F.has(id+'.lit')).slice(0,7).map((id,i)=>({id,x:i<4?1290+71*i:1326+71*(i-4),y:i<4?[178,196,182,204][i]:166,back:i>3})):[];
  ARK.crew=F.has('squad')?[1548,1592,1640].map((x,i)=>({team:ARK.team,name:'',x:x*ARK.k,y:ARKF.deck*ARK.k-1,vx:0,vy:0,hp:100,alive:true,face:i===1?-1:1,aim:.62,air:false,anim:0,moving:false,lastPow:{}})):[];arkLights(F);arkPlates()}
/* the light, at half size, redrawn eight times a second like the rooms. Cloud goes past behind the window, so each pane's light comes and goes in its turn */
let ARK_GLO=null;const arkGlo=()=>{if(!ARK_GLO){ARK_GLO=mk(64,64);const g=ARK_GLO.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,170,82,.55)');q.addColorStop(.35,'rgba(255,140,52,.2)');q.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}return ARK_GLO};
const ARK_LAMPS=[[381,612],[551,712],[1221,712],[1504,612]];
function arkGlow(){const t=time,n=Math.floor(t*8);if(ARK.glowT===n)return;ARK.glowT=n;const c=ARK.glow||(ARK.glow=mk(ARKW/2,Math.ceil(ARKH/2))),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(.5,0,0,.5,0,0);g.globalCompositeOperation='lighter';
  const q=reduce?0:t,sky=(x,y)=>winSky((x-550)/75,y>400?2.7:0,q);
  // round each light, its colour on the stone, and a shaft leaning out from the middle: the same as the window at the end of a climb (winScene)
  for(const p of ARK.win){const C=PNC[PANES[p.id].c][3].join(),mx=p.x+33,my=p.y+90,r=172,z=g.createRadialGradient(mx,my,20,mx,my,r),a=sky(p.x,p.y),e=(mx-887)*.12,v=g.createLinearGradient(0,my,0,770);z.addColorStop(0,`rgba(${C},${.17*a})`);z.addColorStop(1,`rgba(${C},0)`);g.globalAlpha=1;g.fillStyle=z;g.fillRect(mx-r,my-r,r*2,r*2);
    v.addColorStop(0,`rgba(${C},${.07*a})`);v.addColorStop(1,`rgba(${C},.02)`);g.fillStyle=v;g.beginPath();g.moveTo(mx-30,my);g.lineTo(mx+30,my);g.lineTo(mx+36+e,770);g.lineTo(mx-36+e,770);g.fill()}
  // the glass keeps its blacks: what a pane gets is its own colour coming up, and the leaded glass round it the same
  if(ARK.win.length){g.globalCompositeOperation='destination-out';g.globalAlpha=.94;{const c=arkRing().cut;for(const p of ARK.D.panes)g.drawImage(c,p.x-12,p.y-12)}g.globalCompositeOperation='lighter';for(const l of ARK.D.layers)if(arkIs(l,'02-window/lit/')||arkIs(l,'02-window/ornament/')){const p=ARK.win.find(o=>o.id+'.lit'===l.when);if(p)arkLay(g,l,clamp((sky(p.x,p.y)-.75)*.5,0,.5))}}
  for(const l of ARK.lit)arkLay(g,l,Math.min(1,l.opacity*(arkIs(l,'09-light/ledger')?.8+.2*v2h(n>>1,5):arkIs(l,'09-light/power')?.9+.1*Math.sin(q*1.6+l.x):1)));
  /* whoever's in a vat is between you and its lamp */g.globalCompositeOperation='destination-out';g.globalAlpha=.86;for(const i of ARK.body)g.fillRect(48+86*i,642,48,92);g.globalCompositeOperation='lighter';
  const G=arkGlo(),sp=(x,y,r,a)=>{g.globalAlpha=Math.min(1,a);g.drawImage(G,x-r,y-r,r*2,r*2)};ARK.fire.forEach(([x,y,h],i)=>sp(x,y-h,26+h*3,.34+.3*(reduce?.5:v2h(n+i*3,i,2))));ARK_LAMPS.forEach(([x,y],i)=>sp(x,y,52,.3+.2*(reduce?.5:v2h(n>>1,i,9))));
  for(const s of ARKS)if(s.door&&arkHere(s)){const on=arkAjar(s),C=s.door==='arms'?[90,184,255]:[255,198,74],y=ARKF.shelf-26,r=on?156:88,w=s.door==='arms'?.55+.45*v2h(n,7):.85+.15*v2h(n>>1,8),z=g.createRadialGradient(s.x,y,0,s.x,y,r);z.addColorStop(0,`rgba(${C},${(on?.34:.2)*w})`);z.addColorStop(1,`rgba(${C},0)`);g.globalAlpha=1;g.fillStyle=z;g.fillRect(s.x-r,y-r,r*2,r+20)}}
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
function arkSwell(){const A=reduce?0:ARK_SWAY[ARK.sway],t=time,a=u=>Math.sin(u*.61)*.62+Math.sin(u*.41+1.7)*.38,c=1-ARK.see*ARK.see*(3-2*ARK.see);ARK.rl=a(t)*ARK_LEAN*A*c;ARK.rv=(Math.sin(t*.73+.6)*.6+Math.sin(t*.37)*.4)*1.1*A*c;
  ARK.rs=-a(t-.55)*ARK_LEAN*A*3.6;ARK.ro=-a(t)*ARK_LEAN*A*2.6;ARK.oh=(Math.sin(t*.52+2)*.65+Math.sin(t*.83)*.35)*7*A}
function arkFit(){const pad=coarse?(ch>cw?118:34):0,A=reduce?0:ARK_SWAY[ARK.sway],z=Math.max(cw/W,(ch-pad)/H,coarse?.65/ARK.k:0),mx=ch/z/2*ARK_LEAN*A+.4,my=cw/z/2*ARK_LEAN*A+1.2*A;scale=Math.max(cw/(W-2*mx),(ch-pad)/(H-2*my),coarse?.65/ARK.k:0);return[cw/scale,ch/scale,pad/scale,mx,my]}
// up close, the window takes whatever room the card leaves it, and never shows over the top of the room
// (with the floor in it, where there's the height: the light lying on it is half of it)
const ARK_SEE=()=>ch<520?[572,74,634,562]:[572,72,634,722];
function arkSee(){const tall=ch>cw,c=$('#arkC'),w=cw-(tall?0:c.offsetWidth+14),h=ch-(tall?c.offsetHeight+8:0)-20,[x,y,a,b]=ARK_SEE(),s=Math.min(w/a,h/b);return[s/ARK.k,(x+a/2-w/2/s)*ARK.k,Math.max(0,y+b/2-(h/2+10)/s)*ARK.k]}
function arkDraw(dt){arkSwell();const t=ARK.t,[vw,vh,pad,mx,my]=arkFit(),in_=(v,a,b)=>a>b?(a+b)/2:clamp(v,a,b),tx=in_(t.x-vw/2+t.face*Math.min(18,vw*.05),mx,W-mx-vw),ty=in_(t.y-vh*.66,my,H+pad-my-vh),k=ARK.snap?1:1-Math.exp(-dt*4),c=ARK.cam||(ARK.cam={x:tx,y:ty});c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;ARK.snap=false;cam.x=c.x;cam.y=c.y;
  if(ARK.see>0){const e=ARK.see*ARK.see*(3-2*ARK.see),[s,x,y]=arkSee(),z=1/(1/scale+(1/s-1/scale)*e);cam.x+=(x-cam.x)*e;cam.y+=(y-cam.y)*e;scale=z}
  const z=DPR*scale,q=z*ARK.k,cs=Math.cos(ARK.rl),sn=Math.sin(ARK.rl),CX=cv.width/2,CY=cv.height/2,lean=(v,dx=0,dy=0)=>{const ex=-cam.x*z-CX+dx,ey=(ARK.rv-cam.y)*z-CY+dy;ctx.setTransform(v*cs,v*sn,-v*sn,v*cs,CX+ex*cs-ey*sn,CY+ex*sn+ey*cs)},pic=()=>{lean(q);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'},room=()=>lean(z);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowColor='transparent';ctx.fillStyle='#030407';ctx.fillRect(0,0,cv.width,cv.height);
  pic();for(const l of ARK.sky)if(l.z<1){const x=l.x+l.w/2,y=l.y+l.h/2,sea=l.x>1400;ctx.save();ctx.translate(x,y+ARK.oh*(sea?1:.6));ctx.rotate(ARK.ro);ctx.translate(-x,-y);arkLay(ctx,l);if(sea)arkSea();ctx.restore()}arkRain();arkSpray();ctx.globalAlpha=1;for(const l of ARK.sky)if(l.z>=1)arkLay(ctx,l);
  ctx.drawImage(ARK.room,0,0);arkShine();arkMark();arkPort();arkKettle();arkBodies();arkHang();arkSwing();arkDoors();
  // a little light behind anyone, so a dark trooper stands off a dark room, and a shadow under their feet
  room();FRAME_L=ARK.L;FRAME_DT=dt;const one=o=>{const g=ctx.createRadialGradient(o.x,o.y-13,0,o.x,o.y-13,30);g.addColorStop(0,'rgba(196,214,250,.2)');g.addColorStop(1,'rgba(196,214,250,0)');ctx.fillStyle=g;ctx.fillRect(o.x-30,o.y-43,60,60);if(!o.air){ctx.fillStyle='rgba(2,3,8,.6)';ctx.fillRect(o.x-7,o.y,14,1.5)}arkAs(()=>drawTrooper(o))};
  for(const o of ARK.crew)one(o);
  for(const p of parts)if(p.k==='smoke'){const a=Math.max(0,p.life/p.max);ctx.fillStyle=`rgba(190,202,224,${a*.3})`;const s=p.s*(1.5-a*.5);ctx.fillRect(p.x-s/2,p.y-s/2,s,s)}
  one(t);for(const p of parts)if(p.k==='mote'){ctx.globalAlpha=Math.max(0,Math.min(1,p.life/p.max*1.4));ctx.fillStyle=p.col;ctx.fillRect(p.x-.7,p.y-.7,1.4,1.4)}ctx.globalAlpha=1;
  arkGlow();pic();ctx.globalCompositeOperation='lighter';ctx.drawImage(ARK.glow,0,0,ARKW,ARK.glow.height*2);ctx.globalCompositeOperation='source-over';arkFlames();ctx.drawImage(ARK.front,0,420);
  if(ARK.lines){room();ctx.fillStyle='rgba(96,232,255,.9)';for(let x=0;x<W;x++)for(let y=1;y<H;y++)if(solid[y*W+x]&&!solid[(y-1)*W+x])ctx.fillRect(x,y,1,1)}
  arkBreak();arkPlace()}
/* the rain is outside: it goes down behind the room, so the lead and the hull cut it out for themselves */
function arkRain(){const t=reduce?0:time;for(let b=0;b<4;b++){ctx.beginPath();for(let i=b;i<480;i+=4){const sea=i<140,w=sea?250:780,z=(b+v2h(i,22))/4,h=sea?340:760,y=(v2h(i,7)*h+(240+340*z)*t)%h+(sea?480:-30),x=(sea?1560:500)+((v2h(i,97)*w-y*.42)%w+w)%w,n=6+z*15;ctx.moveTo(x,y);ctx.lineTo(x-n*.42,y+n)}ctx.strokeStyle=`rgba(221,232,254,${.12+.09*b})`;ctx.lineWidth=b>2?1.9:1.3;ctx.stroke()}}
// and down the porthole, which is painted shut
function arkPort(){const t=reduce?0:time;ctx.save();ctx.beginPath();ctx.arc(1552.5,264.5,28,0,6.2832);ctx.clip();ctx.beginPath();for(let i=0;i<26;i++){const z=v2h(i,5,3),y=(v2h(i,6,3)*80+(200+160*z)*t)%80+226,x=1524+((v2h(i,7,3)*64-y*.42)%64+64)%64,n=7+z*9;ctx.moveTo(x,y);ctx.lineTo(x-n*.42,y+n)}ctx.strokeStyle='rgba(221,232,254,.34)';ctx.lineWidth=1.4;ctx.stroke();ctx.restore()}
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
function arkFlames(){const n=Math.floor((reduce?0:time)*9);ARK.fire.forEach(([x,y,h],i)=>{const a=v2h(n,i,1),low=v2h(n>>4,i,6)>.94,H2=Math.max(3,Math.round(h*(low?.55:.82+.5*a))),lean=Math.round((v2h(n>>1,i>>2,3)-.5)*2.4);ctx.globalAlpha=1;
    for(let j=0;j<H2;j++){const u=j/H2,w=u<.2?2:u<.62?(h>5?4:3):u<.86?2:1,X=x-w/2+lean*u*u*1.2;ctx.fillStyle=u<.16?'#c8501a':u>.8?'#ffb02e':'#ffd25a';ctx.fillRect(X,y-j-1,w,1);if(u>.14&&u<.6&&w>2){ctx.fillStyle='#fffbe0';ctx.fillRect(X+1,y-j-1,w-2,1)}}});ctx.globalAlpha=1}
/* ---- in the vats ---- (Jarred: "dark, obscured humanoid shapes very gently bobbing, not the sprites") a shape hanging in the murk on its line. Drawn small and stretched, so there's never an edge to it */
const ARK_BOD=[];function arkBod(i){if(ARK_BOD[i])return ARK_BOD[i];const w=32,h=52,c=mk(w,h),g=c.getContext('2d'),f=i%2?-1:1,L=(...p)=>{for(const[x0,y0,r0,x1,y1,r1]of p)for(let u=0;u<=1;u+=.04){g.beginPath();g.arc(16+f*(x0+(x1-x0)*u),y0+(y1-y0)*u,r0+(r1-r0)*u,0,6.2832);g.fill()}};g.fillStyle='#070a11';const q=[0,1.2,-1,.6][i];
  L([1,6.4,3.1,2.4,8,2.7],[.8,10,1.7,0,13,2.2],[-4.3,14.5,2.5,4.3,14.5,2.5],[0,15,4.9,-.3,22,4],[-.3,22,4,0,27,4.1]);// head bowed, neck, shoulders, chest, hips
  L([-5.6,15,2.2,-7.4,22,1.8],[-7.4,22,1.8,-6.2+q,29,1.4],[-6.2+q,29,1.5,-5.8+q,31.5,1.1],[5.6,15,2.2,7.6,21.5,1.8],[7.6,21.5,1.8,8+q*.6,28.5,1.4],[8+q*.6,28.5,1.5,8.2+q*.6,31,1.1]);// arms, floating off the sides
  L([-2.2,27,2.9,-3.2+q*.4,35.5,2.2],[-3.2+q*.4,35.5,2.2,-2.4,43.5,1.6],[-2.4,43.5,1.5,-1.6,47,1.1],[2.2,27,2.9,3.8,34.5,2.2],[3.8,34.5,2.2,2.6-q*.5,42,1.6],[2.6-q*.5,42,1.5,3.2-q*.5,45.5,1.1]);// legs, toes down
  return ARK_BOD[i]=c}
function arkBodies(){const t=reduce?0:time;for(const i of ARK.body){const x=72+86*i,c=arkBod(i),[R,G,B]=TEAM[i].rgb,y=691+4*Math.sin(t*.62+i*1.9)+1.5*Math.sin(t*.27+i);ctx.save();ctx.beginPath();ctx.rect(x-27,637,54,99);ctx.clip();
    ctx.translate(x+1.6*Math.sin(t*.33+i*1.3),y);ctx.rotate([-.07,.05,-.04,.08][i]+.035*Math.sin(t*.41+i*2.3));ctx.imageSmoothingEnabled=true;ctx.globalAlpha=.4;ctx.drawImage(c,-29,-47,58,94);ctx.globalAlpha=.95;ctx.drawImage(c,-25,-42,50,83);ctx.restore();
    // and the murk it's in, which thickens towards the bottom
    const m=ctx.createLinearGradient(0,650,0,736),C=[R,G,B].map(v=>v*.3+62|0);m.addColorStop(0,`rgba(${C},0)`);m.addColorStop(1,`rgba(${C},.5)`);ctx.globalAlpha=1;ctx.fillStyle=m;ctx.fillRect(x-27,637,54,99)}
  arkMotes();ctx.globalAlpha=1;ctx.drawImage(ARK.glass,0,590)}
// what's rising through the vats that are on
function arkMotes(){const t=reduce?3:time;for(const i of ARK.wet)for(let j=0;j<13;j++){const a=i*20+j,z=v2h(a,4),y=730-(v2h(a,2)*84+t*(7+z*21))%84;ctx.fillStyle=`rgba(240,247,255,${.15+.45*z})`;ctx.fillRect(Math.round(72+86*i+(v2h(a,29)-.5)*44+Math.sin(t*1.7+a)*2),Math.round(y),z>.7?2:1,2)}}
/* ---- over the Glazier ---- (Jarred: "sketched ones hanging above him ... Not sketches, either ... The empty frames") the leading of whoever he's working on, with a few bits of their glass in */
function arkHang(){const t=reduce?0:time,L=ARK.hung;for(const back of[true,false])L.forEach((o,i)=>{if(o.back!==back)return;const[a,sx,sy,w,h]=ARK.D.frames[o.id],on=ARK.over===o.id;ctx.save();ctx.globalAlpha=back?.55:1;ctx.translate(o.x,164);ctx.rotate(ARK.rs*(.8+.1*(i%3))+.006*Math.sin(t*.7+i*1.4));ctx.fillStyle='#4b566d';for(let y=0;y<o.y-164;y+=5)ctx.fillRect(-1,y,2,3);
    ctx.translate(0,o.y-168);ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(120,140,180,.07)';ctx.fillRect(-30,24,60,158);ctx.drawImage(ARK.im[a],sx,sy,w,h,-33,4,66,180);if(on){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;ctx.drawImage(ARK.im[a],sx,sy,w,h,-33,4,66,180)}ctx.restore()})}
// lamps, lanterns and the cherub, each on its own chain
function arkSwing(){ARK.hang.forEach((q,i)=>{ctx.save();ctx.translate(q.px,q.py);ctx.rotate(ARK.rs*q.amp*(1+.12*Math.sin(time*.9+i*2)));ctx.drawImage(ARK.im[q.atlas],q.sx,q.sy,q.w,q.h,q.x-q.px,q.y-q.py,q.w,q.h);ctx.restore()})}
// the Gunsmith's kettle
function arkKettle(){if(!ARK.has.has('smith'))return;const t=reduce?2:time;for(let i=0;i<8;i++){const u=((t*.34+i/8)%1+1)%1,r=2.5+u*7,x=491+Math.sin(u*4+i*1.7+t*.5)*3*u+u*7,y=376-u*50;ctx.fillStyle=`rgba(196,204,220,${.34*Math.sin(Math.min(1,u*1.15)*Math.PI)})`;ctx.fillRect(Math.round(x-r/2),Math.round(y-r/2),Math.round(r),Math.round(r));ctx.fillRect(Math.round(x-r/2+1),Math.round(y-r/2-1),Math.max(1,Math.round(r-2)),Math.round(r+2))}}
/* ---- their light, lying down ---- (Jarred, of the window at the end of a climb: "I actually also preferred your glow on the ground in that one") the same strips, laid down the wall under the window
   and out over the wet: one to each person, ragged, a couple of pixels deep, coming and going with the cloud like their glass. arkWet keeps the stone as painted; arkShine lights it */
const ARK_WET={x:580,y:712,w:307,h:38};
function arkWet(g,L){const{x,y,w,h}=ARK_WET,c=mk(w,h),q=c.getContext('2d',{willReadFrequently:true}),m=mk(w,h),e=m.getContext('2d',{willReadFrequently:true});ARK.wetB=null;ARK.wetT=-1;if(!ARK.win.length)return;q.drawImage(ARK.room,x,y,w*2,h*2,0,0,w,h);e.setTransform(.5,0,0,.5,-x/2,-y/2);for(const l of L)if(arkIs(l,'08-walkways/'))arkLay(e,l);
  try{const B=q.getImageData(0,0,w,h).data,A=e.getImageData(0,0,w,h).data,S=new Float32Array(w*h*3),n=ARK.win.length;
    /* two people one over the other get half the width each, side by side: on top of each other they only made white */
    ARK.win.forEach((p,i)=>{const C=PNC[PANES[p.id].c][3],two=ARK.win.some(o=>o!==p&&Math.abs(o.x-p.x)<20),mx=p.x+33+(two?p.y<400?-18:18:0),lean=(mx-887)*.1,wd=two?.62:1;for(let r=0;r<h;r++){const u=r/h,wet=r>28,j=(v2h(r,i+3)-.5)*(wet?9:3+u*4),W2=Math.round(wd*(wet?30:24+u*3)*(wet?.62+.62*v2h(r,i,3):.84+.28*v2h(r,i,3))),x0=Math.round((mx+lean*u-x)/2-W2/2+j/2),a=wet?.62:.3+.26*u;for(let v=Math.max(0,x0);v<Math.min(w,x0+W2);v++){const k=(r*w+v)*3;for(let o=0;o<3;o++)S[k+o]+=Math.max(0,C[o]*1.34-Math.min(...C)*.5-24)*a}}});
    ARK.wetB={B:B.slice(),A,S,c,q,I:q.createImageData(w,h)}}catch(_){}}
function arkShine(){const R=ARK.wetB;if(!R)return;const{x,y,w,h}=ARK_WET,n=Math.floor((reduce?0:time)*8);if(ARK.wetT!==n){ARK.wetT=n;const{B,A,S}=R,D=R.I.data,f=new Float32Array(w),t=n/8;for(let v=0;v<w;v++)f[v]=Math.max(.3,1+(winSky((x+v*2-550)/75,3.6,t)*1.12-1.1)*1.5);
    for(let r=0;r<h;r++)for(let v=0;v<w;v++){const i=r*w+v,j=i*4,k=i*3;if(A[j+3]>96){D[j+3]=0;continue}const sh=.42+(B[j]+B[j+1]+B[j+2])/3/74,th=(RABAY[(r&3)*4+(v&3)]+.5)/16,e=f[v]*Math.min(1.5,sh);let any=0;for(let o=0;o<3;o++){const l=S[k+o]*e;any+=l;D[j+o]=Math.min(255,Math.floor(Math.min(1,(B[j+o]+l)/255)*17+th*.9)*15)}D[j+3]=any>5?255:0}R.q.putImageData(R.I,0,0)}
  ctx.imageSmoothingEnabled=false;ctx.drawImage(R.c,x,y,w*2,h*2);ctx.imageSmoothingEnabled=true}
/* whichever light you're pointing at, or have picked: a line of cream round the arch and their colour round that, as on the page at the end of a climb */
let ARK_RING=null;function arkRing(){if(ARK_RING)return ARK_RING;const l=ARK.D.layers.find(q=>arkIs(q,'02-window/lit/')),w=l.w+24,h=l.h+24,cut=mk(w,h),g=cut.getContext('2d');g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,12,12,l.w,l.h);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w,h);
  const ring=(r,n)=>{const c=mk(w,h),q=c.getContext('2d');for(let i=0;i<n;i++)q.drawImage(cut,Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r);q.globalCompositeOperation='destination-out';q.drawImage(cut,0,0);return c};return ARK_RING={cut,line:ring(2.5,16),halo:[4,6,8,10].map(r=>ring(r,20)),t:mk(w,h)}}
function arkMark(){for(const id of new Set([ARK.look?ARK.pane:'',ARK.pn])){const p=id&&ARK.D.panes.find(q=>q.id===id);if(!p)continue;const R=arkRing(),lit=ARK.has.has(id+'.lit'),on=ARK.look&&ARK.pane===id,ink=(c,col,a)=>{const g=R.t.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,R.t.width,R.t.height);ctx.globalAlpha=a;ctx.drawImage(R.t,p.x-12,p.y-12)};
    if(lit)for(const c of R.halo)ink(c,V2.C[PANES[id].c],.2);ink(R.line,on?'#f4e3b4':'#c9d3e6',on?1:.9);
    if(ARK.pn===id){const l=lit&&ARK.D.layers.find(q=>q.path===`02-window/lit/${id}.png`);if(l){ctx.globalCompositeOperation='lighter';arkLay(ctx,l,.24);ctx.globalCompositeOperation='source-over'}else ink(R.cut,'#c9d6f0',.14)}ctx.globalAlpha=1}}
/* ---- two doors ---- (Jarred: "Should gunsmith and glazier actually be through doors?") the ones from between floors (raDoor), cut out of their own wall, and a third bigger (Jarred). Ajar when you're by them */
const ARK_DOOR={},ARK_DK=4/3;function arkDoors(){const n=Math.floor((reduce?0:time)*9);for(const s of ARKS){if(!s.door||!arkHere(s))continue;const o=arkAjar(s)?1:0,key=s.door+o,d=ARK_DOOR[key]||(ARK_DOOR[key]={R:raDoor(s.door,o),c:mk(112,156),n:-1});
    if(d.n!==n){d.n=n;const f=s.door==='arms'?.7+.45*v2h(n,7):.92+.12*v2h(n>>1,8);raShow(d.R,d.c,d.R.L.map((_,i)=>i<2?f:i<4?.85+.3*v2h(n,i,4):1));const g=d.c.getContext('2d');g.globalCompositeOperation='destination-in';g.beginPath();[[56,7],[72,16],[86,31],[95,49],[98,66],[98,141],[15,141],[15,66],[18,49],[26,31],[40,16]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();g.globalCompositeOperation='source-over';
      /* four times up with hard edges, and then down to size: a third bigger without fat pixels and thin ones */const b=d.b||(d.b=mk(448,624)),e=b.getContext('2d');e.imageSmoothingEnabled=false;e.globalCompositeOperation='copy';e.drawImage(d.c,0,0,448,624)}
    ctx.drawImage(d.b,s.x-56*ARK_DK,ARKF.shelf+1-141*ARK_DK,112*ARK_DK,156*ARK_DK)}}

/* ---- the window, up close ---- (Jarred: "It's right there on the ark") it isn't a screen: the room comes nearer, each light is something you can press, and a card says who */
function arkLook(on,id){if(ARK.look===!!on)return;ARK.look=!!on;document.body.classList.toggle('arklook',ARK.look);const c=$('#arkC');if(!c)return;c.hidden=!on;c.dataset.id='';if(on){ARK.goal=null;arkPane(id&&PANES[id]?id:ARK.pane||GLZ_ART.find(q=>ARK.has.has(q+'.lit'))||GLZ_ART[0])}}
function arkPane(id){const again=ARK.pane===id&&ARK.look&&$('#arkC').dataset.id===id;ARK.pane=id;const lit=ARK.has.has(id+'.lit'),t=$('#arkCt');if(again&&lit){winBig(id);return}$('#arkC').dataset.id=id;for(const b of document.querySelectorAll('.arkw'))b.setAttribute('aria-pressed',String(b.dataset.id===id));winCard(t,id,lit,ARK.has.has(id+'.drawn'),arkBy(id));$('#arkCn').textContent=`${GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).length} of ${GLZ_ART.length}`}
// who found them, and when. The test buttons have no history, so theirs is made up
function arkBy(id){const o=relRec(),w=(o.who||{})[id],i=GLZ_ART.indexOf(id);return ARK.mode==='save'||w?{by:w?w+winWhen(id):'',met:glzMet()}:{by:`${TEAM[i%4].names[i*5%12]} on the ${winTh(2+i*3%11)} ascent`,met:ARK.has.has('glazier')}}
// from the end of a climb: straight to whoever you've just brought home
function arkShow(id){if(!arkTest()||!ARK.D)return false;ARK.home='window';quitToTitle();arkLook(true,id);return true}

/* ---- through the doors ---- the rooms they already have on a climb, with nothing for sale */
function arkRoom(id,title,pic){const E=glzEl;let P=$('#'+id);if(!P){P=E('div','modal arkm');P.id=id;document.body.append(P)}P.replaceChildren();const p=E('div','apanel'),h=E('div','ahead'),x=E('button','','Close'),out=()=>{P.hidden=true};p.setAttribute('role','dialog');p.setAttribute('aria-label',title);x.type='button';x.addEventListener('click',out);P.onclick=e=>{if(e.target===P)out()};const n=E('span');n.id=id+'N';h.append(E('h2','',title),n,x);const b=E('div','arkb');p.append(...[h,pic,b].filter(Boolean));P.append(p);P.hidden=false;if(!coarse)x.focus({preventScroll:true});return b}
const arkSaid={};const arkSay=(k,L)=>{const i=((arkSaid[k]===undefined?Math.random()*L.length|0:arkSaid[k]+1))%L.length;arkSaid[k]=i;return L[i]};
// his wall, in the Armoury on a climb (rooms.js) or behind his door
function arkWall(pic){const b=arkRoom('gunM','The Gunsmith',pic);b.append(glzEl('h3','arkh','His wall'),$('#gunL')||ARK.gunL);ARK.gunL=$('#gunL');ARK.gunL.hidden=false;gunShow()}
function gunOpen(){if(arkTest())arkWall();else relShow('guns')}
function arkSmith(){const o=relRec(),st={t0:performance.now()/1000,wall:['rail','mortar','frag'].map(id=>({id})),cage:{}},up=gunWall().flatMap(q=>q[1]).filter(id=>gunUp(o,id)&&!GT_WRATH.includes(id)&&!['chain','fist'].includes(id)).reverse().slice(0,3);if(up.length===3)st.wall=up.map(id=>({id}));
  const sc=roomScene('arms',st);sc.el.classList.add('arkpic');arkWall(sc.el);sc.go();sc.talk(arkSay('smith',SMITH.any))}
function arkGlazier(){const R=['home','waits','hand','city','nap','sparrow','ruby'],k=arkSay('room',R),pic=glzEl('div','gpic own arkpic'),L=GLZ_ART.filter(id=>ARK.has.has(id+'.drawn')&&!ARK.has.has(id+'.lit')),say=glzEl('p','gsay',arkSay('g'+k,GLZ_ROOM[k].say));pic.dataset.room=k;pic.style.setProperty('--gi',`url(${glzRoomSrc(k)})`);pic.style.setProperty('--gm',raMask());pic.append(glzPic(k,L[0]?V2.C[PANES[L[0]].c]:'',()=>pic.classList.remove('own')),say);pic.classList.toggle('l',!!GLZ_ROOM[k].l);
  const b=arkRoom('glzM','The Glazier',pic);b.append(glzEl('h3','arkh',L.length?'On his hooks':'Nothing on his hooks'));const g=glzEl('div','arkf');for(const id of L){const Q=PANES[id],e=glzEl('div','arkfr'),c=mk(66,180),[a,sx,sy,w,h]=ARK.D.frames[id],d=glzEl('div');c.getContext('2d').drawImage(ARK.im[a],sx,sy,w,h,0,0,w,h);e.style.setProperty('--pc',V2.C[Q.c]);d.append(glzEl('b','',Q.n),glzEl('u','',FEATS[Q.feat].n),glzEl('p','',Q.lit+'.'));e.append(c,d);g.append(e)}
  b.append(g,glzEl('p','arkn',L.length?'He finishes them on the climb, for glass.':'He makes a frame when you\u2019ve done what somebody\u2019s remembered for.'))}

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
  {const b=B('',did(()=>{const L=GLZ_ART.filter(q=>!ARK.has.has(q+'.lit')),id=L.slice().reverse().find(q=>!ARK.has.has(q+'.drawn'));if(!id||L.filter(q=>ARK.has.has(q+'.drawn')).length>6)for(const q of L)ARK.has.delete(q+'.drawn');else ARK.has.add(id+'.drawn').add('glazier')}));b.dataset.c='hung';r2.append(b)}
  {const b=B('',did(()=>{const i=[0,1,2,3].find(q=>!arkGrown(q));if(i===undefined)arkBe(0);for(let q=0;q<4;q++)if(i===undefined)for(const w of['.active','.occupied'])ARK.has.delete('vat.'+q+w);if(i!==undefined)for(const w of['.active','.occupied'])ARK.has.add('vat.'+i+w)}));b.dataset.c='vat';r2.append(b)}
  for(const[n,k]of[['Gunsmith','smith'],['Glazier','glazier'],['Reliquary','reliquary'],['Stores','stores'],['Squad','squad']]){const b=B(n,did(()=>flip(k)));b.dataset.k=k;r2.append(b)}
  for(const[k,n]of[['names','All names'],['lines','Floor lines']]){const b=B(n,()=>{ARK[k]=!ARK[k];arkPlates()});b.dataset.t=k;r3.append(b)}{const b=B('',()=>{ARK.sway=(ARK.sway+1)%3;ARK.snap=true;arkPlates()});b.dataset.c='sway';r3.append(b)}r3.append(B('Back to title',arkQuit));P.append(r1,r2,r3);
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
  const lit=GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).length;A.querySelector('[data-c=win]').textContent=`Window ${lit} of ${GLZ_ART.length}`;A.querySelector('[data-c=sway]').textContent='Roll: '+['off','small','bigger'][ARK.sway];A.querySelector('[data-c=hung]').textContent=`On his hooks ${ARK.hung.length}`;A.querySelector('[data-c=vat]').textContent=`Factions ${[0,1,2,3].filter(arkGrown).length} of 4`;
  const press=(q,f)=>{for(const b of A.querySelectorAll(q))b.setAttribute('aria-pressed',String(!!f(b.dataset)))};press('[data-k]',d=>ARK.has.has(d.k));press('[data-t]',d=>ARK[d.t]);press('[data-m]',d=>ARK.mode===d.m);
  const n=ARK.near;$('#arkG').hidden=!coarse||!n||n.vat!==undefined&&(n.vat===ARK.team||!arkGrown(n.vat));$('#arkG').textContent=n&&n.vat!==undefined?'Swap':n&&n.id==='window'?'Look':'Open'}
// the names ride with the room. Right up close, the panes are the real portraits instead of the room's small ones
function arkPlace(){const I=$('#arkIn'),k=[scale.toFixed(4),W].join();if(ARK.lay!==k){ARK.lay=k;I.style.width=W*scale+'px';I.style.height=H*scale+'px'}I.style.transform=`translate(${(-cam.x*scale).toFixed(1)}px,${((ARK.rv-cam.y)*scale).toFixed(1)}px)`;
  const set=ARK.see===1?GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).join():'';if(set!==ARK.seeK){ARK.seeK=set;for(const b of I.querySelectorAll('.arkw')){const p=b.querySelector('.port');if(p)p.remove();if(set&&ARK.has.has(b.dataset.id+'.lit'))b.prepend(glzPort(b.dataset.id,true))}}}
function arkFront(){if(!arkTest())return;const b=document.createElement('button');b.type='button';b.id='goArk';b.innerHTML='The Ark<span>Test space</span>';b.addEventListener('click',()=>{initAudio();arkOpen()});$('#ftMenu').append(b);if(arkAsked())arkOpen()}
