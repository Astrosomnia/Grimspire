/* ==== THEIR TRADES ==== (28 Dec, Jarred: the Risen were servants, and "you could continue to serve after death". claude/the-risen.md)
   Nobody down here has a weapon. They have a job, and you're in the way of it.
     Delver     the Peon, by its right name: id 'peon', same numbers and the same rush. It digs. Cut off for good, it digs its way back
     Penitent   takes the blame. While it prays, whatever hurts a Risen near it hurts it instead
     Chorister  sets the pace. While it sings, the rush goes further, for all of them, wherever they are
   The last two never attack and never take a turn. Knock either off its feet and it loses its place until you've had another turn.
   When nobody else is left to pray for or sing to, they stop, and the floor is yours.
   Hooks: gtDmg (trAtone), shove (trKnock), gtGunner, aiUpdate, beginTurn (risenStill), winCheck and gtWon (trRest), setup (trPlace), risenRush (trPace). Looks are further down */
var TRADE={knock:80,              // a shove this hard breaks what they're doing
  penitent:{hp:90,light:.55,reach:125}, // how far its prayer covers, px
  chorister:{hp:45,light:1,pace:1.35}}; // how much longer a rush lasts while it sings
GT_FOES.peon.name='Delver';
Object.assign(GT_FOES,{penitent:{name:'Penitent',hp:TRADE.penitent.hp,light:TRADE.penitent.light,dmgK:.45,more:{bh:23,bw:13}},
  chorister:{name:'Chorister',hp:TRADE.chorister.hp,light:TRADE.chorister.light,dmgK:.45,more:{bh:36,bw:1}}});
/* who turns up now. One new trade at a time: the Chorister on floor 2, the Penitent from floor 3. On floor 4 the Mosaic is enough to be going on with.
   On the Hunt the Penitent kneels for the Prior, who can afford one */
{const P=GT_FIGHTS.purge.foes,H=GT_FIGHTS.hunt.foes,T=GT_FIGHTS.tide.foes;
  GT_FIGHTS.purge.foes=st=>st===2?['peon','acolyte','pavise','chorister','peon','pontifex']:st===3?['acolyte','penitent','acolyte','peon','pontifex','thurifer']:P(st);
  GT_FIGHTS.hunt.foes=st=>st===3?['prior','peon','acolyte','penitent']:H(st);
  GT_FIGHTS.tide.foes=st=>st===3?['pontifex','acolyte','chorister','thurifer']:T(st)}
function risenStill(o){return o.gk==='penitent'||o.gk==='chorister'}
// at its work? One blast is one moment: a Penitent caught in it still takes everything that blast did
function trOn(p){if(!p.alive||p.hp<=0||p.gin<1)return false;if(p.trT===time)return true;return!(p.air||p.knocked||p.skid||p.down>0||p.wet||p.stag||p.rapt||GT&&GT.myTurns<=p.trOff)}
function trKnock(p,v){if(!GT||v<TRADE.knock||!p.alive||p.trT===time)return;const on=trOn(p);p.trT=on?time:undefined;p.trOff=GT.myTurns+1;if(on)texts.push({x:p.x,y:p.y-(p.gk==='chorister'?62:40),txt:p.gk==='chorister'?'The hymn stops':'It loses its place',life:1.7,col:BONE,small:true})}
/* ---- the Penitent ---- */
let TRAT=false;const TRFX=[];
// who is praying for this one, if anyone. Not for glass that's still whole: that has rules of its own (mosaic.js)
function trFor(t){if(!GT||!t.risen||t.team!==GT.foe||t.mos&&t.mos.length||t.warden||t.gk==='penitent')return null;let b=null,bd=TRADE.penitent.reach;for(const p of troopers)if(p.gk==='penitent'&&trOn(p)){const q=Math.hypot(p.x-t.x,p.y-t.y);if(q<bd){bd=q;b=p}}return b}
function trAtone(t,d){if(TRAT||!(d>0))return d;const b=trFor(t);if(!b)return d;const k=Math.min(d,b.hp);TRAT=true;try{hurt(b,k,true)}finally{TRAT=false}
  TRFX.push({x:t.x,y:t.y-14,p:b,t0:time});if(TRFX.length>12)TRFX.shift();trSfx('atone');return d-k}
