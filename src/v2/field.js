/* ==== THE MINEFIELD (30 Dec, a rough test. Jarred: "I think it's the dread. In my mind I was leaning towards a Crossing type experience", "just a mass minefield and you have to figure out
   how to get across", "maybe you just need one guy to get to the other side")
   Nobody to fight. A thin crust of old causeway over the shallows, sown with mines, and one of yours has to stand on the far bank. Nothing stops you shooting it all from the start except that
   the crust is what you walk on: every blast takes a bite of it, and mines set each other off. Fall in and you can climb out, for some health.
   Built from pieces, by what a jump clears (about 115 px along, 52 up): one mine is a careful hop, two together a tight one, three can't be hopped, so it's round by an arch, over a girder, or
   blow them and deal with the hole. No Seraph Pack here: three seconds of fuel is about 900 px, the whole field.
   Only in the Ascent test panel (Fight: Minefield). Never on a road. EVERY NUMBER IS A FIRST GUESS.
     NS.field   {x0,x1: where the crust starts and ends, goal: stand past this, mines:[[x,y]]}
     a mine here has m.fld, with its own near, r and dmg. Hooks: genTerrain (fieldPlan, fieldCrust), gtSetup (fieldSetup), winCheck and gtWon (fieldDone), updMines, mineBoom, drawing and lights */
var FLD={w:.67,near:18,up:26,r:46,dmg:45,fuse:.7,haul:.9,top:30,thick:18,bed:15,kit:{jet:0,fab:3,grapnel:4},tick:120};
GT_FIGHTS.field={type:'field',name:'Minefield',foes:()=>[],sub:'Minefield. Get one of them across',
  how:['Get one trooper to the light on the far side.','The ground is thin. Every blast takes some of it away.','No Seraph Packs here.','The water starts to rise after eight turns.']};
GT_RNAME.field='Minefield';GT_TPLN.field='The Causeway';WAY.FIGHT.field=[255,90,60];if(typeof TALEND!=='undefined'&&TALEND.road)TALEND.road.field='the Minefield';
const fieldOn=()=>!!(S.cfg&&S.cfg.gaunt&&GT&&GT.plan&&!S.esc&&gtL()&&gtL().type==='field'&&NS.field);
/* ---- the ground ---- two banks with a bed of rubble just under the water between them */
function fieldPlan(){const r=(a,b)=>a+Math.random()*(b-a),sm=LAND.sump.islands,P=[],at=(x,y)=>P.push([x,y]),x0=230,x1=W-210,b=sm+FLD.bed,c=sm-FLD.top;
  at(0,H+30);at(26,H+30);at(38,sm-r(40,60));at(58,sm-r(96,116));for(let x=78;x<150;x+=24)at(x,sm-108+r(-4,4));at(168,sm-84);at(188,sm-62);at(208,c-10);at(x0,c);at(x0+3,b);
  for(let x=x0+40;x<x1-20;x+=40)at(x,b+r(-3,3));at(x1-3,b);at(x1,c);at(x1+20,c-12);at(x1+42,sm-64);at(x1+62,sm-92);for(let x=x1+82;x<W-52;x+=22)at(x,sm-104+r(-4,4));at(W-34,sm-50);at(W-22,H+30);at(W+4,H+30);
  return{L:'islands',field:1,sump:sm,P,focal:null,shelves:[],spans:[],water:[[x0,x1]],towers:[],x0,x1}}
