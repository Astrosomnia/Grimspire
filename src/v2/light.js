/* ==== light, sky and weather ====
   Every battle is a different night. A mood (V2_MOODS) sets the sky, moon, haze, weather, the colour and direction of the
   moonlight on the stone, the water and the final grade. Draw only: it hashes the battle's seed and never touches the sim.
     #mood=storm in the address, or V2.mood='storm' at any time, forces one; null goes back to the roll. V2.moodNow is the one in play.
   How a frame is built (lit look only; #classic and #pixel keep the old sky):
     sky      small, one texel per 2-3 px, redrawn about 12 times a second: gradient, stars, aurora, moon, cloud
     backdrop screen size, redrawn when the camera moves or every third frame: sky + lightning + the SKY plates + haze and far water
     scene    the engine's own shader, patched below to read the backdrop and the mood
     shafts   an eighth size: moonlight through gaps in the cloud and the spires, added in the final pass (V2.quality 0 only)
   It replaces the 2D canvas skyline (about ten full-screen blended fills and one full-screen upload a frame). */

/* Colours are what you'd pick in a paint program; the final pass lifts mid tones a little. Per-band lists run far, middle, near. */
const V2_MOODS={
  vesper:{name:'Vesper',
    sky:['#03050c','#0b1527','#29425f'],skyK:[.4,.95],glow:'#233e5a',glowK:.45,
    moon:{x:.3,y:.17,r:.098,k:1.1},moonHi:'#f2f6ff',moonLo:'#8196bd',corona:[.6,.15,.035],
    cloud:{cover:.47,dens:.86,speed:.006,scale:.8,low:.12},cloudD:'#0a1120',cloudL:'#93a9cc',stars:.35,aurora:0,
    stone:['#34506f','#1d2f4a','#0c1224'],mist:['#53809f','#2c5170','#182c48'],fog:[.8,.7,.6],mistA:[.5,.46,.36],mistH:110,sea:'#0a1526',rim:.5,win:[.5,.8,1.1],warm:'#ff2e88',cool:'#25d8ee',fires:0,beams:.55,billow:0,
    stoneT:[1,1,1],light:'#94adda',lightK:1,amb:'#121a28',amb2:'#08050a',edge:'#2b3045',sump:'#149eb8',sumpK:1,dyn:'#47526b',dynRim:'#2a3040',
    water:'#02040a',waterT:'#d1f0ff',rough:1,lane:.34,rings:.55,waterMist:'#2c5570',waterMistA:.3,
    shaft:.2,gain:'#ffffff',gainK:1,lift:'#000204',sat:.98,con:1.06,vig:1.0,flash:0,
    fall:{kind:'rain',n:110,len:15,a:.15,col:'#96aad2',fast:1,splash:2}},
  storm:{name:'Storm',
    sky:['#040609','#0f1820','#2b3e4a'],skyK:[.34,.9],glow:'#1d3440',glowK:.4,
    moon:{x:.34,y:.17,r:.08,k:1},moonHi:'#cfe0e6',moonLo:'#71858f',corona:[.5,.22,.02],
    cloud:{cover:.9,dens:1,speed:.03,scale:.62,low:.5},cloudD:'#070b10',cloudL:'#6f8a96',stars:0,aurora:0,
    stone:['#3a505c','#20303c','#0d141d'],mist:['#56727e','#2f4a58','#172a37'],fog:[.84,.74,.66],mistA:[.62,.55,.4],mistH:170,sea:'#0a151d',rim:.3,win:[.35,.7,1],warm:'#ff3a7a',cool:'#25d8ee',fires:0,beams:.8,billow:0,
    stoneT:[.92,1,1],light:'#8fb2bf',lightK:.8,amb:'#0f1a21',amb2:'#05060a',edge:'#28353d',sump:'#0f8f9f',sumpK:.85,dyn:'#44545f',dynRim:'#2c3a42',
    water:'#010507',waterT:'#c4e6ea',rough:2.1,lane:.16,rings:1,waterMist:'#33505c',waterMistA:.42,
    shaft:.16,gain:'#f4fbff',gainK:.98,lift:'#000305',sat:.9,con:1.1,vig:1.2,flash:1,
    fall:{kind:'rain',n:290,len:27,a:.27,col:'#a4bfca',fast:1.7,splash:6,slant:1}},
  ashfall:{name:'Ashfall',
    sky:['#040304','#100a0a','#5e3416'],skyK:[.27,.75],glow:'#6e340e',glowK:.8,
    moon:{x:.27,y:.15,r:.075,k:1},moonHi:'#d9a878',moonLo:'#8a5c40',corona:[.3,.12,0],
    cloud:{cover:.63,dens:.94,speed:.008,scale:.7,low:.34},cloudD:'#0a0708',cloudL:'#6a4430',stars:0,aurora:0,
    stone:['#5c4030','#2e211f','#120e14'],mist:['#7c4d24','#46291b','#1f1716'],fog:[.84,.76,.66],mistA:[.6,.5,.38],mistH:150,sea:'#160f10',rim:.26,win:[1,1.2,1.3],warm:'#ff8a2a',cool:'#ff5a20',fires:1,beams:0,billow:0,
    stoneT:[1.1,.97,.84],light:'#b59a86',lightK:.72,amb:'#17171d',amb2:'#0b0708',edge:'#38302e',sump:'#1a7484',sumpK:.6,dyn:'#565056',dynRim:'#4a3626',
    water:'#040304',waterT:'#f0dccb',rough:.8,lane:.2,rings:0,waterMist:'#4a3428',waterMistA:.3,
    shaft:.1,gain:'#fff8f0',gainK:1,lift:'#020101',sat:.95,con:1.08,vig:1.15,flash:0,
    fall:{kind:'ash',n:110,a:1,splash:0}},
  choirlight:{name:'Choirlight',
    sky:['#01030a','#030d19','#0c2937'],skyK:[.3,.9],glow:'#11434c',glowK:.35,
    moon:{x:.28,y:.16,r:.07,k:1.15},moonHi:'#eefaff',moonLo:'#8fb0c0',corona:[.6,.12,.05],
    cloud:{cover:.2,dens:.5,speed:.003,scale:.7,low:.04},cloudD:'#061019',cloudL:'#5f98a4',stars:1,aurora:1,
    stone:['#1d3e50','#10243a','#070e1e'],mist:['#2f7078','#174352','#0c2032'],fog:[.8,.72,.64],mistA:[.4,.3,.2],mistH:70,sea:'#061523',rim:.85,win:[.7,1,1.2],warm:'#ff2e88',cool:'#3ff3ff',fires:0,beams:0,billow:0,
    stoneT:[.9,1.03,1.05],light:'#a4d2e0',lightK:1.05,amb:'#0d1b25',amb2:'#04060c',edge:'#24383f',sump:'#17b8b8',sumpK:1,dyn:'#43586a',dynRim:'#264048',
    water:'#01050b',waterT:'#e4fcff',rough:.22,lane:.5,rings:0,waterMist:'#2a7078',waterMistA:.16,
    shaft:.1,gain:'#f8ffff',gainK:1.04,lift:'#000205',sat:1.03,con:1.08,vig:1.0,flash:0,
    fall:{kind:'none',n:0,splash:0}},
  bloodmoon:{name:'Blood moon',
    sky:['#060102','#1c0305','#4e0d0c'],skyK:[.42,1],glow:'#5e120a',glowK:.6,
    moon:{x:.32,y:.24,r:.2,k:1.15},moonHi:'#ff6a42',moonLo:'#a3221a',corona:[.42,.13,.015],
    cloud:{cover:.42,dens:.92,speed:.005,scale:.8,low:.16},cloudD:'#0a0103',cloudL:'#8e2416',stars:.12,aurora:0,
    stone:['#350a0d','#160508','#060306'],mist:['#701812','#380b0c','#160608'],fog:[.88,.82,.76],mistA:[.5,.42,.3],mistH:120,sea:'#120405',rim:.35,win:[.5,.7,.9],warm:'#ff4a2a',cool:'#25d8ee',fires:0,beams:0,billow:0,
    stoneT:[1.08,.92,.92],light:'#e06a50',lightK:.92,amb:'#141620',amb2:'#0a0507',edge:'#3a2a2e',sump:'#12869a',sumpK:.8,dyn:'#4e4c5a',dynRim:'#5a2a22',
    water:'#040102',waterT:'#ffd9d0',rough:.7,lane:.5,rings:0,waterMist:'#4a1614',waterMistA:.24,
    shaft:.2,gain:'#fff6f2',gainK:1,lift:'#020001',sat:.98,con:1.08,vig:1.1,flash:0,
    fall:{kind:'ash',n:22,a:.5,splash:0}},
  abovecloud:{name:'Above the cloud',
    sky:['#020613','#0a1936','#2c4676'],skyK:[.4,1.05],glow:'#33486e',glowK:.4,
    moon:{x:.33,y:.27,r:.27,k:1.3},moonHi:'#fbf6e8',moonLo:'#b9bccb',corona:[.34,.10,.02],
    cloud:{cover:.06,dens:.4,speed:.004,scale:.8,low:.1},cloudD:'#101d3c',cloudL:'#d8c9a4',stars:.9,aurora:0,
    stone:['#3d5684','#24386a','#101a3a'],mist:['#3f5684','#2c4270','#1c2e56'],fog:[.8,.7,.62],mistA:[.4,.4,.4],mistH:60,sea:'#1a2a4c',rim:1,win:[.4,.7,1],warm:'#ff2e88',cool:'#25d8ee',fires:0,beams:0,billow:1,
    stoneT:[1.06,1,.92],light:'#ffd98c',lightK:1.12,amb:'#141d33',amb2:'#07060e',edge:'#443c34',sump:'#2a7fae',sumpK:.55,dyn:'#4c5674',dynRim:'#6a5630',
    water:'#02050e',waterT:'#dfeaff',rough:.6,lane:.5,rings:0,waterMist:'#5f7096',waterMistA:.62,
    shaft:.18,gain:'#fffdf8',gainK:1.02,lift:'#000206',sat:1,con:1.05,vig:.9,flash:0,
    fall:{kind:'mote',n:26,a:.7,splash:0}}
};
/* Sudden death pours in over whichever sky you had (BLEED 0..1). Over a blood moon it's an eclipse instead, so the change still shows. */
const V2_BLEEDS={
  bleed:{sky:['#0a0103','#26050a','#5a0e14'],glow:'#7a1614',glowK:.7,moonHi:'#ff5c3c',moonLo:'#a01c18',corona:[.6,.2,.03],cloudD:'#0c0104',cloudL:'#9c2420',stars:0,aurora:0,
    stone:['#641a26','#340e1c','#120a18'],mist:['#8c1e24','#58101c','#2a0a18'],sea:'#14040a',warm:'#ff5a3a',light:'#ff5a40',lightK:1.05,edge:'#46262a',dynRim:'#6a2a26',waterT:'#ffd4cc',waterMist:'#50141c',lift:'#030001',stoneT:[1.06,.92,.94],lane:.5,shaft:.2},
  eclipse:{sky:['#010000','#060102','#3c0a08'],skyK:[.14,.45],glow:'#7a1c0c',glowK:.9,moonHi:'#160304',moonLo:'#040001',corona:[1.5,.16,.06],cloudD:'#030001',cloudL:'#a02c14',stars:.8,aurora:0,
    stone:['#2c0808','#0e0304','#030102'],mist:['#6a180e','#30090a','#100405'],sea:'#080102',light:'#ff8a54',lightK:.7,edge:'#36282a',dynRim:'#7a3e26',waterMist:'#3a100c',lane:.6,shaft:.22}
};
const V2_FLOORS=[['vesper'],['storm','ashfall'],['choirlight'],['bloodmoon'],['abovecloud']];// the Ascent: dusk at the water, weather, omens, out above it all

