/* ==== THEIR TRADES ==== (28 Dec, Jarred: the Risen were servants, and "you could continue to serve after death". claude/the-risen.md)
   Nobody down here has a weapon. They have a job, and you're in the way of it.
     Delver     took over the Peon's rules, so its id is still 'peon': same numbers, same rush. Cut off for good, it digs its way back
     Penitent   crawls at you on its hands and knees and leaps when it's near. Shots glance off its back unless they come down on it
     Chorister  gives health to whoever is inside its ring as your turn ends, past full if it can, and then the ring grows. It never attacks
   (first build had the Penitent taking other Risen's damage and the Chorister lengthening the rush. Jarred: "that seems annoying", "I prefer healing")
   Hooks: risen.js (risenGuard, risenClang, risenBlast: what glances), updProjs (trBounce), the rush (gtStrikes, trLurch, trLeap, trFly), gtEvents (trHymn),
   the event list (trHymnGo, trHymnStep), shove (trKnock), gtGunner, aiUpdate, beginTurn (risenStill), winCheck and gtWon (trRest), setup (trPlace). Looks are further down */
var TRADE={
  penitent:{hp:60,light:.55,
    sp:.62,run:1.15,   // against a Delver's
    steep:1.25,        // a shot has to be falling at least this much faster than it travels (about 51 degrees) to bite
    keep:.72,times:3,  // speed a shell keeps off its back, and how often one shell can glance
    glance:.6,len:420, // share of a bullet's damage after a glance, and how far it still flies
    side:.4,           // share of a blast that isn't above it
    lunge:80,wind:.62, // how far it can leap (px), and how long it rears up first
    dmg:18,push:150,lift:-115},
  chorister:{hp:45,light:1,
    heal:12,over:20,   // health to each of them, each turn, and how far past full it can take them. It has to go past full: one of your hits usually kills, so
                       // there's hardly ever anybody hurt to mend (measured 28 Dec: 6 HP in a whole fight). Past full, a Delver outlives a Mortar shell
    r0:90,grow:60,max:480, // the ring: how wide it starts, what it gains a turn, and where it stops (px)
    knock:80}};        // a shove this hard breaks the hymn, and the ring starts again
GT_FOES.peon.name='Delver';
Object.assign(GT_FOES,{penitent:{name:'Penitent',hp:TRADE.penitent.hp,light:TRADE.penitent.light,dmgK:.45,more:{bh:20,bw:8}},
  chorister:{name:'Chorister',hp:TRADE.chorister.hp,light:TRADE.chorister.light,dmgK:.45,more:{bh:36,bw:1,trR:TRADE.chorister.r0}}});
Object.assign(RISEN,{penitent:TRADE.penitent});// the rush reads sp and run from here
/* who turns up now. One new trade at a time: the Chorister on floor 2, the Penitent from floor 3. On floor 4 the Mosaic is enough to be going on with */
{const P=GT_FIGHTS.purge.foes,H=GT_FIGHTS.hunt.foes,T=GT_FIGHTS.tide.foes;
  GT_FIGHTS.purge.foes=st=>st===2?['peon','acolyte','pavise','chorister','peon','pontifex']:st===3?['acolyte','penitent','acolyte','peon','pontifex','thurifer']:P(st);
  GT_FIGHTS.hunt.foes=st=>st===3?['prior','peon','acolyte','penitent']:H(st);
  GT_FIGHTS.tide.foes=st=>st===3?['pontifex','acolyte','chorister','thurifer']:T(st)}
function risenStill(o){return o.gk==='chorister'}
/* ---- the Penitent ---- */
// down on its hands and knees? Thrown, floored, swimming or halfway up a wall, there's no back to glance off
function trHard(t){return t.gk==='penitent'&&t.alive&&!(t.gin<1)&&!t.air&&!t.knocked&&!t.skid&&!(t.down>0)&&!t.wet&&!t.stag&&!t.gtClimb&&!t.rapt}
const trSteep=(dx,dy)=>dy>Math.abs(dx)*TRADE.penitent.steep;
// which way its back faces, where something touched it: half an egg, flat side down
function trNorm(t,x,y){const a=(t.bw||0)+8,b=(t.bh||BH)+2,nx=(x-t.x)/(a*a),ny=Math.min((y-t.y-1)/(b*b),-.004),l=Math.hypot(nx,ny)||1;return[nx/l,ny/l]}
function trGlint(t,x,y){sparks(x,y,8);trSfx('glance');shake=Math.min(8,shake+1);t.glA=time;if(!(time-t.glT<.8)){t.glT=time;const first=GT&&!GT.trSaid;if(first)GT.trSaid=1;texts.push({x:t.x,y:t.y-40,txt:first?'It glances off. Shoot high':'Glances off',life:first?2.4:1.3,col:BONE,small:true})}}
// a shell off its back: it goes wherever that sends it
function trBounce(p,nx,ny){if(p.w.kind!=='shell'||p.w.nuke||p.w.toll||p.gl||(p.rc||0)>=TRADE.penitent.times||trSteep(p.vx,p.vy))return false;
  const o=troopers.find(t=>t!==p.owner&&trHard(t)&&Math.abs(t.x-nx)<6+(t.bw||0)&&ny>t.y-(t.bh||BH)&&ny<t.y+1);if(!o)return false;
  const[a,b]=trNorm(o,nx,ny),d=p.vx*a+p.vy*b,k=TRADE.penitent.keep;if(d<0){p.vx-=2*d*a;p.vy-=2*d*b}p.vx*=k;p.vy*=k;p.rc=(p.rc||0)+1;p.gtSeek=null;p.x=nx;p.y=ny;
  for(let i=0;i<44&&Math.abs(o.x-p.x)<6+(o.bw||0)&&p.y>o.y-(o.bh||BH)&&p.y<o.y+1&&!isSolid(p.x+a,p.y+b);i++){p.x+=a;p.y+=b}trGlint(o,nx,ny);return true}
// a bullet or a beam off its back: on it goes, and it isn't fussy who it hits
function trGlance(r,dx,dy,d){const t=r.shield,[a,b]=trNorm(t,r.x,r.y),k=dx*a+dy*b,ex=k<0?dx-2*k*a:dx,ey=k<0?dy-2*k*b:dy,Q=TRADE.penitent,q=ray(t,r.x+a*3,r.y+b*3,ex,ey,Q.len);trGlint(t,r.x,r.y);
  tracers.push({x0:r.x,y0:r.y,x1:q.x,y1:q.y,life:.3,max:.3,col:[255,222,160],w:1.3});if(q.barrel)ignite(q.barrel);if(q.solid||q.shield)sparks(q.x,q.y,4);
  if(q.victim){hurt(q.victim,Math.max(1,Math.round(d*Q.glance)));knock(q.victim,ex,ey,40);sparks(q.x,q.y,5)}}
