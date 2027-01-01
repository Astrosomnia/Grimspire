/* ==== ROOMS BETWEEN FLOORS (27 Dec, Jarred: "I see them as a room surrounded by black. Like an inset space. So it feels indoors.
   Can you build the initial ones, with setpieces too?") The first, plain version, on claude/rooms to try.
   After a floor's reward you get two doors: the Glazier, and one room. Go through one and the other stays shut, so a full purse is never a sure thing.
     Blood Altar  give one trooper's health to turn a face-down card: a Relic, a Forge mod, or nothing. Each card costs more than the last and is likelier to be a Relic (30 Dec, Jarred: "35/45/55")
     Clone Vat    only if you've lost somebody (and have room for them): glass grows them back on half health. Their Pane stayed with the dead
     Confessional only with an Oath, and rarer: recant it, lose its rule (and Pyre's Mod or the Bore's Breachers, which came with it), and take another of three. Then a Relic of your choice
                  (one of three), or a Rare-or-better Forge pick when no Relic is left to give (27 Dec, Jarred: "Give it up and get an Oath plus something. Need to make it tempting")
     The Gunsmith glass for guns (30 Dec, as the Armoury: "Yes please, Armoury, perfect"): three off the wall, a Wrath weapon out of the cage, and more for any gun you've carried this climb. He's in smith.js
     Bell Rope    (30 Dec) pull it, up to three times. The odds are on the card: two in three it's good, then one in two, then one in three. Pull it badly and it snaps, and whatever
                  road you take next carries an omen that pays nothing (GT.knell, omens.js). Not before the Bellwarden's floor, which carries none
   The very first time you meet the Glazier there's no fork, so his first visit stays as it is. Not built yet: blowing up the altar for a free card
   and an omen on the next floor (there are no omens yet).
   Each room is a pixel set piece in a lit chamber with black all round it, in grey with one glow of its own (roomart.js).
   Everything here happens between floors, so none of it is in the sim. EVERY NUMBER IS IN ROOMW. #rooms in the address offers the fork even before you've met the Glazier,
   and logs which room it rolled. */
var ROOMW={altar:{hp:[35,45,55],cards:3,relic:[.35,.45,.55],mod:.4,w:3},vat:{glass:24,hp:50,w:4},confess:{w:1},bell:{bad:[1/3,1/2,2/3],heal:20,glass:8,relic:.15,w:3},arms:{gun:7,ammo:5,wrath:17,show:3,w:4},squad:4};
const ROOMS={
  altar:{n:'Blood Altar',sub:'Give health to turn a card. A Relic, a Forge mod, or nothing',glow:'#ff3044',ok:()=>GT.roster.some(r=>r.hp>ROOMW.altar.hp[0])},
  vat:{n:'Clone Vat',sub:()=>`Grow back ${GT.fallen[0]}${GT.fallen.length>1?' or another of the fallen':''} for ${ROOMW.vat.glass} glass. You have ${GT.glass||0}`,glow:'#86ff5c',ok:()=>GT.fallen.length>0&&GT.roster.length<ROOMW.squad},
  confess:{n:'Confessional',sub:()=>`Recant the ${GT_OATHS[GT.oath].name}. Swear another and take a Relic`,glow:'#ffc23f',ok:()=>!!GT.oath&&!!GT_OATHS[GT.oath]},
  bell:{n:'Bell Rope',sub:'Pull it. It\u2019s good two times in three',glow:'#dfe6ff',ok:plan=>(plan||GT.floor)+1<GT_STAGES&&!GT.knell},
  // not for a Gunner, who can't fire any of it, and only once you've the glass for something: the map promises the door, and glass is never spent between the map and the door
  arms:{n:'The Gunsmith',sub:()=>`Spend glass on guns and ammo. You have ${GT.glass||0}`,glow:'#6fc3ff',ok:()=>GT.oath!=='gunner'&&(GT.glass||0)>=ROOMW.arms.ammo}};
