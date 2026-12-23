/* ==== EFFECTS as pixel art ====
   Fire, smoke, shock and spray used to be translucent circles. Now they're flat-toned sprites on the world's own grid
   (1 effect pixel = 1 world px), baked once and stamped. Draw-only: the sim's particles are untouched, only how they look. */
const FXR={fire:['#fffbe6','#ffe08a','#ffae2e','#f2661a','#a92a14','#4a1712'],arc:['#ffffff','#cfe9ff','#8ab4ff','#6a5cff','#3c2596','#1c1240'],holy:['#fffdf0','#fff0b0','#ffd25a','#e09a24','#8a5314','#3c2410'],cyan:['#f4ffff','#a8fbff','#3fe6f5','#168fb0','#0f4a68','#0a2436'],acid:['#fbffe0','#dcff8a','#97eb6a','#4aa83a','#235c26','#10280f']};
const FXS=[['#59627a','#3b4256','#262b3a','#171b26'],['#8e98ae','#667089','#454d63','#2d3344'],['#cfe0ea','#9fb8c8','#708a9d','#4a6072']];
const FXB={};
function fxN(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=v2h(xi,yi,s),b=v2h(xi+1,yi,s),c=v2h(xi,yi+1,s),d=v2h(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fxHex=h=>{const c=v2rgb(h);return(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0};
/* value noise, tabled once: 256 x 256, eight samples to a cell */
function fxTile(){if(FXB.tile)return FXB.tile;const T=new Float32Array(65536),G=new Float32Array(1024);for(let i=0;i<1024;i++)G[i]=v2h(i,17);const s=t=>t*t*(3-2*t);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const xi=x>>3,yi=y>>3,u=s((x&7)/8),v=s((y&7)/8),a=G[yi*32+xi],b=G[yi*32+(xi+1&31)],c=G[(yi+1&31)*32+xi],d=G[(yi+1&31)*32+(xi+1&31)];T[y<<8|x]=a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}return FXB.tile=T}
/* one explosion: a strip of 14 frames. A white heart, a rolling fireball that tears open, then smoke eaten away from inside */
function fxBoomBake(N,ramp,sd){const key=N+ramp+sd;if(FXB[key])return FXB[key];const F=14,c=mk(N*F,N),g=c.getContext('2d'),im=g.createImageData(N*F,N),D=new Uint32Array(im.data.buffer),R=FXR[ramp].map(fxHex),K=[fxHex('#4b5164'),fxHex('#343a4b'),fxHex('#212634'),fxHex('#141823')];
  const nb=N>150?17:N>80?13:9,B=[];for(let i=0;i<nb;i++){const a=i/nb*6.283+v2h(i,sd,1)*.7;B.push([a,.34+.62*v2h(i,sd,2),.12+.11*v2h(i,sd,3),v2h(i,sd,4)])}
  const h=N/2,fq=N>150?.055:N>80?.085:.13,NT=fxTile();
  for(let f=0;f<F;f++){const u=f/(F-1),out=1-Math.pow(1-u,2.6),P=[[h,h,N*(.13+.2*Math.min(1,u*5))*(1-Math.max(0,u-.3)*1.1)]];
    for(const[a,d,r,q]of B){const dd=N*.36*d*out;P.push([h+Math.cos(a)*dd,h+Math.sin(a)*dd-N*.10*u*u*(1+q),N*r*(.55+.65*Math.min(1,u*3.2))*(1-u*.42)])}
    const er=u<.5?0:(u-.5)/.5;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){let q2=1.83,bp=null;for(const p of P){if(p[2]<=0)continue;const ex=x-p[0],ey=y-p[1],e=(ex*ex+ey*ey)/(p[2]*p[2]);if(e<q2){q2=e;bp=p}}if(!bp)continue;const m=1-Math.sqrt(q2),ux=(bp[1]-y)/bp[2];
      const n=NT[((y*fq+u*2.4)*8&255)<<8|((x*fq+sd*7)*8&255)]*.65+NT[((y*fq*2.3+u*4)*8+91&255)<<8|((x*fq*2.3+sd*3)*8+37&255)]*.35,e=m+(n-.5)*.62;if(e<=0)continue;if(er>0&&n<er*1.02-.06+(1-m)*.12)continue;
      const T=(1-u)*1.55+m*.62+(n-.5)*.7-.62;let k;if(T>1.0)k=R[0];else if(T>.72)k=R[1];else if(T>.46)k=R[2];else if(T>.22)k=R[3];else if(T>.02)k=R[4];else if(T>-.1)k=R[5];else k=K[ux>.32?0:ux>-.05?1:ux>-.4?2:3];
      D[y*N*F+f*N+x]=k}}
  g.putImageData(im,0,0);return FXB[key]={c,N,F}}
/* puffs for drifting smoke and loose flame: s = radius, k = palette, 4 stages of being eaten away */
function fxPuff(r,k,st,fire){const key='p'+r+'_'+k+'_'+st+(fire||'');let c=FXB[key];if(c)return c;const N=r*2+3;c=mk(N,N);const g=c.getContext('2d'),h=r+1,sd=r*7+k*3;
  const P=[[h,h,r*.78],[h-r*.42,h+r*.18,r*.55],[h+r*.44,h+r*.1,r*.52],[h+r*.08,h-r*.42,r*.52]];const C=fire?FXR[fire]:FXS[k];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let m=-9,ly=0;for(const p of P){const e=1-Math.hypot(x-p[0],y-p[1])/p[2];if(e>m){m=e;ly=(p[1]-y)/p[2]-(x-p[0])/p[2]*.3}}if(m<=0)continue;const n=fxN(x*.32+sd,y*.32+st*1.7,sd);if(n<st*.24-.02)continue;
    if(fire){const T=m*.9+(n-.5)*.5+.75-st*.3;g.fillStyle=C[T>1.02?0:T>.8?1:T>.56?2:T>.34?3:4]}else g.fillStyle=C[ly>.38?0:ly>-.02?1:ly>-.42?2:3];g.fillRect(x,y,1,1)}
  return FXB[key]=c}