/* ---- which night is it ---- */
function v2MoodForced(){const m=location.hash.match(/(?:^#|&)mood=([a-z ]+)/i);const a=(m&&m[1].toLowerCase())||V2.mood;return a&&V2_MOODS[a]?a:null}
function v2MoodRoll(){const sd=(S.seed|0)||1;
  if(S.phase==='title'||S.seed===undefined||S.train)return'vesper';
  if(S.cfg&&S.cfg.gaunt&&typeof GT!=='undefined'&&GT){const F=V2_FLOORS[clamp((GT.floor|0)-1,0,V2_FLOORS.length-1)];return F[v2h(sd,GT.floor,7)*F.length|0]}
  const pool=['vesper','vesper','storm','ashfall','choirlight','choirlight','bloodmoon','abovecloud'];return pool[v2h(sd,3,11)*pool.length|0]}
// flat numbers for the shaders: colours to 0..1, lists of numbers as they are
function v2Num(o){const r={},f=v=>typeof v==='string'&&v[0]==='#'?v2rgb(v).map(x=>x/255):Array.isArray(v)?v.map(f):v;for(const k in o)if(k!=='name'&&k!=='fall')r[k]=o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?v2Num(o[k]):f(o[k]);return r}
function v2Lerp(a,b,k){if(typeof a==='number')return a+(b-a)*k;if(Array.isArray(a))return a.map((v,i)=>v2Lerp(v,b[i],k));const r={};for(const q in a)r[q]=v2Lerp(a[q],b[q],k);return r}
// the mood in play, re-read once a frame: works out the moon's place, the light's direction and the bleed
function v2MoodTick(L){
  const key=(S.seed|0)+'|'+(genTerrain.n|0)+'|'+(S.phase==='title');
  if(L.key!==key){L.key=key;L.roll=v2MoodRoll();const sd=(S.seed|0)||1;
    L.side=S.phase!=='title'&&v2h(sd,5,3)<.5?-1:1;L.jx=(v2h(sd,9,1)-.5)*.07;L.tilt=(v2h(sd,2,8)-.5)*1.3;L.sd=(v2h(sd,4,4)*1e6)|0;L.bandKey=''}
  const name=v2MoodForced()||L.roll;
  if(L.name!==name){L.name=V2.moodNow=name;const m=V2_MOODS[name];L.base=v2Num(m);L.over=v2Num(Object.assign({},m,name==='bloodmoon'?V2_BLEEDS.eclipse:V2_BLEEDS.bleed));L.fall=m.fall;L.k=-1}
  if(L.k!==BLEED||L.sideK!==L.side){L.k=BLEED;L.sideK=L.side;const m=L.m=BLEED>.001?v2Lerp(L.base,L.over,BLEED):L.base;L.fresh=true;
    let mx=m.moon.x+L.jx;if(L.side<0)mx=1-mx;L.mx=mx;
    // the light comes from where the moon hangs, seen from the middle of the fight
    const dx=(mx-.5)*1.25,dy=-(.72-Math.min(m.moon.y,.2)),n=Math.hypot(dx,dy),ml=[dx/n,dy/n];
    if(!L.ml||Math.abs(ml[0]-L.ml[0])>.004){L.ml=ml;L.mlNew=true}}
  return L.m}

/* ---- shaders ---- */
function v2Glsl(){return`#version 300 es
precision highp float;precision highp sampler2D;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 enc(vec3 c){return sqrt(clamp(c/1.6,0.,1.));}
vec3 dec(vec3 c){return c*c*1.6;}
`}
// the sky, on its own coarse grid. Alpha is how much of the moon's light gets through the cloud there.
function v2FsSky(){return v2Glsl()+`
uniform sampler2D uN;uniform vec2 uR,uP;uniform float uT,uHy,uTilt;
uniform vec3 uS0,uS1,uS2,uGlow;uniform vec4 uSk;uniform vec4 uMoon;uniform vec3 uHi,uLo,uCor,uLt;
uniform vec4 uCl;uniform vec4 uCx;uniform vec3 uCD,uCL;
out vec4 o;
vec4 N(vec2 p){return texture(uN,p);}
// long banks built from flattened rounds, so their edges heap up like cloud; x is the shape, y the soft mass the light is worked out from
vec2 cloud(vec2 a){vec2 k=vec2(.24,.80)*uCl.w;float t=uT*uCl.z;float m=N(a*k+vec2(t,.13)).r;
  float b=N(a*vec2(.55,1.75)*uCl.w+vec2(t*1.25,.4)).b,b2=N(a*vec2(1.5,4.2)*uCl.w+vec2(t*1.6,.7)).b;return vec2(m*.62+b*.26+b2*.10+.02,m*.7+b*.3);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);vec2 a=p/uR.y,cq=p/min(uR.y,400.);float h=(uHy-p.y)/uR.y;
  vec3 c=mix(uS2,uS1,smoothstep(0.,1.,clamp(h/uSk.x,0.,1.)));c=mix(c,uS0,smoothstep(0.,1.,clamp((h-uSk.x*.45)/uSk.y,0.,1.)));
  float gx=(p.x-uMoon.x)/uR.y;c+=uGlow*uSk.z*exp(-max(h,0.)/.13)*exp(-gx*gx/.5);
  vec2 q=(p-uMoon.xy)/uMoon.z;float r=length(q);
  // stars: one texel each, a few with a small cross; they fade toward the horizon and by the moon
  if(uCx.x>0.){vec2 cs=vec2(13.),id=floor(p/cs),f=floor(p-id*cs);vec2 at=floor(vec2(h1(id+.7),h1(id*1.7+3.1))*11.)+1.;float b=h1(id+9.3);vec2 d=abs(f-at);
    float big=step(.955,b),s=step(d.x+d.y,.1)+big*step(d.x+d.y,1.1)*.45;s*=step(.52,b)*(.35+.65*fract(b*37.));
    s*=.88+.12*sin(uT*.8+b*90.);c+=vec3(.72,.84,1.)*s*uCx.x*smoothstep(.1,.55,h)*smoothstep(1.1,2.6,r);}
  // aurora: two thin curtains hung behind the spires, bright along the hem, fading upward in slow vertical folds
  if(uCx.y>0.){for(int i=0;i<2;i++){float fi=float(i),x=a.x+fi*.37;
      float hem=.07+fi*.12+.045*sin(x*2.6+uT*.045+fi*2.1)+.02*sin(x*6.7-uT*.06+fi)+.05*(N(vec2(x*.21,.3+fi*.21)).r-.5);
      float u=h-hem;float fold=N(vec2(x*.55+uT*.004+u*.05,.17+fi*.4)).r*.5+N(vec2(x*1.9-uT*.006+u*.08,.7)).g*.5;fold=smoothstep(.34,.70,fold);
      float I=smoothstep(-.012,.008,u)*exp(-max(u,0.)*(17.-fi*4.))*(.06+1.15*fold*fold);I=floor(I*8.+.5)/8.;
      c+=mix(vec3(.10,.62,.52),vec3(.08,.30,.55),smoothstep(0.,.14,u))*I*uCx.y*(.55-.2*fi);}}
  // the moon: five flat tones, a crisp edge, the real seas laid out roughly where they are
  float moonIn=step(r,1.);
  if(r<1.){float cs=cos(uTilt),sn=sin(uTilt);vec2 u=vec2(cs*q.x+sn*q.y,sn*q.x-cs*q.y);
    vec2 wp=(N(u*.17+.4).rg-.5)*.42+(N(u*.6+.1).gr-.5)*.10;vec2 e=u+wp;float m=-1.;
    vec2 dd;`+[[-.28,.50,.35,.31],[.26,.46,.21,.20],[.47,.13,.27,.20],[.80,.29,.10,.14],[.74,-.10,.15,.23],[.52,-.27,.12,.11],[-.70,.20,.25,.46],[-.30,-.10,.30,.17],[-.24,-.36,.25,.17],[-.57,-.42,.14,.14]].map(q=>{const f=v=>v.toFixed(3);return`dd=(e-vec2(${f(q[0])},${f(q[1])}))/vec2(${f(q[2])},${f(q[3])});m=max(m,1.-dot(dd,dd));`}).join('')+`
    float tone=3.;tone-=step(0.,m)+step(.5,m);
    vec2 ty=u-vec2(-.13,-.68);float tr=length(ty),ta=atan(ty.y,ty.x);tone+=step(tr,.075);tone+=step(.74,N(vec2(ta*.42,.2)).g)*step(tr,.44)*step(.1,tr)*step(m,-.05);
    tone+=step(length(u-vec2(-.33,.16)),.055)+step(length(u-vec2(-.66,.40)),.04);
    tone-=step(.72,N(u*.42+.77).g)*step(m,-.1);tone-=step(.945,r);tone=clamp(tone,0.,4.);
    c=mix(uLo,uHi,tone/4.)*(.9+.32*tone/4.)*uMoon.w;}
  float glow=r<1.?0.:uCor.x*exp(-(r-1.)*7.)+uCor.y*exp(-(r-1.)*2.3*uCx.w);float gIn=r<1.?(uCor.x+uCor.y)*dot(uHi,vec3(.333)):0.;
  float ga=(r-1.75)*6.,gb=(r-2.6)*4.5;glow+=uCor.z*(exp(-ga*ga)+.55*exp(-gb*gb));/* not pow(): of a negative it's undefined, and some phones answer with nothing at all */
  // The same broken halo as the title. Twelve lead joints, obscured by the clouds.
  if(r>1.04&&r<1.48){
    float a=atan(q.y,q.x)*1.9098593;
    float joint=abs(fract(a+.5)-.5)*.64;
    float arc=step(abs(r-1.21)*uMoon.z,.56)*step(.044,joint);
    float inner=step(abs(r-1.13)*uMoon.z,.43)*step(joint,.32);
    float gem=abs(r-1.21)+joint;
    float ray=step(joint*uMoon.z,.56)*step(1.18,r)*step(r,1.30+.14*step(.95,cos(a*1.5708)));
    float lead=max(arc*.52,max(inner*.31,ray*.65));
    c=mix(c,uHi,lead);c=mix(c,uHi,step(gem,.067)*(.87-.54*step(gem,.033)));
  }
  // cloud: flat tones, bright where it's thin or turned toward the moon
  vec2 ca=cq+uP,cn=cloud(ca);float br=N(cq*vec2(.8,9.)+.3).g-.5+(N(cq*vec2(2.6,17.)+.1).r-.5)*.6;float n=cn.x+br*.024,low=uCx.z*smoothstep(.55,.0,h);
  float cov=1.-uCl.x-low;float d=clamp((n-cov*.62-.14)/.055,0.,1.),deep=clamp((n-cov*.62-.14)/.26,0.,1.);
  vec2 tm=(uMoon.xy-p)/uR.y;float td=length(tm);tm/=max(td,.001);float n2=cloud(ca+tm*.05).y;
  float prox=exp(-max(r-.6,0.)*uCx.w);float edge=clamp((cn.y-n2)*4.5+.08,0.,1.);
  float lit=(edge*.6+(1.-deep)*(1.-deep)*.8)*prox+edge*.16+(1.-deep)*.07;lit=floor(lit*6.+.5+br*.8)/6.;float dq=d;
  vec3 cc=mix(uCD,uCL,clamp(lit,0.,1.));float ca1=dq*uCl.y*mix(1.,.84,moonIn);
  c=mix(c,cc,ca1);c+=uLt*(glow*(1.-.45*dq)+gIn*ca1*.75);
  o=vec4(enc(c),1.-ca1*.92);
}`}
// the backdrop: sky, lightning, the three bands of the city with their haze and water. Alpha is open sky (for the shafts and the glow over the water).
function v2FsBack(){return v2Glsl()+`
uniform sampler2D uSky,uN,uB0,uB1,uB2,uFx;uniform vec2 uRes,uCam,uMx;uniform float uScale,uT,uSt,uFxOn,uCx;
uniform vec4 uBd[3];uniform vec4 uBk[3];uniform vec3 uStone[3],uMist[3];uniform vec4 uBeam[2];
uniform sampler2D uSolid;uniform vec2 WH;uniform vec3 uSea,uLt,uWarm,uCool,uCS,uCLt,uFlC,uHz;uniform vec4 uMi;uniform vec4 uFl;uniform vec4 uEx;uniform vec3 uBmC;
out vec4 o;
vec4 N(vec2 p){return textureLod(uN,p,0.);}
vec4 plate(sampler2D t,vec2 px,float H,float ppt){vec2 ip=floor(px),f=px-ip;f=clamp((f-.5)*max(ppt,1.)+.5,0.,1.);vec2 ts=vec2(textureSize(t,0));
  return textureLod(t,(ip+f)/ts,max(0.,-log2(ppt)));}
void band(inout vec3 c,inout float open,sampler2D t,int i,vec2 w,vec2 sp){
  float fi=float(i);vec4 B=uBd[i],K=uBk[i];float v=w.y-B.x,X=w.x-uCx*(1.-B.y);
  // light lying on the water behind this band
  c+=uMist[i]*K.w*smoothstep(-240.,-40.,v)*(1.-smoothstep(-40.,40.,v));
  float wt=smoothstep(-3.,26.,v);if(v>-3.){vec3 far=mix(uMist[i]*.5,uSea,smoothstep(0.,34.,v));c=mix(c,far,wt);open=mix(open,.25,wt);}
  float up=v<0.?v:-v*1.15;float row=up/B.z+B.w-16.;
  if(row>1.){float ppt=uScale*B.z;float jx=v>0.?(h1(vec2(floor(v/B.z*.5),floor(uT*2.5)))-.5)*(2.+v*.12):0.;
    vec4 T=plate(t,vec2((X+jx)/B.z,row),B.w,ppt);float a=T.a;
    if(a>.004){float k=v<0.?1.:.78*exp(-v/60.)*step(.18,h1(vec2(floor(v/B.z),floor(X/B.z/9.)+floor(uT*1.7))));
      float L=T.r/a,body=min(L,.45),rim=smoothstep(.5,.95,L);
      // A little aerial perspective even at the very tops of the nearest roofs.
      vec3 s=uStone[i]*K.x+(1.-K.x)*body*(uStone[i]*1.1+.22);
      s=mix(s,uMist[i],.18+.16*smoothstep(-260.,-45.,v));s+=uLt*rim*uEx.x*(.115-.026*fi);
      c=c*(1.-a*k)+s*a*k+(uWarm*T.g+uCool*T.b)*K.y*k;open*=1.-a*(v<0.?1.:0.);}}
  // mist: low on the water, its top edge torn into slow patches; a thinner haze stands above it
  float n=N(vec2(X*.0013+uT*(.0016+.0012*fi),.21+fi*.29+v*.0011)).r,n2=N(vec2(X*.0041-uT*.003,.55+fi*.2+v*.005)).g;
  float mh=uMi.x*(.25+1.5*n*n+.4*(n2-.5));float m=K.z*smoothstep(-mh,4.,v)*(v>0.?mix(1.,.42,smoothstep(0.,58.,v)):1.);
  m=max(m,K.z*.34*smoothstep(-250.,0.,v)*(v>0.?1.-smoothstep(0.,90.,v):1.));float ln=v<0.?exp(-v*v/220.):exp(-v*v/700.);m=max(m,min(.9,K.z*1.7)*ln*(.72+.5*n2));c=mix(c,uMist[i],m);open=mix(open,.6,m*.5);
  if(uMi.y>.001){// a sea of cloud: low rolling banks, one behind another, each with a thin lit crest over blue shadow
    float mo=.30+.80*exp(-abs(sp.x-uMx.x)*2.6);for(int k=0;k<2;k++){float fk=float(k);if(i==0&&k==1)break;float bx=X*(.0016+.0003*fi)+uT*.0009*(1.+fi+fk)+fi*.37+fk*.53,ry=.13+fi*.31+fk*.17;
      float br=.55+.9*N(vec2(X*.0007+fi*.3+fk*.2,.8)).r;// some of the bank catches the moon, some doesn't
      float top=-uMi.z*(1.-.10*fi)+fk*34.-((10.+13.*fi)*N(vec2(bx,ry)).b+(6.+4.*fi)*N(vec2(bx*2.9,ry+.4)).b+2.5*N(vec2(bx*7.3,ry+.7)).b)*(.5+.9*N(vec2(X*.0009+fk*.4,.3+fi*.2)).g);
      float dd=v-top;if(dd>0.){vec2 cq=vec2(X*.0030,v*.0092)*(1.2-.18*fi)+vec2(fk*.43+uT*.0005+fi*.2,fi*.3+fk*.2),to=vec2(uMx.x>sp.x?.012:-.012,-.030);
        float lump=clamp((N(cq).b-N(cq+to).b)*1.5+(N(cq*2.3).b-N(cq*2.3+to*1.6).b)*.28+.32,0.,1.);
        float l=lump*(.80*exp(-dd/40.)+.10)+.34*exp(-dd/6.);l=floor(min(l*mo*br*(.8+.16*fi),1.)*7.+.5)/7.;
        vec3 cc=mix(mix(uMist[i],uCS,.1+.4*smoothstep(0.,70.,dd)),uCLt,l);float a=smoothstep(0.,1.2,dd)*uMi.y;c=mix(c,cc,a);open*=1.-a*.7;}}}
  // the moon's road on the far water
  if(v>1.){float gx=abs(sp.x-uMx.x)*uRes.x/uRes.y;float ry=floor(v/B.z*.5),rh=h1(vec2(ry,3.+fi)),g=h1(vec2(ry,floor(X/B.z/(6.+16.*rh))+floor(uT*1.3+rh*4.)*3.));c+=uLt*uEx.y*step(.70+gx*3.,g)*step(.3,fract(v/B.z*.5))*exp(-gx*gx/.012)*(1.-uMi.y)*.5*exp(-v/60.);}
}
void beams(inout vec3 c,vec2 w,float cl){for(int i=0;i<2;i++){vec4 b=uBeam[i];if(b.w<=0.)continue;vec2 d=w-b.xy,dir=vec2(sin(b.z),-cos(b.z));float al=dot(d,dir);if(al<=0.)continue;float pr=abs(d.x*dir.y-d.y*dir.x);
    float wd=3.+al*.034;float I=exp(-pr*pr/(wd*wd))*exp(-al/300.)*smoothstep(0.,40.,al);
    float s=al-430.;float hit=exp(-s*s/2600.)*exp(-pr*pr/(wd*wd*3.4))*(.25+.9*cl);c+=uBmC*(I*.17+hit*.12)*b.w;}}
void main(){
  vec2 fc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),sp=fc/uRes,w=uCam+fc/uScale;
  {vec2 q=w/WH;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&textureLod(uSolid,q,0.).r>.97){o=vec4(0.);return;}}// deep in the stone: nothing to see
  vec4 sk=texelFetch(uSky,ivec2(gl_FragCoord.xy/uSt),0);vec3 c=dec(sk.rgb);float open=sk.a,cl=1.-sk.a;
  if(uFl.x>.002){// lightning, far off: the cloud lights from inside and the city stands black against it
    float dx=(sp.x-uFl.y)*uRes.x/uRes.y,hh=(uFl.z-fc.y)/uRes.y;float g=.25+.75*exp(-dx*dx/.2);c+=uFlC*uFl.x*g*(.42+.72*cl)*exp(-max(hh,0.)*2.4);
    if(hh>0.&&hh<.6){float px=(N(vec2(hh*.35,uFl.w)).g-.5)*.34+(N(vec2(hh*1.9,uFl.w+.3)).r-.5)*.07;float k=abs(dx-px-.02)*uRes.y/uSt;c+=vec3(.8,.92,1.)*uFl.x*uFl.x*(step(k,.8)*.95+.22*exp(-k*.35))*smoothstep(.6,.42,hh);}}
  if(uFxOn>.5){vec4 f=textureLod(uFx,sp,0.);c=mix(c,f.rgb,f.a);}
  c+=uHz*exp(-abs(w.y-uBd[0].x+30.)/60.)*.5;
  band(c,open,uB0,0,w,sp);beams(c,w,cl);
  if(uEx.z>0.){for(int i=0;i<4;i++){float f=float(i);float X=w.x-uCx*(1.-uBd[1].y)-(h1(vec2(f,uEx.w))*.9+f)*420.;float dy=w.y-uBd[1].x+18.;float s=26.+34.*h1(vec2(f,uEx.w+2.));float fl=.82+.1*sin(uT*2.1+f*2.)+.08*sin(uT*5.3+f*4.);
      float up=dy<0.?dy/(s*2.4):dy/s;c+=vec3(1.,.42,.10)*exp(-(X*X)/(s*s*3.)-up*up)*fl*uEx.z*.8+vec3(1.,.72,.3)*exp(-(X*X)/(s*s*.22)-up*up*7.)*fl*uEx.z*.6;}}
  band(c,open,uB1,1,w,sp);band(c,open,uB2,2,w,sp);
  o=vec4(enc(c),open);
}`}
// shafts: what lets moonlight through, then two passes of smearing it away from the moon
function v2FsShaft(){return v2Glsl()+`
uniform sampler2D uA,uS;uniform vec2 uRes,uM,uCam,uVw,WH;uniform float uStage,uRay;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes;vec2 asp=vec2(uRes.x/uRes.y,1.);
  if(uStage<.5){float a=0.;for(int i=0;i<4;i++)a+=textureLod(uA,u+(vec2(i&1,i>>1)-.5)*1.1/uRes,0.).a*.25;vec2 w=uCam+vec2(u.x,1.-u.y)*uVw;
    vec2 q=w/WH;float s=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.?textureLod(uS,q,0.).r:0.;
    o=vec4(smoothstep(.3,.9,a)*(1.-smoothstep(.2,.6,s)),0.,0.,1.);return;}
  vec2 d=(uM-u)*(uStage<1.5?.055:.0125);float s=0.,k=1.,n=0.;for(int i=0;i<16;i++){s+=textureLod(uA,u+d*float(i),0.).r*k;n+=k;k*=.985;}
  s/=n;if(uStage>1.5){float q=length((u-uM)*asp);vec2 e=(u-uM)*asp;float an=atan(e.x,-e.y)*.16;float ray=textureLod(uS,vec2(an*2.1+.2,uRay),0.).r*.55+textureLod(uS,vec2(an*4.3-.1,uRay+.4),0.).g*.45;s=pow(max(s,0.),1.3)*smoothstep(.02,.28,q)*exp(-q*1.35)*(.12+1.7*smoothstep(.40,.74,ray));}o=vec4(s,0.,0.,1.);}`}
// The engine's own scene, bake and final shaders, patched in place: each entry is [what to find, what goes there].
function v2Shader(kind,src){
  const cut=(s,a,b,x)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0){console.warn('v2 light: patch missed',kind,a.slice(0,40));return s}return s.slice(0,i)+x+s.slice(j)};
  const P={bake:[['const vec2 ML=vec2(-.409,-.913);','uniform vec2 ML;']],
  scene:[['const vec2 ML=vec2(-.409,-.913);','uniform vec2 ML;'],['const vec3 MOOND=vec3(-.39,-.87,.3);','uniform vec3 MOOND;'],['const vec3 CYA=vec3(.08,.62,.72);','uniform vec3 CYA;uniform vec3 uMoonC,uHorC,uAmb,uAmb2,uEdge,uDynA,uDynR,uWatC,uWatT,uWM,uStT;uniform vec4 uWat,uWx;\n#define uN uAtlas\nvec4 NT(vec2 p){return textureLod(uN,p,0.);}'],
    // Vespers. Broad staggered courses on procedural land. The painted kit brings
    // its own joints and relief. A narrow lip catches sky only on open tops.
    ['float row=floor(w.y/7.);vec2 p=vec2(w.x+mod(row,2.)*7.,w.y);vec2 id=floor(p/vec2(14.,7.));vec2 f=p-id*vec2(14.,7.);tone=h1(id+.5);return step(.75,f.x)*step(.75,f.y);',
     'float row=floor(w.y/13.);vec2 p=vec2(w.x+mod(row,2.)*15.,w.y);vec2 id=floor(p/vec2(30.,13.));vec2 f=p-id*vec2(30.,13.);tone=.22+.56*h1(id+.5);return .35+.65*step(1.,f.x)*step(1.,f.y);'],
    ['c=mix(c,bc,min(1.,bw.a/mix(1.,.98,ba)))','c=mix(c,bc,min(1.,bw.a/mix(1.,.98,ba))*(1.-ba*.56))'],
    ['gd*mix(2.6,4.,au)+ge*mix(3.4,2.05,au)+gb*.5*fw','gd*mix(1.9,2.45,au)+ge*mix(3.25,1.9,au)+gb*.34*fw'],
    ['.82+.36*h1(floor(q/2.)+3.)','.96+.08*h1(floor(q/7.)+3.)'],
    ['stone*=1.-.5*step(.5,h1(vec2(gp.x,7.)))','stone*=1.-.27*step(.66,h1(vec2(floor(gp.x*.33),7.)))'],
    ['vec2 sp=(w-uCam)*uScale/uRes;\n  if(sp.x>0.',`if(P>.5 && A.a>.5){
       // Roll off hot masonry without clipping the colour cast from a squad.
       float peak=max(c.r,max(c.g,c.b));
       float light=max(dot(c,vec3(.30,.59,.11)),.001);
       float white=smoothstep(.18,.86,light);
       c*=1.-.31*white*clamp(light/max(.001,peak),0.,1.);
       // Keep the keyline on the stone itself. Wet coping picks up more light
       // against a dark sky. Against bright mist the ink runs to the outside.
       float night=1.-smoothstep(.045,.16,skyL);
       float edgeK=1.-smoothstep(.50,.87,e);
       float gleam=.87+.13*step(.32,h1(floor(q/8.)));
       float lip=1.-step(.5,alb(q-vec2(0.,mix(1.,3.,night))).a);
       if(uNave<.5){
         float ink=edgeK*(1.-night)*(1.-smoothstep(.18,.68,peak-light));
         c*=1.-.68*ink;
         // Diffuse light from the water catches the broad planes inside the keyline.
         float bounce=(1.-edgeK)*(1.-smoothstep(.05,.24,light))*smoothstep(.22,.61,lum(A.rgb));
         c+=vec3(.028,.033,.04)*bounce;
         c+=edgeK*night*vec3(.09,.112,.14);
       }
       c=max(c,lip*gleam*(uEdge*.53+vec3(.52,.55,.58))*(.4+night*.65));
     }
     vec2 sp=(w-uCam)*uScale/uRes;
  if(sp.x>0.`],
    // the stone: ambient, edge and moon from the mood, and a crisp lit texel on every edge that faces the moon
    ['base=(vec3(.07,.1,.155)*(.7+.6*up)+vec3(.03,.02,.04))*(1.-.25*sh);','base=(uAmb*(.7+.6*up)+uAmb2)*(1.-.25*sh);'],
    ['base+=vec3(.05,.07,.11)*edge+vec3(.17,.19,.27)*edge*step(td,2.6);','base+=uAmb*.7*edge+uEdge*edge*step(td,2.6);base+=MOONC*uWx.x*(1.-step(.5,alb(q+ML*1.25).a))*(1.-.7*sh);'],
    ['base+=vec3(.012,.07,.085)*dn','base+=CYA*.115*dn'],
    ['if(P>.5)c=stone*(base+lit)+add+air*.3;','float skyL=lum(c);if(P>.5)c=stone*uStT*(base+lit)+add+air*.3;'],
    ['vec3 bl=vec3(.055,.075,.115)+','vec3 bl=uAmb*.76+'],
    ['HOR=mix(vec3(.17,.25,.36),vec3(.62,.05,.06),uBleed);MOONC=mix(vec3(.58,.68,.86),vec3(1.,.2,.14),uBleed);','HOR=uHorC;MOONC=uMoonC;'],
    // troopers, shots and props: lit by the same moon, from the same side
    ['vec3 dl=vec3(.28,.32,.42)+MOONC*.18','vec3 dl=uDynA+MOONC*.18'],
    ['float au=textureLod(uDyn,sp-vec2(0.,1.6/uRes.y),0.).a;dc+=mix(MOONC,vec3(.5,.6,.8),.5)*.3*step(.6,d.a)','float au=textureLod(uDyn,sp+ML*1.8/uRes,0.).a;dc+=(MOONC*.2+uDynR)*step(.6,d.a)'],
    // the water: roughness, colour, a longer and more broken fall of light under each lamp, the moon's road, rain rings
    ['(1.5+d*.05)+sin(d*.55+uTime*1.7+w.x*.035)*(.6+d*.02);','(1.5+d*.05)*uWat.x+sin(d*.55+uTime*1.7+w.x*.035)*(.6+d*.02)*min(uWat.x,1.4);'],
    ['vec3 r=world(m)*vec3(.82,.94,1.08);','vec3 r=world(m)*uWatT;'],['c=vec3(.006,.015,.032)+r*k*brk;','c=uWatC+r*k*brk*(.8+.2*step(.28,h1(vec2(floor(w.x/16.),floor(d/2.)))));float rw=floor(d*.42),tt=uTime*.55+h1(vec2(rw,3.))*7.,tq=floor(tt),tf=smoothstep(0.,1.,fract(tt)),bA=mix(h1(vec2(rw,tq)),h1(vec2(rw,tq+1.)),tf),bB=mix(h1(vec2(rw*1.7+9.,tq)),h1(vec2(rw*1.7+9.,tq+1.)),tf);'],
    ['float hgt=uSump-ly;c+=','float qx=(uL[i].x-w.x+(bB-.5)*(3.+d*.07))/((8.+d*.12)*(.55+.75*bA));if(abs(qx)>2.6)continue;float hgt=uSump-ly;c+='],
    ['exp(-dx/(6.+d*.12))*exp(-d/(70.+hgt*.2))*exp(-hgt/260.)*.6*brk;','exp(-qx*qx-d/(105.+hgt*.35)-hgt/260.)*(.30+.34*bB);'],
    ['float mx_=uCam.x+.3*uRes.x/uScale;c+=MOONC*exp(-abs(w.x-mx_)/(30.+d*.7))*step(.55,','float mx_=uCam.x+uWx.y*uRes.x/uScale;float qm=(w.x-mx_+(bB-.5)*(10.+d*.22))/((12.+d*.17)*(.3+1.2*bA));c+=MOONC*uWat.y*2.6*exp(-qm*qm)*step(.3,bB)*step(-1.,'],
    ['*.3*exp(-d/260.);\n    if(d<1.6)',`*.3*exp(-d/260.);
    if(uWat.z>0.&&d>3.){float sq=.3,g=11.+d*.10;vec2 rp=vec2(w.x,d/sq)/g,id=floor(rp),f=rp-id-.5;float t0=uTime*1.15+h1(id+.3)*7.,cy=floor(t0),a=t0-cy;
      vec2 o2=(vec2(h1(id+cy*.37),h1(id*1.3+cy*.71+4.))-.5)*.5;float rr=length(f-o2);float ring=smoothstep(.10,.0,abs(rr-a*.42))*(1.-a)*(1.-a);c+=(HOR*.3+MOONC*.05)*ring*uWat.z*step(.45,h1(id+cy*1.9))*smoothstep(3.,26.,d);}
    if(d<1.6)`],
    ['c+=vec3(.01,.05,.065)*fbm(vec2(w.x*.012-uTime*.02,w.y*.03))*exp(-abs(w.y-uSump)/55.);',`c+=CYA*.05*exp(-abs(w.y-uSump)/55.);
  {float v=w.y-uSump,mh=uWat.w>.5?58.:30.;if(v>-mh*1.7&&v<46.){float n=NT(vec2(w.x*.0011+uTime*.003,.4+v*.0030)).r*.55+NT(vec2(w.x*.0031-uTime*.006,.1+v*.008)).r*.45;float top=mh*(.25+1.9*n*n);
    float a=smoothstep(-top,2.,v)*(v>0.?1.-smoothstep(0.,46.,v):1.)*smoothstep(.22,.62,n);a*=uWat.w;c=mix(c,uWM*(.7+.6*n),min(a,.8));}}`]],
  final:[['uniform float uTime,uAM;','uniform float uTime,uAM;uniform sampler2D uSh;uniform vec3 uShC,uGain,uLift;uniform vec4 uGrd;uniform vec4 uCW;'],
    // Crossed wires (curse.js, cuWarpU): the picture swims a little and its colours come apart along a slow band that drifts across. Whole pixels, so nothing blurs
    ['void main(){vec3 c=textureLod(tC,vUv,0.).rgb;',`void main(){vec2 uW=vUv;vec3 c;if(uCW.x>0.){vec2 tx=1./vec2(textureSize(tC,0)),p=vec2(vUv.x*uCW.w,vUv.y);float t=uCW.y;
    float b=smoothstep(.12,.85,sin(p.x*2.1+p.y*2.9-t*.62)*.7+sin(p.y*2.1-p.x*1.3+t*.37)*.3);
    vec2 d=vec2(sin(p.y*10.+t*1.2)*.6+sin(p.y*26.-t*1.9+p.x*4.)*.4,sin(p.x*8.-t*1.)*.5+sin(p.x*17.+t*1.5)*.25)*(.3+.7*b);
    d=floor(d*uCW.x+.5)*tx;vec2 s=vec2(floor(uCW.z*b+.5),0.)*tx;uW=vUv+d;
    c=vec3(textureLod(tC,uW+s,0.).r,textureLod(tC,uW,0.).g,textureLod(tC,uW-s,0.).b);}else c=textureLod(tC,vUv,0.).rgb;`],
    ['textureLod(tB1,vUv,0.).rgb*.6+textureLod(tB2,vUv,0.).rgb*.4','textureLod(tB1,uW,0.).rgb*.6+textureLod(tB2,uW,0.).rgb*.4'],
    ['vec2 v=vUv-.5;c*=1.-dot(v,v)*1.05;','c+=uShC*textureLod(uSh,vUv,0.).r;vec2 v=vUv-.5;c*=uGain*(1.-dot(v,v)*uGrd.z);'],
    ['c=pow(c,vec3(1.05,1.03,1.01));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.93);','c=pow(c,vec3(uGrd.y));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uGrd.x);c+=uLift*(1.-c);'],
    ['c+=(h1(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022;','c+=(h1(gl_FragCoord.xy)-.5)*.006;']]};
  if(kind==='scene')src=cut(src,'vec3 sky(vec2 w){','float spot(vec2 p',`vec3 backdrop(vec2 w){vec2 s=(w-uCam)*uScale/uRes;vec4 b=textureLod(uFx,clamp(vec2(s.x,1.-s.y),vec2(.001),vec2(.999)),0.);gFa=1.-b.a;
  return b.rgb*b.rgb*1.6+CYA*.06*exp(-abs(w.y-uSump+12.)/38.)*(1.-.3*gFa);}
`);
  for(const[a,b]of P[kind]){if(!src.includes(a))console.warn('v2 light: patch missed',kind,a.slice(0,60));src=src.replace(a,()=>b)}
  return src}
// called from litInit, inside its try: if any of these won't compile the game falls back to the classic look, as it does for its own
function v2LitProg(prog){const L=LIT.v2={q:0,t:-9,sky:0,fr:0,cx:1e9,cy:1e9,m:null};const f=liteForce();if(f>0||!f&&liteSmall()){L.lite=true;L.q=3;L.phone=liteSmall();LIT.liteWhy='phone';try{L.PL={sky:prog(v2FsSky()),comp:prog(liteFsComp())}}catch(e){L.PL=null;LIT.skyWhy='still: '+String(e&&e.message||e).slice(0,200)}return}
  // some drivers won't build the full sky. That's no reason to lose the rest of the lit look: paint it instead
  try{L.P={sky:prog(v2FsSky()),back:prog(v2FsBack()),shaft:prog(v2FsShaft())}}catch(e){L.P=null;L.lite=true;L.q=3;LIT.liteWhy='sky shader failed: '+String(e&&e.message||e).slice(0,300);console.warn(LIT.liteWhy)}}

/* ---- textures ---- */
// four kinds of tileable noise, 256 square: r soft cloud, g finer cloud, b billows (heaped rounds), a unused
function v2Noise(){const N=256,d=new Uint8Array(N*N*4),H=(x,y,s,c)=>v2h(((x%c)+c)%c+s*131,((y%c)+c)%c+s*57,s);
  const vn=(x,y,c,s)=>{const u=x*c/N,v=y*c/N,i=Math.floor(u),j=Math.floor(v);let f=u-i,g=v-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=H(i,j,s,c),b=H(i+1,j,s,c),e=H(i,j+1,s,c),h=H(i+1,j+1,s,c);return a+(b-a)*f+(e-a)*g+(a-b-e+h)*f*g};
  const pts=(c,s)=>{const p=[];for(let j=0;j<c;j++)for(let i=0;i<c;i++)p.push(H(i,j,s,c),H(i,j,s+1,c));return p};
  const W1=[[7,31],[15,41]].map(([c,s])=>({c,p:pts(c,s)}));
  const wo=(x,y,q)=>{const c=q.c,u=x*c/N,v=y*c/N,i=Math.floor(u),j=Math.floor(v);let m=9;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const I=((i+a)%c+c)%c,J=((j+b)%c+c)%c,k=(J*c+I)*2,dx=i+a+q.p[k]-u,dy=j+b+q.p[k+1]-v,e=dx*dx+dy*dy;if(e<m)m=e}return Math.max(0,1-m*1.7)};
  const st=v=>Math.max(0,Math.min(255,(v-.5)*1.55*255+127.5));// stretch: summed octaves bunch up round the middle
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;
    d[o]=st(vn(x,y,4,1)*.5+vn(x,y,8,2)*.26+vn(x,y,16,3)*.15+vn(x,y,32,4)*.09);d[o+1]=st(vn(x,y,9,5)*.5+vn(x,y,18,6)*.28+vn(x,y,37,7)*.22);
    d[o+2]=255*Math.min(1,wo(x,y,W1[0])*.78+wo(x,y,W1[1])*.34);d[o+3]=255}
  return d}
