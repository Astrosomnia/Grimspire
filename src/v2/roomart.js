/* ==== LIT PIXEL ART ==== (28 Dec, Jarred: "you're capable of great pixel art now, so let's ramp them up", "Let's have Doors look like doors", "Take Relics out of windows")
   The doors between floors and the plinth a Relic stands on. (The rooms behind the doors are their own sheets now: halls.js.) A picture here isn't painted, it's built and then lit: every pixel has a grey, a way it faces
   and what it belongs to, and the lamps do the rest. So one flame flickering moves every shadow in the room, and it all looks like the same place.
   raNew(w,h) gives a sheet with these to draw on it, back to front (k: how pale the stone is, 0 to 1):
     box a slab with worn edges   cyl a column   ball   poly a flat shape   wall coursed blocks   floor flagstones running away from you   lan a pointed opening
     px one pixel   glow a pixel that is its own light   dark deepens what's there
   raLight(R,lamps) works out each lamp once. raShow(R,cv,power) mixes them (power: how strong each is this frame) in flat, dithered steps. Looks only: nothing here is in the sim */
const RABAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function raNew(w,h){const n=w*h,R={w,h,a:new Float32Array(n),x:new Float32Array(n),y:new Float32Array(n),id:new Uint16Array(n),e:new Float32Array(n*3),em:new Uint8Array(n),wet:new Float32Array(n),n:1},rn=(i,j,s=0)=>v2h(i|0,j|0,s);
  const put=(x,y,k,nx=0,ny=0)=>{x|=0;y|=0;if(x<0||y<0||x>=w||y>=h)return;const i=y*w+x;R.a[i]=k;R.x[i]=nx;R.y[i]=ny;R.id[i]=R.n;R.em[i]=0;R.wet[i]=0};R.put=put;
  R.next=()=>{R.n++;return R};
  const wear=(x,y,k)=>k*(.9+.2*rn(x,y,7))*(.93+.14*rn(x>>2,y>>1,5));
  R.box=(x,y,W,H,k,o={})=>{R.n++;const b=o.b===undefined?1:o.b;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const l=i<b,r=i>=W-b,t=j<b,d=j>=H-b;if((l||r)&&(t||d)&&o.r)continue;put(x+i,y+j,wear(x+i,y+j,k)*(t?1.25:d?.6:1),l?-.7:r?.7:0,t?-.8:d?.7:0)}return R};
  R.cyl=(x,y,W,H,k,o={})=>{R.n++;for(let i=0;i<W;i++){const u=(i+.5)/W*2-1,fl=o.fl?Math.sin(i/W*Math.PI*o.fl*2)*.35:0;for(let j=0;j<H;j++)put(x+i,y+j,wear(x+i,(y+j)>>1,k)*(o.band&&j%o.band===0?.55:1),u*.95+fl,0)}return R};
  R.ball=(cx,cy,rx,ry,k,o={})=>{R.n++;for(let j=-Math.ceil(ry);j<=ry;j++)for(let i=-Math.ceil(rx);i<=rx;i++){const u=i/rx,v=j/ry;if(u*u+v*v>1||o.top&&j>0)continue;put(cx+i,cy+j,wear(cx+i,cy+j,k),u*.95,v*.95)}return R};
  R.poly=(pts,k,nx=0,ny=0,o={})=>{if(!o.same)R.n++;let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}for(let y=Math.floor(y0);y<=y1;y++){const xs=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if(a[1]>y+.5!==b[1]>y+.5)xs.push(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((a,b)=>a-b);
      for(let q=0;q+1<xs.length;q+=2){const A=Math.round(xs[q]),B=Math.round(xs[q+1]);for(let x=A;x<B;x++){const u=B-A>1?(x-A)/(B-A-1)*2-1:0;put(x,y,wear(x,y,k)*(o.fold?.82+.3*Math.sin((x-A)*o.fold+y*.04):1),nx+(o.rnd?u*o.rnd:0)+(o.fold?Math.cos((x-A)*o.fold+y*.04)*.5:0),ny)}}}return R};
  R.wall=(x,y,W,H,k,o={})=>{R.n++;const ch=o.ch||9,cw=o.cw||19,s=o.s||1;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const r=Math.floor((y+j)/ch),off=r%2*cw/2,c=Math.floor((x+i+off)/cw),u=(x+i+off)-c*cw,v=(y+j)-r*ch,t=rn(c,r,s),q=k*(.78+.4*t);
      if(v<1||u<1)put(x+i,y+j,k*.3);else put(x+i,y+j,wear(x+i,y+j,q)*(rn(x+i,y+j,s+9)>.985?.5:1),u<2?-.55:u>=cw-1?.55:(t-.5)*.18,v<2?-.6:v>=ch-1?.6:(rn(c,r,s+3)-.5)*.18)}
    for(let q=0;q<W*H/900;q++){let X=x+rn(q,1,s)*W|0,Y=y+rn(q,2,s)*H|0;for(let l=0;l<6+rn(q,3,s)*14;l++){put(X,Y,k*.25);X+=rn(q,l,s+5)<.5?0:rn(q,9,s)<.5?1:-1;Y++;if(Y>=y+H||X<x||X>=x+W)break}}return R};
  R.floor=(x,y,W,H,k,cx,o={})=>{R.n++;let yy=0,r=0;while(yy<H){const t=Math.min(H-yy,3+r*2.2|0),z=1+r*.34;for(let j=0;j<t;j++)for(let i=0;i<W;i++){const sw=22*z,u=(x+i-cx)+(r%2?sw/2:0)+1e4*sw,c=Math.floor(u/sw),f=u-c*sw,q=rn(c%997,r,3);if(j===t-1||f<1)put(x+i,y+yy+j,k*.28,0,-.8);else put(x+i,y+yy+j,wear(x+i,y+yy+j,k*(.75+.4*q)),(q-.5)*.12,j===0?-.98:-.86);const I=(y+yy+j)*w+x+i;if(x+i>=0&&x+i<w&&y+yy+j<h)R.wet[I]=(o.wet||0)*(rn((x+i)>>4,(y+yy+j)>>2,8)*.6+.5)*(j===t-1?.4:1)}yy+=t;r++}return R};
  // a pointed opening from (x,y), W across and H tall: calls f for every pixel in it, with how far in from the edge it is
  R.lan=(x,y,W,H,f,o={})=>{const a=W/2,rise=o.rise||W*.95,rr=(a*a+rise*rise)/(2*a);for(let j=0;j<H;j++){const half=j>=rise?a:Math.sqrt(Math.max(0,rr*rr-(rise-j)*(rise-j)))-(rr-a);for(let i=Math.ceil(a-half);i<a+half;i++)f(x+i|0,y+j|0,Math.min(half-Math.abs(i+.5-a),H-1-j+99*(o.open||0),j>=rise?99:(half-Math.abs(i+.5-a))*1.2),i-a)}return R};
  // stone round a pointed opening, in n steps going in
  R.arch=(x,y,W,H,k,n=3,o={})=>{for(let s=0;s<n;s++){R.n++;const d=(n-s)*(o.d||3);R.lan(x-d,y-d*1.5,W+d*2,H+d*1.5,(X,Y,e,u)=>{const c=(o.vou&&Y%o.vou===0)?.45:1;put(X,Y,wear(X,Y,k*(1-.13*s))*c,e<1.5?Math.sign(u)*.8:-Math.sign(u)*.45,e<1.5?-.5:.2)},{rise:(W+d*2)*.95,open:1})}return R};
  R.px=(x,y,k,nx,ny)=>{put(x,y,k,nx,ny);return R};
  R.glow=(x,y,W,H,c)=>{const q=typeof c==='string'?v2rgb(c).map(v=>v/255):c;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=x+i|0,Y=y+j|0;if(X<0||Y<0||X>=w||Y>=h)continue;const I=Y*w+X;R.em[I]=1;R.e[I*3]=q[0];R.e[I*3+1]=q[1];R.e[I*3+2]=q[2];R.id[I]=R.n}return R};
  /* something alive: any number of rounded pieces melted into one form and lit as one, so an arm is an arm and not a string of sausages (31 Dec, Jarred: "the arms look like a puppets arms").
     c: [x,y,r, x,y,r, group, tag, lift]. Group 0 melts together. Other groups are fingers: each melts into group 0 but keeps a crease against its neighbours. k: a grey, or f(x,y,tag,along).
     o.s how soft the joins are, o.only tags to paint (the rest still shape it), o.id paint as part of something already there; o.kin a new layer, but with no line where it leaves that one. Gives back its id */
  R.flesh=(c,k,o={})=>{const s=o.s===undefined?6:o.s,keep=R.n,id=o.id||++R.n;let x0=w,y0=h,x1=0,y1=0;for(const p of c){const r=Math.max(p[2],p[5])+2;x0=Math.min(x0,p[0]-r,p[3]-r);x1=Math.max(x1,p[0]+r,p[3]+r);y0=Math.min(y0,p[1]-r,p[4]-r);y1=Math.max(y1,p[1]+r,p[4]+r)}x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(w-1,Math.ceil(x1));y1=Math.min(h-1,Math.ceil(y1));
    const W=x1-x0+1,V=y1-y0+1,Z=new Float32Array(W*V),T=new Int16Array(W*V),U=new Float32Array(W*V),C=new Float32Array(W*V).fill(1),mx=(a,b,q)=>{const e=q>0?Math.max(q-Math.abs(a-b),0)/q:0;return Math.max(a,b)+e*e*q*.25};
    for(let y=0;y<V;y++)for(let x=0;x<W;x++){const X=x+x0+.5,Y=y+y0+.5,G={};let bz=-1e9,bi=0,bt=0;c.forEach((p,i)=>{const dx=p[3]-p[0],dy=p[4]-p[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((X-p[0])*dx+(Y-p[1])*dy)/l)):0,r=p[2]+(p[5]-p[2])*t,D=Math.hypot(X-p[0]-dx*t,Y-p[1]-dy*t),z=(D<r?Math.sqrt(r*r-D*D):-(D-r)*1.6)+(D<r?(p[8]||0)*(1-D/r*D/r):0),g=p[6]||0;if(z>bz){bz=z;bi=i;bt=t}G[g]=G[g]===undefined?z:mx(G[g],z,g?1.5:s)});
      let f=-1e9,f2=-1e9;for(const g in G)if(+g){if(G[g]>f){f2=f;f=G[g]}else if(G[g]>f2)f2=G[g]}const b=G[0]===undefined?-1e9:G[0],q=y*W+x;Z[q]=f>-1e8?b>-1e8?mx(b,f,2.2):f:b;if(f2>-.6&&f-f2<1.1&&f>b-1)C[q]=.42;T[q]=bi;U[q]=bt}
    R.n=id;if(o.kin)(R.kin=R.kin||{})[id]=o.kin;for(let y=0;y<V;y++)for(let x=0;x<W;x++){const q=y*W+x;if(Z[q]<=0)continue;const tg=c[T[q]][7];if(o.only&&!o.only.includes(tg))continue;const at=(a,b)=>Math.max(-1,Z[Math.max(0,Math.min(V-1,b))*W+Math.max(0,Math.min(W-1,a))]),gx=(at(x-1,y)-at(x+1,y))*.5,gy=(at(x,y-1)-at(x,y+1))*.5,m=Math.sqrt(1+gx*gx+gy*gy),X=x+x0,Y=y+y0,kk=typeof k==='function'?k(X,Y,tg,U[q]):k;if(kk===null)continue;put(X,Y,kk*C[q]*(.93+.14*rn(X,Y,3)),gx/m*.96,gy/m*.96)}
    R.n=Math.max(keep,id);return id};
  R.dark=(x,y,W,H,f)=>{for(let j=Math.max(0,y|0);j<Math.min(h,y+H);j++)for(let i=Math.max(0,x|0);i<Math.min(w,x+W);i++)R.a[j*w+i]*=typeof f==='function'?f(i-x,j-y):f;return R};
  R.chain=(x,y,H,k=.5)=>{R.n++;for(let j=0;j<H;j++){const q=j%5;if(q<3){put(x-1,y+j,k,-.6,0);put(x+1,y+j,k*.8,.6,0);if(q===0||q===2)put(x,y+j,k,0,-.4)}else put(x,y+j,k*.9)}return R};
  R.candle=(x,y,H,o={})=>{R.n++;for(let j=0;j<H;j++){put(x,y-j,.95,-.4,0);put(x+1,y-j,.8,.5,0)}if(rn(x,y)<.5)put(x-1,y-H+2,.9,-.7,0);R.flames=R.flames||[];R.flames.push([x,y-H,rn(x,y,2)*9]);return R};
  R.skull=(x,y,k=.7,z=1)=>{R.ball(x,y,4*z,3.6*z,k);R.box(x-2*z,y+2*z,4*z+1,3*z,k*.9,{b:0});for(const s of[-1,1]){put(x+s*2*z,y+1,.05);put(x+s*2*z-(s>0?1:0),y+1,.05)}put(x,y+2*z,.1);for(let i=-1;i<2;i++)put(x+i*2,y+4*z,.3);return R};
  return R}
