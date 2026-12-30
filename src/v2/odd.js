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
  priest(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#ffb43a';raChamber(R,{s:13,wet:.6,bays:[[40,48,30],[296,48,30]],pier:132});
    // rows of pews in front of him, and everybody still in them
    R.arch(cx-44,8,88,RAF-8,.55,3,{vou:8,d:4});R.n++;R.lan(cx-44,8,88,RAF-8,(X,Y,e,u)=>R.put(X,Y,.1+.05*v2h(X>>3,Y>>2,5),-Math.sign(u)*(e<5?.7:.1),0),{rise:84,open:1});
    // him: a tall cope standing by itself, a mitre, a veil with nothing pushing it out, and one hand more than there should be
    R.poly([[cx-15,48],[cx+15,48],[cx+34,78],[cx+40,RAF+6],[cx-40,RAF+6],[cx-34,78]],.6,0,0,{rnd:.85,fold:.5});R.poly([[cx-7,52],[cx+7,52],[cx+11,RAF+6],[cx-11,RAF+6]],.85,0,0,{rnd:.4});R.n++;for(let y=58;y<RAF;y+=11){R.box(cx-2,y,4,8,.35,{b:0});R.box(cx-5,y+2,10,3,.35,{b:0})}
    R.poly([[cx,8],[cx+13,26],[cx+12,38],[cx-12,38],[cx-13,26]],.75,0,-.2,{rnd:.7});R.box(cx-12,34,25,5,.95,{b:1});R.box(cx-1,14,3,20,.95,{b:0});
    R.poly([[cx-11,39],[cx+11,39],[cx+12,60],[cx+5,65],[cx-5,65],[cx-12,60]],.9,0,.1,{rnd:.5,fold:1.3});if(!st.mean){R.n++;R.dark(cx-6,47,4,2,.55);R.dark(cx+3,47,4,2,.55)}else{R.n++;R.glow(cx-6,47,3,2,'#ff4a30');R.glow(cx+4,47,3,2,'#ff4a30')}
    const hand=(x,y,s)=>{R.n++;for(let f=0;f<5;f++){const a=-1.1+f*.5;for(let i=0;i<9-Math.abs(f-2);i++)R.put(x+Math.sin(a)*i*.8*s,y-Math.cos(a)*i,.85,s*.4,-.3)}R.ball(x,y+2,4,4,.8)};
    for(const s of[-1,1])R.poly([[cx+s*18,70],[cx+s*30,66],[cx+s*52,82],[cx+s*50,96],[cx+s*30,92]],.6,s*.3,-.1,{rnd:.6,fold:.6});hand(cx-54,80,-1);hand(cx+54,80,1);R.poly([[cx+26,96],[cx+36,92],[cx+47,112],[cx+40,120]],.55,.3,0,{rnd:.6});hand(cx+46,113,1);
    // the candle, in the third
    if(!GT||GT.knell!=='candle'){R.box(cx+45,96,3,9,.95,{b:0});R.candle(cx+45,97,9)}
    // the plate on its stand, with what people have left
    R.box(cx-82,RAF-22,3,26,.5,{b:1});R.box(cx-88,RAF+3,15,4,.55,{b:1});R.ball(cx-80,RAF-23,14,4,.75);R.n++;if(!st.mean)for(let i=0;i<9;i++){const c=[V2.C.ruby,V2.C.cobalt,V2.C.amber,V2.C.viridian,V2.C.cyan][i%5],x=cx-90+i*2.4|0;for(let j=0;j<3+i%3;j++)R.glow(x+(j>>1),RAF-26-j,2,1,j?c:ftMix(c,'#000000',.4))}
    for(let r=0;r<2;r++){const y=RAF+10+r*13,w=150+r*36;for(const s of[-1,1]){R.box(cx+s*(w*.5+14)-w*.28,y,w*.56|0,7,.38+r*.05,{b:1});for(let i=0;i<4+r;i++){const x=cx+s*(w*.5+14)-w*.24+i*17+(r?6:0);if(v2h(i,r,s+4)>.25){R.ball(x+4,y-6,3.4,4,.16);R.poly([[x-1,y],[x,y-3],[x+8,y-3],[x+9,y]],.13,0,0)}}}}
    for(const[d,h,b]of[[-118,14,4],[-112,9,6],[-124,7,7],[116,17,4],[122,10,6],[110,6,7]])R.candle(cx+d,RAF+b,h);
    raTrooper(R,cx,RAH-1,2);
    R.S=[{x:cx+47,y:86,z:20,r:90,c:[1,.74,.36],i:GT&&GT.knell==='candle'?.1:1.35,air:.07},{x:cx-117,y:120,z:20,r:84,c:[1,.8,.5],i:1.05,air:.04},{x:cx+116,y:118,z:20,r:84,c:[1,.8,.5],i:1.05,air:.04},{x:cx,y:-30,z:50,r:190,c:[.78,.86,1],i:1.25,sq:.8},{x:cx-6,y:60,z:30,r:60,c:st.mean?[1,.25,.15]:[1,.86,.66],i:.45}];
    R.fl=t=>{const f=n=>1+.09*Math.sin(t*8.3+n)+.07*Math.sin(t*12.9+n*2);return[f(0),f(2),f(5),1,1]};R.live=()=>{};return R},
  mask(st){const R=raNew(RAW,RAH),cx=RAW/2;raChamber(R,{s:17,wet:.3,bays:[],pier:154});
    // a wall of the same face, on hooks. One hook's always empty
    const face=(x,y,z,k,o={})=>{R.n++;for(let j=0;j<20*z;j++)for(let i=-8*z;i<=8*z;i++){const v=j/(20*z),hw=(v<.55?1-Math.pow(1-v/.55,2.4)*.35:1-Math.pow((v-.55)/.45,1.7)*.8)*7*z;if(Math.abs(i)>hw)continue;const u=i/hw,ex=Math.abs(Math.abs(i)-3*z)<1.7*z&&Math.abs(j-(9+Math.abs(i)*.22)*z)<1.5*z;R.put(x+i,y+j,ex?.03:k*(Math.abs(i)<1&&j>8*z&&j<14*z?1.12:1),u*.85,v<.3?-.4:v>.75?.45:0)}if(o.crack){R.n++;for(let j=0;j<18*z;j++)R.put(x+Math.round(Math.sin(j*.9)*1.5+j*.15),y+j,.05)}};
    let q=0;for(let r=0;r<4;r++)for(let c=0;c<13;c++){const x=cx-150+c*25+(r%2?12:0),y=12+r*28;if(Math.abs(x-cx)<46&&r>0||x<cx-158||x>cx+158)continue;R.box(x-1,y-4,2,4,.7,{b:0});q++;if(q===9||st.mean&&(q===21||q===22))continue;face(x,y,1,.62+.2*v2h(c,r,3))}
    // the bench, and him folded up behind it. His own face is a plank with two holes in it
    const by=RAF-16;R.poly([[cx-16,58],[cx+16,58],[cx+44,84],[cx+50,by],[cx-50,by],[cx-44,84]],.34,0,0,{rnd:.85,fold:.4});R.poly([[cx-9,44],[cx+9,44],[cx+12,64],[cx-12,64]],.3,0,0,{rnd:.8});
    R.box(cx-13,24,26,34,.5,{b:2});R.n++;for(let j=26;j<56;j++)if((j*7)%11<2)for(let i=-11;i<12;i++)R.put(cx+i,j,.32+.12*v2h(i>>2,j,2));R.box(cx-8,35,5,5,.02,{b:0});R.box(cx+4,35,5,5,.02,{b:0});R.n++;R.glow(cx-6,37,1,1,'#ffe9c0');R.glow(cx+6,37,1,1,'#ffe9c0');for(const[a,b]of[[-11,26],[10,26],[-11,54],[10,54]])R.put(cx+a,b,.95);
    for(const s of[-1,1]){R.poly([[cx+s*36,78],[cx+s*48,82],[cx+s*66,108],[cx+s*58,114]],.36,s*.3,0,{rnd:.7});R.poly([[cx+s*58,106],[cx+s*66,110],[cx+s*34,by-2],[cx+s*28,by-6]],.4,-s*.2,-.2,{rnd:.7})}
    R.box(cx-92,by,184,8,.62,{b:2});for(const x of[cx-86,cx+76])R.box(x,by+8,10,RAF-by+4,.5,{b:2});R.dark(cx-90,by+8,180,3,.5);
    // the one he's on: yours, by the look of it, with the gauge still in his fingers
    face(cx,by-22,1.05,.95,{crack:st.mean});for(const s of[-1,1]){R.n++;for(let f=0;f<4;f++)for(let i=0;i<8;i++)R.put(cx+s*(24-i),by-7+f*2+(i>4?1:0),.55,-s*.4,-.4)}
    for(const[a,w,h]of[[-80,14,5],[-62,9,8],[50,16,4],[70,8,9]])R.box(cx+a,by-h,w,h,.55,{b:1});for(let i=0;i<5;i++)R.box(cx+50+i*4,by-13-i%2*2,1,10,.8,{b:0});
    if(st.mean){R.n++;for(let i=0;i<26;i++){const x=cx-60+v2h(i,1)*120,y=RAF+9+v2h(i,2)*22;for(let j=0;j<2+v2h(i,3)*3;j++)R.put(x+j,y+(j%2),.85,.3,-.6)}}
    R.candle(cx-46,by-1,10);R.candle(cx-41,by-1,6);raTrooper(R,cx-34,RAH-3,2);
    R.S=[{x:cx-44,y:by-14,z:20,r:104,c:[1,.86,.64],i:1.5,air:.05},{x:cx+6,y:30,z:26,r:70,c:[.86,.9,1],i:.65},{x:cx,y:-40,z:60,r:220,c:[.82,.88,1],i:1.1,sq:.75},{x:cx+110,y:80,z:40,r:90,c:[.82,.88,1],i:.4}];
    R.fl=t=>{const f=1+.09*Math.sin(t*8.3)+.08*Math.sin(t*12.9);return[f,1,1,1]};R.live=(g,t)=>{if((t%5.5)<.16&&!st.mean){g.fillStyle='#2a2620';g.fillRect(cx-7,37,3,1);g.fillRect(cx+5,37,3,1)}};return R},
  lend(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#9fe0c8';raChamber(R,{s:19,wet:1,bays:[[52,44,40],[288,44,40]],pier:116});
    // a corridor that isn't tall enough for him: bent double under the vault, with his arms hanging most of the way to the floor
    R.arch(cx-52,26,104,RAF-26,.5,3,{vou:8,d:4});R.n++;R.lan(cx-52,26,104,RAF-26,(X,Y,e,u)=>R.put(X,Y,.07+.04*v2h(X>>3,Y>>3,5),-Math.sign(u)*(e<5?.6:.1),0),{rise:92,open:1});
    const L=(a,b,w0,c,d,w1,k)=>{const n=Math.max(Math.abs(c-a),Math.abs(d-b))|0,l=Math.hypot(c-a,d-b)||1,px=-(d-b)/l,py=(c-a)/l;R.n++;for(let i=0;i<=n;i++){const u=i/n,w=w0+(w1-w0)*u,x=a+(c-a)*u,y=b+(d-b)*u;for(let q=-w;q<=w;q+=.5)R.put(x+px*q,y+py*q,k,px*q/w*.9,py*q/w*.9)}};
    // legs, coat, the long bent back, and a neck that goes on a bit
    L(cx+4,104,4,cx+2,122,3.4,.3);L(cx+2,122,3.4,cx+6,RAF+7,3,.3);L(cx+20,104,4,cx+24,122,3.4,.26);L(cx+24,122,3.4,cx+20,RAF+7,3,.26);R.box(cx,RAF+6,15,4,.35,{b:1});R.box(cx+15,RAF+6,14,4,.32,{b:1});
    R.poly([[cx+2,44],[cx+26,46],[cx+36,66],[cx+36,112],[cx+28,118],[cx+22,110],[cx+14,119],[cx+6,110],[cx-4,117],[cx-6,78],[cx-8,58]],.42,0,0,{rnd:.85,fold:.35});R.box(cx+3,72,2,34,.18,{b:0});for(let i=0;i<4;i++)R.ball(cx,74+i*9,1.4,1.4,.85);
    L(cx+4,48,5,cx-14,44,4,.62);L(cx-14,44,4,cx-24,52,4,.66);
    // the head: long, bald, and pleased to see you
    R.poly([[cx-33,46],[cx-22,44],[cx-16,54],[cx-18,72],[cx-24,82],[cx-31,82],[cx-37,72],[cx-38,56]],.78,0,0,{rnd:.85});R.n++;for(const[a,b]of[[-33,60],[-25,60]]){for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)R.put(cx+a+i,b+j,.06);R.glow(cx+a,b,1,1,'#eafff6')}R.box(cx-30,63,3,7,.9,{b:1});R.n++;for(let i=-7;i<=7;i++){const y=74-Math.round(i*i*.055);R.put(cx-28+i,y,.05);R.put(cx-28+i,y+1,i%2?.95:.3);R.put(cx-28+i,y+2,.05)}R.poly([[cx-40,45],[cx-13,41],[cx-12,45],[cx-40,49]],.25,0,-.6);R.poly([[cx-33,46],[cx-31,26],[cx-19,24],[cx-18,43]],.27,0,0,{rnd:.8});
    // arms like a gibbon's. One hand's out. The other's in a pocket that isn't his
    L(cx-3,56,4.4,cx-30,92,3.4,.42);L(cx-30,92,3.4,cx-52,112,2.8,.44);R.n++;for(let f=0;f<5;f++){const a=.6+f*.36;for(let i=0;i<13-Math.abs(f-2)*1.5;i++)R.put(cx-54-Math.cos(a-1)*i,113-Math.sin(1.6-a)*i*.55+f*.8,.8,-.3,-.5)}R.ball(cx-53,113,4,3,.75);
    L(cx+30,58,4.4,cx+50,90,3.4,.38);L(cx+50,90,3.4,cx+34,104,2.8,.4);
    if(st.done&&!st.mean){R.n++;for(let i=0;i<9;i++){const c=[V2.C.cyan,V2.C.ruby,V2.C.amber,V2.C.cobalt,V2.C.viridian][i%5];for(let j=0;j<4+i%3;j++)R.glow(cx-64+i*2+(j>>1),110-j,2,1,c)}}
    // everything he's ever borrowed, behind him
    for(const[x,y,w,h]of[[60,118,20,22],[82,124,26,16],[70,104,16,14],[-92,120,22,20],[-74,126,16,14]]){R.box(cx+x,y,w,h,.42,{b:2});R.box(cx+x+2,y+h/3|0,w-4,2,.6,{b:0})}R.cyl(cx+96,92,5,34,.5,{});R.ball(cx+98,90,8,7,.6);R.poly([[cx-90,120],[cx-86,100],[cx-80,100],[cx-76,120]],.55,0,0,{rnd:.8});for(let i=0;i<6;i++)R.skull(cx+66+i*8,RAF+12+i%2*4,.5,1);
    for(let i=0;i<10;i++){const c=[V2.C.cyan,V2.C.violet,V2.C.amber,V2.C.magenta][i%4],x=cx+62+v2h(i,1)*40|0,y=118-v2h(i,2)*10|0;R.n++;R.glow(x,y,1,2,c)}
    R.candle(cx-78,120,7);raTrooper(R,cx-84,RAH-3,2);
    R.S=[{x:cx-52,y:98,z:24,r:112,c:[.62,.95,.82],i:1.35,air:.06},{x:cx-77,y:106,z:18,r:70,c:[1,.84,.6],i:.95,air:.03},{x:cx+84,y:108,z:20,r:66,c:[.62,.9,1],i:.75},{x:cx-20,y:-40,z:60,r:200,c:[.8,.88,1],i:1.15,sq:.8}];
    R.fl=t=>{const f=1+.08*Math.sin(t*8.3)+.07*Math.sin(t*12.9);return[.93+.07*Math.sin(t*1.1),f,1,1]};R.live=()=>{};return R}};
