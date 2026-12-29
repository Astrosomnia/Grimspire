/* ==== THE MOSAIC AND THE TESSERA (27 Dec, from the 2.4 doc. Jarred: "Hell yeah, approved", "Thought: smaller ones with a single colour as well?")
   Mosaic   floor 4's miniboss (Purge, Hunt or Tide): a stooped stone giant (an Acolyte's shots, from its open hand) with a rose window for a chest, MOSW.n panels,
            rolled from the colours you've lit this climb first. Each panel breaks only to its colour's Feat landed on it, and breaking it lights that
            pane in your Rose. While any panel stands, hits do MOSW.chip of their damage. Down it and every starter takes one more mod for the rest
            of the climb (gtSock)
   Tessera  floors 2 and 3: one of the Risen carries a single panel, and takes MOSW.scratch of every hit until its Feat breaks it (29 Dec, Jarred: "let's call it like 10%. Barely scratches it")
   Only Feats you can do to one body: blue the Long shot, green a shell straight down (a hit is enough here), purple somebody thrown into it (29 Dec, Jarred: it "shouldn't break unless the thing happens"; one of yours will do, but only the Risen earn you a Bowled over), red a melee hit, gold an Amen shell.
   Kill counts (Two at once and the rest) never roll, since you can't kill a panel. The road says it's there. In the sim except the drawing.
   Hooks: gtDmg (mosDmg), roseHurt and roseEvent (mosHit, mosBreak), gtSetup (mosSetup), drawRisen (mosDraw), rzPose (moPose), planGen (mosFits), gtOver (mosPay),
   gtRoutes (mosHow), gtSock. EVERY NUMBER IS IN MOSW. */
var MOSW={n:3,nMany:4,hp:240,h:42,w:8,chip:.15,scratch:.1,floor:4,tess:[2,3],
  hold:.22,holdT:.45,bare:.8,feed:[2,2,150]};// (28 Dec, Jarred: "should Mosaic/Tess not be able to be knocked?") how far a throw carries them while a panel stands (Mosaic, Tessera) and the Mosaic once it's bare, as a share of a Peon-weight 1. h and w: how tall it stands and how much wider than anyone else a hit finds it (px)
const MOS_FEAT={cobalt:'a Long shot',viridian:'a shell from straight above',violet:'somebody thrown into it',ruby:'a melee hit',gold:'an Amen shell'},MOS_C=Object.keys(MOS_FEAT);
function mosRoll(n){const lit=MOS_C.filter(c=>(GT.hue||{})[c]),rest=MOS_C.filter(c=>!lit.includes(c)),out=[];
  const take=L=>{while(L.length&&out.length<n){const i=Math.floor(Math.random()*L.length);out.push(L.splice(i,1)[0])}};take(lit.slice());take(rest.slice());return out}
function mosOk(L){return!!L&&['purge','hunt','tide'].includes(L.type)}
function mosSetup(L){if(!mosOk(L)||!(S.cfg&&S.cfg.gaunt&&GT))return;const fo=GT.foe;
  if(GT.floor===MOSW.floor){const n0=troopers.length;gtMakeFoe('acolyte',false);const o=troopers.length>n0?troopers[troopers.length-1]:null;if(!o)return;
    const k=Object.keys(GT.hue||{}).filter(c=>MOS_C.includes(c)).length>=4?MOSW.nMany:MOSW.n;
    Object.assign(o,{name:'The Mosaic',mosaic:true,mos:mosRoll(k),hp:MOSW.hp,gtMax:MOSW.hp,bh:MOSW.h,bw:MOSW.w,dmgK:.7,heavy:MOSW.hold,light:0});o.mos0=o.mos.slice();mosPlace(o);return}
  if(MOSW.tess.includes(GT.floor)){const o=troopers.find(t=>t.team===fo&&t.alive&&t.gk==='acolyte')||troopers.find(t=>t.team===fo&&t.alive&&t.gk==='peon');if(o){o.mos=mosRoll(1);o.mos0=o.mos.slice();o.tess=true;o.wt0=[o.light,o.heavy];o.light=0;o.heavy=MOSW.holdT;o.name='Tessera'}}}
// room for the size of it: level enough under both hands, and nothing in the way of its head or shoulders
function mosFits(x,y){x=Math.round(x);y=Math.round(y);for(const d of[-17,-9,0,9,17]){let k=-7;while(k<=7&&!(isSolid(x+d,y+1+k)&&!isSolid(x+d,y+k)))k++;if(k>7)return false}
  for(const d of[-15,-8,0,8,15])for(let k=9;k<MOSW.h+4;k+=4)if(isSolid(x+d,y-k))return false;return true}
