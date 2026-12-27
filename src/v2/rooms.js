/* ==== ROOMS BETWEEN FLOORS (27 Dec, Jarred: "I see them as a room surrounded by black. Like an inset space. So it feels indoors.
   Can you build the initial ones, with setpieces too?") The first, plain version, on claude/rooms to try.
   After a floor's reward you get two doors: the Glazier, and one room. Go through one and the other stays shut, so a full purse is never a sure thing.
     Blood Altar  give one trooper's health to turn a face-down card: a Relic, a Forge mod, or nothing. ROOMW.altar.hp a card, ROOMW.altar.cards cards
     Clone Vat    only if you've lost somebody (and have room for them): glass grows them back on half health. Their Pane stayed with the dead
     Confessional only with an Oath, and rarer: recant it, lose its rule and its starting gift, and take another of three. Then a Relic of your choice
                  (one of three), or a Rare-or-better Forge pick when no Relic is left to give (27 Dec, Jarred: "Give it up and get an Oath plus something. Need to make it tempting")
   The very first time you meet the Glazier there's no fork, so his first visit stays as it is. Not built yet: blowing up the altar for a free card
   and an omen on the next floor (there are no omens yet).
   Each room is a painted pixel set piece in a lit chamber with black all round it, drawn on a 192 x 96 canvas in grey with one glow of its own.
   Everything here happens between floors, so none of it is in the sim. EVERY NUMBER IS IN ROOMW. #rooms in the address offers the fork even before you've met the Glazier,
   and logs which room it rolled. */
var ROOMW={altar:{hp:20,cards:3,relic:.35,mod:.4,w:3},vat:{glass:20,hp:50,w:4},confess:{w:1},squad:4};
const ROOMS={
  altar:{n:'Blood Altar',sub:'Give health to turn a card. A Relic, a Forge mod, or nothing',glow:'#ff3044',ok:()=>GT.roster.some(r=>r.hp>ROOMW.altar.hp)},
  vat:{n:'Clone Vat',sub:()=>`Grow back ${GT.fallen[0]}${GT.fallen.length>1?' or another of the fallen':''} for ${ROOMW.vat.glass} glass`,glow:'#86ff5c',ok:()=>GT.fallen.length>0&&GT.roster.length<ROOMW.squad},
  confess:{n:'Confessional',sub:()=>`Recant the ${GT_OATHS[GT.oath].name}. Swear another and take a Relic`,glow:'#ffc23f',ok:()=>!!GT.oath&&!!GT_OATHS[GT.oath]}};
const ROOM_SAY={altar:'It wants blood. Twenty a card.',altarNone:'Nobody here can spare the blood.',vat:'Something still floats in there.',vatShort:'That\u2019s not enough glass.',vatFull:'There\u2019s no room for anyone else.',
  confess:'Say it, and it\u2019s gone.',confessDone:'Then swear something else.',nothing:'Nothing. It drinks anyway.'};
const roomTxt=v=>typeof v==='function'?v():v;
function roomList(){if(!pnOn()||!GT||GT.test||!GT.roster||!GT.roster.length||!glzMet()&&!/rooms/.test(location.hash))return[];return Object.keys(ROOMS).filter(k=>ROOMS[k].ok())}
function roomRoll(L){const not=L.length>1?L.filter(k=>k!==GT.roomLast):L,W=not.flatMap(k=>Array(ROOMW[k].w).fill(k));return W[Math.random()*W.length|0]}
// the fork. Called with what comes after (the roads)
function roomFork(then){$('#gtPick').classList.remove('rm');const L=roomList();if(!L.length){glzShop(then);return}const k=roomRoll(L),R=ROOMS[k];if(/rooms/.test(location.hash))console.log('room:',k,'of',L);
  const short=(GT.glass||0)<GLZ.clear;GT.door='';
  gtChoose(`Floor ${GT.floor} cleared · Two doors`,'Go through one. The other stays shut.',[
    {id:'door_glz',route:1,tag:'Glass',name:'The Glazier',sub:short?'You haven\u2019t broken enough glass to buy anything':`Spend the ${GT.glass} glass you broke on Panes`,go:()=>{GT.door='glz'}},
    {id:'door_'+k,route:1,tag:'Room',name:R.n,sub:roomTxt(R.sub),go:()=>{GT.door=k}}],
    ()=>{if(GT.door===k){GT.roomLast=k;(GT.roomsSeen||(GT.roomsSeen=[])).push(k);roomOpen(k,then)}else glzShop(then)})}

