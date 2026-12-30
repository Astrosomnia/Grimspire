/* ==== LIT PIXEL ART ==== (28 Dec, Jarred: "you're capable of great pixel art now, so let's ramp them up", "Let's have Doors look like doors", "Take Relics out of windows")
   The rooms between floors, the doors to them and the plinth a Relic stands on. A picture here isn't painted, it's built and then lit: every pixel has a grey, a way it faces
   and what it belongs to, and the lamps do the rest. So one flame flickering moves every shadow in the room, and it all looks like the same place.
   raNew(w,h) gives a sheet with these to draw on it, back to front (k: how pale the stone is, 0 to 1):
     box a slab with worn edges   cyl a column   ball   poly a flat shape   wall coursed blocks   floor flagstones running away from you   lan a pointed opening
     px one pixel   glow a pixel that is its own light   dark deepens what's there
   raLight(R,lamps) works out each lamp once. raShow(R,cv,power) mixes them (power: how strong each is this frame) in flat, dithered steps. Looks only: nothing here is in the sim */
/* How a room ends. (31 Dec, Jarred: "Can you also bleed out the edges of the rooms? ... I'd love an uneven edge on ours", then "It should still be contained in black ... the contents of the frame should bleed out") The light gives out before the wall
   does: courses of stone run on to different lengths, go dark, then break up into solid black, so it's a room you're peering into. Nothing shows behind it. raEdge says how far inside that edge each pixel is; raShow dims the last of it and thins it to
   nothing on the same grid the shading uses. vis: how much of the picture's width can be seen (a phone crops it, and the edge has to come in with it) */
const raEdge=(w,H,vis,floor,s=1,t0=0,h=H)=>{const D=new Float32Array(w*H),hw=Math.min(w,vis)/2,k=hw/192,tj=x=>v2h(x>>4,3,s)*7+v2h(x>>2,5,s)*2;floor-=t0;D.fill(-1);for(let y=0;y<h;y++){const r=y<floor?Math.floor(y/9):90+Math.floor((y-floor)/5),J=[0,1].map(q=>v2h(r,q+1,s)*17+v2h(r>>1,q+4,s)*8+v2h(y>>1,q+7,s)*2);
    const c=(y<78?Math.pow((78-y)/78,2)*88*k:0)+(y>h-26?Math.pow((y-h+26)/26,1.8)*34*k:0);for(let x=0;x<w;x++){const u=x+.5-w/2,a=hw-2-c-J[u<0?0:1]-Math.abs(u),b=y-1-tj(x),d=(h-1-y)-v2h(x>>3,9,s)*3+5;D[(y+t0)*w+x]=Math.min(a,b*1.4,d*1.6)}}return D};
/* the same edge for a picture that isn't one of ours (the Glazier's), as a mask to lay over it */
let RA_MASK='';const raMask=()=>{if(RA_MASK)return RA_MASK;const w=200,h=112,D=raEdge(w,h,w,h-14,5),c=mk(w,h),g=c.getContext('2d'),im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0,q=Math.max(0,Math.min(1,D[i]/11));im.data[i*4+3]=q>(RABAY[(y&3)*4+(x&3)]+.5)/16?255:0}g.putImageData(im,0,0);return RA_MASK=`url(${c.toDataURL()})`};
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
/* somebody seen from behind, the same figure that stands under the Great Window, for size */
function raTrooper(R,x,fy,z=1,o={}){const M=['....kkkk.....','...kkkkkk....','...kkkkkk....','...kkkkkk....','....kkkk.....','..kkkkkkkk...','.kkkdddkkkk..','.kkkdddkkkk..','.kkkdddkkkkg.','.kkkdddkkkkg.','.kkkkkkkkkkg.','.kkkkkkkkkkg.','..kkkkkkkk.g.','..kkkkkkkk.gg','..kkkkkkkk..g','..kkkkkkkk..g','.kkkkkkkkkk.g','.kkkkkkkkkk..','.kkkkkkkkkk..','.kkkkkkkkkkk.','...kkk.kkk...','...kkk.kkk...','..kkkk.kkkk..'];
  const K=['....kkkk.....','...kkkkkk....','...kkkkkk....','....kkkk.....','..kkkkkkkk...','.kkkdddkkkk..','.kkkdddkkkk..','.kkkdddkkkk..','.kkkkkkkkkk..','.kkkkkkkkkkk.','.kkkkkkkkkkk.','.kkkkkkkkkkkk','kkkkkkkkkkkkk','kkkkkkkkkkkkk'],P=o.kneel?K:M;R.n++;
  P.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c==='.')continue;const L=!r[i-1]||r[i-1]==='.',Q=!r[i+1]||r[i+1]==='.',U=!P[j-1]||!P[j-1][i]||P[j-1][i]==='.';/* the light's in front of them: dark, with an edge */for(let a=0;a<z;a++)for(let b=0;b<z;b++){const e=L&&a===0||Q&&a===z-1||U&&b===0;R.put(x+(i-6)*z+a,fy-(P.length-j)*z+b,e?.95:c==='g'?.12:c==='d'?.03:.07,L?-.5:Q?.5:0,U?-.6:0)}}});return R}