// it starts on the nearest ground to its place that has that room
function mosPlace(o){if(mosFits(o.x,o.y))return;let b=null,bd=1e9;const T=troopers.filter(t=>t!==o&&t.alive);
  for(let x=50;x<W-50;x+=4)for(let y=60;y<sump-16;y++){if(!isSolid(x,y+1)||isSolid(x,y))continue;const d=Math.hypot(x-o.x,(y-o.y)*1.3);if(d>=bd||!bodyClear(x,y)||wAt(x,y-12)||!mosFits(x,y)||T.some(t=>Math.hypot(t.x-x,t.y-y)<(t.team===GT.me?120:22)))continue;bd=d;b=[x,y]}
  if(!b)return;o.x=b[0];o.y=b[1];const me=T.find(t=>t.team===GT.me);if(me)o.face=me.x<o.x?-1:1;gtOpenUp(o)}
// (29 Dec) the glass goes by the hit you landed (mosRaw), not the scratch that got through: a Long shot needs 10, and 15% of a 40 is 6, so blue, gold and green hardly ever broke
function mosDmg(t,d){if(t)t.mosRaw=t.mos&&t.mos.length&&d>0?d:0;return t&&t.mos&&t.mos.length&&d>0?Math.max(1,Math.round(d*(t.mosaic?MOSW.chip:MOSW.scratch))):d}
// what this hit was, for the panels
function mosHit(t,d,raw){if(!t||!t.mos||!t.mos.length)return;raw=Math.max(raw,t.mosRaw||0);const a=S.active;if(!a||a.team!==GT.me)return;
  if(raw>=10&&roseFar(a,t))mosBreak(t,'cobalt');if(AMK&&raw>=8)mosBreak(t,'gold');if(raw>=12&&PLM)mosBreak(t,'viridian');
  if(['melee','saw'].includes(curW().kind)&&S.team===a.team)mosBreak(t,'ruby')}
/* Purple needs somebody to throw. On a Purge the glass has to come down, so while a purple panel is whole and there's hardly anybody left round it, a Peon rises beside it
   (29 Dec, Jarred: "guys keep spawning that make it possible"). MOSW.feed: with fewer than this many others, every this many of your turns, within this many px of it */
function mosFeed(L){if(L.type!=='purge'||GT.pend.length||GT.myTurns<3||GT.myTurns%MOSW.feed[1])return false;const F=troopers.filter(t=>t.alive&&t.hp>0&&t.team===GT.foe),m=F.find(t=>t.mos&&t.mos.includes('violet'));if(!m||F.length-1>=MOSW.feed[0])return false;
  gtMakeFoe('peon',true);gtShimmer();const o=GT.pend[GT.pend.length-1];if(!o)return false;
  const p=nearGlass(m,troopers.concat(GT.pend.filter(q=>q!==o)));if(p){o.x=p[0];o.y=p[1];o.face=o.x<W/2?1:-1}return true}
function nearGlass(m,T){for(let k=0;k<120;k++){const x=Math.round(m.x+rnd(-1,1)*MOSW.feed[2]);if(x<20||x>W-20||Math.abs(x-m.x)<34)continue;for(let y=Math.max(60,Math.round(m.y)-40);y<Math.min(sump-12,m.y+40);y++)if(isSolid(x,y+1)&&!isSolid(x,y)&&bodyClear(x,y)&&!wAt(x,y-12)&&T.every(o=>!o.alive||Math.hypot(o.x-x,o.y-y)>18))return[x,y]}return null}
function mosBreak(t,c){if(!t||!t.mos)return;const i=t.mos.indexOf(c);if(i<0)return;t.mos.splice(i,1);if(!t.mos.length){if(t.mosaic)t.heavy=MOSW.bare;else if(t.wt0)[t.light,t.heavy]=t.wt0}const a=S.active,ci=RC.indexOf(c),y=t.y-(t.mosaic?23:19);
  if(a&&roseOn(a.team))roseLight(a.team,1,ci,t.x,y,roseSay(t.mosaic?'Panel broken':'Unglazed',1,ci,a.team));
  for(let k=0;k<14;k++)parts.push({k:'spark',x:t.x+rnd(-8,8),y:y+rnd(-10,10),vx:rnd(-140,140),vy:rnd(-160,20),life:rnd(.4,.8),max:.8,c:(PNC[c]||PNC.gold)[3]});
  for(let k=0;k<9;k++)parts.push({k:'debris',x:t.x+rnd(-9,9),y:y+rnd(-9,9),vx:rnd(-90,90),vy:rnd(-150,-20),life:rnd(.6,1.3),max:1.3,s:rnd(1.2,2.8),col:(PNC[c]||PNC.gold)[k%3?0:1]});
  sfx('clink');shake=Math.min(16,shake+3);if(t.mosaic&&!t.mos.length)texts.push({x:t.x,y:t.y-(t.bh||BH)-30,txt:'The Mosaic is bare',life:2,col:'#e6e4de',small:true})}