const FXL=[];
function fxBoom(x,y,r,o){if(r<10)return;const ramp=o.am?'arc':o.fx||(o.hot?'cyan':o.big?'acid':'fire');const N=r<20?48:r<32?72:r<58?112:r<95?168:128;FXL.push({x,y,t:0,fl:RR()<.5?-1:1,z:.9+RR()*.24,d:(o.big?1.05:r<20?.42:r<58?.62:.8)*(.88+RR()*.26),B:fxBoomBake(N,ramp,ramp==='fire'?FXK.n++%(N<150?3:2)+1:1),r,ramp});if(FXL.length>24)FXL.shift();
  {const dx=cw/2-(x-cam.x)*scale,dy=ch/2-(y-cam.y)*scale,d=Math.hypot(dx,dy)||1,v=Math.min(13,r*.16);FXK.dx+=dx/d*v;FXK.dy+=dy/d*v}}
const FXK={dx:0,dy:0,n:0};
/* the view is knocked away from a blast and swings back: a shove, on top of the shake */
function fxKick(dt){const k=Math.exp(-dt*11);FXK.dx*=k;FXK.dy*=k;return reduce?[0,0]:[FXK.dx,FXK.dy]}
/* behind the fighters: smoke. in front: fire, the blast itself, the shock */
function fxSmoke(p,a){const r=Math.max(2,Math.min(26,Math.round(p.s))),k=p.c<60?0:p.c<88?1:2,st=a>.62?0:a>.42?1:a>.22?2:3;const c=fxPuff(r>12?r-r%2:r,k,st);ctx.drawImage(c,Math.round(p.x-c.width/2),Math.round(p.y-c.height/2))}
function fxFire(p,a){const r=Math.max(2,Math.min(20,Math.round(p.s*.92))),st=a>.7?0:a>.45?1:a>.22?2:3;const c=fxPuff(r>10?r-r%2:r,0,st,p.hot?'cyan':'fire');ctx.drawImage(c,Math.round(p.x-c.width/2),Math.round(p.y-c.height/2))}
function fxBooms(){const dt=FRAME_DT||.016;for(let i=FXL.length-1;i>=0;i--){const e=FXL[i];e.t+=S.hitstop>0?dt*.15:S.slow?dt*.45:dt;const u=e.t/e.d;if(u>=1){FXL.splice(i,1);continue}const f=Math.min(e.B.F-1,u*e.B.F|0),N=e.B.N,s=e.r>=95?2:1;
      if(f<11)fxPutBoom(e,f,N,s)}}
