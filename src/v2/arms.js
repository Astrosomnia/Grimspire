/* ==== WHAT THEY HOLD, AND HOW THEY MOVE ====
   Held weapons the Forge hasn't drawn yet (Breacher, Guillotine), a hand under every one that used to float at the belt, the pixel
   charge line, a frame facing you as they turn, and the deaths. Drawing only, except the Guillotine's drop (guilStep). */
const V2S=['#0b0d13','#1c212b','#2f3743','#4a5563','#74818f','#a9b4bd'],V2B=['#23160d','#4a2d17','#7d5024','#b67c33','#e8b659'],V2H=['#a92a14','#ff6420','#ffae48','#fff0c0'];
// draw on a small canvas with solid pixels, then put a one-pixel dark edge round it
function v2art(w,h,fn,edge='#07090f'){const c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true});const R=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(x,y,a,b)};fn(R,g);if(!edge)return c;
  const d=g.getImageData(0,0,w,h).data,o=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>40,out=mk(w,h),q=out.getContext('2d');q.fillStyle=edge;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!o(x,y)&&(o(x-1,y)||o(x+1,y)||o(x,y-1)||o(x,y+1)))q.fillRect(x,y,1,1);q.drawImage(c,0,0);return out}
// a round bar lying along x, lit from above
const v2bar=(R,x,y,w,h,P)=>{for(let j=0;j<h;j++){const u=j/(h-1||1);R(x,y+j,w,1,P[u<.12?3:u<.34?4:u<.6?3:u<.84?2:1])}};
const V2GUN={
  buster:{w:46,h:22,grip:[13,17],muz:[45,9],k:1,f:R=>{v2bar(R,2,6,6,8,V2S);R(1,7,1,6,V2S[1]);v2bar(R,8,3,22,13,V2S);for(const x of[9,18,27]){R(x,2,2,15,V2B[2]);R(x,3,2,3,V2B[4]);R(x,13,2,3,V2B[1])}R(12,7,4,3,V2H[1]);R(13,8,2,1,V2H[3]);R(21,8,4,1,V2S[1]);R(21,10,4,1,V2S[1]);
    // the drill: a cone with its thread cut in it
    for(let i=0;i<14;i++){const H=Math.max(1,Math.round(6-i*.42)),x=30+i;for(let j=-H;j<=H;j++){const s=(i+j*.6+40)%4;R(x,9+j,1,1,s<1.2?V2S[1]:j<-H*.4?V2S[5]:j<H*.3?V2S[4]:V2S[2])}}
    R(44,9,2,1,V2S[5]);R(11,15,4,6,V2S[2]);R(11,15,1,6,V2S[3]);R(23,16,3,4,V2B[1])}},
  guillo:{w:42,h:24,grip:[12,18],muz:[40,10],k:1,f:(R,g)=>{v2bar(R,2,7,9,7,V2S);R(1,8,1,5,V2S[1]);
    // two rails with the blade held between them
    v2bar(R,9,2,29,3,V2B);v2bar(R,9,15,29,3,V2B);for(const x of[9,36]){R(x,1,3,18,V2S[2]);R(x,1,1,18,V2S[4])}
    for(let x=15;x<34;x++){const a=5,b=x<19?14:15;R(x,a,1,b-a,V2S[3])}for(let y=5;y<15;y++){const e=26+Math.round((y-5)*.75);R(e,y,34-e+1,1,V2S[4]);R(e,y,1,1,V2S[5]);R(34-Math.round((14-y)*.0),y,1,1,V2S[5])}
    R(16,6,3,8,V2S[1]);R(17,8,1,4,V2H[1]);R(20,6,5,1,V2S[4]);R(11,17,4,6,V2S[2]);R(11,17,1,6,V2S[3])}}};