function v2Tex(w,h,data,rep,mip){const gl=LIT.gl,t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,rep===2?gl.REPEAT:gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);return t}
/* The city: the approved SKY plates, unchanged, set end to end round a ring for each band so it never runs out at the sides.
   Kept at the size they were drawn (one texel per art pixel). r = stone tone, 255 on the edge that faces the moon; g = warm windows; b = cold windows. */
const V2_BANDS=[{ks:[9,10,11,12],rows:176,z:.8,par:.12,hor:190},{ks:[5,6,7,8],rows:272,z:.95,par:.28,hor:130},{ks:[1,2,3,4],rows:384,z:1.1,par:.5,hor:72}];
function v2Plate(k,lift){const L=LIT.v2,C=L.plates||(L.plates={});if(C[k])return C[k];const a=labArt.get(k),f=a&&a.frames[0];if(!f||!f.body)return null;
  const w=a.doc.w,h=a.doc.h,c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(f.body,0,0);const im=g.getImageData(0,0,w,h),d=im.data;let e=null;
  if(f.emis){g.clearRect(0,0,w,h);g.drawImage(f.emis,0,0);e=g.getImageData(0,0,w,h).data}
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128){d[i+3]=0;continue}const l=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i]=Math.min(112,l*1.9+(lift||0));d[i+1]=d[i+2]=0;d[i+3]=255;
    if(e&&e[i+3]>127){if(e[i]>e[i+2])d[i+1]=255;else d[i+2]=255}}
  g.putImageData(im,0,0);return C[k]=c}
