/* ==== THE GLAZIER (26 Dec, Jarred) ==== what the glass is for once a floor's over, and how Panes are found. The menu version: no room to walk round yet
   After every floor but the last, and after its reward, you stop at his bench.
     The purse  GT.glass, and GT.heap for how much of it is which colour. Only glass you BROKE (26 Dec, Jarred: "Gaining them doesn't cut it. You have to
                shatter"): the twelve panes of a Miracle, the four of a Consecrate, each in its own colour. Glass left hanging in the window pays nothing,
                nor does clearing the floor. Too little to buy anything and there's no visit, only a line on the way past; the first meeting waits for it
     The bench  GT.bench: four drawings a climb, rolled the first time you see him, out of the ones he has. One is always one you've never bought, if there is one
                He starts with none (Jarred, 26 Dec: "I'd rather start with 0, but be able to pay for one or two"). The first Feat you pull in a colour finds
                somebody, so what you did on the first floor decides who's on the bench the first time you meet him: two at most. Fewer than four, and
                whoever you find later in the climb is added. Nothing on screen mentions any of it until you've met him
     Colour     GT.hue: he can only cut a colour you've broken this climb. The rest stay on show, uncut, so you know what to bring. Colours are never spent
     Glass      two prices. Mending a broken Pane costs what that Pane costs
   For good, in the browser with the run record: rec.panes = drawings earned by deed, rec.win = Panes you've bought at least once, whose Portraits stand in the
   Great Window. A deed is always the Pane's own colour of Feat, some number of times in one climb.
   Everything here happens between floors, so none of it is in the sim except glzFeat, glzBroke and glzPay's counting. EVERY NUMBER IS IN GLZ. */
var GLZ={price:8,dear:14,show:4,first:2};
const GLZN={ruby:'red',magenta:'pink',gold:'gold',cobalt:'blue',viridian:'green',cyan:'pale blue',violet:'purple',amber:'orange'};
const GLZ_ART=['butcher','redhand','martyr','glutton','saint','ghost','mason','escape','diver','ferryman','anchor','unresting'];// left to right in assets/glass/portraits.webp: lit above, drawing below
const GLZ_SAY={first:'Empty your pockets.',then:'There\u2019s enough here to finish somebody.',swap:p=>'One each. I\u2019ll have '+p+' back, then?',back:['Wipe your feet.','Still raining, then.','Mind the glass.','Let\u2019s see what you\u2019ve broken.'],who:'Who\u2019s carrying it?',sold:['Look after that one.','Don\u2019t drop it.','They waited a long time for that.'],mend:'I only just fixed that one.',full:'One each. They\u2019re heavier than they look.',
  scrap:(c,had)=>(had?'Good '+had+', that. Nobody to put it in.':'You\u2019ve brought me nothing with any colour in it.')+' I\u2019ve a bit of '+c+' lying about.',hue:c=>'No '+c+' in here. Bring me some.',short:'That\u2019s not enough glass.',none:'Nobody left to carry it.'};
const glzRec=k=>{const o=relRec();return Array.isArray(o[k])?o[k]:[]};
const glzMet=()=>!!relRec().met;
const glzDrawn=id=>glzBought(id)||glzRec('panes').includes(id)||!!(GT&&(GT.newPane||[]).includes(id));
const glzBought=id=>glzRec('win').includes(id);
const glzCost=id=>PANES[id].dear?GLZ.dear:GLZ.price;
const glzDeed=id=>{const D=PANES[id].deed;return D.any?Object.values(FEATS).filter(f=>f.p>0&&RC[f.c]===PANES[id].c).map(f=>f.n).join(' or '):D.at<2?FEATS[D.f].n:FEATS[D.f].n+', '+(['','once','twice','three times','four times','five times'][D.at]||D.at+' times')+' in one climb'};
/* ---- counted while you fight ---- */
function glzFeat(id,team){if(!pnOn()||team!==GT.me)return;const f=FEATS[id];if(!(f.p>0))return;if(GT.test)return;const n=(GT.feats||{})[id]||0;
  for(const k in PANES){const P=PANES[k],D=P.deed;if((D.any?P.c!==RC[f.c]:D.f!==id)||n<D.at||glzDrawn(k))continue;glzFind(k);if(glzMet())RUNX.found.push({pane:k,by:D.any?id:''})}}
