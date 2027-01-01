/* ==== THE ARK ==== (1 Jan 2027, Jarred: "this should let us build a basic test space")
   The room you come home to, walked with the game's own trooper, legs and jump. A TEST SPACE: it only opens from #ark in the address, or from the title in a test build.
   The picture is ChatGPT's layered kit: assets/ark/ark.json says where each piece goes, what it's in front of and what has to be true for it to be there ("vat.1.occupied", "saint.lit",
   "smith"). New art is a new ark.json and its sheets; nothing in here needs to know. Everything below is in the picture's own pixels (1774 x 887), and the room is half that.
   S.ark is on while you're in here. S.phase stays 'title' (nothing of a battle runs, and every menu behaves as it does on the title) except inside arkAs, which lends the trooper an
   'aim' so walk, jump and updTrooper treat them as yours. Hooks in index.html, one line each: update, render, newGame, quitToTitle */
const ARKW=1774,ARKH=887,ARKF={deck:788,shelf:476,sill:712,foot:654,tip:766,end:388,jump:710};
const ARK={k:.5,D:null,im:[],has:new Set(),mode:'save',team:0,room:null,front:null,glow:null,near:null,goal:null,home:null,lines:false,names:false,lay:'',say:0,crew:[]};
/* the stops. x,up: where you stand. d: how near counts. f: the way you face. r: what you can point at. when: what has to be there first, in ark.json's words */
const ARKS=[
  {id:'range',n:'Training Grounds',x:178,up:1,f:-1,d:48,r:[55,288,212,138],go:()=>{$('#trainM').hidden=false}},
  {id:'smith',n:'The Gunsmith',when:'smith',x:252,up:1,f:1,d:28,r:[264,345,130,130],go:()=>relShow('guns')},
  ...[0,1,2,3].map(i=>({id:'vat'+i,vat:i,n:'Clone Vats',x:72+86*i,f:-1,d:43,r:[30+86*i,575,84,213],go:()=>arkWake(i)})),
  {id:'window',n:'The Great Window',x:887,f:1,d:100,r:[566,78,642,556],go:()=>relShow('win')},
  {id:'glazier',n:'The Glazier',when:'glazier',x:1492,up:1,f:1,d:84,r:[1282,220,346,255]},
  {id:'relics',n:'Reliquary',when:'reliquary',x:1350,f:1,d:80,r:[1332,650,146,138],go:()=>relShow('rel')},
  {id:'ascent',n:'The Ascent',x:1672,f:1,d:88,r:[1524,490,250,298],go:()=>$('#goAscent').click()}];