/* ---- lit windows in the far city ---- (25 Dec, Jarred: "Keep them subtle, small, and single colour in the background, like it used to be, but sparsely")
   The plates are drawn with little lit slits all over. Most go dark; one small group is left burning every CITY_LIT.gap px or so along a skyline,
   and they all burn the same colour (the b channel, uCool). No leaded glass, no second hue */
const CITY_LIT={gap:230,near:6,w:22,h:22,mist:30};
function cityLights(g,sd){const w=g.canvas.width,h=g.canvas.height,im=g.getImageData(0,0,w,h),d=im.data,lit=new Set(),G=[],N=CITY_LIT.near;
  for(let i=0;i<w*h;i++)if(d[i*4+3]>127&&(d[i*4+1]>127||d[i*4+2]>127))lit.add(i);if(!lit.size)return;const all=[...lit];
  // slits that stand together are one window
  for(const s of all){if(!lit.delete(s))continue;const st=[s],px=[];let x0=w,x1=0,y0=h,y1=0;while(st.length){const o=st.pop(),x=o%w,y=o/w|0;px.push(o);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      for(let b=-N;b<=N;b++)for(let a=-N;a<=N;a++){const q=o+b*w+a;if(x+a>=0&&x+a<w&&lit.delete(q))st.push(q)}}G.push({px,x:x0,ok:x1-x0<CITY_LIT.w&&y1-y0<CITY_LIT.h&&y1<h-CITY_LIT.mist})}
  G.sort((a,b)=>a.x-b.x);let at=v2h(sd,3,11)*CITY_LIT.gap*.6,k=0;
  for(const q of G){const on=q.ok&&q.x>=at&&q.x<w-CITY_LIT.gap*.4;if(on)at=q.x+CITY_LIT.gap*(.7+.6*v2h(sd,k++,12));for(const o of q.px){d[o*4+1]=0;d[o*4+2]=on?255:0;if(!on)d[o*4]*=.35}}
  g.putImageData(im,0,0)}
