/* ==== THE PURSE, AND THE LAST OF THE GLASS ==== (30 Dec, Jarred: "Every earned pane comes home. The decision to break glass during combat is purely tactical")
   Three ways home, and all of them break:
     a Miracle or a Consecrate   as before (glzBroke, glazier.js)
     no room in the Rose         it hits the lead, breaks and drops in the purse (roseLight, rose.js)
     the floor's won             everything still hanging goes, once the last Feat has landed (glzLast below)
   Panes you were given (Broken Halo, the Oath of the Glass) never pay, broken or not. They're lit before anything else, so they're always the first GT.fl.free in the window.
   The purse isn't always up (Jarred: "It doesn't have to show at all points in battles. As long as there's some kind of counter that appears, or it fills up at the end").
   It's a thing in the world, not a panel: a dish let down on chains when glass is on its way, and hauled up again after.
   The glass is paid the moment it breaks. Everything from PUR down is only the picture of it. */
function roseFree(team){return GT&&GT.fl&&team===GT.me&&S.cfg&&S.cfg.gaunt?GT.fl.free||0:0}
// n panes gone from place at: how many of them were given, and what's left of those
function roseGiven(team,at,n){const f=roseFree(team),k=Math.max(0,Math.min(n,f-at));if(k||f>at+n)GT.fl.free=f-k;return k}
/* the floor's won: all that's left in the window goes home */
function glzLast(){if(!pnOn()||!S.rose||!roseOn(GT.me))return;const R=S.rose[GT.me];if(!R.length||V2R.rite&&V2R.rite.R===R)return;const f=roseGiven(GT.me,0,R.length);glzBroke(GT.me,R.slice(f));V2R.rite={R,f,w:0,t:0,k:0,end:0,then:null}}
// after the breaking, or now if there's nothing to break
function riteThen(f){if(V2R.rite)V2R.rite.then=f;else f()}

const PUR={stay:2.6,hold:.6,gap:.12,quick:.055,after:.7,wait:9,fly:.55,most:15,W:32,H:46};// seconds: how long the dish stays, the beat before the first pane goes, between panes at first and by the last, and before the ship may leave
{const e=document.createElement('div'),c=mk(PUR.W,PUR.H),b=document.createElement('b');e.id='purse';e.setAttribute('role','status');c.setAttribute('aria-hidden','true');e.append(c,b);document.body.append(e);V2R.pur={e,c,b,on:0,n:0,due:0,t:0,L:[],key:''}}
const purTotal=()=>{let n=GT.glass||0;for(const k in GT.broke||{})n+=GT.broke[k];return n};
function purReset(){const P=V2R.pur;P.on=P.due=P.t=P.lost=0;P.L=[];P.e.classList.remove('on')}
// glass is on its way. Called before it's counted, so the dish comes down showing what you had
function purDue(n){const P=V2R.pur;if(!P||n<1||S.esc)return;if(!P.on&&!P.due){P.n=purTotal();P.L=[];const H=GT.heap||{},T=GT.broke||{};let all=[];for(const k of new Set([...Object.keys(H),...Object.keys(T)]))for(let i=(H[k]||0)+(T[k]||0);i-->0;)all.push([v2h(i,k.length*7+k.charCodeAt(0)),RC.indexOf(k)]);P.L=all.sort((a,b)=>a[0]-b[0]).slice(-PUR.most).map(a=>a[1])}P.due+=n;P.lost=0}
function purLand(c){const P=V2R.pur;P.n++;P.due=Math.max(0,P.due-1);P.t=PUR.stay;P.lost=0;P.hit=.09;P.L.push(c);if(P.L.length>PUR.most)P.L.shift();noise(.025,6800,.07,'highpass');pnTone(1760+(P.L.length*7%5)*220,.28,.045);pnTone(3520,.12,.018,.004)}
// where the dish hangs: left of the Rose, from the top of the screen. On a phone Consecrate has the other side
function purAt(){const[x,y,w]=roseHudAt(),z=cw<=640||ch<=480?2:3;return{z,x:Math.round(x-w/2-PUR.W*z-(z>2?22:2)),mx:x-w/2-PUR.W*z/2-(z>2?22:2),my:28*z}}
function purPaint(){const P=V2R.pur,g=P.c.getContext('2d'),R=(k,x,y,w=1,h=1)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};g.clearRect(0,0,PUR.W,PUR.H);
  // two chains from the dark above
  for(let y=0;y<30;y++){for(const x of[5+Math.round((29-y)*.28),26-Math.round((29-y)*.28)]){R('#04050a',x-1,y,3,1);R(y%4<2?'#8a94ad':'#3c4458',x,y);if(y%4===3)R('#5c667c',x-1,y,3,1)}}
  // what's in it, back to front
  const n=P.L.length;let k=0,rows=[];for(let r=0;k<n;r++){const m=Math.max(1,5-r);rows.push([k,Math.min(n,k+m)]);k+=m}
  rows.reverse().forEach(([a,b],q)=>{const r=rows.length-1-q,m=b-a;for(let i=a;i<b;i++){const c=P.L[i],x=16+(i-a-(m-1)/2)*4.6+(v2h(i,71)-.5)*2,y=30-r*3.6;glzShard(g,Math.round(x),Math.round(y),3+v2h(i,13)*.9,v2h(i,29)*3,RC[c]==='opal'?GLZ_CLEAR:PNC[RC[c]],i*7+3)}});
  // the dish: a beaten iron bowl, its lip catching the light
  const lip=31;R('#04050a',2,lip-1,28,4);R('#9aa5bd',3,lip,26,1);R('#5c667c',3,lip+1,26,1);R('#2a303e',3,lip+2,26,1);
  for(let y=0;y<10;y++){const h=Math.round(Math.sqrt(1-(y/10)**2)*12);R('#04050a',15-h-1,lip+3+y,h*2+4,1);for(let x=-h;x<=h+1;x++){const u=(x+h)/(2*h+1);R(u<.18?'#3c4458':u<.34?'#5c667c':u<.42?'#7c879f':u<.7?'#2a303e':'#181c27',15+x,lip+3+y)}}
  R('#04050a',12,lip+13,8,1);for(const x of[4,27]){R('#04050a',x-1,lip-2,3,3);R('#c4cee2',x,lip-1)}
  for(const x of[9,16,22])R('#8a94ad',x,lip+4)}
