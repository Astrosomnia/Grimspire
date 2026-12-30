/* ==== SOMEBODY ==== (30 Dec, Jarred: "I would also love to meet creepier weirdos along the route. The Glazier is just one guy... They don't all have to be good, either. Maybe that can
   partly be what question mark doors are?")
   A door on the map with a question mark on it. Whoever's in there is there because of something you did, and there's one a climb at most. They remember you
   between climbs (rec.odd in the browser, beside the run record), and they don't all want the same thing of you (Jarred: "I don't want each to be the same kind of engagement. Some should be
   transactional, some should be just a meeting to begin with, some could be purely asking for something, some might be a fork in the road"). ODD.*.kind(r):
     meet    they talk, a line at a time, and that's all. It costs you nothing: the two doors are there again after, with another room behind theirs
     ask     they want something. They don't say what it's worth to you
     trade   prices on the table
     fork    two ways to go, and you only get one
   (30 Dec, evening, Jarred: "If you have second or third encounters, feel free to extrapolate them. The reference I gave was Elden Ring; like weird slightly unnerving oddballs who live in this
   religio-fantasy world and have strange little interactions") Each of them has a story that moves on a beat a climb (rec.odd[k].b), and stops where it is if you did them wrong. ODD.*.beats:
     The Priest     0 you're early  1 kneel, candle, plate  2 he's kept you a seat: somebody sits in it, and is still there next time  3 the pews  4 the service (a fork)  5 on  as 1
     The Maskmaker  0 hold still  1 yours is ready  2 he's never done his own, and asks what's there  3 he's hung himself up with the rest  4 on  as 3
     The Borrower   0 a bit of glass  1 whose was it, though  2 he'd like a hand. Just the one  3 what he's borrowed off somebody else  4 on  as 1
   talk: things you can ask them. They cost nothing and say nothing useful. Mostly.
   EVERY WORD THEY SAY IS CLAUDE'S DRAFT, FOR JARRED TO CHANGE (say, n, s, and what go returns). The figures are drawn here in the same lit pixels as the rooms; ChatGPT may draw them properly some day.
     GT.odd        who you've met this climb      GT.knell      'candle' for the Priest's errand (omens.js)
     GT.mask       the name of whoever wears one   GT.grudge     Delvers owed to you by the Maskmaker, or for the Borrower's gun
     GT.lent {n, at} what the Borrower has of yours   GT.hand {who, n, at} whose hand he has
   Everything here is between floors, but for the mask (gtTurn) and the grudge (gtSetup). EVERY NUMBER IS IN ODDW. #odd in the address, or the test panel, brings them out. */
var ODDW={w:3,priest:{heal:25,plate:10,seat:50,toll:20,slip:15},mask:{kills:10,cost:30,smash:8,grudge:2,kind:8},lend:{least:6,back:2,soon:.6,hand:40,gun:2,scrap:10}};
const oddRec=k=>{const o=relRec().odd||{};return o[k]||{}},oddSave=(k,v)=>{if(GT.test)return;const o=relRec();o.odd=o.odd||{};o.odd[k]=Object.assign({n:0},o.odd[k],v);relSave(o)};
const oddAhead=st=>st+1<GT_STAGES&&!GT.knell;// a floor to come that can carry an omen
// where you'd got to with them. A record from before there were beats: you'd met, so it's the second
const oddBeat=r=>r.b!==undefined?r.b:Math.min(r.n||0,1);
const oddFell=()=>(GT.fell||[]).map(f=>f&&f.n||f).filter(f=>typeof f==='string').pop()||(GT.fallen||[]).slice(-1)[0]||'';
const oddHere=n=>GT.roster.some(q=>q.name===n);
const PRIEST={
  kneel:r=>({n:'Kneel',s:()=>`Everybody heals ${r.mean?10:ODDW.priest.heal}, even past full`,go:()=>{for(const q of GT.roster)q.hp=Math.min(Math.max(q.hp,150),q.hp+(r.mean?10:ODDW.priest.heal));return'There. That should keep you.'}}),
  candle:()=>({n:'Carry his candle',s:'The next floor is in the dark. Clear it for a Relic',if:()=>oddAhead(GT.floor),go:()=>{GT.knell='candle';return'Don\u2019t let it go out.'}}),
  plate:()=>({n:'Rob the plate',s:()=>`${ODDW.priest.plate} glass. The next floor is cursed, and pays nothing for it`,mean:1,if:()=>oddAhead(GT.floor),go:()=>{oddGlass(ODDW.priest.plate);GT.knell=1;return'He watches you do it.'}})};
const MASKS={
  sit:r=>({n:'Sit for him',s:()=>`One of you wears it. The Risen can\u2019t see them until your second turn, every floor. ${r.free?'He won\u2019t take anything for it':`Costs them ${ODDW.mask.cost} health`}`,ask:'Who sits for him?',who:1,if:()=>!r.mean&&!GT.mask&&GT.roster.some(q=>r.free||q.hp>ODDW.mask.cost),can:q=>r.free||q.hp>ODDW.mask.cost,go:q=>{if(!r.free)q.hp-=ODDW.mask.cost;GT.mask=q.name;return`There you are, ${q.name}. Just like the others.`}}),
  smash:()=>({n:'Smash one',s:()=>`${ODDW.mask.smash} glass. ${ODDW.mask.grudge} more Delvers on the next floor`,mean:1,if:()=>GT.floor+1<GT_STAGES,go:()=>{oddGlass(ODDW.mask.smash);GT.grudge=(GT.grudge||0)+ODDW.mask.grudge;return'He starts sweeping it up.'}})};