function v2Bands(L){const ready=!!window.GRIMSPIRE_ART_READY&&typeof labArt!=='undefined'&&labArt.has('SKY01'),key=L.sd+'|'+L.side+'|'+ready;if(L.bandKey===key)return;L.bandKey=key;
  const gl=LIT.gl;(L.bt||[]).forEach(t=>gl.deleteTexture(t));L.bt=[];L.cx=1e9;
  const n=Math.max(1,Math.min(5,Math.floor(gl.getParameter(gl.MAX_TEXTURE_SIZE)/704)));L.ringW=n*704;
  V2_BANDS.forEach((B,bi)=>{const ks=ready?B.ks.map(i=>'SKY'+String(i).padStart(2,'0')).filter(k=>v2Plate(k)):[];if(!ks.length){L.bt.push(v2Tex(1,1,new Uint8Array(4),1));return}
    const c=L.ring||(L.ring=mk(1,1));c.width=n*704;c.height=B.rows;const g=c.getContext('2d');
    // a shuffled deal, no plate beside itself, the join included
    const seq=[],R=j=>v2h(L.sd,bi*17+j,j*3+1);let bag=[];for(let i=0;i<n;i++){if(!bag.length)bag=ks.slice();let j=R(i)*bag.length|0;for(let t=0;t<bag.length&&(bag[j]===seq[i-1]||(i===n-1&&bag[j]===seq[0]));t++)j=(j+1)%bag.length;seq.push(bag.splice(j,1)[0])}
    const put=(img,x,y,flip)=>{for(const o of[-c.width,0,c.width]){if(x+o>c.width||x+o+img.width<0)continue;g.save();if(flip){g.translate(x+o+img.width,y);g.scale(-1,1);g.drawImage(img,0,0)}else g.drawImage(img,x+o,y);g.restore()}};
    seq.forEach((k,i)=>{const p=v2Plate(k);put(p,i*704,B.rows-p.height,R(i+40)<.5)});
    // the distant landmarks (the saint, the drowned dome, the broken bridge) stand in front of the near band, a shade paler for being huge
    if(bi===2){const lm=['B01','B02','B03'].filter(k=>labArt.has(k)&&v2Plate(k,64));for(let i=0;i<Math.min(2,lm.length);i++){const p=v2Plate(lm.splice(v2h(L.sd,i,77)*lm.length|0,1)[0]);
        put(p,Math.round((.5+i)*c.width/2+(v2h(L.sd,i,78)-.5)*500),B.rows-16-p.height+Math.round(p.height*(.05+.1*v2h(L.sd,i,79))),v2h(L.sd,i,80)<.5);}}
    cityLights(g,L.sd+bi*50);
    // the edge that faces the moon
    const r=L.rimc||(L.rimc=mk(1,1));r.width=c.width;r.height=c.height;const q=r.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='destination-out';q.drawImage(c,L.side>0?1:-1,1);q.globalCompositeOperation='source-in';q.fillStyle='#f00';q.fillRect(0,0,c.width,c.height);
    g.globalCompositeOperation='lighter';g.drawImage(r,0,0);g.globalCompositeOperation='source-over';
    const t=v2Tex(1,1,null,1,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);L.bt.push(t)});
  if(L.ring){L.ring.width=L.ring.height=1}if(L.rimc)L.rimc.width=L.rimc.height=1}