function purFrame(dt){const P=V2R.pur;if(!GT||!S.cfg||!S.cfg.gaunt||S.phase==='title'){if(P.on||P.due)purReset();return}
  const air=(V2R.fall||[]).some(p=>p.v)||V2R.rite||V2R.brk.length||V2R.smash||V2R.shards.some(s=>s.over)||V2R.feats.some(f=>!f.gone&&f.sh.some(s=>s.over));
  // the picture can be cut short (a menu, a reload of the fight): the number never is
  if(P.due&&!air){P.lost=(P.lost||0)+dt;if(P.lost>.4){P.due=0;P.n=purTotal();P.t=Math.max(P.t,PUR.stay)}}
  if(!P.due&&P.on&&P.n!==purTotal())P.n=purTotal();
  const near=P.due&&((V2R.fall||[]).some(p=>p.v)||V2R.rite&&V2R.rite.t>0);if(near)P.t=Math.max(P.t,PUR.stay);if(P.t>0)P.t-=dt;
  const top=flowTop(),on=P.t>0&&!S.esc&&!top;if(P.on!==on){P.on=on;P.e.classList.toggle('on',on)}
  P.hit=Math.max(0,(P.hit||0)-dt);P.e.classList.toggle('hit',P.hit>0);if(!on)return;
  const A=purAt(),key=[P.n,P.L.join(''),A.x,A.z].join('|');if(P.key===key)return;P.key=key;P.e.style.setProperty('--px',A.x+'px');P.c.style.width=PUR.W*A.z+'px';P.c.style.height=PUR.H*A.z+'px';P.b.textContent=P.n;P.b.setAttribute('aria-label',P.n+' glass');purPaint()}
/* the last of the glass: a toll, a held breath, then pane by pane round the window, quicker as it goes. The ship waits for it */
function riteFrame(dt){const V=V2R,Q=V.rite;if(!Q)return;const done=()=>{V.rite=null;if(Q.then)Q.then()};if(S.rose[GT.me]!==Q.R||S.phase!=='over'){V.rite=null;return}
  Q.w+=dt;const L=GT.lift,now=performance.now()/1000,hold=a=>{if(L&&!L.fired&&now-L.t0>a)L.t0=now-a};
  if(!Q.t&&Q.w<PUR.wait&&(V.feats.some(f=>f.team===GT.me&&!f.gone)||V.shards.some(s=>s.team===GT.me&&!s.hit))){hold(GT_LIFT.arrive);return}
  hold(GT_LIFT.arrive+GT_LIFT.beam);
  if(!Q.t){Q.t=1e-6;Q.n=Q.R.length;Q.next=PUR.hold;Q.R.forEach((c,i)=>V.pop.push({i,team:GT.me,t:0}));roseNote(0,false,true);roseNote(4,false,true);buzz(12)}
  Q.t+=dt;
  if(reduce&&Q.t>=PUR.hold)while(Q.R.length)riteBreak(Q);
  while(Q.R.length&&Q.t>=Q.next){riteBreak(Q);const u=Q.k/Math.max(1,Q.n-1);Q.next+=PUR.gap+(PUR.quick-PUR.gap)*u}
  if(!Q.R.length&&!(V.fall||[]).some(p=>p.v)){Q.end+=dt;if(Q.end>PUR.after||Q.w>PUR.wait+6)done()}}
function riteBreak(Q){const i=Q.R.length-1,c=Q.R.pop();V2R.key=null;roseShatter([c],i,7,i<Q.f?1:0,1);roseNote(Math.min(11,Q.k));noise(.05,4200+Q.k*260,.1,'highpass');Q.k++;if(!Q.R.length){V2R.impact=.05;sfx('rosebreak');buzz([20,30,50])}}