// (30 Dec, Jarred: "Does killing a Tessera drop a bonus glass?") it does now, in its own colour, if the kill's yours. Nothing if it goes into the sump by itself
function mosKill(t){if(!t.tess||!t.mos0||!t.mos0.length)return;const a=S.active,c=RC.indexOf(t.mos0[0]);roseLight(a.team,1,c,clamp(t.x,20,W-20),Math.min(t.y-19,sump-12),roseSay('Tessera',1,c,a.team))}
function mosPay(){if(troopers.some(t=>t.mosaic&&!t.alive&&t.team===GT.foe))GT.mosWon=1}
function mosHow(r,st){if(!mosOk(r))return;if(st===MOSW.floor)r.how=(r.how||[]).concat(['The Mosaic is here. Each coloured panel breaks only to the Feat of its colour. Down it and every starter takes one more mod.']);
  else if(MOSW.tess.includes(st))r.how=(r.how||[]).concat(['A Tessera is here. You\u2019ll barely scratch it until its panel breaks to the Feat of its colour.'])}
// the light the glass throws, over the figure and the air round it: one soft bloom to a panel, brighter for a beat when one goes
const MOGLOW={};function moGlow(c){if(MOGLOW[c])return MOGLOW[c];const o=MOGLOW[c]=mk(33,33),g=o.getContext('2d'),q=g.createRadialGradient(16.5,16.5,0,16.5,16.5,16),C=(PNC[c]||PNC.gold)[3].join();q.addColorStop(0,`rgba(${C},.5)`);q.addColorStop(.35,`rgba(${C},.2)`);q.addColorStop(1,`rgba(${C},0)`);g.fillStyle=q;g.fillRect(0,0,33,33);return o}
// where panel i sits, in world px from its feet
const moAt=(t,i)=>{if(!t.mosaic)return[t.face*1.4,-19];const n=(t.mos0||t.mos).length,a=(i+.5)/n*6.28319-1.5708;return[t.face*Math.cos(a)*5.4,-22.8+Math.sin(a)*5.4]};
function mosDraw(t){if(!t||!t.mos||!t.alive||t.podded||t.gin<1||t.down>0||(t.air&&t.knocked))return;const M=t.mos0||t.mos;ctx.save();ctx.globalCompositeOperation='lighter';
  M.forEach((c,i)=>{if(!t.mos.includes(c))return;const[x,y]=moAt(t,i),r=(t.mosaic?13:15)+Math.sin(time*1.6+i*2+t.x)*.8;ctx.globalAlpha=.2+.06*Math.sin(time*1.6+i*2);ctx.drawImage(moGlow(c),t.x+x-r,t.y+1+y-r,r*2,r*2)});ctx.restore()}
function mosLight(L,t){if(!t.mos)return false;const M=t.mos0||t.mos,n=t.mos.length;M.forEach((c,i)=>{if(!t.mos.includes(c))return;const[x,y]=moAt(t,i);L.push({x:t.x+x*2.2,y:t.y+y,r:t.mosaic?50:46,c:(PNC[c]||PNC.gold)[3],i:(t.mosaic?.12:.2)+Math.sin(time*1.6+i*2)*.03,h:.03})});
  if(!n)L.push({x:t.x,y:t.y-(t.mosaic?23:19),r:52,c:RISEN.rgb,i:.3+Math.sin(time*5+t.x)*.06,h:.04});return true}
/* #mosaic or #tessera in the address (test build, 27 Dec, Jarred: "Is there a way to direct test him?"): a new climb starts on the floor it's on,
   as a Purge. #mosaic also hands the squad the 'kin' build (Slams, rides, bells) so its Feats are in reach. Off the sim: it only sets the plan */