/* ---- the frame ---- */
// Lightning: once every dozen seconds or so, a slow swell and a long fall, never two beats closer than a second.
function v2Flash(L){const m=L.m;if(L.flashTest)return L.flashTest;if(!m.flash||L.fall!==V2_MOODS.storm.fall)return[0,0,0];const T=11,i=Math.floor(time/T),t0=2+v2h(i,L.sd,5)*6,t=time-i*T-t0;if(t<0||t>1.7)return[0,0,0];
  const a=t<.16?t/.16:Math.exp(-(t-.16)*2.6),b=t>.5?.35*Math.min(1,(t-.5)/.2)*Math.exp(-Math.max(0,t-.7)*3):0;return[Math.min(1,a*.9+b)*(.6+.4*v2h(i,L.sd,6)),.1+.8*v2h(i,L.sd,7),v2h(i,L.sd,8)]}
/* Keeps the frame rate up by giving things away a step at a time. What costs is pixels: on a weak chip four fifths of a frame is the lit scene and the final
   pass, and both go with the size they're drawn at. So every step draws the lit picture smaller (V2_RK, of the screen's width and height), and:
     1 no shafts  2 the sky redraws half as often and the weather thins  3 the painted sky (lite.js)  5 the lights are worked out every other frame
     and the layer the troopers and shots are drawn on comes down too (V2_DK)
   Phones start on 3, at full size. (26 Dec, a laptop at 12 frames a second: the old steps saved a quarter between them all, the two that shrank the picture never
   did on a 1366 x 768 screen, and after two that didn't help it went back to full and stopped for good.)
   It looks at a second and a bit at a time, and drops more than one step if it's a long way off. If it gets to the bottom and nothing has changed at a steady 30 the
   screen is capped, not struggling, so it all goes back. What a machine ends up on is kept for three days. V2.quality pins it: the Picture slider in Pause. */
var V2_DK={pc:[1.6,1.6,1.25,1,1,1,.8],phone:[1.6,1.6,1.6,1.6,1.3,1.1,1]};// (var: the first resize comes before this line)
var V2_PH={ok:34,bad:40,floor:4};// phones: frame times (ms) that are fine, that are really struggling, and the lowest step Auto takes them to otherwise
const V2_QMAX=6,V2_RK={pc:[1,.88,.76,.64,.52,.42,.33],phone:[1,1,1,1,.82,.66,.5]};
const v2Kind=L=>L.phone?'phone':'pc';
function v2Dpr(){const L=LIT.ok&&LIT.v2;return Math.min(L&&V2_DK&&V2_DK[L.phone?'phone':'pc'][L.q]||1.6,window.devicePixelRatio||1,1.6)}
function v2Quality(L,q){q=Math.max(L.phone||!L.P?3:0,Math.min(V2_QMAX,q));L.q=q;L.lite=q>=3||!L.P;L.rk=V2_RK[v2Kind(L)][q]||1;L.rsz=v2Dpr()!==DPR;if(!L.lite&&L.liteRT){L.liteRT=false;L.rt=null;L.fresh=true;L.bandKey='';L.gw=0}}
const v2Shape=()=>screen.width+'x'+screen.height;
function v2Kept(q){try{if(q===undefined){const o=JSON.parse(localStorage.getItem('gs-gq2')||'null');return o&&o.w===v2Shape()&&Date.now()-o.t<2592e5?o.q:null}localStorage.setItem('gs-gq2',JSON.stringify({q,t:Date.now(),w:v2Shape()}))}catch(e){}return null}// gs-gq2 (27 Dec): what phones saved under the old, jumpier rules is forgotten
function v2Pace(L){if(V2.quality!==undefined){const q=Math.max(L.phone||!L.P?3:0,V2.quality);if(L.q!==q)v2Quality(L,q);L.first=undefined;return}
  if(!L.kept){L.kept=1;const q=v2Kept();if(q===-1)L.held=true;else if(q!==null&&q>L.q&&liteForce()>=0)v2Quality(L,q)}
  const now=performance.now(),d=now-(L.now||now);L.now=now;if(L.held||d<=0||d>1500||document.hidden||S.phase==='title')return;
  const P=L.pace||(L.pace=[]);P.push(d);L.pt=(L.pt||0)+d;if(P.length<90&&!(L.pt>1300&&P.length>7))return;const s=P.slice().sort((a,b)=>a-b),mid=s[s.length>>1];P.length=0;L.pt=0;
  if(!L.warm){L.warm=1;return}// the first look is at a battle still being built
  if(L.first===undefined){L.first=mid;L.q0=L.q}
  if(mid<=(L.phone?V2_PH.ok:21)||liteForce()<0){L.slow=0;return}
  /* (27 Dec, Jarred: "The auto graphics is a bit overzealous on mobile. It's defaulting to lowest always when it can probably do at least 4") on a phone:
     a steady 30 is a capped screen (battery saver does it), not a struggling one, so it's left alone; it takes two slow looks in a row to give a step
     away, one step at a time; and it stops at the second step unless the frame rate is really down (V2_PH.bad) */
  if(L.phone){const lo=s[Math.floor(s.length*.2)],hi=s[Math.floor(s.length*.8)];if(Math.abs(mid-33.4)<2.5&&hi-lo<4){L.slow=0;return}
    L.slow=(L.slow||0)+1;if(L.slow<2)return;L.slow=0;const top=mid>V2_PH.bad?V2_QMAX:V2_PH.floor;if(L.q<top){v2Quality(L,L.q+1);v2Kept(L.q)}return}
  if(L.q<V2_QMAX){v2Quality(L,L.q+(mid>70?3:mid>38?2:1));v2Kept(L.q);return}
  if(mid>L.first*.9&&Math.abs(mid-33.4)<2.5){v2Quality(L,L.q0);v2Kept(-1)}L.held=true}
