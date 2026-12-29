/* ==== THE COLLECTION (30 Dec, Jarred: "We talked about a level where Peons were stealing glass, and you had to stop them, so it wasn't gain glass from fight, it was retain glass and keep
   what you saved. It was a different kind of level, and felt a bit like a bonus level with only upsides")
   Baskets of glass stand about the place and Delvers come up out of the ground for them, a few at a time. They don't fight you, or even look at you. One reaches a basket as they
   rush, takes it on its back, and CLW.lug rushes later it digs out of sight and that glass is gone. Kill it, or throw it hard, and it drops the basket where it stood. Anybody drowned with
   one takes it down with them. When the last of them is dealt with the floor's over, and you're paid for whatever's still here. That's all the floor pays, and they can't hurt you.
   On the roads from floor 2, once a climb at most, never under an omen.
     GT.hoard    the baskets: x, y, by who's carrying it, gone
     t.thief     a Delver here for the glass. t.load its basket, t.lug how many rushes it's had it, t.hx, t.hy the hole it came out of
   Hooks in index.html: gtSetup (clSetup), gtMakeFoe and gtShimmer (clSpot: where they come up), gtPrey (clGoal), gtRushStart and gtRush (clAfter, once they've all moved), gtTurn (clWave),
   shove and killTrooper (clDrop), runDrown, winCheck and gtWon (clDone), gtOver (clPay), simStep (clTick), the crates' drawing and lights. EVERY NUMBER IS IN CLW. */
var CLW={heaps:6,worth:4,send:[3,2,2,3],lug:2,near:[.9,2],drop:170,idle:2,last:16,gap:84,p:.5};
GT_FIGHTS.collect={type:'collect',name:'The Collection',foes:()=>Array(CLW.send[0]).fill('peon'),sub:'The Collection. They\u2019re here for the glass',
  how:['Delvers have come for the glass. Stop them, and keep whatever\u2019s left.',CLW.heaps+' baskets, '+CLW.worth+' glass in each. They don\u2019t fight back.']};
WAY.FIGHT.collect=[196,150,60];GT_RNAME.collect='The Collection';if(typeof TALEND!=='undefined'&&TALEND.road)TALEND.road.collect='the Collection';
WAY.REW.glass=[255,214,130];WAY.PAYS.glass=`Up to ${CLW.heaps*CLW.worth} glass, and nothing else.`;WAY.MARK.glass=['...#...','..#.#..','..#.##.','.#..#.#','.#..#.#','..#.##.','...#...'];
WAY.SYM.collect=(c,x,y,r)=>{c.beginPath();c.moveTo(x-r*.62,y+r*.02);c.lineTo(x-r*.4,y+r*.62);c.lineTo(x+r*.4,y+r*.62);c.lineTo(x+r*.62,y+r*.02);c.closePath();c.stroke();for(const[a,b,h]of[[-.34,-.08,.42],[.02,-.08,.66],[.36,-.08,.36]]){c.beginPath();c.moveTo(x+r*(a-.15),y+r*b);c.lineTo(x+r*a,y+r*(b-h));c.lineTo(x+r*(a+.15),y+r*b);c.stroke()}};
const clOn=()=>!!(S.cfg&&S.cfg.gaunt&&GT&&GT.plan&&!S.esc&&gtL()&&gtL().type==='collect');
const clLoose=()=>(GT.hoard||[]).filter(h=>!h.gone&&!h.by),clLeft=()=>(GT.hoard||[]).filter(h=>!h.gone);
const clOffer=st=>st>=2&&!(GT.plan||[]).some(r=>r&&r.type==='collect')&&!GT.knell&&Math.random()<CLW.p;
/* ---- setting out ---- six baskets as far from each other as they'll go, on footing in the open */
function clSetup(){GT.hoard=[];const flat=(x,y)=>[-14,-8,8,14].every(d=>{let k=-7;while(k<=7&&!(isSolid(x+d,y+k+1)&&!isSolid(x+d,y+k)))k++;return k<=7}),S0=tplStands(34,W-34,60,Math.round(sump)-30,false),F0=S0.filter(p=>flat(p[0],p[1])),L=F0.length>=CLW.heaps*3?F0:S0,mine=troopers.filter(t=>t.team===GT.me&&t.alive);if(!L.length)return;
  for(let i=0;i<CLW.heaps;i++){let b=null,bd=-1;for(let k=0;k<40;k++){const p=L[Math.random()*L.length|0],d=Math.min(...GT.hoard.map(h=>Math.hypot(h.x-p[0],h.y-p[1])),...mine.map(t=>Math.hypot(t.x-p[0],t.y-p[1])*2),420);if(d>bd){bd=d;b=p}}
    if(b&&(bd>=CLW.gap||i<3))GT.hoard.push({x:b[0],y:b[1],vy:0,by:null,alive:true,hp:1,s:i})}GT.hoard0=GT.hoard.length}