function mosJump(){const m=/(?:^#|&)(mosaic|tessera)\b/.exec(location.hash);if(!m||!GT||GT.test||GT.jumped||GT.floor!==1||GT.roster)return;GT.jumped=1;
  const f=m[1]==='mosaic'?MOSW.floor:MOSW.tess[0];GT.floor=f;for(let i=1;i<f;i++)GT.plan[i]=GT.plan[i]||gtRoute(i+1,'purge','mod');GT.plan[f-1]=gtRoute(f,'purge','mod');
  if(m[1]==='mosaic'){const B=GT_BUILDS.kin;GT.mods=JSON.parse(JSON.stringify(B.mods));for(const st of['mortar','frag','rail'])GT.mods[st]=GT.mods[st]||[];GT.docs=B.docs.slice();for(const id in B.inv)gtAdd(id,B.inv[id])}}
/* ==== HOW THEY LOOK ==== (28 Dec, from Jarred's concept: "Reckon you can get somewhere like this ... IMO mosaic is maybe a bit big")
   Puppets like the rest of the Risen (risen.js), one art pixel to one. Grey stone and a sad mask; the only colour is the glass, and it's drawn from t.mos,
   so a panel that breaks goes dark and jagged where it was. Under the last of it is the ember every Risen burns with, out in the open.
   Neither carries a gun: on its turn it lifts a hand along its aim, and the shot leaves the palm (MOSHAND, read by grip.js). */
const MOSHAND={mosaic:[26,-55,42],tessera:[9,-43,33]};// shoulder x, y and reach in art px, facing right
const MOI={};{const add=(k,L)=>{MOI[k]=L.map((_,i)=>RZQ.pal.length+i);RZQ.pal.push(...L)};
  add('stone',['#2b2d35','#565a64','#90939b','#cfcfcf']);add('dark',['#14161c','#2a2d36','#494d58','#747984']);add('mask',['#77757a','#aaa6a5','#d6d1cb','#f7f2ea']);add('oak',['#25211d','#453e36','#6a6055','#8d8374']);add('linen',['#33323a','#5d5b63','#8a878a','#bcb8b4']);RZQ.lit=RZQ.pal.length;// from here on nothing dims them
  add('eye',['#ffffff']);
  // each colour: dead glass, lead, deep, bright, hot
  // The grade keeps a pixel's colour only if its strongest channel is over about .8, then multiplies everything by 1.6. So: that channel at .8 or more, the
  // others low, and nothing in between (28 Dec, Jarred: "clear and bright". The old lead was a dark blue or red that fell under the bar and came out as grit)
  add('cobalt',['#0a1690','#08148e','#0016cc','#1446e6','#5488ff']);add('viridian',['#067a3c','#007c38','#00cc2c','#10d84e','#74f094']);add('violet',['#460a92','#42088e','#4c08d0','#6a20e8','#8c5cff']);
  add('ruby',['#8c060c','#8e060a','#cc0408','#e81612','#ff5a48']);add('gold',['#7a6a06','#86740a','#cdb414','#f2da2c','#fff28a'])}
RZQ.big.mosaic={W:146,H:122,OX:62,OY:110,low:9};RZQ.big.tessera={W:124,H:100,OX:54,OY:92};
// a limb in vertebrae
function moBone(ax,ay,ra,bx,by,rb,M,n){const dx=bx-ax,dy=by-ay;rzLimb(ax,ay,ra-1.4,bx,by,rb-1.4,[1,1,1,M[0]]);for(let i=0;i<n;i++){const u=(i+.2)/n,v=(i+.8)/n,r=ra+(rb-ra)*(i+.5)/n;rzLimb(ax+dx*u,ay+dy*u,r,ax+dx*v,ay+dy*v,r-.3,M,1)}}
// glass in lead: what shade is this pixel of a pane? Big panes, black lead one pixel wide, each pane one flat tone with the light caught along its top
function moPane(x,y,L,rim,cs=6,lead=0){const gi=Math.floor(x/cs),gj=Math.floor(y/cs);let a=99,b=99,h=0,sx=0,sy=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const I=gi+i,J=gj+j,X=(I+.5+(v2h(I*7+3,J*13+5)-.5)*.6)*cs,Y=(J+.5+(v2h(J*11+1,I*5+9)-.5)*.6)*cs,d=Math.hypot(x-X,y-Y);if(d<a){b=a;a=d;h=v2h(I+31,J+17);sx=X;sy=Y}else if(d<b)b=d}
  if(b-a<(lead||.62))return 1;const up=(x-sx)*.4+(y-sy);return up<-cs*.24?(h>.35?L[4]:L[3]):h>.42?L[3]:L[2]}
// the state of the glass: one entry a panel, its colour and whether it still stands
const mosGlass=t=>(t.mos0||t.mos).map(c=>c+(t.mos.includes(c)?'':'-')).join();
function moWindow(cx,cy,R,m){const P=m.split(','),n=P.length,whole=P.filter(c=>c.slice(-1)!=='-').length,D=MOI.dark,S=MOI.stone,A=6.28319/n;
  const sec=(x,y)=>{let a=Math.atan2(y,x)+1.5708;a=((a%6.28319)+6.28319)%6.28319;const k=Math.floor(a/A)%n,q=a-k*A,d=Math.hypot(x,y),e=Math.min(q,A-q);return[k,e<1.5708?d*Math.sin(e):d,d]};
  rzPart(()=>{for(let y=-R-5;y<=R+5;y++)for(let x=-R-5;x<=R+5;x++){const d=Math.hypot(x,y);if(d>R+4.4)continue;const t=(-x*.3-y*.9)/R;rzp(cx+x,cy+y,d>R+3.4?D[t>.2?3:1]:d>R+1?(t>.55?S[2]:t>-.1?S[1]:S[0]):1)}});
  // what's behind the glass: a spine, ribs, and once there's no glass left the ember
  rzPart(()=>{for(let k=-11;k<=9;k+=5)for(let x=-R+2;x<=R-2;x++){const y=k+x*x/R*.34,d=Math.hypot(x,y);if(d<R-1)rzp(cx+x,cy+y,Math.abs(x)<R*.55?S[1]:S[0]);if(d<R-2&&Math.abs(x)<R*.5)rzp(cx+x,cy+y+1,S[0])}for(let y=-R+2;y<=R-2;y++){rzp(cx-1,cy+y,S[1]);rzp(cx,cy+y,y%3?S[1]:S[0])}},0);
  if(!whole)rzPart(()=>{rzBlob(cx+.5,cy-1,5.4,6.2,0,[34,34,35,36]);rzBlob(cx,cy-2,2.2,2.6,0,[36,36,36,37])});
  rzPart(()=>{for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const[k,e,d]=sec(x,y);if(d>R+.4)continue;const c=P[k],off=c.slice(-1)==='-',L=MOI[off?c.slice(0,-1):c];
      if(e<1.7){if(!off||!P[(k+1)%n].endsWith('-')||whole)rzp(cx+x,cy+y,e<.9?S[1]:S[0]);else if(d>R-5)rzp(cx+x,cy+y,S[0]);continue}
      const rim=Math.min(R-d,e-1.7);if(!off){rzp(cx+x,cy+y,moPane(x+40,y+40,L,rim,10,.5));continue}
      const j=Math.floor((Math.atan2(y,x)+4)*3.2),h=v2h(j,k+3)*4.6;if(R-d<h)rzp(cx+x,cy+y,R-d<h-1.4?L[0]:L[1])}},0);
  if(whole)rzPart(()=>{rzBlob(cx,cy,3.6,3.6,0,S);rzp(cx-1,cy-2,MOI.mask[2])})}
