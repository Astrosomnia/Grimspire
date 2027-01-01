/* ==== MONO: the Gothic is the world, the Neon is what disturbs it ====
   Jarred's grey Grimspire (branch claude/grayscale, 24 Dec 2026; brief in docs/GRAYSCALE.md).
   The world is drawn in grey: stone, sky, the city, water, mist, glass, the world's own lamps and windows, the menus and the title.
   Colour comes only from what is alive or happening:
     - the bright, saturated pixels of anything that moves (trooper eyes and reactor cores, the Risen's lamps, shots, tracers, fire)
     - the light those things throw: squad lights, shells, blasts, beams, fire, mines, Miracles. Their light still falls on the grey
       stone, water and glass in its own colour, so a plasma blast washes the arches round it in cyan, and it drains away as the
       light fades
     - a big blast tints the whole frame for a moment (MONO_K.wash)
     - a trooper who dies leaves a pool of their squad's colour that fades over a few seconds (MONO_K.bleed)
     - lightning shows the city's true colours for an instant (MONO_K.reveal)
   It is all drawing. Nothing here reads or writes the sim, so a grey player and a colour player can share an online match.

   How it hooks in. No other module is edited: this block sits just before litInit() so it can wrap functions before the lit
   renderer is built, by reassigning their (hoisted) bindings. It wraps
     v2Shader (patches the scene and final shaders), v2SceneU and v2FinalU (their uniforms), v2MoodTick (greys the mood's colours),
     gatherLights and the world's light helpers (greys the world's lamps, adds the death pools, watches for big blasts),
     naveBake (greys the Nave's baked window light), v2Var (greys the interface skin, keeping its small bright pips) and
     ftBuild (greys the title scene the same way).
   If one of those is renamed the wrap is skipped (typeof check) and that part stays in colour; a shader patch that misses only
   warns, and if the declarations can't go in, none of the patches do, so the shader always compiles as it did.
   Only function declarations may be touched at load here: every const of the later modules is still uninitialised.

   Switch: Pause > Monochrome. #colour (or #color) in the address starts in colour, #mono in grey; the last choice is kept. */
const MONO_K={
  tint:[.965,1,1.06],        // grey, a touch cool (luminance is kept)
  lamp:.82,                  // the world's lamps, once grey, at this brightness
  blast:[1.35,1.15],         // a blast's light reaches this much further and burns this much brighter, so its colour carries
  bleed:{dur:3.4,r0:70,r1:230,i:1.05},           // a death: seconds, reach at first and at full, brightness
  wash:{min:70,k:.5,fade:.32,max:.55},           // a big blast (flash radius from min) tints the frame by up to max, gone in about fade s
  reveal:.8,                 // how much of the true colour lightning gives back
  edge:1.23,dynRim:1.6,rim:1.05,                  // lifted in grey: stone edges, the rim on troopers, the city's rim, so value does what hue did
  pip:[170,.5],              // a skin or title pixel keeps its colour if its brightest channel is at least this and its saturation at least this
  allGrey:['fire'],          // skin pieces that go fully grey (the Fire button only lights up when it's used)
  // levels, layer by layer (24 Dec, second pass: the stone and what stood behind it were the same grey)
  stone:[.59,1.33,.075,.46],   // the battlefield's own curve: its darks times this, its lights times this, and the brightnesses it turns between
  deep:[.3,.11],                // a trace of light on stone nothing reaches, so a big hill keeps its courses (brick) or its strata (rock) instead of going to a black hole
  fire:.5,                   // how much of its own warmth a fire's light keeps on the stone (the flames themselves keep all of it)
  halo:.62,                  // how strongly haze gathers behind the battlefield's edges, so a dark wall never meets a dark sky
  glow:[1.05,1.62],          // a squad's lit parts: saturation and brightness, so the colour doesn't burn out to white
  squad:[.74,1.15]           // a trooper's own light on the world: tighter and a little stronger, a pool at their feet, not a wash
};
/* ---- the neon ---- (24 Dec, Jarred: "1% too B+W. Some neon would still be good. We just need to find the right line")
   Colour still has owners. Squads own theirs; the world's neon gets one of its own per sky, from the stretch of the wheel no squad uses
   (blue to violet), so a sign can never be taken for a trooper. Lamps, candles and lit rooms stay white.
     1  the war on the horizon: its bolts keep their colour
     2  and the crosses, tubes and strips on the battlefield, with the light they throw
     3  and the searchlights, and a window here and there in the far city
   #neon=0 to 3 in the address looks at any of them. */
const MONO_NEON={level:3,hue:{vesper:'#704dff',storm:'#3f6dff',ashfall:'#7a4dff',choirlight:'#7a5cff',bloodmoon:'#ff2a1c',abovecloud:'#5a6bff'},kinds:['cross','bar','strip'],wash:.95,lift:1.6,reach:1.45,/* (30 Dec, Jarred: "The violet ones barely add glow falloff") how much brighter and further a sign's own light goes than a lamp's */beam:1.5,beams:{abovecloud:.5,bloodmoon:.45},win:.85};
/* ---- what's warm ---- (25 Dec, Jarred: the Deluge looks better in colour, "the subtle browns and reds help. Wonder what we could bring across?")
   It was the cloth and the candles. So warm things keep a trace of themselves: 1 flames, the light they throw and strong red cloth; 2 a breath of brown in
   timber, gilt and stone as well. Only reds to golds: blues, greens and violets still go grey, so squads and neon keep their owners. #warm=0 to 2 */