/* lamps: {x,y,z how far out from the wall, r reach, c colour, i strength, air how much it lights the dust, sq squashes its reach} */
function raLight(R,L){const{w,h}=R,n=w*h,out=[];
  // a dark line where one thing stands in front of another
  const ed=new Float32Array(n).fill(1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=R.id[i];if(!k)continue;const K=j=>R.id[j]>k&&!(R.kin&&R.kin[R.id[j]]===k);if(x<w-1&&K(i+1)||x&&K(i-1)||y&&K(i-w))ed[i]=.38;else if(y<h-1&&K(i+w))ed[i]=.62}
  for(const l of L){const F=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!R.id[i])continue;const dx=l.x-x,dy=(l.y-y)*(l.sq||1),z=l.z||18,d=Math.sqrt(dx*dx+dy*dy+z*z),nx=R.x[i],ny=R.y[i],nz=Math.sqrt(Math.max(.05,1-nx*nx-ny*ny)),dot=(nx*dx+ny*dy+nz*z)/d,q=Math.sqrt(dx*dx+dy*dy)/l.r,f=l.i/(1+3*q*q)*Math.max(0,1-q*.55);if(f<=0)continue;F[i]=R.a[i]*Math.max(.05,dot)*f*ed[i]+(l.air||0)*f*f*.5}
    // wet stone: whatever stands above the floor's edge lies in it, upside down and broken up
    out.push({F,c:(typeof l.c==='string'?v2rgb(l.c).map(v=>v/255):l.c),l})}
  R.L=out;return R}
