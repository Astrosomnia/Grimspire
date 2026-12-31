/* ==== THE GLAZIER (26 Dec, Jarred) ==== what the glass is for once a floor's over, and how Panes are found. The menu version: no room to walk round yet
   After every floor but the last, and after its reward, you stop at his bench.
     The purse  GT.glass, and GT.heap for how much of it is which colour. Everything you earn, each in its own colour, and all of it by
                breaking (30 Dec, Jarred: "Every earned pane comes home"; purse.js): for a Miracle, for a Consecrate, against a full window, or when the floor's won. Too little to buy anything and there's no visit, only a line on the way past; the first meeting waits for it
     The bench  GT.bench: four drawings a climb, rolled the first time you see him, out of the ones he has. One is always one you've never bought, if there is one
                He starts with none (Jarred, 26 Dec: "I'd rather start with 0, but be able to pay for one or two"). Each person has one deed (PANES.feat), and doing it
                finds them, so what you did on the first floor decides who's on the bench the first time you meet him: two at most. Fewer than four, and
                whoever you find later in the climb is added. Nothing on screen mentions any of it until you've met him
     Colour     GT.hue: he can only cut a colour you've broken this climb. The rest stay on show, uncut, so you know what to bring. Colours are never spent
     White      one is always there, for GLZ.clear, whatever colours you've brought and whoever's on the bench: one hit, then it's gone (panes.js)
     Glass      12, 22 for the strong ones (30 Dec: were 10 and 18, before unbroken glass came home), and each visit he'll let one of the ordinary ones go for 8 (GLZ.deal). It's meant to cost (27 Dec, Jarred: "Getting them should be cool, not a matter of course"). Mending is full price.
   For good, in the browser with the run record: rec.panes = drawings earned by deed, rec.win = Panes you've bought at least once, whose Portraits stand in the
   Great Window. rec.did = how often each Feat's been pulled, over every climb.
   Everything here happens between floors, so none of it is in the sim except glzFeat, glzBroke and glzPay's counting. EVERY NUMBER IS IN GLZ. */
var GLZ={clear:7,deal:8,price:12,dear:22,show:4,first:2};
const GLZN={ruby:'red',magenta:'pink',gold:'gold',cobalt:'blue',viridian:'green',cyan:'pale blue',violet:'purple',amber:'orange'};
const GLZ_ART=['butcher','redhand','martyr','glutton','saint','ghost','steeplejack','mason','escape','diver','ferryman','anchor','banner','unresting'];// left to right in assets/glass/portraits-14c.webp: lit above, drawing below
const GLZ_SAY={first:'Empty your pockets.',then:'There\u2019s enough here to finish somebody.',swap:p=>'One each. I\u2019ll have '+p+' back, then?',who:'Who\u2019s carrying it?',clear:'It\u2019ll stop one. Just the one.',has:n=>n+' has one.',sold:['Look after that one.','Don\u2019t drop it.','They waited a long time for that.'],mend:'I only just fixed that one.',full:'One each. They\u2019re heavier than they look.',
  scrap:(c,had)=>(had?'Good '+had+', that. Nobody to put it in.':'You\u2019ve brought me nothing with any colour in it.')+' I\u2019ve a bit of '+c+' lying about.',hue:c=>'No '+c+' in here. Bring me some.',short:'That\u2019s not enough glass.',none:'Nobody left to carry it.'};
/* ---- what he's doing when you come in ---- (pictures: Jarred, 27 Dec) one picture a visit, fetched while the rain's still on screen.
   x, y: the part that has to stay in view on a phone, as background-position. l: he talks on the left, because what matters is on the right. if: only turns up when
   it's true, and then it's three times as likely. say: his first words. Nothing comes round again until he's run out of other things to be doing.
   out: shop's closed (27 Dec, Jarred). Nobody there, nothing said, nothing for sale, and your glass stays in your pocket for next time. So never on the last visit of a climb */