// how much of a blast gets to it: all of one above its back, less of one beside it
function trBlast(t,x,y){return trHard(t)&&!(y<t.y-(t.bh||BH)*.55&&Math.abs(x-t.x)<(t.bw||0)+10)?TRADE.penitent.side:1}
// it doesn't walk, it shuffles: a pull, a stop, a pull
const trLurch=p=>p.gk!=='penitent'?1:S.ev&&(S.ev.t%.52)<.34?1.42:.12;
// the leap at somebody: where it lands and how high it goes, or null if there's something in the way
function trArc(p,t){const L=TRADE.penitent.lunge,dx=t.x-p.x,dy=t.y-p.y;if(Math.abs(dx)>L||dy<-46||dy>70)return null;const s=Math.sign(dx)||p.face,x1=Math.abs(dx)<14?p.x:Math.round(t.x-s*12),ys=stands(x1,t.y-26,t.y+30).sort((a,b)=>Math.abs(a-t.y)-Math.abs(b-t.y)),y1=ys.length?ys[0]:t.y,h=9+Math.abs(dx)*.15+Math.max(0,-dy)*.25;
  for(let i=1;i<10;i++){const u=i/10,x=p.x+(x1-p.x)*u,y=p.y+(y1-p.y)*u-h*4*u*(1-u);if(isSolid(x,y-7)||isSolid(x,y-15))return null}return{x0:p.x,y0:p.y,x1,y1,h,u:0,dur:.17+Math.hypot(x1-p.x,y1-p.y)/420}}
function trCan(p,t){return!!t&&t.alive&&t.hp>0&&!!trArc(p,t)}
function trLeap(e,a,p,t){const L=trArc(p,t);if(!L){e.st='next';return}a.fly=L;p.trFly=1;p.face=Math.sign(t.x-p.x)||p.face;e.st='fly';trSfx('leap');puff(p.x,p.y);for(let i=0;i<5;i++)debris(p.x,p.y-1,.5)}
function trFly(e,a,p,t,dt){const L=a.fly,Q=TRADE.penitent;if(!p.alive||p.hp<=0){p.trFly=0;e.st='next';return}
  L.u=Math.min(1,L.u+dt/L.dur);p.x=L.x0+(L.x1-L.x0)*L.u;p.y=L.y0+(L.y1-L.y0)*L.u-L.h*4*L.u*(1-L.u);if(L.u<1)return;
  p.x=L.x1;p.y=L.y1;p.trFly=0;p.gtClaw=time;p.sq=.4;if(!isSolid(p.x,p.y+1))p.air=true;puff(p.x,p.y);e.vic=null;
  if(t.alive&&Math.abs(t.x-p.x)<GT_RUSH.reach+6&&Math.abs(t.y-p.y)<30){a.hit=true;e.vic=t;if(p.gtSub)facHit(p,t);else{hurt(t,Q.dmg);shove(t,p.face*Q.push,Q.lift)}sparks(t.x,t.y-11,10);sfx('clank');shake=Math.min(12,shake+6);texts.push({x:p.x,y:p.y-46,txt:GT_FOES.penitent.name,life:1.1,col:'#ff786a',small:true})}
  e.st='hold';e.at=0}
/* ---- the Chorister ---- */
// singing? Off its feet, or in the water, it isn't, and it needs another of your turns to find its place again
function trOn(p){return p.gk==='chorister'&&p.alive&&p.hp>0&&!(p.gin<1)&&!p.air&&!p.knocked&&!p.skid&&!(p.down>0)&&!p.wet&&!p.stag&&!p.rapt&&!(GT&&GT.myTurns<=p.trOff)}
function trKnock(p,v){if(!GT||v<TRADE.chorister.knock||!p.alive)return;const on=trOn(p);p.trOff=GT.myTurns+1;p.trR=TRADE.chorister.r0;if(on)texts.push({x:p.x,y:p.y-62,txt:'The hymn stops',life:1.7,col:BONE,small:true})}
const trFull=t=>Math.max(t.gtMax||0,(GT_FOES[t.gk]||{}).hp||0),trRoom=t=>Math.max(0,trFull(t)+TRADE.chorister.over-t.hp);
const trIn=(c,t)=>t!==c&&t.alive&&t.hp>0&&t.team===c.team&&t.gk&&!risenStill(t)&&!(t.gin<1)&&!t.wet&&Math.hypot(t.x-c.x,t.y-c.y)<=c.trR;
const trSingers=()=>troopers.filter(t=>t.team===GT.foe&&trOn(t));
const trGrow=c=>{c.trR=Math.min(TRADE.chorister.max,c.trR+TRADE.chorister.grow)};
// as your turn ends. If nobody in the ring needs it, the ring just grows and nothing holds up the game
function trHymn(ev){const L=trSingers();if(!L.length)return;if(L.some(c=>c.gtSub||troopers.some(t=>trIn(c,t)&&trRoom(t)>0)))ev.push('hymn');else L.forEach(trGrow)}
function trHymnGo(){const L=trSingers();S.ev={k:'hymn',t:0,f:L[0]||null};if(L.length){banner('The hymn',L.some(c=>c.gtSub)?'One of them sings for you':'It gives them strength','#dfe4f2');trSfx('hymn')}}
function trHymnStep(e,dt){e.t+=dt;if(!e.f){S.ev=null;return}
  if(e.t>=.6&&!e.did){e.did=1;for(const c of trSingers()){if(c.gtSub){c.gtSub=0;for(const t of troopers)if(t.alive&&t.hp>0&&t.team===GT.me){const h=Math.min(TRAITW.subSing,Math.max(0,Math.max(100,t.gtMax||0)-t.hp));if(h>0){t.hp+=h;t.trH=time;texts.push({x:t.x,y:t.y-38,txt:'+'+h,life:1.5,col:'#a0ff46'})}}continue}for(const t of troopers)if(trIn(c,t)){const h=Math.min(TRADE.chorister.heal,trRoom(t));if(h<=0)continue;t.hp+=h;t.trH=time;texts.push({x:t.x,y:t.y-38,txt:'+'+h,life:1.5,col:'#a0ff46'})}trGrow(c)}}
  if(e.t>=1.5)S.ev=null}
/* ---- nobody left to sing to ---- */
function trRest(){if(!(S.cfg&&S.cfg.gaunt&&GT)||S.esc||GT.pend.length||gtL().type!=='purge')return;const L=troopers.filter(t=>t.alive&&t.team===GT.foe);if(!L.length||!L.every(risenStill))return;
  for(const t of L){t.alive=false;t.hp=0;t.moving=false;TRREST.push({K:t.gk,x:t.x,y:t.y,f:t.face,t0:time,turn:S.turnN});texts.push({x:t.x,y:t.y-62,txt:'Nobody left to sing to',life:2.6,col:BONE,small:true})}}