// where one comes up: a short run from a basket nobody's after, and not on top of anybody
function clSpot(o,busy){const T=clLoose();if(!T.length)return null;const M=gtNavBuild();gtNavFrom(M,true,T);const L=M.N.filter(n=>n.d>=CLW.near[0]&&n.d<=CLW.near[1]&&n.y<sump-34&&n.x>30&&n.x<W-30&&!busy.some(t=>t!==o&&t.alive&&Math.hypot(t.x-n.x,t.y-n.y)<(t.team===GT.me?64:26)));
  if(!L.length)return null;const n=L[Math.random()*L.length|0];o.hx=n.x;o.hy=n.y;return[n.x,n.y]}
// each of your turns, whoever's next out of the ground
function clWave(){const n=CLW.send[GT.myTurns-1]||0;if(GT.myTurns<2||!n||!clLoose().length)return false;for(let i=0;i<n;i++)gtMakeFoe('peon',true);gtShimmer();return true}
/* ---- what they're after ---- the nearest basket nobody else has spoken for, or home with the one they've got */
function clGoal(p){if(p.load)return{x:p.hx??p.x,y:p.hy??p.y,alive:true,hp:1};const L=clLoose();if(p.want&&L.includes(p.want))return p.want;const said=troopers.filter(t=>t!==p&&t.alive&&t.hp>0&&t.thief&&!t.load&&t.want).map(t=>t.want),d=h=>Math.abs(h.x-p.x)+1.3*Math.abs(h.y-p.y),free=L.filter(h=>!said.includes(h)),b=(free.length?free:L).sort((a,b)=>d(a)-d(b))[0]||null;p.want=b;return b}
// once they've all moved
function clAfter(){for(const p of troopers){if(!p.thief||!p.alive||p.hp<=0||p.gin<1||p.gtNew===S.turnN)continue;if(GT.myTurns>=CLW.last){clGone(p);continue}/* one that's got itself stuck can't keep you here all night */if(p.air||p.wet){if((p.idle=(p.idle||0)+1)>=CLW.idle)clBurrow(p);continue}
    if(p.load){if(++p.lug>=CLW.lug)clGone(p);continue}
    const h=clLoose().filter(h=>Math.abs(h.x-p.x)<30&&Math.abs(h.y-p.y)<26).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(h){h.by=p;h.alive=false;p.load=h;p.lug=0;p.idle=0;texts.push({x:p.x,y:p.y-54,txt:'Got one',life:1.6,col:'#ffd98a',small:true});pnClink()}
    else if(!clLoose().length)clGone(p);else if((p.idle=(p.idle||0)+1)>=CLW.idle)clBurrow(p)}}