const GLZ_ROOM={
  home:{x:42,y:28,say:['Wipe your feet.','Still raining, then.','Mind the glass.']},
  waits:{x:44,y:24,say:['Let\u2019s see what you\u2019ve broken.']},
  ruby:{x:29,y:28,if:()=>GT.hue.ruby,say:['That\u2019s a good red.']},
  diver:{x:58,y:44,l:1,if:()=>glzOn('diver'),say:['I can\u2019t get the hands right.']},
  sketch:{x:62,y:34,if:()=>glzOn('steeplejack'),say:['Fourth go at him.']},
  out:{x:62,y:42,w:1,if:()=>GT.floor<GT_STAGES-1&&glzOn('ghost')},
  hand:{x:54,y:50,l:1,if:()=>Object.values(GT.panes||{}).some(p=>p.st==='broken'),say:['Pass me that screw.']},
  city:{x:78,y:30,l:1,if:()=>(GT.fell||[]).length,say:['There used to be streets between those.']},
  nap:{x:22,y:34,say:['I was resting my eyes.']},
  sparrow:{x:55,y:44,say:['She was here first.']}};
const glzOn=id=>(GT.bench||[]).some(b=>b.id===id&&!b.sold);
function glzRoom(){if(GT_DEV.glz)return GT_DEV.glz;/* the test panel can ask for a picture by name */if(!glzMet())return'waits';GT.hue=GT.hue||{};const o=relRec();let seen=Array.isArray(o.rooms)?o.rooms.filter(k=>GLZ_ROOM[k]):[];const ok=Object.keys(GLZ_ROOM).filter(k=>!GLZ_ROOM[k].if||GLZ_ROOM[k].if());let L=ok.filter(k=>!seen.includes(k));if(!L.length){seen=seen.slice(-1);L=ok.filter(k=>!seen.includes(k))}
  L=L.flatMap(k=>Array(GLZ_ROOM[k].w||(GLZ_ROOM[k].if?3:1)).fill(k));const k=L[Math.random()*L.length|0]||'home';if(!GT.test){o.rooms=seen.concat(k);relSave(o)}return k}
const glzRoomSrc=k=>`assets/glass/glazier/${k}.webp`;
const glzRec=k=>{const o=relRec();return Array.isArray(o[k])?o[k]:[]};
const glzMet=()=>!!relRec().met;
const glzDrawn=id=>glzBought(id)||glzRec('panes').includes(id)||!!(GT&&(GT.newPane||[]).includes(id));
const glzBought=id=>glzRec('win').includes(id);
const glzCost=(id,full)=>PANES[id].dear?GLZ.dear:!full&&GT.deal===id?GLZ.deal:GLZ.price;
// which one's cheap this visit: somebody he can cut, so the least you can meet him with always buys someone
function glzDeal(){const L=GT.bench.filter(b=>!b.sold&&!PANES[b.id].dear),C=L.filter(b=>(GT.hue||{})[PANES[b.id].c]),k=gtRoll(C.length?C:L,1)[0];GT.deal=k?k.id:''}
/* (28 Dec, Jarred: "How the Glazier gets his initial drawings isn't entirely clear... make it clearer how and why and when and what") One rule: everybody has one deed. Do it, and
   he can draw them. Where it says so: under each heap at his bench, on the gaps in the Great Window, and on the 'Window drafted' note */
const GLZ_WAS={high:'chandelier',shave:'shieldbreak',steep:'blind',bowl:'slam'};// Feats that took over from another: what you'd done towards the old one still counts, up to two
const glzCount=id=>{const o=relRec(),D=o.did||{},f=PANES[id].feat;return(D[f]|0)||(GLZ_WAS[f]?Math.min(2,D[GLZ_WAS[f]]|0):0)||(PANES[id].deed>1&&f!=='high'&&f!=='shave'?Math.min(2,(o.draft||{})[PANES[id].c]|0):0)};// draft: the old count by colour, so nobody loses what they'd done
const glzNames=c=>Object.values(FEATS).filter(f=>f.p>0&&RC[f.c]===c).map(f=>f.n).join(' or ');
const glzDeed=id=>FEATS[PANES[id].feat].n+(PANES[id].deed>1?', '+(['','','twice','three times'][PANES[id].deed]||PANES[id].deed+' times'):'');
// who he's nearest to drawing in a colour, if you've started on anybody
const glzNext=c=>Object.keys(PANES).filter(k=>PANES[k].c===c&&PANES[k].deed>1&&!glzDrawn(k)&&glzFor(k)&&glzCount(k))[0]||'';
/* ---- counted while you fight ---- */
function glzFeat(id,team){if(!pnOn()||team!==GT.me||GT.test||!(FEATS[id].p>0))return;const k=Object.keys(PANES).find(x=>PANES[x].feat===id),n=k?glzCount(k)+1:0,o=relRec(),D=o.did&&typeof o.did==='object'?o.did:(o.did={});D[id]=Math.min(99,k?Math.max(n,(D[id]|0)+1):(D[id]|0)+1);relSave(o);
  if(k&&D[id]>=PANES[k].deed&&!glzDrawn(k)&&glzFor(k)){glzFind(k);if(glzMet())RUNX.found.push({pane:k})}}
