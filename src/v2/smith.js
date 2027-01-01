/* ==== THE GUNSMITH ==== (1 Jan 2027, Jarred: "Gunsmith is basically ChatGPT's 1, 2, and 4 combined. I'm happy with this")
   The Armoury had everything but somebody in it. This is him: he's behind the bench, he talks (loudly), and he keeps a wall of every weapon you've ever found and what you've done with it.
   What he sells, what it costs and how crates work are exactly as they were (ROOMW.arms and ROOM_IN.arms in rooms.js). Jarred: "That's fine for now."
     1 he runs the Armoury on a climb      here
     2 he makes strange new weapons out of what's left of the Risen      not built. The thing under the sheet is the first of them
     4 the range out the back: take a gun off the wall and try it, then trials      only the trying is here, in Free Fire
   He's half deaf, which is the job. He has ear defenders on, he lifts one off when you come in, and a pilot light got one side of his beard. Not a word of it is explained.
   THE WALL is behind his door on the Ark and in the Armoury on a climb (Jarred, 1 Jan: "should be in the Gunsmith/Armoury, not on the Reliquary"). Until the Ark is everybody's, it's still the Reliquary's Weapons tab too. Finding a weapon puts it up: nothing's unlocked by it and nothing's sold for it (Jarred wasn't sure what "collecting a weapon" ought to mean. This is all it means).
   It lives in the run record: rec.guns[id] = { c: the climb you found it on, f: the floor, n: times fired, k: downed, d: damage, new: not looked at yet, sm: he's seen it }. Counted from 1 Jan 2027 on; there's nothing
   to go back to from before. Hooks in index.html, one line each: gunFire (useAmmo), gunKill (statKill), gunFind (gtHad), gunTry (trainStart). Damage comes from runHurt and it's written down in runCount (run.js).
   None of it is in the sim: nothing here is read by a fight, and it only counts in the Ascent.
   EVERY WORD HE SAYS IS CLAUDE'S DRAFT, FOR JARRED TO CHANGE */
const SMITH={
  first:['You\u2019ll have to speak up.','Guns, is it? Mind that one. It\u2019s loaded.'],
  // you've come in with something he's never had his hands on
  found:['Where\u2019d you get that?','There\u2019ll be one of those on my wall by morning.'],
  // what he says when there's nothing in particular to say. None of them twice until he's been through the lot
  any:['Still raining, is it? I can\u2019t hear it any more.','I had eyebrows this morning.','That\u2019s not the kettle. Stand back.','Don\u2019t mind the sheet. It\u2019s not finished.','Somebody\u2019s had my good file.','What?'],
  // or something's the matter, and he can see what
  fewer:'There were more of you last time.',dry:n=>`The ${n}\u2019s empty. I can tell by your face.`,wrath:'Who let you have one of those?',rich:'You\u2019ve been breaking things.',
  // as he hands it over. Each of them is worth knowing
  sell:{scatter:'Get close. Closer than you\u2019d like.',bolter:'Keep it on them. It\u2019ll want to wander.',las:'It goes through walls. Mind who\u2019s behind them.',flamer:'Not indoors.',moth:'She finds her own way. Give her room.',bell:'I used to have good hearing.',mine:'Three seconds. Then it stops knowing you.',sun:'Don\u2019t look in it.',votive:'It sticks. So don\u2019t sneeze.',buster:'It goes in first. Then it goes off.',warp:'Count your fingers after.',
    lance:'Pick a spot. Then don\u2019t be in it.',nuke:'Climb first. The water comes up after.',rapture:'Check who\u2019s hurt. It doesn\u2019t ask whose side.',minigun:'It climbs. Lean on it.',cherub:'He giggles. I can\u2019t find what\u2019s doing it.',pod:'You\u2019ll be inside. I\u2019d hold on.'},
  more:(w,n)=>`${w}. That\u2019s ${n} now.`,short:'That\u2019s not enough glass.'};