// an empty hand on the stone, fingers spread
function moPalm(x,y,gy,r,sp,M){rzPart(()=>{for(const o of[-2,-1,0,1,2]){const kx=x+o*sp*.8,ky=y+(gy-y)*.42-(2-Math.abs(o))*.5;rzLimb(x+o*1.1,y,r*.62,kx,ky,r*.62,M,1);rzLimb(kx,ky,r*.6,x+o*sp*1.18,gy-1,r*.4,M)}});rzPart(()=>rzBlob(x,y-1,r*1.15,r,0,M))}
// a hand held out along an angle, lit in the palm
function moCast(x,y,a,len,r,M){const at=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v];
  rzPart(()=>{for(const q of[-1.05,-.55,.5,1]){const k=[x+Math.cos(a+q)*len*.6,y+Math.sin(a+q)*len*.6],e=at(len*(.95+.1*Math.abs(q)),Math.sin(q)*len*.62);rzLimb(x,y,r*.6,k[0],k[1],r*.55,M,1);rzLimb(k[0],k[1],r*.55,e[0],e[1],r*.34,M)}});
  rzPart(()=>rzBlob(x,y,r,r,0,M));rzPart(()=>{const p=at(len*.62,0);rzBlob(p[0],p[1],2.6,2.6,0,[35,35,36,37]);rzp(p[0],p[1],37);rzp(p[0]+1,p[1],37)},0)}
/* THE MASK ---- one face for every one of them (28 Dec, Jarred: "Can you put the mask on everyone, unify this idea"). A death mask off one mould:
   a high bare brow, a pointed chin, no mouth, two sockets set low that slope down and away. k is its size: .72 on an Acolyte, 1.1 on the Mosaic */
function moMask(X,Y,k,fl){const M=MOI.mask;rzPart(()=>rzPoly([[-6.4,-4],[-5.6,-8.4],[-2.8,-11.4],[1.4,-12],[5,-10.4],[7,-6.6],[7,-1],[5.8,4],[4,8.6],[2,12.6],[0,10],[-3,5.4],[-5.6,1]].map(q=>[X+q[0]*k,Y+q[1]*k]),(x,y)=>{const u=(x-X)/k,v=(y-Y)/k;return u<-4.4||v>3&&u<-1.4?M[0]:v>5&&u<1?M[1]:u>5.2&&v>-6?M[1]:v<-7&&u>-3&&u<4?M[3]:u>-1&&u<2.4&&v<0?M[3]:M[2]}));
  rzPart(()=>{X=Math.round(X);Y=Math.round(Y);
    const E=k>1?['...x','.xxx','xxxx','xxWx','xxx.','x...']:k>.84?['..xx','.xxx','xWx.','xx..']:['.xx','xWx','xx.'],w=E[0].length,y0=Y+Math.round((k>1?-.4:0)),e=(x,o)=>E.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='.')rzp(x+o*(w-1-i),y0+j,q==='W'&&!fl?MOI.eye[0]:1)}));
    e(X-1,-1);e(X+(k>1?3:2),1);
    // the seam down its brow, and where it has cracked
    for(let v=-11;v<-4;v+=1/k)rzp(X+.6*k,Y+v*k,M[1]);if(k>.8)for(const[a,b]of[[3,-9],[3.6,-7.6],[3,-6.2],[4,-5]])rzp(X+a*k,Y+b*k,M[0])},0)}