const ROOM_SAY={altar:'Blood. The next always costs more than the last.',altarNone:'Nobody here can spare the blood.',vat:'Something still floats in there.',vatShort:'That\u2019s not enough glass. Break more next time.',vatFull:'There\u2019s no room for anyone else.',
  confess:'Say it, and it\u2019s gone.',confessDone:'Then swear something else.',nothing:'Nothing. It drinks anyway.',bell:'Nobody\u2019s left to come when it rings.',bellBad:'Something heard that.',bellLast:'That\u2019s all it had.'};
const roomTxt=v=>typeof v==='function'?v():v;
function roomList(plan){if(!pnOn()||!GT||GT.test||!GT.roster||!GT.roster.length||!glzMet()&&!/rooms/.test(location.hash))return[];return Object.keys(ROOMS).filter(k=>ROOMS[k].ok(plan))}
function roomRoll(L){const not=L.length>1?L.filter(k=>k!==GT.roomLast):L,W=not.flatMap(k=>Array(ROOMW[k].w).fill(k));return W[Math.random()*W.length|0]}
// the fork. Called with what comes after (the roads)
function roomFork(then){$('#gtPick').classList.remove('rm');const owed=glzMet()?oddOwed():'';const L=roomList();if(!L.length){glzShop(then);return}const k=L.includes(gtL().room)?gtL().room:roomRoll(L),R=ROOMS[k];/* the door the window showed */if(/rooms/.test(location.hash))console.log('room:',k,'of',L);
  const short=(GT.glass||0)<GLZ.clear;GT.door='';
  /* (28 Dec, Jarred: "Let's have Doors look like doors") two doors in the dark. The one you're on stands ajar; go through it and the other stays shut */
  const go=()=>{$('#gtPick').hidden=true;gtL().went=GT.door;if(GT.door===k){GT.roomLast=k;(GT.roomsSeen||(GT.roomsSeen=[])).push(k);roomOpen(k,then)}else glzShop(then)};
  const door=(d,name,sub,glow)=>{const b=glzEl('button','rdoor'),c=[0,1].map(o=>{const q=mk(112,156);raShow(raDoor(d,o),q);q.className=o?'ajar':'shut';q.setAttribute('aria-hidden','true');return q}),p=glzEl('i','dp'),t=glzEl('span');b.type='button';b.style.setProperty('--dg',glow);p.append(...c);t.append(glzEl('b','',name),glzEl('small','',sub));b.append(p,t);
    b.addEventListener('click',()=>{if(GT.door)return;GT.door=d;b.classList.add('in');sfx('thud');for(const e of L_.children)e.disabled=true;setTimeout(go,reduce?0:420)});return b},L_=glzEl('div','rdoors');
  const P=$('#gtPick');$('#gtPickH').textContent=`Floor ${GT.floor} cleared`;$('#gtPickTxt').hidden=false;$('#gtPickTxt').textContent=owed+'Two doors. Go through one, and the other stays shut.';P.classList.remove('crate');
  L_.append(door('glz','The Glazier',short?'You haven\u2019t broken enough glass to buy anything':`Spend the ${GT.glass} glass you broke on Panes`,'#ffc64a'),door(k,R.n,roomTxt(R.sub),R.glow));$('#gtPickL').replaceChildren(L_);P.hidden=false;flowScreen(1);flowBuild();if(!coarse)L_.firstChild.focus({preventScroll:true})}