function glzFind(k){const o=relRec();o.panes=glzRec('panes').concat(k);if(!GT.test)relSave(o);(GT.newPane||(GT.newPane=[])).push(k)}
const glzHome=team=>!!(S.cfg&&S.cfg.gaunt&&GT&&team===GT.me&&pnOn());// does glass this squad breaks go in the purse?
function glzBroke(team,cs){if(!pnOn()||team!==GT.me)return;purDue(cs.length);const B=GT.broke||(GT.broke={}),U=GT.hue||(GT.hue={});for(const c of cs){const k=RC[c];B[k]=(B[k]||0)+1;if(k!=='opal')U[k]=1}}
function glzPay(){if(!pnOn())return;const H=GT.heap||(GT.heap={});GT.paid=0;for(const k in GT.broke||{}){H[k]=(H[k]||0)+GT.broke[k];GT.paid+=GT.broke[k]}GT.glass=(GT.glass||0)+GT.paid;GT.broke={};for(const t of troopers)if(t.team===GT.me&&!t.alive){if(GT.panes)delete GT.panes[t.name];if(GT.clear)delete GT.clear[t.name]}}
/* ---- pictures ---- one cell of the sheet, as an element that fits whatever box it's given */
/* It's drawn on a grid of its own: one of its pixels to one CSS pixel, always a whole number of the screen's. A phone has two or three to spare and used them all, and the
   glass came out finer than the wall it hung in (27 Dec, Jarred: "a bit weirdly sharp on mobile"). Coarser than this and the faces go. The whole painting is winBig (window.js) */
/* (31 Dec, Jarred: "more closely align the orange ones") Two people who share a colour should share it. The Banner was painted 8 degrees redder than the Unresting, and darker; every other pair is within 4.
   [degrees round the wheel, brightness], on the coloured glass only, wherever a window's drawn */
const GLZ_TINT={banner:[5.5,1.1],unresting:[-2.5,.95]};
function glzTint(d,id){const T=GLZ_TINT[id];if(!T)return d;for(let j=0;j<d.length;j+=4){const r=d[j],g=d[j+1],b=d[j+2],M=Math.max(r,g,b),m=Math.min(r,g,b),c=M-m,k=Math.min(1,Math.max(0,(c-40)/45));if(!k)continue;let h=M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4;if(h>1.2&&h<5.5)continue;h=(h+T[0]/60+6)%6;
  const f=n=>{const q=(n+h)%6;return M-c*Math.max(0,Math.min(q,4-q,1))},v=1+(T[1]-1)*k;/* the usual wheel, back to red, green and blue */const o=[f(5),f(3),f(1)];for(let i=0;i<3;i++)d[j+i]=Math.min(255,(d[j+i]+(o[i]-d[j+i])*k)*v)}return d}