// the falling blade: edge down
const V2BLADE={w:18,h:22,f:R=>{for(let y=9;y<21;y++){for(let x=2;x<16;x++){const e=13+Math.round((x-2)*.5);if(y>e)continue;R(x,y,1,1,y===e?V2S[5]:y>e-3?V2S[4]:x<5?V2S[4]:x>12?V2S[2]:V2S[3])}}R(2,5,14,4,V2B[2]);R(2,5,14,1,V2B[4]);R(4,6,2,2,V2B[1]);R(12,6,2,2,V2B[1]);R(7,1,4,4,V2S[2]);R(7,1,4,1,V2S[4]);R(8,6,2,2,V2H[2])}};
const v2gun=id=>{const G=V2GUN[id];if(!G)return null;return G.c||(G.c=v2art(G.w,G.h,G.f))},v2blade=()=>V2BLADE.c||(V2BLADE.c=v2art(V2BLADE.w,V2BLADE.h,V2BLADE.f));
function v2gunPut(G,c){// in the hand it takes the same shade the Forge's guns do
  if(!G.d){const q=G.d=mk(c.width,c.height),g=q.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(5,6,9,.36)';g.fillRect(0,0,q.width,q.height)}c=G.d;ctx.save();const z=PX*G.k;ctx.scale(z,z);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,-G.grip[0]-.5,-G.grip[1]-.5);ctx.restore()}
// these have art, but nobody was holding it: size in the hand
const V2HANDS={frag:.66,sun:.56,mine:.8,cutter:.78,fab:.78,lance:.9,minigun:.82,warp:1};
function v2HeldDraw(t,w,a){if(!relicHold)return false;const c=v2gun(w.id);if(c){relicHold(a,()=>v2gunPut(V2GUN[w.id],c));return true}
  const k=V2HANDS[w.id],art=k&&relicArt(HELD[w.id]||w.id);if(!art)return false;const m=art.doc.markers||{},g=m.grip||m.pivot||[art.doc.w*.3,art.doc.h*.6];relicHold(a,()=>relicDraw(art,g,k,true));return true}

/* ---- the Guillotine: fire again while a Mortar shell flies and it stops, turns to a blade and drops ----
   (24 Dec, Jarred) it was a weapon of its own for a day; it's so close to the Mortar that it's one of its Ascent mods now. p.gd: this shell can
   drop, and the most a long fall adds to its damage. The Headsman's Hood gives it without taking a socket, and doubles what the fall adds */
const GUIL={hang:.13,fall:2.4,side:26,full:280};// seconds it hangs, how much faster than gravity it falls, sideways drift, and the fall in px that earns the whole bonus
function guilArm(p){if(p.w.id!=='mortar'||!gtMine(p.owner))return;const m=gtGet('mortar','guillo'),h=relHas('hood');if(m||h)p.gd=(m?gtVal('mortar',m):GT_MODS.mortar.guillo.v[0])*(h?2:1)}
const guilBonus=p=>p.gl&&p.gd?p.gd*Math.min(1,Math.max(0,p.y-p.gy)/GUIL.full):0;
const guilLive=()=>projs.some(p=>p.gd&&!p.gl&&p.age>.1);
function guilStep(p,dt){if(p.gl){if(p.gh>0){p.gh-=dt;p.vx=0;p.vy=-G*dt;if(p.gh<=0){p.vx=GUIL.side*p.gs;p.vy=60}}else p.vy+=G*GUIL.fall*dt;return}
  if(p.age<=.1||S.phase==='aim'||isCPU()||!press.has('fire'))return;press.delete('fire');if(p.am===0){if(amenIn(p)===0)amenSay(p);else p.am=-1}/* dropped at the very top, it's an Amen as well */p.gl=1;p.gh=GUIL.hang;p.gs=Math.sign(p.vx)||1;p.gy=p.y;p.vx=p.vy=0;sfx('clank')}
function guilHit(p){const f=Math.max(0,p.y-p.gy),n0=relOn()?troopers.filter(o=>o.alive&&o.team===GT.foe).length:0;explode(p.x,p.y,p.w.r,p.w.dmg,{v:[p.vx,p.vy]});shake=Math.min(16,shake+3+f*.02);sfx('clank');if(n0>0&&troopers.filter(o=>o.team===GT.foe&&(o.alive&&o.hp>0)).length<n0)deed('blade')}
function guilDraw(p){const c=v2blade(),z=PX;ctx.save();ctx.translate(p.x,p.y);if(!p.gl)ctx.rotate(Math.atan2(p.vy,p.vx)-Math.PI/2);ctx.scale(z,z);ctx.imageSmoothingEnabled=false;
  if(p.gl&&!(p.gh>0)){const n=Math.min(34,(p.y-p.gy)/z*.5|0);ctx.fillStyle='rgba(169,180,189,.35)';for(const x of[-6,-1,4])ctx.fillRect(x,-11-n*(x===-1?1:.7),1,n*(x===-1?1:.7))}ctx.drawImage(c,-9,-20);ctx.restore()}

/* ---- the charge line: blocks, not a smooth bar ---- */
const V2CH=['#fff0c0','#ffd27a','#ffae2e','#ff8a24','#ff6420','#e8391a'];
function aimBar(t,w,ox,oy,dx,dy,col,a0){const n=12,s=1,at=q=>[ox+dx*(a0+(RET-a0-7)*q),oy+dy*(a0+(RET-a0-7)*q)],sq=(q,z,c)=>{const[x,y]=at(q);ctx.fillStyle=c;ctx.fillRect(Math.round((x-z/2)*2)/2,Math.round((y-z/2)*2)/2,z,z)};
  const f=S.charging?S.charge*n:0,lp=t.lastPow[w.id];
  // (25 Dec) the dots stop at stone. They used to run on through a roof you were about to hit
  let wall=RET;for(let d=0;d<RET-7;d+=1)if(isSolid(ox+dx*d,oy+dy*d)){wall=d;break}
  if(wall<RET-7){const x=ox+dx*wall,y=oy+dy*wall;for(const[c,o]of[['#07090f',.5],['#e6e4de',0]]){ctx.fillStyle=c;for(const k of[-3,-1.5,0,1.5,3])ctx.fillRect(Math.round((x-dy*k)*2)/2-.75-o,Math.round((y+dx*k)*2)/2-.75-o,1.5+o*2,1.5+o*2)}}
  for(let i=0;i<n;i++){const q=(i+.5)/n,z=2+(i/n)*2.5;if(i>=f&&a0+(RET-a0-7)*q>wall-3)continue;if(i<f){const k=Math.min(1,f-i);sq(q,z+1.5,'#07090f');sq(q,z*(.5+.5*k),V2CH[Math.min(5,i>>1)])}else sq(q,1.5,'rgba(230,228,222,.22)')}
  /* Plumb Shells (30 Dec): with no wind to spoil it, the start of the shell's real path shows while you charge */
  if(S.charging&&w.id==='mortar'&&gtMine(t)&&gtGet('mortar','plumb')){const T=gtVal('mortar',gtGet('mortar','plumb')),v=w.speed*Math.max(.08,S.charge);for(let u=.09,i=0;u<=T;u+=.045,i++){const x=ox+dx*v*u,y=oy+dy*v*u+G*u*u/2;if(isSolid(x,y)||y>sump)break;const z=i%2?1.5:2.5,X=Math.round((x-z/2)*2)/2,Y=Math.round((y-z/2)*2)/2;ctx.fillStyle='#07090f';ctx.fillRect(X-.5,Y-.5,z+1,z+1);ctx.fillStyle='#ffe08a';ctx.fillRect(X,Y,z,z)}}
  // where you let go last time
  if(lp!==undefined){const[x,y]=at(lp);ctx.fillStyle=col;ctx.globalAlpha=S.charging?.9:.5;for(const o of[-6,-4.5,4.5,6])ctx.fillRect(Math.round((x-dy*o)*2)/2-.75,Math.round((y+dx*o)*2)/2-.75,1.5,1.5);ctx.globalAlpha=1}}
// the sight at the end of it: four corners and a dot
function aimSight(cx,cy,col){const x=Math.round(cx*2)/2,y=Math.round(cy*2)/2;for(const[c,o]of[['#07090f',.5],[col,0]]){ctx.fillStyle=c;const R=(a,b,w,h)=>ctx.fillRect(x+a-o,y+b-o,w+o*2,h+o*2);for(const i of[-1,1])for(const j of[-1,1]){R(i*5-.75,j*5-.75,1.5,1.5);R(i*3.5-.75,j*5-.75,1.5,1.5);R(i*5-.75,j*3.5-.75,1.5,1.5)}R(-.75,-.75,1.5,1.5)}}

/* ---- turning round: for a moment they face you ---- */
const V2FR={};
function v2Facing(t){const T=TEAM[t.team],key=T.col;let c=V2FR[key];if(!c){const q=T.rgb,sh=k=>`rgb(${q.map(v=>v*k|0)})`,cl=k=>`rgb(${T.cloth.map((v,i)=>v*k*.55+q[i]*k*.16|0)})`,M=['#0d0c12','#211f29','#35323f','#4d4958','#716c7c'];
    c=V2FR[key]=v2art(28,53,R=>{// the lamps of the pack showing over each shoulder
      for(const x of[3,22]){R(x,13,3,9,sh(.45));R(x,14,3,6,T.col);R(x+1,15,1,4,'#ffffff')}
      // legs and boots
      for(const x of[8,15]){R(x,33,5,16,M[2]);R(x,33,1,16,M[3]);R(x+4,33,1,16,M[1]);R(x,37,5,4,M[3]);R(x+1,38,3,2,T.col);R(x-1,47,7,5,M[1]);R(x-1,47,7,1,M[3]);R(x,49,5,1,M[2])}
      // coat
      for(let y=27;y<41;y++){const w=8+((y-27)*.25|0);R(14-w,y,w*2,1,cl(y%5===0?.35:.5))}R(13,28,2,13,cl(.22));R(11,30,1,10,cl(.7));R(16,30,1,10,cl(.7));
      // breast
      R(7,15,14,13,M[2]);R(7,15,14,1,M[4]);R(7,16,1,10,M[3]);R(20,16,1,11,M[1]);R(9,18,10,1,M[1]);R(13,17,2,8,V2B[3]);R(11,19,6,2,V2B[3]);R(8,26,12,2,V2B[1]);R(13,26,2,2,V2B[4]);
      // arms and shoulders
      for(const x of[2,21]){R(x,16,5,6,M[3]);R(x,16,5,1,M[4]);R(x,21,5,1,M[1]);R(x+1,22,3,9,M[2]);R(x+1,22,1,9,M[3]);R(x+1,31,4,4,M[1]);R(x+1,31,4,1,M[3])}
      // hood and visor
      R(9,3,10,12,M[1]);R(10,1,8,2,M[2]);R(8,5,1,8,M[2]);R(19,5,1,8,M[1]);R(10,2,8,1,M[3]);R(9,4,1,9,M[3]);R(11,6,6,7,'#07070b');R(11,7,6,3,T.col);R(12,8,4,1,'#ffffff');R(13,10,2,3,sh(.6))})}
  ctx.save();ctx.translate(t.x,t.y+.5);ctx.scale(PX,PX);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,-14,-52);ctx.restore()}

/* ---- dying ---- worked out from how long ago it happened, so nothing here is state. kneel: the legs go, then the rest. stagger: two steps
   back and over. salute: down on their knees, gun up, then gone. martyr: the same, but it ends with a bang */
const deadU=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)},deadF=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*u};
function deadB(t,b){const u=t-b;return u>0&&u<.22?Math.sin(u/.22*Math.PI)*.09:0}// one small bounce as they hit
const DEADFALL={kneel:1.42,stagger:.95,salute:1.55};
function deadLegs(c){const t=c.t,k=c.kind,m=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),st=[.07,-.07,.06,.06],kn=[.14,-.04,1.52,1.46],flat=[.06,-.1,.14,.3];
  if(k==='stagger'){if(t<.55){const w=Math.sin(t*17);return[w*.4,-w*.4,.25+Math.max(0,-w)*.6,.25+Math.max(0,w)*.6]}return m(m([.2,-.2,.5,.6],[1.0,.6,.9,.5],deadU(t,.55,.8)),[.1,-.04,.12,.34],deadU(t,.84,1.15))}
  const f=DEADFALL[k]||9;return m(m(st,kn,deadF(t,.1,.42)),flat,deadU(t,f-.3,f+.06))}