/* ---- the Chorister ---- */
function trPace(){return troopers.some(p=>p.gk==='chorister'&&p.team===GT.foe&&trOn(p))?TRADE.chorister.pace:1}
function trRush(wave){const k=trPace();if(k<=1)return;for(const a of wave)a.run*=k;trSfx('hymn')}
/* ---- nobody left to work for ---- */
function trRest(){if(!(S.cfg&&S.cfg.gaunt&&GT)||S.esc||GT.pend.length||gtL().type!=='purge')return;const L=troopers.filter(t=>t.alive&&t.team===GT.foe);if(!L.length||!L.every(risenStill))return;
  for(const t of L){t.alive=false;t.hp=0;t.moving=false;TRREST.push({K:t.gk,x:t.x,y:t.y,f:t.face,t0:time,turn:S.turnN});texts.push({x:t.x,y:t.y-(t.gk==='chorister'?62:42),txt:t.gk==='chorister'?'Nobody left to sing to':'Nobody left to pray for',life:2.6,col:BONE,small:true})}}
/* ---- where they stand ---- the Penitent among the others, on ground long enough to lie along; the Chorister wherever its pipes clear the ceiling */
function trFits(x,y,w,h){x=Math.round(x);y=Math.round(y);for(let d=-w;d<=w;d+=8){let k=-5;while(k<=5&&!(isSolid(x+d,y+1+k)&&!isSolid(x+d,y+k)))k++;if(k>5)return false}
  for(let d=-w+3;d<=w-3;d+=6)for(let k=8;k<h;k+=4)if(isSolid(x+d,y-k))return false;return true}
function trPlace(){for(const o of troopers.filter(t=>t.alive&&risenStill(t))){const T=troopers.filter(t=>t!==o&&t.alive),pen=o.gk==='penitent',w=pen?22:8,h=pen?28:48;
    // the Penitent kneels by the Prior, if there is one; then by a gunner, who'll stay near it; then by whoever has the most company.
    // Room to lie down if it can, a tight squeeze if that's the only way to be near them, and on to the next of them if there's neither
    let G=[o];if(pen){const F=T.filter(t=>t.team===o.team&&!risenStill(t)&&!t.mos),c=f=>(f.prior?99:risenRusher(f)?0:20)+F.filter(q=>Math.hypot(q.x-f.x,q.y-f.y)<TRADE.penitent.reach).length;if(F.length)G=F.map(f=>[c(f),f]).sort((a,b)=>b[0]-a[0]).map(q=>q[1])}
    let b=null,bd=1e9;const near=(g,z)=>{for(let x=50;x<W-50;x+=4)for(let y=40;y<sump-16;y++){if(!isSolid(x,y+1)||isSolid(x,y))continue;const d=Math.hypot(x-g.x,(y-g.y)*1.3)+(pen&&Math.abs(x-g.x)<30?30-Math.abs(x-g.x):0);
      if(d>=bd||!bodyClear(x,y)||wAt(x,y-12)||!trFits(x,y,z,h)||T.some(t=>t.team===o.team?Math.abs(t.x-x)<(pen?26:13)&&Math.abs(t.y-y)<30:Math.hypot(t.x-x,t.y-y)<130))continue;bd=d;b=[x,y]}};
    for(const g of G){for(const z of pen?[w,13]:[w]){const k=b,d=bd;bd=1e9;near(g,z);if(bd<TRADE.penitent.reach*.85)break;if(k&&d<=bd){b=k;bd=d}}if(!pen||bd<TRADE.penitent.reach*.85)break}
    if(b){o.x=b[0];o.y=b[1];gtOpenUp(o)}const me=T.find(t=>t.team===GT.me);if(me)o.face=me.x<o.x?-1:1}}
