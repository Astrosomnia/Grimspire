/* ==== THE COLLECTION (30 Dec, Jarred: "We talked about a level where Peons were stealing glass, and you had to stop them, so it wasn't gain glass from fight, it was retain glass and keep
   what you saved. It was a different kind of level, and felt a bit like a bonus level with only upsides")
   Reliquaries full of glass stand about the place and Delvers come up out of the ground for them, a few at a time. They don't fight you, or even look at you. One reaches a reliquary as they
   rush, takes it on its back, and CLW.lug rushes later it digs out of sight and that glass is gone. Kill it, or throw it hard, and it drops it where it stood. Anybody drowned with
   one takes it down with them. When the last of them is dealt with the floor's over, and you're paid for whatever's still here. That's all the floor pays, and they can't hurt you.
   On the roads from floor 2, once a climb at most, never under an omen.
     GT.hoard    the reliquaries: x, y, by who's carrying it, gone
     t.thief     a Delver here for the glass. t.load the one it has, t.lug how many rushes it's had it, t.hx, t.hy the hole it came out of
   Hooks in index.html: gtSetup (clSetup), gtMakeFoe and gtShimmer (clSpot: where they come up), gtPrey (clGoal), gtRushStart and gtRush (clAfter, once they've all moved), gtTurn (clWave),
   shove and killTrooper (clDrop), runDrown, winCheck and gtWon (clDone), gtOver (clPay), simStep (clTick), the crates' drawing and lights. EVERY NUMBER IS IN CLW. */
var CLW={heaps:6,worth:4,send:[3,2,2,3],lug:2,near:[.9,2],drop:170,idle:2,last:16,gap:84,p:.5};
GT_FIGHTS.collect={type:'collect',name:'The Collection',foes:()=>Array(CLW.send[0]).fill('peon'),sub:'The Collection. They\u2019re here for the glass',
  how:['Delvers have come for the glass. Stop them, and keep whatever\u2019s left.',CLW.heaps+' reliquaries, '+CLW.worth+' glass in each. They don\u2019t fight back.']};
WAY.FIGHT.collect=[196,150,60];GT_RNAME.collect='The Collection';if(typeof TALEND!=='undefined'&&TALEND.road)TALEND.road.collect='the Collection';
WAY.REW.glass=[255,214,130];WAY.PAYS.glass=`Up to ${CLW.heaps*CLW.worth} glass, and nothing else.`;WAY.MARK.glass=['...#...','..#.#..','..#.##.','.#..#.#','.#..#.#','..#.##.','...#...'];
WAY.SYM.collect=(c,x,y,r)=>{c.beginPath();c.moveTo(x-r*.5,y+r*.6);c.lineTo(x-r*.5,y-r*.02);c.lineTo(x,y-r*.5);c.lineTo(x+r*.5,y-r*.02);c.lineTo(x+r*.5,y+r*.6);c.closePath();c.stroke();c.beginPath();c.moveTo(x-r*.16,y+r*.6);c.lineTo(x-r*.16,y+r*.2);c.arc(x,y+r*.2,r*.16,Math.PI,0);c.lineTo(x+r*.16,y+r*.6);c.stroke();c.beginPath();c.moveTo(x,y-r*.5);c.lineTo(x,y-r*.92);c.moveTo(x-r*.16,y-r*.74);c.lineTo(x+r*.16,y-r*.74);c.stroke()};
const clOn=()=>!!(S.cfg&&S.cfg.gaunt&&GT&&GT.plan&&!S.esc&&gtL()&&gtL().type==='collect');
const clLoose=()=>(GT.hoard||[]).filter(h=>!h.gone&&!h.by),clLeft=()=>(GT.hoard||[]).filter(h=>!h.gone);
const clOffer=st=>st>=2&&!(GT.plan||[]).some(r=>r&&r.type==='collect')&&!GT.knell&&Math.random()<CLW.p;
/* ---- setting out ---- six of them as far from each other as they'll go, on footing in the open */
function clSetup(){GT.hoard=[];const flat=(x,y)=>[-14,-8,8,14].every(d=>{let k=-7;while(k<=7&&!(isSolid(x+d,y+k+1)&&!isSolid(x+d,y+k)))k++;return k<=7}),S0=tplStands(34,W-34,60,Math.round(sump)-30,false),F0=S0.filter(p=>flat(p[0],p[1])),L=F0.length>=CLW.heaps*3?F0:S0,mine=troopers.filter(t=>t.team===GT.me&&t.alive);if(!L.length)return;
  for(let i=0;i<CLW.heaps;i++){let b=null,bd=-1;for(let k=0;k<40;k++){const p=L[Math.random()*L.length|0],d=Math.min(...GT.hoard.map(h=>Math.hypot(h.x-p[0],h.y-p[1])),...mine.map(t=>Math.hypot(t.x-p[0],t.y-p[1])*2),420);if(d>bd){bd=d;b=p}}
    if(b&&(bd>=CLW.gap||i<3))GT.hoard.push({x:b[0],y:b[1],vy:0,by:null,alive:true,hp:1,s:i})}GT.hoard0=GT.hoard.length}