/* ---- the chamber ---- drawn and lit in roomart.js (28 Dec). Rebuilt only when something in it changes; the lamps move about nine times a second */
function roomScene(k,st,top=0){const wrap=glzEl('div','rpic'),cv=document.createElement('canvas'),say=glzEl('p','gsay');cv.width=RAW;cv.height=RAH;say.setAttribute('aria-live','polite');wrap.append(cv,say);
  let raf=0,last=0,A=[],job=0,vis=RAW,E=null;
  // a room can have a few frames (R.frames, and R.frame(t) says which). The first is drawn at once and the rest behind it, one at a time, so opening the door never waits for them
  const build=i=>{const R=(A[i]=RA_ROOM[k](Object.assign({},st,{fr:i})));raLight(R,R.S);R.edge=E;return R},make=()=>{clearTimeout(job);A=[];const n=build(0).frames||1;let i=1;const more=()=>{if(i>=n||!cv.isConnected&&i>1)return;build(i++);job=setTimeout(more,30)};if(n>1&&!reduce)job=setTimeout(more,160)},
    fit=()=>{const w=cv.clientWidth,h=cv.clientHeight,v=w&&h?Math.round(RAH*w/h):RAW;if(E&&Math.abs(v-vis)<3)return;vis=v;/* wider than the picture: it's the top and bottom that are cropped, more off the bottom if top says so */const H=v>RAW&&top?Math.round(RAH*RAW/v):RAH;E=raEdge(RAW,RAH,Math.min(RAW,vis),RAF,7,Math.round((RAH-H)*top),H);for(const R of A)if(R)R.edge=E},
    show=t=>{fit();const R=A[A[0].frame&&!reduce?A[0].frame(t):0]||A[0];R.t=t;raShow(R,cv,R.fl(t));R.live(cv.getContext('2d'),t)},loop=now=>{if(!cv.isConnected){cancelAnimationFrame(raf);return}if(now-last>110){last=now;show(now/1000)}raf=requestAnimationFrame(loop)};
  const talk=t=>{say.hidden=!t;say.textContent=t;say.classList.remove('in');void say.offsetWidth;say.classList.add('in')};return{el:wrap,cv,talk,draw:()=>{make();show(performance.now()/1000)},go:()=>{make();show(0);if(!reduce)raf=requestAnimationFrame(loop)}}}

/* ---- inside ---- */
function roomOpen(k,then,who){glzShardUrl();const P=$('#gtPick'),L=$('#gtPickL'),st={},sc=roomScene(k,st),box=glzEl('div','rmB'),go=glzEl('button','go','Back up');go.type='button';
  if(k==='odd'){const[a,b]=(who||oddPick()||'priest').split(':');st.who=a;st.again=b}$('#gtPickH').textContent=ROOMS[k].n;$('#gtPickTxt').hidden=true;P.classList.remove('crate');box.append(sc.el);
  const leave=()=>{P.classList.remove('rm');P.hidden=true;if(st.free){st.free=0;GT.door='';gtL().went='';roomFork(then)}else then()};/* somebody who only talked to you hasn't cost you a door */
  const no=b=>{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx('clink')};
  ROOM_IN[k](box,sc,st,no,go,leave);go.addEventListener('click',leave);L.replaceChildren(box,go);P.hidden=false;flowScreen(1);P.classList.add('rm');sc.go();if(!coarse){const f=box.querySelector('button:not(:disabled)')||go;f.focus({preventScroll:true})}}