const arkHere=s=>!s.when||ARK.has.has(s.when);
const arkAsked=()=>!!window.GS_ARK||/(^#|&)ark\b/.test(location.hash),arkTest=()=>DBG.on||!!window.GS_TEST||arkAsked()||/(^#|&)test\b/.test(location.hash);

/* ---- who's here ---- */
// your own game: who you've grown, whose window you've bought, who you've met. The last four are Claude's guesses at when things turn up
function arkSave(){const o=relRec(),F=new Set(),on=(c,...k)=>{if(c)k.forEach(q=>F.add(q))};for(let i=0;i<4;i++)on(facOpen(i),`vat.${i}.active`,`vat.${i}.occupied`);
  for(const id of GLZ_ART)on(glzBought(id)||glzMet()&&glzDrawn(id),id+(glzBought(id)?'.lit':'.drawn'));on(glzMet(),'glazier');for(const id of['ghost','anchor','saint'])on(glzMet()&&glzDrawn(id)&&!glzBought(id),id+'.hung');/* on his rack until you've bought it, then it's in the window */on(o.smith&&o.smith.met,'smith','collection');on(o.runs>0,'squad');on(o.best>1||o.wins,'reliquary');on(o.wins,'dressing');return F}
/* ChatGPT's own three. Its first waking opens the Choir's vat; the Ark is the Legion's, so here it's theirs */
const arkPreset=m=>m==='save'?arkSave():new Set(ARK.D.presets[m].map(f=>f.replace(/^vat\.1\./,m==='open'?'vat.1.':'vat.0.')));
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

/* ---- the picture ---- four lots: the weather outside, the room (put together once whenever something changes), the light, and the railings, which go over the trooper */
const arkLay=(g,l,a=l.opacity)=>{g.globalAlpha=a;g.drawImage(ARK.im[l.atlas],l.sx,l.sy,l.w,l.h,l.x,l.y,l.w,l.h)};
const arkIs=(l,p)=>l.path.startsWith(p),arkRail=l=>/-rail\.png$/.test(l.path);
function arkBuild(){const F=arkNow(),L=ARK.D.layers.filter(l=>l.when==='always'||F.has(l.when)),set=(k,w,h)=>{const c=ARK[k]||(ARK[k]=mk(w,h)),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);return g};
  const g=set('room',ARKW,ARKH),f=set('front',ARKW,60);g.imageSmoothingEnabled=false;
  for(const l of L){if(arkIs(l,'00-')||l.blend==='lighter'||arkIs(l,'07-crew/crew'))continue;if(arkRail(l)){f.setTransform(1,0,0,1,0,-420);arkLay(f,l)}else arkLay(g,l)}
  // glass colours the wet floor instead of only adding to it: fourteen lit panes used to add up to white
  const P=L.filter(l=>arkIs(l,'09-light/panes/')&&l.opacity>.5);if(P.length){const t=mk(ARKW,110),q=t.getContext('2d');for(const l of P){q.globalAlpha=1;q.drawImage(ARK.im[l.atlas],l.sx,l.sy+700-l.y,l.w,l.y+l.h-700,l.x,0,l.w,l.y+l.h-700)}g.save();g.beginPath();g.rect(0,722,ARKW,66);g.clip();g.globalCompositeOperation='color';g.globalAlpha=.8;for(let i=0;i<2;i++)g.drawImage(t,0,700);g.restore()}
  g.globalAlpha=1;ARK.lit=L.filter(l=>l.blend==='lighter');ARK.sky=L.filter(l=>arkIs(l,'00-'));ARK.wet=[0,1,2,3].filter(i=>F.has(`vat.${i}.active`));ARK.glowT=-1;
  ARK.crew=F.has('squad')?[1550,1582,1612].map((x,i)=>({team:ARK.team,name:'',x:x*ARK.k,y:ARKF.deck*ARK.k-1,vx:0,vy:0,hp:100,alive:true,face:i===1?-1:1,aim:.62,air:false,anim:0,moving:false,lastPow:{}})):[];arkLights(F);arkPlates()}
// the light, at half size, redrawn eight times a second like the rooms. Cloud goes past behind the window, so each pane's light comes and goes in its turn
function arkGlow(){const t=time,n=Math.floor(t*8);if(ARK.glowT===n)return;ARK.glowT=n;const c=ARK.glow||(ARK.glow=mk(ARKW/2,Math.ceil(ARKH/2))),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(.5,0,0,.5,0,0);g.globalCompositeOperation='lighter';
  const q=reduce?0:t,P=ARK.lit.filter(l=>arkIs(l,'09-light/panes/')),sky=l=>winSky((l.x-500)/75,l.y>300?2.7:0,q);for(const l of P)arkLay(g,l,l.opacity*(P.length>6?.5:.8)*sky(l));
  // the glass keeps its blacks: that light's on the floor and the stone, and what a pane gets is its own colour coming up
  if(P.length){g.globalCompositeOperation='destination-out';g.globalAlpha=.8;for(const p of ARK.D.panes)g.fillRect(p.x,p.y,p.w,p.h);g.globalCompositeOperation='lighter';for(const l of ARK.D.layers)if(arkIs(l,'02-window/lit/')&&P.some(o=>o.when===l.when))arkLay(g,l,clamp((winSky((l.x-550)/75,l.y>300?2.7:0,q)-.75)*.5,0,.5))}
  for(const l of ARK.lit){if(arkIs(l,'09-light/panes/'))continue;let a=l.opacity;if(arkIs(l,'09-light/smith'))a*=.72+.28*v2h(n,3);else if(arkIs(l,'09-light/glazier')||arkIs(l,'09-light/ledger'))a*=.86+.14*v2h(n>>1,5);else if(arkIs(l,'09-light/power'))a*=.9+.1*Math.sin(q*1.6+l.x);arkLay(g,l,Math.min(1,a))}}