/* ---- the crust ---- laid piece by piece, with the mines */
function fieldCrust(g,p){const r=(a,b)=>a+Math.random()*(b-a),sm=p.sump,M=[],holes=[],arch=[],top=x=>sm-FLD.top+Math.sin(x*.045+p.x0)*2.2+Math.sin(x*.13)*1.2;
  const K={one:[92,x=>M.push([x+46,0])],
    two:[122,x=>M.push([x+54,0],[x+68,0])],
    hole:[168,x=>{holes.push([x+24,x+24+r(66,80)]);M.push([x+146,0])}],
    knot:[206,x=>M.push([x+59,0],[x+103,0],[x+147,0])],
    // a broken arch: up on to it and over the gap in the middle, or through what's underneath
    arch:[214,x=>{const a=x+26,b=x+188,m=x+107+r(-8,8),q=r(24,32);arch.push([a,m-q],[m+q,b]);M.push([m-22,0],[m+22,0]);if(Math.random()<.5)M.push([Math.random()<.5?a+26:b-26,1])}]};
  // one on its own to learn on, then the rest in any order, never two of the big ones together
  let L;const big=k=>k==='knot'||k==='arch';for(let t=0;t<60;t++){L=['two','hole','knot','arch','one'];for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}if(L.every((k,i)=>!i||!(big(k)&&big(L[i-1]))))break}L.unshift('one');
  const need=L.reduce((a,k)=>a+K[k][0],0),pad=(p.x1-p.x0-need)/(L.length+1);let x=p.x0+pad;for(const k of L){K[k][1](x);x+=K[k][0]+pad}
  const solidAt=x=>!holes.some(h=>x>h[0]&&x<h[1]);g.fillStyle='#fff';g.globalCompositeOperation='source-over';
  for(let x=Math.floor(p.x0)-6;x<=p.x1+6;x++)if(solidAt(x)){const e=Math.min(...holes.map(h=>Math.min(Math.abs(x-h[0]),Math.abs(x-h[1]))),40),t=Math.round(top(x)),d=Math.round(Math.min(FLD.thick,5+e*1.6)+Math.sin(x*.31)*2+Math.sin(x*.077)*2);g.fillRect(x,t,1,d)}
  // stubs of the old piers hold it up
  for(let x=p.x0+50+r(0,30);x<p.x1-30;x+=r(96,128))if(solidAt(x)&&solidAt(x+16)&&solidAt(x-8))for(let i=0;i<16;i++)g.fillRect(Math.round(x+i),Math.round(top(x+i))+4,1,FLD.top+FLD.bed+16);
  for(const[a,b]of arch){const left=arch.findIndex(q=>q[0]===a)%2===0,t=Math.round(top((a+b)/2))-46;for(let X=Math.round(a);X<=b;X++){const u=left?(X-a)/(b-a):(b-X)/(b-a),d=Math.round(20-u*10+Math.sin(X*.5)*1.4);g.fillRect(X,t+Math.round(Math.sin(X*.2)*.8),1,d)}const px=left?a:b-11;g.fillRect(Math.round(px),t+4,11,52)}
  NS.field={x0:p.x0,x1:p.x1,goal:p.x1+34,mines:M.map(([x,up])=>[Math.round(x),Math.round(top(x))-(up?74:14)]),pieces:L.join(' ')}}
/* ---- setting out ---- */
function fieldSetup(mine){const F=NS.field;if(!F)return;const down=(x,y)=>{while(y<sump&&!isSolid(x,y+1))y++;return y};mines=[];barrels=[];puddles=[];
  mine.forEach((t,i)=>{t.x=82+i*27;t.y=down(t.x,sump-190);t.face=1;t.air=false;t.vx=t.vy=0;t.fy=undefined});
  for(const[x,y]of F.mines){const Y=down(x,y);if(Y<sump-6)mines.push({x,y:Y,vy:0,rest:true,arm:0,armed:true,trig:-1,age:0,fld:1,near:FLD.near,up:FLD.up,fuse:FLD.fuse,r:FLD.r,dmg:FLD.dmg})}
  F.n=mines.length;const A=S.ammo[GT.me];for(const k in FLD.kit)A[k]=k==='jet'?Math.min(A[k]||0,FLD.kit[k]):Math.max(A[k]||0,FLD.kit[k])}