/* ---- where they start ---- the Penitent out in front of whoever shoots, on your side of them; the Chorister in among the rest, wherever its pipes clear the ceiling */
function trFits(x,y,w,h){x=Math.round(x);y=Math.round(y);for(let d=-w;d<=w;d+=8){let k=-5;while(k<=5&&!(isSolid(x+d,y+1+k)&&!isSolid(x+d,y+k)))k++;if(k>5)return false}
  for(let d=-w+3;d<=w-3;d+=6)for(let k=8;k<h;k+=4)if(isSolid(x+d,y-k))return false;return true}
function trPlace(){const pen=o=>o.gk==='penitent';for(const o of troopers.filter(t=>t.alive&&(risenStill(t)||pen(t)))){const T=troopers.filter(t=>t!==o&&t.alive),me=T.find(t=>t.team===GT.me),P=pen(o),w=P?14:8,h=P?24:48;
    // near the Prior, if there is one; then by a gunner; then by whoever has the most company
    const F=T.filter(t=>t.team===o.team&&!risenStill(t)&&!pen(t)),c=f=>(f.prior?99:risenRusher(f)?0:20)+F.filter(q=>Math.hypot(q.x-f.x,q.y-f.y)<TRADE.chorister.r0).length,g=F.map(f=>[c(f),f]).sort((a,b)=>b[0]-a[0]).map(q=>q[1])[0]||o;
    const s=me?Math.sign(me.x-g.x)||1:1,gx=g.x+s*(P?46:-18);let b=null,bd=1e9;
    for(let x=50;x<W-50;x+=4)for(let y=40;y<sump-16;y++){if(!isSolid(x,y+1)||isSolid(x,y))continue;const d=Math.hypot(x-gx,(y-g.y)*1.3)+(Math.abs(x-g.x)<20?20-Math.abs(x-g.x):0);
      if(d>=bd||!bodyClear(x,y)||wAt(x,y-12)||!trFits(x,y,w,h)||T.some(t=>t.team===o.team?Math.abs(t.x-x)<(P?22:13)&&Math.abs(t.y-y)<30:Math.hypot(t.x-x,t.y-y)<(P?170:130)))continue;bd=d;b=[x,y]}
    if(b){o.x=b[0];o.y=b[1];gtOpenUp(o)}if(me)o.face=me.x<o.x?-1:1}}
/* ---- sound ---- */
const TR_SND={};
function trSfx(k){const gap={hymn:1,glance:.05}[k]||.12;if(time-(TR_SND[k]??-9)<gap&&time>=(TR_SND[k]??-9))return;TR_SND[k]=time;
  if(k==='glance'){tone(1980,1500,.32,.1,'triangle');tone(3010,2700,.18,.05,'sine');noise(.05,5200,.18,'bandpass')}
  else if(k==='leap'){noise(.28,900,.35,'bandpass');tone(190,70,.3,.16,'sawtooth')}
  else{for(const[f,v]of[[73.4,.16],[146.8,.12],[220,.09],[293.7,.07],[349.2,.05]]){tone(f,f*.998,2.6,v,'triangle');tone(f*1.004,f*1.002,2.6,v*.5,'sawtooth')}noise(1.2,900,.03,'bandpass')}}
/* ---- which pose, over what risen.js gives ---- */
const PNFOOT=(t,x)=>{x=Math.round(t.x+t.face*x*PX);for(let k=-6;k<=6;k++)if(isSolid(x,t.y+1+k)&&!isSolid(x,t.y+k))return Math.round(k/PX/4)*4;return 0};
function trPose(t,v,P){if(t.gk==='penitent'){P.s=clamp(Math.ceil(t.hp/trFull(t)*9),0,9);if(t.trFly){P.a='fly';P.b=0;delete P.f;delete P.i}else if(P.a==='claw')delete P.i;else if(P.a==='run')delete P.a;
    if(!P.a&&!t.air){const l=PNFOOT(t,-18),r=PNFOOT(t,28);if(l)P.l=clamp(l,-8,8);if(r)P.r=clamp(r,-8,8)}return}
  if(t.gk==='chorister'){const on=trOn(t),want=on&&S.ev&&S.ev.k==='hymn'?1:0,dt=FRAME_DT||.016;v.op=clamp((v.op||0)+(want?dt*4:-dt*2.4),0,1);if(on)P.n=1;const o=Math.round(v.op*3);if(o&&!P.a)P.o=o}}
/* ---- drawn over the world ---- the Chorister's ring, who's in it, and the ones who've stopped, who stay where they stopped */
let TRREST=[];
// the ring: notches of cold light, close enough together to read as a line. It's always on show, because it's the rule: whoever's inside is stronger when your turn ends
function trRing(x,y,r,a,z,sp,ph){const n=Math.max(12,Math.round(6.2832*r/sp));ctx.globalAlpha=a;for(let i=0;i<n;i++){const q=(i+ph)/n*6.2832,X=x+Math.cos(q)*r,Y=y+Math.sin(q)*r;if(Y<sump+2)ctx.fillRect(X-z/2,Y-z/2,z,z)}}
function trDraw(){if(TRREST.length&&(TRREST[0].turn>S.turnN||!GT))TRREST=[];const sm=ctx.imageSmoothingEnabled;
  for(const r of TRREST){const f=rzFrame(r.K,{b:0});ctx.save();ctx.translate(r.x,r.y+1);ctx.scale(r.f*PX,PX);ctx.imageSmoothingEnabled=scale*DPR*PX<.95;ctx.drawImage(f.b,f.x,f.y);ctx.restore()}
  if(GT)for(const t of troopers){if(t.gk!=='chorister'||t.gin<1)continue;const v=rzState(t),on=trOn(t),dt=FRAME_DT||.016,to=on?t.trR:0;v.rr=v.rr===undefined?to:v.rr+(to-v.rr)*(1-Math.exp(-dt*(on?3:9)));if(v.rr<6)continue;
    const x=t.x,y=t.y-14,ev=S.ev&&S.ev.k==='hymn'?S.ev:null;ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='#dfe6ff';
    trRing(x,y,v.rr,ev?.95:.6,ev?2.2:1.5,ev?4.4:6,time*1.4);trRing(x,y,v.rr-5,ev?.4:.17,1.2,12,-time*2);
    // the hymn going out: three rings from the pipes to the edge
    for(let i=0;i<3;i++){const u=ev?ev.t/.75-i*.2:(time*.16+i/3)%1;if(u<=0||u>=1)continue;trRing(x,y-10*(1-u),v.rr*u,(1-u)*(ev?.75:.13),ev?1.8:1.2,ev?5:9,i*.5)}
    // whoever's inside with room for more: light climbing off them
    if(on)for(const o of troopers){if(!trIn(t,o)||!trRoom(o)&&!(time-o.trH<1.2))continue;const hot=time-o.trH<1.2;for(let k=0;k<(hot?9:4);k++){const u=(time*(hot?1.1:.55)+v2h(k,o.x|0))%1,X=o.x+(v2h(k+7,3)-.5)*18,Y=o.y-2-u*30;ctx.globalAlpha=Math.sin(u*3.14)*(hot?.95:.6);ctx.fillRect(X-.6,Y-1.6,1.2,3.2);if(hot)ctx.fillRect(X-1.6,Y-.6,3.2,1.2)}}
    ctx.restore()}
  ctx.imageSmoothingEnabled=sm}
