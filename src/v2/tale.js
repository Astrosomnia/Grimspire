/* ==== THE TALE ==== (26 Dec, Jarred: "rather than this just popping up apropos of nothing... couple of lines that fade in, over a dark background")
   A few lines over the rain and nothing else (Jarred: "no image fading in"), then whatever comes next. Two uses:
     tale()     going down to the Glazier. The first time it says what the glass is; after that it's one line about who came back
     taleEnd()  the end of a climb, told by who fell, what they carried and who's in the Great Window for good
   Looks and words only. EVERY LINE IS IN TALE; a word in {braces} is filled in, and a [colour] is said in its own glass. */
const TALE={gap:.9,ch:.022,one:2.6,fade:.55,guard:.25,
  /* Jarred's words, 26 Dec. A line starting with | begins a new stanza */
  first:['The Ark is quiet between floors.',
    '|Rain on the hull. {bunk}',
    'You broke the window, and came back with as much of the glass as you could carry.',
    '|Below deck, an old man works by lamplight, piecing together faces from shards.',
    'He is always short of [hue]. You have [hue].'],
  none:'He is always short of colour. So are you.',
  odd:'You\u2019ve brought him [hue]. He has nobody in [hue].',
  bunk:n=>n.length>1?`${taleAnd(n)} have left their bunks made.`:`Nobody has touched ${n[0]}\u2019s bunk.`,whole:'Nobody says much.',
  alone:n=>`${n} has the whole Ark to themselves tonight.`,
  last:'He\u2019s turned his bench around, so he can see the stairs.',
  out:'Rain on the hull. Somebody has kept the soup warm.',
  back:['The light below deck is still on.','Down to the Ark. He heard you on the ladder.','Rain on the hull. Somebody has kept the soup warm.','All of you came back. Nobody says so out loud.'],
  none_:'He looked at your hands, and went back to work.',few:'He weighed what you had. Not enough to finish anybody.',
  go:'Go below'};
const TL={to:[],raf:0,then:null,n:0,at:0};
const taleAnd=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const taleThe=id=>PANES[id].n.replace(/^The /,'the ');
const taleSay=(e,t,hue)=>{for(const p of t.split(/(\[hue\])/))if(p==='[hue]'){const b=glzEl('b','',GLZN[hue]);b.style.color=V2.C[hue];e.append(b)}else if(p)e.append(p);return e};
function taleStop(){TL.to.forEach(clearTimeout);TL.to=[];cancelAnimationFrame(TL.raf);TL.then=null;const T=$('#tale');T.hidden=true;T.className='modal'}
/* lines: text. The next one waits gap seconds and ch more for every letter of the one before. o.hue: the colour [hue] stands for. o.clink: the line that sounds like glass. o.auto: seconds, then it moves on by itself; otherwise there's a button */
function tale(lines,o,then){taleStop();const T=$('#tale'),L=$('#taleL'),go=$('#taleGo'),calm=ftCalm();TL.then=then;TL.n=0;TL.at=performance.now();T.classList.toggle('one',!!o.auto);T.setAttribute('aria-label','The Ark');
  L.replaceChildren(...lines.map(t=>taleSay(glzEl('p',t[0]==='|'?'new':''),t.replace(/^\|/,''),o.hue)));go.textContent=TALE.go;T.hidden=false;T.scrollTop=0;taleRain();
  const P=[...L.children],show=()=>{if(TL.n>=P.length)return;P.forEach((p,i)=>p.classList.toggle('was',i<TL.n&&TL.n<P.length));P[TL.n].classList.add('in');if(TL.n===o.clink)pnClink();TL.n++;if(TL.n===P.length){P.forEach(p=>p.classList.remove('was'));T.classList.add('done');if(!coarse&&!o.auto)go.focus({preventScroll:true});if(o.auto)TL.to.push(setTimeout(taleGo,o.auto*1000))}};
  TL.all=()=>{TL.to.forEach(clearTimeout);TL.to=[];while(TL.n<P.length)show()};
  if(calm)TL.all();else{let at=.5;for(const p of P){TL.to.push(setTimeout(show,at*1000));at+=TALE.gap+p.textContent.length*TALE.ch}}}
