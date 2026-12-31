/* ==== THE GLAZIER'S WORKSHOP ==== (31 Dec, Jarred: "do more Glazier poses", and "GPT taking yours, finessing them, and then you coding them back in so they have that 5-frame animated look")
   His ten paintings, put through the rooms' pixels while you watch: redrawn on the same 384 x 176 grid and fifteen steps of shade, lit live, and moved a frame at a time. The first go built him out of
   shapes, and Jarred was right that he looked goofy. The man's in the drawing, so the drawing is what moves.
   Only he moves. (1 Jan, Jarred: "when the glazier moves his hand and gestures ... the background distorts too") Every painting is cut into pieces: his coat, his head, the hand that's busy, and one
   other small thing. cut-<name>.webp says which piece each spot is (a bit each: 1 coat, 2 head, 4 hand, 8 the small thing, 16 look behind), and back-<name>.webp is what's behind them. tools/glazier/ makes both.
   GLP, one entry a picture. f: its frames, {b,h,a,c} for coat, head, hand and the small thing, each a list of pushes [x,y,rx,ry, dx,dy, turn, px,py]: that piece shifts by dx,dy and turns about
   px,py (a wrist, an elbow), fully inside most of the oval and easing to nothing at its edge, which is where it joins on. A piece can't push anything but itself.
   q: the order, [frame, seconds]. eye: where he blinks. lens: what glows. mug: steam. hue: the glass takes the colour of the first Pane he's selling. hot: frames where the glass catches */