/* ---- the chamber (27 Dec). 192 x 96, scaled up whole. Black all round, a stepped arch of stone, flagstones, the set piece in the middle ---- */
const RMK=['#000','#0b0d12','#151820','#20242e','#2f3440','#454b58','#6a717f','#9aa0ab'];
function roomDraw(cv,k,t,st){const g=cv.getContext('2d'),R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)},glow=ROOMS[k].glow,fl=n=>(Math.sin(t*9.1+n*2.3)+Math.sin(t*13.7+n))*.5,h=(i,j)=>(Math.sin(i*12.9898+j*78.233)*43758.5453)%1;
  R(0,0,192,96,RMK[0]);
  // the chamber: stepped arch top, brick back wall
  const X0=30,X1=162,Y0=8,FY=74;for(let y=Y0;y<FY;y++){const step=y<Y0+4?18:y<Y0+8?10:y<Y0+12?4:0;R(X0+step,y,X1-X0-step*2,1,RMK[2])}
  for(let r=0;r*6+Y0<FY;r++){const y=Y0+r*6,off=r%2?6:0;for(let x=X0-12+off;x<X1;x+=12){const s=Math.abs(h(x,r));R(x+1,y+1,10,4,s>.82?RMK[3]:RMK[2]);R(x,y,12,1,RMK[1])}}
  for(let y=Y0;y<FY;y++){const step=y<Y0+4?18:y<Y0+8?10:y<Y0+12?4:0;R(0,y,X0+step,1,RMK[0]);R(X1-step,y,192,1,RMK[0])}
  // pillars at the sides of the opening, and the floor
  R(X0,Y0+12,6,FY-Y0-12,RMK[3]);R(X1-6,Y0+12,6,FY-Y0-12,RMK[3]);R(X0+1,Y0+12,1,FY-Y0-12,RMK[4]);R(X1-6,Y0+12,1,FY-Y0-12,RMK[4]);
  R(X0-6,FY,X1-X0+12,14,RMK[3]);for(let x=X0-6;x<X1+6;x+=16)R(x,FY,1,14,RMK[2]);R(X0-6,FY,X1-X0+12,1,RMK[5]);R(X0-6,FY+7,X1-X0+12,1,RMK[2]);
  // the light the set piece throws on the wall and floor: a few stepped bands, no gradients
  g.globalAlpha=.07+.02*fl(0);for(let i=0;i<4;i++){g.fillStyle=glow;g.fillRect(96-20-i*12,26+i*6,40+i*24,FY-26-i*6)}g.globalAlpha=1;
  (ROOM_ART[k]||(()=>{}))(R,g,t,fl,glow,st||{},FY)}