/* what light there is, for the trooper's edges */
function arkLights(F){const k=ARK.k,C=[184,206,242],A=[255,178,96],L=[[254,240,180,C,.55],[380,610,84,A,.5],[550,710,84,A,.5],[1222,710,84,A,.5],[1504,610,84,A,.5],[1690,640,240,C,.6],[887,480,420,C,.35]],on=(c,...l)=>{if(c)L.push(l)};
  on(F.has('smith'),320,434,130,A,.8);on(F.has('glazier'),1580,419,130,A,.7);on(F.has('reliquary'),1424,740,120,A,.55);for(let i=0;i<4;i++)on(F.has(`vat.${i}.active`),72+86*i,680,110,F.has(`vat.${i}.occupied`)?TEAM[i].rgb:[170,214,255],.6);
  for(const p of ARK.D.panes)on(F.has(p.id+'.lit'),p.x+33,750,110,(PNC[PANES[p.id].c]||[])[3]||C,p.row?.8:.3);ARK.L=L.map(([x,y,r,c,i])=>({x:x*k,y:y*k,r:r*k,c,i,h:.02}))}

/* ---- in and out ---- */
function arkLoad(){return ARK.wait||(ARK.wait=fetch('assets/ark/ark.json').then(r=>{if(!r.ok)throw new Error('assets/ark/ark.json: '+r.status);return r.json()}).then(D=>Promise.all(D.atlases.map(f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('assets/ark/'+f+' didn\u2019t load'));i.src='assets/ark/'+f}))).then(im=>{ARK.D=D;ARK.im=im;arkDom();arkMode(relRec().runs>0?'save':'first')})))}
function arkOpen(id){if(!ARK.D){arkLoad().then(()=>arkOpen(id)).catch(e=>{ARK.wait=null;console.error(e)});return}
  if(!S.ark&&ARK.mode==='save')arkMode('save');// whatever you've done since
  arkFloor();$('#banner').classList.remove('show');const s=ARKS.find(q=>q.id===(id||'vat'+ARK.team)),T=ARK.team,t={team:T,name:TEAM[T].names[0],x:s.x*ARK.k,y:Math.round((s.up?ARKF.shelf:ARKF.deck)*ARK.k)-1,vx:0,vy:0,hp:100,alive:true,face:id?s.f:1,aim:0,air:false,anim:0,moving:false,lastPow:{}};
  S.mode='hot';S.cfg=Object.assign(mkCfg('hot',[T],false),{mode:'hot'});S.train=S.esc=S.cut=S.jet=S.saw=S.nave=S.rose=null;S.stag=false;S.paused=false;S.team=T;S.active=t;S.weapon=['jet','jet','jet','jet'];
  troopers=[t];projs=[];parts=[];texts=[];corpses=[];LH.clear();LP.clear();LS.x=LS.y=0;shake=0;if(!S.ark)ARK.snap=true;ARK.t=t;ARK.goal=null;ARK.home=null;ARK.near=null;ARK.lay='';S.ark=true;
  $('#ov').hidden=true;document.body.classList.add('ark','intitle');$('#ark').hidden=false;arkPlates()}
// a battle's starting (it may have been started from in here), or you're going back to the title
function arkOff(){if(!S.ark)return;S.ark=false;ARK.goal=null;document.body.classList.remove('ark');$('#ark').hidden=true}
function arkQuit(){ARK.home=null;arkOff();$('#ov').hidden=false}
// back from whatever you left the room to do: you're standing where you left it
function arkHome(){const id=ARK.home;if(id)arkOpen(id)}

/* ---- walking ---- */
const arkAs=fn=>{const p=S.phase;S.phase='aim';try{return fn()}finally{S.phase=p}};
function arkUpdate(dt){const t=ARK.t;updParts(dt);t.moving=false;if(flowTop()){ARK.goal=null;LH.clear();LP.clear();arkAs(()=>updTrooper(t,dt));return}
  let ax=axX(),jmp=pressed('jump');if(ax||jmp)ARK.goal=null;const free=!t.air&&!t.skid&&!(t.down>0)&&!(t.crouch>0)&&!(t.recover>0);
  if(ARK.goal&&free)[ax,jmp]=arkSteer(t,ARK.goal);
  arkAs(()=>{if(free){if(ax){t.face=Math.sign(ax);walk(t,Math.sign(ax),dt,Math.max(.45,Math.abs(ax)))}if(jmp)jump(t)}updTrooper(t,dt)});if(ARK.t!==t)return;/* somebody else has stepped out */
  const px=t.x/ARK.k,py=(t.y+1)/ARK.k,n=t.air?null:ARKS.filter(s=>arkHere(s)&&Math.abs(px-s.x)<s.d&&Math.abs(py-(s.up?ARKF.shelf:ARKF.deck))<7).sort((a,b)=>Math.abs(px-a.x)-Math.abs(px-b.x))[0];if((n||null)!==ARK.near){ARK.near=n||null;arkPlates()}
  if(ARK.say>0&&(ARK.say-=dt)<=0)arkPlates()}