const roomSquad=(sel,pick,sub)=>{const row=glzEl('div','gsq');row.replaceChildren(...GT.roster.map(r=>{const b=glzEl('button','gsqb none'+(sel===r.name?' rsel':''));b.type='button';const d=glzEl('span');d.append(glzEl('b','',r.name),glzEl('small','',sub(r)));b.append(glzEl('i'),d);b.addEventListener('click',()=>pick(r,b));return b}));return row};
const ROOM_IN={
  altar:(box,sc,st,no,go)=>{const P=$('#gtPick');const C=ROOMW.altar;st.left=C.cards;const cost=()=>C.hp[Math.min(C.cards-st.left,C.hp.length-1)];let fresh=-1;let who=GT.roster.slice().sort((a,b)=>b.hp-a.hp)[0].name;const cards=glzEl('div','rcards'),sq=glzEl('div');const got=[];
    const draw=()=>{const q=GT.roster.find(r=>r.name===who);sq.replaceChildren(glzEl('small','rhint','Whose blood'),roomSquad(who,(r,b)=>{if(r.hp<=cost()){no(b);sc.talk(r.name+' can\u2019t spare it.');return}who=r.name;draw()},r=>r.hp+' health'));
      cards.replaceChildren(...Array.from({length:C.cards},(_,i)=>{const o=got[i],b=glzEl('button','rcard'+(o?' up'+(i===fresh?' new':''):''));b.type='button';const d=glzEl('span');
        if(o){d.append(glzEl('em','',o.tag),glzEl('b','',o.name),glzEl('small','',o.sub||''));b.disabled=true}else d.append(glzEl('b','','Turn it'),glzEl('small','','Costs '+(q?q.name:'someone')+' '+cost()+' health'));
        b.append(d);if(!o)b.addEventListener('click',()=>{const r=GT.roster.find(x=>x.name===who);if(!r||r.hp<=cost()){no(b);sc.talk(GT.roster.some(x=>x.hp>cost())?(r?r.name:'Nobody')+' can\u2019t spare it.':ROOM_SAY.altarNone);return}r.hp-=cost();const g=got[i]=roomAltarCard(C.cards-st.left);st.left--;fresh=i;sfx(g.tag==='Nothing'?'clink':'assemble');sc.talk(g.tag==='Nothing'?ROOM_SAY.nothing:g.name+'.');if(r.hp<=cost()){const n=GT.roster.filter(x=>x.hp>cost()).sort((a,b)=>b.hp-a.hp)[0];if(n)who=n.name}draw();sc.draw();fresh=-1;
          // sockets full: it used to take the blood and pay nothing. Now you choose what goes, as at a Forge
          if(g.swap)setTimeout(()=>{if(!P.isConnected||P.hidden)return;const L=$('#gtPickL'),kids=[...L.children];P.classList.remove('rm');gtSwap(g.swap,took=>{if(took)GT.picks.push(g.name);else g.sub='Left on the stone';L.replaceChildren(...kids);$('#gtPickH').textContent=ROOMS.altar.n;$('#gtPickTxt').hidden=true;flowScreen(1);P.classList.add('rm');draw();sc.go()});flowScreen(1)},reduce?0:900)});return b}));go.textContent=got.some(Boolean)?'Back up':'Leave it'};
    box.append(cards,sq);sc.talk(ROOM_SAY.altar);draw()},
  vat:(box,sc,st,no,go)=>{const C=ROOMW.vat,bar=glzEl('div','gbar vbar'),purse=glzEl('span','purse'),list=glzEl('div','rcards');st.body=true;
    const coins=()=>{purse.replaceChildren(glzEl('i'),glzEl('b','',String(GT.glass||0)))};bar.append(purse,glzEl('small','rhint','glass to spend'));
    const draw=()=>{coins();list.replaceChildren(...GT.fallen.slice(0,4).map(n=>{const b=glzEl('button','rcard');b.type='button';const d=glzEl('span'),pr=glzEl('span','purse');const gap=C.glass-(GT.glass||0);pr.append(glzEl('i'),glzEl('b','',String(C.glass)+(gap>0?', and you\u2019re '+gap+' short':'')));
      d.append(glzEl('b','','Grow back '+n),glzEl('small','','On '+C.hp+' health. Their Pane stayed with them'),pr);b.append(d);if((GT.glass||0)<C.glass)b.classList.add('short');
      b.addEventListener('click',()=>{if(GT.roster.length>=ROOMW.squad){no(b);sc.talk(ROOM_SAY.vatFull);return}if((GT.glass||0)<C.glass){no(b);sc.talk(ROOM_SAY.vatShort);return}
        glzSpend(C.glass);GT.fallen.splice(GT.fallen.indexOf(n),1);GT.roster.push({name:n,hp:C.hp});(GT.grown||(GT.grown=[])).push(n);sfx('assemble');st.body=GT.fallen.length>0&&GT.roster.length<ROOMW.squad;sc.talk(n+' is back.');draw();sc.draw()});return b}));
      if(!list.children.length)list.append(glzEl('small','rhint','Nobody left in the water.'))};
    box.append(bar,list);sc.talk(ROOM_SAY.vat);draw()},
  confess:(box,sc,st,no,go,leave)=>{const O=GT_OATHS[GT.oath],cur=glzEl('div','rcards one'),b=glzEl('button','rcard');b.type='button';const d=glzEl('span');
    d.append(glzEl('em','','Your Oath'),glzEl('b','',O.name),glzEl('small','',O.sub),glzEl('u','','Recant it: another Oath and a Relic'));b.append(d);cur.append(b);go.textContent='Keep it';
    b.addEventListener('click',()=>{const old=GT.oath;roomUnswear(old);st.done=true;sc.draw();sfx('clink');const offer=gtRoll(Object.keys(GT_OATHS).filter(x=>x!==old),3).map(x=>({id:'oath'+x,name:GT_OATHS[x].name,sub:GT_OATHS[x].sub,go:()=>{const G=GT_OATH_GIFT[x];GIFT0.had=G&&gtGet(G[0],G[1])?1:0;gtTakeOath(x);GT.recant=(GT.recant||0)+1}}));
      const P=$('#gtPick');P.classList.remove('rm');gtChoose('Swear another','You gave up the '+GT_OATHS[old].name+'.',offer,()=>roomGiftFit(()=>roomGift(()=>{P.hidden=true;leave()})))});
    box.append(cur);sc.talk(ROOM_SAY.confess)},
  bell:(box,sc,st,no,go)=>{const C=ROOMW.bell,cards=glzEl('div','rcards'),ODDS=['Two in three, it\u2019s good','Even odds now','One in three, it\u2019s good'],got=[];st.ph=0;let busy=0;
    const ring=then=>{sfx('relbell');if(reduce){then();return}busy=1;const F=[1,2,3,2,1,0];F.forEach((p,i)=>setTimeout(()=>{st.ph=p;sc.draw();if(i===F.length-1){busy=0;then()}},110*i))};
    const draw=()=>{cards.replaceChildren(...C.bad.map((bad,i)=>{const o=got[i],b=glzEl('button','rcard'+(o?' up'+(i===got.length-1?' new':''):'')),d=glzEl('span');b.type='button';
        if(o){d.append(glzEl('em','',o.tag),glzEl('b','',o.name),glzEl('small','',o.sub||''));if(o.bad)b.classList.add('wr')}
        else if(st.snap||i>got.length)d.append(glzEl('b','','\u2014'));else d.append(glzEl('b','',i?'Pull it again':'Pull it'),glzEl('small','',ODDS[i]+'. If it isn\u2019t, the next floor has an omen, and it won\u2019t pay you for it.'));
        b.disabled=!!o||!!st.snap||i>got.length;b.append(d);if(!b.disabled)b.addEventListener('click',()=>{if(busy)return;const r=Math.random();ring(()=>{if(r<bad){GT.knell=1;st.snap=1;got.push({tag:'Cursed',name:'It snaps',sub:'Whatever road you take next carries an omen, and pays nothing for it',bad:1});sc.talk(ROOM_SAY.bellBad);sfx('gloomp')}
            else{const p=bellPrize();got.push(p);sc.talk(got.length>=C.bad.length?ROOM_SAY.bellLast:p.name+'.');sfx('assemble');if(p.swap)bellSwap(p,draw,sc)}draw();sc.draw()})});return b}));go.textContent=got.length?'Back up':'Leave it'};
    box.append(cards);sc.talk(ROOM_SAY.bell);draw()},
  arms:(box,sc,st,no,go)=>{const C=ROOMW.arms,bar=glzEl('div','gbar vbar'),purse=glzEl('span','purse'),wall=glzEl('div','rcards garms'),mine=glzEl('div','rcards garms small'),h=glzEl('small','rhint','More for the ones you\u2019ve carried');bar.append(purse,glzEl('small','rhint','glass to spend'));
    const hi=smithSay();st.t0=performance.now()/1000;st.hark=hi.hark;const had=Object.keys(GT.had||{}).filter(id=>WP[id]&&!WP[id].off&&!GT_WRATH.includes(id)),amt=id=>(GT_ARMS.find(a=>a[0]===id)||[0,1])[1];
    st.wall=gtRoll(GT_ARMS.filter(a=>!had.includes(a[0])&&a[0]!=='cutter'),C.show).map(([id,n])=>({id,n,cost:C.gun}));st.cage={id:gtRoll(GT_WRATH,1)[0],n:1,cost:C.wrath,wrath:1};
    let then=0;const talk=t=>{clearTimeout(then);sc.talk(t)};/* buy something and he forgets what he was going to say */
    const card=o=>{const w=WP[o.id],b=glzEl('button','rcard'+(o.sold?' gone':'')),pic=glzEl('span','wgun'),d=glzEl('span'),pr=glzEl('span','purse'),gap=o.cost-(GT.glass||0);b.type='button';pic.innerHTML=icon(o.id);pic.setAttribute('aria-hidden','true');
      d.append(glzEl('b','',w.name+(o.n>1?' \u00d7'+o.n:'')),glzEl('small','',o.more?`You have ${GT.inv[o.id]||0}`:w.desc||''));if(o.sold)d.append(glzEl('u','','Yours'));else{pr.append(glzEl('i'),glzEl('b','',String(o.cost)));d.append(pr)}if(o.wrath)b.classList.add('wr');b.append(pic,d);b.disabled=!!o.sold;if(gap>0&&!o.sold)b.classList.add('short');
      b.addEventListener('click',()=>{if((GT.glass||0)<o.cost){no(b);talk(SMITH.short);return}glzSpend(o.cost);gtAdd(o.id,o.n);sfx('assemble');if(!o.more){o.sold=1;GT.picks.push(w.name)}talk(o.more?SMITH.more(w.name,GT.inv[o.id]):smithLine(o.id,w.name));draw();sc.draw()});return b};
    const draw=()=>{purse.replaceChildren(glzEl('i'),glzEl('b','',String(GT.glass||0)));wall.replaceChildren(...st.wall.map(card),card(st.cage));mine.replaceChildren(...had.map(id=>card({id,n:amt(id),cost:C.ammo,more:1})))};
    box.append(bar,wall);if(had.length)box.append(h,mine);{const b=glzEl('button','gwallb','His wall');b.type='button';b.addEventListener('click',()=>gunOpen());box.append(b)}sc.talk(hi.say[0]);draw();if(hi.say[1])then=setTimeout(()=>{if(box.isConnected)sc.talk(hi.say[1])},2800)}};
