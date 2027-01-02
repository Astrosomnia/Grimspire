/* ==== THE ENEMIES TAB ==== (24 Dec, Jarred: floor cards say what to do on the floor and nothing else; what each enemy is lives in
   the Reliquary, "that way we can have shitloads of enemy types eventually")
   To add an enemy: one line in FOES. Health, damage and which fights it turns up in are read from the game itself, so they can't go stale.
     is     half a sentence, always on show      does   what it does     beat   how you deal with it
     was    who it used to be, and it's on show once you've downed one. Hint, don't explain: never say what changed them, or that they're like us
            (28 Dec, Jarred: "should we allude to their role and past lives? Good opportunity to put some flavour in")
     name, hp, where   only for the two that aren't in the floor lists
     at     where its face is in the picture, 0 to 1 each way, if that isn't at the top
     hits   what one hit takes (leave it out if there isn't one number)   pose   how it stands   gun   the overlay in its hands
   You see an enemy here once you've met it in a run. What's been met lives in the run record (v2Run().foes), in this browser. */
const FOES=[
  {id:'peon',was:'Dug the drains and the crypts. The city always wanted another street, and something to put under it.',is:'Comes in packs and claws whoever it reaches.',does:'Runs, climbs and drops to get to you, and digs through whatever it can\u2019t climb. It can\u2019t shoot.',beat:'It\u2019s light, so any blast will throw it. Throw it in the water.',hits:()=>GT_RUSH.damage,pose:{a:'run',f:.7854}},
  {id:'acolyte',was:'Lit the lamps at dusk and put them out at dawn. It still carries the pole.',is:'The gunner.',does:'Stands back and shoots: Mortar, Lancet or Frag. Only one of them fires each turn.',beat:'Kill it first. The others have to reach you.',gun:['gun',{a:-.2}]},
  {id:'pavise',was:'Kept the door of a church. The church has gone. Nobody has said anything about the door.',is:'Hides behind a church door.',does:'The door stops most of what hits it from the front, and Delvers walk behind it. Up close it shoves you off ledges.',beat:'Go over it, get behind it, or knock it off its feet. Three hard hits break the door.',hits:()=>RISEN.pavise.bash,pose:{d:0,up:1}},
  {id:'thurifer',was:'Walked in front of the coffins with the incense, so the street would smell of something else.',is:'Runs at you with a lit censer.',does:'The censer bursts when it dies, or when it gets to you.',beat:'Kill it next to other Risen. The burst hurts them too.',hits:()=>RISEN.thurifer.dmg},
  {id:'pontifex',was:'Every bridge in the city was carried out there on somebody\u2019s back.',is:'Builds bridges.',does:'Reads the ground. If anybody\u2019s cut off from you, itself included, it lays a girder to get them across.',beat:'Shoot the girder out from under them, or kill it while they\u2019re still cut off.',hits:()=>RISEN.pontifex.hit},
  {id:'chorister',was:'Some choirs sang for centuries without stopping. Nobody in them needed to breathe.',is:'Sings the others stronger.',does:'It never attacks. When your turn ends, every Risen inside its ring gains health, even past full. Then the ring grows.',beat:'Kill it early. Or knock it off its feet: the hymn stops until you\u2019ve had another turn, and the ring starts small again.',pose:{n:1,o:3}},
  {id:'penitent',was:'If you could afford it, you could have somebody else be sorry for you. This one is still working through the list.',is:'Crawls at you.',does:'Shots glance off its back and keep going. A blast beside it does less than half. Once it\u2019s close it rears up and leaps.',beat:'Shoot high, so the shell comes down on its spine. Mind where the others go: a shot off its back can hit anybody, on either side.',hits:()=>TRADE.penitent.dmg,pose:{s:9},at:[.68,.52]},
  {id:'prior',was:'For most of them it was a sentence, or a debt. He asked.',is:'Leads the Hunt.',does:'Fires a Lancet, and puts up a wall between you and him when you get close. While he lives, more of them climb up every second turn.',beat:'Go straight for him. The floor ends when he dies.',gun:['cannon',{a:.1}]},
  {id:'tessera',was:'Carried glass from the workshops to the churches, one pane at a time. This one never got there.',name:'Tessera',where:'Floors 2 and 3',is:'Wears one shard of coloured glass.',does:'Shoots from its open hand. While the shard is whole, hits barely scratch it.',beat:'Break the shard with the Feat of its colour. Blue is a Long shot, green is a shell from straight above, purple is somebody thrown into it, red is melee and gold is an Amen shell.',pose:{m:'cobalt'}},
  {id:'mosaic',was:'Carried a whole window through the streets, for the people who were too ill to come and see it.',name:'The Mosaic',where:'Floor 4',is:'A rose window that walks.',does:'Shoots from its open hand, and it\u2019s very hard to move. While any glass is left in its chest, hits barely mark it.',beat:'Each pane breaks only to the Feat of its colour. Once the window is empty it can be hurt like anyone else. Down it and every starter takes one more mod.',pose:{m:'cobalt,gold,violet,ruby'}},
  {id:'warden',was:'Rang the city up in the morning and home again at night.',is:'Waits on the last floor.',does:'Walks at you, then fires its rotary gun or a volley of rockets. A red circle shows where the Toll lands after your next turn.',beat:'Shoot off both rocket pods and the rotary. After that it leaps, so keep moving. Drown it and it climbs back out once, on half its health and quicker.'}];