const GLP=(()=>{const up=(b,h)=>({b:[[...b,0,-1]],h:[[...h,0,-1]]}),T=(px,py,turn,dx=0,dy=0)=>[[px,py,400,400,dx,dy,turn,px,py]],H=(x,y,turn,px,py,dx=0,dy=0)=>[[x,y,34,38,dx,dy,turn,px,py]];return{
  home:{hue:1,eye:[155,50,6,5],lens:[[146,61,3],[137,52,2]],mug:[299,121],hot:[0,1],f:[{},up([148,100,60,46],[145,56,34,36]),{a:T(137,128,-3)},{a:T(137,128,-6),h:H(145,54,2.5,146,82)},{h:H(145,54,-2.5,146,82,1)}],q:[[0,1.5],[1,1.5],[0,.8],[2,.25],[3,1.5],[2,.25],[0,1.6],[4,1.7],[1,1.2]]},
  waits:{hue:1,eye:[167,44,7,4],lens:[[152,53,3],[143,43,2]],mug:[299,121],f:[{},up([160,98,66,42],[162,48,34,38]),{a:T(211,105,-7)},{a:T(211,105,8)},{c:T(148,123,-6),h:H(162,48,3,164,78)}],q:[[0,1.2],[2,.3],[3,.35],[2,.3],[3,.4],[0,1.4],[1,1.5],[0,.8],[4,.18],[0,.2],[4,.18],[0,1.5],[1,1.4]]},
  ruby:{eye:[158,44,9,5],lens:[[140,43,2]],mug:[299,121],hot:[2],f:[{},up([170,108,76,42],[164,48,34,38]),{a:T(98,97,6)},{a:T(98,97,-7)},{h:H(164,48,-2.5,170,80,-1)}],q:[[0,1.2],[2,.5],[0,.3],[3,.6],[0,.3],[2,.7],[1,1.5],[0,.8],[4,1.6],[1,1.3]]},
  diver:{lens:[[198,84,3],[190,63,2]],f:[{},up([140,70,70,44],[200,66,32,38]),{a:T(146,103,3)},{a:T(146,103,-3)},{a:T(146,103,-5),h:H(200,66,0,200,90,0,1)}],q:[[2,.25],[0,.2],[3,.25],[0,.2],[2,.25],[4,.7],[1,1.4],[0,.5],[3,.25],[2,.25],[0,.2],[3,.25],[4,1],[1,1.5],[0,1]]},
  hand:{hue:1,lens:[[176,77,4],[164,65,2]],mug:[299,121],f:[{},up([140,92,70,40],[176,56,36,40]),{a:[[222,78,40,52,0,0,4,211,111]]},{a:[[222,78,40,52,0,0,-4,211,111]]},{a:[[222,78,40,52,0,-4]],c:T(217,130,-15)},{a:[[222,78,40,52,0,-5]],c:T(217,130,-5),h:H(176,56,0,176,90,-1,-1)}],q:[[0,.8],[2,.25],[3,.25],[2,.25],[3,.25],[0,1],[1,1.4],[0,.6],[4,.14],[5,.14],[4,.14],[5,1.5],[0,1.2],[1,1.4]]},
  nap:{hue:1,z:1,lens:[[128,66,4],[120,60,2]],f:[{},up([158,104,60,40],[134,58,34,36]),{b:[[158,104,60,40,0,-2]],h:H(134,58,-2,148,84,0,-2)},{h:H(134,58,4,148,84,1,1)}],q:[[0,.5],[1,.45],[2,1.4],[1,.45],[0,1],[1,.45],[2,1.4],[1,.45],[0,.6],[3,.9],[0,.7]]},
  sketch:{lens:[[152,69,3],[140,61,2]],mug:[299,121],f:[{},up([136,94,54,42],[142,56,34,36]),{a:T(178,124,-5)},{a:T(178,124,4)},{a:T(178,124,8),h:H(142,56,2,146,84,1)},{a:T(178,124,-14),h:H(142,56,-3,146,84,-2,-1)}],q:[[2,.18],[3,.18],[2,.18],[3,.18],[4,.3],[0,.5],[2,.18],[4,.25],[5,1.7],[1,1.2],[0,.6],[3,.2],[2,.2],[1,1.3]]},
  sparrow:{hue:1,eye:[176,64,5,6],lens:[[165,82,3],[148,72,3]],mug:[299,121],f:[{},up([130,94,64,38],[152,70,42,42]),{a:[[214,76,17,16,0,0,-13,227,88]]},{a:[[214,76,17,16,0,0,12,227,88]]},{a:T(236,90,0,0,-3)},{c:T(154,134,-6),a:[[214,76,17,16,0,0,-8,227,88]]}],q:[[0,1.1],[2,.5],[0,.2],[3,.3],[1,1.4],[0,.4],[4,.11],[0,.1],[4,.11],[2,.9],[0,.5],[5,.2],[0,.2],[5,.2],[3,.6],[1,1.3]]},
  city:{hue:1,storm:9,mug:[262,71],f:[{},up([216,92,54,50],[226,36,30,32]),{a:T(255,116,-4),h:H(226,36,3,226,58,1)},{a:T(255,116,-9,0,-2),h:H(226,36,5,226,58,1)}],q:[[0,1.6],[1,1.6],[0,1.4],[1,1.6],[0,.6],[2,.22],[3,1.2],[2,.22],[0,1],[1,1.6]]},
  out:{mug:[116,122],f:[{}],q:[[0,1]]}}})();