/* ---- the three rooms ---- 384 x 176. What can change while you're in one is in st, and redrawn when it does */
const RAW=384,RAH=176,RAF=138;// size, and where the floor meets the back wall
function raChamber(R,o={}){const cx=RAW/2;// a vaulted cell cut out of the dark: back wall, ribs, floor
  R.lan(38,4,308,RAH,(X,Y,e)=>{},{});
  R.wall(0,0,RAW,RAF,.44,{s:o.s||1});R.floor(0,RAF,RAW,RAH-RAF,.5,cx,{wet:o.wet===undefined?.7:o.wet});R.wetY=RAF;
  // three bays of blind arches along the wall
  for(const[x,w,y]of o.bays||[[60,52,34],[272,52,34]]){R.arch(x,y,w,RAF-y,.5,2,{vou:7});R.n++;R.lan(x,y,w,RAF-y,(X,Y,e,u)=>R.put(X,Y,.15+.05*v2h(X>>2,Y>>2,4),Math.sign(u)*(e<3?-.6:0),0),{rise:w*.95,open:1})}
  // ribs: two clustered shafts, and the vault springing from them
  for(const s of[-1,1]){const x=cx+s*(o.pier||104);R.cyl(x-9,20,18,RAF-20,.6,{fl:3});R.box(x-12,RAF-10,24,10,.62);R.box(x-14,RAF-4,28,5,.68);R.box(x-12,44,24,5,.66);R.box(x-14,40,28,4,.72)}
  R.n++;for(let r=0;r<3;r++)for(let t=0;t<=1;t+=.004){for(const s of[-1,1]){const x=cx+s*((o.pier||104)*(1-t)+(r-1)*4),y=40-Math.sin(t*Math.PI/2)*36+(r===1?-1:1);for(let q=0;q<3;q++)R.put(x+q-1,y,.58-.12*r,s*(q-1)*.6,.4)}}
  // the cell's own edge: everything outside it is black
  for(let y=0;y<RAH;y++)for(let x=0;x<RAW;x++){const u=Math.abs(x+.5-cx),lim=y<70?186-Math.pow((70-y)/70,2.1)*96:186,j=(v2h(x>>2,y>>2,31)-.5)*5;const i=y*RAW+x;if(u>lim+j){R.id[i]=0;R.em[i]=0}else if(u>lim-26)R.a[i]*=Math.max(.3,(lim-u)/26)}
  return R}