function trLight(L,t){const n=trOn(t);if(t.gk==='peon'){L.push({x:t.x+t.face*9,y:t.y-15,r:40,c:[255,186,80],i:.2+Math.sin(time*2.3+t.x)*.02,h:.04});return true}
  if(t.gk==='penitent'){const k=Math.min(1,t.hp/trFull(t)),g=time-t.glA<.25?.25:0;L.push({x:t.x-t.face*2,y:t.y-17,r:66,c:[255,190,96],i:.08+.2*k+g+Math.sin(time*1.4+t.x)*.02,h:.05});return true}
  if(t.gk==='chorister'){const l=n&&S.ev&&S.ev.k==='hymn';L.push({x:t.x-t.face*7,y:t.y-42,r:l?120:56,c:[214,222,255],i:n?(l?.5:.2)+Math.sin(time*(l?7:2))*.03:.04,h:.04});return true}return false}

/* ==== THEIR TRADES: how they look ==== (28 Dec, from Jarred's three concepts: Delver, Penitent, Chorister)
   Same grid and same tools as the rest of the Risen (risen.js, and the bones and the mask from mosaic.js). Grey, but for the light each one works by. */
{const add=(k,L)=>{MOI[k]=L.map((_,i)=>RZQ.pal.length+i);RZQ.pal.push(...L)};add('lamp',['#7a4204','#e08a10','#ffb52e','#fffbe8']);add('cold',['#6a6d78','#aeb2c0','#e6e8f2','#ffffff']);add('warm',['#2a1d0c','#4a3110','#7a4f14','#b87a1c'])}// warm: stone with a lamp on it
RZQ.big.peon=RZQ.big.pontifex={W:124,H:100,OX:52,OY:88};RZQ.big.penitent={W:128,H:106,OX:62,OY:94,low:9};RZQ.big.chorister={W:126,H:112,OX:60,OY:104};
// a cable: from a to b, sagging through c
function trCable(ax,ay,cx,cy,bx,by,w=1){let x=ax,y=ay;for(let i=1;i<=12;i++){const u=i/12,v=1-u,X=v*v*ax+2*v*u*cx+u*u*bx,Y=v*v*ay+2*v*u*cy+u*u*by;rzLimb(x,y,w,X,Y,w,[MOI.dark[1],MOI.dark[2],MOI.dark[3],MOI.stone[2]],1);x=X;y=Y}}
/* ---- the Delver ---- a digger bent under its own arms: three iron blades to a hand, a caged lamp strapped over the mask. The Peon's rules, so the id stays 'peon' */
function dvClaw(x,y,dx,dy,far){const a=Math.atan2(dy,dx),S=MOI.stone,D=MOI.dark,M=far?[D[1],D[2],D[3],S[1]]:[S[1],S[2],S[3],MOI.mask[3]],q=(r,l)=>[Math.cos(r)*l,Math.sin(r)*l];
  for(const o of far?[1,0,-1]:[-1,0,1])rzPart(()=>{const g=a-o*.16,p=q(a-1.5708,o*4.4),b=[x+p[0]+Math.cos(a)*1.5,y+p[1]+Math.sin(a)*1.5],m=q(g-.55,6.4),c=[b[0]+m[0],b[1]+m[1]],n=q(g+.5,6.4);rzLimb(b[0],b[1],2.2,c[0],c[1],2.1,M,1);rzLimb(c[0],c[1],2,c[0]+n[0],c[1]+n[1],.5,M,1)});
  rzPart(()=>{const p=q(a-1.5708,5);rzLimb(x-p[0],y-p[1],3.2,x+p[0],y+p[1],3.2,far?[D[0],D[1],D[2],D[3]]:[D[1],D[2],S[1],S[2]])});if(!far)rzPart(()=>{rzp(x-1,y,S[3]);rzp(x+2,y,S[0])},0)}
let TRLAMP=1;// the Pontifex carries its lamp on the girder instead
function dvHead(X,Y,fl){const D=MOI.dark,S=MOI.stone,L=MOI.lamp;moMask(X,Y,.8,fl);
  rzPart(()=>{rzPoly([[X-6.4,Y-4],[X-6,Y-8.4],[X-2,Y-11],[X+3,Y-11],[X+6.6,Y-8],[X+7,Y-4.4],[X,Y-6]],(x,y)=>y<Y-9?S[2]:x>X+2?S[1]:D[3]);rzp(X-4,Y-6,S[3])});
  if(TRLAMP)rzPart(()=>{rzBlob(X+3.6,Y-7,4.4,4.4,0,[D[1],D[2],S[1],S[2]]);rzBlob(X+3.8,Y-7,3,3,0,[L[1],L[2],L[2],L[3]]);rzr(X+3,Y-8,2,2,37);rzp(X+1.6,Y-6,L[0]);rzp(X+5.8,Y-6,L[0])})}