const smithLine=(id,w)=>SMITH.sell[id]||`${w}. Mind the kick.`;
/* his first words: one line, or two with a breath between them. Something he can see comes before something to say. A test build remembers him until you reload, and no longer */
function smithSay(){const o=relRec(),q=GT.test?GUNX.q||(GUNX.q={}):o.smith&&typeof o.smith==='object'?o.smith:{},had=Object.keys(GT.had||{}).filter(id=>WP[id]&&gunSort(id)),G=o.guns||{},odd=had.filter(id=>G[id]&&!G[id].sm),inv=GT.inv||{},up=GT.roster.length;let say;
  const dry=had.find(id=>!GT_WRATH.includes(id)&&!(inv[id]>0)),fewer=GT.smithN>up;
  if(!q.met)say=odd.length?[SMITH.first[0],SMITH.found[0]]:SMITH.first;else if(odd.length)say=SMITH.found;else{const L=[fewer&&SMITH.fewer,dry&&SMITH.dry(WP[dry].name),GT_WRATH.some(id=>inv[id]>0)&&SMITH.wrath,(GT.glass||0)>=30&&SMITH.rich].filter(Boolean);
    if(L.length&&(fewer||Math.random()<.6))say=[L[0]];else{let seen=Array.isArray(q.s)?q.s:[],P=SMITH.any.map((_,i)=>i).filter(i=>!seen.includes(i));if(!P.length){P=SMITH.any.map((_,i)=>i).filter(i=>i!==seen[seen.length-1]);seen=[]}const i=P[Math.random()*P.length|0];q.s=seen.concat(i);say=[SMITH.any[i]]}}
  const hark=!q.met;GT.smithN=up;q.met=1;if(!GT.test){for(const id of odd)G[id].sm=1;o.smith=q;relSave(o)}return{say,hark}}

/* ---- what you've done with each of them ---- */
const GUN_OWN=['mortar','frag','rail','chain','fist'],GUNX={w:'',p:{}};
const gunSort=id=>GUN_OWN.includes(id)?'own':GT_WRATH.includes(id)?'wrath':GT_ARMS.some(a=>a[0]===id)&&WP[id]&&WP[id].cat!=='Tools'?'arms':'';
const gunWall=()=>[['own',GUN_OWN],['arms',GT_ARMS.map(a=>a[0])],['wrath',GT_WRATH]].map(([k,L])=>[k,L.filter(id=>WP[id]&&!WP[id].off&&gunSort(id)===k)]);
const gunAdd=(id,k,n)=>{if(!gunSort(id)||!GT||GT.test)return;const q=GUNX.p[id]||(GUNX.p[id]={n:0,k:0,d:0});q[k]+=n};
const gunHit=new WeakMap();// the last weapon of yours to touch somebody, for when it's the water or the flames that finish them
function gunFire(w){if(!gunSort(w.id))return;GUNX.w=w.id;gunAdd(w.id,'n',1)}
// which weapon is doing this. A mine and a Votive go off on some later turn, and a Miracle or somebody else's censer is nobody's gun
function gunNow(t,late){if(S.mir)return'';if(late||SLOWK||HBY==='fire')return gunHit.get(t)||'';if(HBY==='mine')return'mine';if(HBY)return'';return GUNX.w||(gunSort(curW().id)?curW().id:'')}
function gunHurt(t,d){const id=gunNow(t);if(!id)return;gunHit.set(t,id);gunAdd(id,'d',d)}
function gunKill(t){if(!GT||!relOn()||t.team!==GT.foe||!S.active||S.active.team!==GT.me)return;const id=gunNow(t,t.kLate);if(id)gunAdd(id,'k',1)}
// written down once a turn
function gunCount(){GUNX.w='';if(!Object.keys(GUNX.p).length)return;const P=GUNX.p;GUNX.p={};if(!relOn()||GT.test)return;const o=relRec(),G=o.guns&&typeof o.guns==='object'?o.guns:(o.guns={});for(const id in P){const g=G[id]||(G[id]={});for(const k of['n','k','d'])g[k]=Math.min(1e7,(g[k]|0)+Math.round(P[id][k]))}relSave(o)}
function gunFind(id){if(!relOn()||GT.test||!gunSort(id)||gunSort(id)==='own')return;const o=relRec(),G=o.guns&&typeof o.guns==='object'?o.guns:(o.guns={}),g=G[id]||(G[id]={});if(g.c)return;g.c=GT.v2id&&o.cur===GT.v2id?Math.max(1,o.runs|0):(o.runs|0)+1;g.f=GT.floor||1;g.new=1;relSave(o)}

