/* ==== THE ARK ==== (1 Jan 2027, Jarred: "this should let us build a basic test space")
   The room you come home to, walked with the game's own trooper, legs and jump. A TEST SPACE: it only opens from #ark in the address, or from the title in a test build.
   The picture is ChatGPT's layered kit, dressed by tools/ark/dress.py: assets/ark/ark.json says where each piece goes, what it's in front of and what has to be true for it to be there
   ("vat.1.occupied", "saint.lit", "smith"), and lists every candle flame. Everything that moves is drawn here: rain, sea, candles, whoever's in the vats, the frames over the Glazier, the two doors.
   Everything below is in the picture's own pixels (1774 x 887). ARK.k is how many of ours one of theirs is. A third (Jarred: "we should go bigger trooper") makes each corner somebody's own place.
   S.ark is on while you're in here. S.phase stays 'title' (nothing of a battle runs, and every menu behaves as it does on the title) except inside arkAs, which lends the trooper an
   'aim' so walk, jump and updTrooper treat them as yours. Hooks in index.html, one line each: update, render, newGame, quitToTitle */
const ARKW=1774,ARKH=887,ARKF={deck:788,shelf:476,sill:712,foot:654,tip:766,end:388,jump:710};
const ARK={k:1/3,D:null,im:[],has:new Set(),mode:'save',team:0,room:null,front:null,glass:null,glow:null,near:null,goal:null,home:null,lines:false,names:false,lay:'',crew:[],see:0,look:false,pane:'',seeK:''};
/* the stops. x,up: where you stand. d: how near counts. f: the way you face. r: what you can point at. when: what has to be there first, in ark.json's words. door: it's through one */
const ARKS=[
  {id:'range',n:'Training Grounds',x:204,up:1,f:-1,d:60,r:[42,278,226,198],go:()=>{$('#trainM').hidden=false}},
  {id:'smith',n:'The Gunsmith',when:'smith',door:'arms',x:327,up:1,f:1,d:58,r:[271,300,214,176],go:()=>arkSmith()},
  ...[0,1,2,3].map(i=>({id:'vat'+i,vat:i,n:'Clone Vats',x:72+86*i,f:-1,d:43,r:[30+86*i,575,84,213],go:()=>arkWake(i)})),
  {id:'window',n:'The Great Window',x:887,f:1,d:110,r:[566,78,642,556],go:()=>arkLook(true)},
  {id:'glazier',n:'The Glazier',when:'glazier',door:'glz',x:1600,up:1,f:1,d:90,r:[1500,300,274,176],go:()=>arkGlazier()},
  {id:'relics',n:'Reliquary',when:'reliquary',x:1400,f:1,d:110,r:[1244,494,274,294],go:()=>relShow('rel')},
  {id:'ascent',n:'The Ascent',x:1706,f:1,d:80,r:[1524,490,250,298],go:()=>$('#goAscent').click()}];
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

/* ---- the floor ---- the stairs stop a jump short of the deck: the landings are rungs, so you come up through them */
function arkFloor(){const k=ARK.k,R=v=>Math.round(v*k);setMapSize(R(ARKW),R(ARKH));solid.fill(0);rungM.fill(0);waterM.fill(0);NS.water=[];sump=H+400;const F=ARKF,
    put=(x0,x1,y,h,rung)=>{for(const[a,b]of[[R(x0),R(x1)],[W-R(x1),W-R(x0)]])for(let v=Math.max(0,y);v<Math.min(H,y+h);v++){solid.fill(1,v*W+a,v*W+b);if(rung)rungM.fill(1,v*W+a,v*W+b)}};
  put(0,ARKW/2+2,R(F.deck),H);put(0,F.end,R(F.shelf),R(24));put(0,6,0,H);
  for(let i=0;i<19;i++)put(F.end+i*14,F.end+i*14+14,R(F.shelf+i*(F.sill-F.shelf)/19),R(i>16?14:22),i>16);
  put(F.foot,F.tip,R(F.sill),2,true)}