function raShow(R,cv,power,extra){const{w,h}=R;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const g=cv.getContext('2d'),im=R.im||(R.im=g.createImageData(w,h)),d=im.data,L=R.L,m=L.length,P=L.map((l,i)=>(power&&power[i]!==undefined?power[i]:1)),N=15,wy=R.wetY||h,E=R.edge;
  const at=(i,o)=>{let r=.012,q=.013,b=.017;for(let k=0;k<m;k++){const f=L[k].F[i]*P[k];if(!f)continue;const c=L[k].c;r+=f*c[0];q+=f*c[1];b+=f*c[2]}o[0]=r;o[1]=q;o[2]=b},o=[0,0,0],t=[0,0,0];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,j=i*4;d[j+3]=255;let sh=1;if(E){const q=E[i];if(q<=0||q<11&&q/11<=(RABAY[(y&3)*4+(x&3)]+.5)/16){d[j]=d[j+1]=d[j+2]=0;continue}if(q<34)sh=.16+.84*Math.max(0,(q-4)/30)}if(!R.id[i]){d[j]=d[j+1]=d[j+2]=0;continue}
    if(R.em[i]){o[0]=R.e[i*3];o[1]=R.e[i*3+1];o[2]=R.e[i*3+2]}else{at(i,o);const s=R.wet[i];if(s>0&&y>=wy){const sy=wy-1-((y-wy)*1.7|0)+((x>>1)+y&1),sx=x+Math.round(Math.sin(y*2.1+(R.t||0)*1.7)*(1+(y-wy)*.03));if(sy>0&&sx>=0&&sx<w){const q=sy*w+sx;if(R.em[q]){t[0]=R.e[q*3];t[1]=R.e[q*3+1];t[2]=R.e[q*3+2]}else at(q,t);const k=s*.6;o[0]+=t[0]*k;o[1]+=t[1]*k;o[2]+=t[2]*k}}}
    const z=(RABAY[(y&3)*4+(x&3)]+.5)/16;for(let c=0;c<3;c++){const v=sh*Math.pow(Math.max(0,Math.min(1,(o[c]*1.12-.02)/(1+o[c]*.2))),.74);d[j+c]=Math.min(255,Math.floor(v*N+z*.9)/N*255)}}
  g.putImageData(im,0,0);if(extra)extra(g);
  // flames last: three flat colours, leaning
  for(const[x,y,s]of R.flames||[]){if(E&&(E[y*w+x]||0)<14)continue;const T=(R.t||0)*9+s,u=Math.sin(T)+Math.sin(T*1.7+s)*.6,H=u>.4?5:4,l=u>.9?1:u<-.9?-1:0,F=(c,X,Y,W,Q)=>{g.fillStyle=c;g.fillRect(X,Y,W,Q)};F('#ff8a1e',x,y-3,2,3);F('#ffd27a',x,y-H+1,2,H-2);F('#fff6dc',x+(u>0?1:0),y-2,1,2);F('#ff8a1e',x+(l>0?1:0),y-H,1,1)}return cv}