const GLZ_IM=new Image();let GLZ_RO=null;
function glzGrid(e){const w0=e.offsetWidth;if(!w0||!GLZ_IM.naturalWidth||e.closest('.gap'))return;const d=window.devicePixelRatio||1,w=Math.max(8,Math.round(w0*d/Math.max(1,Math.round(d)))),n=GLZ_ART.length,sw=GLZ_IM.naturalWidth/n,sh=GLZ_IM.naturalHeight/2,h=Math.round(w*sh/sw);let c=e.firstChild;if(c&&c.width===w)return;if(!c){c=document.createElement('canvas');e.append(c)}c.width=w;c.height=h;
  // halved until it's close: one big step down would skip pixels and sparkle
  let s=GLZ_IM,x=GLZ_ART.indexOf(e._id)*sw,y=e._lit?0:sh,W=sw,H=sh;while(W>w*2){const q=mk(Math.round(W/2),Math.round(H/2));q.getContext('2d').drawImage(s,x,y,W,H,0,0,q.width,q.height);s=q;x=y=0;W=q.width;H=q.height}
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,x,y,W,H,0,0,w,h);if(e._lit&&GLZ_TINT[e._id])try{const q=g.getImageData(0,0,w,h);glzTint(q.data,e._id);g.putImageData(q,0,0)}catch(e){}e.style.backgroundImage='none'}
GLZ_IM.onload=()=>document.querySelectorAll('.port').forEach(e=>e._id&&glzGrid(e));
function glzPort(id,lit){const e=document.createElement('i');e._id=id;e._lit=!!lit;if(!GLZ_IM.src)GLZ_IM.src='assets/glass/portraits-14c.webp';if(!GLZ_RO&&window.ResizeObserver)GLZ_RO=new ResizeObserver(L=>{for(const r of L)glzGrid(r.target)});if(GLZ_RO)GLZ_RO.observe(e);e.className='port'+(lit?' lit':'');e.style.backgroundPosition=`${GLZ_ART.indexOf(id)/(GLZ_ART.length-1)*100}% ${lit?0:100}%`;e.setAttribute('aria-hidden','true');return e}
function glzEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
/* a deed met, mid-fight: he has the drawing now */
function glzFound(id,by){const P=PANES[id],e=glzEl('div');e.id='relFound';e.className='pane';e.style.setProperty('--pc',V2.C[P.c]);e.append(glzPort(id,false));const d=glzEl('div');d.append(glzEl('b','',P.n),glzEl('span','',glzDeed(id)+(GT&&(GT.floor>=GT_STAGES||(GT.bench||[]).length>=GLZ.show)?'. The Glazier has the drawing.':'. The Glazier can cut this one now.')));e.append(d);runTab(e,'Window drafted');document.body.append(e);RUNX.el=e;RUNX.t=6;pnClink();sfx('assemble')}
/* ---- broken glass ---- small irregular pieces with a leaded edge, drawn a pixel at a time and blown up.
   A heap per colour lit this climb, named by the Feats that lit it, and one of plain glass for the kills. One total between them (Jarred: colours are never spent):
   the total is shared out by how much of each you lit, so they all shrink when you pay, and none of them runs out */
const GLZ_CLEAR=['#7f97b8','#f4faff','#33425e'];
function glzShard(g,x,y,r,rot,C,sd,poly){const v=k=>v2h(sd,k),n=poly?poly.length:4+(v(1)*2|0),P=poly||[];if(!poly)for(let i=0;i<n;i++){const a=rot+i/n*6.283+(v(10+i)-.5)*.7,q=r*(.72+v(20+i)*.42);P.push([Math.cos(a)*q*.78,Math.sin(a)*q*1.12])}
  const inn=(u,w)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const[a,b]=P[i],[d,e]=P[j];if(b>w!==e>w&&u<(d-a)*(w-b)/(e-b)+a)c=!c}return c},R=Math.ceil(r*1.3),cut=(v(3)-.5)*2;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const on=inn(i+.1,j+.1);if(!on){if(inn(i+1.1,j+.1)||inn(i-.9,j+.1)||inn(i+.1,j+1.1)||inn(i+.1,j-.9)){g.fillStyle='#04050a';g.fillRect(x+i|0,y+j|0,1,1)}continue}
    const top=!inn(i+.1,j-.9)||!inn(i-.9,j+.1),low=!inn(i+.1,j+1.1)||!inn(i+1.1,j+.1),f=i*cut+j;g.fillStyle=top?C[1]:low?C[2]:f<-r*.25?ftMix(C[0],C[1],.34):f>r*.4?ftMix(C[0],C[2],.45):C[0];g.fillRect(x+i|0,y+j|0,1,1)}}
function glzShardUrl(){if(V2.shard)return;V2.shard=1;const c=mk(13,17),g=c.getContext('2d');glzShard(g,6,8,7,0,GLZ_CLEAR,5,[[1.4,-7.4],[5.2,-1.6],[1.8,7.6],[-2.2,3.4],[-5.4,1.2]]);document.documentElement.style.setProperty('--shard',`url(${c.toDataURL()})`)}
const GLZ_MOST=26;
// a heap: as many rows as it takes, widest at the bottom. Drawn back to front, so one more piece lands on top of what's there
function glzHeap(cv,C,n,sd){const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);if(n<1)return;n=Math.min(GLZ_MOST,Math.round(n*1.5)+1);let m=2;while(m*(m+1)/2<n)m++;const L=[];let k=0;
  for(let r=0;r<m&&k<n;r++){const c=m-r,mid=(c-1)/2,o=[...Array(c).keys()].sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid));for(const i of o){if(k>=n)break;const a=v2h(k,sd+31),b=v2h(k,sd+57);L.push([w/2+(i-mid)*7.6+(a-.5)*4,h-7-r*5.6+(b-.5)*2.4,5+a*2.2,(b-.5)*2.6+(r?0:1.2),k]);k++}}
  for(const[x,y,r,a,q]of L.reverse())glzShard(g,Math.round(x),Math.round(y),r,a,C,q*7+sd*101)}