/* ---- the picture ---- put together whenever something changes, in lots: the weather outside, the room, the glass of the vats (over whoever's in them), the light, and what goes over the trooper */
const arkLay=(g,l,a=l.opacity)=>{g.globalAlpha=a;g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,l.x,l.y,l.w,l.h)};
const arkIs=(l,p)=>l.path.startsWith(p);
function arkBuild(){const F=arkNow(),L=ARK.D.layers.filter(l=>l.when==='always'||F.has(l.when)),set=(k,w,h)=>{const c=ARK[k]||(ARK[k]=mk(w,h)),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;return g};
  const g=set('room',ARKW,ARKH),f=set('front',ARKW,60),v=set('glass',380,200);f.setTransform(1,0,0,1,0,-420);v.setTransform(1,0,0,1,0,-590);
  for(const l of L)if(!arkIs(l,'00-')&&l.blend!=='lighter')arkLay(l.over?f:/\/(glazing|indicator)\.png$/.test(l.path)?v:g,l);
  // glass colours the wet floor instead of only adding to it: fourteen lit panes used to add up to white
  const P=L.filter(l=>arkIs(l,'09-light/panes/')&&l.opacity>.5);if(P.length){const t=mk(ARKW,110),q=t.getContext('2d');for(const l of P){q.globalAlpha=1;q.drawImage(ARK.im[l.atlas],l.sx,l.sy+700-l.y,l.w,l.y+l.h-700,l.x,0,l.w,l.y+l.h-700)}g.save();g.beginPath();g.rect(0,722,ARKW,66);g.clip();g.globalCompositeOperation='color';g.globalAlpha=.8;for(let i=0;i<2;i++)g.drawImage(t,0,700);g.restore()}
  g.globalAlpha=1;ARK.lit=L.filter(l=>l.blend==='lighter'&&l.when!=='squad');ARK.sky=L.filter(l=>arkIs(l,'00-'));ARK.wet=[0,1,2,3].filter(i=>F.has(`vat.${i}.active`));ARK.body=[0,1,2,3].filter(i=>F.has(`vat.${i}.occupied`));ARK.fire=ARK.D.flames.filter(q=>F.has(q[3]));ARK.glowT=-1;
  // what he's working on: found, and not bought. Four on the front hooks, any more behind them
  ARK.hung=F.has('glazier')?GLZ_ART.filter(id=>F.has(id+'.drawn')&&!F.has(id+'.lit')).slice(0,7).map((id,i)=>({id,x:i<4?1290+71*i:1326+71*(i-4),y:i<4?[178,196,182,204][i]:166,back:i>3})):[];
  ARK.crew=F.has('squad')?[1548,1592,1640].map((x,i)=>({team:ARK.team,name:'',x:x*ARK.k,y:ARKF.deck*ARK.k-1,vx:0,vy:0,hp:100,alive:true,face:i===1?-1:1,aim:.62,air:false,anim:0,moving:false,lastPow:{}})):[];arkLights(F);arkPlates()}
