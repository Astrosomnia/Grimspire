/* ==== THE MOSAIC AND THE TESSERA (27 Dec, from the 2.4 doc. Jarred: "Hell yeah, approved", "Thought: smaller ones with a single colour as well?")
   Mosaic   floor 4's miniboss (Purge, Hunt or Tide): a big Risen (an Acolyte's body and gun, MOSW.big the size) armoured in MOSW.n coloured panels,
            rolled from the colours you've lit this climb first. Each panel breaks only to its colour's Feat landed on it, and breaking it lights that
            pane in your Rose. While any panel stands, hits do MOSW.chip of their damage. Down it and every starter takes one more mod for the rest
            of the climb (gtSock)
   Tessera  floors 2 and 3: one of the Risen carries a single panel, and takes MOSW.half of every hit until its Feat breaks it
   Only Feats you can do to one body: blue the Long shot, green Off the wall, purple a blow hard enough to throw anyone else (MOSW.push), red a melee hit, gold an Amen shell.
   Kill counts (Two at once and the rest) never roll, since you can't kill a panel. The road says it's there. In the sim except the drawing.
   Hooks: gtDmg (mosDmg), roseHurt and roseEvent (mosHit, mosBreak), gtSetup (mosSetup), drawRisen (mosDraw), risenDraw (t.big), gtOver (mosPay),
   gtRoutes (mosHow), gtSock. EVERY NUMBER IS IN MOSW. */
var MOSW={n:3,nMany:4,hp:240,big:1.3,chip:.15,half:.5,floor:4,tess:[2,3],
  hold:.22,holdT:.45,bare:.8,push:330};// (28 Dec, Jarred: "should Mosaic/Tess not be able to be knocked?") how far a throw carries them while a panel stands (Mosaic, Tessera) and the Mosaic once it's bare, as a share of a Peon-weight 1. push: a blow this hard (px/s, before that) is a Slam in all but the flying, and breaks purple
const MOS_FEAT={cobalt:'a Long shot',viridian:'a shell Off the wall',violet:'a blow that would send anyone else flying',ruby:'a melee hit',gold:'an Amen shell'},MOS_C=Object.keys(MOS_FEAT);
function mosRoll(n){const lit=MOS_C.filter(c=>(GT.hue||{})[c]),rest=MOS_C.filter(c=>!lit.includes(c)),out=[];
  const take=L=>{while(L.length&&out.length<n){const i=Math.floor(Math.random()*L.length);out.push(L.splice(i,1)[0])}};take(lit.slice());take(rest.slice());return out}
function mosOk(L){return!!L&&['purge','hunt','tide'].includes(L.type)}
function mosSetup(L){if(!mosOk(L)||!(S.cfg&&S.cfg.gaunt&&GT))return;const fo=GT.foe;
  if(GT.floor===MOSW.floor){const n0=troopers.length;gtMakeFoe('acolyte',false);const o=troopers.length>n0?troopers[troopers.length-1]:null;if(!o)return;
    const k=Object.keys(GT.hue||{}).filter(c=>MOS_C.includes(c)).length>=4?MOSW.nMany:MOSW.n;
    Object.assign(o,{name:'The Mosaic',mosaic:true,mos:mosRoll(k),hp:MOSW.hp,gtMax:MOSW.hp,big:MOSW.big,bh:Math.round(BH*MOSW.big),bw:3,dmgK:.7,heavy:MOSW.hold,light:0});return}
  if(MOSW.tess.includes(GT.floor)){const o=troopers.find(t=>t.team===fo&&t.alive&&t.gk==='acolyte')||troopers.find(t=>t.team===fo&&t.alive&&t.gk==='peon');if(o){o.mos=mosRoll(1);o.tess=true;o.wt0=[o.light,o.heavy];o.light=0;o.heavy=MOSW.holdT;o.name='Tessera'}}}
function mosDmg(t,d){return t&&t.mos&&t.mos.length&&d>0?Math.max(1,Math.round(d*(t.mosaic?MOSW.chip:MOSW.half))):d}
// what this hit was, for the panels
function mosHit(t,d,raw){if(!t||!t.mos||!t.mos.length)return;const a=S.active;if(!a||a.team!==GT.me)return;
  if(raw>=10&&roseFar(a,t))mosBreak(t,'cobalt');if(AMK&&raw>=8)mosBreak(t,'gold');if(BNK&&raw>=12)mosBreak(t,'viridian');
  if(['melee','saw'].includes(curW().kind)&&S.team===a.team)mosBreak(t,'ruby')}