/* ---- the wall ---- three boards of them, and a pair of empty pegs for what you haven't found */
function gunPic(id){const c=mk(48,32),q=v2IconC(id);if(q)c.getContext('2d').drawImage(q.c,0,0,48,32);c.className='gunpic';return c}
const gunUp=(o,id)=>gunSort(id)==='own'||!!(o.guns&&o.guns[id]&&o.guns[id].c);
function gunShow(pick){const o=relRec(),G=o.guns||{},L=$('#gunL')||ARK.gunL,all=gunWall(),E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};let sel=null;const card=E('div','guncard');card.setAttribute('aria-live','polite');
  const show=(id,b)=>{const g=G[id]||{},w=WP[id],t=E('div'),dl=E('dl');if(sel)sel.setAttribute('aria-pressed','false');sel=b;b.setAttribute('aria-pressed','true');t.append(E('b','',w.name),E('p','',w.desc||''));
    for(const[h,v]of[['First found',g.c?`Climb ${g.c}, floor ${g.f||1}`:''],['Fired',(g.n|0).toLocaleString('en')],['Downed',(g.k|0).toLocaleString('en')],['Damage',(g.d|0).toLocaleString('en')]]){if(!v)continue;const q=E('div');q.append(E('dt','',h),E('dd','',v));dl.append(q)}t.append(dl);
    // only from the title: there's no leaving a climb to go and play on the range
    if(S.phase==='title'){const a=E('button','','Try it on the range');a.type='button';a.addEventListener('click',()=>{GUNX.go=id;$('#relM').hidden=true;if($('#gunM'))$('#gunM').hidden=true;initAudio();goTrain('free')});t.append(a)}
    card.replaceChildren(gunPic(id),t);if(g.new){const r=relRec();if(r.guns&&r.guns[id]){delete r.guns[id].new;relSave(r)}delete g.new;const i=b.querySelector('i');if(i)i.remove()}};
  let n=0,N=0,go=null;const kids=all.map(([k,ids])=>{const s=E('section','gunwall '+k);s.append(E('h3','',{own:'Always with you',arms:'Arms',wrath:'Wrath'}[k]));const P=E('div','gunpegs');P.append(...ids.map(id=>{N++;const up=gunUp(o,id),b=E('button','gunpeg'+(up?'':' shut'));b.type='button';b.disabled=!up;
      if(!up){b.setAttribute('aria-label','Not found yet');b.append(E('span','pegs'));return b}n++;b.append(gunPic(id),E('span','',WP[id].name));b.setAttribute('aria-pressed','false');if(G[id]&&G[id].new)b.append(E('i','','New'));b.addEventListener('click',()=>{show(id,b);card.scrollIntoView({block:'nearest'})});if(id===pick||!go)go=[id,b];return b}));s.append(P);return s});
  L.replaceChildren(card,...kids);show(...go);($('#gunMN')||$('#relN')).textContent=`${n} of ${N} found`}
const gunNews=()=>{const G=relRec().guns||{};return Object.keys(G).some(id=>G[id].new&&gunSort(id))};
// off the wall and onto the range: Free Fire with it already in your hands
function gunTry(){const id=GUNX.go;GUNX.go='';if(id&&WP[id]){selectWeapon(id);updWeapUI()}}