function glzFind(k){const o=relRec();o.panes=glzRec('panes').concat(k);if(!GT.test)relSave(o);(GT.newPane||(GT.newPane=[])).push(k)}
function glzBroke(team,cs){if(!pnOn()||team!==GT.me)return;const B=GT.broke||(GT.broke={}),U=GT.hue||(GT.hue={});for(const c of cs){const k=RC[c];B[k]=(B[k]||0)+1;if(k!=='opal')U[k]=1}}
function glzPay(){if(!pnOn())return;const H=GT.heap||(GT.heap={});GT.paid=0;for(const k in GT.broke||{}){H[k]=(H[k]||0)+GT.broke[k];GT.paid+=GT.broke[k]}GT.glass=(GT.glass||0)+GT.paid;GT.broke={};for(const t of troopers)if(t.team===GT.me&&!t.alive&&GT.panes)delete GT.panes[t.name]}
/* ---- pictures ---- one cell of the sheet, as an element that fits whatever box it's given */
function glzPort(id,lit){const e=document.createElement('i');e.className='port'+(lit?' lit':'');e.style.backgroundPosition=`${GLZ_ART.indexOf(id)/(GLZ_ART.length-1)*100}% ${lit?0:100}%`;e.setAttribute('aria-hidden','true');return e}
function glzEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
/* a deed met, mid-fight: he has the drawing now */
function glzFound(id,by){const P=PANES[id],e=glzEl('div');e.id='relFound';e.className='pane';e.style.setProperty('--pc',V2.C[P.c]);e.append(glzPort(id,false));const d=glzEl('div');d.append(glzEl('b','',P.n),glzEl('span','',(by?FEATS[by].n:glzDeed(id))+(GT&&(GT.floor>=GT_STAGES||(GT.bench||[]).length>=GLZ.show)?'. The Glazier has the drawing.':'. The Glazier can cut this one now.')));e.append(d);document.body.append(e);RUNX.el=e;RUNX.t=5.2;pnClink();sfx('assemble')}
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
function glzRoll(max=GLZ.show){const hue=GT.hue||(GT.hue={});if(!Object.keys(PANES).some(glzDrawn)){const k=gtRoll(Object.keys(PANES).filter(x=>PANES[x].deed.any||PANES[x].deed.start),1)[0];glzFind(k)}const all=Object.keys(PANES).filter(glzDrawn),mix=gtRoll(all,all.length),out=[],take=f=>{const k=mix.find(x=>!out.includes(x)&&f(x));if(k&&out.length<max)out.push(k)};
  const can=x=>hue[PANES[x].c],cheap=x=>!PANES[x].dear;
  take(x=>can(x)&&cheap(x)&&!glzBought(x));take(x=>can(x)&&cheap(x));if(!out.some(x=>!glzBought(x)))take(x=>!glzBought(x));while(out.length<Math.min(max,all.length))take(()=>true);
  if(!out.some(can)){const s=out.find(cheap);if(s){hue[PANES[s].c]=1;GT.scrapHad=Object.keys(hue).filter(c=>c!==PANES[s].c)[0]||'';GT.scrap=PANES[s].c}}
  return gtRoll(out,out.length).map(id=>({id,sold:0}))}