const MONO_WARM={level:2,k:[0,.72,.72],lo:[.5,.34,.07],hi:[.9,.62,.52],light:.55};
const warmLevel=()=>{const h=/(?:^#|&)warm=(\d)/.exec(location.hash);return Math.min(2,h?+h[1]:MONO_WARM.level)};
const neonLevel=()=>{const h=/(?:^#|&)neon=(\d)/.exec(location.hash);return h?+h[1]:MONO_NEON.level};
function neonRgb(){const n=LIT.v2&&LIT.v2.name,h=MONO_NEON.hue[n]||MONO_NEON.hue.vesper,v=parseInt(h.slice(1),16);return[v>>16,v>>8&255,v&255]}
/* ---- six skies, printed ---- (24 Dec, Jarred: "nothing is sacred")
   In colour a sky is told by its hue. In grey it has to be told by its key, so each has its own set of tones, and at most ONE thing in it keeps
   colour: the aurora, the blood moon, the ashfall's fires. The rule they all follow: only the battlefield has true black and true white.
   What's behind it sits in a narrow run of greys, paler the further off it is, so the nearest plate can't be taken for stone you can stand on.
     lists run far, middle, near   fog: how flat the plates are   mistA: how much haze lies on each   tint: the paper, cold to warm
     halo: the haze behind the battlefield's edges   road: the moon's light on the water, if it isn't grey */
const MONO_SKIES={
  vesper:{tint:[.965,1,1.06],sky:['#0c0f13','#2b3138','#848c96'],glow:'#8f97a1',glowK:.42,cloudD:'#14181e',cloudL:'#aab2bd',moonHi:'#ffffff',moonLo:'#a4acb8',
    stone:['#717983','#59616b','#434a54'],mist:['#8d959f','#747c86','#5d656f'],fog:[.9,.88,.86],mistA:[.66,.6,.52],mistH:150,sea:'#30363d',halo:'#7d858f'},
  storm:{tint:[.95,1,1.08],sky:['#08090b','#1b1e23','#5a616a'],glow:'#626a74',glowK:.4,cloudD:'#0b0d10',cloudL:'#8b939d',moonHi:'#dfe4ea',moonLo:'#7c848e',
    stone:['#545b64','#414850','#30363e'],mist:['#6b737d','#565e67','#444b54'],fog:[.9,.88,.86],mistA:[.72,.66,.56],mistH:185,sea:'#22272d',halo:'#626a74'},
  ashfall:{tint:[1.03,1,.93],sky:['#35332f','#6d6a63','#b7b2a8'],glow:'#c2bcb0',glowK:.35,cloudD:'#4a4742',cloudL:'#a8a398',moonHi:'#f4efe4',moonLo:'#cfc8ba',
    stone:['#9a958b','#7f7a71','#646058'],mist:['#b4aea3','#9c968b','#827d73'],fog:[.92,.9,.88],mistA:[.72,.66,.58],mistH:175,sea:'#5c5850',halo:'#a39d92',vig:1.3},
  choirlight:{tint:[.94,1,1.07],sky:['#010203','#06090d','#1d242b'],glow:'#1b2a30',glowK:.3,cloudD:'#05070a',cloudL:'#6c7680',moonHi:'#ffffff',moonLo:'#b0b8c2',
    stone:['#39424b','#303840','#272e35'],mist:['#4f5a64','#444e57','#38414a'],fog:[.88,.86,.84],mistA:[.56,.52,.46],mistH:120,sea:'#1a2026',halo:'#4c5761',aurora:1.5},
  bloodmoon:{tint:[1,1,1.01],sky:['#040404','#101011','#48484a'],glow:'#5a5a5c',glowK:.4,cloudD:'#060606',cloudL:'#5e5e60',moonHi:'#f0281c',moonLo:'#8e0e0e',corona:[.5,.2,.02],
    stone:['#4c4c4e','#3c3c3e','#2d2d2f'],mist:['#626264','#4e4e50','#3d3d3f'],fog:[.92,.9,.88],mistA:[.66,.6,.5],mistH:150,sea:'#1c1c1d',halo:'#5a5a5c',road:'#ff2a1c'},
  abovecloud:{tint:[.985,1,1.03],sky:['#0b0e13','#363d47','#99a0a9'],glow:'#9aa1aa',glowK:.35,cloudD:'#3c434c',cloudL:'#e9ebee',moonHi:'#ffffff',moonLo:'#c6cad0',
    stone:['#7f868f','#6a717a','#535a63'],mist:['#959ca5','#808790','#6a717a'],fog:[.88,.86,.84],mistA:[.5,.48,.44],mistH:80,sea:'#565d66',halo:'#8b929b'}
};
// sudden death, over any of them: the moon and the foot of the sky go red, and nothing else does
const MONO_DEATH={moonHi:'#f0281c',moonLo:'#8e0e0e',glow:'#7a1410',glowK:.8,road:'#ff2a1c'};
const MONO={bleed:0,on:true,k:1,reveal:0,wash:[1,1,1,0],wt:-1e9,bleeds:[],alive:new WeakMap(),seen:new WeakSet(),cache:new WeakMap(),vars:{}};
{let on=true;try{const v=localStorage.getItem('gs-mono');if(v==='0'||v==='1')on=v==='1'}catch(e){}
  if(/(^#|&)colou?r\b/.test(location.hash))on=false;if(/(^#|&)mono\b/.test(location.hash))on=true;MONO.on=on;MONO.k=on?1:0;
  document.documentElement.classList.toggle('mono',on)}

/* ---- colour helpers ---- */
function monoGrey(c,k){const T=MONO_K.tint,l=.3*c[0]+.59*c[1]+.11*c[2];return[c[0]+(l*T[0]-c[0])*k,c[1]+(l*T[1]-c[1])*k,c[2]+(l*T[2]-c[2])*k]}
function monoGreyC(c,k){if(!Array.isArray(c))return c;if(k<.999)return monoGrey(c,k);let g=MONO.cache.get(c);if(!g){g=monoGrey(c,1);MONO.cache.set(c,g)}return g}
// a pixel canvas, greyed in place, keeping the small bright saturated pixels (rivets, the rose, candles: the pips)
function monoPix(c,all){if(!c||!c.getContext||!c.width||!c.height)return c;const g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,c.width,c.height),d=im.data,T=MONO_K.tint,[V,Sa]=MONO_K.pip;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],G=d[i+1],b=d[i+2],mx=Math.max(r,G,b),mn=Math.min(r,G,b);if(!all&&mx>=V&&mx-mn>=mx*Sa)continue;
    const l=.3*r+.59*G+.11*b;d[i]=l*T[0];d[i+1]=l*T[1];d[i+2]=Math.min(255,l*T[2])}
  g.putImageData(im,0,0);return c}
function monoCopy(c){const m=document.createElement('canvas');m.width=c.width;m.height=c.height;m.getContext('2d').drawImage(c,0,0);return m}

/* ---- the switch ---- */
function monoSet(on){MONO.on=!!on;MONO.k=on?1:0;try{localStorage.setItem('gs-mono',on?'1':'0')}catch(e){}
  document.documentElement.classList.toggle('mono',!!on);
  const st=document.documentElement.style;for(const n in MONO.vars)st.setProperty('--v2-'+n,MONO.vars[n][on?1:0]);
  try{FT.stale=true}catch(e){}try{NAVE.lmDirty=true;monoFlames()}catch(e){}try{LITE.key=''}catch(e){}
  for(const L of[LIT.v2,(()=>{try{return LITE.L}catch(e){return null}})()])if(L){L.fresh=true;L.bandKey='';L.gw=0}
  monoLabel()}
function monoLabel(){const b=document.getElementById('pMono');if(b)b.textContent='Monochrome: '+(MONO.on?'on':'off')}
function monoUI(){const p=document.getElementById('pGlass');if(!p||document.getElementById('pMono'))return;const b=document.createElement('button');b.className='go alt';b.id='pMono';b.type='button';p.before(b);b.addEventListener('click',()=>monoSet(!MONO.on));monoLabel()}
monoUI();

/* ---- the mood: every colour in it goes grey; edges and rims lift so value carries what hue did ---- */
function monoHexKeys(name){const keys=new Set(),scan=o=>{if(!o)return;for(const k in o){const v=o[k];if(typeof v==='string'&&v[0]==='#'||Array.isArray(v)&&typeof v[0]==='string'&&v[0][0]==='#')keys.add(k)}};
  try{scan(V2_MOODS[name])}catch(e){}try{for(const b in V2_BLEEDS)scan(V2_BLEEDS[b])}catch(e){}return keys}
function monoMood(m,name){const o=JSON.parse(JSON.stringify(m)),g=v=>Array.isArray(v)&&v.length===3&&typeof v[0]==='number'?monoGrey(v,1):v;
  for(const k of monoHexKeys(name)){if(!(k in o))continue;const v=o[k];o[k]=Array.isArray(v)&&Array.isArray(v[0])?v.map(g):g(v)}
  o.stoneT=[1,1,1];const up=(k,f)=>{if(Array.isArray(o[k]))o[k]=o[k].map(x=>x*f);else if(typeof o[k]==='number')o[k]*=f};up('edge',MONO_K.edge);up('dynRim',MONO_K.dynRim);up('rim',MONO_K.rim);
  const S=MONO_SKIES[name];if(S){const n=v2Num(S);for(const k in n)if(k!=='tint'&&k!=='aurora')o[k]=n[k];if(S.aurora)o.aurora=(m.aurora||0)*S.aurora;o.tint=S.tint}
  // the searchlights, and the far city's coloured windows
  if(neonLevel()>=3){const c=v2Num({c:MONO_NEON.hue[name]||MONO_NEON.hue.vesper}).c;o.beams=Math.max(m.beams||0,MONO_NEON.beams[name]||0);o.beamC=c.map((v,i)=>v*MONO_NEON.beam*.8+o.light[i]*o.lightK*.12);if(o.cool)o.cool=o.cool.map((v,i)=>v*(1-MONO_NEON.win)+c[i]*1.6*MONO_NEON.win)}
  o.road=o.road||null;const d=MONO.bleed;if(d>0){const q=v2Num(MONO_DEATH),L=(a,b)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*d):a+(b-a)*d;for(const k of['moonHi','moonLo','glow','glowK'])o[k]=L(o[k],q[k]);/* (28 Dec) times lightK, as the sky draws it when there's no road colour: without it the moonlight jumped in one frame as Sudden Death began, worst under the blood moon */o.road=L(o.road||v2Mul(o.light,o.lightK),q.road)}
  return o}
function monoFresh(L){L.fresh=true;L.bandKey='';L.gw=0}
function monoMoodTick(L){if(!L||!L.m)return L&&L.m;{const d=Math.round((typeof BLEED==='number'?BLEED:0)*400)/400;if(d!==MONO.bleed){MONO.bleed=d;L._mGrey=null}}const base=L.m===L._mGrey?L._mSrc:L.m;if(base!==L._mSrc){L._mSrc=base;L._mGrey=null}
  // the grey first, then what the shaders are told about it (28 Dec). The other way round, the shaders spent the whole of Sudden Death's fade believing the picture was in colour: that was the jump cut
  if(MONO.k>.5){if(!L._mGrey){L._mGrey=monoMood(base,L.name);L._mk=''}if(L.m!==L._mGrey){L.m=L._mGrey;monoFresh(L)}}
  else if(L.m!==base){L.m=base;monoFresh(L)}
  if((L.P||L.PL)&&LIT.gl){const g=MONO.k>.5&&L._mGrey,k=(g?1:0)+'|'+(g&&g.road?g.road.join():'');if(L._mk!==k){L._mk=k;monoFresh(L);for(const p of[L.P&&L.P.sky,L.P&&L.P.back,L.PL&&L.PL.sky])if(p){LIT.gl.useProgram(p.p);v2U(p,'uMK',g?1:0);v2U(p,'uNk',neonLevel()>0?1:0);v2U(p,'uGl',g?(g.road||v2Mul(g.light,g.lightK)):[0,0,0])}}}
  return L.m}

/* ---- a squad's glow: the same hue, all the way up, so against grey even the Hollow's pale green reads as green ---- */
const MONO_GLOW=[];
function monoGlow(tm){const T=TEAM[tm]||TEAM[0],c=T.rgb,key=c.join(),o=MONO_GLOW[tm];if(o&&o.key===key)return o;
  const a=Math.max(...c),b=Math.min(...c),d=(a-b)||1,lo=26,rgb=c.map(v=>a-b<20?v:Math.round(lo+Math.pow((v-b)/d,1.5)*(255-lo)));return MONO_GLOW[tm]={key,rgb,col:'rgb('+rgb.join()+')'}}
// a drawing's lit pixels in the squad's glow, keeping how bright each one was
function monoLit(img,tm,flat){let m=MONO.cache.get(img);if(!m||!m.glow){m=Object.assign(m||{},{glow:{}});MONO.cache.set(img,m)}const G=monoGlow(tm),k=tm+G.key+(flat?'f':'');if(m.glow[k])return m.glow[k];
  const o=monoCopy(img),g=o.getContext('2d',{willReadFrequently:true});if(flat){g.globalCompositeOperation='source-in';g.fillStyle=G.col;g.fillRect(0,0,o.width,o.height)}
  else{const im=g.getImageData(0,0,o.width,o.height),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=Math.min(1,Math.max(d[i],d[i+1],d[i+2])/235);d[i]=G.rgb[0]*l;d[i+1]=G.rgb[1]*l;d[i+2]=G.rgb[2]*l}g.putImageData(im,0,0)}
  return m.glow[k]=o}

/* ---- the lights: the world's go grey, the living keep theirs; a death leaves its colour; a big blast floods the frame ---- */
function monoTag(L,a){if(L&&L.length)for(let i=a;i<L.length;i++)if(L[i])L[i]._w=1}
// how many lights gatherLights lays down before the troopers': falls, water, fixtures, room lights (all the world's)
function monoHead(){let n=0;try{for(const f of NS.falls||[])if(!f.drip)n++;for(const b of NS.water||[]){if(b.dead||b.dry)continue;n++;if(b.roof>b.level-118)n++}for(const f of fixtures)if(f.alive)n++;n+=(NS.roomLights||[]).length}catch(e){n=0}return n}
function monoWashNow(){const a=time-MONO.wt;return a<0?0:MONO.wash[3]*Math.exp(-a/MONO_K.wash.fade)}
function monoLights(L){if(!Array.isArray(L))return L;
  const k=MONO.k*(1-MONO_K.reveal*MONO.reveal),n0=Math.min(monoHead(),L.length),e=L._e,B=MONO_K.blast;
  const WL=warmLevel()>0,nr=(NS.roomLights||[]).length,NF=k>0&&neonLevel()>=2?new Set(fixtures.filter(neonSign).map(f=>f.x+','+f.y)):null,NC=NF&&neonRgb();
  if(k>0)for(let i=0;i<L.length;i++){const l=L[i];if(!l)continue;
    if(NF&&i<n0&&NF.has(l.x+','+l.y)&&Object.values(NEON).includes(l.c)){const g=monoGreyC(l.c,1),w=MONO_NEON.wash*k;L[i]=Object.assign({},l,{c:g.map((v,j)=>v+(NC[j]-v)*w),i:l.i*(1+(MONO_NEON.lift-1)*k),r:l.r*(1+(MONO_NEON.reach-1)*k)});continue}
    // copies, so a light object some module keeps and pushes again is never changed twice
    // candles and lit rooms keep some of their warmth
    if(WL&&(l._w||i>=n0-nr&&i<n0)&&l.c[0]>l.c[2]*1.6&&l.c[1]>l.c[2]){L[i]=Object.assign({},l,{c:monoGreyC(l.c,k*(1-MONO_WARM.light)),i:l.i*(1-(1-MONO_K.lamp)*k)});continue}
    if(i<n0||l._w||e!==undefined&&i>=e)L[i]=Object.assign({},l,{c:monoGreyC(l.c,k),i:l.i*(1-(1-MONO_K.lamp)*k)});
    else if(l.r===46&&l.h===0&&TEAM.some(t=>t.rgb===l.c))L[i]=Object.assign({},l,{c:monoGlow(TEAM.findIndex(t=>t.rgb===l.c)).rgb,r:l.r*(1+(MONO_K.squad[0]-1)*k),i:l.i*(1+(MONO_K.squad[1]-1)*k)});
    else if(l.h>=.1)L[i]=Object.assign({},l,{r:l.r*(1+(B[0]-1)*k),i:l.i*(1+(B[1]-1)*k)});
    else if(l.c&&l.c[0]>l.c[2]*1.6&&!TEAM.some(t=>t.rgb===l.c))L[i]=Object.assign({},l,{c:monoGreyC(l.c,k*(1-MONO_K.fire))})}
  // deaths: watched from the troopers' alive flags, never written
  try{for(const t of troopers){const was=MONO.alive.get(t);if(was===true&&!t.alive)MONO.bleeds.push({x:t.x,y:t.y-12,c:(TEAM[t.team]&&TEAM[t.team].rgb)||[230,230,240],t0:time});MONO.alive.set(t,!!t.alive)}}catch(e){}
  const D=MONO_K.bleed;for(let j=MONO.bleeds.length-1;j>=0;j--){const b=MONO.bleeds[j],a=time-b.t0;if(a<0||a>D.dur){MONO.bleeds.splice(j,1);continue}
    if(MONO.k>0){const u=1-a/D.dur;L.push({x:b.x,y:b.y,r:D.r0+(D.r1-D.r0)*Math.min(1,a/.6),c:b.c,i:D.i*u*u*MONO.k,h:0})}}
  // a big blast: the first frame a flash is seen, if it's big enough, it sets the wash
  try{const Wk=MONO_K.wash;for(const f of flashes){if(MONO.seen.has(f))continue;MONO.seen.add(f);if(!(f.r>=Wk.min)||!f.c)continue;
    const s=Math.min(Wk.max,(f.r-Wk.min*.6)/220*Wk.k*(f.i||1));if(s>monoWashNow()){const m=Math.max(1,f.c[0],f.c[1],f.c[2]);MONO.wash=[f.c[0]/m,f.c[1]/m,f.c[2]/m,s];MONO.wt=time}}}catch(e){}
  return L}

/* ---- the shaders ---- */
function monoPatches(kind){
  if(kind==='scene')return[
    ['uniform vec3 CYA;','uniform vec3 CYA;uniform float uMono;uniform vec3 uMonoT,uMH,uRoad;uniform vec4 uMC;uniform vec4 uMG;\n'+
      'uniform vec3 uWk;\n'+
      // how warm: red to gold and saturated. Anything with more blue than green in it is on its way to pink, and that's a squad's
      'float WK(vec3 c){float m=max(c.r,.004);return smoothstep(uWk.y,uWk.z,(c.r-c.b)/m)*step(c.g*.98,c.r)*(1.-smoothstep(.20,.34,(c.b-c.g)/m));}\n'+
      'vec3 MN(vec3 c){return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*uMonoT,uMono);}\n'+
      'vec3 MG(vec3 c){return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*uMonoT,uMono*(1.-uWk.x*WK(c)));}\n'+
      'float MEm(vec3 c){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b));return smoothstep(.5,.8,a)*smoothstep(.18,.42,a-b);}\n'+
      'vec3 MK(vec3 c){return mix(MG(c),c,MEm(c));}\n',1],
    // the sky and the city behind are already grey from the mood; the one thing in each that keeps its colour comes straight through.
    // haze gathers just behind the battlefield's edges, so its dark walls always have something paler to stand against
    ['float e=blr(q),hw=uSump-q.y;','float e=blr(q),hw=uSump-q.y;if(uMono>0.&&A.a<.5){float hz=smoothstep(.0,.46,e);c=mix(c,max(c,uMH*uMH*1.6*.62+c*.55),hz*uMG.z*uMono);}'],
    ['if(P>.5)c=stone*uStT*(base+lit)+add+air*.3;','if(P>.5)c=stone*uStT*(base+lit)+add+air*.3;if(P>.5&&uMono>0.){float ml=dot(c,vec3(.3,.59,.11));c+=stone*uMG.w*uMono*(1.-smoothstep(0.,.12,ml));ml=dot(c,vec3(.3,.59,.11));c*=mix(1.,mix(uMC.x,uMC.y,smoothstep(uMC.z,uMC.w,ml)),uMono);}'],
    ['c+=MOONC*uWat.y*2.6','c+=mix(MOONC,uRoad,uMono)*uWat.y*2.6'],
    // stone: grey albedo, so only light colours it. Graffiti and lit windows are the world's: grey, a little dimmer
    ['float up=clamp(-N.y,0.,1.),dn=clamp(N.y,0.,1.);','stone=MG(stone);float up=clamp(-N.y,0.,1.),dn=clamp(N.y,0.,1.);'],
    ['add+=g.rgb*g.a*','add+=g.rgb*mix(1.,.62,uMono)*g.a*'],// (30 Dec, Jarred: "the graffiti should probably be in colour too") paint keeps its squad's colour
    ['add+=ec*em.a*1.7*(1.-uNave)','add+=MN(ec)*mix(1.,.8,uMono)*em.a*1.7*(1.-uNave)'],
    ['stone=mix(vec3(.11,.1,.13),g.rgb,.5)*(.5+.6*tn);','stone=MG(mix(vec3(.11,.1,.13),g.rgb,.5)*(.5+.6*tn));'],
    ['base=vec3(.06,.085,.13)+MOONC*','base=MG(vec3(.06,.085,.13))+MOONC*'],
    // the back wall, and the Nave's far wall and glass. The glass goes to grey leading and pale panes, and takes the colour of whatever light falls near it
    ['vec3 bc=mix(bw.rgb*','vec3 bc=mix(MG(bw.rgb)*'],
    ['c=mix(c,bc,min(1.,bw.a/', 'bc+=uMono*(.075+.055*ba)*uMH;c=mix(c,bc,min(1.,bw.a/'],
    ['vec3 nl=vec3(.26,.35,.53)','vec3 nl=MG(vec3(.26,.35,.53))'],
    ['vec3 gl=v.rgb*v.rgb*(1.7+.12*sin(uTime*.5+w.x*.013+w.y*.007));na+=v.a>.993?gl:v.a>.5?v.rgb*nl:c;',
     'vec3 gl=MN(v.rgb*v.rgb)*(1.7+.12*sin(uTime*.5+w.x*.013+w.y*.007));gl+=flt*uMono*(.3+1.8*dot(gl,vec3(.333)));na+=v.a>.993?gl:v.a>.5?MG(v.rgb)*nl:c;'],
    // troopers, shots and props: grey bodies, but their bright saturated pixels (eyes, cores, tracers, flames) keep colour and burn a little hotter
    ['vec3 dc=mix(d.rgb*min(dl,vec3(1.5))*1.25,d.rgb*1.75,emi);','vec3 dc=mix(mix(MG(d.rgb),d.rgb,.75*uMono)*min(dl,vec3(1.5))*1.25,mix(d.rgb*1.75,max(mix(vec3(dot(d.rgb,vec3(.3,.59,.11))),d.rgb,uMG.x),0.)*uMG.y,uMono),emi);'],
    // their reflection in the black water keeps only the glowing parts' colour
    ['c=mix(c,dd.rgb*vec3(.25,.42,.6)','c=mix(c,MK(dd.rgb)*mix(vec3(.25,.42,.6),vec3(.42),uMono)']];
  if(kind==='sky')return[
    ['uniform vec4 uCl;','uniform float uMK;uniform vec3 uGl;uniform vec4 uCl;',1],
    ['c+=uLt*(glow*(1.-.45*dq)','c+=mix(uLt,uGl,uMK)*(glow*(1.-.45*dq)']];// the moon's own colour lies round it
  if(kind==='back')return[
    ['uniform vec4 uEx;','uniform vec4 uEx;uniform float uMK,uNk;uniform vec3 uGl;',1],
    ['c=mix(c,f.rgb,f.a);','{float fs=max(f.r,max(f.g,f.b))-min(f.r,min(f.g,f.b));c=mix(c,mix(f.rgb,vec3(dot(f.rgb,vec3(.3,.59,.11))),uMK*(1.-uNk*smoothstep(.2,.5,fs))),f.a);}'],// what flies in the far sky: grey, but the bolts of the war on the horizon keep their colour
    ['c+=uLt*uEx.y*step(.70','c+=mix(uLt,uGl,uMK)*uEx.y*step(.70']];
  if(kind==='final')return[
    ['uniform vec4 uGrd;','uniform vec4 uGrd;uniform vec4 uMW;',1],
    // a big blast: for a moment the grey takes its colour, the darks less than the lights
    ['c+=uLift*(1.-c);','c+=uLift*(1.-c);if(uMW.a>0.){float ml=dot(c,vec3(.3,.59,.11)),mc=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(c,ml*uMW.rgb*1.9,uMW.a*(1.-smoothstep(.05,.3,mc))*smoothstep(.015,.2,ml));}']];
  return[]}
// END monoPatches
function monoShader(kind,src){const P=monoPatches(kind);if(!P.length)return src;
  for(const p of P)if(p[2]&&!src.includes(p[0])){console.warn('mono: no place for the declarations in',kind,'so the',kind,'shader stays in colour');return src}
  for(const[a,b]of P){if(!src.includes(a)){console.warn('mono: patch missed',kind,a.slice(0,60));continue}src=src.replace(a,()=>b)}
  return src}
// END monoShader

/* ---- the wraps (see the top). Only function declarations are touched here. A wrap that throws reports once and lets the game go on ---- */
function monoOops(e){if(!MONO.oops){MONO.oops=1;console.warn('mono:',e)}}
if(typeof v2Shader==='function'){const f=v2Shader;v2Shader=function(kind,src){return monoShader(kind,f(kind,src))}}
for(const[n,k]of[['v2FsSky','sky'],['v2FsBack','back']])try{if(n==='v2FsSky'&&typeof v2FsSky==='function'){const f=v2FsSky;v2FsSky=()=>monoShader('sky',f())}if(n==='v2FsBack'&&typeof v2FsBack==='function'){const f=v2FsBack;v2FsBack=()=>monoShader('back',f())}}catch(e){monoOops(e)}
if(typeof v2SceneU==='function'){const f=v2SceneU;v2SceneU=function(S){f(S);try{const L=LIT.v2;MONO.reveal=Math.min(1,Math.max(0,(L&&L.fl0)||0));v2U(S,'uMono',MONO.k*(1-MONO_K.reveal*MONO.reveal));const m=L&&L.m,g=MONO_K;v2U(S,'uMonoT',m&&m.tint||g.tint);v2U(S,'uMH',m&&m.halo||[.4,.42,.45]);v2U(S,'uRoad',m&&m.road||v2Mul(m.light,m.lightK));v2U(S,'uMC',g.stone);{const w=warmLevel(),q=MONO_WARM;v2U(S,'uWk',[q.k[w],q.lo[w],q.hi[w]])}v2U(S,'uMG',[g.glow[0],g.glow[1],g.halo,g.deep[typeof ROCKS!=='undefined'&&ROCKS?1:0]])}catch(e){}}}
if(typeof v2FinalU==='function'){const f=v2FinalU;v2FinalU=function(F){f(F);try{const w=MONO.wash;v2U(F,'uMW',[w[0],w[1],w[2],monoWashNow()*MONO.k])}catch(e){}}}
if(typeof v2MoodTick==='function'){const f=v2MoodTick;v2MoodTick=function(L){const m=f(L);try{return monoMoodTick(L)}catch(e){monoOops(e);return m}}}
if(typeof gatherLights==='function'){const f=gatherLights;gatherLights=function(){const L=f();try{return monoLights(L)}catch(e){monoOops(e);return L}}}
if(typeof drawEmbers==='function'){const f=drawEmbers;drawEmbers=function(L){const r=f(L);if(Array.isArray(L))L._e=L.length;return r}}// every light after the embers is the kit's own window glow
if(typeof tagLights==='function'){const f=tagLights;tagLights=function(L){const a=L.length;f(L);monoTag(L,a)}}
if(typeof naveLights==='function'){const f=naveLights;naveLights=function(L){const a=L.length;f(L);monoTag(L,a)}}
if(typeof colLights==='function'){const f=colLights;colLights=function(L){const a=L.length;f(L);monoTag(L,a)}}
if(typeof dressLights==='function'){const f=dressLights;dressLights=function(L){const a=L.length;f(L);monoTag(L,a)}}
if(typeof setPiecesLights==='function'){const f=setPiecesLights;setPiecesLights=function(L){const a=L.length;f(L);monoTag(L,a)}}
if(typeof naveBake==='function'){const f=naveBake;naveBake=function(){const r=f.apply(this,arguments);try{if(MONO.k>.5&&NAVE.lm){const d=NAVE.lm,T=MONO_K.tint;for(let i=0;i<d.length;i+=4){const l=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i]=l*T[0];d[i+1]=l*T[1];d[i+2]=Math.min(255,l*T[2])}NAVE.lmC=null}}catch(e){}return r}}
if(typeof v2Var==='function'){const f=v2Var;v2Var=function(name,c,k){const st=document.documentElement.style;let m=null;
  try{f(name,monoPix(monoCopy(c),MONO_K.allGrey.includes(name)),k);m=st.getPropertyValue('--v2-'+name)}catch(e){}
  const r=f(name,c,k);if(m){MONO.vars[name]=[st.getPropertyValue('--v2-'+name),m];if(MONO.on)st.setProperty('--v2-'+name,m)}return r}}
