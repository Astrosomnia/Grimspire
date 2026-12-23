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
  edge:1.4,dynRim:1.6,rim:1.25,                  // lifted in grey: stone edges, the rim on troopers, the city's rim, so value does what hue did
  pip:[170,.5],              // a skin or title pixel keeps its colour if its brightest channel is at least this and its saturation at least this
  allGrey:['fire']           // skin pieces that go fully grey (the Fire button only lights up when it's used)
};
const MONO={on:true,k:1,reveal:0,wash:[1,1,1,0],wt:-1e9,bleeds:[],alive:new WeakMap(),seen:new WeakSet(),cache:new WeakMap(),vars:{},flat:null};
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
  try{FT.stale=true}catch(e){}try{NAVE.lmDirty=true}catch(e){}try{LITE.key=''}catch(e){}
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
  o.stoneT=[1,1,1];const up=(k,f)=>{if(Array.isArray(o[k]))o[k]=o[k].map(x=>x*f);else if(typeof o[k]==='number')o[k]*=f};up('edge',MONO_K.edge);up('dynRim',MONO_K.dynRim);up('rim',MONO_K.rim);return o}
function monoFresh(L){L.fresh=true;L.bandKey='';L.gw=0;try{if(LITE.L===L)LITE.key=''}catch(e){}}
function monoMoodTick(L){if(!L||!L.m)return L&&L.m;const base=L.m===L._mGrey?L._mSrc:L.m;if(base!==L._mSrc){L._mSrc=base;L._mGrey=null}
  if(MONO.k>.5){if(!L._mGrey)L._mGrey=monoMood(base,L.name);if(L.m!==L._mGrey){L.m=L._mGrey;monoFresh(L)}}
  else if(L.m!==base){L.m=base;monoFresh(L)}
  return L.m}

/* ---- the lights: the world's go grey, the living keep theirs; a death leaves its colour; a big blast floods the frame ---- */
function monoTag(L,a){if(L&&L.length)for(let i=a;i<L.length;i++)if(L[i])L[i]._w=1}
// how many lights gatherLights lays down before the troopers': falls, water, fixtures, room lights (all the world's)
function monoHead(){let n=0;try{for(const f of NS.falls||[])if(!f.drip)n++;for(const b of NS.water||[]){if(b.dead||b.dry)continue;n++;if(b.roof>b.level-118)n++}for(const f of fixtures)if(f.alive)n++;n+=(NS.roomLights||[]).length}catch(e){n=0}return n}
function monoWashNow(){const a=time-MONO.wt;return a<0?0:MONO.wash[3]*Math.exp(-a/MONO_K.wash.fade)}
function monoLights(L){if(!Array.isArray(L))return L;
  try{if(LIT.on===false&&MONO.flat!==MONO.on){MONO.flat=MONO.on;cv.style.filter=MONO.on?'saturate(.12)':''}}catch(e){}// no lit renderer: the plain canvas, nearly grey
  const k=MONO.k*(1-MONO_K.reveal*MONO.reveal),n0=Math.min(monoHead(),L.length),e=L._e,B=MONO_K.blast;
  if(k>0)for(let i=0;i<L.length;i++){const l=L[i];if(!l)continue;
    // copies, so a light object some module keeps and pushes again is never changed twice
    if(i<n0||l._w||e!==undefined&&i>=e)L[i]=Object.assign({},l,{c:monoGreyC(l.c,k),i:l.i*(1-(1-MONO_K.lamp)*k)});
    else if(l.h>=.1)L[i]=Object.assign({},l,{r:l.r*(1+(B[0]-1)*k),i:l.i*(1+(B[1]-1)*k)})}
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
    ['uniform vec3 CYA;','uniform vec3 CYA;uniform float uMono;uniform vec3 uMonoT;\n'+
      'vec3 MG(vec3 c){return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*uMonoT,uMono);}\n'+
      'float MEm(vec3 c){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b));return smoothstep(.5,.8,a)*smoothstep(.18,.42,a-b);}\n'+
      'vec3 MK(vec3 c){return mix(MG(c),c,MEm(c));}\n',1],
    // the sky, the city behind and the far water (already grey from the mood; this catches the game's own skyline canvas)
    ['return b.rgb*b.rgb*1.6+CYA','return MG(b.rgb*b.rgb*1.6)+CYA'],
    // stone: grey albedo, so only light colours it. Graffiti and lit windows are the world's: grey, a little dimmer
    ['float up=clamp(-N.y,0.,1.),dn=clamp(N.y,0.,1.);','stone=MG(stone);float up=clamp(-N.y,0.,1.),dn=clamp(N.y,0.,1.);'],
    ['add+=g.rgb*g.a*','add+=MG(g.rgb)*mix(1.,.55,uMono)*g.a*'],
    ['add+=ec*em.a*1.7*(1.-uNave)','add+=MG(ec)*mix(1.,.8,uMono)*em.a*1.7*(1.-uNave)'],
    ['stone=mix(vec3(.11,.1,.13),g.rgb,.5)*(.5+.6*tn);','stone=MG(mix(vec3(.11,.1,.13),g.rgb,.5)*(.5+.6*tn));'],
    ['base=vec3(.06,.085,.13)+MOONC*','base=MG(vec3(.06,.085,.13))+MOONC*'],
    // the back wall, and the Nave's far wall and glass. The glass goes to grey leading and pale panes, and takes the colour of whatever light falls near it
    ['vec3 bc=mix(bw.rgb*','vec3 bc=mix(MG(bw.rgb)*'],
    ['vec3 nl=vec3(.26,.35,.53)','vec3 nl=MG(vec3(.26,.35,.53))'],
    ['vec3 gl=v.rgb*v.rgb*(1.7+.12*sin(uTime*.5+w.x*.013+w.y*.007));na+=v.a>.993?gl:v.a>.5?v.rgb*nl:c;',
     'vec3 gl=MG(v.rgb*v.rgb)*(1.7+.12*sin(uTime*.5+w.x*.013+w.y*.007));gl+=flt*uMono*(.3+1.8*dot(gl,vec3(.333)));na+=v.a>.993?gl:v.a>.5?MG(v.rgb)*nl:c;'],
    // troopers, shots and props: grey bodies, but their bright saturated pixels (eyes, cores, tracers, flames) keep colour and burn a little hotter
    ['vec3 dc=mix(d.rgb*min(dl,vec3(1.5))*1.25,d.rgb*1.75,emi);','vec3 dc=mix(MG(d.rgb)*min(dl,vec3(1.5))*1.25,d.rgb*1.75*(1.+.2*uMono),emi);'],
    // their reflection in the black water keeps only the glowing parts' colour
    ['c=mix(c,dd.rgb*vec3(.25,.42,.6)','c=mix(c,MK(dd.rgb)*mix(vec3(.25,.42,.6),vec3(.42),uMono)']];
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
if(typeof v2SceneU==='function'){const f=v2SceneU;v2SceneU=function(S){f(S);try{const L=LIT.v2;MONO.reveal=Math.min(1,Math.max(0,(L&&L.fl0)||0));v2U(S,'uMono',MONO.k*(1-MONO_K.reveal*MONO.reveal));v2U(S,'uMonoT',MONO_K.tint)}catch(e){}}}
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
  for(const k in S.L){const v=S.L[k];if(Array.isArray(v))v.forEach(x=>monoPix(x));else monoPix(v)}}}catch(e){}return r}}