function deadPose(c,P){const t=c.t,f=c.face,k=c.kind,fall=DEADFALL[k]||9,R=armRest(),lim=a=>{P.free=true;[P.U,P.F,P.U2,P.F2]=a};P.sq=0;
  if(k==='stagger'){P.tilt=-f*(.1+.22*deadU(t,0,.4)+(1.25-0)*deadF(t,.55,fall))-0+f*deadB(t,fall);P.dx=-f*9*deadU(t,0,.6);if(R){const w=t*15,u=deadU(t,fall,fall+.25);lim([-1.2+Math.sin(w)*1.1*(1-u)-u*.5,-.5+Math.sin(w+1)*.9*(1-u)-u*.7,-1.3+Math.sin(w+2.4)*1.1*(1-u)-u*.2,-.6+Math.sin(w+3)*.9*(1-u)-u*.6])}return P}
  const jolt=Math.sin(Math.min(1,t/.2)*Math.PI)*-.16;P.tilt=f*(jolt+.2*deadU(t,.45,.9)+1.32*deadF(t,fall-.36,fall)-deadB(t,fall));
  if(k==='kneel'&&R){const u=deadU(t,.1,.5),v=deadU(t,fall-.3,fall);lim([-.5+(R.U+.5)*u-v*.9,-.2+(R.F+.35)*u-v*.9,-.9+(R.U+1.1)*u-v*1.2,-.6+(R.F+.9)*u-v*1.1])}
  else if(k==='salute'&&R&&t>fall-.42){const u=deadU(t,fall-.42,fall-.1);lim([-1.4+(R.U+1.4)*u,-1.4+(R.F+1.5)*u,R.U+.2,R.F+.2])}
  return P}