const RA_ROOM={
  altar(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#ff2a38';raChamber(R,{s:3,wet:.9});
    // the apse, and the one who takes it: a hooded giant of stone with its hands out over the slab
    R.arch(cx-58,14,116,RAF-14,.56,3,{vou:9,d:4});R.n++;R.lan(cx-58,14,116,RAF-14,(X,Y,e,u)=>R.put(X,Y,.13+.04*v2h(X>>3,Y>>2,2),-Math.sign(u)*(e<6?.7:.1),0),{rise:110,open:1});
    for(let i=0;i<13;i++){const a=(i/12-.5)*2.5,x=cx+Math.sin(a)*30,y=44-Math.cos(a)*23;R.poly([[x-1.5,y+1],[cx+Math.sin(a)*34,44-Math.cos(a)*(i%2?26:30)],[x+1.5,y-1]],.62,Math.sin(a)*.5,-.4)}
    R.poly([[cx-16,46],[cx+16,46],[cx+40,70],[cx+48,RAF],[cx-48,RAF],[cx-40,70]],.56,0,0,{rnd:.8,fold:.55});
    R.poly([[cx-13,60],[cx+13,60],[cx+19,RAF],[cx-19,RAF]],.44,0,0,{rnd:.4,fold:.9});
    R.poly([[cx,20],[cx+15,30],[cx+20,48],[cx+15,62],[cx-15,62],[cx-20,48],[cx-15,30]],.62,0,-.1,{rnd:.9});R.n++;for(let y=30;y<58;y++)for(let x=-11;x<=11;x++){const v=(y-44)/14,u=x/11;if(u*u+v*v<1)R.put(cx+x,y,.05,u*.4,.2)}
    R.n++;R.glow(cx-5,43,3,2,G);R.glow(cx+3,43,3,2,G);
    for(const s of[-1,1]){R.poly([[cx+s*30,66],[cx+s*40,76],[cx+s*50,92],[cx+s*36,98],[cx+s*26,82]],.58,s*.3,0,{rnd:.5,fold:.7});for(let f=0;f<4;f++)R.poly([[cx+s*(36+f*4),96],[cx+s*(39+f*4),96],[cx+s*(37+f*4.4),107+(f%3)*2],[cx+s*(36+f*4.4),107+(f%3)*2]],.66,s*.2,.2)}
    // the slab: a worn table on a carved chest, dished in the middle, with runnels cut for what's poured on it
    const X=cx-62,W=124,Y=112;R.box(X+8,Y+8,W-16,RAF-Y+4,.52,{b:2});for(let i=0;i<5;i++){const x=X+15+i*20;R.arch(x,Y+15,12,20,.6,1,{d:2});R.n++;R.lan(x,Y+15,12,20,(a,b)=>R.put(a,b,.1),{rise:9,open:1});R.skull(x+6,Y+26,.6,1)}
    R.box(X-2,Y+4,W+4,5,.7,{b:1});R.box(X-6,Y-3,W+12,8,.8,{b:2});R.dark(X-2,Y-1,W+4,2,.75);
    R.box(X-14,RAF+3,W+28,6,.6,{b:1});R.box(X-26,RAF+9,W+52,7,.55,{b:1});
    // blood: along the lip, down the runnels, over the steps, and into the floor
    R.n++;R.glow(X-4,Y+4,W+8,1,'#8c0f1c');for(const[d,l]of[[9,14],[29,25],[49,19],[61,30],[74,22],[95,27],[113,12]]){for(let j=0;j<l;j++){const c=j>l-3?G:'#a01020';R.glow(X+d,Y+5+j,j<l*.6?2:1,1,c)}}
    R.n++;for(const[a,q,n]of[[-3,3,38],[-24,1.4,17],[21,1.6,24],[38,1,13]])for(let y=0;y<n;y++){const X=cx+a+Math.sin(y*.35+a)*(2+y*.12)+a*y*.012,W2=q*(y>n-6?1.9:1);for(let x=-W2;x<=W2;x++)R.glow(X+x,RAF+y,1,1,Math.abs(x)<W2*.35?'#e02030':'#6a0a14')}for(let y=-5;y<=5;y++){const w=34*Math.sqrt(1-y*y/30);for(let x=-w;x<w;x++)R.glow(cx-2+x,RAH-9+y,1,1,y<-3?'#a01424':v2h(x>>3,y,6)>.86?'#d02434':'#4c0710')}
    // what's on offer: tablets lying face down, one gone for each you've turned
    const n=ROOMW.altar.cards,left=st.left==null?n:st.left;for(let i=0;i<n;i++){const x=cx-34+i*25;if(i<n-left){R.dark(x,Y-2,18,2,.5);continue}R.poly([[x+2,Y-15],[x+17,Y-15],[x+19,Y-1],[x,Y-1]],.86,0,-.35);R.poly([[x+4,Y-13],[x+15,Y-13],[x+16,Y-3],[x+3,Y-3]],.4,0,-.35);R.n++;R.glow(x+9,Y-12,1,8,G);R.glow(x+7,Y-10,5,1,G)}
    for(const s of[-1,1]){R.chain(cx+s*76,0,58);R.ball(cx+s*76,64,7,6,.6);R.box(cx+s*76-6,58,13,2,.7);R.n++;R.glow(cx+s*76-3,64,2,2,'#ff7a30');R.glow(cx+s*76+1,63,2,3,'#ffb060');
      for(const[d,h,b]of[[-88,16,5],[-83,11,3],[-78,20,6],[-93,8,2],[-99,13,1]])R.candle(cx+s*d+(s>0?178-178:0),RAF+4+b,h);for(const[d,b]of[[112,6],[122,9],[117,1],[131,4]])R.skull(cx+s*d,RAF+b,.62,1)}
    if(st.who)raTrooper(R,cx-112,RAH-6,2,{kneel:1});else raTrooper(R,cx-112,RAH-4,2);
    R.S=[{x:cx,y:RAF+14,z:26,r:120,c:[1,.07,.12],i:1.7,air:.10},{x:cx,y:50,z:14,r:46,c:[1,.07,.12],i:.8,air:.08},{x:cx-84,y:118,z:22,r:92,c:[1,.86,.7],i:.95,air:.03},{x:cx+84,y:118,z:22,r:92,c:[1,.86,.7],i:.95,air:.03},{x:cx-20,y:-30,z:60,r:190,c:[.78,.86,1],i:.95,sq:.8}];
    R.fl=(t)=>{const f=n=>1+.1*Math.sin(t*9.1+n)+.08*Math.sin(t*13.7+n*2.3);return[.85+.18*Math.sin(t*1.6),.8+.3*Math.sin(t*1.6),f(1),f(4),1]};
    R.live=(g,t)=>{for(const[d,q]of[[29,.0],[61,.37],[95,.7]]){const u=(t*.45+q)%1;if(u<.5)continue;const y=Y+30+(u-.5)*2*(u-.5)*2*18;g.fillStyle='#ff3a48';g.fillRect(X+d,y|0,1,2)}};return R},
  vat(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#7dff52';raChamber(R,{s:5,wet:1,bays:[[42,40,40],[302,40,40]],pier:122});
    // pipes along the wall, down from a manifold
    for(const[x,w]of[[118,7],[128,4],[250,5],[259,8]]){R.cyl(x,10,w,RAF-26,.55,{band:23});for(const y of[34,74])R.box(x-2,y,w+4,4,.68)}R.n++;for(const[y,h]of[[20,6],[29,3]])for(let x=112;x<272;x++)for(let j=0;j<h;j++){const v=(j+.5)/h*2-1;R.put(x,y+j,.56*(x%31===0?.6:1),0,v*.95)}
    // two more tanks behind: one dry and broken, one gone dark with somebody still in it
    const tank=(x,y,w,h,o)=>{R.n++;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)/w*2-1;R.put(x+i,y+j,o.k*(1-.4*Math.abs(u)),u*.95,0)}if(o.body)raClone(R,x+w/2,y+h*.2,.8,.09);if(o.crack){R.n++;R.poly([[x+4,y+14],[x+w*.6,y+8],[x+w-5,y+26],[x+w*.55,y+38],[x+w-8,y+54],[x+w*.4,y+48],[x+6,y+40],[x+w*.35,y+28]],.03);for(let i=0;i<8;i++)R.put(x+3+i*3,y+h+6+i%3,.9,-.4,-.4)}
      R.n++;for(let j=4;j<h-4;j++){R.put(x+2,y+j,.95,-.6,0);if(j%3)R.put(x+3,y+j,.5,-.5,0);R.put(x+w-3,y+j,.5,.6,0)}R.box(x-4,y-7,w+8,8,.62,{b:2});R.box(x-6,y+h,w+12,8,.62,{b:2});R.box(x-9,y+h+7,w+18,5,.55)};
    tank(cx-100,58,34,66,{k:.22,crack:1});tank(cx+66,58,34,66,{k:.13,body:1});
    // the tank: brass and iron round lit water
    const x=cx-29,w=58,y=26,h=100;R.box(x-8,0,w+16,12,.5,{b:2});R.cyl(cx-12,0,24,16,.62,{band:5});R.box(x-6,12,w+12,14,.72,{b:3});for(let i=0;i<7;i++)R.ball(x-1+i*10,19,1.6,1.6,.95);
    R.n++;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)/w*2-1,v=j/h,e=1-Math.pow(Math.abs(u),3)*.75,q=(j<7?.12:.3+.42*(1-Math.abs(v-.45)*1.1))*e*(.94+.08*Math.sin(j*.33+u*3)),l=j===7||j===8&&i%5<3?.9:0;R.glow(x+i,y+j,1,1,[q*.42+l*.5,q+l*.6,q*.34+l*.4])}
    if(st.body){R.n++;raClone(R,cx,y+22,1.02,0,1)}
    R.n++;for(let j=3;j<h-3;j++){R.glow(x+4,y+j,2,1,[.75,1,.7]);if(j>20&&j<70)R.glow(x+8,y+j,1,1,[.45,.8,.4]);R.glow(x+w-4,y+j,1,1,[.35,.62,.3])}
    for(const Y of[y+34,y+72]){R.n++;for(let i=-3;i<w+3;i++){const u=(i+.5)/w*2-1;for(let j=0;j<4;j++)R.put(x+i,Y+j+Math.round((1-u*u)*3),.6,u*.95,j<1?-.6:j>2?.6:0)}}
    R.box(x-8,y+h,w+16,9,.72,{b:3});R.box(x-14,y+h+8,w+28,9,.62,{b:2});for(let i=0;i<8;i++)R.ball(x-3+i*9,y+h+5,1.5,1.5,.95);
    // cables looping off the top, and the desk
    for(const[a,b,s]of[[x-6,cx-83,26],[x+w+6,cx+83,30],[x-6,120,40],[x+w+6,262,44]]){R.n++;for(let t=0;t<=1;t+=.01){const X=a+(b-a)*t,Y=18+Math.sin(t*Math.PI)*s+t*28;R.put(X,Y,.4,0,-.5);R.put(X,Y+1,.22,0,.5)}}
    R.poly([[cx+44,118],[cx+66,118],[cx+70,128],[cx+42,128]],.7,0,-.7);R.box(cx+43,128,26,RAF-122,.5,{b:2});R.n++;for(let i=0;i<4;i++)R.glow(cx+47+i*5,121,2,2,i===2?'#ffb040':G);R.glow(cx+48,131,9,5,'#1c4a14');R.glow(cx+49,133,3,1,G);R.glow(cx+53,132,2,1,G);
    R.box(cx-70,124,20,RAF-116,.45,{b:2});R.ball(cx-60,124,7,7,.75);R.n++;for(let i=-4;i<5;i++)R.put(cx-60+i,124,.1);R.put(cx-60,120,.95);R.put(cx-58,122,.95);
    raTrooper(R,cx-122,RAH-4,2);
    R.S=[{x:cx,y:76,z:30,r:150,c:[.42,1,.32],i:1.35,air:.09},{x:cx,y:RAF+10,z:18,r:80,c:[.42,1,.32],i:.7,air:.03},{x:cx+30,y:-40,z:60,r:200,c:[.8,.88,1],i:.9,sq:.8},{x:cx-150,y:60,z:40,r:80,c:[.8,.88,1],i:.55},{x:cx+150,y:60,z:40,r:80,c:[.8,.88,1],i:.45}];
    R.fl=t=>{const b=st.body?1:.55;return[b*(.93+.07*Math.sin(t*2.2)+(Math.sin(t*.9)>.985?-.35:0)),b,1,1,1]};
    R.live=(g,t)=>{for(let i=0;i<15;i++){const q=(t*(.16+v2h(i,3)*.16)+v2h(i,1))%1,X=x+8+v2h(i,2)*(w-17)+Math.sin(t*2+i)*1.5,Y=y+h-6-q*(h-16);g.fillStyle=i%3?'#a8f58c':'#e4ffd8';g.fillRect(X|0,Y|0,i%4?1:2,i%4?1:2)}const b=(t*1.4|0)%2;g.fillStyle=b?G:'#1c4a14';g.fillRect(cx+47,121,2,2)};return R},
  confess(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#ffb43a';raChamber(R,{s:7,wet:.45,bays:[[44,46,28],[294,46,28]],pier:128});
    // the booth: three bays of black oak under a roof of spires
    const X=cx-84,W=168,Y=50,H=RAF-Y+4;R.box(X,Y,W,H,.3,{b:2});for(let i=0;i<W;i+=7)R.dark(X+i,Y+2,1,H-4,.5);
    for(const[x,w,h]of[[X-4,56,40],[cx-30,60,58],[X+W-52,56,40]]){const m=x+w/2;R.poly([[x-3,Y+3],[m,Y+3-h],[x+w+3,Y+3]],.42,0,-.2);R.n++;for(let t=0;t<=1;t+=.012)for(const s of[-1,1]){const a=m+s*(w/2+4)*(1-t),b=Y+3-h*t;for(let q=0;q<4;q++)R.put(a-s*q*.4,b+q,.72-.1*q,s*.5,q<1?-.8:.2);if(Math.round(t*80)%13===0){R.ball(a+s*2,b-2,2,2,.75)}}
      R.n++;R.lan(m-7,Y-h*.42,14,h*.42-2,(a,b,e)=>e<1.5?R.put(a,b,.7,0,-.3):R.put(a,b,.07),{rise:11});R.box(m-1,Y-h-9,3,12,.75);R.box(m-4,Y-h-5,9,2,.75)}
    for(const x of[X-6,cx-36,cx+30,X+W-2]){R.cyl(x,Y-6,8,H+6,.55,{fl:2});R.box(x-2,Y-8,12,4,.7);R.poly([[x-1,Y-8],[x+4,Y-28],[x+9,Y-8]],.62,0,-.1,{rnd:.8});R.ball(x+4,Y-29,2,2,.85);R.box(x-2,RAF-4,12,8,.6)}
    // left: where you kneel, and the lattice. Right: a curtain, not quite shut
    const lat=(x,y,w,h,on)=>{R.box(x-3,y-3,w+6,h+6,.62,{b:2});R.n++;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const bar=(i+j)%6===0||(i-j+600)%6===0;if(bar)R.put(x+i,y+j,.34,0,0);else{const q=on?.55+.45*(1-Math.hypot(i-w/2,(j-h*.55)*.8)/(w*.8)):.04;R.glow(x+i,y+j,1,1,[q,q*.66,q*.2])}}};
    R.arch(X+8,Y+14,36,H-14,.5,1,{d:3});R.n++;R.lan(X+8,Y+14,36,H-14,(a,b,e,u)=>R.put(a,b,.12,-Math.sign(u)*(e<4?.7:0),0),{rise:30,open:1});lat(X+16,Y+30,20,20,!st.done);R.box(X+12,RAF-16,28,5,.6,{b:1});R.box(X+15,RAF-11,22,11,.35);
    R.arch(X+W-44,Y+14,36,H-14,.5,1,{d:3});R.n++;R.lan(X+W-44,Y+14,36,H-14,(a,b,e,u)=>R.put(a,b,.12,-Math.sign(u)*(e<4?.7:0),0),{rise:30,open:1});lat(X+W-36,Y+30,20,20,!st.done);R.box(X+W-40,RAF-16,28,5,.6,{b:1});R.box(X+W-37,RAF-11,22,11,.35);
    // the middle door, and whoever sits behind it
    R.arch(cx-20,Y+2,40,H-2,.55,1,{d:4});R.n++;R.lan(cx-20,Y+2,40,H-2,(a,b,e,u)=>{const v=(b-Y)/H,q=st.done?.05:.5*(1-Math.abs(u)/26)*(1-v*.5);R.glow(a,b,1,1,[q,q*.6,q*.17])},{rise:34,open:1});
    if(!st.done){R.poly([[cx,Y+19],[cx+7,Y+26],[cx+8,Y+36],[cx+15,Y+44],[cx+17,Y+H],[cx-17,Y+H],[cx-15,Y+44],[cx-8,Y+36],[cx-7,Y+26]],.06,0,0,{rnd:.5});R.n++;R.glow(cx-3,Y+30,2,1,'#fff0c0');R.glow(cx+2,Y+30,2,1,'#fff0c0')}
    for(const s of[-1,1])R.poly([[cx+s*21,Y+14],[cx+s*(st.done?1:9),Y+18],[cx+s*(st.done?1:13),Y+50],[cx+s*(st.done?1:7),Y+H],[cx+s*21,Y+H]],.5,0,0,{fold:1.15});
    R.box(X-10,RAF+3,W+20,6,.5,{b:1});
    // a rack of candles, one out for everyone who's been
    const rk=(x,s)=>{for(let r=0;r<3;r++){R.box(x+r*2,RAF-22+r*9+4,36-r*4+r*4,2,.6);for(let i=0;i<6;i++)if(v2h(i,r,s)>.24)R.candle(x+3+r*2+i*6,RAF-22+r*9+3,3+v2h(i,r,s+1)*5|0)}R.box(x+1,RAF-18,2,26,.5);R.box(x+36,RAF-18,2,26,.5)};rk(cx-142,3);rk(cx+106,8);
    raTrooper(R,cx-62,RAH-8,2,{kneel:1});
    const on=st.done?.15:1;R.S=[{x:cx,y:Y+36,z:24,r:80,c:[1,.66,.22],i:1.2*on,air:.08*on},{x:cx,y:RAF+12,z:20,r:84,c:[1,.66,.22],i:.7*on,air:.02},{x:cx-122,y:108,z:24,r:86,c:[1,.8,.52],i:1.15,air:.05},{x:cx+126,y:108,z:24,r:86,c:[1,.8,.52],i:1.15,air:.05},{x:cx+20,y:-50,z:70,r:210,c:[.78,.86,1],i:1.05,sq:.8}];
    R.fl=t=>{const f=n=>1+.08*Math.sin(t*8.3+n)+.07*Math.sin(t*12.9+n*2.1);return[.96+.05*Math.sin(t*3.1),1,f(1),f(5),1]};R.live=()=>{};return R},
  bell(st){const R=raNew(RAW,RAH),cx=RAW/2,ph=st.ph||0,tilt=[0,-3,2,5][ph],dy=[0,9,4,0][ph],red=st.snap;raChamber(R,{s:11,wet:.35,bays:[],pier:150});
    // louvres either side, with the night behind them
    for(const s of[-1,1]){const w=46,x=cx+s*96-w/2,y=34,h=78;R.arch(x,y,w,h,.52,2,{vou:8});R.n++;R.lan(x,y,w,h,(a,b,e)=>{const q=(b-y)%9;if(e<2)R.put(a,b,.3);else if(q<5)R.put(a,b,.42-.05*q,0,-.7+q*.25);else{const v=.34*(1-Math.abs(b-y-34)/90);R.glow(a,b,1,1,red?[v*1.1,v*.22,v*.2]:[v*.72,v*.86,v*1.15])}},{rise:w*.95,open:1});R.box(x-5,y+h,w+10,6,.62,{b:2})}
    // the frame it swings in, and the wheel the rope goes over
    R.box(cx-86,2,172,9,.36,{b:2});for(let i=0;i<172;i+=13)R.dark(cx-86+i,4,1,5,.5);for(const s of[-1,1]){R.poly([[cx+s*76,11],[cx+s*84,11],[cx+s*60,52],[cx+s*54,52]],.3,s*.3,0);R.box(cx+s*70-4,9,9,6,.7,{b:1})}
    // the bell: far too big for the room, its mouth green with age and its lip chipped
    const by=9,bh=78;for(let y=0;y<112;y++)for(let x=-74;x<=74;x++){const q=Math.hypot(x/74,(y-46)/66);if(q<1)R.dark(cx+x,y,1,1,.42+.58*q)}R.n++;for(let j=0;j<bh;j++){const u=j/bh,hw=u<.1?13+u*60:u<.72?19+(u-.1)*20:32+Math.pow((u-.72)/.28,1.6)*17,X=cx+tilt*u*1.6;for(let i=-Math.round(hw);i<=hw;i++){const v=i/hw,band=j===12||j===13||j===50||j===52||j===68,let_=j>24&&j<40&&((i+400)%9<6)&&v2h((i+400)/9|0,j>>1,3)>.45;if(j>bh-5&&v2h((i+90)>>2,2,7)>.86)continue;R.put(X+i,by+j,(band?.36:let_?.5:.78)*(.92+.16*v2h(i>>2,j>>3,5))*(v2h(i>>1,j>>4,8)>.8&&u>.4?.72:1),v*.97,u<.12?-.6:u>.74?.35:.05)}}
    R.box(cx-10+tilt*.2,2,20,10,.7,{b:2});R.n++;for(let i=-45;i<=45;i++){const q=1-(i*i)/(46*46),X=cx+tilt*1.6+i;for(let j=0;j<q*6;j++)R.put(X,by+bh+j-1,.05)}
    if(red){R.n++;let X=cx+tilt+11,Y=by+30;for(let i=0;i<48;i++){R.glow(X,Y,1,1,i%7<5?'#ff3a2c':'#8c1a14');X+=v2h(i,3)<.5?0:v2h(i,9)<.45?1:-1;Y++}}
    R.ball(cx-tilt*.7,by+bh+5,6,7,.55);
    // the rope: hemp, with a striped grip where everybody's hands went
    const rx=cx-tilt*.7|0,y0=by+bh+11,y1=red?y0+7:128+dy;R.n++;for(let y=y0;y<y1;y++){const s=(y>>1)%2,x=rx+Math.round(Math.sin(y*.05+ph)*(ph?1.5:.4));R.put(x-1,y,.62-.2*s,-.6,0);R.put(x,y,.8-.25*s,0,0);R.put(x+1,y,.45+.1*s,.6,0)}
    if(!red){R.n++;for(let y=96+dy;y<122+dy;y++){const b=((y-96-dy)/5|0)%2;for(let i=-3;i<=3;i++)R.put(rx+i,y,(b?.95:.38)*(.85+.3*v2h(i,y,2)),i/3.4,0)}R.ball(rx,y1+1,4,4,.72);R.box(rx-1,y1+4,3,5,.6,{b:0})}
    else{R.n++;for(let a=0;a<21;a+=.05){const q=8+a*.75;R.put(rx+26+Math.cos(a)*q,RAF+18+Math.sin(a)*q*.32,.5+.2*(a*9%2|0),0,-.6)}for(let i=0;i<24;i++)for(let j=0;j<5;j++)R.put(rx-24+i,RAF+13+j+(i>>3),((i/5|0)%2?.95:.38),0,j/3-.7)}
    // little bells on a rail nobody's polished, and a stair that goes up into the dark
    for(let i=0;i<5;i++){const x=cx-150+i*11,h=6+i%3*2;R.box(x-1,112,2,6,.4,{b:0});R.poly([[x-1,118],[x+1,118],[x+3+(i%2),118+h],[x-3-(i%2),118+h]],.62,0,0,{rnd:.9})}R.box(cx-156,110,58,3,.45,{b:1});
    for(let i=0;i<7;i++){R.box(cx+104+i*7,RAF-2-i*11,30,4,.55,{b:1});R.box(cx+107+i*7,RAF+2-i*11,24,7,.25,{b:0})}
    for(const[d,h,b]of[[-60,9,8],[-55,14,5],[-66,5,10],[64,12,7],[69,6,9]])R.candle(cx+d,RAF+4+b,h);
    raTrooper(R,cx-30,RAH-4,2);
    const c=red?[1,.22,.16]:[.72,.82,1];R.S=[{x:cx-96,y:66,z:20,r:104,c,i:1.25,air:.07},{x:cx+96,y:66,z:20,r:104,c,i:1.25,air:.07},{x:cx,y:RAF+6,z:30,r:120,c:[1,.84,.6],i:1.05,air:.03},{x:cx,y:-40,z:70,r:200,c:[.8,.88,1],i:.95,sq:.8},{x:cx+14,y:62,z:16,r:44,c:[1,.2,.14],i:red?1.5:0,air:red?.12:0}];
    R.fl=t=>{const f=1+.07*Math.sin(t*8.3)+.06*Math.sin(t*12.9+2);return[.95+.05*Math.sin(t*.8),.95+.05*Math.sin(t*.8+1),f,1,.85+.2*Math.sin(t*2.6)]};
    R.live=(g,t)=>{for(let i=0;i<10;i++){const q=(t*(.03+v2h(i,3)*.03)+v2h(i,1))%1,s=i%2?1:-1;g.fillStyle=red?'rgba(255,120,100,.5)':'rgba(220,230,255,.45)';g.fillRect(cx+s*(60+v2h(i,2)*50)-s*q*30|0,50+q*70|0,1,1)}};return R},
  arms(st){const R=raNew(RAW,RAH),cx=RAW/2,G='#8fd2ff';raChamber(R,{s:9,wet:.8,bays:[],pier:142});
    // the wall they hang on: tarred boards in an iron frame
    const X=cx-116,W=162,Y=36,H=62;R.box(X-5,Y-5,W+10,H+10,.6,{b:3});R.n++;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=Math.floor(x/11),v=x%11;R.put(X+x,Y+y,v===0?.05:(.24+.1*v2h(p,3))*(.85+.3*v2h(X+x,(Y+y)>>3,6)),v===1?-.5:v===10?.5:0,0)}for(const a of[X-3,X+W+1])for(const b of[Y-3,Y+H/2,Y+H+1])R.ball(a+.5,b+.5,1.6,1.6,.95);
    // three guns on their pegs, with a tag on each. A pair of pegs and a paler patch where one's been taken
    (st.wall||[]).forEach((o,i)=>{const x=X+3+i*54,y=Y+13;for(const d of[10,36]){R.box(x+d,y+19,3,5,.75,{b:1});R.box(x+d-1,y+23,5,2,.85,{b:0})}if(o.sold){R.n++;for(let b=4;b<22;b++)for(let a=2;a<46;a++)if(v2h(a,b,i)>.25)R.put(x+a,y+b,.5+.1*v2h(a>>2,b>>1,2))}else raHang(R,o.id,x,y-4)
      R.n++;for(let q=0;q<7;q++)R.put(x+40,y+22+q,.4);R.box(x+36,y+29,9,6,o.sold?.3:.95,{b:1});if(!o.sold){R.put(x+38,y+31,.1);R.put(x+40,y+31,.1);R.put(x+39,y+33,.1);R.put(x+41,y+33,.1)}});
    // the cage: what's in it lights itself
    const gx=cx+60,gw=62,gy=34,gh=72;R.box(gx-5,gy-6,gw+10,gh+12,.62,{b:3});R.n++;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)R.put(gx+x,gy+y,.16+.06*v2h(x>>2,y>>2,4));const cg=st.cage||{};R.box(gx+4,gy+50,gw-8,5,.6,{b:1});if(!cg.sold&&cg.id)raHang(R,cg.id,gx+7,gy+18);
    R.n++;for(let x=3;x<gw;x+=9)if(!(cg.sold&&x>18&&x<44))for(let y=0;y<gh;y++){R.put(gx+x,gy+y,.8,-.7,0);R.put(gx+x+1,gy+y,.55,.7,0)}for(const y of[12,gh-14])R.box(gx,gy+y,gw,3,.7,{b:1});if(!cg.sold){R.box(gx+gw/2-6,gy+30,12,14,.85,{b:2});R.n++;R.glow(gx+gw/2-1,gy+35,2,4,'#ff5a4a')}
    // the bench: a slab of a thing, with a vice, a shell being filled, and what's under it
    const bx=cx-124,bw=178,by=112;R.box(bx+6,by+7,bw-12,RAF-by+4,.2,{b:0});for(const x of[bx+3,bx+bw/2-5,bx+bw-13])R.box(x,by+7,10,RAF-by+5,.5,{b:2});R.box(bx-3,by,bw+6,8,.66,{b:2});R.dark(bx,by+7,bw,3,.5);
    for(const[a,b,w,h]of[[18,17,30,13],[22,8,24,9],[52,18,26,12],[102,16,28,14],[134,18,24,12],[106,8,20,8]]){R.box(bx+a,by+b+1,w,h,.5,{b:2});R.box(bx+a+w/2-3,by+b+4,6,3,.85,{b:0})}
    R.box(bx+22,by-9,14,9,.62,{b:2});R.box(bx+18,by-14,22,6,.75,{b:2});R.box(bx+27,by-19,3,5,.8,{b:0});R.box(bx+16,by-11,4,2,.9,{b:0});
    for(const[a,h]of[[62,17],[70,17],[78,17],[88,13],[95,13]]){R.cyl(bx+a,by-h+5,6,h-5,.7,{});R.ball(bx+a+3,by-h+5,3,5,.85,{top:1});R.box(bx+a-.5|0,by-4,7,2,.95,{b:0})}
    R.box(bx+116,by-3,44,3,.8,{b:1});R.box(bx+122,by-6,8,3,.9,{b:1});R.poly([[bx+140,by-4],[bx+158,by-8],[bx+159,by-6],[bx+141,by-2]],.9,0,-.5);
    // a suit nobody came back for
    const sx=cx-150;R.box(sx-1,84,3,RAF-80,.45,{b:1});R.box(sx-10,RAF+1,21,4,.5,{b:1});R.ball(sx,74,7,8,.5);R.n++;for(let i=-4;i<=4;i++){R.put(sx+i,74,.04);R.put(sx+i,75,.04)}R.poly([[sx-13,85],[sx+13,85],[sx+10,108],[sx-10,108]],.5,0,0,{rnd:.8});R.ball(sx-13,88,6,5,.62);R.ball(sx+13,88,6,5,.62);R.poly([[sx-9,109],[sx+9,109],[sx+12,124],[sx-12,124]],.42,0,.1,{rnd:.6});
    // shells racked on the floor by the cage, and the lamp over the lot
    for(let i=0;i<4;i++){const x=gx+4+i*15,h=26-(i%2)*5;R.cyl(x,RAF+6-h,11,h,.6,{band:9});R.ball(x+5.5,RAF+6-h,5.5,9,.72,{top:1})}
    for(const x of[cx-66,cx-6])R.chain(x,0,17);R.box(cx-74,16,78,6,.7,{b:2});R.n++;R.glow(cx-70,21,70,2,'#e6f6ff');
    raTrooper(R,cx-22,RAH-3,2);R.candle(bx+168,by-1,7);R.candle(bx+173,by-1,4);
    R.S=[{x:cx-35,y:26,z:20,r:150,c:[.55,.8,1],i:1.95,air:.09},{x:gx+gw/2,y:gy+34,z:15,r:48,c:[1,.3,.24],i:cg.sold?.12:1.15,air:cg.sold?0:.1},{x:bx+171,y:by-12,z:16,r:64,c:[1,.8,.52],i:.95,air:.04},{x:cx-40,y:RAF+16,z:24,r:140,c:[.5,.74,1],i:.7},{x:cx-128,y:70,z:26,r:60,c:[.5,.74,1],i:.7},{x:cx+20,y:-50,z:70,r:210,c:[.78,.86,1],i:.8,sq:.8}];
    R.fl=t=>{const f=1+.08*Math.sin(t*8.3)+.07*Math.sin(t*12.9),z=Math.sin(t*.7)>.97&&(t*14|0)%2?.55:1;return[z,.85+.2*Math.sin(t*1.7),f,z,z,1]};R.live=()=>{};return R}};