/* ---- the slider ---- Pause > Picture. Right is everything on; moving it pins it, Automatic hands it back */
function gfxSet(q){V2.quality=q===null?undefined:q;try{q===null?localStorage.removeItem('gs-gfx'):localStorage.setItem('gs-gfx',String(q))}catch(e){}const L=LIT.v2;if(!L)return;L.held=false;L.pace=null;L.first=undefined;if(q!==null)v2Quality(L,q);else{L.warm=0;v2Quality(L,0);v2Kept(L.q)}gfxUI()}
function gfxUI(){const r=$('#vGfx'),L=LIT.ok&&LIT.v2;r.closest('.vol').hidden=!L;$('#pGfx').hidden=!L||V2.quality===undefined;if(!L)return;const lo=L.phone||!L.P?3:0;r.max=V2_QMAX-lo;r.value=V2_QMAX-L.q;const t=Math.round(L.rk*100)+'%';$('#oGfx').textContent=V2.quality===undefined?'Auto '+t:t}
{let q=null;try{const v=localStorage.getItem('gs-gfx');if(v!==null&&v!==''&&+v>=0&&+v<=6)q=+v}catch(e){}if(q!==null)V2.quality=q;
  $('#vGfx').addEventListener('input',e=>gfxSet(V2_QMAX-e.target.value));$('#pGfx').addEventListener('click',()=>{gfxSet(null);$('#vGfx').focus()})}
/* (24 Dec, Jarred: zooming made the birds and barges slide about) One rule for everything behind the battlefield: it's placed from the middle
   of the view, so zooming opens it out from there and nothing slides sideways. It used to be placed from the top left corner.
   Birds and barges are on the furthest skyline band's own plane, across and up, so they never move against the roofs they fly behind. */
const skyMid=()=>cam.x+cw/scale/2;
function skyPut(s,shx,shy){const P=V2_BANDS[0].par;ctx.setTransform(s*scale,0,0,s*scale,(cw/2-skyMid()*P*scale+shx*P)*s,(-cam.y*scale+shy)*s)}
const skySees=(x,r)=>Math.abs(x-skyMid()*V2_BANDS[0].par)<cw/scale/2+r;
// The sky lift. Replaces the 2D skyline: only the far war and the ships are still drawn on a canvas, small, and uploaded only when there is something in the air.
function v2Backdrop(dt,shx,shy){const L=LIT.v2;if(!L||!L.P&&!L.lite)return false;v2MoodTick(L);if(!L.lite)v2Bands(L);v2Pace(L);
  const f=L.fxc||(L.fxc=mk(1,1)),k=.5,w=Math.max(1,Math.round(cw*k)),h=Math.max(1,Math.round(ch*k)),old=ctx;if(f.width!==w||f.height!==h){f.width=w;f.height=h;L.fxOn=true}
  const busy=far.b.some(b=>b.age+dt>=0)||sky.ships.some(s=>skySees(s.x,60))||DR.birds.some(b=>skySees(b.x,90));
  const g=f.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
  ctx=g;try{ctx.setTransform(k,0,0,k,0,0);farWar(dt);for(const d of[0,1]){skyPut(k,shx,shy);skyShips(d?0:dt,d)}}finally{ctx=old}
  L.fxNew=busy||L.fxOn;L.fxOn=busy;
  // another module can paint over the finished sky at full size: V2.skyHook=(ctx,shx,shy)=>...
  if(typeof V2.skyHook==='function'){ctx.setTransform(DPR,0,0,DPR,0,0);V2.skyHook(ctx,shx,shy);litGrab(LIT.bg.fx);L.hook=true}else L.hook=false;
  return true}
function v2U(p,n,v){const u=p.u[n];if(u===undefined)return;const gl=LIT.gl;if(typeof v==='number')gl.uniform1f(u,v);else if(v.length===2)gl.uniform2fv(u,v);else if(v.length===3&&typeof v[0]==='number')gl.uniform3fv(u,v);else gl.uniform4fv(u,v)}
const v2Mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
function v2NeedRT(L,n,w,h,near){let r=L[n];if(!r||r.w!==w||r.h!==h){litFree(r);r=L[n]=litTarget(w,h,false,near)}return r}
// the sky on its coarse grid. Phones draw it with this too (lite.js)
function v2SkyDraw(L,p,sr,{sw,sh,st,gh,zx,zy,kb,hyR,mxp,myp,mr}){const gl=LIT.gl,m=L.m;
  gl.useProgram(p.p);litBind(p,'uN',0,L.noise);v2U(p,'uR',[sw,sh]);v2U(p,'uT',time);v2U(p,'uP',[zx*kb*.045/gh,zy*kb*.03/gh]);v2U(p,'uHy',clamp(hyR/st,sh*.3,sh*1.5));v2U(p,'uTilt',L.tilt);
    v2U(p,'uS0',m.sky[0]);v2U(p,'uS1',m.sky[1]);v2U(p,'uS2',m.sky[2]);v2U(p,'uGlow',m.glow);v2U(p,'uSk',[m.skyK[0],m.skyK[1],m.glowK,0]);
    v2U(p,'uMoon',[Math.round(mxp/st)+.5,Math.round(myp/st)+.5,mr/st,m.moon.k]);v2U(p,'uHi',m.moonHi);v2U(p,'uLo',m.moonLo);v2U(p,'uCor',m.corona);v2U(p,'uLt',m.light);
    v2U(p,'uCl',[m.cloud.cover,m.cloud.dens,m.cloud.speed,m.cloud.scale]);v2U(p,'uCx',[m.stars,m.aurora,m.cloud.low,.55*m.moon.r/.098]);v2U(p,'uCD',m.cloudD);v2U(p,'uCL',m.cloudL);litQuad(sr)}
// sky and backdrop, drawn before the scene. gw,gh: the lit canvas; k: its pixels per world px; cx,cy: the camera with shake
function v2Passes(gw,gh,k,cx,cy){const L=LIT.v2;if(!L||!L.m)return;const gl=LIT.gl,m=L.m,P=L.P;gl.disable(gl.BLEND);
  if(L.lite){if(!L.noise)L.noise=v2Tex(256,256,v2Noise(),2);if(!L.blank)L.blank=v2Tex(1,1,new Uint8Array(4),0);if(L.mlNew){L.mlNew=false;litDerive(null)}L.fl0=0;litePass(L,k,cx,cy);return}
  if(!L.noise)L.noise=v2Tex(256,256,v2Noise(),2);if(!L.blank)L.blank=v2Tex(1,1,new Uint8Array(4),0);
  if(L.mlNew){L.mlNew=false;litDerive(null)}
  const fl=v2Flash(L),hz=bandHz(),hyR=((hz-V2_BANDS[0].hor)-cy)*k;// the far waterline, in pixels down the screen
  const st=Math.max(2,Math.round(gw/cw*(cw>=1900?3:2)));L.st=st;const sw=Math.ceil(gw/st),sh=Math.ceil(gh/st),port=ch>cw?1:0;
  const mr=m.moon.r*Math.min(gw,gh)*(port?1.12:1),zx=cx+gw/k/2,zy=cy+gh/k/2,kb=baseScale*gw/cw,/* the middle of the view, and the zoom it starts at: the sky itself doesn't zoom */mxp=L.mx*gw-(zx-W/2)*.012*kb,myp=(m.moon.y+port*.03)*gh-(zy-hz+230)*.012*kb;L.mp=[mxp/gw,1-myp/gh];
  const moved=Math.abs(cx-L.cx)*k>.12||Math.abs(cy-L.cy)*k>.12||L.k0!==k,rt=v2NeedRT(L,'rt',gw,gh,false),sr=v2NeedRT(L,'srt',sw,sh,true);
  L.fr++;const old=L.fr-(L.bfr||-99),need=moved||L.fresh||fl[0]>0||L.fl0>0||old>=(L.q>1?6:3)||(L.fxNew&&old>=2)||L.gw!==gw;
  const skyMove=Math.abs(zx-(L.scx??1e9))*kb*.05>st*.5||Math.abs(zy-(L.scy??1e9))*kb*.05>st*.5||Math.abs(hyR-(L.shy??1e9))>st*1.5;
  if(need&&(L.fresh||skyMove||L.gw!==gw||Math.abs(time-L.t)>(L.q>1?.16:.08)||L.fr<3)){L.t=time;L.scx=zx;L.scy=zy;L.shy=hyR;
    v2SkyDraw(L,P.sky,sr,{sw,sh,st,gh,zx,zy,kb,hyR,mxp,myp,mr})}
  if(need){L.bfr=L.fr;L.cx=cx;L.cy=cy;L.k0=k;L.gw=gw;L.fresh=false;L.fl0=fl[0];const p=P.back;gl.useProgram(p.p);litBind(p,'uSky',0,sr.t);litBind(p,'uN',1,L.noise);for(let i=0;i<3;i++)litBind(p,'uB'+i,2+i,L.bt[i]);
    if(L.fxNew&&!L.hook){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,LIT.bg.fx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,L.fxc)}litBind(p,'uFx',5,LIT.bg.fx);v2U(p,'uFxOn',L.fxOn||L.hook?1:0);
    v2U(p,'uRes',[gw,gh]);v2U(p,'uCam',[cx,cy]);v2U(p,'uCx',zx);v2U(p,'uScale',k);v2U(p,'uT',time);v2U(p,'uSt',st);v2U(p,'uMx',[mxp/gw,0]);
    const bd=[],bk=[];V2_BANDS.forEach((B,i)=>{bd.push(hz-B.hor,B.par,PX*B.z,B.rows);bk.push(m.fog[i],m.win[i],m.mistA[i],[0,.26,.17][i])});v2U(p,'uBd',bd);v2U(p,'uBk',bk);
    gl.uniform3fv(p.u.uStone,m.stone.flat());gl.uniform3fv(p.u.uMist,m.mist.flat());
    v2U(p,'uSea',m.sea);v2U(p,'uLt',v2Mul(m.light,m.lightK));v2U(p,'uWarm',m.warm);v2U(p,'uCool',m.cool);v2U(p,'uCS',m.cloudD);v2U(p,'uCLt',m.cloudL);v2U(p,'uFlC',[.5,.62,.72]);v2U(p,'uHz',v2Mul(m.glow,.25));
    v2U(p,'uMi',[m.mistH,m.billow,44,0]);v2U(p,'uFl',[fl[0],fl[1],hyR,fl[2]]);v2U(p,'uEx',[m.rim,m.lane*2.2,m.fires,(L.sd%97)]);
    v2Beams(L,p,zx,hz);
    litBind(p,'uSolid',6,LIT.blB.t);v2U(p,'WH',[W,H]);
    // below the play waterline the scene draws its own water, so the backdrop stops there
    const sy=clamp(Math.floor(gh-(sump+4-cy)*k),0,gh-1);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,sy,gw,gh-sy);litQuad(rt);gl.disable(gl.SCISSOR_TEST)}
  // shafts
  const on=L.q<1&&m.shaft>0;L.sh=on;if(on&&(need||!L.shOk)){L.shOk=true;const sW=Math.max(8,Math.ceil(gw/8)),sH=Math.max(8,Math.ceil(gh/8)),a=v2NeedRT(L,'sa',sW,sH,false),b=v2NeedRT(L,'sb',sW,sH,false),p=P.shaft;gl.useProgram(p.p);
    v2U(p,'uRes',[sW,sH]);v2U(p,'uM',L.mp);v2U(p,'uCam',[cx,cy]);v2U(p,'WH',[W,H]);v2U(p,'uVw',[gw/k,gh/k]);
    litBind(p,'uA',0,rt.t);litBind(p,'uS',1,LIT.blB.t);v2U(p,'uStage',0);litQuad(a);
    litBind(p,'uA',0,a.t);v2U(p,'uStage',1);litQuad(b);litBind(p,'uA',0,b.t);litBind(p,'uS',1,L.noise);v2U(p,'uRay',time*.0035+(L.sd%31)*.13);v2U(p,'uStage',2);litQuad(a);L.shT=a.t}}