// one of yours, on their feet, on the far bank
const fieldDone=()=>!!NS.field&&troopers.some(t=>t.team===GT.me&&t.alive&&t.hp>0&&!t.air&&!t.wet&&t.x>NS.field.goal&&t.y<sump-20);
const fieldObj=()=>{const n=SD_ROUND-(S.rnd||0);return'MINEFIELD · GET ONE ACROSS'+(n>0?n<=4?` · WATER RISES IN ${n}`:'':' · THE WATER IS RISING')};
// in the water by a broken edge: hold towards it and you're up on the crust in FLD.haul seconds. An ordinary bank this tall can't be climbed, but here it's the only way out
function fieldHaul(t,dir,dt){if(!fieldOn())return false;const X=t.x+dir*7;let y=Math.round(sump)-52;while(y<sump&&!(isSolid(X,y)&&!isSolid(X,y-1)))y++;if(y>=sump||!bodyClear(X,y-1)){t.fldH=0;return false}
  for(let Y=t.y;Y>y-6;Y-=3)if(isSolid(t.x,Y)){t.fldH=0;return false}
  t.fldH=(t.fldH||0)+dt;t.face=dir;t.moving=true;t.anim+=dt*6;if(t.fldH<FLD.haul)return true;t.fldH=0;t.x=X;t.y=y-1;t.wet=false;t.air=false;t.vx=t.vy=0;t.fy=undefined;splash(X,sump);S.moved=true;return true}
/* ---- drawn and heard ---- nothing below writes sim state. The nearer you get to one, the quicker it ticks */
let fldT=0;function fieldNear(m){const t=S.active;if(!t||!t.alive||t.team!==GT.me)return 1e9;return Math.hypot(t.x-m.x,(t.y-m.y)*1.4)}
function fieldDraw(){if(!fieldOn())return;const F=NS.field;let best=1e9;
  for(const m of mines){if(!m.fld||m.dead)continue;const d=fieldNear(m);best=Math.min(best,d);const hot=m.trig>=0,u=clamp(1-(d-m.near)/FLD.tick,0,1),on=hot?Math.sin(time*46)>0:(time*(1.1+u*7)+m.x*.013)%1<.24;
    if(on){ctx.save();ctx.globalCompositeOperation='lighter';const R=hot?30:12+u*9,g=ctx.createRadialGradient(m.x,m.y-9,0,m.x,m.y-9,R);g.addColorStop(0,'rgba(255,70,44,.85)');g.addColorStop(1,'rgba(255,40,20,0)');ctx.fillStyle=g;ctx.fillRect(m.x-R,m.y-9-R,R*2,R*2);ctx.restore();ctx.fillStyle='#ffd0c0';ctx.fillRect(m.x-1.2,m.y-10.2,2.4,2.4)}}
  if((S.phase==='aim'||S.phase==='retreat')&&best<FLD.near+FLD.tick&&!S.paused){const u=clamp(1-(best-FLD.near)/FLD.tick,0,1),n=Math.floor(time*(1.1+u*7));if(n!==fldT){fldT=n;if(typeof tone==='function'&&u>.05)tone(980+u*260,980+u*260,.018,.012+u*.03,'square')}}
  // the light to make for
  const x=F.goal+34;let y=Math.round(sump)-190;while(y<sump&&!isSolid(x,y+1))y++;if(y<sump){const z=PX,R=(q,a,b,w,h)=>{ctx.fillStyle=q;ctx.fillRect(x+a*z,y+b*z,w*z,h*z)};R('#07090f',-3,-58,5,60);R('#3b4152',-2,-57,3,58);R('#8c93a6',-2,-57,1,58);R('#07090f',-1,-58,18,4);R('#5b6275',-1,-57,17,2);R('#07090f',9,-55,10,15);R('#ffd98a',11,-52,6,9);R('#fff6dc',12,-50,4,5);
    ctx.save();ctx.globalCompositeOperation='lighter';const X=x+14*z,Y=y-47*z,Q=74,g=ctx.createRadialGradient(X,Y,2,X,Y,Q);g.addColorStop(0,`rgba(255,214,130,${.5+.1*Math.sin(time*2.3)})`);g.addColorStop(1,'rgba(255,214,130,0)');ctx.fillStyle=g;ctx.fillRect(X-Q,Y-Q,Q*2,Q*2);ctx.restore()}}
function fieldLights(L){if(!fieldOn())return;const F=NS.field;L.push({x:F.goal+48,y:sump-150,r:230,c:[255,206,120],i:.85+Math.sin(time*2.3)*.06,h:.05});for(const m of mines)if(m.fld&&!m.dead)L.push({x:m.x,y:m.y-10,r:m.trig>=0?90:42,c:[255,64,40],i:m.trig>=0?.9:.34,h:.03})}