// a real gun on a wall: the arsenal's own picture of it, turned into metal and lit like the rest
function raHang(R,id,x,y){let i=null;try{i=v2IconC(id)}catch(e){}if(!i)return;const d=i.c.getContext('2d').getImageData(0,0,48,32).data,A=(a,b)=>a>=0&&b>=0&&a<48&&b<32&&d[(b*48+a)*4+3]>120;
  R.n++;for(let b=0;b<32;b++)for(let a=0;a<48;a++)if(A(a,b)&&!A(a-1,b-2)===false)R.put(x+a+1,y+b+2,.05);// its shadow on the boards
  R.n++;for(let b=0;b<32;b++)for(let a=0;a<48;a++){if(!A(a,b))continue;const q=(b*48+a)*4,m=(d[q]*.3+d[q+1]*.59+d[q+2]*.11)/255,s=Math.max(d[q],d[q+1],d[q+2])-Math.min(d[q],d[q+1],d[q+2]);if(s>110&&m>.3)R.glow(x+a,y+b,1,1,[d[q]/255,d[q+1]/255,d[q+2]/255]);else R.put(x+a,y+b,.2+m*1.15,!A(a-1,b)?-.6:!A(a+1,b)?.6:0,!A(a,b-1)?-.7:!A(a,b+1)?.7:0)}}