/* ---- the doors ---- 112 x 156: a stone arch in the dark, a leaf of oak and iron, and light round the edges of it in the room's own colour. open: 0 shut, 1 ajar */
function raDoor(k,open){const W=112,H=156,R=raNew(W,H),cx=56,fy=136,gl={glz:'#ffc64a',altar:'#ff2a38',vat:'#7dff52',confess:'#ffb43a',arms:'#5ab8ff',bell:'#dfe6ff',odd:'#b9a4ff'}[k],G=v2rgb(gl).map(v=>v/255),x=24,w=64,y=26,h=fy-y;
  R.wall(0,0,W,fy,.4,{s:k.length,cw:17,ch:8});R.floor(0,fy,W,H-fy,.5,cx,{wet:.8});R.wetY=fy;R.arch(x,y,w,h,.62,3,{vou:8,d:4});
  for(const s of[-1,1]){const X=cx+s*46;R.cyl(X-4,48,8,fy-48,.6,{fl:2});R.box(X-6,44,12,5,.72);R.box(X-6,fy-6,12,7,.68)}
  // the light behind it
  R.n++;R.lan(x,y,w,h,(a,b,e,u)=>{const q=.95-.4*Math.abs(u)/32;R.glow(a,b,1,1,G.map(v=>v*q+.08))},{rise:60,open:1});
  // the leaf. Ajar, it swings in: narrower, and its far edge shorter
  const gap=open?17:2,lx=x+2;R.n++;R.lan(x,y,w,h,(a,b,e,u)=>{const i=a-lx;if(i<0||a>=x+w-gap||e<1.4)return;const f=open?1-i/(w-gap)*.0:1,pl=Math.floor(i/7),v=i%7,g=v2h(pl,b>>3,4)*.2+v2h(a,b,3)*.1;R.put(a,b,(v===0?.08:.3+g)*f,v===1?-.55:v===6?.5:(v2h(pl,1)-.5)*.2-(open?.25:0),0)},{rise:60,open:1});
  const strap=yy=>{R.n++;for(let a=lx;a<x+w-gap-1;a++){const i=a-lx;for(let j=0;j<5;j++)if(!(i>w-gap-12&&(j===0||j===4)))R.put(a,yy+j,.72,0,j<1?-.8:j>3?.8:0);if(i%9===4)R.ball(a,yy+2,1.4,1.4,.95)}};strap(62);strap(fy-22);
  const m=lx+(w-gap)/2-1|0,my=86,E=(c,...q)=>R.glow(...q,c);
  // its sign, cut right through the wood
  R.n++;if(k==='glz'){R.ball(m,my,15,15,.6);R.n++;for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){const d=Math.hypot(i,j);if(d>12)continue;const a=(Math.atan2(i,-j)/6.2832+1)%1*8,q=Math.floor(a),v=Math.min(a-q,1-(a-q))*6.28/8*d,C=[V2.C.ruby,V2.C.amber,V2.C.cobalt,V2.C.viridian,V2.C.violet,V2.C.cyan,V2.C.magenta,V2.C.gold][q];if(d<3.4)E('#fff3cf',m+i,my+j,1,1);else if(d<4.6||v<.8||d>11.2)R.put(m+i,my+j,.12);else E(i+j<-7?ftMix(C,'#ffffff',.35):C,m+i,my+j,1,1)}}
  else{R.box(m-13,my-15,27,31,.42,{b:2});R.n++;if(k==='altar'){R.poly([[m,my-11],[m+8,my+3],[m+5,my+10],[m-5,my+10],[m-8,my+3]],.05);R.n++;for(let j=-11;j<=11;j++)for(let i=-8;i<=8;i++){const r=j<0?(j+11)*.62:Math.sqrt(Math.max(0,1-Math.pow((j-1)/10,2)))*7.4;if(Math.abs(i)<=r)E(i<-2&&j>-1&&j<6&&i>-5?'#ff9aa0':gl,m+i,my+j,1,1)}}
    else if(k==='vat'){E(gl,m-6,my-10,13,1);E(gl,m-6,my+10,13,1);E(gl,m-6,my-10,1,20);E(gl,m+6,my-10,1,20);E(gl,m-1,my-6,3,3);E(gl,m-2,my-3,5,6);E(gl,m-2,my+3,2,5);E(gl,m+1,my+3,2,5)}
    else if(k==='odd'){const Q=['..#####..','.##...##.','##.....##','##.....##','.......##','......##.','....###..','....##...','....##...','.........','....##...','....##...'];Q.forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==='#')E(j<4&&i<4?'#efe8ff':gl,m-4+i,my-11+j*2-(j>5?j-5>4?2:0:0),1,2)})}
    else if(k==='bell'){for(let j=-10;j<=8;j++){const u=(j+10)/18,hw=j<-8?1:j>5?9:Math.round(3+Math.pow(u,2.2)*6);for(let i=-hw;i<=hw;i++)if(j!==4)E(i<-hw*.3?'#ffffff':gl,m+i,my+j,1,1)}E(gl,m-1,my+9,3,3)}
    else if(k==='arms'){for(const[X,t]of[[-9,3],[-2,-2],[5,3]]){for(let j=t-7;j<=9;j++){const u=j-(t-7),hw=u<2?0:u<4?1:2;for(let i=-hw;i<=hw;i++)if(j!==6)E(i<0?'#d6efff':gl,m+X+2+i,my+j,1,1)}}}
    else for(let j=-11;j<=11;j++)for(let i=-9;i<=9;i++)if((i+j+40)%6&&(i-j+40)%6)E(gl,m+i,my+j,1,1)}
  // a ring to pull
  {const X=x+w-gap-9;R.ball(X,104,2.5,2.5,.95);R.n++;for(let a=0;a<6.28;a+=.12)R.put(X+Math.cos(a)*4,109+Math.sin(a)*5,.85,Math.cos(a)*.7,Math.sin(a)*.7)}
  R.box(16,fy,80,5,.66,{b:1});
  R.candle(9,fy+3,9);R.candle(13,fy+5,6);R.candle(100,fy+4,11);R.candle(104,fy+6,5);
  raLight(R,[{x:open?x+w-6:cx,y:fy+4,z:16,r:open?96:58,c:G,i:open?1.7:.95,air:.1},{x:cx,y:70,z:34,r:open?80:58,c:G,i:open?.8:.45,air:.05},{x:11,y:122,z:18,r:60,c:[1,.84,.62],i:.9},{x:102,y:122,z:18,r:60,c:[1,.84,.62],i:.9},{x:40,y:-30,z:60,r:150,c:[.8,.88,1],i:1}]);return R}