RZA.peon=p=>{const S=MOI.stone,D=MOI.dark,F=[D[0],D[1],D[2],D[3]],N=[D[1],D[2],S[1],S[2]];
  if(p.a==='dig'){// head down in the hole, legs in the air
    const k=p.i%2?2:-2;rzPart(()=>moBone(-10,-22,3.4,-20,-28+k,3,F,2));rzPart(()=>moBone(-20,-28+k,3,-27,-36+k*1.5,2.4,F,2));rzPart(()=>moBone(-6,-20,3.8,-18,-17-k,3.2,N,2));rzPart(()=>moBone(-18,-17-k,3.2,-28,-21-k*1.5,2.6,N,2));
    rzPart(()=>rzPoly([[-31,-39+k*1.5],[-24,-38+k*1.5],[-24,-34+k*1.5],[-31,-35+k*1.5]],N[2]));rzPart(()=>rzPoly([[-32,-24-k*1.5],[-26,-24-k*1.5],[-26,-19-k*1.5],[-32,-20-k*1.5]],N[3]));
    rzPart(()=>{rzLimb(-8,-21,7,7,-10,8.4,D,1)});rzPart(()=>{trCable(2,-16,3,-29,12,-16,1.2);trCable(-2,-19,-2,-31,9,-19,1.2)});dvHead(13,-7,0);
    rzPart(()=>{for(const[x,y,r]of[[-9,-2,4],[-2,-3,5],[7,-2,4],[17,-3,5],[24,-2,4],[1,-6,3]])rzBlob(x,y,r,r*.8,0,[S[0],S[1],S[1],S[2]])});rzPart(()=>{for(const[x,y]of[[-15,-1],[12,0],[21,-1],[-5,-1]])rzBlob(x,y,3,2.6,0,[S[0],S[1],S[2],S[3]])});return}
  const w=p.f!=null,run=p.a==='run',c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=(w?-Math.abs(s)*1.6:p.b*.8),L=run?4:w?2:0,wind=p.a==='wind',cl=p.a==='claw'?p.i:-1,air=p.a==='air',fl=p.a==='flinch',haul=p.a==='haul',up=p.a==='climb',
    grip=(q,a,b,out)=>{q=((p.i/8+q)%1+1)%1;return q<.62?[0,a+(b-a)*q/.62]:[-out*Math.sin((q-.62)/.38*3.1416),b+(a-b)*(q-.62)/.38]},gN=up&&grip(0,-51,-30,5),gF=up&&grip(.5,-52,-31,4),kn=up&&grip(.5,-11,1,3),kf=up&&grip(0,-10,1,3);// (26 Dec) up a face: each hand and foot holds its place on the stone while the body goes past it, then lets go and reaches
  const hx=up?-4:-8,hy=(up?-16+Math.sin(p.i*1.5708):-17)+by,sx=up?1:5+L+(wind?-6:0)+(cl>=0?4:0)-(fl?5:0),sy=up?-33-Math.sin(p.i*1.5708):-32+by+(wind?-6:0)+(cl>=0?cl:0)+(run?1:0);
  let fN=w?[-1+c*10,-Math.max(0,-s)*6]:[0,0],fF=w?[-9-c*10,-Math.max(0,s)*6]:[-18,0];if(air){const q=p.i*1.57;fN=[2+Math.cos(q)*7,-3+Math.sin(q)*5];fF=[-10+Math.sin(q)*6,-2+Math.cos(q)*5]}if(cl>=0){fN=[7,0];fF=[-14,0]}if(wind){fN=[1,0];fF=[-14,0]}
  let hN=[3+(p.b||0),-13],hF=[31-(p.b||0),-13];if(run){hN=[12+c*-9,-15+s*4];hF=[29+c*7,-17-s*4]}else if(w){hN=[4-c*8,-13-Math.max(0,s)*5];hF=[29+c*8,-13-Math.max(0,-s)*5]}
  if(wind){hN=[-9,-47];hF=[5,-52]}if(cl===0){hN=[24,-42];hF=[28,-33]}if(cl===1){hN=[29,-24];hF=[28,-17]}if(cl===2){hN=[20,-12];hF=[27,-11]}
  if(air){const q=p.i*1.57;hN=[-4+Math.cos(q)*11,-42+Math.sin(q)*11];hF=[18+Math.cos(q+2)*11,-40+Math.sin(q+2)*10]}if(fl){hN=[8,-20];hF=[22,-30]}if(haul){hN=[17,-8];hF=[-14,-8]}
  if(up){hN=[13+gN[0],gN[1]];hF=[14+gF[0],gF[1]];fN=[4+kn[0],kn[1]];fF=[3+kf[0],kf[1]]}
  const dir=(k,h)=>[h[0]-k[0],h[1]-k[1]],arm=(x,y,H,sd,M)=>{const k=rzIK(x,y,H[0],H[1],14.5,14.5,sd);rzPart(()=>moBone(x,y,4.2,k[0],k[1],3.4,M,2));rzPart(()=>{const u=k[2]-k[0],v=k[3]-k[1],n=Math.hypot(u,v)||1;for(const o of[-1.7,1.7])rzLimb(k[0]-v/n*o,k[1]+u/n*o,1.6,k[2]-v/n*o,k[3]+u/n*o,1.6,M,1)});rzPart(()=>rzBlob(k[0],k[1],3.6,3.4,0,M));return k};
  // far side
  const kF=arm(sx+5,sy+2,hF,up||haul?1:-1,F);dvClaw(kF[2],kF[3],...(haul?[-.4,1]:up?[1,.35]:wind?[-.3,-1]:run?[1,.6]:cl===0?[1,-.2]:cl>=0?[.7,1]:fl?[1,-.2]:air?dir(kF,hF):[.12,1]),1);
  rzLeg(hx-2,hy+1,fF[0],fF[1],9,9.5,3,F,F,1);
  rzLeg(hx+2,hy+1,fN[0],fN[1],9,9.5,3.4,N,N,0);
  // the trunk, bent double, and what's left of a smock
  rzPart(()=>{rzLimb(hx,hy-1,6.6,sx,sy+2,8.8,D,1);for(let i=0;i<4;i++)rzLine(hx-2+i*3.2,hy-7-i*2.6,hx+3+i*3.2,hy-4-i*2.6,D[0])});
  const z=Math.sin((p.f||0)+p.b)*1.4;rzPart(()=>{for(const[x,y,n]of[[sx-9,sy+4,12],[sx-4,sy+7,9],[sx+7,sy+5,11]])rzPoly([[x,y],[x+4,y],[x+3-z,y+n*.7],[x+1-z,y+n],[x-z,y+n*.6]],D[1])});
  // cables from the skull back into the spine
  const X=sx+(up?9:11)+(wind?-2:0)+(fl?-3:0),Y=sy+(up?-3:6)+(wind?-6:0)+(p.b||0)*.5-(fl?6:0)+(cl>=0?1:0);
  rzPart(()=>{for(const[u,h,e]of[[0,15,-15],[1,12,-10],[2,17,-6]])trCable(X-3+u,Y-9,(X+sx+e)/2-1,sy-h-(run?-3:0),sx+e,sy-3+(e<-9?3:0),1.2)});
  // the yoke across its shoulders
  rzPart(()=>{rzPoly([[sx-9,sy+1],[sx-8,sy-6],[sx+5,sy-8],[sx+8,sy-4],[sx+7,sy+2],[sx-2,sy+4]],(x,y)=>y<sy-5?S[2]:x>sx+3?S[1]:y<sy-1?S[1]:D[3]);rzr(sx-6,sy-3,1,1,S[3]);rzr(sx+2,sy-4,1,1,S[3])});
  rzPart(()=>rzLimb(sx+4,sy+1,3.2,X-2,Y-3,3,D));dvHead(X,Y,fl);
  // near arm over everything
  const kN=arm(sx-6,sy+1,hN,hN[0]<sx+6&&!up&&!haul?1:1,N);dvClaw(kN[2],kN[3],...(haul?[.4,1]:up?[1,.35]:wind?[-.6,-1]:run?[.7,1]:cl===0?[1,-.4]:cl===1?[1,.7]:cl===2?[.2,1]:fl?[.6,-.6]:air?dir(kN,hN):[.12,1]),0);
  if(up)rzPart(()=>rzChain(kN[0]+(kN[2]-kN[0])*.7-1,kN[1]+(kN[3]-kN[1])*.7+3,kN[2]-6,kN[3]+20,0),0);
  if(cl===0||cl===1)rzPart(()=>{for(const o of[0,4,8]){const r=33-o;for(let a=(cl?-.55:-1.15);a<(cl?.45:-.2);a+=.03)rzp(-2+Math.cos(a)*r,-24+Math.sin(a)*r,o===4?36:31)}},0)};