const ROOM_ART={
  altar:(R,g,t,fl,glow,st,FY)=>{const x=66,w=60,y=FY-22;
    R(x+4,y+4,w-8,18,RMK[4]);R(x,y,w,5,RMK[5]);R(x,y,w,1,RMK[6]);R(x+4,y+5,w-8,1,RMK[3]);for(let i=0;i<3;i++)R(x+10+i*16,y+9,8,10,RMK[3]);
    R(x+2,y+5,w-4,1,glow);for(const d of[12,31,47]){const n=((t*.7+d*.13)%1)*8|0;R(x+d,y+6,1,2+n,glow)}
    R(x+6,FY+2,w-12,2,'#5a1018');R(x+14,FY+4,w-28,1,'#3a0a10');
    const left=st.left==null?ROOMW.altar.cards:st.left;for(let i=0;i<ROOMW.altar.cards;i++){const cx=x+13+i*13;if(i<left){R(cx,y-7,9,7,RMK[6]);R(cx+1,y-6,7,5,RMK[3]);R(cx+4,y-5,1,3,glow)}else R(cx,y-1,9,1,RMK[4])}
    for(const cx of[x-10,x+w+6]){R(cx,y-2,4,24,RMK[4]);R(cx+1,y-6,2,4,RMK[7]);const f=fl(cx);R(cx+1,y-10-(f>0?1:0),2,4,'#ffd27a');R(cx+1,y-8,2,2,glow)}},
  vat:(R,g,t,fl,glow,st,FY)=>{const x=80,w=32,y=FY-58;
    R(x+10,8,4,y-8,RMK[4]);R(x+20,8,3,y-8,RMK[3]);R(x-4,y-4,w+8,6,RMK[5]);R(x-4,y-4,w+8,1,RMK[6]);R(x-4,FY-8,w+8,8,RMK[5]);R(x-4,FY-8,w+8,1,RMK[6]);
    R(x,y+2,w,FY-y-10,RMK[2]);g.globalAlpha=.22;R(x+1,y+8,w-2,FY-y-17,glow);g.globalAlpha=.16;R(x+1,y+8+((FY-y-17)>>1),w-2,(FY-y-17)>>1,glow);R(x+1,y+8,w-2,2,'#d7ffc4');g.globalAlpha=1;R(x+2,y+3,2,FY-y-12,RMK[6]);R(x+w-3,y+3,1,FY-y-12,RMK[4]);
    if(st.body){const bx=x+w/2,by=y+14+Math.sin(t*1.3)*1.5;g.fillStyle=RMK[1];g.fillRect(bx-3,by,6,6);g.fillRect(bx-4,by+6,8,14);g.fillRect(bx-3,by+20,2,10);g.fillRect(bx+1,by+20,2,10);g.fillRect(bx-6,by+8,2,9);g.fillRect(bx+4,by+8,2,9)}
    for(let i=0;i<6;i++){const p=(t*.35+i*.17)%1,bx=x+5+((i*7)%(w-10)),by=FY-12-p*(FY-y-22);R(bx,by,2,2,'#d7ffc4')}
    for(const[px,dx]of[[x-18,1],[x+w+10,-1]]){R(px,FY-30,8,30,RMK[3]);R(px+2,FY-26,4,3,(t*2|0)%2?glow:RMK[2]);R(px+(dx>0?8:-6),FY-20,6,2,RMK[4])}},
  confess:(R,g,t,fl,glow,st,FY)=>{const x=64,w=64,y=FY-54;
    R(x,y,w,54,RMK[3]);R(x-2,y-4,w+4,5,RMK[4]);R(x-2,y-4,w+4,1,RMK[5]);R(x+w/2-2,y,4,54,RMK[1]);
    R(x+5,y+6,w/2-10,44,RMK[4]);R(x+w/2+5,y+6,w/2-10,44,RMK[4]);R(x+5,y+6,w/2-10,1,RMK[5]);R(x+w/2+5,y+6,w/2-10,1,RMK[5]);
    const gx=x+8,gy=y+14,gw=w/2-16;R(gx,gy,gw,14,st.done?RMK[1]:glow);for(let i=0;i<gw;i+=3)R(gx+i,gy,1,14,RMK[1]);for(let j=0;j<14;j+=3)R(gx,gy+j,gw,1,RMK[1]);
    R(x+w/2+7,y+8,w/2-14,40,RMK[2]);for(let i=0;i<5;i++)R(x+w/2+8+i*5,y+8,1,40,RMK[1]);g.globalAlpha=.25;R(x+w/2+7,y+44,w/2-14,4,glow);g.globalAlpha=1;
    R(x+10,FY-6,w/2-18,6,RMK[4]);R(x+10,FY-6,w/2-18,1,RMK[5]);
    const cx=x+w+10;R(cx,FY-18,18,2,RMK[5]);R(cx+1,FY-16,2,16,RMK[4]);R(cx+15,FY-16,2,16,RMK[4]);for(let i=0;i<4;i++){const f=fl(i+3);R(cx+2+i*4,FY-22,2,4,RMK[7]);if(!(st.done&&i>1))R(cx+2+i*4,FY-25-(f>.3?1:0),2,3,glow)}}};