// no two alike: mirrored or not, a little bigger or smaller, quicker or slower
function fxPutBoom(e,f,N,s){const w=Math.round(N*s*(e.z||1));if(e.fl<0){ctx.save();ctx.translate(Math.round(e.x),0);ctx.scale(-1,1);ctx.drawImage(e.B.c,f*N,0,N,N,-(w>>1),Math.round(e.y-w/2),w,w);ctx.restore()}else ctx.drawImage(e.B.c,f*N,0,N,N,Math.round(e.x)-(w>>1),Math.round(e.y-w/2),w,w)}
function fxBoomSmoke(){for(const e of FXL){const u=e.t/e.d,f=Math.min(e.B.F-1,u*e.B.F|0),N=e.B.N,s=e.r>=95?2:1;if(f>=11){ctx.globalAlpha=.7;fxPutBoom(e,f,N,s);ctx.globalAlpha=1}}}
/* the shock: a stepped ring of short dashes rather than a thin perfect circle */
function fxRing(p,a){const r=p.r*(1-a*.7),n=Math.max(12,Math.min(220,r*(a>.5?2.6:1.5)|0)),w=a>.66?3:a>.33?2:1,c=p.col||[255,240,210];ctx.fillStyle=rgba(c,Math.min(1,a*1.25));for(let i=0;i<n;i++){if(a<.6&&v2h(i/3|0,p.r|0,3)>a*1.6)continue;const q=i/n*6.283,x=Math.round(p.x+Math.cos(q)*r),y=Math.round(p.y+Math.sin(q)*r);ctx.fillRect(x-w/2,y-w/2,w,w)}}
/* muzzle: a four-point star for two frames */
const FXM=[];function fxMuzzle(x,y,col){FXM.push({x,y,t:0,a:S.active?Math.atan2(...aimVec(S.active).slice(0,2).reverse()):0,c:col})}
function fxMuzzles(){for(let i=FXM.length-1;i>=0;i--){const m=FXM[i];m.t+=FRAME_DT||.016;if(m.t>.09){FXM.splice(i,1);continue}const L=m.t<.045?17:10;ctx.save();ctx.translate(Math.round(m.x),Math.round(m.y));for(const[l,w,k]of[[L,3,'#ffae2e'],[L*.7,2,'#fff3cf']]){ctx.fillStyle=k;for(let d=0;d<l;d++){const h=Math.max(1,w*(1-d/l)*2|0);ctx.fillRect(Math.round(Math.cos(m.a)*d)-h/2,Math.round(Math.sin(m.a)*d)-h/2,h,h)}for(const s of[-1,1])for(let d=0;d<l*.45;d++)ctx.fillRect(Math.round(-Math.sin(m.a)*d*s),Math.round(Math.cos(m.a)*d*s),w>2?2:1,w>2?2:1)}ctx.fillRect(-2,-2,4,4);ctx.restore()}}
/* baked a size at a time while the title is up, so the first shot of a battle never hitches */
{const J=[];for(const N of[48,72,112,168])for(const v of N<150?[1,2,3]:[1,2])J.push([N,'fire',v]);for(const[N,r]of[[72,'arc'],[168,'arc'],[72,'cyan'],[112,'cyan'],[128,'acid']])J.push([N,r,1]);
  const go=()=>{const j=J.shift();if(!j)return;fxBoomBake(...j);setTimeout(go,90)};setTimeout(go,900)}
