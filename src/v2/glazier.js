/* ==== THE GLAZIER (26 Dec, Jarred) ==== what the glass is for once a floor's over, and how Panes are found. The menu version: no room to walk round yet
   After every floor but the last, and after its reward, you stop at his bench.
     The purse  GT.glass. Glass you broke on purpose (a Miracle, Consecrate) pays in full, glass left in the window pays half, and clearing a floor pays a little
     The bench  GT.bench: four drawings a climb, rolled the first time you see him, out of the ones he has. One is always one you've never bought, if there is one
                He starts with none (Jarred, 26 Dec: "I'd rather start with 0, but be able to pay for one or two"). The first Feat you pull in a colour finds
                somebody, so what you did on the first floor decides who's on the bench the first time you meet him: two at most. Fewer than four, and
                whoever you find later in the climb is added. Nothing on screen mentions any of it until you've met him
     Colour     GT.hue: he can only cut a colour you've lit this climb. The rest stay on show, uncut, so you know what to bring. Colours are never spent
     Glass      two prices. Mending a broken Pane costs what that Pane costs
   For good, in the browser with the run record: rec.panes = drawings earned by deed, rec.win = Panes you've bought at least once, whose Portraits stand in the
   Great Window. A deed is always the Pane's own colour of Feat, some number of times in one climb.
   Everything here happens between floors, so none of it is in the sim except glzFeat, glzBroke and glzPay's counting. EVERY NUMBER IS IN GLZ. */
var GLZ={clear:8,left:.5,price:8,dear:14,show:4,first:2};
const GLZN={ruby:'red',magenta:'pink',gold:'gold',cobalt:'blue',viridian:'green',cyan:'pale blue',violet:'purple',amber:'orange'};
const GLZ_ART=['butcher','redhand','martyr','glutton','saint','ghost','mason','escape','diver','ferryman','anchor','unresting'];// left to right in assets/glass/portraits.webp: lit above, drawing below
const GLZ_SAY={first:'You kept the pieces, I hope.',back:['Wipe your feet.','Still raining, then.','Mind the glass.','Let\u2019s see what you\u2019ve broken.'],who:'Who\u2019s carrying it?',sold:['Look after that one.','Don\u2019t drop it.','They waited a long time for that.'],mend:'I only just fixed that one.',full:'One each. They\u2019re heavier than they look.',
  scrap:c=>'You\u2019ve brought me nothing with any colour in it. I\u2019ve a bit of '+c+' lying about.',hue:c=>'No '+c+' in here. Bring me some.',short:'That\u2019s not enough glass.',none:'Nobody left to carry it.'};
const glzRec=k=>{const o=relRec();return Array.isArray(o[k])?o[k]:[]};
const glzMet=()=>!!relRec().met;
const glzDrawn=id=>glzBought(id)||glzRec('panes').includes(id)||!!(GT&&(GT.newPane||[]).includes(id));
const glzBought=id=>glzRec('win').includes(id);
const glzCost=id=>PANES[id].dear?GLZ.dear:GLZ.price;
const glzDeed=id=>{const D=PANES[id].deed;return D.at<2?FEATS[D.f||PANES[id].feat].n:FEATS[D.f].n+', '+(['','once','twice','three times','four times','five times'][D.at]||D.at+' times')+' in one climb'};
/* ---- counted while you fight ---- */
function glzFeat(id,team){if(!pnOn()||team!==GT.me)return;const f=FEATS[id];if(!(f.p>0))return;(GT.hue||(GT.hue={}))[RC[f.c]]=1;if(GT.test)return;const n=(GT.feats||{})[id]||0;
  for(const k in PANES){const P=PANES[k],D=P.deed;if((D.any?P.c!==RC[f.c]:D.f!==id)||n<D.at||glzDrawn(k))continue;glzFind(k);if(glzMet())RUNX.found.push({pane:k})}}