function roomScene(k,st){const wrap=glzEl('div','rpic'),cv=document.createElement('canvas'),say=glzEl('p','gsay');cv.width=192;cv.height=96;say.setAttribute('aria-live','polite');wrap.append(cv,say);
  let raf=0,last=0;const loop=now=>{if(!wrap.isConnected){cancelAnimationFrame(raf);return}if(now-last>110){last=now;roomDraw(cv,k,now/1000,st)}raf=requestAnimationFrame(loop)};roomDraw(cv,k,0,st);if(!reduce)raf=requestAnimationFrame(loop);
  const talk=t=>{say.hidden=!t;say.textContent=t;say.classList.remove('in');void say.offsetWidth;say.classList.add('in')};return{el:wrap,talk,draw:()=>roomDraw(cv,k,performance.now()/1000,st)}}

/* ---- inside ---- */
function roomOpen(k,then){const P=$('#gtPick'),L=$('#gtPickL'),st={},sc=roomScene(k,st),box=glzEl('div','rmB'),go=glzEl('button','go','Back up');go.type='button';
  $('#gtPickH').textContent=ROOMS[k].n;$('#gtPickTxt').hidden=true;P.classList.remove('crate');box.append(sc.el);
  const leave=()=>{P.classList.remove('rm');P.hidden=true;then()};go.addEventListener('click',leave);
  const no=b=>{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx('clink')};
  ROOM_IN[k](box,sc,st,no,go,leave);L.replaceChildren(box,go);P.hidden=false;flowScreen(1);P.classList.add('rm');if(!coarse){const f=box.querySelector('button:not(:disabled)')||go;f.focus({preventScroll:true})}}
const roomSquad=(sel,pick,sub)=>{const row=glzEl('div','gsq');row.replaceChildren(...GT.roster.map(r=>{const b=glzEl('button','gsqb none'+(sel===r.name?' rsel':''));b.type='button';const d=glzEl('span');d.append(glzEl('b','',r.name),glzEl('small','',sub(r)));b.append(glzEl('i'),d);b.addEventListener('click',()=>pick(r,b));return b}));return row};
const ROOM_IN={
  altar:(box,sc,st,no,go)=>{const C=ROOMW.altar;st.left=C.cards;let who=GT.roster.slice().sort((a,b)=>b.hp-a.hp)[0].name;const cards=glzEl('div','rcards'),sq=glzEl('div');const got=[];
    const draw=()=>{const q=GT.roster.find(r=>r.name===who);sq.replaceChildren(glzEl('small','rhint','Whose blood'),roomSquad(who,(r,b)=>{if(r.hp<=C.hp){no(b);sc.talk(r.name+' can\u2019t spare it.');return}who=r.name;draw()},r=>r.hp+' health'));
      cards.replaceChildren(...Array.from({length:C.cards},(_,i)=>{const o=got[i],b=glzEl('button','rcard'+(o?' up':''));b.type='button';const d=glzEl('span');
        if(o){d.append(glzEl('em','',o.tag),glzEl('b','',o.name),glzEl('small','',o.sub||''));b.disabled=true}else d.append(glzEl('b','','Turn it'),glzEl('small','','Costs '+(q?q.name:'someone')+' '+C.hp+' health'));
        b.append(d);if(!o)b.addEventListener('click',()=>{const r=GT.roster.find(x=>x.name===who);if(!r||r.hp<=C.hp){no(b);sc.talk(ROOM_SAY.altarNone);return}r.hp-=C.hp;st.left--;got[i]=roomAltarCard();sfx(got[i].tag==='Nothing'?'clink':'assemble');sc.talk(got[i].tag==='Nothing'?ROOM_SAY.nothing:got[i].name+'.');if(r.hp<=C.hp){const n=GT.roster.filter(x=>x.hp>C.hp).sort((a,b)=>b.hp-a.hp)[0];if(n)who=n.name}draw();sc.draw()});return b}));go.textContent=got.some(Boolean)?'Back up':'Leave it'};
    box.append(cards,sq);sc.talk(ROOM_SAY.altar);draw()},
  vat:(box,sc,st,no,go)=>{const C=ROOMW.vat,bar=glzEl('div','gbar'),purse=glzEl('span','purse'),list=glzEl('div','rcards');st.body=true;
    const coins=()=>{purse.replaceChildren(glzEl('i'),glzEl('b','',String(GT.glass||0)))};bar.append(glzEl('small','rhint','Glass you broke'),purse);
    const draw=()=>{coins();list.replaceChildren(...GT.fallen.slice(0,4).map(n=>{const b=glzEl('button','rcard');b.type='button';const d=glzEl('span'),pr=glzEl('span','purse');pr.append(glzEl('i'),glzEl('b','',String(C.glass)));
      d.append(glzEl('b','','Grow back '+n),glzEl('small','','On '+C.hp+' health. Their Pane stayed with them'),pr);b.append(d);if((GT.glass||0)<C.glass)b.classList.add('short');
      b.addEventListener('click',()=>{if(GT.roster.length>=ROOMW.squad){no(b);sc.talk(ROOM_SAY.vatFull);return}if((GT.glass||0)<C.glass){no(b);sc.talk(ROOM_SAY.vatShort);return}
        glzSpend(C.glass);GT.fallen.splice(GT.fallen.indexOf(n),1);GT.roster.push({name:n,hp:C.hp});(GT.grown||(GT.grown=[])).push(n);sfx('assemble');st.body=GT.fallen.length>0&&GT.roster.length<ROOMW.squad;sc.talk(n+' is back.');draw();sc.draw()});return b}));
      if(!list.children.length)list.append(glzEl('small','rhint','Nobody left in the water.'))};
    box.append(bar,list);sc.talk(ROOM_SAY.vat);draw()},
  confess:(box,sc,st,no,go,leave)=>{const O=GT_OATHS[GT.oath],cur=glzEl('div','rcards one'),b=glzEl('button','rcard');b.type='button';const d=glzEl('span');
    d.append(glzEl('em','','Your Oath'),glzEl('b','',O.name),glzEl('small','',O.sub),glzEl('u','','Recant it: another Oath and a Relic'));b.append(d);cur.append(b);go.textContent='Keep it';
    b.addEventListener('click',()=>{const old=GT.oath;roomUnswear(old);st.done=true;sc.draw();sfx('clink');const offer=gtRoll(Object.keys(GT_OATHS).filter(x=>x!==old),3).map(x=>({id:'oath'+x,name:GT_OATHS[x].name,sub:GT_OATHS[x].sub,go:()=>{gtTakeOath(x);GT.recant=(GT.recant||0)+1}}));
      const P=$('#gtPick');P.classList.remove('rm');gtChoose('Swear another','You gave up the '+GT_OATHS[old].name+'.',offer,()=>roomGift(()=>{P.hidden=true;leave()}))});
    box.append(cur);sc.talk(ROOM_SAY.confess)}};