// somebody not finished yet, curled in the water. lit: drawn against light, as a dark shape
function raClone(R,x,y,z,k,lit){const P=q=>R.poly(q.map(([a,b])=>[x+a*z,y+b*z]),lit?.02:k,0,0,{rnd:.4,same:1});R.n++;
  P([[-2,-6],[2,-6],[5,-2],[5,3],[2,7],[2,11],[-2,11],[-2,7],[-5,3],[-5,-2]]);P([[-4,9],[4,9],[10,12],[8,20],[6,28],[7,37],[-7,37],[-6,28],[-8,20],[-10,12]]);
  P([[-9,11],[-6,17],[-10,26],[-13,35],[-15,41],[-17,40],[-16,33],[-13,22]]);P([[9,11],[6,17],[9,27],[10,36],[9,43],[12,43],[14,35],[12,22]]);
  P([[-7,35],[0,37],[-2,50],[-3,60],[-2,66],[-6,65],[-7,52]]);P([[0,37],[7,35],[7,48],[4,58],[5,64],[1,64],[1,52]]);
  R.n++;for(let i=0;i<20;i++){const Y=y-4*z-i;if(lit)R.glow(x+Math.sin(i*.5)*1.5,Y,1,1,[.1,.2,.08]);else R.put(x+Math.sin(i*.5)*1.5,Y,.2)}}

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
