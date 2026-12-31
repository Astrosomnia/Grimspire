/* ==== GRIMSPIRE 2.0 colossus: a drowned saint the size of a cathedral, as a battlefield ====
   The statues are sculpted and baked offline (tools/colossus). statuedata.js holds the art and, as text, exactly which px are stone,
   so every device stands on the same one. GEN_TPL='colossus' lays out the drowned city with a statue in the middle of it.
   Setup: Battlefield > Colossus, one ordinary battle in eight on Any (COLK.chance), the Ascent, or #colossus on this device only.
   Sim: colLay, colBuild, the lantern (S.nave.ch, the Nave's falling chandelier with a bigger light in it). The rest is drawing. */
var V2SP=!/(^#|&)noset\b/.test(location.hash);// the smaller pieces on ordinary maps. To go back: V2SP=false, or #noset in the address to look
var COLHERO=.42;// how much moonlight reaches a statue's lit side, however deep in it
const COLK={chance:.12,deep:360,lamp:{hw:26,hh:40,r:300}};// how often Any rolls one; how much of the map is under water; the lantern
var COLI={img:{},mask:{},wait:0};
/* where things are on each statue: world px, x from its middle, y up from the water. rungs: iron staples and timber decks you jump up through */
const COLS={
  saint:{w:1500,h:1260,need:[486,392],rocks:[-300,-120,90],
    rungs:[[-14,70,34],[-14,108,34],[-14,147,34],[-14,186,34],[-14,222,34],[-14,258,34],[-104,332,36],[-104,368,36],[-104,404,36],[-104,440,36],[0,512,24,'R'],[0,547,24,'R'],[0,582,22,'R'],[0,512,24,'L'],[0,547,24,'L'],[0,582,22,'L'],[327,24,24],[326,60,24],[325,96,24],[325,132,24],[325,168,24],[324,204,24],[324,240,24],[396,204,26],[396,238,26],[396,272,26],[396,306,26],[322,334,22],[322,366,20]],
    decks:[[-488,44,226],[-262,44,52],[-262,80,62],[-262,116,72],[-262,152,82],[-262,188,92],[-262,224,102],[-262,260,114],[-262,296,138]],posts:[[-480,-30,72],[-376,-30,44],[-318,-30,44],[-258,-30,322],[-218,-30,322],[-178,90,322],[-11,34,150],[17,34,150]],chains:[[399,196,322],[417,196,322]],high:632,
    lamp:[-428,300],candles:[[-46,292],[-34,292],[40,292],[50,292],[-62,34],[-52,34],[-41,34],[52,34],[62,34]],lights:[[0,318,150],[0,70,150]],
    towers:[330,430,250,360],deck:[500,540]},
  sleeper:{w:1700,h:1080,need:[622,624],rocks:[-700,-480,360,560],
    rungs:[[-231,58,34],[-231,94,34],[-373,158,34],[-373,194,34],[-373,228,34],[0,272,24,'R',-352],[0,264,24,'L',-240],[0,300,26,'L',-240],[0,336,26,'L',-240],[0,372,26,'L',-240],[0,408,24,'L',-240],[0,190,24,'C',368,'L'],[0,226,24,'C',372,'L'],[0,22,26,'C',-600,'L'],[0,58,26,'C',-600,'L'],[0,94,26,'C',-600,'L'],[0,150,24,'C',-560,'L'],[0,188,24,'C',-560,'L'],[0,226,26,'C',-560,'L'],[0,262,26,'C',-560,'L'],[0,298,26,'C',-560,'L']],
    decks:[[-46,24,98],[-46,60,94],[-46,96,88],[-40,132,84],[-38,168,80]],posts:[[-24,-30,186],[26,-30,186]],high:470,
    candles:[[-300,122],[-290,122],[-281,122],[-150,122],[-140,122],[-280,24],[-270,24],[-60,24],[150,14],[160,14]],lights:[[-220,150,150],[-170,52,150],[110,40,100]],
    towers:[270,400,270,400]}};
/* smaller pieces the ordinary maps can use, too: width, how far to lift it out of the water, whether it needs rock under it */
const COLP={hand:{w:236,x:-134,k:1.2},queen:{w:350,x:-192,k:1.3},bell:{w:232,x:-118,up:16,rock:1,k:.8},organ:{w:318,x:-159,k:1}};
const COLN={saint:'The Lantern Saint',sleeper:'The Sleeper'};
function colKind(seed=S.seed){const k=Object.keys(COLS);return k[hrand((seed^0x434f4c)|0)()*k.length|0]}
function colPre(){if(typeof COLD==='undefined')return;for(const k in COLD)if(!COLI.img[k]){const o=COLI.img[k]={};for(const p of['art','back','height']){const i=new Image();i.decoding='sync';i.onload=()=>{i.ok=1;const q=i.todo;if(q){i.todo=null;for(const f of q)f();/* only what was waiting for this one picture: the three load in any order */toplAll=true;rimDirty=true;NS.backGen=-1;NS.layers=null;if(typeof LIT!=='undefined')LIT.key=null}};o[p]=i;i.src=COLD[k][p]}}}
function colMask(k){let m=COLI.mask[k];if(m)return m;const D=COLD[k],n=D.w*D.h,u=new Uint8Array(n),A=[];for(let c=35;c<126;c++){const s=String.fromCharCode(c);if(s!=='\\'&&s!=='`'&&s!=='$')A.push(s)}const N=A.length-44,ix={};A.forEach((c,i)=>ix[c]=i);
  let p=0,on=0,dd=[];for(const ch_ of D.rle){const v=ix[ch_];if(v>=44)dd.push(v-44);else{let r=v;for(let q=dd.length-1;q>=0;q--)r=r*N+dd[q]+44;dd.length=0;if(on)u.fill(1,p,p+r);p+=r;on^=1}}
  const c=mk(D.w,D.h),g=c.getContext('2d'),im=g.createImageData(D.w,D.h),q=new Uint32Array(im.data.buffer);for(let i=0;i<n;i++)if(u[i])q[i]=0xffffffff;g.putImageData(im,0,0);return COLI.mask[k]={u,c,w:D.w,h:D.h}}
/* put a statue down with its water line at y=wl and its own x=0 at world x. Everything lands on whole px, so the mask is exact */
function colStamp(g,k,cx,wl,flip){colPre();const D=COLD[k],M=colMask(k),I=COLI.img[k],x=Math.round(flip?cx-(D.w-D.ox):cx-D.ox),y=Math.round(wl-D.oy),w=D.w,h=D.h,at=(c,img,sc,X=0,Y=0)=>{const q=c.getContext('2d');q.save();q.imageSmoothingEnabled=sc<1;q.imageSmoothingQuality='high';if(flip){q.translate(X+w*(sc<1?1:sc),Y);q.scale(-1,1)}else q.translate(X,Y);if(sc<1)q.drawImage(img,0,0,w,h);else q.drawImage(img,0,0);q.restore()},
    when=(p,f)=>{if(I[p].ok)f();else(I[p].todo||(I[p].todo=[])).push(f)};
  g.save();g.imageSmoothingEnabled=false;if(flip){g.translate(x+w,y);g.scale(-1,1);g.drawImage(M.c,0,0)}else g.drawImage(M.c,x,y);g.restore();
  const tw=250,th=135,gen=genTerrain.n;for(let ty=0;ty<h;ty+=th)for(let tx=0;tx<w;tx+=tw){const q=Math.min(tw,w-tx),s=Math.min(th,h-ty);let any=false;for(let b=0;b<s&&!any;b+=2)for(let a=0;a<q;a+=2)if(M.u[(ty+b)*w+(flip?w-1-tx-a:tx+a)]){any=true;break}if(!any)continue;
      const body=mk(q*2,s*2),sol=mk(q,s);body._nsB=body;at(sol,M.c,1,-tx,-ty);when('art',()=>{const b=body.getContext('2d');b.save();b.imageSmoothingEnabled=false;b.translate(-tx*2,-ty*2);if(flip){b.translate(w*2,0);b.scale(-1,1)}b.drawImage(I.art,0,0);b.restore()});
      NS.kit.push({id:'COL',x:x+tx,y:y+ty,w:q,h:s,flip:false,body,solid:sol,emis:null,light:null})}
  NS.backArt=true;when('back',()=>{if(genTerrain.n!==gen)return;at(baCtx.canvas,I.back,.5,x,y)});
  const hc=mk(w,h);when('height',()=>{at(hc,I.height,1);const q=hc.getContext('2d');q.globalCompositeOperation='multiply';q.fillStyle='#ffff00';q.fillRect(0,0,w,h);/* no blue: how the light knows it's a statue */q.globalCompositeOperation='destination-in';at(hc,M.c,1);if(genTerrain.n===gen)colBury({x,y,c:hc})});
  (NS.colH||(NS.colH=[])).push({x,y,c:hc,gen});return{x,y,w,h,flip}}
// the part under the ground doesn't catch the light either
function colBury(o){if(!NS.lip)return;const q=o.c.getContext('2d');q.save();q.setTransform(1,0,0,1,-o.x,-o.y);q.globalCompositeOperation='destination-out';q.fillStyle='#000';q.fill(NS.lip);q.restore()}
function colHeights(){if(!NS.colH)return;NS.colH=NS.colH.filter(o=>o.gen===genTerrain.n);NS.colH.forEach(colBury);for(const o of NS.colH)(NS.carvH||(NS.carvH=[])).push({x:o.x,y:o.y,c:o.c})}
/* iron staples and timber decks: three px of solid each, on the art grid */
function colBar(g,x,y,w,wood){x=Math.round(x);y=Math.round(y);w=Math.round(w);const b=mk(w*2,6),s=mk(w,3),q=b.getContext('2d'),R=(c,a,e,i,j)=>{q.fillStyle=c;q.fillRect(a,e,i,j)};s.getContext('2d').fillStyle='#fff';s.getContext('2d').fillRect(0,0,w,3);
  if(wood){R('#23262e',0,0,w*2,6);for(let a=0,k=0;a<w*2;k++){const L=26+(v2h(k,x|0,y|0)*22|0),t=v2h(k,y|0,3);R(t<.3?'#7c8290':t<.75?'#959ba8':'#aab0bb',a+1,0,L-2,2);R(t<.5?'#4d525f':'#5c616e',a+1,2,L-2,3);if(v2h(k,x,9)<.4)R('#23262e',a+6+(L>>2),2,7,1);R('#23262e',a+3,1,1,1);R('#23262e',a+L-5,1,1,1);a+=L}}
  else{R('#171c26',0,0,w*2,6);R('#d3deec',0,0,w*2,1);R('#98a6bd',0,1,w*2,1);R('#606c82',1,2,w*2-2,2);R('#d3deec',0,0,3,3);R('#d3deec',w*2-3,0,3,3)}
  b._nsB=b;g.fillStyle='#fff';g.fillRect(x,y,w,3);NS.kit.push({id:'COLR',x,y,w,h:3,flip:false,body:b,solid:s,emis:null,light:null});NS.labRungs.push([x,y,w])}
// the timber behind the decks: posts, a beam under each deck, a brace between. Drawn on the back layer, so nobody bumps into it
function colPost(x,y0,y1){const g=baCtx;NS.backArt=true;g.fillStyle='#15171d';g.fillRect(x-4,y0,8,y1-y0);g.fillStyle='#939ba7';g.fillRect(x-3,y0,2,y1-y0);g.fillStyle='#8b8f9b';g.fillRect(x-1,y0,3,y1-y0);g.fillStyle='#4c505b';g.fillRect(x+2,y0,1,y1-y0);for(let y=y0+9;y<y1;y+=26){g.fillStyle='#15171d';g.fillRect(x-4,y,8,1);g.fillStyle='#acb0b9';g.fillRect(x-3,y+1,6,1);g.fillStyle='#232b37';g.fillRect(x-1,y+2,2,2)}}
function colBeam(x,y,w){const g=baCtx;g.fillStyle='#15171d';g.fillRect(x-3,y+3,w+6,7);g.fillStyle='#b4b8c3';g.fillRect(x-2,y+3,w+4,2);g.fillStyle='#6f7480';g.fillRect(x-2,y+5,w+4,3);for(let i=0;i<30;i++){g.fillStyle='#15171d';g.fillRect(x+4+i,y+8+i*.86|0,4,3);g.fillStyle='#7d828f';g.fillRect(x+5+i,y+8+i*.86|0,2,2)}}
/* the layout: which statue, which way round, and what stands either side. Returned entries go through the drowned city's own builder */
function colWant(seed,c,mode){if(GEN_TPL)return GEN_TPL==='colossus';if(!c||c.gaunt||c.train||NS.drowned||NS.labTestOn||/(^#|&)bldtest\b/.test(location.hash))return false;if(c.map&&c.map!=='any')return c.map==='colossus';
  return mode!=='online'&&/(^#|&)colossus\b/.test(location.hash)}
function colLay(lay,TW,SPAN,pickK){const k=colKind(),C=COLS[k];lay.length=0;
  if(k==='sleeper'){const mid=Math.round(W/2+rnd(-14,14));lay.push(['T',rnd(22,36),rnd(C.towers[0],C.towers[1])],['COL',k,mid],['T',W-rnd(22,36)-TW,rnd(C.towers[2],C.towers[3])]);return{kind:'colossus',k,mid,span:[mid-C.need[0],mid+C.need[1]],start:[16,TW+230]}}
  const mid=Math.round(TW+70+C.need[0]+rnd(14,34)),r=mid+C.need[1];
  lay.push(['T',rnd(26,44),rnd(C.towers[0],C.towers[1])],['COL',k,mid]);const n=Math.max(1,Math.floor((W-60-r-TW-30)/SPAN)),bx=W-50-TW-n*SPAN;if(bx>r+16)lay.push(['B',bx,n,rnd(C.deck[0],C.deck[1]),pickK('K05')]);lay.push(['T',W-50-TW,rnd(C.towers[2],C.towers[3])]);
  return{kind:'colossus',k,mid,span:[mid-C.need[0],mid+C.need[1]],start:[20,TW+90]}}
// the first or last stone px of a statue in one row, looking out from x (statue px, y up)
function colEdge(k,y,from,dir){const D=COLD[k],M=colMask(k),r=Math.round(D.oy-y),i=x=>x>=0&&x<D.w&&r>=0&&r<D.h&&M.u[r*D.w+x];let x=Math.round(D.ox+from),n=0;while(!i(x)&&n<70){n++;const a=x+(n%2?n:-n);x=a}if(!i(x))return null;while(i(x))x+=dir;return x-D.ox}
// a small piece on its own: left edge at x, on the water or lifted onto rock
function colPiece(g,k,x,wl,flip){const P=COLP[k];return colStamp(g,k,flip?x+P.w+P.x:x-P.x,wl-(P.up||0),flip)}
function colBuild(g,L,mir,rockArt,RW){const[,k,m]=L,C=COLS[k],cx=mir?W-m:m,f=(x,w=0)=>cx+(mir?-x-w:x);
  // the rock it stands on, then the statue
  for(const x of C.rocks)rockArt(Math.round(f(x,RW)),1,Math.round(rnd(-6,16)));
  for(const[x,y0,y1]of C.posts||[])colPost(Math.round(f(x)),sump-y1,sump-y0);
  for(const[x,y0,y1]of C.chains||[]){const X=Math.round(f(x)),q=baCtx;for(let y=Math.round(sump-y1),k=0;y<sump-y0;y+=3,k++){q.fillStyle='#10131a';q.fillRect(X-2,y,4,3);q.fillStyle=k%2?'#8f98a8':'#c9d2e0';q.fillRect(X-1,y,k%2?1:2,2)}}
  for(const[x,y,w]of C.decks||[])colBeam(Math.round(f(x,w)),sump-y,w);
  colStamp(g,k,cx,sump,mir);for(const[x,y,w]of C.decks||[])colBar(g,f(x,w),sump-y,w,1);
  // staples: at a fixed x, or hammered into the statue's own edge at that height ('R' right side, 'L' left, 'C' from a given x)
  for(const[x,y,w,s,from=0,d]of C.rungs||[]){let X=x;if(s){const L_=s==='L'||d==='L',e=colEdge(k,y-1,from,L_?-1:1);if(e===null)continue;X=L_?e-w+5:e-4}colBar(g,f(X,w),sump-y,w)}
  for(const[x,y,r]of C.lights||[])NS.roomLights.push({x:f(x),y:sump-y,r,c:[255,176,96],i:.62,h:.06,ph:NS.roomLights.length});
  S.nave=null;if(C.lamp){const x=Math.round(f(C.lamp[0]));S.nave={ch:[{x,y:sump-C.lamp[1],ay:0,vy:0,st:0,hit:[],lamp:1}],br:[]}}
  NS.tpl.x=cx;NS.tpl.mid=cx;NS.tpl.mir=mir;NS.tpl.top=sump-C.high;const iv=([a,b])=>mir?[W-b,W-a]:[a,b];NS.tpl.span=iv(NS.tpl.span);NS.tpl.start=iv(NS.tpl.start)}
// once the ground is final: hang the lantern from whatever stone is over it
function colHang(){if(!colOn()||!S.nave)return;for(const c of S.nave.ch){let y=c.y-COLK.lamp.hh*2-6;while(y>60&&!isSolid(c.x,y))y--;c.ay=y+1;if(y<=60)c.st=3}}
// is there a staple or a deck within a stride of this box?
function colNear(g){return(NS.labRungs||[]).some(([x,y,w])=>g.x1>x-34&&g.x0<x+(w||11)+34&&g.y1>y-40&&g.y0<y+50)}
function colOn(){return!!(NS.tpl&&NS.tpl.kind==='colossus')}
/* ---- where people stand (sim) ---- */
function colSpot(role,taken){const T=NS.tpl,X=T.x,up=(a,b,x0,x1)=>tplStands(x0,x1,sump-b,sump-a,false).filter(p=>!isRung(p[0],p[1]+1)),pick=(l,g=20)=>tplPick(l,taken,g);
  if(role==='start')return tplStart(tplStands(T.start[0],T.start[1],60,sump-22,false),taken)||tplStart(tplStands(T.mir?X:20,T.mir?W-20:X,60,sump-22,false),taken);
  if(role==='top')return pick(up(...(T.k==='saint'?[430,630,X-260,X+260]:[190,440,T.span[0],T.span[1]])))||pick(up(180,630,T.span[0],T.span[1]));if(role==='mid')return pick(up(110,430,T.span[0],T.span[1]))||pick(up(20,630,T.span[0],T.span[1]));
  return pick(up(14,150,T.span[0]+90,T.span[1]))||pick(up(14,630,T.span[0],T.span[1]))}
function colRole(o){const r=Math.random();if(o.boss||o.prior||o.warden)return'top';if(risenRusher(o))return r<.5?'low':'mid';return r<.55?'top':'mid'}
/* ---- drawing ---- */
function colLamp(){if(COLI.lamp)return COLI.lamp;const c=mk(104,176),g=c.getContext('2d'),I=['#0c1018','#1d2430','#343e50','#5d6b84','#96a6c0'],R=(k,x,y,w,h)=>{g.fillStyle=I[k]||k;g.fillRect(x,y,w,h)};
  // ring, crown, roof
  R(0,44,0,16,16);R(3,46,2,12,12);g.clearRect(49,5,6,6);R(0,36,16,32,8);R(3,38,17,28,5);R(4,38,17,28,2);
  for(let k=0;k<26;k++){const hw=16+k*1.25;R(0,52-hw-1|0,24+k,hw*2+2|0,1);R(k%7===6?1:2,52-hw|0,24+k,hw*2|0,1);R(3,52-hw*.55|0,24+k,2,1);R(3,52+hw*.45|0,24+k,2,1);R(4,52-hw|0,24+k,3,1)}
  R(0,0,49,104,9);R(3,2,50,100,6);R(4,2,50,100,2);for(let k=0;k<9;k++)R(1,8+k*11,53,3,3);
  // glass
  R(0,6,58,92,92);for(let y=60;y<148;y++)for(let x=9;x<95;x++){const d=Math.hypot((x-52)*1.05,(y-112)*.8),q=(x>>1)+(y>>1),t=d<13?'#fff6d6':d<24?'#ffe08a':d<36?(q%2?'#ffc65a':'#ffb63e'):d<48?'#f09a2e':'#b8641d';R(t,x,y,1,1)}
  for(const x of[8,29,50,71,92]){R(0,x-1,58,6,92);R(x===8||x===92?3:2,x,58,4,92);R(4,x,58,1,92)}for(const y of[78,102,126]){R(0,8,y-1,88,5);R(2,8,y,88,3);R(3,8,y,88,1)}
  for(const x of[18.5,39.5,60.5,81.5]){R(0,x-3|0,88,7,7);R(3,x-2|0,89,5,5)}
  // foot
  R(0,0,148,104,10);R(3,2,149,100,7);R(4,2,149,100,2);for(let k=0;k<10;k++){const hw=34-k*2.8;R(0,52-hw-1|0,158+k,hw*2+2|0,1);R(k<2?3:2,52-hw|0,158+k,hw*2|0,1)}R(0,47,166,10,10);R(3,49,167,6,6);
  return COLI.lamp=c}
function colLights(L){if(!S.nave)return;for(const c of S.nave.ch)if(c.lamp&&c.st<2)L.push({x:c.x,y:c.y-30,r:COLK.lamp.r,c:[255,184,92],i:.95*(.95+.05*Math.sin(time*3.1)),h:.1})}
function colDraw(){if(!colOn())return;const T=NS.tpl,C=COLS[T.k],f=x=>T.x+(T.mir?-x:x),P=NAVE.spr||naveSprites(),x0=cam.x-60,x1=cam.x+cw/scale+60;ctx.save();ctx.imageSmoothingEnabled=false;
  for(let i=0;i<(C.candles||[]).length;i++){const[a,b]=C.candles[i],x=Math.round(f(a)),y=sump0()-b,h=5+(i*7)%6;if(!isSolid(x,y+2)||isSolid(x,y-3))continue;ctx.fillStyle='#d3cbb8';ctx.fillRect(x-1.5,y-h,3,h);ctx.fillStyle='#7f7a70';ctx.fillRect(x+.5,y-h,1,h);ctx.drawImage(P.fl[Math.floor(time*8+i*1.7)%3],x-2,y-h-7,4,7)}
  if(S.nave)for(const c of S.nave.ch){if(!c.lamp||c.st===3||c.x<x0||c.x>x1)continue;const q=colLamp();ctx.save();
    if(c.st===0){const ln=c.y-80-c.ay;ctx.translate(c.x,c.ay);ctx.rotate(reduce?0:Math.sin(time*.5+c.x)*.014);ctx.drawImage(P.chain,0,0,6,Math.max(1,Math.round(ln*2)),-1.5,0,3,ln);ctx.translate(0,ln);ctx.drawImage(q,-26,-4,52,88)}
    else{ctx.translate(c.x,c.y+8);ctx.rotate(c.st===2?.22*(Math.round(c.x)%2?1:-1):Math.sin(c.y*.02)*.12);if(c.st===2){ctx.filter='brightness(.42) saturate(.4)'}ctx.drawImage(q,-26,-88,52,88);ctx.filter='none'}ctx.restore()}
  ctx.restore()}
/* where the water starts in the drowned city. The statue needs a taller world than anything else, and all of it above the water */
function colSump(){return GEN_TPL==='colossus'?H-COLK.deep:Math.round(H*.6)}
function sump0(){return BHZ.s}
// have the pictures ready before the first battle asks for them
setTimeout(()=>{try{colPre()}catch(e){}},400);