const GLP_PORT=[[295,70],[356,70]],GLP_LAMP=[96,36];
/* one canvas, one picture. c: a colour for the glass, or nothing to leave it as painted. bad: what to do if the picture can't be read, which is to show the painting itself */
function glzPic(k,c,bad){const P=GLP[k]||GLP.home,cv=document.createElement('canvas'),W=RAW,H=RAH,N=W*H,F=[],im=new Image(),TOP=.3;cv.width=W;cv.height=H;let E=null,vis=0,raf=0,last=0,src=null,job=0,sum=P.q.reduce((a,b)=>a+b[1],0);
  const C=c&&P.hue?(()=>{const q=v2rgb(c),a=Math.min(...q),b=Math.max(...q);return q.map(v=>(v-a)/(b-a||1))})():null;
  // where the lamp falls, once
  const Lw=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-GLP_LAMP[0])/170,(y-GLP_LAMP[1])/125);Lw[y*W+x]=Math.max(0,1-d)**1.1}
  // where a piece has got to. rev: the other way, for finding where a spot on the painting ended up (his eye, his lenses)
  const push=(V,X,Y,o,rev)=>{let sx=0,sy=0;for(const[x,y,rx,ry,dx,dy,turn=0,px=x,py=y]of V){const e=Math.hypot((X-x)/rx,(Y-y)/ry);if(e>=1)continue;const u=e<.62?1:(1-e)/.38,m=u*u*(3-2*u),A=(rev?turn:-turn)*Math.PI/180,c=Math.cos(A),q=Math.sin(A),a=X-px-(rev?0:dx),b=Y-py-(rev?0:dy);sx+=m*(a*c-b*q+px+(rev?dx:0)-X);sy+=m*(a*q+b*c+py+(rev?dy:0)-Y)}o[0]=sx;o[1]=sy};
  // one frame. Nine looks at every pixel, and each look goes through the pieces from the front: is any of the busy hand here now? his head? his coat? If not, it's the room, which never moves
  const TAG=[['c',8],['a',4],['h',2]],build=i=>{const{d,w,h,k:cut,e:bk}=src,s=w/W,t=(h-H*s)*.35,A=new Float32Array(N*3),G=new Float32Array(N),U=P.f[i],Q=TAG.filter(q=>U[q[0]]).map(q=>[U[q[0]],q[1],[0,0]]),still=TAG.filter(q=>!U[q[0]]).reduce((a,q)=>a|q[1],0),mb=[0,0];
    const px=(x,y)=>Math.max(0,Math.min(h-1,y*s+t|0))*w+Math.max(0,Math.min(w-1,x*s|0));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){for(const q of Q)push(q[0],x+.5,y+.5,q[2]);if(U.b)push(U.b,x+.5,y+.5,mb);
      let r=0,g=0,b=0;for(let j=0;j<3;j++)for(let k=0;k<3;k++){const X=x+(k+.5)/3,Y=y+(j+.5)/3,o=px(X,Y);let n=o,D=d;
        if(cut){const at=cut[o];n=-1;for(const[,bit,m]of Q){const f=px(X+m[0],Y+m[1]);if(cut[f]&bit){n=f;break}}if(n<0&&at&still)n=o;if(n<0){n=o;if(U.b){const f=px(X+mb[0],Y+mb[1]);if((cut[f]|at)&1)n=f}/* behind the pieces that moved; elsewhere the painting's own */if(at&16)D=bk}}
        n*=4;r+=D[n];g+=D[n+1];b+=D[n+2]}const o=(y*W+x)*3;A[o]=r/2295;A[o+1]=g/2295;A[o+2]=b/2295}
    const go=(x,y)=>{const o=[0,0];if(U.h)push(U.h,x,y,o,1);return[x+o[0],y+o[1]]},lens=(P.lens||[]).map(([x,y,r])=>[...go(x,y),r]),eye=P.eye&&(()=>{const[x,y,w,h]=P.eye,q=go(x+w/2,y+h/2);return[Math.round(q[0]-w/2),Math.round(q[1]-h/2),w,h]})();
    // sharpen what the shrinking softened, then part the glass from the grey
    const B=A.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)for(let c=0;c<3;c++){const o=(y*W+x)*3+c,q=(A[o-3]+A[o+3]+A[o-W*3]+A[o+W*3])/4;B[o]=Math.max(0,Math.min(1,(A[o]+(A[o]-q)*.55)*1.22))}
    for(let j=0;j<N;j++){const o=j*3,a=Math.min(B[o],B[o+1],B[o+2]),b=Math.max(B[o],B[o+1],B[o+2]),q=Math.max(0,b-a-.1)/.9;if(q>0){G[j]=q;if(C)for(let c=0;c<3;c++)B[o+c]=a+(b-a)*C[c]}else{const l=(B[o]+B[o+1]+B[o+2])/3;B[o]=B[o+1]=B[o+2]=l}}
    // what the glass throws on everything round it: its own colour, blurred a long way
    const w4=W>>2,h4=H>>2;let S=new Float32Array(w4*h4*3);for(let y=0;y<h4*4;y++)for(let x=0;x<w4*4;x++){const j=y*W+x;if(G[j]>0)for(let c=0;c<3;c++)S[((y>>2)*w4+(x>>2))*3+c]+=B[j*3+c]*G[j]/16}
    for(let n=0;n<2;n++)for(const[a,b]of[[1,0],[0,1]]){const T=new Float32Array(S.length);for(let y=0;y<h4;y++)for(let x=0;x<w4;x++)for(let c=0;c<3;c++){let q=0;for(let r=-4;r<=4;r++){const X=x+a*r,Y=y+b*r;if(X>=0&&Y>=0&&X<w4&&Y<h4)q+=S[(Y*w4+X)*3+c]}T[(y*w4+x)*3+c]=q/9}S=T}
    return F[i]={B,G,S,w4,h4,lens,eye}};
  const at=t=>{let u=t%sum;for(const[f,d]of P.q){if(u<d)return f;u-=d}return 0};
  const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight,v=w&&h?Math.round(H*w/h):W;if(E&&Math.abs(v-vis)<3)return;vis=v;const Q=v>W?Math.round(H*W/v):H;E=raEdge(W,H,Math.min(W,vis),RAF,7,Math.round((H-Q)*TOP),Q)};
  const show=t=>{fit();const f=reduce?0:at(t),R=F[f]||F[0],g=cv.getContext('2d'),o=show.im||(show.im=g.createImageData(W,H)),D=o.data,hot=(P.hot||[]).includes(f)?1.16:1;
    const u=t%9.1,lamp=reduce?1:u<.1?.55:u<.2?1:u<.28?.75:.98+.02*Math.sin(t*7),glow=hot*(1+.06*Math.sin(t*1.7)),per=P.storm||26,z=(t+4)%per,flash=reduce?0:z<.12?.9:z<.22?.15:z<.36?.6:z<.6?.2:0,nap=P.z?.55+.45*Math.sin(t*1.45):1,iris=u>5&&u<5.15?.4:1,blink=P.eye&&!reduce&&(t%4.3<.17||t%11.7<.17);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=i*4;D[j+3]=255;const q=E[i],th=(RABAY[(y&3)*4+(x&3)]+.5)/16;if(q<=0||q<11&&q/11<=th){D[j]=D[j+1]=D[j+2]=0;continue}const sh=q<34?.16+.84*Math.max(0,(q-4)/30):1;
      const l=Lw[i],m=l*(lamp-1)*.95+1;let a=R.B[i*3],b=R.B[i*3+1],c=R.B[i*3+2];
      if(R.G[i]>0){a*=glow;b*=glow;c*=glow}else{const T=m*(1+flash*.5*(1-l));a*=T*(.84+.24*l);b*=T*(.92+.08*l);c*=T*(1.05-.17*l);
        const n=((y>>2)*R.w4+(x>>2))*3;if(n<R.S.length){const e=(.35+R.B[i*3])*2.1*glow;a+=R.S[n]*e*R.B[i*3]*2;b+=R.S[n+1]*e*R.B[i*3]*2;c+=R.S[n+2]*e*R.B[i*3]*2}}
      // out of the window: rain coming down it, the sea, and now and then lightning
      for(const[X,Y]of GLP_PORT){const dx=(x-X)/17.5,dy=(y-Y)/20.5;if(dx*dx+dy*dy<1){let e=.72+flash*.7;if(y<79){const r=v2h(x+(y>>3),Math.floor((y-t*(150+40*v2h(x,1,7)))/9),5);e*=r>.8?1.32:r<.3?.8:1}else e*=.9+.2*v2h(x>>2,y+(t*2|0),6);a*=e*.9;b*=e*.98;c*=e*1.08}}
      for(const[X,Y,r]of R.lens){const d=Math.hypot(x+.5-X,y+.5-Y);if(d<r+.6){const e=nap*iris;a*=e;b*=e;c*=e}else if(d<r*4){const e=.13*(1-d/(r*4))*nap*iris;a+=e*.9;b+=e*.97;c+=e}}
      if(blink){const[X,Y,w,h]=R.eye;const dx=(x+.5-X-w/2)/(w/2),dy=(y+.5-Y-h/2)/(h/2);if(dx*dx+dy*dy<1.15)a=b=c=y===Y+h-1||y===Y+h-2&&Math.abs(dx)>.6?.07:.44-.06*(y-Y)}
      D[j]=Math.min(255,Math.floor(Math.min(1,a*sh)*15+th*.96)*17);D[j+1]=Math.min(255,Math.floor(Math.min(1,b*sh)*15+th*.96)*17);D[j+2]=Math.min(255,Math.floor(Math.min(1,c*sh)*15+th*.96)*17)}
    g.putImageData(o,0,0);if(reduce)return;
    if(P.mug){g.fillStyle='#8b919a';for(let i=0;i<14;i++){const q=(t*.28+i/14)%1;if(((i*5+(t*9|0))&3)<4-q*4)g.fillRect(Math.round(P.mug[0]+Math.sin(q*7+t*1.2)*(1+q*3)),Math.round(P.mug[1]-q*26),q<.35?2:1,1)}}
    // dust in the lamplight
    g.fillStyle='#a9a69c';for(let i=0;i<9;i++){const q=(t*.045+v2h(i,1,8))%1,x=GLP_LAMP[0]-34+v2h(i,2,8)*74+Math.sin(t*.5+i)*4,y=42+q*56;if(Math.abs(x-GLP_LAMP[0])<10+(y-36)*.55&&(t*3+i|0)%3)g.fillRect(x|0,y|0,1,1)}};
  const loop=now=>{if(!cv.isConnected){cancelAnimationFrame(raf);return}if(now-last>110){last=now;show(now/1000)}raf=requestAnimationFrame(loop)},t0=performance.now()/1000;
  // the painting, and its pieces if there are any. Without them he still shows, but holds still, because moving him would drag the room about
  const read=m=>{const s=document.createElement('canvas');s.width=im.naturalWidth;s.height=im.naturalHeight;const g=s.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0,s.width,s.height);return g.getImageData(0,0,s.width,s.height).data};
  const load=n=>new Promise(y=>{const m=new Image();m.onload=()=>y(m);m.onerror=()=>y(null);m.src=glzRoomSrc(n)}),parts=k==='out'?Promise.resolve([]):Promise.all([load('cut-'+k),load('back-'+k)]);
  im.onload=async()=>{const[cu,ba]=await parts;try{src={d:read(im),w:im.naturalWidth,h:im.naturalHeight};if(cu&&ba){const q=read(cu),e=read(ba),k=new Uint8Array(q.length/4);for(let i=0;i<k.length;i++)k[i]=q[i*4]+4>>3;src.k=k;src.e=e}build(0)}catch(e){bad();return}
    if(!cv.isConnected)return;show(performance.now()/1000);const n=src.k?P.f.length:1;let i=1;const more=()=>{if(i>=n||!cv.isConnected){src=null;return}build(i++);job=setTimeout(more,40)};if(!reduce){job=setTimeout(more,120);raf=requestAnimationFrame(loop)}};im.onerror=bad;im.src=glzRoomSrc(k);
  cv.raw=i=>F[i]&&F[i].B;cv.frameAt=(i,t=20)=>{// for the tests and for looking at: draw one frame, still
    if(!F[i]&&src)build(i);const q=P.q;P.q=[[i,1e9]];sum=1e9;show(t);P.q=q;sum=q.reduce((a,b)=>a+b[1],0)};return cv}