/* (30 Dec, Jarred: "if you do nothing in collection, you should end up with nothing") one that can't get to a basket doesn't give up on it. It digs down, and comes up beside one */
function clBurrow(p){const L=clLoose().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)),said=troopers.filter(t=>t!==p&&t.alive&&t.thief&&!t.load).map(t=>t.want),h=L.find(h=>!said.includes(h))||L[0];if(!h){if(p.load)return;clGone(p);return}
  let at=[h.x,h.y];for(const d of[20,-20,26,-26,14,-14,8,-8]){let y=Math.round(h.y)-10;while(y<h.y+12&&!(isSolid(h.x+d,y+1)&&!isSolid(h.x+d,y)))y++;if(y<h.y+12&&bodyClear(h.x+d,y)){at=[h.x+d,y];break}}
  risenGhost(p,true);for(let i=0;i<10;i++)debris(p.x,p.y-4,.8);risenSfx('splinter');Object.assign(p,{x:at[0],y:at[1],vx:0,vy:0,air:false,wet:false,skid:false,knocked:false,idle:0,want:h,hx:at[0],hy:at[1]});for(let i=0;i<10;i++)debris(p.x,p.y-4,.8);texts.push({x:p.x,y:p.y-54,txt:'Dug its way round',life:1.8,col:'#ffd98a',small:true})}
// down it goes, with or without
function clGone(p){const h=p.load;risenGhost(p,true);for(let i=0;i<16;i++)debris(p.x,p.y-4,.8);risenSfx('splinter');p.load=null;p.alive=false;p.hp=0;p.kc=1;p.moving=false;if(!h)return;h.gone=1;h.by=null;GT.took=(GT.took||0)+1;
  texts.push({x:p.x,y:p.y-50,txt:'Gone, with '+CLW.worth+' glass',life:2.4,col:'#ff786a',small:true});sfx('gloomp')}
function clDrop(p){const h=p.load;if(!h)return;p.load=null;p.lug=0;p.want=null;h.by=null;h.alive=true;h.vy=-90;h.x=clamp(p.x,8,W-8);h.y=Math.min(p.y-6,sump-4);if(p.y>=sump-2){clLost(h);return}pnClink();texts.push({x:h.x,y:h.y-34,txt:'Saved',life:1.5,col:'#a0ff46',small:true})}
function clLost(h){if(h.gone)return;h.gone=1;h.by=null;h.alive=false;splash(h.x,sump);bubbles(h.x,sump,8);texts.push({x:clamp(h.x,50,W-50),y:sump-38,txt:'The water has that one',life:2.2,col:'#9fb4d8',small:true})}
// a basket with nothing under it falls
function clTick(dt){for(const h of GT.hoard||[]){if(h.gone||h.by)continue;if(h.vy>=0&&isSolid(h.x,h.y+1)){h.vy=0;continue}h.vy+=G*dt;let n=Math.ceil(Math.abs(h.vy*dt)),s=Math.sign(h.vy);while(n-->0){if(s>0&&isSolid(h.x,h.y+1)){if(h.vy>140)pnClink();h.vy=0;break}h.y+=s}if(h.y>=sump-1)clLost(h)}}
// nobody left to come, and nobody left here
const clDone=()=>!clLeft().length&&!troopers.some(t=>t.thief&&t.alive&&t.load)||!GT.pend.length&&!troopers.some(t=>t.team===GT.foe&&t.alive&&t.hp>0)&&(GT.myTurns>=CLW.send.length||!CLW.send.slice(GT.myTurns).some(Boolean));
function clPay(){if(!gtL()||gtL().type!=='collect')return;const n=clLeft().length,g=n*CLW.worth,B=GT.broke||(GT.broke={});if(g)B.opal=(B.opal||0)+g;GT.kept=[n,GT.hoard0||CLW.heaps,g];GT.hoard=[];GT.picks.push(g+' glass');banner(g?`You kept ${g} glass`:'They took the lot',`${n} of ${GT.kept[1]} baskets`,g?'#ffd98a':'#ff786a')}
const clSay=()=>{const k=GT.kept;GT.kept=null;return k?(k[2]?`You kept ${k[2]} glass, ${k[0]} baskets out of ${k[1]}. `:'They took every basket. '):''};
/* ---- drawn ---- nothing below writes sim state. A bound oak basket with a heap of somebody's window in it, on the same grid as the Risen */
const CLSP=[];function clSprite(s){if(CLSP[s])return CLSP[s];const w=40,h=34,c=mk(w,h),g=c.getContext('2d'),P=(x,y,q)=>{g.fillStyle=q;g.fillRect(x,y,1,1)},cs=['ruby','cobalt','amber','viridian','cyan','violet','magenta','gold'].map(k=>V2.C[k]);
  const S=[];for(let i=0;i<13;i++){const x=7+v2h(i,s,1)*26,t=17-(1-Math.abs(x-20)/15)*13*(.55+.45*v2h(i,s,2));S.push([x,t,3+v2h(i,s,3)*4,(v2h(i,s,4)-.5)*7,cs[(v2h(i,s,5)*8)|0]])}S.sort((a,b)=>a[1]-b[1]);
  for(const[x,t,b,l,q]of S)for(let y=Math.floor(t);y<20;y++){const u=Math.min(1,(y-t)/9),hw=u*b*.5+.4,X=x+l*(1-u);for(let i=Math.floor(X-hw);i<=X+hw;i++)P(i,y,i<=X-hw+1.1?ftMix(q,'#ffffff',.35):i>=X+hw-.9?ftMix(q,'#05060a',.55):ftMix(q,'#05060a',.3+.25*v2h(i>>1,y>>1,s)))}
  for(let y=18;y<33;y++){const m=Math.round((y-18)*.28);for(let x=4+m;x<36-m;x++){const e=x<5+m||x>34-m,b=y===18||y===19||y===26||y===32,v=((x>>1)+(y>>1))%2;P(x,y,e?'#08090c':b?(y===18?'#7d8490':'#3c414b'):v?'#33291d':'#1f1912')}}
  for(const x of[11,28])for(let y=20;y<32;y++){P(x,y,'#4c515b');P(x+1,y,'#16181d')}return CLSP[s]=c}