/* ---- sound ---- */
const TR_SND={};
function trSfx(k){if(time-(TR_SND[k]??-9)<(k==='hymn'?1:.12)&&time>=(TR_SND[k]??-9))return;TR_SND[k]=time;
  if(k==='atone'){tone(1318,1300,.5,.05,'sine');tone(659,650,.7,.05,'triangle')}
  else{for(const[f,v]of[[73.4,.16],[146.8,.12],[220,.09],[293.7,.07],[349.2,.05]]){tone(f,f*.998,2.6,v,'triangle');tone(f*1.004,f*1.002,2.6,v*.5,'sawtooth')}noise(1.2,900,.03,'bandpass')}}
/* ---- which pose, over what risen.js gives ---- */
function trPose(t,v,P){if(t.gk==='penitent'){P.s=Math.max(0,Math.ceil(t.hp/10));if(!P.a&&!trOn(t))P.up=1;return}
  if(t.gk==='chorister'){const on=trOn(t),want=on&&S.ev&&S.ev.k==='rush'?1:0,dt=FRAME_DT||.016;v.op=clamp((v.op||0)+(want?dt*4:-dt*2.4),0,1);if(on)P.n=1;const o=Math.round(v.op*3);if(o&&!P.a)P.o=o}}
/* ---- drawn over the world ---- the blame going from one to the other; the hymn leaving the pipes; and the ones who've stopped, who stay where they stopped */
let TRREST=[];
function trDraw(){if(TRREST.length&&(TRREST[0].turn>S.turnN||!GT))TRREST=[];const sm=ctx.imageSmoothingEnabled;
  for(const r of TRREST){const f=rzFrame(r.K,{b:0});ctx.save();ctx.translate(r.x,r.y+1);ctx.scale(r.f*PX,PX);ctx.imageSmoothingEnabled=scale*DPR*PX<.95;ctx.drawImage(f.b,f.x,f.y);ctx.restore()}
  for(let i=TRFX.length-1;i>=0;i--){const q=TRFX[i],u=(time-q.t0)/.6;if(u<0||u>1){TRFX.splice(i,1);continue}const x1=q.p.x,y1=q.p.y-20,mx=(q.x+x1)/2,my=Math.min(q.y,y1)-26;ctx.save();ctx.globalCompositeOperation='lighter';
    for(let k=0;k<11;k++){const w=clamp(u*1.5-k*.045,0,1);if(w<=0||w>=1)continue;const a=1-w,X=a*a*q.x+2*a*w*mx+w*w*x1,Y=a*a*q.y+2*a*w*my+w*w*y1,z=k?1.2:2;ctx.globalAlpha=(1-k/11)*.95;ctx.fillStyle=k<3?'#fff3cf':'#ffb52e';ctx.fillRect(X-z/2,Y-z/2,z,z)}ctx.restore()}
  // a spark leaves each one it's praying for, now and then, and goes to it: that's how you can tell who's covered
  if(GT&&troopers.some(p=>p.gk==='penitent'&&p.alive))for(const t of troopers){if(!t.alive||t.gin<1||!t.risen)continue;const b=trFor(t);if(!b)continue;const u=(time*.42+v2h(t.x|0,7))%1.5;if(u>=1)continue;const a=1-u,x1=b.x,y1=b.y-20,mx=(t.x+x1)/2,my=Math.min(t.y-18,y1)-14;ctx.save();ctx.globalCompositeOperation='lighter';
    for(let k=0;k<4;k++){const w=Math.max(0,u-k*.035),q=1-w,X=q*q*t.x+2*q*w*mx+w*w*x1,Y=q*q*(t.y-18)+2*q*w*my+w*w*y1;ctx.globalAlpha=Math.sin(u*3.14)*(.75-k*.18);ctx.fillStyle='#ffc45a';ctx.fillRect(X-.6,Y-.6,1.2,1.2)}ctx.restore()}
  if(GT)for(const t of troopers)if(t.gk==='chorister'&&t.alive&&t.gin>=1&&trOn(t)){const loud=S.ev&&S.ev.k==='rush'?1:.32;ctx.save();ctx.strokeStyle='#e8eaf4';ctx.lineWidth=1;const x=t.x-t.face*7,y=t.y-43;
      for(let i=0;i<3;i++){const u=(time*(.5+loud*.45)+i/3)%1,r=5+u*(loud>.5?46:20);ctx.globalAlpha=(1-u)*.42*loud;ctx.beginPath();ctx.arc(x,y,r,-2.5,-.64);ctx.stroke()}ctx.restore()}
  ctx.imageSmoothingEnabled=sm}