// what the bell brings
function bellPrize(){const C=ROOMW.bell;if(Math.random()<C.relic){const o=relOffer([]);if(o){o.go();GT.picks.push(o.name);return{tag:'Relic',name:o.name,sub:o.sub}}}
  const hurt=GT.roster.some(r=>r.hp<100),L=['glass','mod'].concat(hurt?['heal']:[],GT.oath!=='gunner'?['gun']:[]),k=L[Math.random()*L.length|0];
  if(k==='heal'){for(const r of GT.roster)r.hp=Math.max(r.hp,Math.min(100,r.hp+C.heal));return{tag:'Blessing',name:'It rings true',sub:`Everybody heals ${C.heal}`}}
  if(k==='gun'){const[id,n]=gtRoll(GT_ARMS.filter(a=>a[0]!=='cutter'),1)[0];gtAdd(id,n);GT.picks.push(WP[id].name);return{tag:'Arms',name:WP[id].name+(n>1?' \u00d7'+n:''),sub:WP[id].desc||''}}
  if(k==='mod'){const c=roomMod();if(c)return c}
  GT.glass=(GT.glass||0)+C.glass;const H=GT.heap||(GT.heap={});H.opal=(H.opal||0)+C.glass;return{tag:'Glass',name:C.glass+' glass',sub:'It comes down with the dust'}}