const moMix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
/* pose p, over what risen.js gives: m the glass, u 0..3 how far the hand is up, g its angle, k kicked by a shot, l and r how far down each hand has to reach for the ground */
RZA.mosaic=p=>{const w=p.f!=null,c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,air=p.a==='air',fl=p.a==='flinch',S=MOI.stone,D=MOI.dark,by=w?-Math.abs(s)*1.6:p.b*.8,ln=(w?1:0)-(fl?3:0),q=air?p.i*1.57:0;
  const cx=ln,cy=-43+by,sh=[[-26+ln,-55+by],[MOSHAND.mosaic[0]+ln*.5,MOSHAND.mosaic[1]+by]];
  const leg=(hx,ax,ay,M)=>{const k=rzIK(hx,-25+by,ax,ay-5,14,13.5,-1);rzPart(()=>moBone(hx,-25+by,5.8,k[0],k[1],4.8,M,2));rzPart(()=>moBone(k[0],k[1],4.6,k[2],k[3],3.8,M,3));rzPart(()=>rzBlob(k[0]+.6,k[1],4.8,5,0,M));
    rzPart(()=>{rzPoly([[ax-5,ay],[ax-5,ay-5],[ax-1,ay-7],[ax+4,ay-5],[ax+10,ay-3],[ax+13,ay-1],[ax+13,ay]],(x,y)=>y<ay-4?M[3]:y<ay-2?M[2]:M[1]);rzr(ax+3,ay-3,1,3,1);rzr(ax+8,ay-2,1,2,1)})};
  leg(-15+ln*.5,-21-c*5,air?-6-Math.sin(q)*4:-Math.max(0,s)*4,S);leg(13+ln*.5,7+c*5,air?-4+Math.sin(q)*4:-Math.max(0,-s)*4,S);
  // the bulk behind the window, and what's left of its robe
  rzPart(()=>{rzBlob(cx-1,cy+1,25,23,0,D);rzBlob(cx-7,cy-17,21,13,-.12,D);rzBlob(cx+12,cy-14,15,12,.2,D)});
  rzPart(()=>{for(const[x,y,n]of[[-25,-36,15],[-21,-26,13],[-5,-19,6],[17,-21,6]]){const z=Math.sin(p.b*1.3+(p.f||0)+x)*.9;rzPoly([[cx+x,y+by],[cx+x+5,y+by],[cx+x+3+z,y+n+by],[cx+x+1+z,y+n+by]],D[1])}});
  moWindow(cx,cy,17,p.m);
  // arms: one always on the ground, one that lifts
  const G=[[-34-c*7+ln*.4,-13+(p.l||0)-Math.max(0,-s)*6],[35+c*7+ln*.4,-13+(p.r||0)-Math.max(0,s)*6]];if(air){G[0]=[-38+Math.cos(q)*8,-50+Math.sin(q)*14];G[1]=[40+Math.sin(q)*7,-52+Math.cos(q)*14]}if(fl)G[1]=[36,-18];
  const arm=(i,H,sd)=>{const k=rzIK(sh[i][0],sh[i][1],H[0],H[1],24,24,sd);rzPart(()=>moBone(sh[i][0],sh[i][1],5.6,k[0],k[1],4.6,S,4));rzPart(()=>moBone(k[0],k[1],4.6,k[2],k[3],3.8,S,4));return k};
  {const k=arm(0,G[0],1);if(air)moCast(k[2],k[3],Math.atan2(k[3]-k[1],k[2]-k[0]),10,3.6,S);else moPalm(k[2],k[3],Math.min(0,(p.l||0)-Math.max(0,-s)*6),3.6,4.2,S)}
  const u=(p.u||0)/3,a=p.g||0,rc=MOSHAND.mosaic[2]-7-(p.k?6:0),T=[sh[1][0]+Math.cos(a)*rc,sh[1][1]+Math.sin(a)*rc],H=moMix(G[1],T,u),k1=arm(1,H,p.u>1?1:-1);
  if(u<.5&&!air)moPalm(k1[2],k1[3],u?k1[3]+12:Math.min(0,(p.r||0)-Math.max(0,s)*6),3.6,4.2,S);else moCast(k1[2],k1[3],air||u<1?Math.atan2(k1[3]-k1[1],k1[2]-k1[0]):a,11,3.8,S);
  // shoulders like broken vaulting: a springing course at the foot, ribs up to a boss, dark between them. They lean out, so the window stays clear
  const vault=(x,y,rx,ry,d,n)=>{const C=Math.cos(d*.4),Z=Math.sin(d*.4);rzPart(()=>{for(let j=-ry-8;j<=12;j++)for(let i=-rx-5;i<=rx+5;i++){const a=i*C+j*Z,b=-i*Z+j*C,e=(a/rx)**2+(b/ry)**2;if(b<=0?e>1:b>4.4||Math.abs(a)>rx+1.6-Math.max(0,b-2.4)*.8)continue;
      const lt=-(i*.35)-j*.8;let v;if(b>0)v=b<1.5?S[3]:b<3?S[2]:S[0];else{const h=Math.max(.05,1-(b/ry)**2),g=a/(rx*Math.sqrt(h)),r=(((g+1)*n/2)%1+1)%1,B=-b/ry,rib=r<.24||r>.8||e>.8&&B>.3;
        const arch=!rib&&B<.62-Math.abs(r-.52)*.7&&B>.1,sh=(i*-.4-j)/ry;v=arch?(r>.66?S[0]:1):rib?(sh>.75?S[3]:sh>.25?S[2]:S[1]):(sh>.8?S[2]:S[1])}rzp(x+i,y+j,v)}})};
  vault(-26+ln,-57+by,15,16,-1,4);vault(27+ln,-57+by,12,13,1,3);
  // the neck, folded into a cowl, and the mask hung on the front of it
  const X=9+ln*1.4,Y=-67+by*1.2+(fl?-2:0);// bowed over the glass
  rzPart(()=>{rzBlob(X-7,Y+1,13,12.5,.1,D);rzBlob(X,Y-.5,10.6,14,0,D);for(const o of[0,3.4,6.8])for(let a=2.1;a<4.3;a+=.05)rzp(X-4+Math.cos(a)*(9+o*.4)-o*.2,Y+1+Math.sin(a)*(11-o),D[0])});
  moMask(X+1,Y+1,1.1,fl)};