/* ---- his workshop ---- in the rooms' lit pixels (roomart.js). Five frames: 0 looking at you, 1 to 3 filing, 4 one ear out from under the defenders. st.t0 is when the door opened */
RA_ROOM.arms=st=>{const R=raNew(RAW,RAH),cx=RAW/2,Q=st.hark?[4,1,2,3,0]:[0,1,2,3,4],fr=Q[st.fr||0],by=113,hark=fr===4,[ox,oy]=[[0,0],[-7,2],[0,0],[7,-2],[0,0]][fr],nod=fr&&!hark?1:0;raChamber(R,{s:9,wet:.8,bays:[],pier:150});/* the wall's well back from the lamp, so he stands out from it */R.dark(0,0,RAW,RAF,(x,y)=>.42+.25*Math.min(1,Math.abs(x-cx)/150));
    const L=(a,b,w0,c,d,w1,k)=>R.flesh([[a,b,w0,c,d,w1]],k,{});
    // the boards they hang on, in an iron frame: three guns, one over the other, each with its tag. A pair of pegs and a paler patch where one's been taken
    const X=cx-127,W=66,Y=27,H=78;R.box(X-4,Y-4,W+8,H+8,.6,{b:3});R.n++;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=Math.floor(x/11),v=x%11;R.put(X+x,Y+y,v===0?.05:(.24+.1*v2h(p,3))*(.85+.3*v2h(X+x,(Y+y)>>3,6)),v===1?-.5:v===10?.5:0,0)}for(const a of[X-2,X+W+1])for(const b of[Y-2,Y+H/2,Y+H+1])R.ball(a+.5,b+.5,1.5,1.5,.95);
    (st.wall||[]).forEach((o,i)=>{const x=X+2,y=Y+1+i*25;for(const d of[12,36]){R.box(x+d,y+19,3,4,.75,{b:1});R.box(x+d-1,y+22,5,2,.85,{b:0})}if(o.sold)R.dark(x+3,y+2,43,17,1.75);else raHang(R,o.id,x,y-5);
      R.box(x+52,y+13,9,6,o.sold?.3:.95,{b:1});if(!o.sold){R.put(x+54,y+15,.1);R.put(x+56,y+15,.1);R.put(x+55,y+17,.1);R.put(x+57,y+17,.1)}R.n++;for(let q=0;q<5;q++)R.put(x+56,y+8+q,.4)});
    // a rail of his own tools over his head, and the one he can never find
    R.box(cx-46,18,92,3,.5,{b:1});[[-40,0],[-30,1],[-19,2],[22,1],[32,0],[41,3]].forEach(([d,k])=>{const x=cx+d;R.box(x,20,1,4,.7,{b:0});if(k===3)return;R.box(x-1,24,3,k===2?20:15,.6,{b:1});if(k===0){R.ball(x+.5,41,4,3.4,.75);R.n++;R.put(x,42,.05);R.put(x+1,42,.05);R.put(x,43,.05);R.put(x+1,43,.05)}else if(k===1)R.box(x-4,38,9,6,.72,{b:1});else R.poly([[x-3,44],[x+4,44],[x+6,52],[x+1,49],[x-4,52]],.72,0,0,{rnd:.6})});
    // the cage: what's in it lights itself
    const gx=cx+59,gw=62,gy=34,gh=72;R.box(gx-5,gy-6,gw+10,gh+12,.62,{b:3});R.n++;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)R.put(gx+x,gy+y,.16+.06*v2h(x>>2,y>>2,4));const cg=st.cage||{};R.box(gx+4,gy+50,gw-8,5,.6,{b:1});if(!cg.sold&&cg.id)raHang(R,cg.id,gx+7,gy+18);
    R.n++;for(let x=3;x<gw;x+=9)if(!(cg.sold&&x>18&&x<44))for(let y=0;y<gh;y++){R.put(gx+x,gy+y,.8,-.7,0);R.put(gx+x+1,gy+y,.55,.7,0)}for(const y of[12,gh-14])R.box(gx,gy+y,gw,3,.7,{b:1});if(!cg.sold){R.box(gx+gw/2-6,gy+30,12,14,.85,{b:2});R.n++;R.glow(gx+gw/2-1,gy+35,2,4,'#ff5a4a')}
    // ---- him ---- wide, square on, and mostly beard. He has ear defenders on, which is the whole trouble
    const hx=cx-3,hy=57+nod,gX=cx+21+ox,gY=by-15+oy;
    const BODY=[[cx-22,86,21,cx+18,86,21,0,'b'],[cx-26,104,23,cx+22,104,23,0,'b']],ARM=[[cx-38,84,16,cx-51,100,13,0,'b'],[cx-51,100,12.5,cx-49,by-9,9.5,0,'f'],[cx-49,by-9,9.5,cx-29,by-10,7,0,'f'],[cx-29,by-10,7,cx-25,by-11,7,0,'f']];
    if(hark)ARM.push([cx+36,84,16,cx+55,92,13,0,'b'],[cx+55,92,12.5,cx+50,76,8.5,0,'f'],[cx+50,76,8.5,hx+24,hy+7,5.4,0,'f'],[hx+24,hy+7,5.4,hx+21,hy+1,5.2,0,'f']);
    else ARM.push([cx+36,84,16,cx+53,100,13,0,'b'],[cx+53,100,12.5,cx+48,by-12,9.5,0,'f'],[cx+48,by-12,9.5,gX+7,gY,6.6,0,'f'],[gX+7,gY,6.6,gX+2,gY,6.6,0,'f']);
    // the hand that holds the work: two fingers and a thumb. The other two went years ago
    for(const[f,a]of[[1,cx-26],[2,cx-20]])ARM.push([a,by-17,3.3,a+2.5,by-11,3,f,'f'],[a+2.5,by-11,3,a+2,by-5.5,2.4,f,'f']);ARM.push([cx-33,by-15,3.6,cx-35,by-7,2.7,4,'f'],[cx-15,by-15,3,cx-13.6,by-13.6,2.6,5,'f'],[cx-15.5,by-9.5,2.7,cx-14,by-8.6,2.3,6,'f']);
    if(hark)for(let f=0;f<4;f++)ARM.push([hx+21+f*.6,hy+4-f*3.3,2.5,hx+17-f*.2,hy-1-f*3.5,2.2,f+7,'f']);
    else{for(let f=0;f<4;f++)ARM.push([gX+1-f*.3,gY-5+f*3.5,2.7,gX-5,gY-4.4+f*3.3,2.3,f+7,'f']);ARM.push([gX+4,gY-7,3,gX-5,gY-8.6,2.3,11,'f'])}
    // rolled sleeves, and forearms with a lot of old burns on them
    const skin=(x,y,t)=>{if(t==='f'){const q=hark&&x>cx?84-y+(x-cx-50)*.2:45-Math.abs(x-cx+(x<cx?2:0));if(q<-1)return .24;if(q<1.4)return .13;if(q<4)return .34;return v2h(x>>2,y>>1,21)>.88?.44:.68}return .24*(1+.12*Math.sin(Math.abs(x-cx)*.2-y*.34))},body=R.flesh(BODY.concat(ARM.filter(p=>p[7]!=='f')),skin,{s:11});
    for(const s of[-1,1])for(const[a,b,c,d,q]of[[22,80,44,76,-4],[26,90,50,94,-5],[28,98,46,104,-4]])for(let u=0;u<=1;u+=.03){const x=cx-2+s*(a+(c-a)*u),y=b+(d-b)*u+Math.sin(u*Math.PI)*q;R.n=body;R.put(x,y,.08,0,.5);if(u<.8)R.put(x,y-1,.3,-s*.3,-.7)}R.n=body+1;
    // the apron: hide, scorched, with a pocket full of bits
    R.poly([[cx-19,80],[cx+14,80],[cx+25,100],[cx+29,by+2],[cx-33,by+2],[cx-29,100]],.5,0,-.1,{rnd:.55,fold:.16});R.n++;for(let i=0;i<12;i++)R.dark(cx-26+v2h(i,1,5)*50|0,86+v2h(i,2,5)*24|0,2+v2h(i,3,5)*7|0,1+v2h(i,4,5)*3|0,.5);
    // head: a thick neck, a broken nose, no eyebrows
    const FK=(x,y)=>{const u=x-hx,v=y-hy;let k=.84;for(const s of[-1,1]){const d=Math.hypot(u-s*5.2,(v-.5)*1.2);if(d<4.8)k*=.34+.13*d}if(Math.abs(u+.3)<1.2&&v>-2&&v<7)k*=1.3;if(v>=7&&v<8.4&&Math.abs(u)<4)k*=.5;if(Math.abs(v+5)<.6&&Math.abs(u)<8)k*=.7;if(v>7&&Math.abs(u)>4&&Math.abs(Math.abs(u)-v*.7)<.8)k*=.6;if(v2h(x,y,33)>.94)k*=.72;return k};
    R.flesh([[hx,hy+12,10,hx,hy+20,12]],.5,{});const F=R.flesh([[hx,hy-5,12.6,hx,hy+1,12.4],[hx,hy+3,11.5,hx,hy+10,10],[hx,hy-1,2,hx+.8,hy+5,3.6,0,0,9],[hx-6.5,hy+6,4,hx-7,hy+7,4,0,0,4],[hx+6.5,hy+6,4,hx+7,hy+7,4,0,0,4]],FK,{s:4});R.kin=R.kin||{};
    // eyes: small, pale and straight at you, or down on the work
    R.n++;R.kin[R.n]=F;R.eyes=[hx-5,hx+5];for(const x of R.eyes){R.put(x-1,hy+1,.95);R.put(x,hy+1,.95);R.put(x+1,hy+1,.7);if(nod)for(let i=-2;i<3;i++)R.put(x+i,hy,.5,0,-.6);else{R.put(x,hy,.9);R.put(x-1,hy,.8)}R.put(x,hy+1,.02)}
    // the beard. One side of it met a pilot light
    const sing=x=>x>hx+4?-(x-hx-4)*.95-v2h(x>>1,3,9)*3:0;R.n++;const B=R.n;for(let y=Math.round(hy+6);y<hy+44;y++)for(let x=Math.round(hx-20);x<=hx+20;x++){const u=x-hx,v=y-hy,hw=v<14?12.5+Math.min(5,(v-6)*.75):17.5-Math.pow((v-14)/27,1.6)*13,end=41+sing(x)-Math.abs(u)*.35;if(Math.abs(u)>hw+Math.sin(y*.9+u)*.9||v>end+Math.sin(x*1.3)*1.6)continue;if(v<11.5&&Math.abs(u)<9.5-(v-6)*.2&&!(v>8.6&&Math.abs(u)<8.5))continue;
      const s=Math.sin(u*1.05+Math.sin(v*.22)*1.4+u*v*.006),burnt=u>6&&v>end-7?.35:1;R.put(x,y,(.72+.26*s)*burnt*(v>30?.85:1)*(.86+.28*v2h(x,y>>2,11)),u/hw*.7+Math.cos(u*1.05)*.3,v<10?-.4:v/90)}
    // moustache, and a mouth somewhere under it
    for(const s of[-1,1])R.flesh([[hx+s*1.5,hy+9.5,2.6,hx+s*8,hy+11,2.4],[hx+s*8,hy+11,2.4,hx+s*12,hy+15,1.2]],(x,y)=>.9*(.82+.25*Math.sin(x*1.5+y)),{s:3});R.n++;for(let i=-3;i<=3;i++)R.put(hx+i,hy+13,.05);
    for(const[a,b]of[[9,33],[11,30],[7,35]]){R.n++;R.put(hx+a,hy+b+sing(hx+a)*.4,.9)}
    // ear defenders, and the visor pushed up off his face
    R.n++;for(let a=-1.45;a<=1.45;a+=.02)for(let q=0;q<2;q++)R.put(hx+Math.sin(a)*(16+q),hy-1-Math.cos(a)*(19+q),.55,Math.sin(a)*.6,-.6);
    const cup=(s,dx,dy)=>{R.ball(hx+s*15+dx,hy+1+dy,4.6,7.6,.34);R.ball(hx+s*17+dx,hy+1+dy,3,5.6,.62);R.box(hx+s*17+dx-1,hy-1+dy,2,4,.9,{b:0})};cup(-1,0,0);if(!hark)cup(1,0,0);else{R.flesh([[hx+14,hy-2,3,hx+14.5,hy+4,2.3]],(x,y)=>Math.hypot(x-hx-14.5,y-hy-1)<1.6?.3:.8,{})}
    R.poly([[hx-14,hy-10],[hx+14,hy-10],[hx+16,hy-22],[hx+12,hy-31],[hx-12,hy-31],[hx-16,hy-22]],.4,0,-.45,{rnd:.75});R.box(hx-15,hy-12,31,3,.7,{b:1});R.box(hx-10,hy-25,21,9,.66,{b:1});R.n++;for(let y=0;y<6;y++)for(let x=0;x<17;x++)R.put(hx-8+x,hy-23+y,.06+(x-y>4&&x-y<8?.3:0),0,-.5);for(const s of[-1,1])R.ball(hx+s*14,hy-11,2.4,2.4,.85);
    // ---- the bench ---- in front of all that
    const bx=cx-126,bw=180;R.box(bx+6,by+7,bw-12,RAF-by+4,.2,{b:0});for(const x of[bx+3,bx+bw/2-5,bx+bw-13])R.box(x,by+7,10,RAF-by+5,.5,{b:2});R.box(bx-3,by,bw+6,8,.66,{b:2});R.n++;for(let i=0;i<30;i++)R.dark(bx+4+v2h(i,1,6)*(bw-12)|0,by+1+v2h(i,2,6)*5|0,4+v2h(i,3,6)*10|0,1,.55);R.dark(bx,by+7,bw,3,.5);
    for(const[a,b,w,h]of[[18,15,30,13],[52,16,26,12],[104,14,28,14],[136,16,24,12],[22,8,24,7]]){R.box(bx+a,by+b+1,w,h,.5,{b:2});R.box(bx+a+w/2-3,by+b+4,6,3,.85,{b:0})}
    // what he's on with: a barrel as long as he is, in the vice
    const vy=by-9;R.box(cx-10,by-5,15,5,.5,{b:2});R.box(cx-12,by-13,5,9,.62,{b:1});R.box(cx+3,by-13,5,9,.62,{b:1});R.box(cx+8,by-9,7,2,.85,{b:0});R.box(cx+14,by-12,2,8,.9,{b:0});
    R.n++;for(let x=cx-66;x<cx+13;x++){const q=x<cx-58?4:x<cx-54?5:3.4;for(let y=-6;y<=6;y++)if(Math.abs(y)<=q)R.put(x,vy-3+y,(x-cx+70)%17<2?.95:.68,0,y/q*.95)}R.n++;for(let y=-2;y<=2;y++)R.put(cx-66,vy-3+y,.03);
    // the same arms again from the elbow down, in front of it
    if(!hark){R.n++;for(let i=-4;i<30;i++){const x=gX-i,y=gY+3-i*.12;for(let q=0;q<3;q++)R.put(x,y+q,i<5?.3:(i%2?.95:.6),0,q-1)}}
    R.flesh(ARM,skin,{s:9,only:['f'],kin:body});R.tip=[gX-27|0,gY|0];if(hark){cup(1,3.5,-15)}
    if(hark){R.n++;for(let i=0;i<34;i++)for(let q=0;q<3;q++)R.put(cx+17+i,by-3+q,i>26?.3:(i%2?.95:.6),0,q-1)}
    // shells he's filled and a mug he shouldn't have put there
    for(const[a,h]of[[12,15],[20,15],[28,11]]){R.cyl(bx+a,by-h+5,6,h-5,.7,{});R.ball(bx+a+3,by-h+5,3,5,.85,{top:1});R.box(bx+a-.5|0,by-4,7,2,.95,{b:0})}
    R.cyl(bx+154,by-8,8,8,.75,{});R.box(bx+162,by-6,3,4,.6,{b:1});R.mug=[bx+157,by-9];
    // something big under a sheet, with its feet sticking out
    R.poly([[gx+2,RAF+22],[gx+6,RAF-2],[gx+14,RAF-16],[gx+27,RAF-21],[gx+44,RAF-15],[gx+55,RAF-17],[gx+62,RAF+2],[gx+66,RAF+22]],.5,0,-.25,{rnd:.6,fold:.24});R.box(gx+10,RAF+19,9,5,.6,{b:1});R.box(gx+48,RAF+19,9,5,.6,{b:1});R.cyl(gx+52,RAF-22,8,6,.75,{band:3});
    for(const x of[cx-64,cx+46])R.chain(x,0,12);R.box(cx-72,10,126,5,.7,{b:2});R.n++;R.glow(cx-66,14,114,2,'#e6f6ff');
    raTrooper(R,cx-92,RAH-4,2);R.candle(bx+172,by-1,8);R.candle(bx+177,by-1,5);
    R.S=[{x:cx-8,y:22,z:30,r:140,c:[.66,.86,1],i:1.75,air:.07},{x:gx+gw/2,y:gy+34,z:15,r:48,c:[1,.3,.24],i:cg.sold?.12:1.15,air:cg.sold?0:.1},{x:bx+175,y:by-13,z:20,r:74,c:[1,.78,.48],i:1.05,air:.04},{x:cx-6,y:by-26,z:30,r:80,c:[.86,.93,1],i:.85},{x:cx-60,y:RAF+18,z:26,r:130,c:[.6,.8,1],i:.6},{x:X+34,y:16,z:22,r:110,c:[.6,.82,1],i:1.05},{x:cx,y:-50,z:70,r:210,c:[.78,.86,1],i:.75,sq:.8}];
    R.fl=t=>{const f=1+.08*Math.sin(t*8.3)+.07*Math.sin(t*12.9),z=Math.sin(t*.7)>.97&&(t*14|0)%2?.55:1;return[z,.85+.2*Math.sin(t*1.7),f,z,z,z,1]};
    // he looks up when you come in, works, then wants it said again. st.hark: the first time you meet, he wants it said again straight away, so that's the pose that's drawn first
    R.frames=5;R.frame=t=>{const T=Math.max(0,t-(st.t0||0)),u=T%15;return Q.indexOf(st.hark&&T<2.8?4:u<3?0:u<11?[1,2,3,2][(t*4.5|0)%4]:u<13?4:0)};
    R.live=(g,t)=>{if((t%4.7)<.16&&!nod){g.fillStyle='#8b93a0';for(const x of R.eyes)g.fillRect(x-2,hy,5,2)}
      if(fr===1||fr===2)for(let i=0;i<5;i++){const q=(t*3.1+v2h(i,1))%1;g.fillStyle=q<.3?'#fff2c8':q<.6?'#ffb04a':'#b8501c';g.fillRect(R.tip[0]+3-q*(6+i*3)|0,R.tip[1]+2+q*q*12-i*q*1.5|0,1,1)}
      g.fillStyle='#8b919a';for(let i=0;i<8;i++){const q=(t*.28+i/8)%1;if(((i*5+(t*9|0))&3)<4-q*4)g.fillRect(Math.round(R.mug[0]+Math.sin(q*7+t*1.2)*(1+q*3)),Math.round(R.mug[1]-q*18),1,1)}};return R}