// what they were holding goes its own way
function deadGun(c){if(c.kind==='martyr'||!c.team&&c.team!==0)return;const s=c.kind==='salute'?DEADFALL.salute-.42:.08;if(c.t<s)return;const art=relicArt('rail');if(!art)return;const g=Math.min(1,(c.t-s)/.42),f=c.face;ctx.save();ctx.translate(c.x+f*(7+21*g),c.y-1.4-15*(1-g*g)-Math.sin(g*Math.PI)*7);ctx.scale(f,1);ctx.rotate((g<1?-.5+g*(6.283+.5):0)+.04);relicDraw(art,[art.doc.w/2,art.doc.h*.6],1,false);ctx.restore()}
function deadDust(c){const f=DEADFALL[c.kind];if(!f||c.dusted||c.t<f)return;Object.defineProperty(c,'dusted',{value:1,enumerable:false,configurable:true});const s=c.kind==='stagger'?-c.face:c.face;for(let i=0;i<7;i++)parts.push({k:'smoke',x:c.x+s*(4+RR()*20),y:c.y-1,vx:(RR()-.5)*50,vy:-8-RR()*16,life:.4+RR()*.4,max:.9,s:2+RR()*2.5,c:70});for(let i=0;i<6;i++)parts.push({k:'spark',x:c.x+s*RR()*20,y:c.y-3,vx:(RR()-.5)*90,vy:-30-RR()*50,life:.25+RR()*.25,max:.5,col:TEAM[c.team].col})}
// a body going under: it sinks into the ground it fell on, and its colour comes off it as motes
function deadSink(g){const b=g.body,u=Math.max(0,Math.min(1,((g.dt||0)-1.1)/1.8));if(u>=1)return;b.x=g.x;b.y=g.y;ctx.save();ctx.beginPath();ctx.rect(g.x-60,g.y-70,120,71);ctx.clip();ctx.translate(0,Math.round(u*u*11*2)/2);ctx.globalAlpha=Math.min(1,(1-u)*3);drawTrooper(b);deadGun(b);ctx.restore();ctx.globalAlpha=1;
  if(u>0&&!S.paused&&RR()<(FRAME_DT||.016)*16)parts.push({k:'mote',x:g.x+(RR()-.5)*30,y:g.y-2-RR()*5,vx:(RR()-.5)*10,vy:-14-RR()*22,life:.5+RR()*.7,max:1.2,col:TEAM[g.team].col})}