function taleGo(){const T=$('#tale'),f=TL.then;if(T.hidden||!f)return;TL.then=null;TL.to.forEach(clearTimeout);T.classList.add('out');f();TL.to=[setTimeout(taleStop,ftCalm()?0:TALE.fade*1000)]}
// a tap brings up the rest; the next one goes. On the one-line version a tap just goes
$('#tale').addEventListener('click',e=>{if(!TL.then)return;if(e.target.id==='taleGo'){taleGo();return}if(performance.now()-TL.at<TALE.guard*1000)return;TL.at=performance.now();if($('#tale').classList.contains('one'))taleGo();else if(TL.n<$('#taleL').children.length)TL.all()});
addEventListener('keydown',e=>{const T=$('#tale');if(T.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!/^(Enter|Space|Escape)$/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(!TL.then)return;if(TL.n<$('#taleL').children.length&&!T.classList.contains('one'))TL.all();else taleGo()},true);
/* rain: a few dozen slow streaks on a small canvas. Nothing here costs a weak machine anything */
function taleRain(){const c=$('#taleR'),k=3,w=c.width=Math.ceil(innerWidth/k),h=c.height=Math.ceil(innerHeight/k),g=c.getContext('2d'),n=Math.min(90,w*h/1500|0),R=Array.from({length:n},()=>[Math.random()*w,Math.random()*h,.4+Math.random()*.6]);let last=0;
  const draw=t=>{if($('#tale').hidden)return;const d=last?Math.min(.05,(t-last)/1000):0;last=t;g.clearRect(0,0,w,h);for(const r of R){r[1]+=d*h*(.7+r[2]*.9);r[0]-=d*h*.1;if(r[1]>h){r[1]=-14;r[0]=Math.random()*w*1.1}g.fillStyle=`rgba(190,205,228,${(.07+.13*r[2]).toFixed(2)})`;g.fillRect(r[0]|0,r[1]|0,1,Math.ceil(9*r[2]));g.fillRect((r[0]|0)-1,(r[1]|0)+Math.ceil(9*r[2]),1,Math.ceil(5*r[2]))}if(!ftCalm())TL.raf=requestAnimationFrame(draw)};TL.raf=requestAnimationFrame(draw)}
/* what's said on the way down. seen: the names that came down last time */
// nothing he can use: no visit, just the look he gave you
function taleEmpty(then){const now=GT.roster.map(r=>r.name),gone=(GT.fell||[]).filter(f=>f.f===GT.floor&&!now.includes(f.n)).map(f=>f.n),s=GT.glass>0?TALE.few:TALE.none_;tale(gone.length?[TALE.bunk(gone),'|'+s]:[s],{auto:TALE.one},then)}
function taleGlazier(first,then){const now=GT.roster.map(r=>r.name),gone=(GT.fell||[]).filter(f=>f.f===GT.floor&&!now.includes(f.n)).map(f=>f.n),B=GT.bench.find(b=>(GT.hue||{})[PANES[b.id].c]&&!b.sold),pick=a=>a[Math.random()*a.length|0];
  if(first){const L=TALE.first.map(t=>t.replace('{bunk}',gone.length?TALE.bunk(gone):TALE.whole));if(GT.scrap||!B)L[4]=GT.scrapHad?TALE.odd:TALE.none;tale(L,{hue:GT.scrapHad||B&&PANES[B.id].c,clink:2},then);return}
  const all=now.length===4,line=now.length===1&&gone.length?TALE.alone(now[0]):gone.length?TALE.bunk(gone):GT.room==='out'?TALE.out:GT.floor===GT_STAGES-1?TALE.last:pick(all?TALE.back:TALE.back.slice(0,3));tale([line],{auto:TALE.one},then)}

/* ---- the end of a climb ---- */
const TALEND={road:{purge:'Purge',hunt:'Hunt',tide:'Tide',siege:'Vigil',escape:'Deluge',boss:'the Bellwarden'},
  last:(n,f)=>`${n} was the last of them${f.id?f.st==='broken'?`, with ${taleThe(f.id)} in pieces`:`, still carrying ${taleThe(f.id)}`:''}.`,
  kept:a=>`The rest of ${taleAnd(a.map(taleThe))} ${a.length>1?'are':'is'} safe in the Window.`,lost:['Nobody came back.','The Ark waited a while.','The stairs are still there.'],
  top:n=>n.length>3?'All four of them reached the top.':n.length>1?`${taleAnd(n)} reached the top.`:`${n[0]} reached the top alone.`,bell:'The bell has stopped. You can hear the rain again.'};
function taleEnd(won){const E=$('#end'),met=glzMet()&&PANEW.on,cut=GT.cut||[],fresh=cut.filter(c=>c.first).map(c=>c.id),fell=GT.fell||[],up=GT.roster||[],last=fell[fell.length-1],calm=ftCalm();E.classList.add('climb');
  $('#eKick').textContent=won?'The Bellwarden falls':'The squad fell';$('#eTitle').textContent=won?'':`Floor ${GT.floor} of ${GT_STAGES} \u00b7 ${TALEND.road[gtL().type]||''}`;$('#eTitle').hidden=won;
  const T=won?[TALEND.bell,TALEND.top(up.map(r=>r.name))]:[last?TALEND.last(last.n,last):''];if(fresh.length)T.push(TALEND.kept(fresh));else if(!won)T.push(TALEND.lost[(relRec().runs||0)%TALEND.lost.length]);
  for(const k of GT.newFac||[])T.push(`${/^The /.test(TEAM[k].name)?'':'The '}${TEAM[k].name} will climb with you now.`);
  let i=0;const step=(e,by=1)=>{e.style.setProperty('--i',i);i+=by;return e};$('#eTale').replaceChildren(...T.filter(Boolean).map(t=>step(glzEl('p','',t),2)));
  // the four of them, in the order they went
  const who=(n,id,st,note,cls)=>{const d=step(glzEl('div','ewho '+cls)),t=glzEl('span');if(id)d.style.setProperty('--pc',V2.C[PANES[id].c]);if(id)d.append(glzPort(id,st!=='broken'));t.append(glzEl('b','',n),glzEl('small','',note));if(id)t.append(glzEl('u','',PANES[id].n));d.append(t);return d};
  const by=fell.map(f=>who(f.n,f.id,f.st,f.f>=GT_STAGES?'Fell at the top':'Fell on floor '+f.f,'gone')),st=up.map(r=>{const P=(GT.panes||{})[r.name];return who(r.name,P&&P.id,P&&P.st,won?'Reached the top':'','up')});$('#eWho').replaceChildren(...st,...by);
  // the Great Window: whoever was bought for the first time this climb goes into their place now
  const W=$('#eWin');W.replaceChildren();W.hidden=!met;$('#eSee').hidden=!met;$('#end .btns').classList.toggle('three',met);
  if(met){const n=GLZ_ART.filter(glzBought).length,h=glzEl('p','ewh'),w=glzEl('div','gwin'),draw=(GT.newPane||[]).filter(k=>!glzBought(k));h.append(glzEl('b','','The Great Window'),glzEl('span','',`${n} of ${GLZ_ART.length}`));
    w.append(...GLZ_ART.map(id=>{const lit=glzBought(id),e=glzEl('span',lit?'lit':glzDrawn(id)?'drawn':'gap');e.style.setProperty('--pc',V2.C[PANES[id].c]);e.append(glzPort(id,lit&&!fresh.includes(id)));if(fresh.includes(id)){const p=glzPort(id,true);p.classList.add('set');step(e,2);e.classList.add('fresh');e.append(p)}return e}));W.append(step(h),w);
    if(draw.length)W.append(step(glzEl('p','ewn',`The Glazier has ${draw.length>1?'drawings':'a drawing'} of ${taleAnd(draw.map(taleThe))} now.`)))}}
$('#eSee').addEventListener('click',()=>{const id=(GT.cut||[]).map(c=>c.id).pop();if(arkShow(id))return;if(id)WINSEL=id;relShow('win')});