// the two searchlights: where they stand, which way they lean just now, how bright, what colour
function v2Beams(L,p,zx,hz){const m=L.m,bm=[];for(let i=0;i<2;i++){const x=(i?.24:-.28)*cw/baseScale+zx*(1-V2_BANDS[0].par)+(v2h(L.sd,i,30)-.5)*120;bm.push(x,hz-V2_BANDS[0].hor+6,(i?-.22:.26)+Math.sin(time*.07+i*2.4+L.sd%7)*.34,m.beams*(i?.8:1))}v2U(p,'uBeam',bm);v2U(p,'uBmC',m.beamC||v2Mul(m.light,m.lightK))}
// the mood's numbers for the patched scene shader (texture units 11 and 14 were the painted sky and the 2D skyline)
function v2SceneU(S){const L=LIT.v2;if(!L||!L.m)return;const m=L.m,fl=L.fl0||0;litBind(S,'uAtlas',11,L.noise);litBind(S,'uFx',14,L.rt.t);
  v2U(S,'ML',L.ml);v2U(S,'MOOND',[L.ml[0]*.954,L.ml[1]*.954,.3]);v2U(S,'CYA',v2Mul(m.sump,m.sumpK));v2U(S,'uMoonC',v2Mul(m.light,m.lightK*(1+.5*fl)));v2U(S,'uHorC',m.sky[2]);v2U(S,'uAmb',v2Mul(m.amb,1+.6*fl));v2U(S,'uAmb2',m.amb2);v2U(S,'uEdge',m.edge);
  v2U(S,'uDynA',m.dyn);v2U(S,'uDynR',m.dynRim);v2U(S,'uWatC',m.water);v2U(S,'uWatT',m.waterT);v2U(S,'uWM',m.waterMist);v2U(S,'uStT',m.stoneT);v2U(S,'uWat',[m.rough,m.lane,L.q>1?0:m.rings,m.waterMistA]);v2U(S,'uWx',[.42,L.mp[0],0,0])}
function v2FinalU(F){const L=LIT.v2;if(!L||!L.m)return;const m=L.m;litBind(F,'uSh',5,L.sh?L.shT:L.blank);v2U(F,'uShC',v2Mul(m.light,L.sh?m.shaft*1.35:0));v2U(F,'uGain',v2Mul(m.gain,m.gainK));v2U(F,'uLift',m.lift);v2U(F,'uGrd',[m.sat,m.con,m.vig,0]);cuWarpU(F)}

/* ---- weather, on the 2D canvas over everything ---- */
const V2_ASH={ash:['#8d8079','#6e635e','#544c49'],ember:['#ffb24a','#ff7a2a'],mote:['#ffe2a0','#cdd8ee'],soot:['#a34a38','#6a2a24']};
function v2Fall(dt){const L=LIT.v2;if(!L||!L.m||!LIT.ok)return false;const F=L.fall,thin=L.q>1?.5:1;if(!F||F.kind==='none')return true;const wind=windAcc()/300*.7;ctx.setTransform(DPR,0,0,DPR,0,0);
  if(F.kind==='rain'){// two depths: a fine far sheet and fewer, longer near streaks; the wind still sets the slant
    const wx=wind+(F.slant?.32*(Math.abs(wind)>.02?Math.sign(wind):L.side):0),ar=clamp(Math.sqrt(cw*ch/1.05e6),.45,1.25),n=Math.min(rain.length*2,F.n*thin*ar|0),kl=F.len/15*Math.min(1,.4+.6*ar),c=v2rgb(F.col).map((v,i)=>Math.round(v+([255,120,110][i]-v)*BLEED*.6)).join(',');ctx.lineWidth=1;
    for(let q=0;q<2;q++){ctx.strokeStyle=`rgba(${c},${F.a*(q?1:.55)})`;ctx.beginPath();for(let i=q;i<n;i+=2){const r=rain[i%rain.length],o=i>=rain.length?.37:0,sp=q?1:.62;if(!o){r.y+=dt*r.s*1.4*F.fast*sp;r.x+=dt*wx*.4*F.fast;if(r.y>1)r.y-=1;if(r.x>1)r.x-=1;if(r.x<0)r.x+=1}
        const x=(r.x+o)%1*cw,y=(r.y+o*1.7)%1*ch,l=r.l*kl*(q?1:.6);ctx.moveTo(x,y);ctx.lineTo(x+wx*l,y+l)}ctx.stroke()}
    return true}
  const M=F.kind==='mote',fl=L.fl||(L.fl=Array.from({length:200},(_,i)=>({x:v2h(i,1,2),y:v2h(i,3,4),d:.35+.65*v2h(i,5,6),p:v2h(i,7,8)*6.28,e:v2h(i,9,10)}))),n=Math.min(200,F.n*thin*1.3|0),px=Math.max(1,Math.round(cw>=1900?2:1.5));
  /* (30 Dec, Jarred: "similar to what those birds did ... zooming in makes them whizz around weirdly. I love those particles, btw") they were placed by the camera's corner times the zoom.
     Now they drift with the view's middle as it pans, and zooming only opens them out from there, the near ones a little more than the far. z is never under 1, so they always fill the screen */
  const mx=cam.x+cw/scale/2,my=cam.y+ch/scale/2,V=L.fv||(L.fv={x:mx,y:my,s:scale,ox:0,oy:0});if(Math.abs(scale/V.s-1)<1e-4&&Math.abs(mx-V.x)*scale<cw&&Math.abs(my-V.y)*scale<ch){V.ox+=(mx-V.x)*scale*.35/cw;V.oy+=(my-V.y)*scale*.35/ch}V.x=mx;V.y=my;V.s=scale;const zm=Math.max(1,scale/(baseScale*.55));
  for(let i=0;i<n;i++){const f=fl[i];f.y+=dt*(M?-.012:.035)*f.d*(1+.4*Math.sin(time*.5+f.p));f.x+=dt*(wind*.09+.012*Math.sin(time*.37+f.p*2))*f.d;f.y-=Math.floor(f.y);f.x-=Math.floor(f.x);
    let x=f.x-V.ox*f.d,y=f.y-V.oy*f.d;x-=Math.floor(x);y-=Math.floor(y);const z=Math.pow(zm,.3*f.d);x=.5+(x-.5)*z;y=.5+(y-.5)*z;if(x<0||x>1||y<0||y>1)continue;const hot=f.e<(M?.6:L.name==='bloodmoon'?.45:.3),pal=M?V2_ASH.mote:hot?V2_ASH.ember:L.name==='bloodmoon'?V2_ASH.soot:V2_ASH.ash,s=px*(f.d>.8&&!M?2:1);
    ctx.globalAlpha=F.a*f.d*(hot?.7+.3*Math.sin(time*1.3+f.p):.55)*Math.min(1,y*6,(1-y)*6);ctx.fillStyle=pal[i%pal.length];ctx.fillRect(Math.round(x*cw),Math.round(y*ch),s,s)}
  ctx.globalAlpha=1;return true}
function v2Splash(){const L=LIT.v2;return L&&L.fall&&LIT.ok?L.fall.splash|0:3}

/* ---- time clawed back ---- */
// the stone at screen resolution only needs redrawing when the camera or the stone has changed
function v2DetKeep(gw,gh,k,cx,cy){const L=LIT.v2;if(!L)return false;const d=L.det;if(d&&!LIT.detOld&&d[0]===gw&&d[1]===gh&&d[2]===k&&d[5]===LIT.key&&Math.abs(d[3]-cx)*k<.12&&Math.abs(d[4]-cy)*k<.12)return true;L.det=[gw,gh,k,cx,cy,LIT.key];LIT.detOld=false;return false}
// the wreckage near the camera: softened once when it's made, not every frame
function v2Fore(shx,shy){if(!LIT.v2)return false;for(const f of nsForeground())if(!f.pd){f.pd=6;const c=mk(f.img.width+12,f.img.height+12),g=c.getContext('2d');try{g.filter='blur(1.1px)'}catch(e){}g.drawImage(f.img,6,6);f.img=c}
  ctx.save();nsDrawForeground(shx,shy);ctx.restore();return true}