/* ---- the arsenal's pictures: the weapons themselves, not signs for them ---- 48 x 32, one art pixel to one */
const V2IC={};
const v2icArt=(id,fi=0)=>{const a=typeof labArt!=='undefined'&&labArt.get(id);if(!a)return null;const f=a.frames[Math.min(fi,a.frames.length-1)],c=mk(a.doc.w,a.doc.h),g=c.getContext('2d');for(const k of['body','cloth','trim'])if(f[k])g.drawImage(f[k],0,0);if(f.emis){g.drawImage(f.emis,0,0)}return c};
const V2ICD={
  jet:R=>{for(const x of[13,27]){v2bar(R,x,8,8,3,V2S);R(x,10,8,12,V2S[2]);R(x,10,2,12,V2S[4]);R(x+6,10,2,12,V2S[1]);R(x+2,13,3,4,V2H[2]);R(x+3,14,1,2,V2H[3]);R(x+1,22,6,2,V2S[3]);R(x+2,24,4,3,V2H[1]);R(x+3,24,2,5,V2H[2])}R(21,11,6,8,V2S[1]);R(22,12,4,1,V2S[4]);R(23,14,2,3,V2B[4]);
    for(let i=0;i<10;i++){R(12-i,6+(i*.5|0),1,9-(i*.6|0),i%3?V2S[4]:V2S[5]);R(35+i,6+(i*.5|0),1,9-(i*.6|0),i%3?V2S[4]:V2S[5])}},
  rapture:R=>{const b=['#6b431f','#e8dcc0','#fff8e2'];for(let i=0;i<8;i++){const a=i/8*6.283+.39;for(let d=11;d<15;d++)R(Math.round(24+Math.cos(a)*d*1.35),Math.round(13+Math.sin(a)*d*.95),1,1,i%2?V2B[4]:V2B[3])}R(22,2,5,28,b[1]);R(15,8,19,5,b[1]);R(22,2,1,28,b[2]);R(15,8,19,1,b[2]);R(26,2,1,28,V2B[3]);R(15,12,19,1,V2B[3]);R(23,9,3,3,V2H[1]);R(24,10,1,1,V2H[3])},
  pod:R=>{for(let i=0;i<9;i++)R(24-(i>>1)-1,2+i,(i>>1)*2+2,1,i<3?V2S[5]:V2S[4]);v2bar(R,19,11,11,3,V2B);R(19,13,11,11,V2S[2]);R(19,13,3,11,V2S[4]);R(28,13,2,11,V2S[1]);R(22,15,5,5,V2H[1]);R(23,16,3,3,V2H[3]);for(let i=0;i<6;i++){R(18-i,18+i,1,8,V2S[3]);R(30+i,18+i,1,8,V2S[1])}R(21,24,7,2,V2S[1]);R(22,26,5,4,V2H[1]);R(23,26,3,5,V2H[2])},
  moth:R=>{const W=[[0,8],[0,9],[1,10],[2,10],[4,9],[5,8]];W.forEach(([a,b],i)=>{for(const s of[-1,1])for(let d=a;d<b+6;d++){const x=24+s*(2+d)-(s<0?1:0);R(x,7+i*2,1,2,d>b+3?'#e8e0ff':d%4===0?'#8d7bb8':'#c9b6ff')}});for(const s of[-1,1])for(let d=0;d<8;d++)R(24+s*(2+d)-(s<0?1:0),19,1,Math.max(2,8-d),d%3?'#8d7bb8':'#5d4c86');for(const s of[-1,1]){R(24+s*9-1,10,3,3,'#2a2038');R(24+s*9,11,1,1,V2H[2])}R(22,8,4,17,'#3a2c50');R(23,9,2,15,'#6f5a96');R(22,4,4,4,'#e6e4de');R(22,5,1,1,'#0b0d13');R(25,5,1,1,'#0b0d13');R(20,1,1,4,'#8d7bb8');R(27,1,1,4,'#8d7bb8')},
  mir0:R=>{for(let y=0;y<30;y++){const w=4+Math.round(Math.sin(y*.5)*1.4)+(y>22?(y-22):0);R(24-w-2,y,(w+2)*2,1,V2H[0]);R(24-w,y,w*2,1,V2H[1]);R(24-(w>>1)-1,y,((w>>1)+1)*2,1,V2H[2]);R(23,y,2,1,V2H[3])}for(const[x,y]of[[12,20],[15,12],[34,17],[37,24],[10,27]])R(x,y,2,2,V2H[2])},
  mir1:R=>{for(let i=0;i<5;i++){const x=6+i*9;R(x,20,5,9,'#168fb0');R(x,20,1,9,'#a8fbff');R(x+1,16,3,4,'#3fe6f5');R(x+2,14,1,2,'#fff')}for(let i=0;i<5;i++)for(let d=0;d<8;d++)R(Math.round(8+i*9+(24-8-i*9)*d/8),14-d,1,2,'#a8fbff');R(22,3,5,5,'#fff');R(23,4,3,3,'#3fe6f5')},
  mir2:R=>{for(let x=4;x<44;x++){const u=Math.abs(x-24)/20,h=Math.round(Math.sqrt(1-u*u)*11);R(x,16-h,1,h*2,'#0a0c12');R(x,16-h,1,2,'#4aa83a');R(x,16+h-2,1,2,'#235c26')}for(let i=0;i<9;i++){const x=8+i*4,h=[4,6,8,9,9,9,8,6,4][i];for(let k=0;k<h;k++){const w=Math.max(1,3-(k*.35|0));R(x-(w>>1),Math.round(16-Math.sqrt(1-((x-24)/20)**2)*11)+2+k,w,1,k<2?'#a9b4bd':'#e6e4de');if(i%2)R(x+1-(w>>1),Math.round(16+Math.sqrt(1-((x-24)/20)**2)*11)-3-k,w,1,'#c8c6bc')}}R(23,15,2,2,'#dcff8a')},
  mir3:R=>{for(let i=0;i<20;i++){const a=Math.PI+i/19*Math.PI;for(let d=9;d<14;d+=(i%2?4:1))R(Math.round(24+Math.cos(a)*d*1.5),Math.round(19+Math.sin(a)*d),1,1,i%2?'#fff0b0':'#ffd25a')}R(4,24,40,2,V2S[2]);R(4,24,40,1,V2S[4]);R(21,10,7,7,'#fff0b0');R(20,17,9,7,'#e09a24');R(22,11,5,3,'#8a5314');R(17,13,3,8,'#ffd25a');R(29,13,3,8,'#ffd25a');R(10,27,6,2,V2S[2]);R(30,28,8,2,V2S[2])},
  risen:R=>{R(17,9,14,20,'#2a3a3f');R(18,6,12,6,'#3b5358');R(20,10,8,6,'#0a0c12');R(21,12,2,2,V2H[1]);R(25,12,2,2,V2H[1]);R(14,15,4,10,'#3b5358');R(30,15,4,10,'#3b5358');for(let i=0;i<6;i++)R(10+i*5,29-(i%2),4,2,V2S[2])}};