/* the way to a spot: up is over to the nearer landing and jump, down is off the end of it */
function arkSteer(t,g){const k=ARK.k,x=t.x/k,dx=g.x-x,near=1.3/k,deck=(t.y+1)/k>ARKF.deck-7,m=ARKW/2,side=q=>q<m?-1:1;
  if(!g.up===deck&&(!g.up||side(x)===side(g.x))&&Math.abs(dx)<near){ARK.goal=null;if(g.s){t.face=g.s.f;arkEnter(g.s)}return[0,false]}
  if(g.up&&deck){const j=side(g.x)<0?ARKF.jump:ARKW-ARKF.jump;return Math.abs(j-x)<near?[0,true]:[Math.sign(j-x),false]}
  if(!deck&&(!g.up||side(x)!==side(g.x)))return[x<m?1:-1,false];
  return[Math.sign(dx),false]}
// first press walks you there and goes in. Pressing it again on the way goes straight in
function arkTo(s){if(ARK.near===s||ARK.goal&&ARK.goal.s===s){ARK.goal=null;arkEnter(s);return}ARK.goal={x:s.x,up:s.up,s}}
function arkEnter(s){initAudio();LH.clear();LP.clear();if(s.vat!==undefined){s.go();return}if(!s.go){ARK.say=2.6;ARK.sayS=s;arkPlates();return}ARK.home=s.id;s.go()}