/* ---- the Penitent ---- on its hands and knees with its face near the stone, and its own spine alight along its back.
   The back is one curve from tailbone (A) to neck (C). The vertebrae and the ribs both hang off that curve, so whatever it's doing, the spine is on its back.
   s: how many of the nine still burn. l, r: how far down the knees and the hands have to reach for the ground */
const PNB=(A,B,C,u)=>{const v=1-u;return[v*v*A[0]+2*v*u*B[0]+u*u*C[0],v*v*A[1]+2*v*u*B[1]+u*u*C[1]]},PND=(A,B,C,u)=>{const x=(1-u)*(B[0]-A[0])+u*(C[0]-B[0]),y=(1-u)*(B[1]-A[1])+u*(C[1]-B[1]),l=Math.hypot(x,y)||1;return[x/l,y/l]};
const PNR=u=>u<.22?8.4+u*4:u<.5?9.3-(u-.22)*4:u<.8?8.2+(u-.5)*8:10.6-(u-.8)*16;// how thick it is: hips, waist, ribs, and in at the neck
RZA.penitent=p=>{const S=MOI.stone,D=MOI.dark,La=MOI.lamp,Wm=MOI.warm,N=[D[1],D[2],S[1],S[2]],F=[D[0],D[1],D[2],D[3]],w=p.f!=null,air=p.a==='air',fl=p.a==='flinch',wind=p.a==='wind',cl=p.a==='claw'?1:0,fly=p.a==='fly',haul=p.a==='haul',q=air?p.i*1.57:0,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,l=p.l||0,r=p.r||0,by=w?Math.abs(s)*1.6:p.b*.7;
  // where the bones are: hips, the top of the arch, the neck, the mask, hands and knees
  let A=[-19,-13+l*.5],B=[-5,-41+(l+r)*.3+by],C=[17,-16+r*.6+by*.5],H=[24,-9.5+r*.8+by*.4],hN=[33,r],hF=[29,r],kN=[-8,l],kF=[-13,l],tN=[-29,l],tF=[-33,l],eN=1,eF=1;
  if(w){A=[-18+c*1.5,-15+l*.5+s*1.2];B=[-5,-43+(l+r)*.3+by];C=[16+c*1.5,-20+r*.6-s*1.6];H=[25+c*2,-15+r*.8-s*2];hN=[25+c*9,r-Math.max(0,-s)*6];hF=[24-c*9,r-Math.max(0,s)*6];kN=[-10-c*6,l-Math.max(0,s)*2.4];kF=[-13+c*6,l-Math.max(0,-s)*2.4];tN=[kN[0]-19,l-Math.max(0,s)*4];tF=[kF[0]-19,l-Math.max(0,-s)*4]}
  if(wind){A=[-15,-13];B=[-24,-42];C=[3,-47];H=[13,-51];hN=[-3,-66];hF=[17,-64];eN=-1;eF=1;kN=[-3,0];kF=[-11,0];tN=[-23,0];tF=[-30,0]}
  if(fly){A=[-19,-25];B=[-1,-45];C=[18,-27];H=[28,-26];hN=[43,-31];hF=[40,-20];kN=[-30,-17];kF=[-27,-11];tN=[-47,-22];tF=[-45,-12]}
  if(cl){A=[-17,-16];B=[-3,-44];C=[19,-21];H=[29,-19];hN=[39,-9];hF=[34,-2];kN=[-9,0];kF=[-18,-1];tN=[-28,0];tF=[-36,-1]}
  if(air){A=[-15+Math.sin(q)*2,-17];B=[-3+Math.cos(q)*3,-47];C=[17,-25+Math.sin(q)*3];H=[26,-20+Math.cos(q)*3];hN=[30+Math.cos(q)*7,-8+Math.sin(q)*9];hF=[33+Math.sin(q)*6,-33+Math.cos(q)*8];kN=[-7+Math.sin(q)*5,-5];kF=[-20,-6+Math.cos(q)*4];tN=[-20+Math.sin(q)*6,2-Math.abs(Math.cos(q))*8];tF=[-36,-12+Math.sin(q)*7]}
  if(fl){B=[-7,-45];C=[14,-24];H=[20,-24]}
  if(haul){A=[-9,-14];B=[-19,-38];C=[3,-45];H=[11,-48];hN=[15,-58+p.b*8];hF=[16,-46-p.b*8];kN=[8,-14-p.b*4];kF=[7,-20+p.b*4];tN=[-1,-1-p.b*3];tF=[-2,-6+p.b*3]}
  const at=u=>PNB(A,B,C,u),dr=u=>PND(A,B,C,u);
  const leg=(o,k,t,M)=>{const h=at(.07);rzPart(()=>moBone(k[0]+1,k[1]-4,3.6,t[0],t[1]-3.2,2.8,M,4));rzPart(()=>rzPoly([[t[0]-7,t[1]-.2],[t[0]-6,t[1]-5.6],[t[0]+1,t[1]-6],[t[0]+4,t[1]-3],[t[0]+4,t[1]-.2]],(x,y)=>y<t[1]-4?M[3]:y<t[1]-2?M[2]:M[1]));rzPart(()=>moBone(h[0]+o,h[1]+2,6,k[0]+1,k[1]-5,4.4,M,2));rzPart(()=>rzBlob(k[0]+1.4,k[1]-4.4,4.4,4.2,0,M))};
  // an arm: the upper half in plate, the forearm two bars with a pierced lancet between them, and long fingers laid flat (or spread, off the ground)
  const arm=(o,h,e,M,near)=>{const g=at(.86),up=wind||fly||air||haul,k=rzIK(g[0]+o,g[1]+3,h[0]-(up?0:3),h[1]-(up?0:4),15,16,e);rzPart(()=>moBone(g[0]+o,g[1]+3,near?5:4.2,k[0],k[1],3.8,M,2));
    rzPart(()=>{const u=k[2]-k[0],v=k[3]-k[1],n=Math.hypot(u,v)||1;rzLimb(k[0],k[1],4.2,k[2],k[3],3,M,1);if(near&&n>8)rzLine(k[0]+u*.24,k[1]+v*.24,k[0]+u*.74,k[1]+v*.74,1,Math.abs(u)>Math.abs(v)?2:2)});rzPart(()=>rzBlob(k[0],k[1],4,3.8,0,M));
    const a=up?Math.atan2(k[3]-k[1],k[2]-k[0]):.1,B4=near?[S[1],S[2],S[3],MOI.mask[3]]:[D[1],D[2],D[3],S[1]];rzPart(()=>{for(const z of[-1.5,-.5,.5,1.5]){const t=a+z*(up?.36:.13),m=[k[2]+Math.cos(t)*4.6,k[3]+Math.sin(t)*4.6-(up?0:Math.abs(z)*.4)];if(up){rzLimb(k[2],k[3],1.7,m[0],m[1],1.4,B4,1);rzLimb(m[0],m[1],1.4,m[0]+Math.cos(t+.5)*5.4,m[1]+Math.sin(t+.5)*5.4,.6,B4,1)}else{rzLimb(k[2],k[3]+1,1.8,k[2]+5+z,h[1]-2.6+z*.4,1.5,B4,1);rzLimb(k[2]+5+z,h[1]-2.6+z*.4,1.4,k[2]+10+z*.9,h[1]-1,.8,B4,1)}}rzBlob(k[2],k[3],3,2.8,0,M)})};
  leg(-3,kF,tF,F);arm(4,hF,eF,F,0);
  // the trunk: ribs run round it from each joint of the spine, and where a lamp still burns the plates nearest it are lit
  const P=[];for(let i=0;i<=48;i++){const u=i/48,a=at(u),d=dr(u);P.push([u,a[0],a[1],d[0],d[1],PNR(u)*(wind||fly?.94:1)])}
  const V=[];for(let i=0;i<9;i++)V.push(.05+i*.108);
  rzPart(()=>{let x0=99,x1=-99,y0=99,y1=-99;for(const a of P){x0=Math.min(x0,a[1]-a[5]);x1=Math.max(x1,a[1]+a[5]);y0=Math.min(y0,a[2]-a[5]);y1=Math.max(y1,a[2]+a[5])}
    for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){let b=null,bd=9;for(const a of P){const d=Math.hypot(x-a[1],y-a[2])/a[5];if(d<bd){bd=d;b=a}}if(bd>1)continue;
      const k=((x-b[1])*b[4]-(y-b[2])*b[3])/b[5],u=b[0]+(1-k)*.05,j=(u-.05)/.108,fr=j-Math.floor(j+.5),i=Math.round(j);// k: 1 along the spine, -1 along the belly. The ribs lean back as they go down
      const lit=i>=0&&i<p.s&&k>.42&&!(p.d&&air),rib=Math.abs(fr)>.38&&k<.8;rzp(x,y,rib?D[0]:lit?Wm[k>.86?3:k>.66?2:1]:k>.62?S[1]:k>.12?(Math.abs(fr)<.16?S[1]:S[0]):k>-.45?D[2]:D[1])}});
  // cables from the skull into the neck, under the mask
  {const n=at(.95),m=at(.86);rzPart(()=>{trCable(n[0]-1,n[1]-5,(n[0]+H[0])/2+1,Math.min(n[1],H[1])-11,H[0]-2,H[1]-7,1.1);trCable(m[0]+2,m[1]-6,(m[0]+H[0])/2+3,Math.min(m[1],H[1])-12,H[0],H[1]-8,1.1)});rzPart(()=>rzLimb(n[0],n[1],4.6,H[0]-3,H[1]-3,3.6,D))}
  // the spine: nine vertebrae, each seated in the back and flared at the tip, square to the curve wherever it bends
  V.forEach((u,i)=>{const a=at(u),d=dr(u),n=[d[1],-d[0]],R=PNR(u)*(wind||fly?.94:1),o=(t,h)=>[a[0]+d[0]*t+n[0]*(R+h),a[1]+d[1]*t+n[1]*(R+h)],on=i<p.s,z=i===0||i===8?.8:1;
    rzPart(()=>{rzPoly([o(-2*z,-3.4),o(2*z,-3.4),o(1.6*z,-1),o(3*z,2.1),o(-3*z,2.1),o(-1.6*z,-1)],(x,y)=>{const h=(x-a[0])*n[0]+(y-a[1])*n[1]-R,t=(x-a[0])*d[0]+(y-a[1])*d[1];return on?(h>.2?(Math.abs(t)<2.2?37:La[3]):h>-1.6?La[2]:La[1]):(h>.6?S[3]:h>-1.6?S[2]:S[0])})},0)});
  // haunch, near leg
  leg(2,kN,tN,N);{const h=at(.05);rzPart(()=>{rzBlob(h[0]+2,h[1]+3,8,7.4,-.2,N);rzLine(h[0]-4,h[1]+5,h[0]+8,h[1]+6,D[1])})}
  arm(-2,hN,eN,N,1);
  // the shoulder: three plates lapped one under the next, the top one catching the light (28 Dec, Jarred: no cross, no headstone)
  {const g=at(.84),x0=g[0]-2,y0=g[1]+1;rzPart(()=>{for(let y=-8;y<=9;y++){const w=y<-1?8.2*Math.sqrt(Math.max(0,1-((y+1)/7.4)**2)):8.2-(y+1)*.3;for(let x=-Math.floor(w);x<=w;x++){const c=y-(1-(x/8.2)**2)*2.4;if(c>5.4)continue;const b=c<-1.6?0:c<1.9?1:2,e=c-[-9,-1.6,1.9][b];
    rzp(x0+x,y0+y,b&&e<.9?D[0]:b&&e<1.9?S[2]:!b&&(y<-6||c<-6.6)?S[3]:!b&&y<-3.4?S[2]:x>4.6?S[0]:x<-6?D[3]:S[1])}}})}
  moMask(H[0],H[1],.86,fl)};