RZA.tessera=p=>{const w=p.f!=null,run=p.a==='run',c=w?Math.cos(p.f):0,s=w?Math.sin(p.f):0,air=p.a==='air',fl=p.a==='flinch',wind=p.a==='wind',cl=p.a==='claw'?p.i:-1,up=p.a==='climb',haul=p.a==='haul',S=MOI.dark,M=[MOI.dark[1],MOI.dark[2],MOI.stone[1],MOI.stone[2]],far=[MOI.dark[0],MOI.dark[1],MOI.dark[2],MOI.dark[3]],q=air?p.i*1.57:0,
    by=w?-Math.abs(s)*1.8:p.b*.8,L=(run?6:w?2:0)-(fl?5:0)-(wind?5:0)+(cl>=0?5:0),hx=-3,hy=-24+by,sx=1+L,sy=-46+by;
  let fN=w?[-9+c*10,-Math.max(0,-s)*6]:[-15,0],fF=w?[4-c*10,-Math.max(0,s)*6]:[8,0];if(air){fN=[-13+Math.cos(q)*6,-4+Math.sin(q)*4];fF=[10+Math.sin(q)*6,-3+Math.cos(q)*4]}
  let hN=[-24+(p.b||0)*.6,-19],hF=[25-(p.b||0)*.6,-19];if(w){hN=[-20-c*9,-20-Math.abs(s)*2];hF=[22+c*8,-20]}if(run){hN=[14-c*8,-26+s*6];hF=[27+c*5,-30-s*5]}if(wind){hN=[-20,-62];hF=[-6,-68]}if(cl===0){hN=[22,-58];hF=[27,-50]}if(cl===1){hN=[31,-34];hF=[29,-26]}if(cl===2){hN=[24,-14];hF=[20,-12]}
  if(air){hN=[-22+Math.cos(q)*8,-50+Math.sin(q)*12];hF=[24+Math.sin(q)*7,-54+Math.cos(q)*12]}if(fl){hN=[-16,-28];hF=[20,-46]}if(haul||up){const z=up?((p.i/8)%1)*14:0;hN=[15,-60+z];hF=[17,-48-z];if(haul){hN=[17,-3];hF=[-14,-3]}}
  const leg=(x,F,Q)=>{const k=rzIK(x,hy,F[0],F[1]-4,13,13,-1);rzPart(()=>moBone(x,hy,3.8,k[0],k[1],2.8,Q,2));rzPart(()=>moBone(k[0],k[1],2.8,k[2],k[3],2.1,Q,3));rzPart(()=>rzBlob(k[0]+.4,k[1],2.8,2.8,0,Q));rzPart(()=>rzPoly([[F[0]-3,F[1]],[F[0]-3,F[1]-4],[F[0]+1,F[1]-5],[F[0]+7,F[1]-2],[F[0]+9,F[1]]],(x,y)=>y<F[1]-3?Q[3]:y<F[1]-1?Q[2]:Q[1]))};
  const claw=(k,Q)=>{const a=Math.atan2(k[3]-k[1],k[2]-k[0])*.55+.55*(cl>=0||run?.6:1.1);rzPart(()=>{for(const o of[-.75,-.25,.25,.7]){const A=a+o,m=[k[2]+Math.cos(A)*5,k[3]+Math.sin(A)*5],B=A+(k[2]<0?-.5:.6);rzLimb(k[2],k[3],1.5,m[0],m[1],1.2,Q,1);rzLimb(m[0],m[1],1.1,m[0]+Math.cos(B)*5,m[1]+Math.sin(B)*5,.5,Q)}});rzPart(()=>rzBlob(k[2],k[3],2.4,2.4,0,Q))};
  const arm=(x,y,H,sd,Q)=>{const k=rzIK(x,y,H[0],H[1],18,18,sd);rzPart(()=>moBone(x,y,3.2,k[0],k[1],2.3,Q,3));rzPart(()=>moBone(k[0],k[1],2.4,k[2],k[3],1.8,Q,3));return k};
  // cables off the back of its skull
  const X=13+L*1.2+(up?2:0),Y=-51+by*1.2+(fl?-3:0),z=Math.sin(p.b*1.4+(p.f||0))*1.6;
  rzPart(()=>{for(const[x,y,mx,my,r]of[[-19,-3,-13,-17,1.3],[-21,7,-18,-9,1.2],[-13,-9,-10,-19,1.2],[-23,14,-20,1,1]]){let px=X-3,py=Y-6;for(let i=1;i<=10;i++){const u=i/10,v=1-u,nx=v*v*(X-3)+2*v*u*(X+mx-(run?5:0))+u*u*(X+x-(run?7:0)+z),ny=v*v*(Y-6)+2*v*u*(Y+my)+u*u*(Y+y+z*.6);rzLimb(px,py,r,nx,ny,r,[S[0],S[1],S[2],S[2]],1);px=nx;py=ny}}});
  leg(hx+7,fF,far);
  {const u=(p.u||0)/3,a=p.g||0,rc=MOSHAND.tessera[2]-7-(p.k?5:0),A=[MOSHAND.tessera[0]+L*.6,MOSHAND.tessera[1]+by];if(p.u){const H=moMix(hF,[A[0]+Math.cos(a)*rc,A[1]+Math.sin(a)*rc],u),k=arm(A[0],A[1],H,p.u>1?1:-1,M);moCast(k[2],k[3],u<1?Math.atan2(k[3]-k[1],k[2]-k[0]):a,9,2.6,M)}else claw(arm(A[0],A[1],hF,-1,far),far)}
  leg(hx-4,fN,M);
  // a starved trunk folded round the shard, with rags
  rzPart(()=>{for(const[x,y,n]of[[-9,3,13],[-3,3,9],[5,2,11]])rzPoly([[hx+x,hy+y-5],[hx+x+5,hy+y-5],[hx+x+2-c*2+z*.4,hy+y+n],[hx+x+1-c*2+z*.4,hy+y+n]],S[1])});
  rzPart(()=>{rzLimb(hx,hy-1,6,sx,sy+4,9.6,S,1);rzBlob(sx-3,sy,9.5,6.5,-.35,S);for(let i=0;i<4;i++)rzLine(hx-5+i*1.4+L*.2*i,hy-5-i*5,hx-1+i*1.4+L*.2*i,hy-4-i*5,S[0])});
  // the shard
  {const off=p.m.slice(-1)==='-',C=MOI[off?p.m.slice(0,-1):p.m],gx=2+L*.75,gy=-35+by,W0=8.4,H0=12.6;
    rzPart(()=>{for(let y=-14;y<=14;y++)for(let x=-10;x<=10;x++){const e=1-Math.abs(x)/W0-Math.abs(y+(y<0?0:0))/H0*(y<0?1.12:1);if(e<-.08)continue;const rim=e*6;
      if(!off)rzp(gx+x,gy+y,rim<.55?C[2]:Math.abs(x)/3.1+Math.abs(y+1.5)/5<1?C[4]:y<-1.5?(x<0?C[4]:C[3]):x<0?C[3]:C[2]);else{const h=v2h(Math.floor((Math.atan2(y,x)+4)*2.4),5)*3.2;rzp(gx+x,gy+y,rim<h?(rim<h-1.1?C[0]:C[1]):y%4===0?S[2]:1)}}},1);
    if(off)rzPart(()=>{rzBlob(gx,gy-1,3.2,3.8,0,[34,34,35,36]);rzBlob(gx,gy-1.6,1.4,1.8,0,[36,36,36,37])});
    else rzPart(()=>{rzp(gx-1,gy-4,MOI.eye[0]);rzp(gx-1,gy-3,MOI.eye[0]);rzp(gx-2,gy-3,MOI.eye[0])},0)}
  // near arm and its bare shoulder
  {const k=arm(sx-9,sy+1,hN,hN[0]<0?1:-1,M);claw(k,M);rzPart(()=>rzBlob(sx-8,sy,4.8,4.2,-.3,[M[0],M[1],M[2],M[3]]))}
  // neck, skull, mask
  rzPart(()=>{rzLimb(sx+3,sy+1,3.4,X-3,Y+2,3.2,S);rzBlob(X-3,Y-2,8,9,.25,S)});moMask(X+1.5,Y+1,.94,fl)};