// sockets full: you choose what goes, as at the altar
function bellSwap(p,draw,sc){const P=$('#gtPick'),L=$('#gtPickL');setTimeout(()=>{if(P.hidden)return;const kids=[...L.children];P.classList.remove('rm');gtSwap(p.swap,took=>{if(took)GT.picks.push(p.name);else p.sub='Left where it fell';L.replaceChildren(...kids);$('#gtPickH').textContent=ROOMS.bell.n;$('#gtPickTxt').hidden=true;flowScreen(1);P.classList.add('rm');draw();sc.go()});flowScreen(1)},reduce?0:900)}
// a Forge mod straight into its socket, or with .swap when there's no room for it
function roomMod(){let sw=null;for(let i=0;i<14;i++){const o=gtModOffer([],0,1);if(!o)break;const c={tag:'Forge',name:gtTxt(o.name)+(o.on?' \u00b7 '+o.on:''),sub:gtTxt(o.sub).split(' \u00b7 sockets full')[0]};if(!o.swap){o.go();GT.picks.push(gtTxt(o.name));return c}sw=sw||Object.assign(c,{swap:o.swap})}return sw}
// a card on the altar
function roomAltarCard(n=0){const C=ROOMW.altar,r=Math.random(),rel=C.relic[Math.min(n,C.relic.length-1)];
  if(r<rel){const o=relOffer([]);if(o){o.go();GT.picks.push(o.name);return{tag:'Relic',name:o.name,sub:o.sub}}}
  if(r<rel+C.mod){const c=roomMod();if(c)return c}
  return{tag:'Nothing',name:'Nothing',sub:''}}