// where one comes up: a short run from one nobody's after, and not on top of anybody
function clSpot(o,busy){const T=clLoose();if(!T.length)return null;const M=gtNavBuild();gtNavFrom(M,true,T);const L=M.N.filter(n=>n.d>=CLW.near[0]&&n.d<=CLW.near[1]&&n.y<sump-34&&n.x>30&&n.x<W-30&&!busy.some(t=>t!==o&&t.alive&&Math.hypot(t.x-n.x,t.y-n.y)<(t.team===GT.me?64:26)));
  if(!L.length)return null;const n=L[Math.random()*L.length|0];o.hx=n.x;o.hy=n.y;return[n.x,n.y]}
// each of your turns, whoever's next out of the ground
function clWave(){const n=CLW.send[GT.myTurns-1]||0;if(GT.myTurns<2||!n||!clLoose().length)return false;for(let i=0;i<n;i++)gtMakeFoe('peon',true);gtShimmer();return true}
/* ---- what they're after ---- the nearest one nobody else has spoken for, or home with the one they've got */
function clGoal(p){if(p.load)return{x:p.hx??p.x,y:p.hy??p.y,alive:true,hp:1};const L=clLoose();if(p.want&&L.includes(p.want))return p.want;const said=troopers.filter(t=>t!==p&&t.alive&&t.hp>0&&t.thief&&!t.load&&t.want).map(t=>t.want),d=h=>Math.abs(h.x-p.x)+1.3*Math.abs(h.y-p.y),free=L.filter(h=>!said.includes(h)),b=(free.length?free:L).sort((a,b)=>d(a)-d(b))[0]||null;p.want=b;return b}
// once they've all moved
function clAfter(){for(const p of troopers){if(!p.thief||!p.alive||p.hp<=0||p.gin<1||p.gtNew===S.turnN)continue;if(GT.myTurns>=CLW.last){clGone(p);continue}/* one that's got itself stuck can't keep you here all night */if(p.air||p.wet){if((p.idle=(p.idle||0)+1)>=CLW.idle)clBurrow(p);continue}
    if(p.load){if(++p.lug>=CLW.lug)clGone(p);continue}
    const h=clLoose().filter(h=>Math.abs(h.x-p.x)<30&&Math.abs(h.y-p.y)<26).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(h){h.by=p;h.alive=false;p.load=h;p.lug=0;p.idle=0;texts.push({x:p.x,y:p.y-54,txt:'Got one',life:1.6,col:'#ffd98a',small:true});pnClink()}
    else if(!clLoose().length)clGone(p);else if((p.idle=(p.idle||0)+1)>=CLW.idle)clBurrow(p)}}
/* (30 Dec, Jarred: "if you do nothing in collection, you should end up with nothing") one that can't get to one doesn't give up on it. It digs down, and comes up beside one */
function clBurrow(p){const L=clLoose().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)),said=troopers.filter(t=>t!==p&&t.alive&&t.thief&&!t.load).map(t=>t.want),h=L.find(h=>!said.includes(h))||L[0];if(!h){if(p.load)return;clGone(p);return}
  let at=[h.x,h.y];for(const d of[20,-20,26,-26,14,-14,8,-8]){let y=Math.round(h.y)-10;while(y<h.y+12&&!(isSolid(h.x+d,y+1)&&!isSolid(h.x+d,y)))y++;if(y<h.y+12&&bodyClear(h.x+d,y)){at=[h.x+d,y];break}}
  risenGhost(p,true);for(let i=0;i<10;i++)debris(p.x,p.y-4,.8);risenSfx('splinter');Object.assign(p,{x:at[0],y:at[1],vx:0,vy:0,air:false,wet:false,skid:false,knocked:false,idle:0,want:h,hx:at[0],hy:at[1]});for(let i=0;i<10;i++)debris(p.x,p.y-4,.8);texts.push({x:p.x,y:p.y-54,txt:'Dug its way round',life:1.8,col:'#ffd98a',small:true})}