function glzHeaps(){const F=GT.feats||{},H=[],own=GT.heap||{};for(const c in GLZN)if((GT.hue||{})[c]){const ids=Object.keys(FEATS).filter(id=>FEATS[id].p>0&&RC[FEATS[id].c]===c&&F[id]);H.push({k:c,c:PNC[c],n:ids.length&&own[c]?ids.sort((a,b)=>F[b]-F[a]).slice(0,2).map(id=>FEATS[id].n):['His own']})}
  if(own.opal)H.push({k:'opal',c:GLZ_CLEAR,n:['Kills']});
  if(H.length>5)for(const h of H)h.n.length=1;
  for(const h of H){const e=h.el=glzEl('span','gheap'),cv=h.cv=mk(58,42),t=glzEl('span');cv.setAttribute('aria-hidden','true');if(V2.C[h.k]&&h.k!=='opal')e.style.setProperty('--pc',V2.C[h.k]);t.append(...h.n.map(n=>glzEl('b','',n)));e.append(cv,t)}return H}
// n of the purse has been counted out so far. A colour he can cut always shows at least one piece
const glzHeapN=(h,n)=>Math.max(n>0&&h.k!=='opal'?1:0,Math.round(((GT.heap||{})[h.k]||0)*(GT.glass>0?n/GT.glass:1)));
// paying takes from the biggest heap each time, and leaves one of every colour for as long as it can
function glzSpend(cost){GT.glass-=cost;const H=GT.heap||(GT.heap={});while(cost-->0){let b='',n=0;for(const k in H){const q=H[k]-(k==='opal'?0:1)+.001*(k==='opal');if(q>n){n=q;b=k}}if(!b)b=Object.keys(H).find(k=>H[k]>0);if(!b)break;H[b]--}}
/* ---- the bench ---- */
/* (27 Dec) the Saint keeps a kneeling trooper's shot, which Halo Guard's own Trait (Benediction) already does: he'd sell them nothing, so he doesn't offer it */
const glzFor=id=>!(id==='saint'&&facIs(3))&&!((id==='butcher'||id==='redhand')&&GT&&GT.oath==='gunner');// (28 Dec) nor the two who fight up close to a Gunner, who can't
function glzRoll(max=GLZ.show){const hue=GT.hue||(GT.hue={});if(!Object.keys(PANES).some(x=>glzDrawn(x)&&glzFor(x))){const k=gtRoll(Object.keys(PANES).filter(x=>!glzDrawn(x)&&PANES[x].deed>1&&glzFor(x)),14).sort((a,b)=>glzCount(b)-glzCount(a))[0];glzFind(k)}const all=Object.keys(PANES).filter(x=>glzDrawn(x)&&glzFor(x)),mix=gtRoll(all,all.length),out=[],take=f=>{const k=mix.find(x=>!out.includes(x)&&f(x));if(k&&out.length<max)out.push(k)};
  const can=x=>hue[PANES[x].c],cheap=x=>!PANES[x].dear;
  take(x=>can(x)&&cheap(x)&&!glzBought(x));take(x=>can(x)&&cheap(x));if(!out.some(x=>!glzBought(x)))take(x=>!glzBought(x));while(out.length<Math.min(max,all.length))take(()=>true);
  if(!out.some(can)){const s=out.find(cheap);if(s){hue[PANES[s].c]=1;GT.scrapHad=Object.keys(hue).filter(c=>c!==PANES[s].c)[0]||'';GT.scrap=PANES[s].c}}
  return gtRoll(out,out.length).map(id=>({id,sold:0}))}