function glzFind(k){const o=relRec();o.panes=glzRec('panes').concat(k);if(!GT.test)relSave(o);(GT.newPane||(GT.newPane=[])).push(k)}
function glzBroke(team,n){if(pnOn()&&team===GT.me)GT.broke=(GT.broke||0)+n}
function glzPay(){if(!pnOn())return;const left=Math.min(RW.n,(S.rose&&S.rose[GT.me]||[]).length);GT.glass=(GT.glass||0)+GLZ.clear+(GT.broke||0)+Math.floor(left*GLZ.left);GT.broke=0;for(const t of troopers)if(t.team===GT.me&&!t.alive&&GT.panes)delete GT.panes[t.name]}
/* ---- pictures ---- one cell of the sheet, as an element that fits whatever box it's given */
function glzPort(id,lit){const e=document.createElement('i');e.className='port'+(lit?' lit':'');e.style.backgroundPosition=`${GLZ_ART.indexOf(id)/(GLZ_ART.length-1)*100}% ${lit?0:100}%`;e.setAttribute('aria-hidden','true');return e}
function glzEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
/* a deed met, mid-fight: he has the drawing now */
function glzFound(id){const P=PANES[id],e=glzEl('div');e.id='relFound';e.className='pane';e.style.setProperty('--pc',V2.C[P.c]);e.append(glzPort(id,false));const d=glzEl('div');d.append(glzEl('b','',P.n),glzEl('span','',glzDeed(id)+'. The Glazier can cut this one now.'));e.append(d);document.body.append(e);RUNX.el=e;RUNX.t=5.2;pnClink();sfx('assemble')}
/* ---- the bench ---- */
function glzRoll(max=GLZ.show){const hue=GT.hue||(GT.hue={});if(!Object.keys(PANES).some(glzDrawn)){const k=gtRoll(Object.keys(PANES).filter(x=>PANES[x].deed.any),1)[0];glzFind(k)}const all=Object.keys(PANES).filter(glzDrawn),mix=gtRoll(all,all.length),out=[],take=f=>{const k=mix.find(x=>!out.includes(x)&&f(x));if(k&&out.length<max)out.push(k)};
  const can=x=>hue[PANES[x].c],cheap=x=>!PANES[x].dear;
  take(x=>can(x)&&cheap(x)&&!glzBought(x));take(x=>can(x)&&cheap(x));if(!out.some(x=>!glzBought(x)))take(x=>!glzBought(x));while(out.length<Math.min(max,all.length))take(()=>true);
  if(!out.some(can)){const s=out.find(cheap);if(s){hue[PANES[s].c]=1;GT.scrap=PANES[s].c}}
  return gtRoll(out,out.length).map(id=>({id,sold:0}))}
function glzShop(then){if(!pnOn()||!GT.roster||!GT.roster.length){then();return}GT.panes=GT.panes||{};const fresh=!GT.bench;if(fresh)GT.bench=glzRoll(glzMet()?GLZ.show:GLZ.first);else for(const id of gtRoll(Object.keys(PANES).filter(x=>glzDrawn(x)&&!GT.bench.some(B=>B.id===x)),12))if(GT.bench.length<GLZ.show)GT.bench.push({id,sold:0});
  const P=$('#gtPick'),L=$('#gtPickL'),one=a=>a[Math.random()*a.length|0],rec=relRec();let sel=null,shown=0,raf=0,say=GT.scrap&&fresh?GLZ_SAY.scrap(GLZN[GT.scrap]):rec.met?one(GLZ_SAY.back):GLZ_SAY.first;if(!rec.met&&!GT.test){rec.met=1;relSave(rec)}
  $('#gtPickH').textContent='The Glazier';$('#gtPickTxt').hidden=true;P.classList.remove('crate');
  const box=glzEl('div','glzB'),pic=glzEl('div','gpic'),bub=glzEl('p','gsay'),bar=glzEl('div','gbar'),purse=glzEl('span','purse'),hues=glzEl('span','hues'),cards=glzEl('div','gcards'),sq=glzEl('div','gsq'),go=glzEl('button','go','Climb');go.type='button';
  bub.setAttribute('aria-live','polite');pic.append(bub);bar.append(purse,hues);box.append(pic,bar,cards,sq);L.replaceChildren(box,go);
  const talk=t=>{say=t;bub.textContent=t;bub.classList.remove('in');void bub.offsetWidth;bub.classList.add('in')},no=b=>{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx('clink')};
  const buy=(id,name,cost,line)=>{GT.glass-=cost;GT.panes[name]={id,st:'lit'};if(!glzBought(id)&&!GT.test){const o=relRec();o.win=glzRec('win').concat(id);relSave(o)}pnClink();sfx('assemble');sel=null;talk(line);paint(name)};
  const coins=()=>{purse.replaceChildren(glzEl('i'),glzEl('b','',String(Math.round(shown))));purse.setAttribute('aria-label',Math.round(shown)+' glass')};
  const count=()=>{const d=GT.glass-shown;if(P.hidden||!box.isConnected)return;if(Math.abs(d)<.5||reduce){shown=GT.glass;coins();return}shown+=Math.sign(d)*Math.max(.35,Math.abs(d)*.09);coins();raf=requestAnimationFrame(count)};
  const paint=(lit)=>{const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k;cancelAnimationFrame(raf);count();
    hues.replaceChildren(...Object.keys(GLZN).map(c=>{const e=glzEl('i',(GT.hue||{})[c]?'on':'');e.style.setProperty('--pc',V2.C[c]);return e}));hues.setAttribute('aria-label','Colours you\u2019ve lit: '+(Object.keys(GLZN).filter(c=>(GT.hue||{})[c]).map(c=>GLZN[c]).join(', ')||'none'));
    cards.dataset.n=GT.bench.length;cards.replaceChildren(...GT.bench.map(B=>{const id=B.id,Q=PANES[id],can=!!(GT.hue||{})[Q.c],cost=glzCost(id),b=glzEl('button','gcard'+(can?' can':'')+(B.sold?' sold':'')+(sel===id?' sel':'')+(can&&GT.glass<cost&&!B.sold?' short':''));b.type='button';b.dataset.k=id;b.style.setProperty('--pc',V2.C[Q.c]);b.setAttribute('aria-pressed',String(sel===id));
      const d=glzEl('span','gtx');d.append(glzEl('b','',Q.n),glzEl('small','',Q.lit),glzEl('u','',FEATS[Q.feat].n));const pr=glzEl('span','purse');pr.append(glzEl('i'),glzEl('b','',String(cost)));if(!B.sold)d.append(pr);
      b.append(glzPort(id,can),d);if(B.sold){b.disabled=true;return b}
      b.addEventListener('click',()=>{if(!can){talk(GLZ_SAY.hue(GLZN[Q.c]));no(b);return}if(GT.glass<cost){talk(GLZ_SAY.short);no(b);return}if(!GT.roster.some(r=>glzFree(r.name))){talk(GLZ_SAY.full);no(b);return}sel=sel===id?null:id;if(sel){sq.scrollIntoView({block:'nearest'});talk(GLZ_SAY.who);pnTone(1975.5,.5,.05)}paint()});return b}));
    sq.replaceChildren(...GT.roster.map(r=>{const p=GT.panes[r.name],Q=p&&PANES[p.id],free=glzFree(r.name),mend=p&&p.st==='broken',b=glzEl('button','gsqb'+(Q?' '+p.st:' none')+(sel&&free?' ask':'')+(lit===r.name?' new':''));b.type='button';b.dataset.k='t'+r.name;b.style.setProperty('--pc',Q?PNC[Q.c][0]:'#0000');b.style.setProperty('--pd',Q?PNC[Q.c][2]:'#0000');if(sel)b.style.setProperty('--ac',V2.C[PANES[sel].c]);
      const d=glzEl('span');d.append(glzEl('b','',r.name));d.append(glzEl('small','',Q?Q.n:r.hp+' health'));b.append(glzEl('i'),d);if(mend&&!sel){const pr=glzEl('span','purse');pr.append(glzEl('i'),glzEl('b','',String(glzCost(p.id))));b.append(pr);b.setAttribute('aria-label','Mend '+Q.n+' for '+r.name+', '+glzCost(p.id)+' glass')}
      b.addEventListener('click',()=>{if(sel){if(!free){talk(GLZ_SAY.full);no(b);return}const id=sel,B=GT.bench.find(x=>x.id===id);B.sold=1;buy(id,r.name,glzCost(id),one(GLZ_SAY.sold));return}
        if(mend){const c=glzCost(p.id);if(GT.glass<c){talk(GLZ_SAY.short);no(b);return}buy(p.id,r.name,c,GLZ_SAY.mend)}else if(p)no(b)});return b}));
    if(f){const n=[...box.querySelectorAll('button')].find(x=>x.dataset.k===f&&!x.disabled)||(sel&&sq.querySelector('.ask'));if(n&&!coarse)n.focus({preventScroll:true})}};
  go.addEventListener('click',()=>{cancelAnimationFrame(raf);P.classList.remove('glz');P.hidden=true;then()});
  P.hidden=false;flowScreen(1);P.classList.add('glz');talk(say);paint();flowDeal('.gcard');if(!coarse&&!FLOW.deal){const f=cards.querySelector('.can:not(.short)')||go;f.focus({preventScroll:true})}}