// down it goes, with or without
function clGone(p){const h=p.load;risenGhost(p,true);for(let i=0;i<16;i++)debris(p.x,p.y-4,.8);risenSfx('splinter');p.load=null;p.alive=false;p.hp=0;p.kc=1;p.moving=false;if(!h)return;h.gone=1;/* 1 taken, 2 drowned */h.by=null;GT.took=(GT.took||0)+1;
  texts.push({x:p.x,y:p.y-50,txt:'Gone, with '+CLW.worth+' glass',life:2.4,col:'#ff786a',small:true});sfx('gloomp')}
function clDrop(p){const h=p.load;if(!h)return;p.load=null;p.lug=0;p.want=null;h.by=null;h.alive=true;h.vy=-90;h.x=clamp(p.x,8,W-8);h.y=Math.min(p.y-6,sump-4);if(p.y>=sump-2){clLost(h);return}pnClink();texts.push({x:h.x,y:h.y-34,txt:'Saved',life:1.5,col:'#a0ff46',small:true})}
function clLost(h){if(h.gone)return;h.gone=2;h.by=null;h.alive=false;splash(h.x,sump);bubbles(h.x,sump,8);texts.push({x:clamp(h.x,50,W-50),y:sump-38,txt:'The water has that one',life:2.2,col:'#9fb4d8',small:true})}
// one with nothing under it falls
function clTick(dt){for(const h of GT.hoard||[]){if(h.gone||h.by)continue;if(h.vy>=0&&isSolid(h.x,h.y+1)){h.vy=0;continue}h.vy+=G*dt;let n=Math.ceil(Math.abs(h.vy*dt)),s=Math.sign(h.vy);while(n-->0){if(s>0&&isSolid(h.x,h.y+1)){if(h.vy>140)pnClink();h.vy=0;break}h.y+=s}if(h.y>=sump-1)clLost(h)}}
// nobody left to come, and nobody left here
const clDone=()=>!clLeft().length&&!troopers.some(t=>t.thief&&t.alive&&t.load)||!GT.pend.length&&!troopers.some(t=>t.team===GT.foe&&t.alive&&t.hp>0)&&(GT.myTurns>=CLW.send.length||!CLW.send.slice(GT.myTurns).some(Boolean));
function clPay(){if(!gtL()||gtL().type!=='collect')return;const n=clLeft().length,g=n*CLW.worth,B=GT.broke||(GT.broke={});if(g)B.opal=(B.opal||0)+g;GT.kept=[n,GT.hoard0||CLW.heaps,g,(GT.hoard||[]).map(h=>[h.s,h.gone||0])];GT.hoard=[];GT.picks.push(g+' glass');banner(g?`You kept ${g} glass`:'They took the lot',`${n} of ${GT.kept[1]} reliquaries`,g?'#ffd98a':'#ff786a')}
/* ---- what you kept ---- (30 Dec, Jarred: "It didn't really show off how much I saved - should be an end screen") all of them in a row: the ones you saved light up one at a time and count
   themselves into the total, the others are dark, with what became of them */