/* ---- drawing ---- */
function arkFit(){const pad=coarse?(ch>cw?118:34):0;scale=Math.max(cw/W,(ch-pad)/H,coarse?.65/ARK.k:0);return[cw/scale,ch/scale,pad/scale]}
function arkDraw(dt){const t=ARK.t,[vw,vh,pad]=arkFit(),tx=vw>=W?(W-vw)/2:clamp(t.x-vw/2+t.face*Math.min(18,vw*.05),0,W-vw),ty=vh>=H+pad?H+pad-vh:clamp(t.y-vh*.66,0,H+pad-vh),k=ARK.snap?1:1-Math.exp(-dt*4);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;ARK.snap=false;
  const z=DPR*scale,q=z*ARK.k,pic=()=>{ctx.setTransform(q,0,0,q,-cam.x*z,-cam.y*z);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'},room=()=>ctx.setTransform(z,0,0,z,-cam.x*z,-cam.y*z);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowColor='transparent';ctx.fillStyle='#030407';ctx.fillRect(0,0,cv.width,cv.height);
  pic();for(const l of ARK.sky)arkLay(ctx,l);arkRain();ctx.globalAlpha=1;ctx.drawImage(ARK.room,0,0);arkMotes();
  // a little light behind anyone, so a dark trooper stands off a dark room, and a shadow under their feet
  room();FRAME_L=ARK.L;FRAME_DT=dt;const one=o=>{const g=ctx.createRadialGradient(o.x,o.y-13,0,o.x,o.y-13,30);g.addColorStop(0,'rgba(196,214,250,.2)');g.addColorStop(1,'rgba(196,214,250,0)');ctx.fillStyle=g;ctx.fillRect(o.x-30,o.y-43,60,60);if(!o.air){ctx.fillStyle='rgba(2,3,8,.6)';ctx.fillRect(o.x-7,o.y,14,1.5)}arkAs(()=>drawTrooper(o))};
  for(const o of ARK.crew)one(o);
  for(const p of parts)if(p.k==='smoke'){const a=Math.max(0,p.life/p.max);ctx.fillStyle=`rgba(190,202,224,${a*.3})`;const s=p.s*(1.5-a*.5);ctx.fillRect(p.x-s/2,p.y-s/2,s,s)}
  one(t);for(const p of parts)if(p.k==='mote'){ctx.globalAlpha=Math.max(0,Math.min(1,p.life/p.max*1.4));ctx.fillStyle=p.col;ctx.fillRect(p.x-.7,p.y-.7,1.4,1.4)}ctx.globalAlpha=1;
  arkGlow();pic();ctx.globalCompositeOperation='lighter';ctx.drawImage(ARK.glow,0,0,ARKW,ARK.glow.height*2);ctx.globalCompositeOperation='source-over';ctx.drawImage(ARK.front,0,420);
  if(ARK.lines){room();ctx.fillStyle='rgba(96,232,255,.9)';for(let x=0;x<W;x++)for(let y=1;y<H;y++)if(solid[y*W+x]&&!solid[(y-1)*W+x])ctx.fillRect(x,y,1,1)}
  arkPlace()}
/* the rain is outside: it goes down behind the room, so the lead and the hull cut it out for themselves */
function arkRain(){const t=reduce?0:time;for(let b=0;b<4;b++){ctx.beginPath();for(let i=b;i<480;i+=4){const sea=i<140,w=sea?250:780,z=(b+v2h(i,22))/4,h=sea?340:760,y=(v2h(i,7)*h+(240+340*z)*t)%h+(sea?480:-30),x=(sea?1560:500)+((v2h(i,97)*w-y*.42)%w+w)%w,n=6+z*15;ctx.moveTo(x,y);ctx.lineTo(x-n*.42,y+n)}ctx.strokeStyle=`rgba(221,232,254,${.12+.09*b})`;ctx.lineWidth=b>2?1.9:1.3;ctx.stroke()}}
// what's rising through the vats that are on
function arkMotes(){const t=reduce?3:time;for(const i of ARK.wet)for(let j=0;j<13;j++){const a=i*20+j,z=v2h(a,4),y=730-(v2h(a,2)*84+t*(7+z*21))%84;ctx.fillStyle=`rgba(240,247,255,${.15+.45*z})`;ctx.fillRect(Math.round(72+86*i+(v2h(a,29)-.5)*44+Math.sin(t*1.7+a)*2),Math.round(y),z>.7?2:1,2)}}

/* ---- names, and the test bar ---- */
function arkDom(){if($('#ark'))return;const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},B=(x,f,c)=>{const b=E('button',c,x);b.type='button';b.addEventListener('click',()=>{initAudio();f(b);b.blur()});return b},A=E('div');A.id='ark';A.hidden=true;
  const I=E('div');I.id='arkIn';for(const s of ARKS){const b=E('button','arks');b.type='button';b.dataset.id=s.id;const[x,y,w,h]=s.r;b.style.cssText=`left:${x/17.74}%;top:${y/8.87}%;width:${w/17.74}%;height:${h/8.87}%`;const p=E('span');p.append(E('b','',s.n),E('small'));b.append(p);b.addEventListener('click',()=>arkTo(s));I.append(b)}
  const T=E('div');T.id='arkT';const P=E('div','arkp');P.hidden=coarse;T.append(B('Test',()=>{P.hidden=!P.hidden},'arkx'),P);const r1=E('div'),r2=E('div'),r3=E('div'),did=f=>()=>{ARK.mode='';f();arkBuild()},flip=(...k)=>{const on=!ARK.has.has(k[0]);k.forEach(q=>on?ARK.has.add(q):ARK.has.delete(q))};
  for(const[m,n]of[['save','Your save'],['first','First waking'],['returning','Returning'],['open','Fully open']]){const b=B(n,()=>arkMode(m));b.dataset.m=m;r1.append(b)}
  // one more each press, and round to none
  {const b=B('',did(()=>{const id=GLZ_ART.find(q=>!ARK.has.has(q+'.lit'));for(const q of GLZ_ART)if(!id)ARK.has.delete(q+'.lit');if(id){ARK.has.delete(id+'.drawn');ARK.has.add(id+'.lit')}}));b.dataset.c='win';r2.append(b)}
  {const b=B('',did(()=>{const i=[0,1,2,3].find(q=>!arkGrown(q));if(i===undefined)arkBe(0);for(let q=0;q<4;q++)if(i===undefined)for(const w of['.active','.occupied'])ARK.has.delete('vat.'+q+w);if(i!==undefined)for(const w of['.active','.occupied'])ARK.has.add('vat.'+i+w)}));b.dataset.c='vat';r2.append(b)}
  for(const[n,...k]of[['Gunsmith','smith','collection'],['Glazier','glazier','ghost.hung','anchor.hung','saint.hung'],['Reliquary','reliquary'],['Squad','squad'],['Votives and flags','dressing']]){const b=B(n,did(()=>flip(...k)));b.dataset.k=k[0];r2.append(b)}
  for(const[k,n]of[['names','All names'],['lines','Floor lines']]){const b=B(n,()=>{ARK[k]=!ARK[k];arkPlates()});b.dataset.t=k;r3.append(b)}r3.append(B('Back to title',arkQuit));P.append(r1,r2,r3);
  const G=E('button','rbtn','Open');G.type='button';G.id='arkG';G.hidden=true;G.addEventListener('click',()=>{if(ARK.near)arkEnter(ARK.near)});A.append(I,T,G);document.body.insertBefore(A,$('#hud'));
  // anywhere else you press, you walk to
  cv.addEventListener('pointerdown',e=>{if(!S.ark)return;e.stopImmediatePropagation();initAudio();const x=clamp((e.clientX/scale+cam.x)/ARK.k,16,ARKW-16),y=(e.clientY/scale+cam.y)/ARK.k,q=Math.min(x,ARKW-x),F=ARKF;/* above the stairs, or on a gallery, means up */ARK.goal={x,up:q<F.end?y<F.shelf+16:q<F.foot&&y<F.shelf+(q-F.end)*.89+28}},true);
  addEventListener('keydown',e=>{if(!S.ark||$('#winBig'))return;/* Escape closes whatever's open over the room before it leaves the room */{const m=flowTop();if(m&&e.code==='Escape'){const b=[...m.querySelectorAll('button')].find(q=>/^(Close|Back|Cancel)$/.test(q.textContent.trim())&&q.offsetParent);if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}return}}
    if(flowTop()||!$('#gtPick').hidden||e.altKey||e.metaKey||e.ctrlKey)return;const k=KEYMAP[e.code];if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();arkQuit();return}
    if((e.code==='Enter'||e.code==='Space')&&document.activeElement&&document.activeElement.closest('#ark'))return;/* a button with the focus keeps its own keys */
    if(k==='left'||k==='right'||k==='jump'){e.preventDefault();e.stopImmediatePropagation();if(!LH.has(k))LP.add(k);LH.add(k);return}
    if(!e.repeat&&(k==='up'||k==='fire'||e.code==='KeyR')){e.preventDefault();e.stopImmediatePropagation();if(ARK.near)arkEnter(ARK.near)}},true)}