function glzShop(then){if(!pnOn()||!GT.roster||!GT.roster.length){then();return}if((GT.glass||0)<GLZ.price){if(glzMet())taleEmpty(then);else then();return}if(!glzBench()){then();return}taleGlazier(!glzMet(),()=>glzOpen(then))}
function glzBench(){if(!pnOn()||!GT.roster||!GT.roster.length)return false;GT.panes=GT.panes||{};GT.benchNew=!GT.bench;if(GT.benchNew)GT.bench=glzRoll(glzMet()?GLZ.show:GLZ.first);else for(const id of gtRoll(Object.keys(PANES).filter(x=>glzDrawn(x)&&!GT.bench.some(B=>B.id===x)),12))if(GT.bench.length<GLZ.show)GT.bench.push({id,sold:0});return true}
function glzOpen(then){
  const P=$('#gtPick'),L=$('#gtPickL'),one=a=>a[Math.random()*a.length|0],rec=relRec();let sel=null,swap=null,shown=0,raf=0;const first=!rec.met,wait=ms=>setTimeout(()=>{if(first&&say===GLZ_SAY.first&&!P.hidden&&box.isConnected)talk(GT.scrap?GLZ_SAY.scrap(GLZN[GT.scrap],GLZN[GT.scrapHad]):GLZ_SAY.then)},ms);let say=GT.scrap&&GT.benchNew&&!first?GLZ_SAY.scrap(GLZN[GT.scrap],GLZN[GT.scrapHad]):rec.met?one(GLZ_SAY.back):GLZ_SAY.first;if(!rec.met&&!GT.test){rec.met=1;relSave(rec)}
  glzShardUrl();$('#gtPickH').textContent='The Glazier';$('#gtPickTxt').hidden=true;P.classList.remove('crate');
  const box=glzEl('div','glzB'),pic=glzEl('div','gpic'),bub=glzEl('p','gsay'),bar=glzEl('div','gbar'),tot=glzEl('div','gtot'),purse=glzEl('span','purse'),paid=glzEl('small'),hues=glzEl('div','gheaps'),cards=glzEl('div','gcards'),sq=glzEl('div','gsq'),go=glzEl('button','go','Back up');go.type='button';
  bub.setAttribute('aria-live','polite');pic.append(bub);tot.append(purse,paid);if(GT.paid)paid.textContent=GT.paid+' broken on that floor';bar.append(hues,tot);box.append(pic,bar,cards,sq);L.replaceChildren(box,go);
  const talk=t=>{say=t;bub.textContent=t;bub.classList.remove('in');void bub.offsetWidth;bub.classList.add('in')},no=b=>{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx('clink')};
  const buy=(id,name,cost,line)=>{glzSpend(cost);GT.panes[name]={id,st:'lit'};const now=!glzBought(id);(GT.cut||(GT.cut=[])).push({id,n:name,f:GT.floor,first:now});if(now&&!GT.test){const o=relRec();o.win=glzRec('win').concat(id);o.who=Object.assign({},o.who,{[id]:name});relSave(o)}pnClink();sfx('assemble');sel=null;talk(line);paint(name)};
  const coins=()=>{purse.replaceChildren(glzEl('i'),glzEl('b','',String(Math.round(shown))));purse.setAttribute('aria-label',Math.round(shown)+' glass')};
  const count=()=>{const d=GT.glass-shown;if(P.hidden||!box.isConnected)return;if(Math.abs(d)<.5||reduce){shown=GT.glass;coins();heaps();return}shown+=Math.sign(d)*Math.max(.35,Math.abs(d)*.09);coins();heaps();raf=requestAnimationFrame(count)};
  let heapK='';const H=glzHeaps(),heaps=()=>{const n=Math.round(shown),k=H.map(h=>glzHeapN(h,n)).join();if(k===heapK)return;const more=heapK&&n>+heaps.n;heaps.n=n;heapK=k;H.forEach((h,i)=>{const q=+k.split(',')[i];glzHeap(h.cv,h.c,q,i);h.el.classList.toggle('none',!q)});if(more||!heaps.t||performance.now()-heaps.t>90){heaps.t=performance.now();sfx('clink')}};
  const paint=(lit)=>{const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k;cancelAnimationFrame(raf);if(!paint.on){paint.on=1;coins();setTimeout(()=>{if(box.isConnected)count()},reduce?0:650)}else count();
    cards.dataset.n=GT.bench.length;cards.replaceChildren(...GT.bench.map(B=>{const id=B.id,Q=PANES[id],can=!!(GT.hue||{})[Q.c],cost=glzCost(id),b=glzEl('button','gcard'+(can?' can':'')+(B.sold?' sold':'')+(sel===id?' sel':'')+(can&&GT.glass<cost&&!B.sold?' short':''));b.type='button';b.dataset.k=id;b.style.setProperty('--pc',V2.C[Q.c]);b.setAttribute('aria-pressed',String(sel===id));
      const d=glzEl('span','gtx');d.append(glzEl('b','',Q.n),glzEl('small','',Q.lit),glzEl('u','',FEATS[Q.feat].n));const pr=glzEl('span','purse');pr.append(glzEl('i'),glzEl('b','',String(cost)));if(!B.sold)d.append(pr);
      b.append(glzPort(id,can),d);if(B.sold){b.disabled=true;return b}
      b.addEventListener('click',()=>{if(!can){talk(GLZ_SAY.hue(GLZN[Q.c]));no(b);return}if(GT.glass<cost){talk(GLZ_SAY.short);no(b);return}swap=null;sel=sel===id?null:id;if(sel){sq.scrollIntoView({block:'nearest'});talk(GLZ_SAY.who);pnTone(1975.5,.5,.05)}paint()});return b}));
    sq.replaceChildren(...GT.roster.map(r=>{const p=GT.panes[r.name],Q=p&&PANES[p.id],free=glzFree(r.name),mend=p&&p.st==='broken',b=glzEl('button','gsqb'+(Q?' '+p.st:' none')+(sel&&(free||swap===r.name)?' ask':sel?' may':'')+(lit===r.name?' new':''));b.type='button';b.dataset.k='t'+r.name;b.style.setProperty('--pc',Q?PNC[Q.c][0]:'#0000');b.style.setProperty('--pd',Q?PNC[Q.c][2]:'#0000');if(sel)b.style.setProperty('--ac',V2.C[PANES[sel].c]);
      const d=glzEl('span');d.append(glzEl('b','',r.name));d.append(glzEl('small','',Q?Q.n:r.hp+' health'));b.append(glzEl('i'),d);if(mend&&!sel){const pr=glzEl('span','purse');pr.append(glzEl('i'),glzEl('b','',String(glzCost(p.id))));b.append(pr);b.setAttribute('aria-label','Mend '+Q.n+' for '+r.name+', '+glzCost(p.id)+' glass')}
      b.addEventListener('click',()=>{if(sel){if(!free&&swap!==r.name){swap=r.name;talk(GLZ_SAY.swap(Q.n.replace(/^The /,'the ')));paint();return}if(!free){const o=GT.bench.find(x=>x.id===p.id);if(o)o.sold=0}swap=null;const id=sel,B=GT.bench.find(x=>x.id===id);B.sold=1;buy(id,r.name,glzCost(id),one(GLZ_SAY.sold));return}
        if(mend){const c=glzCost(p.id);if(GT.glass<c){talk(GLZ_SAY.short);no(b);return}buy(p.id,r.name,c,GLZ_SAY.mend)}else if(p)no(b)});return b}));
    if(f){const n=[...box.querySelectorAll('button')].find(x=>x.dataset.k===f&&!x.disabled)||(sel&&sq.querySelector('.ask'));if(n&&!coarse)n.focus({preventScroll:true})}};
  go.addEventListener('click',()=>{cancelAnimationFrame(raf);P.classList.remove('glz');P.hidden=true;then()});
  hues.replaceChildren(...H.map(h=>h.el));hues.classList.toggle('many',H.length>5);P.hidden=false;flowScreen(1);P.classList.add('glz');talk(say);paint();wait(2400);flowDeal('.gcard');if(!coarse&&!FLOW.deal){const f=cards.querySelector('.can:not(.short)')||go;f.focus({preventScroll:true})}}