if(typeof ftBuild==='function'){const f=ftBuild;ftBuild=function(){const r=f.apply(this,arguments);try{const S=FT.S;if(MONO.on&&S&&S.L&&!S._mono){S._mono=true;
  // the sky and the far city go all the way grey; the Citadel keeps its glass, and the black water keeps what the glass throws on it
  for(const k in S.L){const v=S.L[k],all=/^(sky|moon|far|cA|cB|mist)$/.test(k);if(Array.isArray(v))v.forEach(x=>monoPix(x,all));else monoPix(v,all)}
  if(Array.isArray(S.water))S.water.forEach(x=>monoPix(x))}}catch(e){monoOops(e)}return r}}
/* the world's lamps, signs, crosses and candles are drawn white-hot, so a gold cross on a wall can't be taken for a Halo Guard */
const MONO_LAMP=[250,252,255];
const neonSign=f=>!!f&&f.c!=='ice'&&MONO_NEON.kinds.includes(f.k);
if(typeof drawFixture==='function'){const f=drawFixture;drawFixture=function(x){if(MONO.k<.5||!x)return f(x);const k=x.c,o=NEON[k];NEON[k]=neonLevel()>=2&&neonSign(x)?neonRgb():MONO_LAMP;try{return f(x)}finally{NEON[k]=o}}}
function monoHot(c){const o=monoCopy(c),g=o.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,o.width,o.height),d=im.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const m=Math.max(d[i],d[i+1],d[i+2]),v=m>190?238+(m-190)*.26:m*.92;d[i]=d[i+1]=Math.min(255,v);d[i+2]=Math.min(255,v*1.02)}g.putImageData(im,0,0);return o}
/* a candle's flame: white at the heart, amber round it. Deeper than the Halo Guard's gold */
function monoAmber(c){const o=monoCopy(c),g=o.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,o.width,o.height),d=im.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const m=Math.max(d[i],d[i+1],d[i+2]),w=Math.max(0,(Math.min(d[i],d[i+1],d[i+2])-120)/135);d[i]=Math.min(255,m*1.05);d[i+1]=m*(.6+.34*w);d[i+2]=m*(.2+.62*w)}g.putImageData(im,0,0);return o}
function monoFlames(){const P=NAVE.spr;if(!P||!P.fl)return;if(!P._fl){P._fl=P.fl;P._flG=P.fl.map(warmLevel()>0?monoAmber:monoHot)}P.fl=MONO.k>.5?P._flG:P._fl}
if(typeof naveSprites==='function'){const f=naveSprites;naveSprites=function(){const r=f.apply(this,arguments);try{monoFlames()}catch(e){monoOops(e)}return r}}
/* a trooper's eyes, lamps and pack burn in the squad's glow, and so do the lights on whatever they're holding */
if(typeof labBake==='function'){const f=labBake;labBake=function(slot,fi,team){const b=f(slot,fi,team);if(!b||!b.emis||MONO.k<.5)return b;try{return b._mono||(b._mono=Object.assign({},b,{emis:monoLit(b.emis,team,true)}))}catch(e){monoOops(e);return b}}}
if(typeof labDraw==='function'){const f=labDraw;labDraw=function(a,...r){try{if(MONO.k>.5&&labInHand&&labDrawingTrooper&&a.frames){const tm=labDrawingTrooper.team;const k=tm+monoGlow(tm).key,M=a._mono||(a._mono={});// kept, because labDraw hangs its own darkened copies on each frame
  a=M[k]||(M[k]={doc:a.doc,frames:a.frames.map(x=>x&&x.emis?Object.assign({},x,{emis:monoLit(x.emis,tm)}):x)})}}catch(e){monoOops(e)}return f(a,...r)}}
/* no lit renderer (an old phone): everything the world has drawn so far goes grey in one pass, just before the troopers go on in their own colours */
if(typeof drawFalls==='function'){const f=drawFalls;drawFalls=function(){f.apply(this,arguments);if(LIT.on!==false&&LIT.ok||!MONO.on)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='saturation';ctx.globalAlpha=.92;ctx.fillStyle='#808080';ctx.fillRect(0,0,cv.width,cv.height);ctx.restore()}}
if(typeof colLamp==='function'){const f=colLamp;colLamp=function(){const q=f();if(MONO.k<.5||!q)return q;try{return q._hot||(q._hot=monoHot(q))}catch(e){monoOops(e);return q}}}