const foeName=id=>(GT_FOES[id]||FOES.find(f=>f.id===id)||{}).name||id;
// which fights it turns up in, straight from the floor lists
function foeWhere(id){const Q=FOES.find(f=>f.id===id);if(Q&&Q.where)return Q.where;const out=[];for(const k of['purge','hunt','tide','boss']){const F=GT_FIGHTS[k];if(!F)continue;let on=!!(F.waves&&F.waves.foes.flat().includes(id));for(let s=1;s<=GT_STAGES;s++)on=on||F.foes(s).includes(id);if(on)out.push(k==='boss'?'the last floor':F.name)}const s=out.join(', ');return s&&s[0].toUpperCase()+s.slice(1)}
/* ---- what you've met ---- */
function foeRec(){const o=v2Run();if(!o.foes){o.foes={};// runs from before this existed: whoever stands on the floors you've already reached
    const add=(n,L)=>{if((o.best||0)>=n)for(const k of L)o.foes[k]={n:0,seen:1}};add(1,['peon','acolyte','thurifer']);add(2,['prior','pavise','pontifex']);add(GT_STAGES,['warden'])}return o}
function foeMeet(ids){if(!GT||GT.test)return;const o=foeRec();let ch=0;for(const k of new Set(ids))if(FOES.some(f=>f.id===k)&&!o.foes[k]){o.foes[k]={n:0,seen:0};ch=1}if(ch)v2RunSave(o)}
function foeDown(t){if(!GT||GT.test||!t.gk&&!t.warden)return;const k=t.warden?'warden':rzKind(t),o=foeRec(),r=o.foes[k]||(o.foes[k]={n:0,seen:0});r.n=(r.n||0)+1;v2RunSave(o)}
/* ---- their picture ---- the game's own puppets, one art pixel to one, lifted out of the dark they're drawn for */
const FOEPIC={};
function foeFig(id){if(FOEPIC[id])return FOEPIC[id];const F=FOES.find(f=>f.id===id),W0=150,H0=120,c=mk(W0,H0),g=c.getContext('2d',{willReadFrequently:true}),ox=70,oy=H0-4;let k=1;
  if(id==='warden'){if(!WD.ready)return null;const keep=ctx,al=TRA;try{ctx=g;g.save();g.translate(ox,oy);g.scale(1/PX,1/PX);drawWarden({x:0,y:0,face:1,aim:0,hp:1,wdPh:0});g.restore()}catch(e){}finally{ctx=keep}k=1.35}
  else{if(!RZA[id])return null;const P=Object.assign({b:0},F.pose),put=f=>g.drawImage(f.b,ox+f.x,oy+f.y);
    put(rzFrame(id,P));if(F.gun)put(rzFrame(F.gun[0],F.gun[1]));
    if(id==='thurifer'){const h=RZHAND.thurifer(P),X=ox+Math.round(h[0])+3,Y=oy+Math.round(h[1])+18;for(let i=0;i<9;i++){g.fillStyle=i%2?'#5f6d7a':'#12151c';g.fillRect(ox+Math.round(h[0]+3*i/9),oy+Math.round(h[1])+i*2,2,2)}g.fillStyle='#ff6420';for(const[a,b]of[[-4,5],[-1,8],[2,4]])g.fillRect(X+a,Y-b,2,b);g.drawImage(rzCenser(),X-6,Y-1)}
    k=1/(LIT.ok?RZDIM.lit:RZDIM.classic)*.92}
  // hard edges, up out of the dark, then trimmed
  const d=g.getImageData(0,0,W0,H0),p=d.data;let x0=W0,y0=H0,x1=0,y1=0;for(let i=0;i<p.length;i+=4){const on=p[i+3]>90;p[i+3]=on?255:0;if(!on)continue;const m=Math.max(p[i],p[i+1],p[i+2]),lit=m>150;if(!lit)for(let q=0;q<3;q++)p[i+q]=Math.min(235,p[i+q]*k+4);const x=(i>>2)%W0,y=(i>>2)/W0|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  g.putImageData(d,0,0);const o=mk(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,-x0,-y0);return FOEPIC[id]=o}
function foePic(id,crop,dark){const f=foeFig(id);if(!f)return document.createElement('span');const w=crop?44:f.width,h=crop?30:f.height,c=mk(w,h),g=c.getContext('2d');
  // the crop is head and shoulders: centred on whatever's at the top
  let X=0,Y=0;if(crop){const q=f.getContext('2d').getImageData(0,0,f.width,Math.min(f.height,26)).data;let s=0,n=0;for(let i=3;i<q.length;i+=4)if(q[i]){s+=(i>>2)%f.width;n++}X=Math.round(w/2-s/Math.max(1,n));Y=3;const F=FOES.find(q=>q.id===id);if(F.at){X=Math.round(w/2-f.width*F.at[0]);Y=Math.round(h/2-f.height*F.at[1])}}
  g.drawImage(f,X,Y);if(dark){g.globalCompositeOperation='source-in';g.fillStyle='#232b3a';g.fillRect(0,0,w,h)}
  c.className=crop?'foeface':'foefig';c.style.width=w*2+'px';c.style.height=h*2+'px';return c}
/* ---- the tab ---- one row each; press one and it opens where it stands */
function foeShow(){const o=foeRec(),L=$('#foeL');let open=null;
  L.replaceChildren(...FOES.map(F=>{const r=o.foes[F.id],d=document.createElement('div'),b=document.createElement('button'),t=document.createElement('span'),n=document.createElement('b'),s=document.createElement('em');d.className='foe'+(r?'':' shut');b.type='button';b.disabled=!r;b.append(foePic(F.id,1,!r));
    n.textContent=r?foeName(F.id):'Not met yet';s.textContent=r?F.is:'';t.append(n,s);b.append(t);d.append(b);if(!r)return d;
    if(!r.seen){const q=document.createElement('i');q.textContent='New';b.append(q)}
    b.setAttribute('aria-expanded','false');b.addEventListener('click',()=>{const was=open===d;if(open){open.classList.remove('open');open.firstChild.setAttribute('aria-expanded','false');open.lastChild.remove();open=null}if(was)return;
      open=d;d.classList.add('open');b.setAttribute('aria-expanded','true');const x=document.createElement('div');x.className='foex';const y=document.createElement('div'),dl=document.createElement('dl');
      if(r.n&&F.was&&relTold()){const w=document.createElement('p');w.className='foewas';w.textContent=F.was;y.append(w)}
      for(const[h,v]of[['What it does',F.does],['How to beat it',F.beat]]){const a=document.createElement('h4'),p=document.createElement('p');a.textContent=h;p.textContent=v;y.append(a,p)}
      for(const[h,v]of[['Health',F.id==='mosaic'?MOSW.hp:(GT_FOES[F.id]||{}).hp],['A hit takes',F.hits&&F.hits()],['Found in',foeWhere(F.id)],['You\u2019ve downed',r.n||0]]){if(v==null||v==='')continue;const q=document.createElement('div'),a=document.createElement('dt'),e=document.createElement('dd');a.textContent=h;e.textContent=v;q.append(a,e);dl.append(q)}
      y.append(dl);x.append(foePic(F.id),y);d.append(x);d.scrollIntoView({block:'nearest'});
      if(!r.seen){r.seen=1;const q=foeRec();if(q.foes[F.id]){q.foes[F.id].seen=1;v2RunSave(q)}const i=b.querySelector('i');if(i)i.remove()}});return d}));
  $('#relN').textContent=`${FOES.filter(F=>o.foes[F.id]).length} of ${FOES.length} met`}
