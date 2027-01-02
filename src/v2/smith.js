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