function arkPlates(){const A=$('#ark');if(!A)return;const key=coarse?'':'Up or R to ';for(const b of A.querySelectorAll('.arks')){const s=ARKS.find(q=>q.id===b.dataset.id),near=ARK.near===s,say=ARK.say>0&&ARK.sayS===s,v=s.vat,who=v===undefined?'':TEAM[v].name,me=v===ARK.team;
    b.hidden=!arkHere(s);b.classList.toggle('on',near||ARK.names&&(v===undefined||me)||say);b.classList.toggle('near',near);b.setAttribute('aria-label',who?s.n+', '+who:s.n);
    b.querySelector('b').textContent=who&&(me||arkGrown(v))?who:s.n;b.querySelector('small').textContent=say?'Nothing behind this yet':who?me?'Your vat':!arkGrown(v)?'Nobody in this one yet':near&&key?key+'swap places':'Clone Vats':near&&key&&s.go?key+'open':''}
  const lit=GLZ_ART.filter(q=>ARK.has.has(q+'.lit')).length;A.querySelector('[data-c=win]').textContent=`Window ${lit} of ${GLZ_ART.length}`;A.querySelector('[data-c=vat]').textContent=`Factions ${[0,1,2,3].filter(arkGrown).length} of 4`;
  const press=(q,f)=>{for(const b of A.querySelectorAll(q))b.setAttribute('aria-pressed',String(!!f(b.dataset)))};press('[data-k]',d=>ARK.has.has(d.k));press('[data-t]',d=>ARK[d.t]);press('[data-m]',d=>ARK.mode===d.m);
  const n=ARK.near;$('#arkG').hidden=!coarse||!n||n.vat!==undefined&&(n.vat===ARK.team||!arkGrown(n.vat));$('#arkG').textContent=n&&n.vat!==undefined?'Swap':'Open'}
// the names ride with the room
function arkPlace(){const I=$('#arkIn'),k=[scale,W].join();if(ARK.lay!==k){ARK.lay=k;I.style.width=W*scale+'px';I.style.height=H*scale+'px'}I.style.transform=`translate(${(-cam.x*scale).toFixed(1)}px,${(-cam.y*scale).toFixed(1)}px)`}
function arkFront(){if(!arkTest())return;const b=document.createElement('button');b.type='button';b.id='goArk';b.innerHTML='The Ark<span>Test space</span>';b.addEventListener('click',()=>{initAudio();arkOpen()});$('#ftMenu').append(b);if(arkAsked())arkOpen()}