const LENDS={half:line=>({n:'Give him half',s:()=>`That\u2019s ${oddHalf()} glass. He says you\u2019ll get it back`,go:()=>{const n=oddHalf();glzSpend(n);GT.lent={n:n*ODDW.lend.back,at:GT.floor};oddSave('lend',{owed:(oddRec('lend').owed||0)+n*ODDW.lend.back});return line}})};
const ODD={
  priest:{n:'The Priest',glow:'#ffb43a',ok:()=>(GT.plan||[]).slice(0,GT.floor).some(r=>r&&r.tpl==='nave'),
    mean:r=>({kind:'trade',say:'I counted the plate.',opts:[PRIEST.kneel(r),PRIEST.candle(),PRIEST.plate()]}),
    beats:[
      ()=>({kind:'meet',say:['You\u2019re early. We don\u2019t start until everybody\u2019s dead.','Sit anywhere. They won\u2019t mind.','No? Next time, then.']}),
      r=>({kind:'trade',say:'You came back. They usually do.',opts:[PRIEST.kneel(r),PRIEST.candle(),PRIEST.plate(),{talk:1,n:'What are they waiting for?',go:()=>'You, I think. It\u2019s usually whoever\u2019s late.'}]}),
      ()=>({kind:'ask',say:'I\u2019ve kept you a seat.',opts:[{n:'Sit down',s:'Just one of you. Just for a minute',ask:'Who sits?',who:1,go:q=>{q.hp=Math.max(q.hp,100+ODDW.priest.seat);oddSave('priest',{pew:q.name});return`Comfortable, ${q.name}? That\u2019s how it starts.`}},
        {talk:1,n:'Who sat here before?',go:()=>'She\u2019ll be back. She left her hands.'}]}),
      r=>{const p=r.pew;return{kind:'trade',say:p?`${p} never got up, you know.`:'Your seat\u2019s still there. I\u2019ve had to turn people away.',opts:[PRIEST.kneel(r),PRIEST.candle(),PRIEST.plate(),{talk:1,n:'Look along the pews',go:()=>!p?'They all look like they\u2019re about to say something.':oddHere(p)?`${p}! You\u2019re sitting over there as well.`:'Third row. Don\u2019t wave.'}]}},
      ()=>({kind:'fork',say:'That\u2019s everybody. We can start.',opts:[{n:'Stay for the service',s:()=>`It takes ${ODDW.priest.toll} health out of each of you. There\u2019s a Relic at the end of it`,if:()=>GT.roster.every(q=>q.hp>ODDW.priest.toll)&&!!relOffer([]),go:()=>{for(const q of GT.roster)q.hp-=ODDW.priest.toll;return{t:'You\u2019ll find you know the words.',gift:['It went on for some time','He\u2019s left these on the seat. Take one.']}}},
        {n:'Slip out',s:()=>`Everybody\u2019s eyes are shut. ${ODDW.priest.slip} glass off the plate on the way past`,mean:1,go:()=>{oddGlass(ODDW.priest.slip);return'The singing stops when you reach the door.'}},{talk:1,n:'Where\u2019s it coming from?',go:()=>'The singing? No. That\u2019s just the building.'}]}),
      r=>({kind:'trade',say:'It was a lovely service. Would you like to come to the next one?',opts:[PRIEST.kneel(r),PRIEST.candle(),PRIEST.plate(),{talk:1,n:'When is it?',go:()=>'You\u2019re early.'}]})]},
  mask:{n:'The Maskmaker',glow:'#d8d2c4',ok:()=>(GT.fell||[]).length>0||GT.kills>=ODDW.mask.kills,
    mean:r=>({kind:'trade',say:'That one was somebody\u2019s.',opts:[MASKS.sit(r),MASKS.smash()]}),
    beats:[
      r=>({kind:'trade',say:'Hold still. I can do it from memory, but it\u2019s better from life.',opts:[MASKS.sit(r),MASKS.smash()]}),
      r=>{const f=oddFell();return{kind:'trade',say:'I\u2019ve had yours ready since last time.',opts:[MASKS.sit(r),MASKS.smash(),{talk:1,n:f?`Is that ${f}?`:'Who are they all?',go:()=>f?'Yes. I finished it the day before.':'Whoever comes in next, as a rule.'}]}},
      ()=>({kind:'ask',say:'I\u2019ve never done my own. Would you mind telling me what\u2019s there?',opts:[{n:'Tell him',s:'There\u2019s a plank. There are two holes in it',go:()=>{oddSave('mask',{free:1});return'Oh, good. I thought it might be something awful.'}},
        {n:'Say he has kind eyes',s:'He does have eyes',go:()=>{oddGlass(ODDW.mask.kind);return'Have I? Here. These were never any use to me.'}},{talk:1,n:'Has nobody ever said?',go:()=>'They\u2019re not generally in a position to.'}]}),
      r=>({kind:'trade',say:'I hung mine up with the others. Now I can\u2019t find it.',opts:[MASKS.sit(r),MASKS.smash(),{talk:1,n:'Point at one',go:()=>'No, that\u2019s you.'}]}),
      r=>({kind:'trade',say:'You\u2019ve changed. I\u2019ll have to start again.',opts:[MASKS.sit(r),MASKS.smash(),{talk:1,n:'Changed how?',go:()=>'You used to blink more.'}]})]},
  lend:{n:'The Borrower',glow:'#9fe0c8',ok:()=>!GT.lent&&!GT.hand&&(GT.glass||0)>=ODDW.lend.least,
    beats:[
      ()=>({kind:'ask',say:'You couldn\u2019t see your way to lending me a bit of glass?',opts:[LENDS.half('You won\u2019t regret it. I might.')]}),
      ()=>({kind:'ask',say:'I never forget a debt. Whose was it, though?',opts:[LENDS.half('I\u2019ll put it with the others.'),{talk:1,n:'What do you want it for?',go:()=>'I like to hold it up and see who\u2019s in there.'}]}),
      ()=>({kind:'ask',say:'Could I borrow a hand? Only the one. Only for a bit.',opts:[{n:'Lend him a hand',s:()=>`It costs one of you ${ODDW.lend.hand} health. He says you\u2019ll get it back`,ask:'Whose?',who:1,if:()=>GT.roster.some(q=>q.hp>ODDW.lend.hand),can:q=>q.hp>ODDW.lend.hand,go:q=>{q.hp-=ODDW.lend.hand;const n=ODDW.lend.hand*ODDW.lend.back;GT.hand={who:q.name,n,at:GT.floor};oddSave('lend',{hand:n});return'Lovely. I\u2019ll keep it warm.'}},
        {talk:1,n:'What happened to yours?',go:()=>'These? Oh, none of these are mine.'}]}),
      ()=>{const st={ask:0},g=oddGun(),owe=()=>{if(GT.floor+1<GT_STAGES)GT.grudge=(GT.grudge||0)+ODDW.lend.gun},who=()=>st.ask?`${ODDW.lend.gun} more Delvers on the next floor. They\u2019d like it back`:'He won\u2019t say whose it is';return{kind:'ask',say:'Somebody lent me this. I can\u2019t think who.',opts:[GT.oath==='gunner'?/* they carry nothing they can't throw */{n:'Break it for him',s:()=>`${ODDW.lend.scrap} glass out of the sights. ${who()}`,go:()=>{oddGlass(ODDW.lend.scrap);owe();return'That\u2019s one way to look after it.'}}
        :{n:'Take it off him',s:()=>`${WP[g].name}. ${who()}`,go:()=>{gtAdd(g,1);owe();return'If anybody asks, you found it.'}},
        {talk:1,n:'Was it one of the Risen?',go:()=>{st.ask=1;return'It might have been two of them.'}}]}},
      ()=>({kind:'ask',say:'You\u2019re very good to me. Is there anything you\u2019re not using?',opts:[LENDS.half('You\u2019ll miss me when I\u2019ve got it all.'),{talk:1,n:'Where does it all go?',go:()=>'Up. Same as you.'}]})]}};