// what risen.js's pose doesn't know: the glass, the lifted hand, and where the ground is under each hand
const rzKind=t=>t.mosaic?'mosaic':t.tess&&t.mos?'tessera':t.gk;
function moPose(t,v,P){P.m=mosGlass(t);const act=t===S.active&&t.gk==='acolyte'&&S.phase!=='event',dt=FRAME_DT||.016;v.up3=clamp((v.up3||0)+(act?dt*5:-dt*4),0,1);if(P.a)return;const to=act?clamp(t.aim??0,-1.5,1.45):v.aim;v.aim+=(to-v.aim)*(1-Math.exp(-dt*30));
  const u=Math.round(v.up3*3);if(u){P.b=0;P.u=u;P.g=Math.round(v.aim*(u===3?10:4))/(u===3?10:4);const r=RECOIL.get(t);if(u===3&&r!==undefined&&time-r>=0&&time-r<.16)P.k=1}
  if(t.mosaic&&P.f==null){const at=x=>{x=Math.round(t.x+t.face*x*PX);for(let k=-6;k<=6;k++)if(isSolid(x,t.y+1+k)&&!isSolid(x,t.y+k))return Math.round(k/PX/3)*3;return isSolid(x,t.y-6)?-12:9};const l=at(-34),r=at(35);if(l)P.l=l;if(r&&u<2)P.r=r}}