// recanting: the rule goes now (GT.oath), and so does what came with it, where it can be told apart from what you've earned since. (1 Jan) Of the Mods that's only Pyre's now
function roomUnswear(k){GT.oath=null;const g=GT_OATH_GIFT[k];if(g){const[s,id]=g,L=GT.mods[s]||[],i=L.findIndex(m=>m.id===id&&!m.tier);if(i>=0)L.splice(i,1)}
  if(k==='breach')GT.inv.buster=Math.max(0,(GT.inv.buster||0)-GT_OATHW.breach.start)}
/* (28 Dec, Jarred: "When I recant my oath, what happens to the starting mod if I already have a fully modded weapon?") The old Oath's gift goes only if it's still the Common it came as:
   anything you've upgraded is yours. The new one's gift goes in a free socket; if you hold that mod already it goes up a rarity; if the sockets are full you choose what goes, or turn it down */
const GIFT0={};
function roomGiftFit(then){const g=GT_OATH_GIFT[GT.oath];if(!g){then();return}const[st,id]=g,L=GT.mods[st]||(GT.mods[st]=[]),m=L.find(m=>m.id===id);
  if(m){if(GIFT0.had){const v=GT_MODS[st][id].v;let t=m.tier+1;while(t<3&&v[t]===v[m.tier])t++;if(t<=3&&v[t]!==v[m.tier])m.tier=t}GIFT0.had=0;then();return}
  const P=$('#gtPick');gtSwap({st,id,tier:0},()=>{P.hidden=true;then()});flowScreen(1)}
// the Confessional's bargain: a Relic of three, or a Rare-or-better Forge pick when there's no Relic left to give
function roomGift(then,head='And for your trouble',txt='Take one.'){const pick=[];for(let k=0;k<14&&pick.length<3;k++){const o=relOffer(pick.map(p=>p.id));if(o)pick.push(o)}
  if(pick.length){gtChoose(head,txt,pick,then);return}
  for(let k=0;k<14&&pick.length<3;k++){const o=gtModOffer(pick.map(p=>p.id),1,1);if(o)pick.push(o)}
  if(pick.length)gtChoose(head,txt,pick,then);else then()}