// a card on the altar
function roomAltarCard(){const C=ROOMW.altar,r=Math.random();
  if(r<C.relic){const o=relOffer([]);if(o){o.go();GT.picks.push(o.name);return{tag:'Relic',name:o.name,sub:o.sub}}}
  if(r<C.relic+C.mod){for(let i=0;i<14;i++){const o=gtModOffer([],0,1);if(o&&!o.swap){o.go();GT.picks.push(gtTxt(o.name));return{tag:'Forge',name:gtTxt(o.name)+(o.on?' · '+o.on:''),sub:gtTxt(o.sub)}}}}
  return{tag:'Nothing',name:'Nothing',sub:''}}
// recanting: the rule goes now (GT.oath), and so does the starting gift, where it can be told apart from what you've earned since
function roomUnswear(k){GT.oath=null;const g=GT_OATH_GIFT[k];if(g){const[s,id]=g,L=GT.mods[s]||[],i=L.findIndex(m=>m.id===id&&!m.tier);if(i>=0)L.splice(i,1)}
  if(k==='breach')GT.inv.buster=Math.max(0,(GT.inv.buster||0)-GT_OATHW.breach.start)}
// the Confessional's bargain: a Relic of three, or a Rare-or-better Forge pick when there's no Relic left to give
function roomGift(then){const pick=[];for(let k=0;k<14&&pick.length<3;k++){const o=relOffer(pick.map(p=>p.id));if(o)pick.push(o)}
  if(pick.length){gtChoose('And for your trouble','Take one.',pick,then);return}
  for(let k=0;k<14&&pick.length<3;k++){const o=gtModOffer(pick.map(p=>p.id),1,1);if(o)pick.push(o)}
  if(pick.length)gtChoose('And for your trouble','Take one.',pick,then);else then()}