function trLight(L,t){const n=trOn(t);if(t.gk==='peon'){L.push({x:t.x+t.face*9,y:t.y-15,r:40,c:[255,186,80],i:.2+Math.sin(time*2.3+t.x)*.02,h:.04});return true}
  if(t.gk==='penitent'){L.push({x:t.x-t.face*4,y:t.y-20,r:n?74:44,c:[255,190,96],i:(n?.1+.026*Math.ceil(t.hp/10):.1)+Math.sin(time*1.4+t.x)*.02,h:.05});return true}
  if(t.gk==='chorister'){const l=n&&S.ev&&S.ev.k==='rush';L.push({x:t.x-t.face*7,y:t.y-42,r:l?96:56,c:[214,222,255],i:n?(l?.42:.2)+Math.sin(time*(l?7:2))*.03:.04,h:.04});return true}return false}

/* ==== THEIR TRADES: how they look ==== (28 Dec, from Jarred's three concepts: Delver, Penitent, Chorister)
   Same grid and same tools as the rest of the Risen (risen.js, and the bones and the mask from mosaic.js). Grey, but for the light each one works by. */
{const add=(k,L)=>{MOI[k]=L.map((_,i)=>RZQ.pal.length+i);RZQ.pal.push(...L)};add('lamp',['#7a4204','#e08a10','#ffb52e','#fffbe8']);add('cold',['#6a6d78','#aeb2c0','#e6e8f2','#ffffff'])}
RZQ.big.peon=RZQ.big.pontifex={W:124,H:100,OX:52,OY:88};RZQ.big.penitent={W:138,H:84,OX:66,OY:76};RZQ.big.chorister={W:126,H:112,OX:60,OY:104};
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

/* ---- the Penitent ---- on its knees with its face to the stone, a lamp in every joint of its back.
   s: how many of the nine still burn. up: knocked out of its prayer, pushed up on straight arms */