function glzShop(then){if(!pnOn()||!GT.roster||!GT.roster.length){then();return}if((GT.glass||0)<(glzMet()?GLZ.clear:GLZ.deal)){if(glzMet())taleEmpty(then);else then();return}if(!glzBench()){then();return}GT.room=glzRoom();new Image().src=glzRoomSrc(GT.room);taleGlazier(!glzMet(),()=>glzOpen(then))}
function glzBench(){if(!pnOn()||!GT.roster||!GT.roster.length)return false;GT.panes=GT.panes||{};GT.benchNew=!GT.bench;if(GT.benchNew)GT.bench=glzRoll(glzMet()?GLZ.show:GLZ.first);else for(const id of gtRoll(Object.keys(PANES).filter(x=>glzDrawn(x)&&glzFor(x)&&!GT.bench.some(B=>B.id===x)),12))if(GT.bench.length<GLZ.show)GT.bench.push({id,sold:0});glzDeal();return true}
function glzOpen(then){
  const P=$('#gtPick'),L=$('#gtPickL'),one=a=>a[Math.random()*a.length|0],rec=relRec();let sel=null,swap=null,shown=0,raf=0;const first=!rec.met,wait=ms=>setTimeout(()=>{if(first&&say===GLZ_SAY.first&&!P.hidden&&box.isConnected)talk(GT.scrap?GLZ_SAY.scrap(GLZN[GT.scrap],GLZN[GT.scrapHad]):GLZ_SAY.then)},ms);let say=GT.scrap&&GT.benchNew&&!first?GLZ_SAY.scrap(GLZN[GT.scrap],GLZN[GT.scrapHad]):rec.met?one((GLZ_ROOM[GT.room]||GLZ_ROOM.home).say||['']):GLZ_SAY.first;if(GT.room==='out')say='';if(!rec.met&&!GT.test){rec.met=1;relSave(rec)}
  glzShardUrl();$('#gtPickH').textContent='The Glazier';$('#gtPickTxt').hidden=true;P.classList.remove('crate');
  const box=glzEl('div','glzB'),pic=glzEl('div','gpic'),bub=glzEl('p','gsay'),bar=glzEl('div','gbar'),tot=glzEl('div','gtot'),purse=glzEl('span','purse'),paid=glzEl('small'),hues=glzEl('div','gheaps'),cards=glzEl('div','gcards'),wht=glzEl('button','gwht'),sq=glzEl('div','gsq'),go=glzEl('button','go','Back up');go.type='button';
  bub.setAttribute('aria-live','polite');pic.append(bub);tot.append(purse,paid);if(GT.paid)paid.textContent=GT.paid+' broken on that floor';bar.append(hues,tot);if(GT.room==='out'){box.classList.add('shut');box.append(pic,bar)}else box.append(pic,bar,cards,sq);L.replaceChildren(box,go);
  const room=k=>{const R=GLZ_ROOM[k]||GLZ_ROOM.home;/* the painting, in the rooms' own pixels and moving (workshop.js). If it can't be read, the painting as it was */pic.querySelector('canvas')?.remove();const b=(GT.bench||[]).find(b=>!b.sold)||(GT.bench||[])[0];pic.classList.add('own');pic.prepend(glzPic(k,b&&PANES[b.id]?V2.C[PANES[b.id].c]:'',()=>pic.classList.remove('own')));pic.dataset.room=k;pic.classList.toggle('l',!!R.l);pic.style.setProperty('--gx',R.x+'%');pic.style.setProperty('--gy',R.y+'%');pic.style.setProperty('--gi',`url(${glzRoomSrc(k)})`);pic.style.setProperty('--gm',raMask())};room(GLZ_ROOM[GT.room]?GT.room:'home');
  const talk=t=>{bub.hidden=!t;say=t;bub.textContent=t;bub.classList.remove('in');void bub.offsetWidth;bub.classList.add('in')},no=b=>{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx('clink')};
  const buy=(id,name,cost,line)=>{glzSpend(cost);GT.panes[name]={id,st:'lit'};const now=!glzBought(id);(GT.cut||(GT.cut=[])).push({id,n:name,f:GT.floor,first:now});if(now&&!GT.test){const o=relRec();o.win=glzRec('win').concat(id);o.who=Object.assign({},o.who,{[id]:name});o.whoN=Object.assign({},o.whoN,{[id]:o.runs||1});relSave(o)}pnClink();sfx('assemble');sel=null;talk(line);paint(name)};
  const coins=()=>{purse.replaceChildren(glzEl('i'),glzEl('b','',String(Math.round(shown))));purse.setAttribute('aria-label',Math.round(shown)+' glass')};
  const count=()=>{const d=GT.glass-shown;if(P.hidden||!box.isConnected)return;if(Math.abs(d)<.5||reduce){shown=GT.glass;coins();heaps();return}shown+=Math.sign(d)*Math.max(.35,Math.abs(d)*.09);coins();heaps();raf=requestAnimationFrame(count)};
  let heapK='';const H=glzHeaps(),heaps=()=>{const n=Math.round(shown),k=H.map(h=>glzHeapN(h,n)).join();if(k===heapK)return;const more=heapK&&n>+heaps.n;heaps.n=n;heapK=k;H.forEach((h,i)=>{const q=+k.split(',')[i];glzHeap(h.cv,h.c,q,i);h.el.classList.toggle('none',!q)});if(more||!heaps.t||performance.now()-heaps.t>90){heaps.t=performance.now();sfx('clink')}};
  const paint=(lit)=>{const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k;cancelAnimationFrame(raf);if(!paint.on){paint.on=1;coins();setTimeout(()=>{if(box.isConnected)count()},reduce?0:650)}else count();
    {const all=GT.roster.every(r=>(GT.clear||{})[r.name]);wht.type='button';wht.dataset.k='clear';wht.className='gwht'+(sel==='clear'?' sel':'')+(all?' sold':GT.glass<GLZ.clear?' short':'');wht.disabled=all;wht.setAttribute('aria-pressed',String(sel==='clear'));const d=glzEl('span'),pr=glzEl('span','purse');d.append(glzEl('b','','White Pane'),glzEl('small','','For anybody, whatever colours you brought. It stops the next hit dead, then it\u2019s gone'));pr.append(glzEl('i'),glzEl('b','',String(GLZ.clear)));wht.replaceChildren(glzWhite(),d,pr);
      wht.onclick=()=>{if(GT.glass<GLZ.clear){talk(GLZ_SAY.short);no(wht);return}swap=null;sel=sel==='clear'?null:'clear';if(sel){sq.scrollIntoView({block:'nearest'});talk(GLZ_SAY.who);pnTone(1975.5,.5,.05)}paint()}}
    cards.dataset.n=GT.bench.length;cards.replaceChildren(...GT.bench.map(B=>{const id=B.id,Q=PANES[id],can=!!(GT.hue||{})[Q.c],cost=glzCost(id),b=glzEl('button','gcard'+(can?' can':'')+(B.sold?' sold':'')+(sel===id?' sel':'')+(can&&GT.glass<cost&&!B.sold?' short':''));b.type='button';b.dataset.k=id;b.style.setProperty('--pc',V2.C[Q.c]);b.setAttribute('aria-pressed',String(sel===id));
      const d=glzEl('span','gtx');d.append(glzEl('b','',Q.n),glzEl('small','',Q.lit),glzEl('u','',glzNames(Q.c)));const pr=glzEl('span','purse');pr.append(glzEl('i'),glzEl('b','',String(cost)));if(cost<glzCost(id,1)){const was=glzEl('s','',String(glzCost(id,1)));was.setAttribute('aria-label','was '+glzCost(id,1));pr.append(was)}if(!B.sold)d.append(pr);
      b.append(glzPort(id,can),d);if(B.sold){b.disabled=true;return b}
      b.addEventListener('click',()=>{if(!can){talk(GLZ_SAY.hue(GLZN[Q.c]));no(b);return}if(GT.glass<cost){talk(GLZ_SAY.short);no(b);return}swap=null;sel=sel===id?null:id;if(sel){sq.scrollIntoView({block:'nearest'});talk(GLZ_SAY.who);pnTone(1975.5,.5,.05)}paint()});return b}),wht);
    sq.replaceChildren(...GT.roster.map(r=>{const p=GT.panes[r.name],Q=p&&PANES[p.id],cw=sel==='clear',wh=!!(GT.clear||{})[r.name],free=cw?!wh:glzFree(r.name),mend=p&&p.st==='broken',b=glzEl('button','gsqb'+(Q?' '+p.st:' none')+(sel&&(free||swap===r.name)?' ask':sel?' may':'')+(lit===r.name?' new':''));b.type='button';b.dataset.k='t'+r.name;b.style.setProperty('--pc',Q?PNC[Q.c][0]:'#0000');b.style.setProperty('--pd',Q?PNC[Q.c][2]:'#0000');if(sel)b.style.setProperty('--ac',cw?V2.C.opal:V2.C[PANES[sel].c]);
      const d=glzEl('span');d.append(glzEl('b','',r.name));d.append(glzEl('small','',Q?Q.n:r.hp+' health'));b.append(glzEl('i'),d);if(wh){const w=glzEl('i','wp');w.setAttribute('role','img');w.setAttribute('aria-label','White Pane');b.append(w)}if(mend&&!sel){const pr=glzEl('span','purse');pr.append(glzEl('i'),glzEl('b','',String(glzCost(p.id,1))));b.append(pr);b.setAttribute('aria-label','Mend '+Q.n+' for '+r.name+', '+glzCost(p.id,1)+' glass')}
      b.addEventListener('click',()=>{if(cw){if(wh){talk(GLZ_SAY.has(r.name));no(b);return}glzSpend(GLZ.clear);(GT.clear||(GT.clear={}))[r.name]=1;pnClink();sfx('assemble');sel=null;talk(GLZ_SAY.clear);paint(r.name);return}if(sel){if(!free&&swap!==r.name){swap=r.name;talk(GLZ_SAY.swap(Q.n.replace(/^The /,'the ')));paint();return}if(!free){const o=GT.bench.find(x=>x.id===p.id);if(o)o.sold=0}swap=null;const id=sel,B=GT.bench.find(x=>x.id===id);B.sold=1;buy(id,r.name,glzCost(id),one(GLZ_SAY.sold));return}
        if(mend){const c=glzCost(p.id,1);if(GT.glass<c){talk(GLZ_SAY.short);no(b);return}buy(p.id,r.name,c,GLZ_SAY.mend)}else if(p)no(b)});return b}));
    if(f){const n=[...box.querySelectorAll('button')].find(x=>x.dataset.k===f&&!x.disabled)||(sel&&sq.querySelector('.ask'));if(n&&!coarse)n.focus({preventScroll:true})}};
  go.addEventListener('click',()=>{cancelAnimationFrame(raf);P.classList.remove('glz');P.hidden=true;then()});
  hues.replaceChildren(...H.map(h=>h.el));hues.classList.toggle('many',H.length>5);hues.dataset.n=H.length;glzMore(L);P.hidden=false;flowScreen(1);P.classList.add('glz');talk(say);paint();wait(2400);flowDeal('.gcard');if(!coarse&&!FLOW.deal){const f=cards.querySelector('.can:not(.short)')||go;f.focus({preventScroll:true})}}