const V2ICA={mortar:'mortar',rail:'rail',scatter:'scatter',bolter:'bolter',las:'las',flamer:'flamer',chain:'chain',fist:'fist',frag:'frag',sun:'sun',mine:'mine',lance:'lance',nuke:'nuke',minigun:'minigun',cutter:'cutter',fab:'fab',warp:'warp',sentry:'sentry',drone:'drone',rope:'rope',grapnel:'w_grapnel',bell:'w_bell',votive:'w_votive',votive_primed:'w_votive',cherub:'p_cherub',hook:'rail'};
function v2IconC(id){const k=id==='miracle'?'mir'+(S.team||0):id;if(V2IC[k])return V2IC[k];let s=v2gun(k)||(V2ICD[k]&&v2art(48,32,V2ICD[k]));if(!s){if(!window.GRIMSPIRE_ART_READY)return null;s=v2icArt(V2ICA[k]||k)||(k==='warp'?v2icArt('teleport'):null)}if(!s)return null;
  // trim, then put it in the middle: small things are doubled so nothing is a speck
  const g0=s.getContext('2d'),d=g0.getImageData(0,0,s.width,s.height).data;let x0=99,y0=99,x1=-1,y1=-1;for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++)if(d[(y*s.width+x)*4+3]>30){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const w=x1-x0+1,h=y1-y0+1,z=w<=23&&h<=15?2:1,c=mk(48,32),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;const X=w*z>48?48-w*z:Math.floor((48-w*z)/2);g.drawImage(s,x0,y0,w,h,X,Math.floor((32-h*z)/2),w*z,h*z);
  // lifted for a small dark tile: the darkest steel comes up, and there's an edge of light along the top
  const im=g.getImageData(0,0,48,32),q=im.data;for(let i=0;i<q.length;i+=4)if(q[i+3]>30){const m=Math.max(q[i],q[i+1],q[i+2]);if(m<150){const f=m<14?1:1.45,a=m<14?0:13;q[i]=Math.min(255,q[i]*f+a);q[i+1]=Math.min(255,q[i+1]*f+a);q[i+2]=Math.min(255,q[i+2]*f+a+3)}}
  const A=(x,y)=>x>=0&&y>=0&&x<48&&y<32&&q[(y*48+x)*4+3]>30,ed=[];for(let y=0;y<32;y++)for(let x=0;x<48;x++)if(!A(x,y)&&(A(x,y+1)||A(x+1,y)||A(x-1,y)||A(x,y-1)))ed.push([x,y,A(x,y+1)&&!A(x,y-1)]);g.putImageData(im,0,0);for(const[x,y,up]of ed){g.fillStyle=up?'rgba(214,224,240,.62)':'rgba(4,5,10,.85)';g.fillRect(x,y,1,1)}
  return V2IC[k]={u:c.toDataURL(),c}}
function v2Icon(id){if(typeof PUNCH!=='undefined'&&PUNCH&&PUNCH.on){const p=punchIcon(id);if(p)return p}let i=null;try{i=v2IconC(id)}catch(e){}return i?`<span class="ico v2i" aria-hidden="true"><img src="${i.u}" alt="" draggable="false"></span>`:null}
// the Moth's lantern: eight short rays that turn very slowly, in steps
function lanternRays(x,y){ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';const r=Math.floor(time*3)*.05;for(let i=0;i<8;i++){const a=r+i*Math.PI/4,L=i%2?15:22;for(let d=7;d<L;d+=2.5){ctx.fillStyle=`rgba(203,188,255,${(.34*(1-(d-6)/(L-5))*(.8+.2*Math.sin(time*5+i))).toFixed(3)})`;const z=1.6-(d/L)*.7;ctx.fillRect(Math.round((Math.cos(a)*d-z/2)*2)/2,Math.round((Math.sin(a)*d-z/2)*2)/2,z,z)}}ctx.restore()}