function clEnd(then){const k=GT.kept;GT.kept=null;if(!k){then();return}const P=$('#gtPick'),L=$('#gtPickL'),box=glzEl('div','clE'),row=glzEl('div','clR'),sum=glzEl('div','clS'),num=glzEl('b','clN','0'),go=glzEl('button','go','Go on'),pile=mk(150,66),all=k[3]&&k[3].length?k[3]:Array.from({length:k[1]},(_,i)=>[i,i<k[0]?0:1]);go.type='button';glzShardUrl();
  const list=all.slice().sort((a,b)=>(a[1]?1:0)-(b[1]?1:0)),els=list.map(([s,f])=>{const e=glzEl('span','clI'+(f?' lost':'')),c=mk(CLQ.w,CLQ.h),g=c.getContext('2d');g.drawImage(f?clDark(s%8):clSprite(s%8),0,0);c.setAttribute('aria-hidden','true');e.append(c,glzEl('small','',f===2?'Drowned':f?'Taken':'Saved'));row.append(e);return e});
  const word=glzEl('span','clW',k[2]?(k[0]===k[1]?'glass. Every last one':'glass, from '+k[0]+' of '+k[1]):'They took the lot');sum.append(pile,num,word);if(!k[2]){num.hidden=true;pile.hidden=true}sum.setAttribute('role','status');
  $('#gtPickH').textContent='The Collection';$('#gtPickTxt').hidden=true;P.classList.remove('crate');box.append(row,sum);L.replaceChildren(box,go);P.hidden=false;flowScreen(1);P.classList.add('clP');
  const to=[];let n=0;const show=i=>{els[i].classList.add('on');if(list[i][1])return;n+=CLW.worth;num.textContent=n;glzHeap(pile,GLZ_CLEAR,Math.round(n*.8),3);num.classList.remove('hit');void num.offsetWidth;num.classList.add('hit');pnClink();if(i===k[0]-1){box.classList.add('done');if(k[0]===k[1])sfx('relbell')}},rest=()=>{to.forEach(clearTimeout);els.forEach((e,i)=>{if(!e.classList.contains('on'))show(i)})};
  if(reduce)rest();else els.forEach((e,i)=>to.push(setTimeout(()=>show(i),420+i*330)));
  go.addEventListener('click',()=>{if(els.some(e=>!e.classList.contains('on'))){rest();return}P.classList.remove('clP');P.hidden=true;then()});if(!coarse)go.focus({preventScroll:true})}
/* ---- drawn ---- nothing below writes sim state. (30 Dec, Jarred: "Collection baskets need to be a bit clearer. More reliquary-like") a gilded house-shrine on the Risen's own grid: three lit
   windows with somebody's glass behind them, a pitched roof of gold scales, a cross on the ridge and a pinnacle at each corner */
const CLQ={w:50,h:62,k:'#0a0705',g:['#3a2409','#6e4611','#a87420','#d9a743','#ffe39a']};
const CLSP=[],CLDK=[];function clSprite(s){if(CLSP[s])return CLSP[s];const{w,h,k:K,g:Q}=CLQ,c=mk(w,h),g=c.getContext('2d'),R=(q,x,y,a=1,b=1)=>{g.fillStyle=q;g.fillRect(x,y,a,b)},cs=['ruby','cobalt','amber','viridian','cyan','violet','magenta','gold'].map(k=>V2.C[k]),m=w/2;
  // plinth, two steps, and claw feet
  R(K,4,54,42,8);R(Q[1],5,55,40,2);R(Q[3],5,55,40,1);R(Q[2],7,57,36,2);R(Q[0],7,59,36,1);for(const x of[7,38]){R(K,x-1,58,7,4);R(Q[2],x,59,5,2);R(Q[4],x,59,2,1)}
  // the chest
  R(K,7,29,36,26);R(Q[1],8,30,34,24);R(Q[2],8,30,34,2);R(Q[4],8,30,34,1);R(Q[0],8,53,34,1);
  // three arched windows, the glass heaped behind them
  for(const[i,x]of[[0,11],[1,21],[2,31]]){const t=i===1?33:35;R(K,x-1,t,10,52-t);R(K,x,t-1,8,1);R(K,x+2,t-2,4,1);for(let y=t;y<51;y++)for(let X=x;X<x+8;X++){const e=y===t&&(X<x+2||X>x+5);if(e)continue;const a=v2h((X+y*.6|0)>>1,(y-X*.5|0)>>2,s*7+i),q=cs[(v2h(Math.floor((X-x+y*.5)/4),Math.floor((y-(X-x)*.4)/4),s*13+i*5)*8)|0],lead=((X-x)+Math.floor(y*.5))%5===0||(y+((X-x)>>1))%6===0;R(lead?ftMix(q,'#05060a',.62):ftMix(q,a>.6?'#ffffff':'#ffe9b0',a>.6?.42:.12),X,y)}R(Q[3],x-1,t,1,17);R(Q[4],x+1,t,1,2)}
  // the roof: rows of gold scales, a ridge
  for(let y=14;y<29;y++){const o=Math.round((28-y)*.62),x0=5+o,x1=w-5-o;R(K,x0-1,y,x1-x0+2,1);for(let x=x0;x<x1;x++){const r=(28-y)>>1,p=(x+(r%2)*2)%4;R(p===0?Q[0]:(28-y)%2?Q[2]:x<m-4?Q[3]:Q[1+(p===2?1:0)],x,y)}}
  R(K,3,27,44,3);R(Q[3],4,28,42,1);R(Q[1],4,29,42,1);R(K,14,11,22,4);R(Q[3],15,12,20,1);R(Q[2],15,13,20,1);for(let x=16;x<34;x+=3){R(K,x-1,9,3,3);R(Q[3],x,10,1,2)}
  // a cross on the ridge
  R(K,m-2,0,5,12);R(K,m-5,2,11,5);R(Q[3],m-1,1,3,10);R(Q[3],m-4,3,9,3);R(Q[4],m-1,1,1,10);R(Q[4],m-4,3,9,1);R('#ff5a4a',m,4,1,1);
  // a pinnacle at each corner
  for(const x of[4,42]){R(K,x-1,19,6,36);R(Q[2],x,22,4,32);R(Q[4],x,22,1,32);R(Q[0],x+3,22,1,32);for(const y of[31,42]){R(K,x,y,4,1);R(Q[3],x,y+1,4,1)}R(K,x,16,4,4);R(Q[3],x+1,17,2,4);R(Q[4],x+1,14,1,4);R(K,x+1,13,1,1)}
  return CLSP[s]=c}