/* ---- the Chorister ---- a robe with an organ for lungs. The mask never opens: the pipes do the singing. o: 0..3 how far the arms have opened, n: singing */
RZA.chorister=p=>{const S=MOI.stone,D=MOI.dark,C=MOI.cold,air=p.a==='air',fl=p.a==='flinch',w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,by=w?-Math.abs(s)*1.4:p.b*.8,ln=fl?-4:w?1.5:0,o=(p.o||0)/3,q=air?p.i*1.57:0,N=[D[1],D[2],S[1],S[2]],F=[D[0],D[1],D[2],D[3]],sx=ln,sy=-47+by,z=Math.sin(p.b*1.5+(p.f||0))*2;
  // the pipes, back to front, elbowed into its spine
  for(const[x,h]of[[-9,-86],[-15,-78],[-21,-70]])rzPart(()=>{const X=sx+x,T=h+by;for(let y=T;y<=sy+3;y++)for(let i=0;i<5;i++)rzp(X+i,y,y<T+3?(i&&i<4?(p.n?(y<T+2?37:C[3]):C[1]):S[2]):y===T+12||y===T+13?(i>0&&i<4?1:S[1]):y===T+3||y===sy-6||y===sy-7?S[3]:i<1?S[1]:i<2?S[3]:i<3?S[2]:S[0]);rzLimb(X+2.5,sy+3,2.4,sx-2,sy+8+(x+9)*-.35,2.4,[S[0],S[1],S[2],S[3]],1)});
  // legs, under everything
  {const fN=air?[7,-5]:w?[2+c*9,-Math.max(0,-s)*5]:[5,0],fF=air?[-8,-2]:w?[-3-c*9,-Math.max(0,s)*5]:[-6,0];rzLeg(-3,-22+by,fF[0],fF[1],10.5,10.5,2.4,F,F,1);rzLeg(2,-22+by,fN[0],fN[1],10.5,10.5,2.8,N,N,0)}
  // the back of the robe, blown out behind it and torn to ribbons
  rzPart(()=>rzPoly([[-4,-37],[-13,-31],[-22,-31],[-33-z,-37+z],[-27,-28],[-20,-25],[-29-z*.6,-24],[-37-z,-28+z],[-28,-19],[-19,-18],[-25-z*.5,-13],[-33-z,-15+z*.7],[-24,-8],[-15,-9],[-10,-5],[-4,-12]].map(q=>[q[0],q[1]+by]),(x,y)=>{const u=(y-by+x*.28+40)%7.2;return u<1.3?D[0]:u>5.6?D[2]:D[1]}));
  // a sleeve hangs off each arm; the hand comes out of the end of it
  const arm=(x,y,H,sd,near)=>{const k=rzIK(x,y,H[0],H[1],11.5,12,sd),d=Math.sign(k[2]-x)||1,wr=[k[0]+(k[2]-k[0])*.62,k[1]+(k[3]-k[1])*.62],M=near?[D[1],D[2],D[3],S[1]]:[D[0],D[1],D[2],D[3]];
    rzPart(()=>{rzLimb(x,y,4.6,k[0],k[1],4.2,M,1);rzPoly([[k[0]-d*4,k[1]-3],[wr[0]+d*1,wr[1]-2.4],[wr[0]+d*2,wr[1]+4],[wr[0],wr[1]+10+z*.4],[wr[0]-d*3,wr[1]+6],[wr[0]-d*5,wr[1]+13-z*.4],[wr[0]-d*8,wr[1]+7],[k[0]-d*5,k[1]+5]],(X,Y)=>Y<k[1]?M[2]:Y>wr[1]+6?M[0]:M[1])});
    rzPart(()=>{const B=[S[1],S[2],S[3],MOI.mask[3]],a=o>.4||air?(d>0?-.5:3.64):(d>0?.85:2.3);rzLimb(wr[0],wr[1],1.9,k[2],k[3],1.7,B,1);for(const e of[-.55,0,.5])rzLimb(k[2],k[3],1.3,k[2]+Math.cos(a+e)*5.6,k[3]+Math.sin(a+e)*5.6,.6,B,1)})};
  const hF=air?[18+Math.cos(q)*5,-46+Math.sin(q)*8]:moMix([9+ln,-31+by],[25+ln,-42+by],o),hN=air?[-17+Math.sin(q)*5,-44+Math.cos(q)*8]:moMix([12+ln,-32+by],[-21+ln,-41+by],o);
  if(o>.1||air)arm(sx+5,sy+5,hF,1,0);
  // the robe: sloped at the shoulder, a bell to the shin, the hem in rags
  rzPart(()=>rzPoly([[sx-8,sy+3],[sx-3,sy-1],[sx+5,sy-1],[sx+9,sy+4],[9+ln*.5,-30+by],[11,-20+by],[14+c+z*.3,-8],[11,-12],[10+c,-4],[6,-10],[3-c,-3],[0,-9],[-4-c,-4],[-7,-11],[-12-c*2,-5],[-12,-14],[-10,-26+by]],(x,y)=>{const u=(x-sx*(1+y/47))/(8+(y+47)*.09);return u>.82?D[2]:u>.5?S[0]:u>.2?D[3]:u>-.34?D[2]:u>-.7?D[1]:D[2]}));
  rzPart(()=>{for(const[a,b]of[[-4,-8],[-1.5,-2],[8,11]])rzLine(sx+a,sy+13,b,-12,D[0])},0);
  // two bands down the front, pierced like tracery
  rzPart(()=>{for(const[a,b]of[[1,1],[5.4,6.6]])rzPoly([[sx+a,sy+4],[sx+a+2.6,sy+4],[b+3.6,-13],[b+2,-10],[b,-13]],(X,Y)=>{const m=(Math.round(Y)+64)%8;return m===0?S[0]:m===3&&Math.abs(X-(b+1.4))<1?S[1]:S[2]})});
  // the cope: a deep V of old cloth over the shoulders, edged
  rzPart(()=>rzPoly([[sx-10,sy+6],[sx-8.6,sy],[sx-3,sy-4.4],[sx+4,sy-4.4],[sx+9,sy-.6],[sx+11,sy+6],[sx+7,sy+8],[sx+3,sy+12],[sx,sy+7],[sx-4,sy+10],[sx-7,sy+7]],(x,y)=>{const e=y-sy;return e<-2.6?S[2]:e>4.6+Math.abs(x-sx-3)*-.1&&e>5?S[1]:x>sx+6?S[1]:x>sx-2?D[3]:x>sx-6?S[0]:D[2]}));
  // the neck, all cable and bone, and the mask bowed over its hands
  const X=sx+8+o*1.4,Y=sy-9-o*3.4+(fl?-3:0);rzPart(()=>moBone(sx+2,sy-3,2.6,X-3,Y+1,2.2,N,3));rzPart(()=>{trCable(sx-3,sy-3,sx-6,sy-9,X-5,Y-3,.9)});
  rzPart(()=>{rzBlob(X-2,Y-4,6.4,6.6,-.2,[S[0],S[1],S[2],S[2]])});moMask(X+1,Y,.92,fl);rzPart(()=>{rzBlob(X-5.6,Y-3,2.4,2.6,0,[D[1],D[2],S[1],S[2]])});
  arm(sx-5,sy+5,hN,o>.4||air?-1:1,1)};