// what he's got of somebody's: one of the loud ones
const oddGun=()=>gtRoll(GT_WRATH.filter(w=>w!=='nuke'&&w!=='rapture'),1)[0];
const oddHalf=()=>Math.max(1,Math.floor((GT.glass||0)/2));
function oddGlass(n){GT.glass=(GT.glass||0)+n;const H=GT.heap||(GT.heap={});H.opal=(H.opal||0)+n;pnClink()}
const oddAll=/(^#|&)odd\b/.test(location.hash);
// who's about: somebody you haven't met this climb, one a climb
function oddList(){return GT.odd&&!oddAll?[]:Object.keys(ODD).filter(k=>k!==GT.odd&&(oddAll||ODD[k].ok()))}
const oddPick=()=>{const L=oddList(),w=k=>ODD[k].w?ODD[k].w():1;let n=L.reduce((a,k)=>a+w(k),0)*Math.random();return L.find(k=>(n-=w(k))<0)||L[0]};
ROOMW.odd={w:ODDW.w};ROOMS.odd={n:'Somebody',sub:'There\u2019s a light on, and it isn\u2019t the Glazier\u2019s',glow:'#b9a4ff',ok:()=>oddList().length>0};
/* ---- what the Borrower owes ---- after a later floor of this climb, or as the next one starts. Whatever he brings, he brings at the doors */
function oddOwed(){const L=GT.lent,o=oddRec('lend'),H=GT.hand,due=q=>GT.floor>q.at&&(Math.random()<ODDW.lend.soon||GT.floor>=GT_STAGES-1);
  if(L){if(!due(L))return'';GT.lent=null;oddSave('lend',{owed:Math.max(0,(o.owed||0)-L.n)});oddGlass(L.n);return`Somebody\u2019s left ${L.n} glass on the step. `}
  if(H){if(!due(H))return'';GT.hand=null;oddSave('lend',{hand:0});return oddHandBack(H.who,H.n)}
  if(!GT.owedAt&&GT.floor===1&&(o.owed>0||o.hand>0)){GT.owedAt=1;const n=o.owed||0,h=o.hand||0;oddSave('lend',{owed:0,hand:0});if(n){oddGlass(n);return`Somebody\u2019s left ${n} glass on the step, from last time. `+(h?oddHandBack('',h):'')}return oddHandBack('',h)}return''}
// a hand on the step. It goes back on whoever lent it, or whoever it fits
function oddHandBack(who,n){const own=GT.roster.find(q=>q.name===who),q=own||GT.roster.slice().sort((a,b)=>a.hp-b.hp)[0];if(!q)return'';q.hp=Math.min(Math.max(q.hp,150),q.hp+n);return own?`There\u2019s a hand on the step for ${q.name}. It\u2019s still warm. `:`There\u2019s a hand on the step. It fits ${q.name}. `}
/* ---- inside ---- */
ROOM_IN.odd=(box,sc,st,no,go,leave)=>{const k=st.who,O=ODD[k];if(O.room){O.room(box,sc,st,no,go,leave);return}const old=oddRec(k),r=st.again!==undefined?Object.assign({},old,{n:1,b:+st.again,mean:0}):old,at=oddBeat(r);if(st.again&&k==='priest'&&at===3&&!r.pew)r.pew=GT.roster[0].name;/* the test panel, straight to the pews */
  const B=r.mean&&O.mean?O.mean(r):O.beats[Math.min(at,O.beats.length-1)](r),cards=glzEl('div','rcards'),talk=glzEl('div','rtalk'),sq=glzEl('div'),kind=B.kind,lines=[].concat(B.say);let done='',ask=null;GT.odd=k;gtL().odd=k;$('#gtPickH').textContent=O.n;
  oddSave(k,{n:(old.n||0)+1,mean:0,b:Math.min(O.beats.length-1,at+(r.mean?0:1))});st.beat=at;
  if(kind==='meet'){let i=0;const next=()=>{sc.talk(lines[i]);go.textContent=i<lines.length-1?'Go on':'Back up'};go.addEventListener('click',e=>{if(i<lines.length-1){e.stopImmediatePropagation();i++;sfx('clink');next()}},true);st.free=1;next();return}
  const all=B.opts.filter(o=>!o.if||o.if()),L=all.filter(o=>!o.talk),T=all.filter(o=>o.talk);cards.classList.toggle('two',L.length===2);cards.classList.toggle('one',L.length===1);
  const take=(o,q)=>{let t=o.go(q);if(t&&t.gift){st.gift=t.gift;t=t.t}done=o.n;ask=null;if(o.mean){oddSave(k,{mean:1});st.mean=1;sfx('clink')}else sfx('relbell');st.done=1;sc.talk(t);GT.picks.push(O.n+': '+o.n.toLowerCase());draw();sc.draw();if(!coarse)go.focus({preventScroll:true})};
  const draw=()=>{cards.replaceChildren(...L.map(o=>{const b=glzEl('button','rcard'+(o.mean?' wr':'')+(done===o.n?' picked':done?' unsaid':'')),d=glzEl('span');b.type='button';if(!done)o.txt=roomTxt(o.s);d.append(glzEl('b','',o.n),glzEl('small','',o.txt));b.append(d);b.disabled=!!done;b.addEventListener('click',()=>{if(done)return;if(o.who){ask=ask===o?null:o;draw();return}take(o)});return b}));
    // something to ask them. It costs nothing, and greys out once it's been answered
    talk.replaceChildren(...(T.map(o=>{const b=glzEl('button','',o.n);b.type='button';b.disabled=!!(o.said||done);if(done)b.className=o.said?'went':'unsaid';else if(o.said){b.className=o.said>1?'went':'unsaid';o.said=2}b.addEventListener('click',()=>{o.said=1;sfx('clink');sc.talk(o.go());draw();if(!coarse){const f=cards.querySelector('button:not(:disabled)')||go;f.focus({preventScroll:true})}});return b})));
    sq.replaceChildren(...(ask?[glzEl('small','rhint',ask.ask||'Who?'),roomSquad('',(q,b)=>{if(ask.can&&!ask.can(q)){no(b);sc.talk(q.name+' can\u2019t spare it.');return}take(ask,q)},q=>q.hp+' health')]:[]));go.textContent=done?st.gift?'Go on':'Back up':kind==='ask'?'No':'Leave'};
  // a Relic, once you've heard what they had to say
  go.addEventListener('click',e=>{if(!st.gift)return;e.stopImmediatePropagation();const g=st.gift;st.gift=null;$('#gtPick').classList.remove('rm');roomGift(leave,g[0],g[1])},true);
  box.append(cards,talk,sq);sc.talk(lines[0]);draw()};
/* ---- in the fight ---- */
function oddTurn(){if(GT.mask&&GT.myTurns===1){const t=troopers.find(o=>o.team===GT.me&&o.alive&&o.name===GT.mask);if(t){t.gh=1;texts.push({x:t.x,y:t.y-58,txt:'They don\u2019t see a face',life:2.2,col:'#e6e2d6',small:true})}}}
function oddGrudge(L){if(!GT.grudge||!['purge','hunt','tide'].includes(L.type))return;for(let i=0;i<GT.grudge;i++)gtMakeFoe('peon',true);GT.grudge=0}
// the mask, on whoever's wearing it: pale, small, no mouth
function oddMask(t){if(!GT||GT.mask!==t.name||t.team!==GT.me||t.down>0||t.rope||t.haul)return;const M=['.ooo.','ooooo','okoko','oosoo','ooooo','.oso.','..o..'],C={o:'#e9e4d6',s:'#b3ad9e',k:'#0a0b0f'},sq=(t.sq||0)*3;ctx.save();ctx.translate(t.x+t.face*2.2,t.y-BH-1.5+sq);ctx.scale(t.face*PX,PX);if(t.tilt)ctx.rotate(t.tilt*t.face);for(let y=0;y<7;y++)for(let x=0;x<5;x++){const c=C[M[y][x]];if(c){ctx.fillStyle=c;ctx.fillRect((x-2)*1.25,y*1.25,1.3,1.3)}}ctx.restore()}
/* ---- pictures ---- three rooms, each with somebody far too big for it */
RA_ROOM.odd=st=>ODD_ART[st.who](st);
const ODD_ART={
  priest(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#ffb43a',fr=st.fr||0,wy=[0,-1,-2,-1][fr],wx=[0,1,1,0][fr];raChamber(R,{s:13,wet:.6,bays:[[40,48,30],[296,48,30]],pier:132});
    // rows of pews in front of him, and everybody still in them
    R.arch(cx-44,8,88,RAF-8,.55,3,{vou:8,d:4});R.n++;R.lan(cx-44,8,88,RAF-8,(X,Y,e,u)=>R.put(X,Y,.1+.05*v2h(X>>3,Y>>2,5),-Math.sign(u)*(e<5?.7:.1),0),{rise:84,open:1});
    // him: a tall cope standing by itself, a mitre, a veil with nothing pushing it out, and one hand more than there should be
    const hand=(x,y,s,o=0)=>{const c=[[x-s*5,y+15,4,x,y+3,4.4,0,'h'],[x,y+3,5.2,x+s*1,y-1,5,0,'h'],[x-s*4,y+1,2.1,x-s*8.5,y-5-o,1.6,5,'h'],[x-s*8.5,y-5-o,1.6,x-s*9,y-9-o,1.2,5,'h']];for(let f=0;f<4;f++){const a=-.32+f*.27,l=[11,13.5,13,10][f]-o;c.push([x+s*(f*2.5-3.4),y-2,2,x+s*(f*2.5-3.4+Math.sin(a)*l*.55),y-3-l*.55,1.7,f+1,'h'],[x+s*(f*2.5-3.4+Math.sin(a)*l*.55),y-3-l*.55,1.7,x+s*(f*2.5-3.4+Math.sin(a)*l*.95),y-3-l,1.2,f+1,'h'])}R.flesh(c,.86,{s:4})};
    hand(cx-55,79,-1,fr===2?1:0);hand(cx+55,79,1,fr===2?1:0);
    // the third arm comes out from behind his back: drawn first, and the robe hangs over the start of it
    const X3=cx+82+wx,Y3=100+wy;R.flesh([[cx+22,92,6,cx+58,119,4.6,0,'s'],[cx+58,119,4.6,X3-9,Y3+10,3.6,0,'s'],[X3-9,Y3+10,3,X3-3,Y3+4,2.8,0,'h'],[X3-3,Y3+4,3.4,X3-1,Y3+2,3.6,0,'h'],[X3-2,Y3,1.9,X3+3,Y3-1,1.5,1,'h'],[X3-2,Y3+3,1.9,X3+3.4,Y3+2,1.5,2,'h'],[X3-1,Y3+6,1.8,X3+3,Y3+5,1.4,3,'h']],(x,y,t)=>t==='h'?.88:.5*(1+.16*Math.sin(x*.5+y*.4)),{s:5});
    // robe and sleeves are one cloth, hung from the neck, so nothing in it says there are arms
    {const E=[[13,47],[22,56],[34,70],[45,84],[51,92],[52,106],[47,122],[42,112],[37,104],[36,118],[41,RAF+6]];R.poly(E.map(([x,y])=>[cx+x,y]).concat(E.slice().reverse().map(([x,y])=>[cx-x,y])),.56,0,0,{rnd:.8});
      for(let y=44;y<RAF+6;y++)for(let x=cx-54;x<=cx+54;x++){const i=y*RAW+x;if(R.id[i]!==R.n)continue;const u=x-cx,au=Math.abs(u),q=au*(1-.42*Math.min(1,Math.max(0,(y-50)/90)))*.62+Math.sin(y*.045+au*.05)*1.1,f=Math.sin(q);R.a[i]*=.78+.34*f;R.x[i]=Math.max(-.9,Math.min(.9,R.x[i]*.7+Math.cos(q)*.45*Math.sign(u||1)));R.y[i]=au>30&&y<96?-.25:0}}const CP=R.n;R.poly([[cx-7,52],[cx+7,52],[cx+11,RAF+6],[cx-11,RAF+6]],.85,0,0,{rnd:.4});R.n++;for(let y=58;y<RAF;y+=11){R.box(cx-2,y,4,8,.35,{b:0});R.box(cx-5,y+2,10,3,.35,{b:0})}
    R.poly([[cx,8],[cx+13,26],[cx+12,38],[cx-12,38],[cx-13,26]],.75,0,-.2,{rnd:.7});R.box(cx-12,34,25,5,.95,{b:1});R.box(cx-1,14,3,20,.95,{b:0});
    R.poly([[cx-11,39],[cx+11,39],[cx+12,60],[cx+5,65],[cx-5,65],[cx-12,60]],.9,0,.1,{rnd:.5,fold:1.3});if(!st.mean){R.n++;R.dark(cx-6,47,4,2,.55);R.dark(cx+3,47,4,2,.55)}else{R.n++;R.glow(cx-6,47,3,2,'#ff4a30');R.glow(cx+4,47,3,2,'#ff4a30')}
    // hands. Two raised over you, and one more than there should be. All drawn before the robe, so the sleeves swallow the wrists
    // the candle, in the third
    if(!GT||GT.knell!=='candle'){R.box(X3,Y3-7,3,8,.95,{b:0});R.candle(X3,Y3-6,9)}
    // the plate on its stand, with what people have left
    R.box(cx-82,RAF-22,3,26,.5,{b:1});R.box(cx-88,RAF+3,15,4,.55,{b:1});R.ball(cx-80,RAF-23,14,4,.75);R.n++;if(!st.mean)for(let i=0;i<9;i++){const c=[V2.C.ruby,V2.C.cobalt,V2.C.amber,V2.C.viridian,V2.C.cyan][i%5],x=cx-90+i*2.4|0;for(let j=0;j<3+i%3;j++)R.glow(x+(j>>1),RAF-26-j,2,1,j?c:ftMix(c,'#000000',.4))}
    // the congregation. Every seat's taken but one
    for(const s of[-1,1])for(let r=0;r<2;r++){const y=RAF+8+r*14,x0=s<0?cx-168+r*4:cx+34+r*14,w=134-r*18,n=6-r;for(let i=0;i<n;i++){const x=x0+9+i*((w-16)/(n-1)),q=v2h(i,r,s+4);if(r===1&&s>0&&i===0)continue;R.flesh([[x-4,y+3,5.4,x+4,y+3,5.4,0],[x+(q-.5)*3,y-6.5,4,x+(q-.5)*3,y-5.4,3.8,0]],.3,{s:2})}
      R.box(x0,y,w,11,.4+r*.07,{b:1});R.box(x0-3,y-3,5,15,.55+r*.05,{b:1});R.box(x0+w-2,y-3,5,15,.55+r*.05,{b:1});for(let x=x0+12;x<x0+w-10;x+=22){R.n++;for(const[a,b]of[[0,-2],[0,2],[-2,0],[2,0],[0,0]])for(let k=0;k<2;k++)R.put(x+a+k,y+5+b,.12)}}
    for(const[d,h,b]of[[-118,14,4],[-112,9,6],[-124,7,7],[116,17,4],[122,10,6],[110,6,7]])R.candle(cx+d,RAF+b,h);
    raTrooper(R,cx+4,RAH-2,2);
    R.S=[{x:X3+1,y:Y3-17,z:20,r:100,c:[1,.74,.36],i:GT&&GT.knell==='candle'?.1:1.35,air:.07},{x:cx-117,y:120,z:20,r:84,c:[1,.8,.5],i:1.05,air:.04},{x:cx+116,y:118,z:20,r:84,c:[1,.8,.5],i:1.05,air:.04},{x:cx,y:-30,z:50,r:190,c:[.78,.86,1],i:1.25,sq:.8},{x:cx-6,y:60,z:30,r:60,c:st.mean?[1,.25,.15]:[1,.86,.66],i:.45}];
    R.fl=t=>{const f=n=>1+.09*Math.sin(t*8.3+n)+.07*Math.sin(t*12.9+n*2);return[f(0),f(2),f(5),1,1]};R.frames=4;R.frame=t=>[0,1,2,3][(t*.9|0)%4];R.live=()=>{};return R},
  /* the Maskmaker (redrawn 31 Dec from ChatGPT's study: the desk lamp, the shoulders, the apron, the mask in his hands, one hook empty). He's still square on to you, because his staring is the
     point: his hands get on with your face by themselves, and he never looks down. Five frames: 0 stopped, 1 to 3 carving, 4 his head a little on one side. The stool's for you */
  mask(st){const R=raNew(RAW,RAH),cx=RAW/2,by=RAF-15,fr=st.fr||0,[ox,oy]=[[0,0],[1,-1],[3,1],[2,3],[0,0]][fr],T=fr===4?-.13:0;raChamber(R,{s:17,wet:.75,bays:[],pier:154});
    const face=(x,y,z,k,o={})=>{R.n++;for(let j=0;j<20*z;j++)for(let i=-8*z;i<=8*z;i++){const v=j/(20*z),hw=(v<.55?1-Math.pow(1-v/.55,2.4)*.35:1-Math.pow((v-.55)/.45,1.7)*.8)*7*z;if(Math.abs(i)>hw)continue;const u=i/hw,ex=Math.abs(Math.abs(i)-3*z)<1.7*z&&Math.abs(j-(9+Math.abs(i)*.22)*z)<1.5*z;R.put(x+i+(o.lean||0)*(j-10*z),y+j,ex?.03:k*(Math.abs(i)<1&&j>8*z&&j<14*z?1.12:1),u*.85,v<.3?-.4:v>.75?.45:0)}if(o.crack){R.n++;for(let j=0;j<18*z;j++)R.put(x+Math.round(Math.sin(j*.9)*1.5+j*.15),y+j,.05)}};
    // a limb: round at both ends, thicker at one if it likes
    const L=(a,b,w0,c,d,w1,k,o={})=>{const W=Math.max(w0,w1),dx=c-a,dy=d-b,l2=dx*dx+dy*dy||1,l=Math.sqrt(l2);if(!o.same)R.n++;for(let y=Math.floor(Math.min(b,d)-W);y<=Math.max(b,d)+W;y++)for(let x=Math.floor(Math.min(a,c)-W);x<=Math.max(a,c)+W;x++){const t=((x+.5-a)*dx+(y+.5-b)*dy)/l2,u=Math.max(0,Math.min(1,t)),w=w0+(w1-w0)*u,X=x+.5-a-dx*u,Y=y+.5-b-dy*u,D=Math.hypot(X,Y);if(D>w)continue;
      const f=o.roll?((t*l+Math.sqrt(Math.max(0,1-D*D/(w*w)))*3)/o.roll%1+1)%1<.2?.45:1:1;R.put(x,y,k*f*(.92+.16*v2h(x,y,3)),X/w*.9,Y/w*.9)}};
    // a big round-headed recess, boarded and dark, with shelves across it
    const ew=124,top=u=>3+42*(1-Math.sqrt(Math.max(0,1-u*u/(ew*ew))));for(const[g,k]of[[11,.62],[6,.5]]){R.n++;for(let y=0;y<RAF;y++)for(let x=cx-ew-g;x<cx+ew+g;x++){const u=(x-cx)*ew/(ew+g);if(y>top(u)-g*.8)R.put(x,y,k*((y+(Math.abs(x-cx)>>1))%13<1?.4:1)*(.9+.2*v2h(x>>1,y>>1,6)),Math.sign(x-cx)*-.5,y<40?.4:0)}}
    R.n++;for(let y=0;y<RAF;y++)for(let x=cx-ew;x<cx+ew;x++)if(y>top(x-cx))R.put(x,y,.1*(x%11<1?.4:1)*(.8+.4*v2h(x/11|0,1,2)),0,0);
    const SH=[23,50,77,104];for(const y of SH){R.box(cx-ew+3,y,ew*2-6,3,.46,{b:1});for(let x=cx-ew+12;x<cx+ew;x+=52)R.box(x,y+3,2,3,.4,{b:0})}
    // a wall of the same face. One hook's always empty
    let q=0;SH.slice(0,3).forEach((y,r)=>{for(let c=0;c<12;c++){const x=cx-110+c*20;q++;if(Math.abs(x-cx)<[14,34,54][r])continue;R.box(x,y+2,1,4,.8,{b:0});if(r===1&&c===10||st.mean&&(q===3||q===24)){R.n++;for(const[a,b]of[[0,6],[0,7],[1,8],[2,8],[3,7],[3,6]])R.put(x+a,y+b,.95);continue}face(x,y+5,1,.66+.22*v2h(c,r,3))}});
    // pipes down either side
    for(const s of[-1,1])for(const[a,k]of[[133,.4],[139,.32]]){R.cyl(cx+s*a-1,18,4,RAF-18,k);for(const y of[44,88,120])R.box(cx+s*a-2,y+a%5,6,4,k+.16,{b:1})}
    // him. There's a lot of him, and it's all behind the bench
    const mx=cx+1,my=by-25,gx=cx-26+ox,gy=by-19+oy,hy2=T?-1:0,BODY=[[cx-24,76,25,cx+24,76,25,0,'b'],[cx-30,96,26,cx+30,96,26,0,'b']],ARM=[];
    for(const s of[-1,1]){const wx=s<0?gx-9:cx+31,wy=s<0?gy+3:by-12;ARM.push([cx+s*47,80,22,cx+s*70,96,19,0,'b'],[cx+s*70,96,19,cx+s*80,by-15,16,0,'e'],[cx+s*80,by-15,15.5,cx+s*62,by-12,12.5,0,'f'],[cx+s*62,by-12,12.5,wx+s*7,wy,7.4,0,'f'],[wx+s*7,wy,7.4,wx,wy-1,8,0,'f'])}
    // the hand with the gauge in it, then the one holding your face
    for(let f=0;f<4;f++){const a=gx-7+f*.8,b=gy-6+f*4.3;ARM.push([a,b,3,gx+3-f*.4,b-2,2.7,f+1,'f'],[gx+3-f*.4,b-2,2.7,gx+5-f*1.5,b+2.4,2.2,f+1,'f'])}ARM.push([gx-10,gy-6,3.2,gx+1,gy-10.5,2.4,5,'f']);
    for(let f=0;f<4;f++){const b=by-20+f*4.9,o=f===1||f===2?2:0;ARM.push([cx+30,b+1,3.2,cx+20-o,b-1.5,2.9,f+6,'f'],[cx+20-o,b-1.5,2.9,cx+12-o,b+.6,2.2,f+6,'f'])}ARM.push([cx+31,by-20,4,cx+22,by-28,3,10,'f'],[cx+22,by-28,3,cx+15,by-28,2.4,10,'f']);
    // shirt, rolled at the elbow, and skin. One arm all the way down: the cuff is only a change of colour
    const cuff=(x,y)=>Math.abs(x-cx)-(64+(y-by+12)*.28),wv=(x,y)=>Math.sin(Math.abs(x-cx)*.16-y*.3+Math.sin(y*.11)*1.2),skin=(x,y,t)=>{const q=cuff(x,y);if(t==='f'&&q<0)return .6-(q>-2?.24:0);return t!=='b'&&q<5&&t==='f'?(q<1?.12:.3):.2*(1+.1*wv(x,y))},body=R.flesh(BODY.concat(ARM.filter(p=>p[7]!=='f')),skin,{s:12});
    // creases, pulled out of the armpit and across the back of the arm
    for(const s of[-1,1])for(const[a,b,c,d,q]of[[30,88,50,66,-6],[33,95,60,78,-7],[37,102,70,90,-6],[45,108,76,101,-4]])for(let u=0;u<=1;u+=.02){const x=cx+s*(a+(c-a)*u),y=b+(d-b)*u+Math.sin(u*Math.PI)*q,f=1-u;R.put(x,y,.05+.1*u,0,.5);if(u<.8)R.put(x,y-1,.2+.12*f,-s*.3,-.75);if(u<.5)R.put(x,y+1,.1,0,.4)}
    R.poly([[cx-27,82],[cx+27,82],[cx+38,96],[cx+42,by+2],[cx-42,by+2],[cx-38,96]],.66,0,-.1,{rnd:.6,fold:.2});R.n++;for(let i=0;i<9;i++){const x=cx-34+v2h(i,1,5)*62|0,y=90+v2h(i,2,5)*26|0;R.dark(x,y,3+v2h(i,3,5)*7|0,2+v2h(i,4,5)*3|0,.62)}
    for(const s of[-1,1]){R.poly([[cx+s*29,51],[cx+s*38,53],[cx+s*34,90],[cx+s*26,88]],.62,s*.2,0,{rnd:.4});R.box(cx+s*33-5,76,10,8,.9,{b:1});R.box(cx+s*33-2,78,4,4,.2,{b:0})}
    // his own face is a plank with two holes in it
    const hx=cx,hy=62,C=Math.cos(T),Z=Math.sin(T);R.ball(cx,76,20,12,.14);R.n++;for(let y=-34;y<=34;y++)for(let x=-30;x<=30;x++){const a=x*C+y*Z,b=-x*Z+y*C,w=15.5-(b+25)*.035;if(b<-25||b>25||Math.abs(a)>w)continue;const g=a+60,e=Math.min(w-Math.abs(a),b+25,25-b),pl=Math.abs(a+5.2)<.55||Math.abs(a-5.6)<.55,gr=v2h(g*1.3|0,(b+30+v2h(g|0,1)*20)/13|0,8);
      let k=pl?.12:.5*(.72+.45*gr),nx=0,ny=0;if(e<1.4){k*=1.35;nx=a>0&&w-Math.abs(a)<1.4?.7:a<0&&w-Math.abs(a)<1.4?-.7:0;ny=b<-23.6?-.8:b>23.6?.6:0}for(const s of[-1,1]){const d=Math.hypot(a-s*7.2,b-1);if(d<3.7)k=.015;else if(d<4.7)k*=.55}for(const[u,v]of[[-11,-21],[11,-21],[-11,21],[11,21]])if(Math.hypot(a-u,b-v)<1.6)k=1.1;R.put(hx+x,hy+y,k,nx,ny)}
    const eye=s=>[Math.round(hx+s*7.2*C-1*Z),Math.round(hy+s*7.2*Z+1*C)];R.eyes=[eye(-1),eye(1)];R.n++;for(const[x,y]of R.eyes)R.glow(x,y,1,1,st.mean?'#ff4a30':'#fff0cc');
    // the bench
    R.box(cx-104,by,208,7,.66,{b:2});R.n++;for(let i=0;i<26;i++)R.dark(cx-100+v2h(i,1,6)*196|0,by+1+v2h(i,2,6)*4|0,4+v2h(i,3,6)*9|0,1,.55);R.box(cx-94,by+7,188,20,.24,{b:1});for(let i=0;i<9;i++)R.box(cx-94+i*21,by+8,20,18,.2+.07*v2h(i,2,9),{b:1});for(const x of[cx-100,cx+88])R.box(x,by+7,12,25,.42,{b:2});R.dark(cx-100,by+7,200,4,.4);
    // a vice, brushes in a jar, and what he's taken off so far
    R.box(cx-96,by-9,17,9,.5,{b:2});R.box(cx-101,by-7,6,3,.6,{b:0});R.box(cx-103,by-10,2,9,.7,{b:0});R.box(cx-86,by-13,8,5,.55,{b:1});R.cyl(cx+91,by-12,11,12,.6);for(let i=0;i<5;i++)L(cx+93+i*2,by-12,.7,cx+91+i*3,by-24-i%2*3,.7,.85);
    R.n++;for(let i=0;i<64;i++){const u=v2h(i,1,4)-.5,x=cx+4+u*92,y=by-v2h(i,2,4)*3*(1-Math.abs(u)*1.2);R.put(x,y,.95,(v2h(i,3,4)-.5)*1.4,-.6);R.put(x+1,y,.7,.4,-.4)}
    // what he's holding, then the same arms again from the elbow down, in front of the bench and the apron
    const tool=()=>{L(gx-1,gy-8,.8,gx+19,gy+6,.8,.95);L(gx-10,gy-15,1.8,gx+3,gy-5,1.8,.34)};tool();face(mx,my,1.2,1.05,{crack:st.mean});R.flesh(ARM,skin,{s:9,only:['f','e'],kin:body});R.tip=[gx+19|0,gy+6|0];
    // two candles, burnt down by his elbow
    R.ball(cx-59,by+1,8,2.4,.8);for(const[a,b]of[[-65,1],[-54,2],[-61,5]])R.box(cx+a,by+1,2,b+2,.8,{b:0});R.candle(cx-62,by,15);R.candle(cx-61,by,15);R.flames.pop();R.candle(cx-55,by,8);
    // the lamp
    R.box(cx+62,by-4,20,4,.6,{b:1});R.box(cx+67,by-7,10,3,.66,{b:1});L(cx+72,by-7,1.5,cx+84,by-42,1.5,.75);L(cx+75,by-7,1,cx+87,by-42,1,.4);L(cx+84,by-42,1.5,cx+58,by-61,1.5,.75);R.ball(cx+84,by-42,3.2,3.2,.85);R.ball(cx+72,by-8,2.8,2.8,.85);R.ball(cx+58,by-61,3,3,.85);
    R.poly([[cx+53,by-66],[cx+61,by-59],[cx+58,by-43],[cx+31,by-53],[cx+42,by-64]],.5,-.2,-.3,{rnd:.8});R.n++;for(let a=0;a<6.3;a+=.03)for(let r=0;r<=1;r+=.12){const u=Math.cos(a)*14*r,v=Math.sin(a)*3.4*r;R.glow(cx+44.5+u*.94-v*.35,by-47.5+u*.35+v*.94,1,1,r>.86?[.62,.56,.44]:[1,.96,.84])}
    // yours, if you want it
    R.box(cx-18,RAF+13,36,4,.66,{b:1});for(const s of[-1,1]){L(cx+s*13,RAF+17,1.5,cx+s*18,RAH-5,1.5,.5);L(cx+s*12,RAF+18,1,cx-s*14,RAH-9,1,.36)}
    if(st.mean){R.n++;for(let i=0;i<26;i++){const x=cx-60+v2h(i,1)*120,y=RAF+16+v2h(i,2)*16;for(let j=0;j<2+v2h(i,3)*3;j++)R.put(x+j,y+(j%2),.85,.3,-.6)}}
    raTrooper(R,cx-104,RAH-4,2);
    R.S=[{x:cx+30,y:by-36,z:27,r:88,c:[1,.95,.84],i:1.45,air:.05},{x:cx-58,y:by-20,z:17,r:80,c:[1,.72,.38],i:1.15,air:.05},{x:cx,y:18,z:34,r:170,c:[.84,.9,1],i:.5,sq:.8},{x:cx,y:-40,z:60,r:220,c:[.82,.88,1],i:.8,sq:.75},{x:cx-10,y:RAH+6,z:34,r:110,c:[.84,.9,1],i:.6}];
    // the lamp holds, mostly. Now and then it doesn't
    R.fl=t=>{const u=t%7.3;return[u<.12?.45:u<.24?1.05:u<.33?.7:1,1+.1*Math.sin(t*8.3)+.09*Math.sin(t*12.9+1),1,1,1]};
    R.frames=5;R.frame=t=>{const u=(t+3)%13;return u<8.6?[1,2,3,2][(t*4.5|0)%4]:u<10?0:u<12.2?4:0};
    R.live=(g,t)=>{const u=(t+3)%13;if((t%5.5)<.16&&!st.mean){g.fillStyle='#2a2620';for(const[x,y]of R.eyes)g.fillRect(x-1,y,3,1)}if(u<8.6&&fr===2){g.fillStyle='#dff6ff';g.fillRect(R.tip[0],R.tip[1],1,1);g.fillStyle='#7fd8ff';g.fillRect(R.tip[0]+1,R.tip[1]-2,1,1)}};return R},
  /* the Borrower (rebuilt 31 Dec, with ChatGPT's study in mind: he ought to be far too big for the room). Bent double under the vault, with his face hung out in front of him to be level with yours.
     Frames: 0 waiting, 1 and 2 his fingers asking, 3 his head a little nearer */
  lend(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#9fe0c8',fr=st.fr||0,near=fr===3?1:0;raChamber(R,{s:19,wet:1,bays:[],pier:158});
    // the end of a big drain: a round-headed hole, and nothing in it but him
    const ew=134,top=u=>5+46*(1-Math.sqrt(Math.max(0,1-u*u/(ew*ew))));for(const[g,k]of[[11,.6],[6,.48]]){R.n++;for(let y=0;y<RAF;y++)for(let x=cx-ew-g;x<cx+ew+g;x++){const u=(x-cx)*ew/(ew+g);if(y>top(u)-g*.8)R.put(x,y,k*((y+(Math.abs(x-cx)>>1))%13<1?.4:1)*(.9+.2*v2h(x>>1,y>>1,6)),Math.sign(x-cx)*-.5,y<40?.4:0)}}
    R.n++;for(let y=0;y<RAF;y++)for(let x=cx-ew;x<cx+ew;x++)if(y>top(x-cx))R.put(x,y,.13*((y+(Math.floor(x/22)%2)*6)%12<1||(x+Math.floor(y/12)%2*11)%22<1?.45:1)*(.75+.5*v2h(x/22|0,y/12|0,2)),0,0);
    const L=(a,b,w0,c,d,w1,k)=>R.flesh([[a,b,w0,c,d,w1]],k,{});
    // everything he's ever borrowed, piled up behind him
    for(const[x,y,w,h]of[[286,112,30,28],[300,96,20,16],[264,124,22,16]]){R.box(x,y,w,h,.42,{b:2});R.box(x+2,y+h/3|0,w-4,2,.6,{b:0});R.box(x+(w>>1)-2,y+(h/3|0)-1,4,5,.8,{b:1})}
    for(const[x,y]of[[298,42],[316,50]]){R.chain(x,14,y-14,.5);R.n++;for(let j=0;j<20;j++)for(let i=-8;i<=8;i++){const w=j<7?Math.sqrt(1-Math.pow((7-j)/7,2))*8:8;if(Math.abs(i)>w+.5)continue;if(Math.abs(i)>w-1||j>18||j===9||(i+8)%4===0)R.put(x+i,y+j,.7,i/9,-.2)}R.skull(x,y+14,.6,1)}
    for(let i=0;i<5;i++)R.skull(268+i*9,RAF+10+i%2*4,.5,1);
    for(let i=0;i<12;i++){const c=[V2.C.cyan,V2.C.violet,V2.C.amber,V2.C.magenta][i%4],x=288+v2h(i,1)*24|0,y=110-v2h(i,2)*5|0;R.n++;R.glow(x,y,1,2,c)}
    // trousers, a mile of them, and very good shoes
    const cl=(k,q)=>(x,y)=>k*(1+.16*Math.sin(x*.55+y*.05+q));
    for(const[a,b,c,q]of[[254,264,256,0],[234,240,230,2]]){R.flesh([[a,78,9,b,106,6,0],[b,106,6,c,RAF+3,4.6,0]],cl(q?.38:.3,q),{s:5});R.flesh([[c+2,RAF+6,4,c-10,RAF+7,3,0]],.42,{});R.box(c-12,RAF+9,19,2,.2,{b:0})}
    // tails, in ribbons
    R.poly([[226,66],[274,60],[278,92],[273,118],[269,96],[264,126],[259,98],[254,110],[249,94],[243,121],[238,96],[232,104],[228,86]],.25,0,0,{rnd:.5,fold:.5});
    // the coat: one great hunched back, the shoulder and the arm he's holding out, all the same piece
    const f=[0,1,2,0][fr],B=[[262,64,17,240,40,24,0,'b'],[240,40,24,208,42,18,0,'b'],[208,42,18,196,54,12,0,'b']],A=[[206,52,12,198,88,8,0,'a'],[198,88,8,158,104,6,0,'a'],[158,104,4.4,146,106,4,0,'h'],[146,106,4.6,140,105,4.6,0,'h']];
    const wool=(x,y)=>.33*(1+.13*Math.sin((x+y)*.32+Math.sin(x*.07)*3))*(v2h(x>>1,y>>1,17)>.985?.45:1),b=R.flesh(B,wool,{s:16});
    for(const[a,c,d,e,q]of[[218,30,250,24,-4],[214,44,256,38,-6],[218,58,264,54,-5],[230,70,272,70,-3]])for(let u=0;u<=1;u+=.02){const x=a+(d-a)*u,y=c+(e-c)*u+Math.sin(u*Math.PI)*q;R.n=b;R.put(x,y,.13,0,.5);R.put(x,y-1,.42,0,-.6)}R.n=b+1;
    // a patch, a row of buttons that don't match, and the other hand, holding on to him from behind
    R.poly([[234,26],[250,24],[253,38],[237,41]],.44,0,-.3);R.n++;for(let i=0;i<5;i++){R.put(235+i*4,25-(i>>1),.9);R.put(238+i*4,41-(i>>1),.9)}
    {const c=[[282,58,6,274,52,5,0,'s'],[274,52,5,269,50,5,0,'h']];for(let i=0;i<5;i++)c.push([268,46+i*3,2,259-(i===2?2:0),43+i*3.6,1.7,i+1,'h'],[259-(i===2?2:0),43+i*3.6,1.7,253-(i===2?2:0),46+i*3.7,1.2,i+1,'h']);R.flesh(c,(x,y,t)=>t==='s'?.24:.8,{s:4})}
    // his neck goes on a bit
    const hx=157-near*3,hy=66+near*2;R.flesh([[202,50,7,184,40,5.6,0],[184,40,5.6,hx+9,hy-12,5.4,0]],(x,y)=>.6*(Math.abs((x*.9-y*.5)%5)<1?.7:1),{s:6});R.poly([[196,36],[207,34],[210,62],[199,66],[192,52]],.62,-.3,0,{rnd:.6});
    // the arm, the cuff, and the hand. It's very clean
    R.flesh(B.slice(1).concat(A),(x,y,t)=>t==='h'?.88:wool(x,y),{s:9,only:['a','h'],kin:b});R.poly([[161,96],[166,98],[162,112],[156,110]],.8,-.3,0,{rnd:.6});for(let i=0;i<4;i++)R.ball(170+i*6,106-i*2.5,1.3,1.3,.95);
    {const c=[[150,106,4.4,139,106,5,0,'h'],[146,103,2.4,138,97,1.8,5,'h'],[138,97,1.8,133,95-f,1.3,5,'h']];for(let i=0;i<4;i++){const y=103+i*2.7,q=f*(i===3?1.4:i===2?1.1:.8)*2.2;c.push([138,y+1,2.2,128,y+1-q*.3,1.7,i+1,'h'],[128,y+1-q*.3,1.7,119+q*1.4,y-1-q*1.7,1.1,i+1,'h'])}R.flesh(c,.9,{s:4})}
    if(st.done&&!st.mean){R.n++;for(let i=0;i<9;i++){const c=[V2.C.cyan,V2.C.ruby,V2.C.amber,V2.C.cobalt,V2.C.viridian][i%5];for(let j=0;j<4+i%3;j++)R.glow(130+i*2+(j>>1),102-j,2,1,c)}}
    // his face: long, bald, and pleased to see you
    const FK=(x,y)=>{const u=x-hx,v=y-hy;let k=.86;for(const s of[-1,1]){const d=Math.hypot(u-s*6.5,(v+4)*1.05);if(d<6.5)k*=.42+.09*d;if(Math.abs(Math.abs(u)-(11.5-(v-6)*.12))<.6&&v>5&&v<15)k*=.55}if(v>14&&v<17&&Math.abs(u)<4)k*=.8;if(v<-13&&(v+40)%4===0&&Math.abs(u)<9&&v2h(x>>1,v,3)>.2)k*=.62;if(Math.abs(u)<1&&v>-6&&v<4)k*=1.2;return k};
    const F=R.flesh([[hx,hy-14,13.5,hx,hy-6,13.5],[hx,hy,12,hx,hy+16,8],[hx-9,hy+3,4.5,hx-8,hy+7,4,0,0,5],[hx+9,hy+3,4.5,hx+8,hy+7,4,0,0,5],[hx,hy-6,1.8,hx,hy+5,2.8,0,0,13],[hx,hy+22,5.5,hx,hy+24,4.6,0,0,3],[hx-14,hy-3,2.6,hx-13.5,hy+4,2,0],[hx+14,hy-3,2.6,hx+13.5,hy+4,2,0]],FK,{s:4});R.kin=R.kin||{};
    R.n++;R.kin[R.n]=F;for(const s of[-1,1]){for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const d=Math.hypot(i,j);if(d<4.2)R.put(hx+s*6.5+i,hy-4+j,d>2.9?.98:.03)}R.glow(Math.round(hx+s*6.5)-1,hy-4,1,1,st.mean?'#ff4a30':'#eafff6')}R.eyes=[hx-6.5,hx+6.5].map(x=>[Math.floor(x)-4,hy-8]);
    // more teeth than you'd think
    R.n++;R.kin[R.n]=F;for(let i=-11;i<=11;i++){const y=hy+13-Math.round(i*i*.055),H=Math.abs(i)>9?1:Math.abs(i)>6?3:5;for(let q=0;q<H;q++)R.put(hx+i,y+q,q===0||q===H-1?.03:i%3===0?.12:.98,0,0)}
    // the hat
    R.flesh([[hx-19,hy-21,2.2,hx+19,hy-22,2.2,0]],.24,{});R.poly([[hx-12,hy-22],[hx-14,hy-47],[hx+1,hy-49],[hx+13,hy-46],[hx+11,hy-22]],.22,0,0,{rnd:.85});R.poly([[hx-12,hy-28],[hx+11,hy-28],[hx+11,hy-23],[hx-12,hy-23]],.5,0,0,{rnd:.8});R.poly([[hx+4,hy-46],[hx+11,hy-44],[hx+7,hy-37]],.05,0,0);
    R.candle(306,95,8);R.candle(311,95,5);raTrooper(R,cx-104,RAH-4,2);
    R.S=[{x:126,y:94,z:26,r:116,c:[.62,.95,.82],i:1.5,air:.045},{x:308,y:84,z:18,r:78,c:[1,.8,.5],i:1.05,air:.03},{x:200,y:4,z:44,r:120,c:[.74,.92,.94],i:.85,air:.02},{x:cx-20,y:-40,z:60,r:220,c:[.8,.88,1],i:.8,sq:.8}];
    R.fl=t=>{const f=1+.08*Math.sin(t*8.3)+.07*Math.sin(t*12.9);return[.93+.07*Math.sin(t*1.1),f,1,1]};R.frames=4;R.frame=t=>{const u=(t+2)%9;return u<3?0:u<5.4?[1,2,1,0][((u-3)*3.4|0)%4]:u<6?0:3};
    // he does blink. One at a time
    R.live=(g,t)=>{const u=t%6.1;if(u<.5){const[x,y]=R.eyes[u<.25?0:1];g.fillStyle='#93a59c';g.fillRect(x,y+1,9,7);g.fillStyle='#2a3430';g.fillRect(x,y+5,9,1)}};return R}};