const glzFree=n=>!GT.panes[n]||GT.panes[n].st==='broken';
/* ---- the Great Window: everybody you've found, everybody he has a drawing of, and the gaps ---- */
let WINSEL=null;
function winShow(){const L=$('#winL'),ids=GLZ_ART,n=ids.filter(glzBought).length;if(!WINSEL||!PANES[WINSEL])WINSEL=ids.find(glzBought)||ids[0];
  const w=glzEl('div','gwin'),t=glzEl('div','gwt');w.append(...ids.map(id=>{const lit=glzBought(id),dr=glzMet()&&glzDrawn(id),b=glzEl('button',lit?'lit':dr?'drawn':'gap');b.type='button';b.setAttribute('aria-label',dr||lit?PANES[id].n:'Not found yet');b.setAttribute('aria-pressed',String(WINSEL===id));b.style.setProperty('--pc',V2.C[PANES[id].c]);b.append(glzPort(id,lit));b.addEventListener('click',()=>{WINSEL=id;const y=$('#relM .apanel').scrollTop;winShow();$('#relM .apanel').scrollTop=y;const f=$('#winL .gwin').children[ids.indexOf(id)];if(f)f.focus({preventScroll:true})});return b}));
  const id=WINSEL,Q=PANES[id],lit=glzBought(id),dr=glzMet()&&glzDrawn(id),who=(relRec().who||{})[id];t.style.setProperty('--pc',V2.C[Q.c]);if(dr||lit){t.append(glzEl('b','',Q.n),glzEl('u','',FEATS[Q.feat].n),glzEl('p','',Q.lit+'.'));if(lit&&who)t.append(glzEl('small','','First carried by '+who+'.'));if(!lit)t.append(glzEl('small','','The Glazier has the drawing. Buy it from him once and it stays here.'))}else t.append(glzEl('b','','Somebody\u2019s missing'),...(glzMet()?[glzEl('p','',glzDeed(id)+'.')]:[]));
  L.replaceChildren(w,t);$('#relN').textContent=`${n} of ${ids.length}`}
