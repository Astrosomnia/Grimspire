/* ==== THE SAME NIGHT ON EVERY MACHINE ====
   The full sky is worked out per pixel on the graphics chip. Phones get this instead: the same mood, moon, cloud and city, painted
   into a few canvases when the battle starts and then only slid about. It looks like the full one held still, costs almost nothing,
   and it can't fail: if a phone's graphics driver won't build the lit renderer at all, the plain 2D game wears this sky too.
   #full in the address turns it off, #lite forces it. LIT.liteWhy says why it's in use.
   (24 Dec, Jarred: "my mobile background clouds don't move") The sky itself is live again on phones: the full sky's own shader, at one texel per
   three px and eight times a second, laid under the painted city by one cheap pass. Before it's trusted, what the phone drew is compared with the
   painted one (liteCheck); if they don't match, or the phone is struggling, the painted sky stays. #still forces that. LIT.skyWhy says why. */
const LITE={sky:null,bands:[],key:'',cv:null,tex:null,n:0};
function liteForce(){return /(^#|&)lite\b/.test(location.hash)?1:/(^#|&)full\b/.test(location.hash)?-1:0}
function liteSmall(){return matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<760}
const liteC=(c,enc)=>c.map(v=>{v=Math.max(0,v);return Math.round(255*Math.min(1,enc?Math.sqrt(v/1.6):v))});
const liteMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
/* the sky for one battle, worked out the way the shader does it (v2FsSky), from the same noise, once. It's taller than the screen by
   a fifth above and below so it can slide with the camera */
const liteSm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
function liteN(){const d=LITE.nd||(LITE.nd=v2Noise());return(x,y,ch)=>{x=(x-Math.floor(x))*256-.5;y=(y-Math.floor(y))*256-.5;const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,i0=i&255,i1=(i+1)&255,j0=(j&255)<<8,j1=((j+1)&255)<<8;return((d[(j0+i0)*4+ch]*(1-f)+d[(j0+i1)*4+ch]*f)*(1-g)+(d[(j1+i0)*4+ch]*(1-f)+d[(j1+i1)*4+ch]*f)*g)/255}}
const LITE_SEAS=[[-.28,.50,.35,.31],[.26,.46,.21,.20],[.47,.13,.27,.20],[.80,.29,.10,.14],[.74,-.10,.15,.23],[.52,-.27,.12,.11],[-.70,.20,.25,.46],[-.30,-.10,.30,.17],[-.24,-.36,.25,.17],[-.57,-.42,.14,.14]];
function liteSky(L,W,V,enc){const m=L.m,lt=m.road||m.light,Hh=Math.ceil(V*1.4),top=V*.2,c=mk(W,Hh),g=c.getContext('2d'),im=g.createImageData(W,Hh),d=im.data,sd=L.sd,N=liteN(),port=V>W,hy=V*(port?.46:.62),mr=m.moon.r*Math.min(W,V)*(port?1.12:1),mx=Math.round(L.mx*W)+.5,my=Math.round((m.moon.y+(port?.03:0))*V)+.5,pr=.55*m.moon.r/.098,cs=Math.cos(L.tilt||0),sn=Math.sin(L.tilt||0),cw_=m.cloud.scale,ox=sd%7*.13,div=Math.min(V,400);
  const cl=(ax,ay)=>{const q=N(ax*.24*cw_+ox,ay*.8*cw_+.13,0),b=N(ax*.55*cw_+ox,ay*1.75*cw_+.4,2),b2=N(ax*1.5*cw_+ox,ay*4.2*cw_+.7,2);return[q*.62+b*.26+b2*.10+.02,q*.7+b*.3]};
  const gi=(m.corona[0]+m.corona[1])*(m.moonHi[0]+m.moonHi[1]+m.moonHi[2])/3;
  for(let y=0;y<Hh;y++){const py=y-top,h=(hy-py)/V,k1=liteSm(0,1,h/m.skyK[0]),k2=liteSm(0,1,(h-m.skyK[0]*.45)/m.skyK[1]),b0=liteMix(liteMix(m.sky[2],m.sky[1],k1),m.sky[0],k2),low=m.cloud.low*liteSm(.55,0,h);
    for(let x=0;x<W;x++){const i=(y*W+x)*4,gx=(x-mx)/V,gl=m.glowK*Math.exp(-Math.max(h,0)/.13)*Math.exp(-gx*gx/.5);let r0=b0[0]+m.glow[0]*gl,g0=b0[1]+m.glow[1]*gl,B0=b0[2]+m.glow[2]*gl;const qx=(x-mx)/mr,qy=(py-my)/mr,r=Math.hypot(qx,qy);
      if(m.stars>0&&r>1.1){const ix=Math.floor(x/13),iy=Math.floor(y/13),b=v2h(ix,iy,9);if(b>.52){const ax=1+Math.floor(v2h(ix,iy,1)*11),ay=1+Math.floor(v2h(ix,iy,3)*11),q=Math.abs(x-ix*13-ax)+Math.abs(y-iy*13-ay),s=(q<.1?1:b>.955&&q<1.1?.45:0)*(.35+.65*(b*37%1))*m.stars*liteSm(.1,.55,h)*liteSm(1.1,2.6,r);r0+=.72*s;g0+=.84*s;B0+=s}}
      if(m.aurora>0)for(let f=0;f<2;f++){const ax=x/V+f*.37+sd%9,hem=.07+f*.12+.045*Math.sin(ax*2.6+f*2.1)+.02*Math.sin(ax*6.7+f)+.05*(N(ax*.21,.3+f*.21,0)-.5),u=h-hem;if(u<-.012)continue;const fo=liteSm(.34,.7,N(ax*.55+u*.05,.17+f*.4,0)*.5+N(ax*1.9+u*.08,.7,1)*.5);let I=liteSm(-.012,.008,u)*Math.exp(-Math.max(u,0)*(17-f*4))*(.06+1.15*fo*fo);I=Math.floor(I*8+.5)/8*m.aurora*(.55-.2*f);const t=liteSm(0,.14,u);r0+=(.10-.02*t)*I;g0+=(.62-.32*t)*I;B0+=(.52+.03*t)*I}
      const inn=r<1;if(inn){const ux=cs*qx+sn*qy,uy=sn*qx-cs*qy,wx=(N(ux*.17+.4,uy*.17+.4,0)-.5)*.42+(N(ux*.6+.1,uy*.6+.1,1)-.5)*.1,wy=(N(ux*.17+.4,uy*.17+.4,1)-.5)*.42+(N(ux*.6+.1,uy*.6+.1,0)-.5)*.1;let s=-1;for(const q of LITE_SEAS){const a=(ux+wx-q[0])/q[2],e=(uy+wy-q[1])/q[3];s=Math.max(s,1-a*a-e*e)}
        let t=3-(s>=0)-(s>=.5);if(Math.hypot(ux+.13,uy+.68)<.075)t++;if(N(ux*.42+.77,uy*.42+.77,1)>.72&&s<-.1)t--;if(r>.945)t--;t=Math.max(0,Math.min(4,t));const k=(.9+.08*t)*m.moon.k,q=liteMix(m.moonLo,m.moonHi,t/4);r0=q[0]*k;g0=q[1]*k;B0=q[2]*k}
      const ga=(r-1.75)*6,gb=(r-2.6)*4.5,glow=(inn?0:m.corona[0]*Math.exp(-(r-1)*7)+m.corona[1]*Math.exp(-(r-1)*2.3*pr))+m.corona[2]*(Math.exp(-ga*ga)+.55*Math.exp(-gb*gb));
      const ax=x/div,ay=py/div,cn=cl(ax,ay),br=N(ax*.8+.3,ay*9+.3,1)-.5+(N(ax*2.6+.1,ay*17+.1,0)-.5)*.6,n=cn[0]+br*.024,cov=1-m.cloud.cover-low,e=n-cov*.62-.14;let dq=0,ca=0;
      if(e>0){dq=Math.min(1,e/.055);const deep=Math.min(1,e/.26),tx=(mx-x)/V,ty=(my-py)/V,td=Math.max(.001,Math.hypot(tx,ty)),n2=cl(ax+tx/td*.05,ay+ty/td*.05)[1],prox=Math.exp(-Math.max(r-.6,0)*pr),ed=Math.max(0,Math.min(1,(cn[1]-n2)*4.5+.08)),th=(1-deep)*(1-deep);let li=(ed*.6+th*.8)*prox+ed*.16+(1-deep)*.07;li=Math.max(0,Math.min(1,Math.floor(li*6+.5+br*.8)/6));ca=dq*m.cloud.dens*(inn?.84:1);r0+=(m.cloudD[0]+(m.cloudL[0]-m.cloudD[0])*li-r0)*ca;g0+=(m.cloudD[1]+(m.cloudL[1]-m.cloudD[1])*li-g0)*ca;B0+=(m.cloudD[2]+(m.cloudL[2]-m.cloudD[2])*li-B0)*ca}
      const G=glow*(1-.45*dq)+(inn?gi*ca*.75:0);r0+=lt[0]*G;g0+=lt[1]*G;B0+=lt[2]*G;
      // a fine ordered dither, so the long fades don't band
      const X=x&3,Y=y&3,Q=X^Y,dz=(((Q&1)*8+(Y&1)*4+(Q>>1)*2+(Y>>1))/16-.47)*2.4;const E=v=>enc?Math.sqrt(Math.max(0,Math.min(1,v/1.6)))*255+dz:Math.min(1,v)*255+dz;d[i]=E(r0);d[i+1]=E(g0);d[i+2]=E(B0);d[i+3]=255}}
  g.putImageData(im,0,0);return c}
/* one band of the city in its own colours. The plates are the same drawings the full sky uses */
function liteBand(L,bi,enc){const B=V2_BANDS[bi],m=L.m,ks=B.ks.map(i=>'SKY'+String(i).padStart(2,'0')).filter(k=>litePlate(L,k));if(!ks.length)return null;const n=3,c=mk(n*704,B.rows),g=c.getContext('2d',{willReadFrequently:true});let bag=[];
  for(let i=0;i<n;i++){if(!bag.length)bag=ks.slice();const p=litePlate(L,bag.splice(v2h(L.sd,bi*17+i,i*3+1)*bag.length|0,1)[0]),fl=v2h(L.sd,bi*17+i+40,9)<.5;g.save();if(fl){g.translate(i*704+p.width,0);g.scale(-1,1)}else g.translate(i*704,0);g.drawImage(p,0,B.rows-p.height);g.restore()}
  if(bi===2){const lm=['B01','B02','B03'].filter(k=>typeof labArt!=='undefined'&&labArt.has(k)&&litePlate(L,k,64));if(lm.length){const p=litePlate(L,lm[v2h(L.sd,0,77)*lm.length|0],64);g.drawImage(p,Math.round(c.width*(.2+.5*v2h(L.sd,0,78))),B.rows-16-p.height+Math.round(p.height*.1))}}
  cityLights(g,L.sd+bi*50);const W=c.width,im=g.getImageData(0,0,W,B.rows),d=im.data,S=m.stone[bi],K=m.fog[bi],w=m.win[bi],rk=m.rim*(.17-.035*bi),out={};const col=(l,G,b,e)=>{const k=l<<3|G<<2|b<<1|e;if(out[k])return out[k];const q=Math.min(l/255,.45);let r=S.map(v=>v*K+(1-K)*q*(v*1.1+.22));if(e)r=r.map((v,i)=>v+m.light[i]*m.lightK*rk);if(G)r=r.map((v,i)=>v+m.warm[i]*w);if(b)r=r.map((v,i)=>v+m.cool[i]*w);return out[k]=liteC(r,enc)};
  const A=new Uint8Array(W*B.rows);for(let i=0;i<A.length;i++)A[i]=d[i*4+3]>127?1:0;const sx=L.side>0?-1:1;
  for(let i=0;i<A.length;i++){const j=i*4;if(!A[i]){d[j+3]=0;continue}const e=i>W&&(!A[i-W]||!A[i+sx])?1:0,q=col(d[j]&~7,d[j+1]>127?1:0,d[j+2]>127?1:0,e);d[j]=q[0];d[j+1]=q[1];d[j+2]=q[2];d[j+3]=255}
  g.putImageData(im,0,0);return c}
function litePlate(L,k,lift){if(typeof labArt==='undefined')return null;const keep=LIT.v2;LIT.v2=L;try{return v2Plate(k,lift)}finally{LIT.v2=keep}}
// the water in front of a band: a strip that fades from the mist's colour to the sea's
function liteWater(L,i,enc){const m=L.m,s=mk(1,64),g=s.getContext('2d');for(let y=0;y<64;y++){const v=y-3,a=liteSm(-3,26,v);g.fillStyle=`rgba(${liteC(liteMix(m.mist[i].map(q=>q*.5),m.sea,liteSm(0,34,v)),enc)},${a})`;g.fillRect(0,y,1,1)}return s}
// the mist on it, torn along the top. One piece 770 world units long that repeats, two units to the texel
function liteMist(L,i,enc){const m=L.m,w=385,h=170,c=mk(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,q=liteC(m.mist[i],enc),N=liteN(),K=m.mistA[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=y*2-250,X=x/w,n=N(X+.1*i,.21+i*.29+v*.0011,0),n2=N(X*3,.55+i*.2+v*.005,1),mh=m.mistH*(.25+1.5*n*n+.4*(n2-.5));let a=K*liteSm(-Math.max(6,mh),4,v)*(v>0?1-.58*liteSm(0,58,v):1);a=Math.max(a,K*.34*liteSm(-250,0,v)*(v>0?1-liteSm(0,90,v):1));a=Math.max(a,Math.min(.9,K*1.7)*(v<0?Math.exp(-v*v/220):Math.exp(-v*v/700))*(.72+.5*n2));
    const k=(y*w+x)*4;d[k]=q[0];d[k+1]=q[1];d[k+2]=q[2];d[k+3]=Math.min(1,a)*liteSm(90,60,v)*255+(((x^y)&1)*2-1)}
  g.putImageData(im,0,0);return c}
// the city upside down in the water: rows drop out and it fades
function liteRefl(im,z,i){const n=Math.round(150/z),c=mk(im.width,n),g=c.getContext('2d');for(let y=0;y<n;y++){if(v2h(y,i,5)<.2)continue;g.globalAlpha=.62*Math.exp(-y*z/60);g.drawImage(im,0,im.height-17-Math.round(y/1.15),im.width,1,Math.round((v2h(y,i,6)-.5)*(1+y*.06)),y,im.width,1)}return c}
/* (28 Dec, Jarred: "The sky JUMP CUTS") it used to repaint the lot ten times on the way to red, each one a hitch and a visible step. Now there are two finished skies, the night
   and Sudden Death, and one is faded over the other. The red one is painted a piece a frame during the round before it's needed */
function liteMood(L,b){const m=b?L.over:L.base;if(MONO.k<=.5)return m;const q=MONO.bleed;MONO.bleed=b;try{return monoMood(m,L.name)}finally{MONO.bleed=q}}
function litePart(L,enc,P,i){const w=Math.ceil(cw/3),h=Math.ceil(ch/3),ready=!!window.GRIMSPIRE_ART_READY,keep=L.m;L.m=P.m;try{
  if(i===0)P.sky=liteSky(L,w,h,enc);else if(i<4){const b=ready?liteBand(L,i-1,enc):null;P.bands[i-1]=b;P.refl[i-1]=b&&liteRefl(b,V2_BANDS[i-1].z*PX,i-1)}
  else{P.mist=[0,1,2].map(i=>liteMist(L,i,enc));P.water=[0,1,2].map(i=>liteWater(L,i,enc));P.sea=`rgb(${liteC(L.m.sea,enc)})`;P.road=`rgba(${liteC(v2Mul(L.m.light,L.m.lightK*.75),enc)},`}}finally{L.m=keep}P.i=i+1}
const liteNew=(L,b)=>({m:liteMood(L,b),bands:[],refl:[],i:0});
function liteBuild(L,enc){const key=[L.name,L.sd,L.side,!!window.GRIMSPIRE_ART_READY,enc,cw,ch,MONO.k>.5?1:0,neonLevel()].join();
  if(LITE.key!==key){LITE.key=key;LITE.B=null;LITE.b=0;const A=LITE.A=liteNew(L,0);while(A.i<5)litePart(L,enc,A,A.i);LITE.sky=A.sky;LITE.L_=L;LITE.n++;if(BLEED>.5){const B=LITE.B=liteNew(L,1);while(B.i<5)litePart(L,enc,B,B.i);LITE.b=BLEED}}
  if(BLEED>0||(S.rnd||0)>=SD_ROUND-1&&S.phase!=='title'){const B=LITE.B||(LITE.B=liteNew(L,1));if(B.i<5)litePart(L,enc,B,B.i)}
  // never further than a hair from where it was, however the clock runs
  if(LITE.B&&LITE.B.i>4&&LITE.b!==BLEED){const d=BLEED-LITE.b;LITE.b=Math.abs(d)<.012?BLEED:LITE.b+Math.sign(d)*.012;const q=Math.round(LITE.b*90);if(q!==LITE.bq){LITE.bq=q;LITE.n++}}}
/* put it together for this camera, in css pixels times q */
function liteDraw(g,q,camx,camy,live){const b=LITE.B&&LITE.B.i>4?LITE.b:0;if(b<.996)liteDraw1(g,q,camx,camy,live,LITE.A);if(b<.004)return;if(b>=.996){liteDraw1(g,q,camx,camy,live,LITE.B);return}
  const c=LITE.mix||(LITE.mix=mk(2,2)),w=g.canvas.width,h=g.canvas.height;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const o=c.getContext('2d');liteDraw1(o,q,camx,camy,live,LITE.B);g.setTransform(1,0,0,1,0,0);g.globalAlpha=b;g.globalCompositeOperation='source-over';g.drawImage(c,0,0);g.globalAlpha=1}
function liteDraw1(g,q,camx,camy,live,Y){const L=LITE.L_,M_=Y.m,hz=bandHz(),k=scale*q,w=cw*q,h=ch*q,port=ch>cw;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
  const hy=(hz-V2_BANDS[0].hor-camy)*k,off=clamp(Math.round((hy-h*(port?.46:.62))*.4),-h*.2,h*.2);if(live)g.clearRect(0,0,w,h);else g.drawImage(Y.sky,0,off-h*.2,w,h*1.4);
  const tile=(im,x,y,iw,ih)=>{x=Math.round(-((x%iw)+iw)%iw);for(;x<w;x+=Math.round(iw))g.drawImage(im,x,Math.round(y),Math.round(iw),Math.ceil(ih))};
  V2_BANDS.forEach((B,i)=>{const im=Y.bands[i],z=PX*B.z*k,y=(hz-B.hor-camy)*k,px=(camx+w/k/2)*B.par*k-w/2;/* from the middle of the view, like the full renderer */if(y>h+260*k)return;
      if(im&&y>-10)tile(im,px,y-(B.rows-16)*z,im.width*z,im.height*z);
      if(y<h){g.drawImage(Y.water[i],0,Math.round(y-3*k),w,Math.ceil(64*k));g.fillStyle=Y.sea;g.fillRect(0,Math.max(0,Math.round(y+61*k)-1),w,h);
        const rf=Y.refl[i];if(rf)tile(rf,px,y,rf.width*z,rf.height*z);
        const mx=L.mx*w,ln=M_.lane*(1-M_.billow);if(ln>.02)for(let r=0;r<16;r++){const v=2+r*4,a=ln*Math.exp(-v/60);for(let j=0;j<4;j++){const e=v2h(r,j,i+50);if(e<.35)continue;const X=(v2h(r,j,i+60)-.5)*(.10+.012*r)*h;g.fillStyle=Y.road+(a*e).toFixed(2)+')';g.fillRect(Math.round(mx+X),Math.round(y+v*k),Math.ceil((5+14*v2h(r,j,i+70))*k),Math.max(1,Math.round(1.6*k)))}}}
      tile(Y.mist[i],px+i*200*k,y-250*k,770*k,340*k)});}
/* the live sky. The searchlights and whatever's flying go between it and the city */
function liteFsComp(){const s=v2FsBack(),a=s.indexOf('void beams('),b=s.indexOf('void main()',a);return v2Glsl()+`
uniform sampler2D uSky,uPic,uFx;uniform vec2 uRes,uCam;uniform float uScale,uFxOn;uniform vec4 uBeam[2];uniform vec3 uBmC;out vec4 o;
`+s.slice(a,b)+`void main(){vec2 u=gl_FragCoord.xy/uRes,w=uCam+vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uScale;vec4 s=textureLod(uSky,u,0.);vec3 c=dec(s.rgb);beams(c,w,1.-s.a);
  if(uFxOn>.5){vec4 f=textureLod(uFx,vec2(u.x,1.-u.y),0.);c=mix(c,f.rgb,f.a);}
  vec4 p=textureLod(uPic,u,0.);o=vec4(p.rgb+enc(c)*(1.-p.a),1.);}`}
// is what this phone's chip drew the sky we meant? Both are averaged into a few big squares and compared by brightness. Once a session
function liteCheck(L,sr){const gl=LIT.gl,w=sr.w,h=sr.h,d=new Uint8Array(w*h*4),X=8,Y=5;gl.bindFramebuffer(gl.FRAMEBUFFER,sr.f);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(LITE.sky,0,-h*.2,w,h*1.4);const e=g.getImageData(0,0,w,h).data;
  const box=(D,flip)=>{const S=new Float64Array(X*Y),n=new Float64Array(X*Y);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const i=((flip?h-1-y:y)*w+x)*4,q=(y*Y/h|0)*X+(x*X/w|0);S[q]+=D[i]*.3+D[i+1]*.59+D[i+2]*.11;n[q]++}return S.map((v,i)=>v/n[i])};
  const A=box(d,true),B=box(e,false);let off=0,a=0,b=0;for(let i=0;i<A.length;i++){off+=Math.abs(A[i]-B[i]);a+=A[i];b+=B[i]}off/=A.length;a/=A.length;b/=A.length;L.chk=[+off.toFixed(1),+a.toFixed(1),+b.toFixed(1)];
  return off<34&&a>b*.55&&a<b*1.8}
function liteLive(L){return!!(L.PL&&!L.skyBad&&L.q<4&&!/(^#|&)still\b/.test(location.hash))}
function litePassLive(L,k,cx,cy){const gl=LIT.gl,q=Math.min(1,k/scale),w=Math.max(2,Math.round(cw*q)),h=Math.max(2,Math.round(ch*q)),m=L.m,hz=bandHz(),sw=Math.ceil(cw/3),sh=Math.ceil(ch/3),st=w/sw,port=ch>cw?1:0,kk=scale*q;liteBuild(L,true);
  const zx=cx+w/kk/2,zy=cy+h/kk/2,kb=baseScale*q,hyR=((hz-V2_BANDS[0].hor)-cy)*kk,mr=m.moon.r*Math.min(w,h)*(port?1.12:1),mxp=L.mx*w-(zx-W/2)*.012*kb,myp=(m.moon.y+port*.03)*h-(zy-hz+230)*.012*kb;L.mp=[mxp/w,1-myp/h];L.sh=false;
  gl.disable(gl.BLEND);const sr=v2NeedRT(L,'srt',sw,sh,true),rt=v2NeedRT(L,'lrt',w,h,false);L.lf=(L.lf||0)+1;
  const pan=Math.abs(cx-(L.lx??1e9))*k>.4||Math.abs(cy-(L.ly??1e9))*k>.4||L.lk!==k||L.ln!==LITE.n,slid=Math.abs(hyR-(L.shy??1e9))>st*1.5||Math.abs(zx-(L.scx??1e9))*kb*.05>st;let go=pan;
  if(L.fresh||slid||Math.abs(time-L.t)>.12||L.lchk===undefined){L.t=time;L.shy=hyR;L.scx=zx;L.fresh=false;v2SkyDraw(L,L.PL.sky,sr,{sw,sh,st,gh:h,zx,zy,kb,hyR,mxp,myp,mr});go=true;
    if(L.lchk===undefined&&window.GRIMSPIRE_ART_READY){L.lchk=liteCheck(L,sr);if(!L.lchk){L.skyBad=true;L.ln=-9;LIT.skyWhy='still: this device drew the sky wrong '+L.chk.join('/');return false}LIT.skyWhy='live'}}
  const c=LITE.cvA||(LITE.cvA=mk(2,2));if(c.width!==w||c.height!==h){c.width=w;c.height=h;L.ln=-9}
  if(!LITE.tex||LITE.gl!==gl){LITE.gl=gl;LITE.tex=v2Tex(1,1,new Uint8Array(4),0)}
  if(pan||L.ln!==LITE.n){L.lx=cx;L.ly=cy;L.lk=k;L.ln=LITE.n;liteDraw(c.getContext('2d'),q,cx,cy,true);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,LITE.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
  if(L.fxNew&&(L.lf%2===0||!L.fxOn)){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,LIT.bg.fx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,L.fxc);go=true}
  if(go){const p=L.PL.comp;gl.useProgram(p.p);litBind(p,'uSky',0,sr.t);litBind(p,'uPic',1,LITE.tex);litBind(p,'uFx',2,LIT.bg.fx);v2U(p,'uFxOn',L.fxOn?1:0);v2U(p,'uRes',[w,h]);v2U(p,'uCam',[cx,cy]);v2U(p,'uScale',kk);v2Beams(L,p,zx,hz);litQuad(rt)}
  L.rt=rt;L.liteRT=true;return true}
// lit renderer: the painted sky goes up as a picture, every second or third frame, or when the view moves
function litePass(L,k,cx,cy){if(liteLive(L)&&litePassLive(L,k,cx,cy))return;const gl=LIT.gl,q=Math.min(1,k/scale),w=Math.max(2,Math.round(cw*q)),h=Math.max(2,Math.round(ch*q)),c=LITE.cv||(LITE.cv=mk(2,2));if(c.width!==w||c.height!==h){c.width=w;c.height=h;L.ln=-9}
  L.mp=[L.mx,1-L.m.moon.y];L.sh=false;liteBuild(L,true);const moved=Math.abs(cx-(L.lx??1e9))*k>.4||Math.abs(cy-(L.ly??1e9))*k>.4||L.lk!==k||L.ln!==LITE.n;L.lf=(L.lf||0)+1;if(!moved&&!(L.fxNew&&L.lf%3===0))return;if(L.q>3&&L.ln===LITE.n&&L.lf%2)return;
  L.lx=cx;L.ly=cy;L.lk=k;L.ln=LITE.n;const g=c.getContext('2d',{alpha:false});liteDraw(g,q,cx,cy);if(L.fxOn){g.imageSmoothingEnabled=true;g.drawImage(L.fxc,0,0,w,h)}
  if(!LITE.tex||LITE.gl!==gl){LITE.gl=gl;LITE.tex=v2Tex(1,1,new Uint8Array(4),0)}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,LITE.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  if(!L.liteRT){litFree(L.rt);L.rt=null}else if(L.lrt){litFree(L.lrt);L.lrt=null}L.liteRT=true;L.rt={t:LITE.tex}}
// no lit renderer at all: the same picture straight onto the 2D canvas
function liteFlat(dt,shx,shy){const L=LITE.L||(LITE.L={q:3});v2MoodTick(L);liteBuild(L,false);const s=ctx;s.save();try{const c=LITE.cv||(LITE.cv=mk(2,2)),w=Math.round(cw),h=Math.round(ch),cx=cam.x-shx/scale,cy=cam.y-shy/scale;const g=c.getContext('2d',{alpha:false});if(c.width!==w||c.height!==h||Math.abs(cx-(L.lx??1e9))*scale>.4||Math.abs(cy-(L.ly??1e9))*scale>.4||L.lk!==scale||L.ln!==LITE.n){c.width=w;c.height=h;L.lx=cx;L.ly=cy;L.lk=scale;L.ln=LITE.n;liteDraw(g,1,cx,cy)}
    s.setTransform(DPR,0,0,DPR,0,0);s.globalAlpha=1;s.globalCompositeOperation='source-over';s.imageSmoothingEnabled=false;s.drawImage(c,0,0,cw,ch);farWar(dt);
    for(const d of[0,1]){skyPut(DPR,shx,shy);skyShips(d?0:dt,d)}}finally{s.restore()}return true}