/* ---- a Relic on its plinth ---- at any size a card asks for */
function flowRelic(o,w,h){const big=h>90,R=raNew(w,h),cx=w>>1,fy=Math.round(h*(big?.9:.92)),pw=big?46:26,py=Math.round(h*(big?.63:.62));R.wall(0,0,w,fy,.4,{s:o.relic.length+3,cw:big?17:12,ch:big?8:6});R.floor(0,fy,w,h-fy,.5,cx,{wet:.5});R.wetY=fy;
  const nw=Math.round(w*(big?.62:.72)),nx=cx-(nw>>1),ny=Math.round(h*.11);R.arch(nx,ny,nw,fy-ny,.6,big?3:1,{vou:7,d:big?3:2});R.n++;R.lan(nx,ny,nw,fy-ny,(a,b,e,u)=>R.put(a,b,.16+.05*v2h(a>>2,b>>2,3),-Math.sign(u)*(e<5?.75:.15),0),{rise:nw*.9,open:1});
  // the plinth: cap, drum, foot
  if(big){R.cyl(cx-14,py+9,28,fy-py-15,.62,{fl:4});R.box(cx-pw/2+3,py+5,pw-6,5,.66,{b:1});R.box(cx-pw/2,py,pw,6,.82,{b:2});R.box(cx-19,fy-8,38,5,.66,{b:1});R.box(cx-23,fy-4,46,6,.72,{b:2})}else{R.box(cx-8,py+4,16,fy-py-4,.55,{b:1});R.box(cx-pw/2,py,pw,4,.8,{b:1});R.box(cx-11,fy-3,22,4,.68,{b:1})}
  if(big){R.candle(nx+3,fy+2,8);R.candle(nx+7,fy+4,5);R.candle(nx+nw-6,fy+3,10)}
  const c='#ffd98a',C=v2rgb(c).map(v=>v/255);raLight(R,[{x:cx,y:py-14,z:20,r:h*.46,c:C,i:1.25,air:.13},{x:cx,y:-h*.25,z:40,r:h*1.05,c:[.82,.9,1],i:1.15,sq:.9},{x:cx+w*.5,y:h*.4,z:40,r:h*.7,c:[.8,.88,1],i:.35}]);
  const cv=mk(w,h);raShow(R,cv);const g=cv.getContext('2d'),rc=relIcon(o.relic,1),s=big?40:20;g.imageSmoothingEnabled=false;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(cx-s*.3,py,s*.6,2);
  // it stands on its lowest pixel, not on the edge of its grid
  let bot=19;try{const d=rc.getContext('2d').getImageData(0,0,20,20).data;find:for(bot=19;bot>0;bot--)for(let x=0;x<20;x++)if(d[(bot*20+x)*4+3]>40)break find}catch(e){}
  g.drawImage(rc,cx-s/2,py-Math.round((bot+1)*s/20)+1,s,s);return cv}