/* the page is longer than a phone, and nothing said so (27 Dec, Jarred: "it was NOT clear to me that I could scroll down"). Says so until the bottom's in sight */
let GLZ_MO=null;
function glzMore(L){const P=$('#gtPick'),see=()=>P.classList.toggle('more',P.classList.contains('glz')&&P.scrollHeight-P.clientHeight-P.scrollTop>70);
  if(!P.querySelector('.gmore')){const d=glzEl('div','gmore'),b=glzEl('button','','More below');b.type='button';b.addEventListener('click',()=>P.scrollBy({top:P.clientHeight*.7,behavior:reduce?'auto':'smooth'}));d.append(b);P.append(d);P.addEventListener('scroll',see,{passive:true});addEventListener('resize',see);if(window.ResizeObserver)GLZ_MO=new ResizeObserver(see);if(GLZ_MO)GLZ_MO.observe(L)}
  setTimeout(see,0)}
/* (28 Dec, Jarred: "White Pane might not be totally obvious enough in the shop") clear glass with nobody in it, in a frame like everyone else's */
function glzWhite(){const c=mk(34,48),g=c.getContext('2d'),L=['#6f8098','#a9b9cf','#dfeaf6','#ffffff'],R=raNew(34,48);R.lan(2,1,30,46,(x,y,e,u)=>{if(e<1.6){g.fillStyle='#0a0c12';g.fillRect(x,y,1,1);return}const a=x+y,b=x-y+99,lead=a%9===0||b%9===0,q=v2h(a/9|0,b/9|0,2);g.fillStyle=lead?'#1b2230':L[Math.max(0,Math.min(3,(q*2.6+(y<20?1:.2)+(u<-6?.6:0))|0))];g.fillRect(x,y,1,1);if(!lead&&(a+1)%9===0&&y<32){g.fillStyle='#ffffff';g.fillRect(x,y,1,1)}},{rise:26});c.className='wpc';c.setAttribute('aria-hidden','true');return c}
const glzFree=n=>!GT.panes[n]||GT.panes[n].st==='broken';
/* ---- the Great Window: everybody you've found, everybody he has a drawing of, and the gaps ---- */
let WINSEL=null;
// winShow() is in window.js
// glzLast(), what's left in the window when a floor's won, is in purse.js