RZA.penitent=p=>{const S=MOI.stone,D=MOI.dark,La=MOI.lamp,air=p.a==='air',fl=p.a==='flinch',up=p.up||air||fl?1:0,by=p.b*.7,N=[D[1],D[2],S[1],S[2]],F=[D[0],D[1],D[2],D[3]],q=air?p.i*1.57:0,sx=9-(up?2:0)-(fl?3:0),sy=(up?-29:-19)+by,hx=-25,hy=-17+by*.5;
  // feet and shins flat behind, then the thigh folded over them
  const boot=(x,y,M)=>rzPart(()=>rzPoly([[x-9,y-1],[x-7,y-6],[x,y-6],[x+4,y-4],[x+4,y]],(a,b)=>b<y-4?M[3]:b<y-2?M[2]:M[1]));
  boot(-39,air?-3+Math.sin(q)*3:0,F);rzPart(()=>moBone(-20,-3,3.4,-38,-3,2.8,F,3));
  // the far arm
  {const h=up?[25+(air?Math.sin(q)*4:0),-4]:[41,-3],k=rzIK(sx+6,sy+2,h[0],h[1],17,19,-1);rzPart(()=>moBone(sx+6,sy+2,3.8,k[0],k[1],3.4,F,2));rzPart(()=>moBone(k[0],k[1],3.4,k[2]-2,k[3],2.6,F,3));rzPart(()=>{for(const o of[0,1,2,3])rzLimb(h[0]-1,h[1]+o*.3,1.4,h[0]+7+o*.7-Math.abs(o-1.5),h[1]+1.6-o*.9,.8,F,1)})}
  boot(-37,air?-4-Math.sin(q)*3:0,N);rzPart(()=>moBone(-14,-3.4,4,-37,-3.4,3,N,4));
  // the back, one long arch, banded like ribs
  const top=x=>{const u=(x-hx+4)/(sx-hx+10);return (hy-10)*(1-u)+(sy-9)*u-Math.sin(clamp(u,0,1)*3.1416)*(up?9:12)};
  rzPart(()=>{for(let x=hx-7;x<=sx+8;x++){const t=Math.round(top(x)),e=Math.min(x-hx+7,sx+8-x),b=Math.min(-4,(hy+4)*(1-(x-hx)/(sx-hx))+(sy+6)*(x-hx)/(sx-hx)+Math.min(0,e-3));for(let y=t+(e<2?3-e:0);y<=b;y++){const v=(y-t)/Math.max(1,b-t),r=(Math.hypot(x+7,(y-2)*1.05)%5.4);rzp(x,y,r<1.1?D[0]:v<.16?S[2]:v<.42?S[1]:v<.7?D[3]:D[2])}}});
  // haunch
  rzPart(()=>{rzBlob(hx+1,hy+2,9.6,9,-.2,N);rzLine(hx-7,hy+5,hx+8,hy+7,D[1])});rzPart(()=>moBone(hx+3,hy+3,5.6,-12,-5,4.6,N,2));rzPart(()=>rzBlob(-12,-5,5,4.6,0,N));
  // nine lamps down the spine: each goes out with ten of its health
  for(let i=0;i<9;i++){const x=hx-3+(sx+4-hx)*i/8*1.02,y=top(x)-1.6,on=i<p.s;rzPart(()=>{const m=on?(up?[La[0],La[1],La[1],La[2]]:[La[1],La[2],La[3],La[3]]):[D[1],D[2],S[0],S[1]];rzr(x-2,y-2,4,1,m[2]);rzr(x-1,y-1,3,2,on&&!up?37:m[3]);rzr(x-2,y+1,4,1,m[1]);rzp(x-2,y-1,m[1]);rzp(x+2,y-1,m[1])})}
  // cables, then the mask, chin to the floor
  const X=up?sx+14:sx+17,Y=up?sy-2:-12.4+by*.4;rzPart(()=>{trCable(sx+1,sy-8,sx+9,sy-(up?17:15),X-1,Y-8,1.1);trCable(sx+3,sy-5,sx+6,sy-(up?12:10),X-3,Y-7,1.1)});rzPart(()=>rzLimb(sx+2,sy,4,X-3,Y-3,3.4,D));
  // near arm: a shoulder like a chapel, and the hand laid flat
  {const h=up?[18+(air?Math.cos(q)*4:0),-4]:[38,-2.6],k=up?rzIK(sx,sy+4,h[0],h[1],16,18,1):[17,-4,38,-2.6];rzPart(()=>rzLimb(sx+2,sy+6,4.4,k[0],k[1],3.8,N,1));rzPart(()=>moBone(k[0],k[1],3.8,k[2]-2,k[3],2.6,N,3));rzPart(()=>{for(const o of[0,1,2,3])rzLimb(h[0]-2,h[1]+o*.3,1.6,h[0]+7+o*.8-Math.abs(o-1.5),h[1]+2-o,.9,[S[1],S[2],S[3],S[3]],1)});
    rzPart(()=>{const cx=sx-1,cy=sy+4;rzPoly([[cx-8,cy+8],[cx-9,cy],[cx-5,cy-7],[cx+1,cy-10],[cx+7,cy-6],[cx+9,cy+1],[cx+7,cy+8]],(x,y)=>y>cy+5?S[2]:y<cy-6?S[3]:x>cx+5?S[1]:x<cx-6?D[3]:S[1]);rzPoly([[cx-4,cy+5],[cx-4,cy-1],[cx,cy-7],[cx+4,cy-1],[cx+4,cy+5]],1);rzr(cx,cy-3,1,8,S[2]);rzr(cx-3,cy,7,1,S[2]);rzp(cx-1,cy-3,S[1]);rzp(cx+1,cy-3,S[1])})}
  moMask(X,Y,.86,fl)};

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