// one that's gone: the same thing with the light out of it
function clDark(s){if(CLDK[s])return CLDK[s];const c=mk(CLQ.w,CLQ.h),g=c.getContext('2d');g.drawImage(clSprite(s),0,0);g.globalCompositeOperation='saturation';g.fillStyle='#777';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='multiply';g.fillStyle='#343a4c';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(clSprite(s),0,0);return CLDK[s]=c}
function clAt(h){const p=h.by;return p?[p.x-p.face*5,p.y-(p.bh||BH)+9]:[h.x,h.y+1]}
function clDraw(){if(!GT||!GT.hoard||!clOn())return;for(const h of GT.hoard){if(h.gone||h.by&&!h.by.alive)continue;const[x,y]=clAt(h),c=clSprite(h.s%8),z=PX,sm=ctx.imageSmoothingEnabled;ctx.save();ctx.translate(x,y);
    ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,-14,1,0,-14,44),u=.5+.5*Math.sin(time*2.2+h.s*2);g.addColorStop(0,'rgba(255,214,130,.2)');g.addColorStop(1,'rgba(255,214,130,0)');ctx.globalAlpha=.55+.4*u;ctx.fillStyle=g;ctx.fillRect(-44,-58,88,88);ctx.restore();
    ctx.scale(z,z);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,-CLQ.w/2,1-CLQ.h);const k=Math.floor(time*2.4+h.s*1.7)%9;if(k<3){ctx.fillStyle='#ffffff';const X=-CLQ.w/2+8+(v2h(k,h.s,Math.floor(time*.27))*34|0),Y=1-CLQ.h+4+(v2h(k,h.s,9)*44|0);ctx.fillRect(X,Y-1,1,3);ctx.fillRect(X-1,Y,3,1)}
    ctx.imageSmoothingEnabled=sm;ctx.restore()}
  for(const p of troopers)if(p.thief&&p.alive&&p.load&&!(p.gin<1)){const n=CLW.lug-p.lug,y=p.y-RZTOP[rzKind(p)]-(coarse?34:27)-14;for(let i=0;i<CLW.lug;i++){ctx.fillStyle='#0b0c10';ctx.fillRect(p.x-CLW.lug*4+i*8,y-1,7,5);ctx.fillStyle=i<n?(n===1?'#ff5a4a':'#ffd98a'):'#3a3d45';ctx.fillRect(p.x-CLW.lug*4+1+i*8,y,5,3)}}}
function clLights(L){if(!GT||!GT.hoard||!clOn())return;for(const h of GT.hoard){if(h.gone)continue;const[x,y]=clAt(h);L.push({x,y:y-14,r:96,c:[255,206,120],i:.42+Math.sin(time*2.2+h.s*2)*.05,h:.04})}}