const glzFree=n=>!GT.panes[n]||GT.panes[n].st==='broken';
/* ---- the Great Window: everybody you've found, everybody he has a drawing of, and the gaps ---- */
let WINSEL=null;
function winShow(){const L=$('#winL'),ids=GLZ_ART,n=ids.filter(glzBought).length;if(!WINSEL||!PANES[WINSEL])WINSEL=ids.find(glzBought)||ids[0];
  const w=glzEl('div','gwin'),t=glzEl('div','gwt');w.append(...ids.map(id=>{const lit=glzBought(id),dr=glzDrawn(id),b=glzEl('button',lit?'lit':dr?'drawn':'gap');b.type='button';b.setAttribute('aria-label',dr||lit?PANES[id].n:'Not found yet');b.setAttribute('aria-pressed',String(WINSEL===id));b.style.setProperty('--pc',V2.C[PANES[id].c]);b.append(glzPort(id,lit));b.addEventListener('click',()=>{WINSEL=id;const y=$('#relM .apanel').scrollTop;winShow();$('#relM .apanel').scrollTop=y;const f=$('#winL .gwin').children[ids.indexOf(id)];if(f)f.focus({preventScroll:true})});return b}));
  const id=WINSEL,Q=PANES[id],lit=glzBought(id),dr=glzDrawn(id);t.style.setProperty('--pc',V2.C[Q.c]);if(dr||lit){t.append(glzEl('b','',Q.n),glzEl('u','',FEATS[Q.feat].n),glzEl('p','',Q.lit+'.'));if(!lit)t.append(glzEl('small','','The Glazier has the drawing. Buy it from him once and it stays here.'))}else t.append(glzEl('b','','Somebody\u2019s missing'),...(glzMet()?[glzEl('p','',glzDeed(id)+'.')]:[]));
  L.replaceChildren(w,t);$('#relN').textContent=`${n} of ${ids.length}`}