/* the light, at half size, redrawn eight times a second like the rooms. Cloud goes past behind the window, so each pane's light comes and goes in its turn */
let ARK_GLO=null;const arkGlo=()=>{if(!ARK_GLO){ARK_GLO=mk(64,64);const g=ARK_GLO.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,170,82,.55)');q.addColorStop(.35,'rgba(255,140,52,.2)');q.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}return ARK_GLO};
const ARK_LAMPS=[[381,612],[551,712],[1221,712],[1504,612]];
function arkGlow(){const t=time,n=Math.floor(t*8);if(ARK.glowT===n)return;ARK.glowT=n;const c=ARK.glow||(ARK.glow=mk(ARKW/2,Math.ceil(ARKH/2))),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(.5,0,0,.5,0,0);g.globalCompositeOperation='lighter';
  const q=reduce?0:t,P=ARK.lit.filter(l=>arkIs(l,'09-light/panes/')),sky=l=>winSky((l.x-500)/75,l.y>300?2.7:0,q);for(const l of P)arkLay(g,l,l.opacity*(P.length>6?.5:.8)*sky(l));
  // the glass keeps its blacks: that light's on the floor and the stone, and what a pane gets is its own colour coming up
  if(P.length){g.globalCompositeOperation='destination-out';g.globalAlpha=.8;for(const p of ARK.D.panes)g.fillRect(p.x,p.y,p.w,p.h);g.globalCompositeOperation='lighter';for(const l of ARK.D.layers)if(arkIs(l,'02-window/lit/')&&P.some(o=>o.when===l.when))arkLay(g,l,clamp((winSky((l.x-550)/75,l.y>300?2.7:0,q)-.75)*.5,0,.5))}
  for(const l of ARK.lit)if(!arkIs(l,'09-light/panes/'))arkLay(g,l,Math.min(1,l.opacity*(arkIs(l,'09-light/ledger')?.8+.2*v2h(n>>1,5):arkIs(l,'09-light/power')?.9+.1*Math.sin(q*1.6+l.x):1)));
  /* whoever's in a vat is between you and its lamp */g.globalCompositeOperation='destination-out';g.globalAlpha=.86;for(const i of ARK.body)g.fillRect(48+86*i,642,48,92);g.globalCompositeOperation='lighter';
  const G=arkGlo(),sp=(x,y,r,a)=>{g.globalAlpha=Math.min(1,a);g.drawImage(G,x-r,y-r,r*2,r*2)};ARK.fire.forEach(([x,y,h],i)=>sp(x,y-h,26+h*3,.34+.3*(reduce?.5:v2h(n+i*3,i,2))));ARK_LAMPS.forEach(([x,y],i)=>sp(x,y,52,.3+.2*(reduce?.5:v2h(n>>1,i,9))));
  for(const s of ARKS)if(s.door&&arkHere(s)){const on=arkAjar(s),C=s.door==='arms'?[90,184,255]:[255,198,74],y=ARKF.shelf-20,r=on?120:64,w=s.door==='arms'?.55+.45*v2h(n,7):.85+.15*v2h(n>>1,8),z=g.createRadialGradient(s.x,y,0,s.x,y,r);z.addColorStop(0,`rgba(${C},${(on?.5:.2)*w})`);z.addColorStop(1,`rgba(${C},0)`);g.globalAlpha=1;g.fillStyle=z;g.fillRect(s.x-r,y-r,r*2,r+20)}}
/* what light there is, for the trooper's edges */
function arkLights(F){const k=ARK.k,C=[184,206,242],A=[255,178,96],L=[[254,240,180,C,.55],...ARK_LAMPS.map(([x,y])=>[x,y,84,A,.5]),[1690,640,240,C,.6],[887,480,420,C,.35]],on=(c,...l)=>{if(c)L.push(l)};
  on(F.has('smith'),327,430,120,[90,184,255],.7);on(F.has('glazier'),1600,430,120,[255,198,74],.7);on(F.has('reliquary'),1424,720,130,A,.6);on(F.has('reliquary'),1184,740,110,A,.6);on(F.has('stores'),590,740,110,A,.6);for(let i=0;i<4;i++)on(F.has(`vat.${i}.active`),72+86*i,680,110,F.has(`vat.${i}.occupied`)?TEAM[i].rgb:[170,214,255],.6);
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
function arkOff(){if(!S.ark)return;S.ark=false;ARK.goal=null;arkLook(false);document.body.classList.remove('ark');$('#ark').hidden=true}
function arkQuit(){ARK.home=null;arkOff();$('#ov').hidden=false}
// back from whatever you left the room to do: you're standing where you left it
function arkHome(){const id=ARK.home;if(id)arkOpen(id)}

/* ---- walking ---- */
const arkAs=fn=>{const p=S.phase;S.phase='aim';try{return fn()}finally{S.phase=p}};
function arkUpdate(dt){const t=ARK.t;updParts(dt);t.moving=false;ARK.see=clamp(ARK.see+(ARK.look?dt:-dt)*(reduce?99:2.1),0,1);if(flowTop()){ARK.goal=null;LH.clear();LP.clear();arkAs(()=>updTrooper(t,dt));return}
  let ax=axX(),jmp=pressed('jump');if(ax||jmp){ARK.goal=null;if(ARK.look)arkLook(false)}const free=!t.air&&!t.skid&&!(t.down>0)&&!(t.crouch>0)&&!(t.recover>0);
  if(ARK.goal&&free)[ax,jmp]=arkSteer(t,ARK.goal);
  arkAs(()=>{if(free){if(ax){t.face=Math.sign(ax);walk(t,Math.sign(ax),dt,Math.max(.45,Math.abs(ax)))}if(jmp)jump(t)}updTrooper(t,dt)});if(ARK.t!==t)return;/* somebody else has stepped out */
  const px=t.x/ARK.k,py=(t.y+1)/ARK.k,n=t.air?null:ARKS.filter(s=>arkHere(s)&&Math.abs(px-s.x)<s.d&&Math.abs(py-(s.up?ARKF.shelf:ARKF.deck))<7).sort((a,b)=>Math.abs(px-a.x)-Math.abs(px-b.x))[0];if((n||null)!==ARK.near){ARK.near=n||null;arkPlates()}}
/* the way to a spot: up is over to the nearer landing and jump, down is off the end of it */
function arkSteer(t,g){const k=ARK.k,x=t.x/k,dx=g.x-x,near=1.3/k,deck=(t.y+1)/k>ARKF.deck-7,m=ARKW/2,side=q=>q<m?-1:1;
  if(!g.up===deck&&(!g.up||side(x)===side(g.x))&&Math.abs(dx)<near){ARK.goal=null;if(g.s){t.face=g.s.f;arkEnter(g.s)}return[0,false]}
  if(g.up&&deck){const j=side(g.x)<0?ARKF.jump:ARKW-ARKF.jump;return Math.abs(j-x)<near?[0,true]:[Math.sign(j-x),false]}
  if(!deck&&(!g.up||side(x)!==side(g.x)))return[x<m?1:-1,false];
  return[Math.sign(dx),false]}
// first press walks you there and goes in. Pressing it again on the way goes straight in
function arkTo(s){if(ARK.near===s||ARK.goal&&ARK.goal.s===s){ARK.goal=null;arkEnter(s);return}ARK.goal={x:s.x,up:s.up,s}}
function arkEnter(s){initAudio();LH.clear();LP.clear();if(ARK.knock)return;if(s.vat!==undefined){s.go();return}ARK.home=s.id;if(!s.door){s.go();return}
  // it swings in, and then you're through it
  ARK.knock=s;sfx('thud');setTimeout(()=>{if(ARK.knock!==s)return;ARK.knock=null;if(S.ark)s.go()},reduce?0:340)}
const arkAjar=s=>ARK.knock===s||ARK.near===s||ARK.over===s.id;

/* ---- drawing ---- */
function arkFit(){const pad=coarse?(ch>cw?118:34):0;scale=Math.max(cw/W,(ch-pad)/H,coarse?.65/ARK.k:0);return[cw/scale,ch/scale,pad/scale]}
// up close, the window takes whatever room the card leaves it, and never shows over the top of the room
const ARK_SEE=[572,70,634,566];
function arkSee(){const tall=ch>cw,c=$('#arkC'),w=cw-(tall?0:c.offsetWidth+14),h=ch-(tall?c.offsetHeight+8:0)-20,[x,y,a,b]=ARK_SEE,s=Math.min(w/a,h/b);return[s/ARK.k,(x+a/2-w/2/s)*ARK.k,Math.max(0,y+b/2-(h/2+10)/s)*ARK.k]}
function arkDraw(dt){const t=ARK.t,[vw,vh,pad]=arkFit(),tx=vw>=W?(W-vw)/2:clamp(t.x-vw/2+t.face*Math.min(18,vw*.05),0,W-vw),ty=vh>=H+pad?H+pad-vh:clamp(t.y-vh*.66,0,H+pad-vh),k=ARK.snap?1:1-Math.exp(-dt*4),c=ARK.cam||(ARK.cam={x:tx,y:ty});c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;ARK.snap=false;cam.x=c.x;cam.y=c.y;
  if(ARK.see>0){const e=ARK.see*ARK.see*(3-2*ARK.see),[s,x,y]=arkSee(),z=1/(1/scale+(1/s-1/scale)*e);cam.x+=(x-cam.x)*e;cam.y+=(y-cam.y)*e;scale=z}
  const z=DPR*scale,q=z*ARK.k,pic=()=>{ctx.setTransform(q,0,0,q,-cam.x*z,-cam.y*z);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'},room=()=>ctx.setTransform(z,0,0,z,-cam.x*z,-cam.y*z);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowColor='transparent';ctx.fillStyle='#030407';ctx.fillRect(0,0,cv.width,cv.height);
  pic();for(const l of ARK.sky)if(l.z<1)arkLay(ctx,l);arkSea();arkRain();ctx.globalAlpha=1;for(const l of ARK.sky)if(l.z>=1)arkLay(ctx,l);ctx.drawImage(ARK.room,0,0);arkPort();arkBodies();arkHang();arkDoors();
  // a little light behind anyone, so a dark trooper stands off a dark room, and a shadow under their feet
  room();FRAME_L=ARK.L;FRAME_DT=dt;const one=o=>{const g=ctx.createRadialGradient(o.x,o.y-13,0,o.x,o.y-13,30);g.addColorStop(0,'rgba(196,214,250,.2)');g.addColorStop(1,'rgba(196,214,250,0)');ctx.fillStyle=g;ctx.fillRect(o.x-30,o.y-43,60,60);if(!o.air){ctx.fillStyle='rgba(2,3,8,.6)';ctx.fillRect(o.x-7,o.y,14,1.5)}arkAs(()=>drawTrooper(o))};
  for(const o of ARK.crew)one(o);
  for(const p of parts)if(p.k==='smoke'){const a=Math.max(0,p.life/p.max);ctx.fillStyle=`rgba(190,202,224,${a*.3})`;const s=p.s*(1.5-a*.5);ctx.fillRect(p.x-s/2,p.y-s/2,s,s)}
  one(t);for(const p of parts)if(p.k==='mote'){ctx.globalAlpha=Math.max(0,Math.min(1,p.life/p.max*1.4));ctx.fillStyle=p.col;ctx.fillRect(p.x-.7,p.y-.7,1.4,1.4)}ctx.globalAlpha=1;
  arkGlow();pic();ctx.globalCompositeOperation='lighter';ctx.drawImage(ARK.glow,0,0,ARKW,ARK.glow.height*2);ctx.globalCompositeOperation='source-over';arkFlames();ctx.drawImage(ARK.front,0,420);
  if(ARK.lines){room();ctx.fillStyle='rgba(96,232,255,.9)';for(let x=0;x<W;x++)for(let y=1;y<H;y++)if(solid[y*W+x]&&!solid[(y-1)*W+x])ctx.fillRect(x,y,1,1)}
  arkPlace()}
/* the rain is outside: it goes down behind the room, so the lead and the hull cut it out for themselves */
function arkRain(){const t=reduce?0:time;for(let b=0;b<4;b++){ctx.beginPath();for(let i=b;i<480;i+=4){const sea=i<140,w=sea?250:780,z=(b+v2h(i,22))/4,h=sea?340:760,y=(v2h(i,7)*h+(240+340*z)*t)%h+(sea?480:-30),x=(sea?1560:500)+((v2h(i,97)*w-y*.42)%w+w)%w,n=6+z*15;ctx.moveTo(x,y);ctx.lineTo(x-n*.42,y+n)}ctx.strokeStyle=`rgba(221,232,254,${.12+.09*b})`;ctx.lineWidth=b>2?1.9:1.3;ctx.stroke()}}
// and down the porthole, which is painted shut
function arkPort(){const t=reduce?0:time;ctx.save();ctx.beginPath();ctx.arc(1552.5,264.5,28,0,6.2832);ctx.clip();ctx.beginPath();for(let i=0;i<26;i++){const z=v2h(i,5,3),y=(v2h(i,6,3)*80+(200+160*z)*t)%80+226,x=1524+((v2h(i,7,3)*64-y*.42)%64+64)%64,n=7+z*9;ctx.moveTo(x,y);ctx.lineTo(x-n*.42,y+n)}ctx.strokeStyle='rgba(221,232,254,.34)';ctx.lineWidth=1.4;ctx.stroke();ctx.restore()}
/* the sea past the hatch: five swells coming on, the near ones bigger and darker, each with foam along its back and lace sliding off behind. The far ones go into the mist. In its own pixels, two of
   the picture's to one, ten times a second */
const arkNz=(x,a)=>{const i=Math.floor(x),u=x-i,k=u*u*(3-2*u);return v2h(i,a,31)*(1-k)+v2h(i+1,a,31)*k};
function arkSea(){const Wd=94,Hd=68,t=reduce?0:time,n=Math.floor(t*10);if(ARK.seaT!==n){ARK.seaT=n;const c=ARK.sea||(ARK.sea=mk(Wd,Hd)),g=c.getContext('2d'),I=ARK.seaI||(ARK.seaI=g.createImageData(Wd,Hd)),D=I.data;D.fill(0);const q=n/10;
    const K=[[104,120,150],[84,99,128],[64,78,106],[46,58,82],[31,40,60]];
    for(let j=0;j<5;j++){const y0=9+Math.pow(j/4,1.25)*43,a=2.2+j*2.3,w=21+j*13,v=2.6+j*1.9,C=K[j],lift=Math.sin(q*.7+j*1.9)*(.5+j*.5);for(let x=0;x<Wd;x++){const X=x+v*q,u=X/w+j*.37+.16*Math.sin(X/w*2.1+j),s=u-Math.floor(u),p=s<.62?Math.pow(s/.62,1.45)*.5+.25*(1-Math.cos(Math.PI*s/.62)):.5*(1-s)/.38+.25*(1-Math.cos(Math.PI*(1-s)/.38)),Y=Math.round(y0-a*2*p+lift+Math.sin(X*.23+q*1.3+j)*.45);/* slow up the back of it, quick down the face */
        const fo=p>.5&&arkNz(X*.16+q*.12,j)+p*.55>.92,th=p>.86?2:1;for(let y=Math.max(0,Y);y<Hd;y++){const d=y-Y,i=(y*Wd+x)*4;let r=C[0],g=C[1],b=C[2],k=d<1?1.17:d<2?1.08:Math.max(.62,1-(d-2)*.028);
          if(fo&&d<th){r=222;g=233;b=250;k=1}else if(d>1&&d<9+j*2){const z=arkNz(X*.2+d*.33,j+9)+arkNz(d*.55-q*.5,j+20)*.35;if(z>1.02-.1*p){r+=(190-r)*.55;g+=(206-g)*.55;b+=(232-b)*.55}}
          D[i]=Math.min(255,r*k);D[i+1]=Math.min(255,g*k);D[i+2]=Math.min(255,b*k);D[i+3]=j?255:Math.min(255,90+d*34)}}}
    g.putImageData(I,0,0)}ctx.imageSmoothingEnabled=false;ctx.drawImage(ARK.sea,1590,652,188,136);ctx.imageSmoothingEnabled=true}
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
function arkHang(){const t=reduce?0:time,L=ARK.hung;for(const back of[true,false])L.forEach((o,i)=>{if(o.back!==back)return;const[a,sx,sy,w,h]=ARK.D.frames[o.id],on=ARK.over===o.id;ctx.save();ctx.globalAlpha=back?.55:1;ctx.fillStyle='#4b566d';for(let y=164;y<o.y;y+=5)ctx.fillRect(o.x-1,y,2,3);
    ctx.translate(o.x,o.y-4);ctx.rotate(.012*Math.sin(t*.7+i*1.4));ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(120,140,180,.07)';ctx.fillRect(-30,24,60,158);ctx.drawImage(ARK.im[a],sx,sy,w,h,-33,4,66,180);if(on){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;ctx.drawImage(ARK.im[a],sx,sy,w,h,-33,4,66,180)}ctx.restore()})}
/* ---- two doors ---- (Jarred: "Should gunsmith and glazier actually be through doors?") the ones from between floors (raDoor), cut out of their own wall. Ajar when you're by them */
const ARK_DOOR={};function arkDoors(){const n=Math.floor((reduce?0:time)*9);for(const s of ARKS){if(!s.door||!arkHere(s))continue;const o=arkAjar(s)?1:0,key=s.door+o,d=ARK_DOOR[key]||(ARK_DOOR[key]={R:raDoor(s.door,o),c:mk(112,156),n:-1});
    if(d.n!==n){d.n=n;const f=s.door==='arms'?.7+.45*v2h(n,7):.92+.12*v2h(n>>1,8);raShow(d.R,d.c,d.R.L.map((_,i)=>i<2?f:i<4?.85+.3*v2h(n,i,4):1));const g=d.c.getContext('2d');g.globalCompositeOperation='destination-in';g.beginPath();[[56,7],[72,16],[86,31],[95,49],[98,66],[98,141],[15,141],[15,66],[18,49],[26,31],[40,16]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();g.globalCompositeOperation='source-over'}
    ctx.imageSmoothingEnabled=false;ctx.drawImage(d.c,s.x-56,ARKF.shelf-140);ctx.imageSmoothingEnabled=true}}

/* ---- the window, up close ---- (Jarred: "It's right there on the ark") it isn't a screen: the room comes nearer, each light is something you can press, and a card says who */
function arkLook(on,id){if(ARK.look===!!on)return;ARK.look=!!on;document.body.classList.toggle('arklook',ARK.look);const c=$('#arkC');if(!c)return;c.hidden=!on;if(on){ARK.goal=null;arkPane(id&&PANES[id]?id:ARK.pane||GLZ_ART.find(q=>ARK.has.has(q+'.lit'))||GLZ_ART[0])}}
function arkPane(id){const again=ARK.pane===id&&ARK.look&&$('#arkC').dataset.id===id;ARK.pane=id;const lit=ARK.has.has(id+'.lit'),t=$('#arkCt');if(again&&lit){winBig(id);return}$('#arkC').dataset.id=id;for(const b of document.querySelectorAll('.arkw'))b.setAttribute('aria-pressed',String(b.dataset.id===id));winCard(t,id,lit,ARK.has.has(id+'.drawn'));$('#arkCn').textContent=`${GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).length} of ${GLZ_ART.length}`}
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
  for(const p of ARK.D.panes){const b=E('button','arkw');b.type='button';b.dataset.id=p.id;b.style.setProperty('--pc',V2.C[PANES[p.id].c]);at(b,p.x,p.y,p.w,p.h);b.addEventListener('click',()=>arkPane(p.id));I.append(b)}
  const C=E('aside');C.id='arkC';C.hidden=true;const ct=E('div');ct.id='arkCt';ct.setAttribute('aria-live','polite');const cn=E('small');cn.id='arkCn';const cb=B('Back',()=>arkLook(false));C.append(cn,ct,cb);
  const T=E('div');T.id='arkT';const P=E('div','arkp');P.hidden=coarse;T.append(B('Test',()=>{P.hidden=!P.hidden},'arkx'),P);const r1=E('div'),r2=E('div'),r3=E('div'),did=f=>()=>{ARK.mode='';f();arkBuild()},flip=(...k)=>{const on=!ARK.has.has(k[0]);k.forEach(q=>on?ARK.has.add(q):ARK.has.delete(q))};
  for(const[m,n]of[['save','Your save'],['first','First waking'],['returning','Returning'],['open','Fully open']]){const b=B(n,()=>arkMode(m));b.dataset.m=m;r1.append(b)}
  // one more each press, and round to none
  {const b=B('',did(()=>{const id=GLZ_ART.find(q=>!ARK.has.has(q+'.lit'));for(const q of GLZ_ART)if(!id)ARK.has.delete(q+'.lit');if(id){ARK.has.delete(id+'.drawn');ARK.has.add(id+'.lit')}}));b.dataset.c='win';r2.append(b)}
  {const b=B('',did(()=>{const L=GLZ_ART.filter(q=>!ARK.has.has(q+'.lit')),id=L.slice().reverse().find(q=>!ARK.has.has(q+'.drawn'));if(!id||L.filter(q=>ARK.has.has(q+'.drawn')).length>6)for(const q of L)ARK.has.delete(q+'.drawn');else ARK.has.add(id+'.drawn').add('glazier')}));b.dataset.c='hung';r2.append(b)}
  {const b=B('',did(()=>{const i=[0,1,2,3].find(q=>!arkGrown(q));if(i===undefined)arkBe(0);for(let q=0;q<4;q++)if(i===undefined)for(const w of['.active','.occupied'])ARK.has.delete('vat.'+q+w);if(i!==undefined)for(const w of['.active','.occupied'])ARK.has.add('vat.'+i+w)}));b.dataset.c='vat';r2.append(b)}
  for(const[n,k]of[['Gunsmith','smith'],['Glazier','glazier'],['Reliquary','reliquary'],['Stores','stores'],['Squad','squad']]){const b=B(n,did(()=>flip(k)));b.dataset.k=k;r2.append(b)}
  for(const[k,n]of[['names','All names'],['lines','Floor lines']]){const b=B(n,()=>{ARK[k]=!ARK[k];arkPlates()});b.dataset.t=k;r3.append(b)}r3.append(B('Back to title',arkQuit));P.append(r1,r2,r3);
  const G=E('button','rbtn','Open');G.type='button';G.id='arkG';G.hidden=true;G.addEventListener('click',()=>{if(ARK.near)arkEnter(ARK.near)});A.append(I,T,G,C);document.body.insertBefore(A,$('#hud'));
  // anywhere else you press, you walk to
  cv.addEventListener('pointerdown',e=>{if(!S.ark)return;e.stopImmediatePropagation();initAudio();if(ARK.look){arkLook(false);return}const x=clamp((e.clientX/scale+cam.x)/ARK.k,16,ARKW-16),y=(e.clientY/scale+cam.y)/ARK.k,q=Math.min(x,ARKW-x),F=ARKF;/* above the stairs, or on a gallery, means up */ARK.goal={x,up:q<F.end?y<F.shelf+16:q<F.foot&&y<F.shelf+(q-F.end)*.89+28}},true);
  addEventListener('keydown',e=>{if(!S.ark||$('#winBig'))return;/* Escape closes whatever's open over the room before it leaves the room */{const m=flowTop();if(m&&e.code==='Escape'){const b=[...m.querySelectorAll('button')].find(q=>/^(Close|Back|Cancel)$/.test(q.textContent.trim())&&q.offsetParent);if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}return}}
    if(flowTop()||!$('#gtPick').hidden||e.altKey||e.metaKey||e.ctrlKey)return;const k=KEYMAP[e.code];if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(ARK.look)arkLook(false);else arkQuit();return}
    // at the window, left and right go along it
    if(ARK.look&&!(document.activeElement&&document.activeElement.closest('#arkC'))){const i=GLZ_ART.indexOf(ARK.pane),j=k==='left'?i-1:k==='right'?i+1:k==='up'?(i>5?Math.max(0,Math.min(5,i-7)):i):k==='down'?(i<6?i+7:i):-9;if(j!==-9){e.preventDefault();e.stopImmediatePropagation();const id=GLZ_ART[(j+GLZ_ART.length)%GLZ_ART.length];if(id!==ARK.pane)arkPane(id);return}if(k==='fire'||k==='jump'||e.code==='KeyR'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&ARK.has.has(ARK.pane+'.lit'))winBig(ARK.pane);return}}
    if((e.code==='Enter'||e.code==='Space')&&document.activeElement&&document.activeElement.closest('#ark'))return;/* a button with the focus keeps its own keys */
    if(k==='left'||k==='right'||k==='jump'){e.preventDefault();e.stopImmediatePropagation();if(!LH.has(k))LP.add(k);LH.add(k);return}
    if(!e.repeat&&(k==='up'||k==='fire'||e.code==='KeyR')){e.preventDefault();e.stopImmediatePropagation();if(ARK.near)arkEnter(ARK.near)}},true)}
function arkPlates(){const A=$('#ark');if(!A)return;const key=coarse?'':'Up or R to ';{const k=ARK.hung.map(o=>o.id+o.x).join();if(ARK.hungK!==k){ARK.hungK=k;ARK.setHung()}}
  for(const b of A.querySelectorAll('.arks[data-id]')){const s=ARKS.find(q=>q.id===b.dataset.id),near=ARK.near===s,v=s.vat,who=v===undefined?'':TEAM[v].name,me=v===ARK.team;
    b.hidden=!arkHere(s);b.classList.toggle('on',near||ARK.names&&(v===undefined||me));b.classList.toggle('near',near);b.setAttribute('aria-label',who?s.n+', '+who:s.n);
    b.querySelector('b').textContent=who&&(me||arkGrown(v))?who:s.n;b.querySelector('small').textContent=who?me?'Your vat':!arkGrown(v)?'Nobody in this one yet':near&&key?key+'swap places':'Clone Vats':near&&key?key+(s.door?'go in':s.id==='window'?'look closer':'open'):''}
  const lit=GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).length;A.querySelector('[data-c=win]').textContent=`Window ${lit} of ${GLZ_ART.length}`;A.querySelector('[data-c=hung]').textContent=`On his hooks ${ARK.hung.length}`;A.querySelector('[data-c=vat]').textContent=`Factions ${[0,1,2,3].filter(arkGrown).length} of 4`;
  const press=(q,f)=>{for(const b of A.querySelectorAll(q))b.setAttribute('aria-pressed',String(!!f(b.dataset)))};press('[data-k]',d=>ARK.has.has(d.k));press('[data-t]',d=>ARK[d.t]);press('[data-m]',d=>ARK.mode===d.m);
  const n=ARK.near;$('#arkG').hidden=!coarse||!n||n.vat!==undefined&&(n.vat===ARK.team||!arkGrown(n.vat));$('#arkG').textContent=n&&n.vat!==undefined?'Swap':n&&n.id==='window'?'Look':'Open'}
// the names ride with the room. Right up close, the panes are the real portraits instead of the room's small ones
function arkPlace(){const I=$('#arkIn'),k=[scale.toFixed(4),W].join();if(ARK.lay!==k){ARK.lay=k;I.style.width=W*scale+'px';I.style.height=H*scale+'px'}I.style.transform=`translate(${(-cam.x*scale).toFixed(1)}px,${(-cam.y*scale).toFixed(1)}px)`;
  const set=ARK.see===1?GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).join():'';if(set!==ARK.seeK){ARK.seeK=set;for(const b of I.querySelectorAll('.arkw'))b.replaceChildren(...(set&&ARK.has.has(b.dataset.id+'.lit')?[glzPort(b.dataset.id,true)]:[]))}for(const b of I.querySelectorAll('.arkw')){const id=b.dataset.id,l=ARK.has.has(id+'.lit')?PANES[id].n:'Not found yet';if(b.ariaLabel!==l)b.ariaLabel=l}}
function arkFront(){if(!arkTest())return;const b=document.createElement('button');b.type='button';b.id='goArk';b.innerHTML='The Ark<span>Test space</span>';b.addEventListener('click',()=>{initAudio();arkOpen()});$('#ftMenu').append(b);if(arkAsked())arkOpen()}