// a blow that would have thrown anybody else. Called from shove, and for the two melee weapons that set the throw themselves
function mosPush(t,v){const a=S.active;if(t.mos&&t.mos.length&&v>=MOSW.push&&a&&GT&&a.team===GT.me&&t.team===GT.foe&&S.phase!=='event')mosBreak(t,'violet')}
function mosBreak(t,c){if(!t||!t.mos)return;const i=t.mos.indexOf(c);if(i<0)return;t.mos.splice(i,1);if(!t.mos.length){if(t.mosaic)t.heavy=MOSW.bare;else if(t.wt0)[t.light,t.heavy]=t.wt0}const a=S.active,ci=RC.indexOf(c),y=t.y-BH*(t.big||1)*.6;
  if(a&&roseOn(a.team))roseLight(a.team,1,ci,t.x,y,roseSay(t.mosaic?'Panel broken':'Unglazed',1,ci,a.team));
  for(let k=0;k<14;k++)parts.push({k:'spark',x:t.x+rnd(-8,8),y:y+rnd(-10,10),vx:rnd(-140,140),vy:rnd(-160,20),life:rnd(.4,.8),max:.8,c:(PNC[c]||PNC.gold)[3]});
  sfx('clink');shake=Math.min(16,shake+3);if(t.mosaic&&!t.mos.length)texts.push({x:t.x,y:t.y-BH*(t.big||1)-30,txt:'The Mosaic is bare',life:2,col:'#e6e4de',small:true})}
function mosPay(){if(troopers.some(t=>t.mosaic&&!t.alive&&t.team===GT.foe))GT.mosWon=1}
function mosHow(r,st){if(!mosOk(r))return;if(st===MOSW.floor)r.how=(r.how||[]).concat(['The Mosaic is here. Each coloured panel breaks only to the Feat of its colour. Down it and every starter takes one more mod.']);
  else if(MOSW.tess.includes(st))r.how=(r.how||[]).concat(['A Tessera is here: half of every hit, until its panel breaks to the Feat of its colour.'])}
// the panels, on the body: a column of lit glass, darker once it's broken off
function mosDraw(t){if(!t||!t.mos||!t.alive||t.podded)return;const b=t.big||1,n=t.mos.length;if(!n)return;const s=4*b,gap=1.2*b,h=n*s+(n-1)*gap,x=t.x-s/2+(t.face>0?-1:1)*1.5*b,y0=t.y-BH*b*.62-h/2;
  ctx.save();for(let i=0;i<n;i++){const C=PNC[t.mos[i]]||PNC.gold,y=y0+i*(s+gap);ctx.fillStyle='#07090f';ctx.fillRect(x-1,y-1,s+2,s+2);ctx.fillStyle=C[0];ctx.fillRect(x,y,s,s);ctx.fillStyle=C[1];ctx.fillRect(x,y,s*.45,s*.35)}ctx.restore()}
/* #mosaic or #tessera in the address (test build, 27 Dec, Jarred: "Is there a way to direct test him?"): a new climb starts on the floor it's on,
   as a Purge. #mosaic also hands the squad the 'kin' build (Slams, rides, bells) so its Feats are in reach. Off the sim: it only sets the plan */
function mosJump(){const m=/(?:^#|&)(mosaic|tessera)\b/.exec(location.hash);if(!m||!GT||GT.test||GT.jumped||GT.floor!==1||GT.roster)return;GT.jumped=1;
  const f=m[1]==='mosaic'?MOSW.floor:MOSW.tess[0];GT.floor=f;for(let i=1;i<f;i++)GT.plan[i]=GT.plan[i]||gtRoute(i+1,'purge','mod');GT.plan[f-1]=gtRoute(f,'purge','mod');
  if(m[1]==='mosaic'){const B=GT_BUILDS.kin;GT.mods=JSON.parse(JSON.stringify(B.mods));for(const st of['mortar','frag','rail'])GT.mods[st]=GT.mods[st]||[];GT.docs=B.docs.slice();for(const id in B.inv)gtAdd(id,B.inv[id])}}