function clAt(h){const p=h.by;return p?[p.x-p.face*4,p.y-(p.bh||BH)+5]:[h.x,h.y+1]}
function clDraw(){if(!GT||!GT.hoard||!clOn())return;for(const h of GT.hoard){if(h.gone||h.by&&!h.by.alive)continue;const[x,y]=clAt(h),c=clSprite(h.s%8),z=PX,sm=ctx.imageSmoothingEnabled;ctx.save();ctx.translate(x,y);
    ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,-9,1,0,-9,26),u=.5+.5*Math.sin(time*2.2+h.s*2);g.addColorStop(0,'rgba(255,214,130,.2)');g.addColorStop(1,'rgba(255,214,130,0)');ctx.globalAlpha=.55+.4*u;ctx.fillStyle=g;ctx.fillRect(-26,-35,52,52);ctx.restore();
    ctx.scale(z,z);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,-20,-33);const k=Math.floor(time*2.4+h.s*1.7)%9;if(k<3){ctx.fillStyle='#ffffff';const X=-20+8+(v2h(k,h.s,Math.floor(time*.27))*24|0),Y=-33+6+(v2h(k,h.s,9)*9|0);ctx.fillRect(X,Y-1,1,3);ctx.fillRect(X-1,Y,3,1)}
    ctx.imageSmoothingEnabled=sm;ctx.restore()}
  for(const p of troopers)if(p.thief&&p.alive&&p.load&&!(p.gin<1)){const n=CLW.lug-p.lug,y=p.y-RZTOP[rzKind(p)]-(coarse?34:27)-14;for(let i=0;i<CLW.lug;i++){ctx.fillStyle='#0b0c10';ctx.fillRect(p.x-CLW.lug*4+i*8,y-1,7,5);ctx.fillStyle=i<n?(n===1?'#ff5a4a':'#ffd98a'):'#3a3d45';ctx.fillRect(p.x-CLW.lug*4+1+i*8,y,5,3)}}}
function clLights(L){if(!GT||!GT.hoard||!clOn())return;for(const h of GT.hoard){if(h.gone)continue;const[x,y]=clAt(h);L.push({x,y:y-10,r:74,c:[255,206,120],i:.2+Math.sin(time*2.2+h.s*2)*.05,h:.04})}}
