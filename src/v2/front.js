/* ==== GRIMSPIRE 2.0 front: the title scene, the iron-and-glass skin, HUD lancets, card windows, the run record.
   Art helpers are ft*, things other modules may use are v2*: v2Run()/v2RunSave(o), v2Win(o,w,h) (a stained-glass window canvas),
   v2Card (dresses a choice button), ftGlass/ftRose/ftLan (glass on the art grid). ==== */
/* ---- the title scene. Everything is drawn once on the art grid (one canvas pixel = one art pixel, scaled up by a whole
   number of device pixels), then a frame is a couple of dozen drawImage calls. ---- */
const FTC={o:'#04050a',a:'#090c15',b:'#101523',c:'#182033',d:'#232e47',e:'#374665',r:'#7f8fb8',R:'#c6cce4'};// stone, dark to moonlit
const ftR=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
const ftHex=c=>v2rgb(c);
const ftMix=(a,b,t)=>{const A=ftHex(a),B=ftHex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
// a generator for draw-only variation: never the sim's
const ftRnd=s=>{let x=(s*2654435761)>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}};
// smooth value noise, one octave
function ftNoise(sd){const T=new Float32Array(4096);for(let i=0;i<4096;i++)T[i]=v2h(i&63,i>>6,sd);return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,u=f*f*(3-2*f),w=h*h*(3-2*h),i0=i&63,i1=i+1&63,j0=(j&63)<<6,j1=(j+1&63)<<6,a=T[j0+i0],b=T[j0+i1],c=T[j1+i0];return a+(b-a)*u+(c-a)*w+(a-b-c+T[j1+i1])*u*w}}
// a pixel buffer: B(col,x,y) sets one opaque or css-alpha pixel, done() hands back the canvas
function ftBuf(w,h){const c=mk(w,h),g=c.getContext('2d'),d=g.createImageData(w,h),p=new Uint32Array(d.data.buffer),K={},key=k=>{if(k[0]==='#'){const[r,G,b]=v2rgb(k);return(255<<24|b<<16|G<<8|r)>>>0}const m=k.match(/[\d.]+/g).map(Number);return(Math.round(m[3]*255)<<24|m[2]<<16|m[1]<<8|m[0])>>>0};return{w,h,p,B:(k,x,y)=>{p[y*w+x]=K[k]||(K[k]=key(k))},done:()=>{g.putImageData(d,0,0);return c}}}
// half-width of a pointed arch of width w, t rows above its springing line
function ftArch(w,t){return Math.sqrt(Math.max(0,w*w-t*t))-w/2}
// a solid lancet: x is the left edge, y the point, w and h whole pixels
function ftLan(g,c,x,y,w,h){const ah=Math.round(w*.87);g.fillStyle=c;for(let r=0;r<h;r++){let hw=w/2;if(r<ah)hw=Math.max(w%2?.5:1,Math.round(ftArch(w,ah-r)*2)/2);const a=Math.round(x+w/2-hw);g.fillRect(a,y+r,Math.max(1,Math.round(hw*2)),1)}}
// a glazed lancet: iron surround, coloured glass in three flat tones, a mullion when it's wide enough
function ftGlass(g,e,x,y,w,h,col,lit,o={}){const fr=o.fr||FTC.c;ftLan(g,FTC.o,x-2,y-3,w+4,h+4);ftLan(g,fr,x-1,y-2,w+2,h+2);ftLan(g,FTC.o,x,y,w,h);
  if(lit<=0)return;const base=ftMix('#05060c',col,.25+.75*lit),hot=ftMix(base,'#fff6de',.45*lit),low=ftMix(base,'#05060c',.38);
  const t=mk(w,h),q=t.getContext('2d');ftLan(q,base,0,0,w,h);q.globalCompositeOperation='source-atop';
  ftR(q,low,0,h-Math.max(1,Math.round(h*.22)),w,h);ftR(q,hot,w>4?1:0,Math.round(h*.24),Math.max(1,w>6?2:1),Math.round(h*.4));
  if(w>=5)ftR(q,FTC.o,(w-1)/2|0,0,w%2?1:2,h);if(h>13)for(let r=Math.round(w*.87)+2;r<h-2;r+=6)ftR(q,FTC.o,0,r,w,1);
  for(const c of e)c.drawImage(t,x,y)}
// a rose window, worked out pixel by pixel so the tracery stays one pixel wide
function ftRose(g,e,cx,cy,R,cols,lit,n=8){const im=mk(R*2+7,R*2+7),q=im.getContext('2d'),gl=mk(im.width,im.height),p=gl.getContext('2d'),m=R+3;
  const pane=c=>ftMix('#05060c',c,.16+.84*lit),A=pane(cols[0]),B=pane(cols[1]),C=pane(cols[2]),hA=ftMix(A,'#fff6de',.42*lit),hC=ftMix(C,'#fff6de',.6*lit);
  for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){const dx=x-m,dy=y-m,d=Math.hypot(dx,dy);if(d>R+3.4)continue;
    if(d>R+2.4){ftR(q,FTC.o,x,y,1,1);continue}if(d>R+.4){ftR(q,dy<-R*.3&&dx<R*.4?FTC.e:dy>R*.45?FTC.b:FTC.d,x,y,1,1);continue}if(d>R-.6){ftR(q,FTC.o,x,y,1,1);continue}
    ftR(q,FTC.o,x,y,1,1);const a=(Math.atan2(dy,dx)/6.28318+1)*n%n,s=a-Math.floor(a),i=Math.floor(a),arc=Math.abs(s-.5)*d*6.28318/n,half=d*3.14159/n;
    let c=null;if(d<R*.2)c=C;else if(d<R*.2+1.2)c=null;else if(half-arc<.85)c=null;
    else if(d<R*.62)c=arc<half*.35&&d>R*.36&&d<R*.5?hA:A;else if(d<R*.62+1.1)c=null;
    else{const pr=R*.17,py=d-R*.8;c=Math.hypot(arc,py)<Math.min(pr,half*.8)?(i%2?B:C):null;if(!c&&d<R-1.6&&half-arc<Math.max(1.8,half*.3)&&Math.abs(py)<R*.09)c=B}
    if(d<R*.1)c=hC;if(c){ftR(q,c,x,y,1,1);ftR(p,c,x,y,1,1)}}
  g.drawImage(im,cx-m,cy-m);for(const c of e)if(c!==g)c.drawImage(gl,cx-m,cy-m)}
// a crocketed pinnacle standing on y
function ftPin(g,x,y,w,h,P=FTC){const b=Math.max(2,h*.34|0),t=h-b;ftR(g,P.o,x-w/2-1,y-b-1,w+2,b+1);ftR(g,P.c,x-w/2,y-b,w,b);ftR(g,P.e,x-w/2,y-b,1,b);ftR(g,P.a,x+w/2-1,y-b,1,b);
  ftR(g,P.o,x-w/2-2,y-b-2,w+4,2);ftR(g,P.d,x-w/2-1,y-b-2,w+2,1);
  for(let r=0;r<t;r++){const hw=Math.max(.5,(w/2)*(1-r/t)),W=Math.max(1,Math.round(hw*2)),X=Math.round(x-hw);ftR(g,P.o,X-1,y-b-3-r,W+2,1);ftR(g,P.b,X,y-b-3-r,W,1);if(W>2)ftR(g,P.d,X,y-b-3-r,1,1);if(r%5===3&&W>1){ftR(g,P.c,X-2,y-b-3-r,1,1);ftR(g,P.c,X+W+1,y-b-3-r,1,1)}}
  ftR(g,P.r,x,y-h-5,1,4);ftR(g,P.e,x-1,y-h-3,3,1)}
// a stepped buttress pier: each setback is a lit weathering with a shadow under it
function ftPier(g,x,y0,y1,w,steps,P=FTC){let X=x,W=w;const n=steps.length;let top=y0;for(let i=0;i<=n;i++){const bot=i<n?steps[i]:y1;ftR(g,P.o,X-W/2-1,top,W+2,bot-top);ftR(g,P.b,X-W/2,top,W,bot-top);ftR(g,P.d,X-W/2,top,Math.max(1,W/5|0),bot-top);ftR(g,P.a,X+W/2-Math.max(1,W/4|0),top,Math.max(1,W/4|0),bot-top);
    if(W>6)ftR(g,P.c,X-W/2+(W/5|0),top,W*.35|0,bot-top);
    if(i<n){W+=2;ftR(g,P.o,X-W/2-2,bot-1,W+4,5);ftR(g,P.e,X-W/2-1,bot-1,W+2,1);ftR(g,P.d,X-W/2-1,bot,W+2,2);ftR(g,P.o,X-W/2,bot+3,W,1)}top=bot+(i<n?3:0)}}
// a string course: light on top, shadow under
const ftCourse=(g,x,y,w,P=FTC)=>{ftR(g,P.o,x-1,y-1,w+2,5);ftR(g,P.e,x,y-1,w,1);ftR(g,P.c,x,y,w,2);ftR(g,P.o,x,y+2,w,1)};
// a pierced parapet: little open arches between posts
function ftParapet(g,x,y,w,h,P=FTC){ftR(g,P.o,x-1,y-1,w+2,h+2);ftR(g,P.c,x,y,w,h);ftR(g,P.e,x,y,w,1);g.save();g.globalCompositeOperation='destination-out';const n=Math.max(1,Math.round(w/7)),s=w/n;for(let i=0;i<n;i++)ftLan(g,'#000',Math.round(x+i*s+s/2-2),y+3,3,h-4);g.restore()}
// a gable with a roof slope of steps
function ftGable(g,cx,y,w,h,fill,P=FTC){for(let r=0;r<h;r++){const hw=Math.round(w/2*(r+1)/h);ftR(g,P.o,cx-hw-2,y+r,hw*2+4,1);ftR(g,fill,cx-hw,y+r,hw*2,1);ftR(g,P.e,cx-hw-1,y+r,2,1);ftR(g,P.c,cx+hw-1,y+r,2,1)}
  ftR(g,P.o,cx-2,y-9,4,10);ftR(g,P.r,cx-1,y-8,2,8);ftR(g,P.r,cx-3,y-6,6,2)}
// a flying buttress: a thin arched strut from (x0,y0) on the wall down to (x1,y1) on its pier
function ftFlyer(g,x0,y0,x1,y1,th,P=FTC){const n=Math.abs(x1-x0),s=Math.sign(x1-x0);for(let i=0;i<=n;i++){const u=i/n,y=Math.round(y0+(y1-y0)*u),under=Math.round(th+(1-u)*2+Math.pow(Math.abs(u-.45)*1.9,3)*th*1.1);ftR(g,P.o,x0+s*i,y-1,1,under+2);ftR(g,P.b,x0+s*i,y,1,under);ftR(g,P.d,x0+s*i,y,1,2);ftR(g,P.r,x0+s*i,y-1,1,1)}}
// courses of big blocks: a joint here and there, never a texture
function ftBlocks(g,x,y,w,h,rnd,c,P=FTC){for(let r=8;r<h;r+=11)for(let i=0;i<w;i+=17+(rnd()*9|0)){if(rnd()<.45)ftR(g,c||P.a,x+i,y+r,Math.min(w-i,7+rnd()*10|0),1);if(rnd()<.25)ftR(g,c||P.a,x+i,y+r-5,1,5)}}

/* the Spire: four tiers, one for each floor, then the crown. gl = lit glass only (for the glow and the reflection).
   Lower stone takes a cyan light up off the water; the left edges take the moon. One corner has gone, long ago. */
function ftSpire(s){const HW=150,Hh=590,c=mk(HW*2,Hh),g=c.getContext('2d'),gc=mk(HW*2,Hh),e=gc.getContext('2d'),cx=HW,B=Hh,rnd=ftRnd(77),E=[g,e],G=V2.C;
  const wall=(y0,y1,hw)=>{ftR(g,FTC.o,cx-hw-1,y0,hw*2+2,y1-y0);ftR(g,FTC.a,cx-hw,y0,hw*2,y1-y0);ftR(g,FTC.b,cx-hw,y0,hw*1.1|0,y1-y0);ftBlocks(g,cx-hw+4,y0,hw*2-8,y1-y0,rnd,FTC.o)};
  const T=[{y0:B-110,y1:B,hw:72,c:[G.cobalt,G.cyan,G.amber]},{y0:B-202,y1:B-110,hw:54,c:[G.ruby,G.amber,G.magenta]},{y0:B-280,y1:B-202,hw:40,c:[G.amber,G.ruby,G.opal]},{y0:B-346,y1:B-280,hw:29,c:[G.cobalt,G.violet,G.opal]}];
  // outer piers standing in the water, and the flying buttresses that lean on them
  for(const sd of[-1,1]){const X=cx+sd*121,X2=cx+sd*97,wreck=sd>0;
    ftFlyer(g,cx+sd*50,B-180,X2,B-142,5);ftFlyer(g,cx+sd*66,B-116,X2,B-94,4);if(!wreck){ftFlyer(g,cx+sd*101,B-100,X,B-74,5);ftFlyer(g,cx+sd*101,B-55,X,B-37,4)}
    ftPier(g,X2,B-146,B,11,[B-112,B-70,B-31]);ftPin(g,X2,B-145,9,33);
    if(wreck){// the broken corner: a stump, its strut hanging in the air
      ftFlyer(g,cx+sd*101,B-100,cx+sd*110,B-90,5);ftPier(g,X,B-58,B,14,[B-27]);for(const[a,b,w]of[[-8,-62,3],[-5,-67,5],[0,-63,4],[4,-60,4]])ftR(g,FTC.b,X+a,B+b,w,8);ftR(g,FTC.r,X-5,B-67,4,1)}
    else{ftPier(g,X,B-78,B,13,[B-53,B-25]);ftPin(g,X,B-77,11,36);ftGlass(g,E,X-1,B-46,3,13,G.cobalt,.8)}
    ftGlass(g,E,X2-1,B-102,3,13,G.ruby,.75);ftGlass(g,E,X2-1,B-59,3,13,G.cobalt,.7)}
  // tiers, top down so each parapet stands in front of the wall behind it
  for(let i=3;i>=0;i--){const t=T[i],{y0,y1,hw}=t,h=y1-y0,lit=(s.best>=i+1)?1:.45,cb=[28,21,16,12][i],pw=[7,6,5,5][i],cw=pw+3;
    wall(y0,y1,hw);
    // side bays: two rows of narrow lancets between the piers
    const in0=cb+3+Math.ceil(pw/2)+2,in1=hw-Math.ceil(cw/2)-2,bw=in1-in0,lw=i<1?4:3,ln=Math.max(1,Math.floor((bw+2)/(lw+4)));
    for(const sd of[-1,1]){for(let k=0;k<ln;k++){const x=Math.round(cx+sd*(in0+(k+.5)*bw/ln)-lw/2),dark=rnd()<.16;
        ftGlass(g,E,x,y0+16,lw,Math.round(h*.27),t.c[0],dark?0:.95);ftGlass(g,E,x,y0+Math.round(h*.55),lw,Math.round(h*.25),t.c[i===0?1:0],rnd()<.2?0:i===0?.6:.7)}
      const a=sd<0?cx-in1-1:cx+in0-1;ftCourse(g,a,y0+Math.round(h*.45),bw+2);ftCourse(g,a,y1-Math.round(h*.13),bw+2);ftParapet(g,a,y0-4,bw+2,8)}
    // the middle bay: a gabled front with the floor's rose in it, and a door or a row of lancets below
    const R=[17,13,11,8][i],ry=y0+[33,27,24,20][i];ftR(g,FTC.o,cx-cb-1,y0+2,cb*2+2,h-2);ftR(g,FTC.b,cx-cb,y0+4,cb*2,h-4);
    ftGable(g,cx,y0-[17,15,13,11][i],cb*2,[26,22,19,16][i],FTC.b);
    ftR(g,FTC.c,cx-cb+3,y0+14,2,h-20);ftR(g,FTC.a,cx+cb-5,y0+14,2,h-20);
    ftGlass(g,E,cx-1,y0-[5,5,4,3][i],3,[8,7,6,5][i],t.c[2],.9);
    ftRose(g,E,cx,ry,R,t.c,lit,i<2?8:6);
    const dy=ry+R+7;if(i===0){// the drowned door, light spilling out of it
      const dw=24;for(let k=3;k>0;k--)ftLan(g,[0,FTC.e,FTC.a,FTC.c][k],cx-dw/2-k*2,dy-k*2+4,dw+k*4,y1-dy+k*2);ftLan(g,FTC.o,cx-dw/2-1,dy+3,dw+2,y1-dy);
      const dk=mk(dw,y1-dy-4),q=dk.getContext('2d');ftLan(q,'#7a3016',0,0,dw,dk.height);q.globalCompositeOperation='source-atop';ftR(q,'#c95f1c',3,13,dw-6,99);ftR(q,G.amber,6,21,dw-12,99);ftR(q,'#ffe2a0',9,31,dw-18,99);
      ftR(q,FTC.o,dw/2-1,0,2,99);for(let r=11;r<dk.height;r+=9)ftR(q,FTC.o,0,r,dw,1);g.drawImage(dk,cx-dw/2,dy+4);e.drawImage(dk,cx-dw/2,dy+4)}
    else{const w=[0,5,4,3][i],gap=w+4;for(let k=0;k<3;k++)ftGlass(g,E,Math.round(cx+(k-1)*gap-w/2),dy+(k===1?0:4),w,y1-dy-8-(k===1?0:4),t.c[k===1?0:1],k===1?1:.85)}
    // piers either side of the middle bay and at the corners, with pinnacles over the parapet
    for(const sd of[-1,1]){ftPier(g,cx+sd*(cb+3),y0-2,y1,pw,[y0+Math.round(h*.45),y1-Math.round(h*.13)]);ftPin(g,cx+sd*(cb+3),y0-2,pw-1,[26,22,19,15][i]);
      ftPier(g,cx+sd*hw,y0-4,y1,cw,[y0+Math.round(h*.3),y0+Math.round(h*.64)]);if(i===1&&sd>0){ftR(g,FTC.b,cx+hw-4,y0-9,4,6);ftR(g,FTC.b,cx+hw,y0-7,4,4)}else ftPin(g,cx+sd*hw,y0-4,cw-1,[33,28,24,20][i])}
  }
  // the crown: a tall broach spire, mostly lost in the cloud
  {const y1=B-346,y0=B-492;for(let r=0;r<y1-y0;r++){const u=r/(y1-y0),hw=Math.max(1,Math.round(21*Math.pow(u,1.12)));ftR(g,FTC.o,cx-hw-1,y0+r,hw*2+2,1);ftR(g,FTC.a,cx-hw,y0+r,hw*2,1);ftR(g,FTC.d,cx-hw,y0+r,Math.max(1,hw*.3|0),1);ftR(g,FTC.b,cx-hw*.2|0,y0+r,Math.max(1,hw*.35|0),1);if(r%11===6&&hw>2){ftR(g,FTC.d,cx-hw-3,y0+r-1,3,2);ftR(g,FTC.c,cx+hw,y0+r-1,3,2)}}
    for(const[y,w,h]of[[y1-28,3,16],[y1-56,3,13],[y1-80,3,9]])ftGlass(g,E,cx-1,y,w,h,G.opal,.9);
    ftR(g,FTC.r,cx-1,y0-18,2,20);ftR(g,FTC.r,cx-5,y0-12,10,2)}
  // chains slung from the second tier out to the piers
  for(const[x0,y0,x1,y1,s2]of[[cx-54,B-198,cx-97,B-174,15],[cx+54,B-190,cx+97,B-174,19]])for(let k=0;k<=40;k++){const u=k/40,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(u*3.14159)*s2;ftR(g,k%2?FTC.o:FTC.c,x,y,k%2?1:2,1)}
  // light: moon on the left edge of everything that stands clear, and cyan up off the water in three steps
  const d=g.getImageData(0,0,HW*2,Hh),p=d.data,W=HW*2,rim=v2rgb('#a9b3d8'),rim2=v2rgb('#5b698f'),cy=v2rgb('#1f8fa8'),mg=v2rgb('#8a2a5c');
  for(let y=0;y<Hh;y++){const up=B-y,k=up<96?Math.round((1-up/96)*7)/7*.36:0;let on=0;for(let x=0;x<W;x++){const i=(y*W+x)*4,a=p[i+3]>0;
      if(a&&k){const l=p[i]+p[i+1]+p[i+2];if(l<230&&l>45){p[i]+=(cy[0]-p[i])*k*.8;p[i+1]+=(cy[1]-p[i+1])*k*.8;p[i+2]+=(cy[2]-p[i+2])*k*.8}}
      if(a&&!on)for(let n=0;n<2;n++){const j=i+n*4;if(p[j+3]){const q=n?rim2:rim;p[j]=q[0];p[j+1]=q[1];p[j+2]=q[2]}}
      if(!a&&on&&up<330){const j=i-4;p[j]=mg[0]*.55;p[j+1]=mg[1]*.6;p[j+2]=mg[2]*.75}on=a}}
  g.putImageData(d,0,0);
  return{c,gl:gc,cx:HW,B:Hh}}

/* sky: big flat cloud shapes in a handful of tones, no dither. Tone = height + a moon halo + long, low cloud noise, then cut into steps */
const FT_SKY=['#04060d','#080d1b','#0d152b','#141d3b','#231f48','#3d2150','#612553','#8d2f55','#b84a58'];
function ftSkyBake(W,Hh,mx,my,mr,hz,up){const c=mk(W,Hh),f=mk(W,Hh),g=c.getContext('2d'),h=f.getContext('2d'),d=g.createImageData(W,Hh),e=h.createImageData(W,Hh),p=new Uint32Array(d.data.buffer),q=new Uint32Array(e.data.buffer),n1=ftNoise(11),n2=ftNoise(23),n3=ftNoise(37),N=FT_SKY.length;
  const pal=k=>FT_SKY.map(h=>{const[r,G,b]=v2rgb(k?ftMix(h,'#9fb4ff',k):h);return(255<<24|b<<16|G<<8|r)>>>0}),A=pal(0),F=pal(.42);
  for(let y=0;y<Hh;y++){const v=Math.pow(Math.max(0,(y-up)/hz),2.1)*7.2;for(let x=0;x<W;x++){
      const cl=n1(x/150+9,y/26)*.55+n2(x/62,y/11)*.32+n3(x/27,y/6)*.13,dm=Math.hypot(x-mx,(y-my)*1.06)/mr,halo=dm<1?3:Math.max(0,3.1-(dm-1)*1.75);
      const t=v+halo*(.8+.56*cl)+(cl-.5)*4.4+1.15*Math.max(0,1-Math.abs(x-mx)/W*2),k=Math.max(0,Math.min(N-1,Math.floor(t))),i=y*W+x;p[i]=A[k];q[i]=F[Math.min(N-1,k+(cl>.56?1:0))]}}
  g.putImageData(d,0,0);h.putImageData(e,0,0);const r=ftRnd(3);for(let i=0;i<W/6;i++){const x=r()*W|0,y=r()*Hh*.34|0;if(p[y*W+x]===A[0]||p[y*W+x]===A[1])ftR(g,r()<.25?'#aab4d6':'#3e4a70',x,y,1,1)}return[c,f]}
// The moon is another broken window. Its lead is interrupted at an angle
// shared with the broken saints' halos. One art pixel per step, baked once.
function ftMoonBake(r){
  const m=Math.ceil(r*1.5),c=ftBuf(m*2+1,m*2+1),n=ftNoise(5),n2=ftNoise(81);
  const T=['#fff8eb','#eee6d8','#d7d3ce','#c6c0be','#a19ba1','#898599'];
  for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){
    const dx=x-m,dy=y-m,d=Math.hypot(dx,dy),z=d/r;
    if(d<=r){
      const q=n(dx/23+8,dy/19)*.55+n2(dx/12,dy/9)*.28+n(dx/5,dy/4)*.17;
      const t=q+(dx*.07+dy*.045)/r;
      let j=t<.39?0:t<.5?1:t<.57?2:t<.64?3:4;
      if(d>r-1.5)j=0;else if(z>.8&&dx+dy>r*.75)j++;
      c.B(T[j],x,y);continue
    }
    const a=(Math.atan2(dy,dx)+Math.PI)*8/Math.PI,sector=Math.floor(a+.5);
    const arc=Math.abs(a-sector)*r*Math.PI/8;
    if((a>5.1&&a<5.55)||(a>10.9&&a<12.25)||(a>14.4&&a<14.6))continue;
    const ring=Math.abs(d-r*1.14),ray=sector%4===0?1.43:sector%2===0?1.28:1.19;
    if(arc<.78&&z<ray&&z>1.045)c.B('#c9bda9',x,y);
    else if(arc+ring<3.3)c.B(arc+ring<1.7?'#514953':'#ddd2c1',x,y);
    else if(ring<.55||Math.abs(d-r*1.065)<.55)c.B('#857f84',x,y);
    else if(Math.abs(d-r*1.23)<.6&&a%1<.6)c.B('#4a4953',x,y)
  }
  return c.done()
}
// a bank of cloud with a flat lit top: thresholded noise, three tones
function ftCloudBake(W,h,sd,cols,th=.5,sx=70,sy=9,ceil){const c=ftBuf(W,h),n=ftNoise(sd),n2=ftNoise(sd+1),per=W/sx;const f=(x,y)=>{// wraps at W
    const u=x/W,a=n(u*per,y/sy)*.68+n2(u*per*2.6,y/sy*2)*.32,b=n((u+1)*per,y/sy)*.68+n2((u+1)*per*2.6,y/sy*2)*.32,k=Math.max(0,(u-.8)/.2);return a*(1-k)+(k?n((u-1)*per,y/sy)*.68+n2((u-1)*per*2.6,y/sy*2)*.32:0)*k};
  for(let y=0;y<h;y++){const env=ceil?(y<h*.34?.3+y/h*4.1:1.7-(y-h*.34)/(h*.66)*1.55):1-Math.pow(Math.abs(y/h*2-1),2.2);for(let x=0;x<W;x++){let v=f(x,y)*env;if(ceil&&y>h*.3&&y<h*.62)v=Math.max(v,th+.06);if(v<th)continue;const up=ceil&&y<h*.36?1:f(x,y+(ceil?2:-2))*(ceil?env-.03:env);c.B(up<th?cols[0]:v>th+.13?cols[2]:cols[1],x,y)}}return c.done()}

/* the drowned city: a row of flat silhouettes, each layer one tone with a thin lit edge and a few lit windows */
function ftCity(W,h,sd,col,edge,o={}){const c=mk(W,h),g=c.getContext('2d'),rnd=ftRnd(sd),lit=o.lit||[],B=h;let x=-12*rnd(),last='';
  const f=(X,Y,w,H)=>ftR(g,col,X,Y,Math.max(1,w),H),hole=q=>{g.save();g.globalCompositeOperation='destination-out';q();g.restore()},ln=(X,Y,w,H)=>ftLan(g,'#000',X,Y,w,H);
  const spike=(X,Y,w,H)=>{for(let r=0;r<H;r++){const hw=w/2*(1-r/H);f(X+w/2-hw,Y-r,hw*2,1)}f(X+w/2,Y-H-3,1,4)};
  const K={
    tower:s=>{const w=Math.round(11*s)+3,H=Math.round((44+rnd()*52)*s);f(x,B-H,w,H);f(x-1,B-H,w+2,2);f(x-1,B-H-5*s,2,6*s);f(x+w-1,B-H-5*s,2,6*s);spike(x+1,B-H,w-2,w*(1.6+rnd()));hole(()=>{ln(x+w/2-2,B-H+6*s,4,13*s)});return w},
    twin:s=>{const w=Math.round(9*s)+2,m=Math.round(16*s),H=Math.round(58*s);for(const X of[x,x+w+m]){f(X,B-H,w,H);f(X-1,B-H,w+2,2);spike(X,B-H,w,w*2.1);hole(()=>ln(X+w/2-1,B-H+6*s,3,12*s))}f(x,B-H*.62,w*2+m,H);spike(x+w-1,B-H*.62,m+2,m*.8);hole(()=>{ln(x+w+m/2-3*s,B-H*.45,6*s,H)});return w*2+m},
    arcade:s=>{const n=4+(rnd()*4|0),sp=Math.round(13*s),H=Math.round((22+rnd()*20)*s),br=1+(rnd()*(n-2)|0);f(x,B-H,n*sp,H);f(x-1,B-H-2,n*sp+2,2);hole(()=>{for(let i=0;i<n;i++)ln(x+i*sp+2,B-H+4,sp-4,H);ftR(g,'#000',x+br*sp+3,B-H-3,sp*.8,7);if(rnd()<.6)ftR(g,'#000',x+br*sp+sp*.6,B-H,sp*.6,H*.5)});return n*sp},
    front:s=>{const w=Math.round(40*s),H=Math.round(34*s);f(x,B-H,w,H);spike(x+w*.1,B-H,w*.8,w*.5);for(const X of[x-2,x+w-3]){f(X,B-H-9*s,5,H+9*s);spike(X,B-H-9*s,5,9*s)}
      const R=Math.max(4,Math.round(8*s)),X=x+w/2|0,Y=Math.round(B-H-1);hole(()=>{for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const d=Math.hypot(a,b);if(d<=R&&Math.abs(a)>.6&&Math.abs(b)>.6&&Math.abs(d-R*.5)>.7)ftR(g,'#000',X+a,Y+b,1,1)}for(const q of[-.28,.28])ln(X+q*w-1,B-H*.6,3,H*.42)});return w},
    dome:s=>{const w=Math.round(34*s),r=w/2,H=Math.round(20*s);f(x+2,B-H,w-4,H);f(x,B-H,w,3);for(let y=0;y<r*1.08;y++){const hw=Math.sqrt(Math.max(0,r*r-(y/1.08)**2))*.93;f(x+r-hw,B-H-y,hw*2,1)}f(x+r-2,B-H-r*1.08-5,5,7);spike(x+r-3,B-H-r*1.08-5,6,7);hole(()=>{for(let i=0;i<4;i++)ln(x+4+i*(w-7)/4,B-H+6,3,9*s);if(rnd()<.6)for(let k=0;k<r*.7;k++)ftR(g,'#000',x+w*.62+k*.5,B-H-r*.95+k*.9,r*.35-k*.2,1)});return w},
    wheel:s=>{// a fallen saint's halo, standing on its rim
      const R=Math.round(19*s),X=x+R,Y=B-Math.round(R*.55);for(let b=-R-3;b<=R+3;b++)for(let a=-R-3;a<=R+3;a++){const d=Math.hypot(a,b),t=Math.atan2(b,a),sp=Math.abs(((t/6.28318*12+24.3)%1)-.5);if((d<=R&&d>R-3)||(d<R*.42&&d>R*.42-2)||(d<R&&sp>.5-1.1/Math.max(3,d)*2)||(d>=R&&d<R+3&&sp>.42))if(!(a>R*.25&&b<-R*.3))f(X+a,Y+b,1,1)}return R*2},
    wreck:s=>{const w=Math.round((14+rnd()*18)*s);let H=(16+rnd()*30)*s;for(let i=0;i<w;i++){if(rnd()<.3)H-=rnd()*6*s;f(x+i,B-Math.max(3,H),1,H+4)}return w},
    gap:s=>4+rnd()*16*s};
  const names=o.kinds||['tower','arcade','twin','dome','wreck','front','tower','wheel','arcade','gap','gap'];
  while(x<W+8){let k;do k=names[rnd()*names.length|0];while(k===last&&k!=='gap');last=k;x+=K[k]((o.s||1)*(.8+rnd()*.5))+1+rnd()*6*(o.s||1)}
  if(o.fog){g.globalCompositeOperation='source-atop';o.fog.forEach((q,i)=>ftR(g,q,0,h-(o.fog.length-i)*o.fh,W,o.fh));g.globalCompositeOperation='source-over'}
  const d=g.getImageData(0,0,W,h),p=d.data,E=v2rgb(edge);for(let X=0;X<W;X++)for(let Y=0;Y<h-(o.fog?o.fog.length*o.fh:0);Y++){const i=(Y*W+X)*4;if(p[i+3]&&((X&&!p[i-1])||(Y&&!p[i-W*4+3]))){p[i]=E[0];p[i+1]=E[1];p[i+2]=E[2]}}
  for(let i=0,k=0;i<4000&&k<lit.length*(o.nl||9);i++){const X=rnd()*W|0,Y=h-8-(rnd()*h*.45|0),q=(a,b)=>p[((Y+b)*W+X+a)*4+3];if(X<3||X>W-4||Y<4||!q(-2,-2)||!q(2,4)||!q(-2,4)||!q(2,-2))continue;const L=v2rgb(lit[k++%lit.length]);for(let b=0;b<2+(k%3===0);b++){const j=((Y+b)*W+X)*4;p[j]=L[0];p[j+1]=L[1];p[j+2]=L[2]}}
  g.putImageData(d,0,0);return c}

/* water: the mirrored scene, stretched and broken into horizontal strokes, baked as a short loop */
function ftWaterBake(src,W,h,hz,frames,gleam){const out=[],sd=src.getContext('2d').getImageData(0,0,W,src.height).data,deep=v2rgb('#04060d'),n=ftNoise(61);
  for(let f=0;f<frames;f++){const c=mk(W,h),g=c.getContext('2d'),d=g.createImageData(W,h),p=d.data,ph=f/frames*6.28318;
    for(let y=0;y<h;y++){const u=y/h,far=1-u,sy=hz-2-Math.round(y*(1.15+u*1.4)),amp=.6+u*5,ry=y*1.37+.5,len=5+u*24;
      const keep=.86-.5*u,wob=Math.cos(ph+y*1.7)*.35;for(let x=0;x<W;x++){const i=(y*W+x)*4;
        const w=Math.round(Math.sin(y*.9+ph+Math.sin(x*.02+y*.31)*1.5)*amp),st=n(x/len+y*7.31+wob,ry);
        let r=deep[0],G=deep[1],b=deep[2];if(st<keep&&sy>=0){const X=Math.max(0,Math.min(W-1,x+w)),j=(sy*W+X)*4,k=(.62*far+.2)*(st<keep*.55?1:.7);r=deep[0]+(sd[j]-deep[0])*k;G=deep[1]+(sd[j+1]-deep[1])*k;b=deep[2]+(sd[j+2]-deep[2])*k*1.08}
        p[i]=r;p[i+1]=G;p[i+2]=b;p[i+3]=255}}
    g.putImageData(d,0,0);out.push(c)}
  return out}

/* graves. z 0 far, 1 middle, 2 near. Moon on the left edge, candle at the foot */
const FT_GR=[{o:'#04060c',b:'#121a2c',c:'#1f2b45',r:'#6f80ab'},{o:'#030509',b:'#141d31',c:'#26344f',r:'#8596c2'},{o:'#020306',b:'#172139',c:'#2d3d5c',r:'#a5b3da'}];
const FT_GS=[[9,13],[11,18],[15,26]];
function ftGrave(g,x,y,z,kind){const P=FT_GR[z],[w,h]=FT_GS[z],L=Math.round(x-w/2),b=(c,X,Y,W,H)=>ftR(g,c,X,Y,Math.max(1,W),Math.max(1,H));
  if(kind===0){// a pointed slab with a cross cut in it
    ftLan(g,P.o,L-1,y-h-1,w+2,h+2);ftLan(g,P.r,L,y-h,w,h);ftLan(g,P.b,L+1,y-h+1,w-1,h-1);b(P.c,L+1,y-h+Math.round(w*.85),z?2:1,h-w*.85);const m=L+(w>>1);b(P.o,m,y-h+w*.55,z>1?2:1,h*.45);b(P.o,m-(z>1?2:1),y-h+w*.8,z>1?6:3,z>1?2:1)}
  else if(kind===1){// a cross on a step
    const t=z>1?4:3,m=L+(w-t>>1),a=Math.round(y-h*.74);b(P.o,m-1,y-h-1,t+2,h+1);b(P.o,L-1,a-1,w+2,t+2);b(P.b,m,y-h,t,h);b(P.b,L,a,w,t);b(P.r,m,y-h,1,a-y+h);b(P.r,m,y-h,t-1,1);b(P.r,L,a,w-1,1);b(P.r,m,a+t,1,h*.4);b(P.c,m+1,a+t,1,h*.36);b(P.o,L-1,y-4,w+2,4);b(P.c,L,y-3,w,3);b(P.r,L,y-3,w-1,1)}
  else if(kind===2){// a rifle stood in the ground with a helmet on it
    const m=L+(w>>1),k=[5,7,10][z],H=h+(z>1?2:0);b(P.o,m-1,y-H,z>1?4:3,H);b(P.c,m,y-H,z>1?2:1,H);b(P.r,m,y-H+k,1,h*.3);b(P.o,m-2,y-H*.44,z>1?6:5,z>1?7:4);b(P.b,m-1,y-H*.44+1,z>1?4:3,z>1?5:2);b(P.r,m-1,y-H*.44+1,1,2);
    const X=m-(k>>1),Y=y-H-1;b(P.o,X-1,Y-1,k+2,k+1);b(P.o,X,Y-2,k,1);b(P.c,X,Y,k,k-1);b(P.b,X+(k>>1),Y,k-(k>>1),k-1);b(P.r,X,Y,1,k-1);b(P.r,X,Y-1,k-1,1);b(P.o,X,Y-1,1,1);b(P.o,X+k-1,Y-1,2,z>1?3:2);if(z>1)b(P.o,X+k-2,Y-1,1,1);b(P.o,X+1,Y+(k>>1)-1,k-2,z>1?2:1);b('#b3205f',X+1,Y+(k>>1)-1,Math.max(1,(k>>1)-1),z>1?2:1);b(P.o,X+1,Y+k-1,k-2,1);b(P.c,X+2,Y+k-(z>1?3:2),k>>1,1)}
  else{// a leaning slab, half sunk
    const H=Math.round(h*.8);for(let r=0;r<H;r++){const sh=Math.round((H-r)*.2),X=L+sh-1;b(P.o,X-1,y-H+r,w+2,1);b(P.b,X,y-H+r,w,1);b(P.r,X,y-H+r,1,1);b(P.c,X+1,y-H+r,z?2:1,1)}const X=L+Math.round(H*.2)-1;b(P.o,X-1,y-H-1,w+2,1);b(P.r,X,y-H,w-1,1);for(let r=0;r<(z>1?3:2);r++)b(P.o,X+3-r,y-H+5+r*3,w-(z>1?6:5),1)}
  b(P.o,L-2,y-1,w+4,2)}

/* the whole scene for one size of canvas. o: {best, graves, art(code) -> image or null, port} */
function ftScene(W,H,o){const M=8,WW=W+M*2,port=o.port,hz=port?Math.round(H*o.hz):Math.round(H*.765),scx=port?W/2|0:Math.round(W*(o.sx||.78)),EX=o.ex||0,rnd=ftRnd(9);
  const mr=port?Math.round(W*.27):Math.round(Math.min(72,H*.16)),mx=port?scx-W*.17|0:Math.round(W*.39),my=port?Math.round(hz*.44):Math.round(hz*.575),pad=Math.ceil(mr*1.5);
  const S={W,H,hz,scx,t0:null,L:{}},L=S.L;
  [L.sky,L.hot]=ftSkyBake(WW,H+Math.ceil(EX*.3),mx+M,my+Math.ceil(EX*.3),mr,hz,Math.ceil(EX*.3));S.skyUp=Math.ceil(EX*.3);
  L.moon=ftMoonBake(mr);L.cA=ftCloudBake(WW,Math.round(mr*.95),41,['#6a4a72','#2c2450','#1a1a38'],.46);S.cAy=my+mr*.27|0;
  L.cB=ftCloudBake(WW,Math.round((o.ceil||78)*1.5),57,['#2b3658','#141b32','#090d1b'],.3,58,15,1);
  L.far=ftCity(WW,120,port?21:35,'#4a2a58','#6d3e68',{s:.5});
  L.near=ftCity(WW,150,port?14:52,'#1c1936','#4a3563',{s:.86,lit:['#ffb21e','#3ff3ff','#ffb21e','#ff2e88'],nl:3});
  const sp=ftCitadel({best:o.best||1});L.sp=sp.c;L.gl=sp.gl;S.spx=scx-sp.cx;S.spy=hz-sp.B;S.spTop=sp.B-sp.top;S.doorY=hz-84;
  // glow: the lit glass shrunk and blown back up, blocky on purpose
  {const k=6,a=mk(Math.ceil(sp.gl.width/k),Math.ceil(sp.gl.height/k)),q=a.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(sp.gl,0,0,a.width,a.height);const b=mk(sp.gl.width,sp.gl.height),r=b.getContext('2d');r.imageSmoothingEnabled=true;r.drawImage(a,0,0,b.width,b.height);L.bloom=b}
  // a still of everything above the water, to mirror
  const st=mk(W,hz),sg=st.getContext('2d');sg.drawImage(L.sky,-M,-S.skyUp);sg.drawImage(L.moon,mx-pad,my-pad);sg.drawImage(L.cA,-M,S.cAy);sg.drawImage(L.far,-M,hz-120);sg.drawImage(L.near,-M,hz-150);sg.drawImage(L.sp,S.spx,S.spy);sg.globalCompositeOperation='lighter';sg.globalAlpha=.7;sg.drawImage(L.gl,S.spx,S.spy);
  S.wh=Math.min(H-hz,port?150:120);S.water=ftWaterBake(st,W,S.wh,hz,o.lite?4:6);
  // mist along the waterline: cyan off the water, flat steps
  L.mist=ftCloudBake(WW,26,71,['rgba(94,190,205,.16)','rgba(52,130,155,.18)','rgba(40,104,134,.22)'],.3,60,9);
  // rain, one tile
  {const c=L.rain=mk(160,160),q=c.getContext('2d');for(let i=0;i<34;i++){const x=rnd()*160|0,y=rnd()*160|0,n=4+rnd()*6|0;q.fillStyle=rnd()<.3?'rgba(170,190,235,.26)':'rgba(130,150,205,.17)';for(let k=0;k<n;k++){q.fillRect((x-(k/4|0)+160)%160,(y+k)%160,1,1)}}}
  // the shore and its graves: a low bank, higher at the corners, with a nearer lip below it
  const n=ftNoise(91),SH=o.shore||Math.round(H*.1),rise=x=>Math.pow(Math.abs(x/W-.5)*2,2.4)*(port?9:15),top=x=>H-SH-Math.round(rise(x)+(n(x/46,1)-.5)*6+(n(x/13,4)-.5)*3);
  {const c=L.shore=mk(WW+M*2,SH+70),q=c.getContext('2d'),oy=H-SH-44;S.shY=oy;const T=x=>top(x-M*2)-oy,T2=x=>T(x)+Math.round(SH*.36+(n(x/30,20)-.5)*5),T3=x=>T(x)+Math.round(SH*.74+(n(x/24,31)-.5)*5);
    const lit=x=>Math.max(0,1-Math.abs(x-M*2-scx)/(W*.32)),band=(F,f,r1,r0,sp)=>{for(let x=0;x<c.width;x++){const y=F(x),l=lit(x);ftR(q,f,x,y,1,c.height-y);ftR(q,l>.55?r1:r0,x,y,1,1);if(n(x/8,sp)>.5)ftR(q,sp===9?'#141d30':'#0b101b',x,y+1,1,1+n(x/6,sp+1)*3)}
      for(let i=0;i<W/52;i++){const x=rnd()*c.width|0,y=F(x),w=5+rnd()*10|0,h=2+rnd()*3|0;ftR(q,'#04050a',x-1,y-h-1,w+2,h+3);ftR(q,f,x,y-h,w,h+2);ftR(q,lit(x)>.55?r1:r0,x,y-h,w-1,1)}};
    // the dead: newest nearest, oldest up on the crest against the water
    const G=o.graves||[],list=G.length?G.slice(-24):Array.from({length:port?6:9},(_,i)=>({k:i})),m=list.length,rows=port?[4,8,12]:[7,8,9],off=[1,2,3];let i=m-1;S.graves=[];
    for(let z=2;z>=0&&i>=0;z--){const cnt=Math.min(rows[z],i+1),span=o.gx||[port?10:W*.03,port?W-10:W*.97],step=(span[1]-span[0])/cnt,F=[T,T2,T3][z];for(let k=0;k<cnt;k++,i--){const e=list[i],hh=v2h(i,m,e.n?e.n.length*7+e.n.charCodeAt(0):3),ord=k%2?cnt-1-(k>>1):k>>1;// from the ends in, so a short list spreads out
        const x=Math.round(span[0]+(ord+.5)*step+(hh-.5)*step*.45),y=F(x+M*2)+off[z],kind=(k*3+z+Math.floor(hh*7))%4;
        S.graves.push({x,y:y+oy,z,kind,n:e.n,f:e.f,w:FT_GS[z][0]+3,h:FT_GS[z][1]+4,q:y})}}
    const plant=z=>{for(const e of S.graves)if(e.z===z)ftGrave(q,e.x+M*2,e.q,z,e.kind)};
    band(T,'#080c16','#4f8ba6','#33415f',9);plant(0);band(T2,'#060911','#26475a','#1b2438',12);plant(1);band(T3,'#04060b','#182d3b','#111827',15);plant(2)
    S.graves.sort((a,b)=>a.z-b.z)}
  // the drowned saint, from the game's own kit
  const hd=o.art&&o.art(port?'S07':'S01');if(hd){const c=L.head=mk(hd.width,hd.height),q=c.getContext('2d');if(o.headFlip){q.translate(hd.width,0);q.scale(-1,1)}q.drawImage(hd,0,0);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.3;ftR(q,'#0d1430',0,0,c.width,c.height);for(let k=0;k<5;k++){q.globalAlpha=.06;ftR(q,'#1f8fa8',0,c.height*(.42+k*.08),c.width,99)}q.globalAlpha=1;q.globalCompositeOperation='source-over';
    const d=q.getImageData(0,0,c.width,c.height),p=d.data;for(let x=0;x<c.width;x++)for(let y=0,on=0;y<c.height&&on<1;y++){const i=(y*c.width+x)*4;if(p[i+3]>99){p[i]=168;p[i+1]=180;p[i+2]=216;on=1}}q.putImageData(d,0,0);
    const k=port?.86:.8;S.hx=port?Math.round(W*.045):Math.round(W*.375);S.hy=Math.round((port?hz+o.hy:H*.87)-c.height*k);S.hc=Math.round(c.height*k)}
  // a dropship, and the beam under it
  L.ship=v2px(['........aaaaaaa.........','.....aaabbbbbbbaaa......','..aaabbbbbbbbbbbbbaaaa..','aabbbccbbccbbccbbbbbbbaa','.aaabbbbbbbbbbbbbbbbaaa.','...aa.aaaaaaaaaaaa.aa...','..r....aaa....aaa....r..'],{a:'#05070d',b:'#151b2c',c:'#ffb21e',r:'#ff2e88'});
  {const c=L.beam=mk(60,150),q=c.getContext('2d');for(let y=0;y<150;y++){const w=3+y*.3;ftR(q,'rgba(150,220,235,.07)',30-w-y*.08,y,w*2,1);ftR(q,'rgba(170,235,245,.09)',30-w*.5-y*.08,y,w,1)}}
  L.boat=v2px(['......l.....','......a.....','.....aa..h..','.....a..aa..','.....a..aa..','rrrrrrrrrrrr','.aaaaaaaaaa.'],{a:'#04060c',r:'#4f7f9a',l:'#ffe2a0',h:'#04060c'});
  S.M=M;S.mx=mx-pad;S.my=my-pad;S.port=port;S.bx=port?W*.7:scx+W*.07;S.by=hz+(port?20:15);S.rm=o.still;S.fl=0;S.nf=0;S.sh=-1;S.ns=0;return S}

/* one frame. t in seconds, cam: how far the view is tilted up (art px), px: pointer drift -1..1 */
function ftDraw(g,S,t,cam=0,px=0){const{W,H,hz,M,L}=S,wrap=(im,x,y)=>{const w=im.width;x=((x%w)+w)%w;g.drawImage(im,x-w|0,y|0);if(x<W)g.drawImage(im,x|0,y|0)};
  const dx=k=>Math.round((Math.sin(t*.11)*2.2+px*4)*k),dy=k=>Math.round(cam*k);
  g.drawImage(L.sky,dx(.15)-M,dy(.3)-S.skyUp);
  if(!S.rm){if(!S.nf)S.nf=t+7;if(t>S.nf){S.fl=t;S.nf=t+11+v2h(t|0,3)*16}const u=t-S.fl;if(S.fl&&u<1.5){g.globalAlpha=u<.12?u/.12*.8:.8*Math.pow(1-(u-.12)/1.38,2);g.drawImage(L.hot,dx(.15)-M,dy(.3)-S.skyUp);g.globalAlpha=1}}
  g.drawImage(L.moon,S.mx+dx(.2),S.my+dy(.1));wrap(L.cA,t*1.1+dx(.3)+W*.62,S.cAy+dy(.12));
  g.drawImage(L.far,dx(.4)-M,hz-120+dy(.7));
  if(!S.ns)S.ns=t+10;if(S.sh<0&&t>S.ns)S.sh=t;if(S.sh>=0){const u=(t-S.sh)/34,x=W+30-u*(W+70)|0,y=hz-(S.port?150:118)+Math.sin(t*.6)*2+dy(.8)|0;if(u>=1){S.sh=-1;S.ns=t+22}else{g.globalCompositeOperation='lighter';g.drawImage(L.beam,x-18,y+6);g.globalCompositeOperation='source-over';g.drawImage(L.ship,x,y);if((t*1.2|0)%2)ftR(g,'#ff2e88',x+2,y+6,1,1)}}
  g.drawImage(L.near,dx(.65)-M,hz-150+dy(.85));
  // only the slice of the Citadel that's on screen is drawn
  const sx=S.spx+dx(1),sy=S.spy+dy(1),y0=Math.max(0,-sy),yh=Math.min(L.sp.height,H-sy)-y0,cut=im=>{if(yh>0)g.drawImage(im,0,y0,im.width,yh,sx,sy+y0,im.width,yh)};
  // a thread of light going up out of the crown, and cloud between the storeys as the view comes down
  if(cam>60){const bx=S.scx+dx(1)-1,by=hz-S.spTop+dy(1);if(by>0){g.globalCompositeOperation='lighter';ftR(g,'rgba(255,46,136,.10)',bx-5,0,12,by);ftR(g,'rgba(255,90,160,.26)',bx-1,0,4,by);ftR(g,'rgba(255,214,232,.8)',bx,0,2,by);g.globalCompositeOperation='source-over'}
    for(const[y,k,sp]of S.port?[[-330,.9,1.3],[-760,.92,-1.1]]:[[-300,.9,1.3],[-640,.93,-1.2],[-980,.9,1.6]])wrap(L.cA,t*sp+W*.3-y,y+dy(k))}
  cut(L.sp);
  g.globalCompositeOperation='lighter';g.globalAlpha=.42+.05*Math.sin(t*.7);cut(L.bloom);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  // traffic: ships working the upper storeys, one lamp each
  for(let i=0;i<(S.port?4:7);i++){const h=150+i*132,dir=i%2?-1:1,sp=(5+i%3*2.4)*dir,span=W+120,x=((t*sp+i*173)%span+span)%span-60|0,y=hz-h+dy(i%3===1?1.06:.94)+Math.sin(t*.5+i)*2|0;if(y<-20||y>hz-60)continue;if(i%3!==1&&Math.abs(x+12-S.scx)<70)continue;/* the far ones pass behind the tower */
    if(i%3===1){g.globalCompositeOperation='lighter';g.globalAlpha=.6;g.drawImage(L.beam,x-18,y+6);g.globalAlpha=1;g.globalCompositeOperation='source-over'}g.save();if(dir>0){g.translate(x+24,y);g.scale(-1,1);g.drawImage(L.ship,0,0)}else g.drawImage(L.ship,x,y);g.restore();if((t*1.1+i*.4|0)%2)ftR(g,i%2?'#3ff3ff':'#ff2e88',x+(dir>0?20:2),y+6,1,1);ftR(g,'#ffb21e',x+(dir>0?-1:24),y+3,2,1)}
  // birds round the second tier, for scale
  for(let i=0;i<6;i++){const a=t*(.22+i*.013)+i*1.05,r=62+i*9,x=S.scx+Math.cos(a)*r+dx(1)|0,y=hz-(S.port?176:168)+Math.sin(a)*(7+i*2)+i*5+Math.sin(t*.7+i)*3+dy(1)|0,f=(t*5+i*1.7|0)%3;g.fillStyle=Math.sin(a)>0?(x>S.scx-60&&x<S.scx+60?'#8290b5':'#04050a'):'#4a5678';if(Math.sin(a)<-.15&&Math.abs(Math.cos(a))*r<60)continue;g.fillRect(x-2,y-(f===0),2,1);g.fillRect(x+1,y-(f===0),2,1);g.fillRect(x,y+(f===2?-1:0),1,1)}
  wrap(L.cB,t*1.8+dx(1.1)+W*.4,-14-L.cB.height/3+dy(1.05));
  const wy=hz+dy(1),f=S.rm?0:(t*5|0)%S.water.length;g.drawImage(S.water[f],0,wy);if(wy+S.wh<H)ftR(g,'#04060d',0,wy+S.wh,W,H-wy-S.wh);
  wrap(L.mist,-t*1.6+dx(1),wy-19);
  const bx=S.bx+Math.sin(t*.05)*10+dx(1.05)|0,by=S.by+dy(1.02)+(Math.sin(t*.9)>.2?1:0)|0;g.drawImage(L.boat,bx,by-7);for(let k=0;k<5;k++)ftR(g,k%2?'#8a5a1e':'#ffb21e',bx+5+((t*2+k)%2|0),by+1+k*2,k<2?3:2,1);
  if(L.head){const hx=S.hx+dx(1.15),hy=S.hy+dy(1.12);g.drawImage(L.head,0,0,L.head.width,S.hc,hx,hy,L.head.width,S.hc);for(let k=0;k<9;k++){const u=(k*.37+.05)%1,w=10+k*5%17;ftR(g,k%3?'#1d3a4e':'#4f93a8',hx+4+u*(L.head.width-26)+Math.sin(t*.8+k)*2,hy+S.hc-1+(k%4),w,1)}}
  const gx=dx(1.4),gy=dy(1.35);g.drawImage(L.shore,gx-M*2,S.shY+gy);
  for(const e of S.graves){if(!e.n)continue;const x=e.x+gx+[4,6,8][e.z],y=e.y+gy,k=(t*3+e.x*1.7)%4|0;ftR(g,'rgba(255,150,40,.10)',x-4,y-7,9,8);ftR(g,'rgba(255,170,60,.16)',x-2,y-5,5,5);ftR(g,'#c9c2b4',x,y-2,1,3);ftR(g,'#ffb21e',x,y-4-(k===1),1,2);if(e.z)ftR(g,'#ffe9b0',x,y-3,1,1)}
  if(!S.rm)for(let k=0;k<2;k++){const ox=-(t*(26+k*14))%160,oy=(t*(210+k*90))%160;for(let y=oy-160;y<H;y+=160)for(let x=ox-(k?70:0);x<W;x+=160)g.drawImage(L.rain,x|0,y|0)}
}
/* ---- the skin: iron and glass, baked once at load as small pixel images and handed to the style sheet as variables ---- */
const FI={o:'#04050a',a:'#0c1019',b:'#151b28',c:'#1f2737',d:'#2d384e',e:'#46546f',r:'#74839f',R:'#b9c3d6'};
function v2Var(name,c,k=4){const b=mk(c.width*k,c.height*k),g=b.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,b.width,b.height);document.documentElement.style.setProperty('--v2-'+name,`url(${b.toDataURL()})`);return c}
const v2Cv=(w,h,f)=>{const c=mk(w,h),g=c.getContext('2d');f((col,x,y,W=1,H=1)=>ftR(g,col,x,y,W,H),g);return c};
// a rivet: lit from the upper left
const fiRivet=(R,x,y)=>{R(FI.o,x-1,y-1,4,4);R(FI.e,x,y,2,2);R(FI.R,x,y);R(FI.b,x+1,y+1)};
// a flat bar of iron round a box: outline, bevel, body, shade, outline
function fiBar(R,x,y,w,h,t){R(FI.o,x,y,w,h);R(FI.c,x+1,y+1,w-2,h-2);R(FI.r,x+1,y+1,w-2,1);R(FI.e,x+1,y+1,1,h-2);R(FI.d,x+2,y+2,w-4,1);R(FI.a,x+1,y+h-2,w-2,1);R(FI.a,x+w-2,y+1,1,h-2);
  R(FI.a,x+t-1,y+t-1,w-t*2+2,1);R(FI.a,x+t-1,y+t-1,1,h-t*2+2);R(FI.e,x+t-1,y+h-t,w-t*2+2,1);R(FI.d,x+w-t,y+t-1,1,h-t*2+2);R(FI.o,x+t,y+t,w-t*2,h-t*2)}
function v2Skin(){const C=V2.C;
  // panel: 48 wide, 8 px of headroom for the pinnacles on the top corners. Slice 24 16 16 16
  v2Var('panel',v2Cv(48,56,(R,g)=>{const Y=8;fiBar(R,0,Y,48,48,6);R('#090d16',7,Y+7,34,34);R('#141b29',7,Y+7,34,1);R('#111725',7,Y+7,1,34);
    for(const[x,y]of[[0,Y],[34,Y],[0,Y+34],[34,Y+34]]){R(FI.o,x,y,14,14);R(FI.c,x+1,y+1,12,12);R(FI.r,x+1,y+1,12,1);R(FI.e,x+1,y+1,1,12);R(FI.a,x+1,y+12,12,1);R(FI.a,x+12,y+1,1,12);
      for(let r=-4;r<=4;r++){const w=4-Math.abs(r);R(FI.o,x+7-w-1,y+7+r,w*2+2);if(w>0){R(r<0?'#3b1322':'#6d1c38',x+7-w,y+7+r,w*2)}}R('#e0274f',x+6,y+6,2,2);R('#ff9db1',x+6,y+6)}
    for(const x of[7,41]){const w=[7,7,5,5,5,3,3,1];for(let i=0;i<8;i++){const W=w[i];R(FI.o,x-(W>>1)-1,Y-1-i,W+2);R(FI.c,x-(W>>1),Y-1-i,W);R(i>4?FI.R:FI.e,x-(W>>1),Y-1-i)}}}));
  // crest: a low gable and its cross, over the middle of a panel's top bar. (24 Dec, Jarred: it was twice this tall and pushed every window down)
  v2Var('crest',v2Cv(34,18,(R,g)=>{ftGable(g,17,6,26,11,FI.b,{o:FI.o,e:FI.r,c:FI.d,r:FI.R});R(FI.o,0,17,34,1);R(FI.o,15,0,5,7);R(FI.o,13,1,9,4);R(FI.R,16,1,2,6);R(FI.r,17,1,1,6);R(FI.R,14,2,6,2);R(FI.r,14,3,6,1);
    const m=['.ooooo.','oaacaao','oacccao','occycco','oacccao','oaacaao','.ooooo.'],K={o:FI.o,a:C.cobalt,c:C.cyan,y:'#ffe9b0'};m.forEach((r,y)=>[...r].forEach((q,x)=>{if(K[q])R(K[q],13+x+1,10+y)}))}));
  // plates: dark iron, iron lit, sunk well. Slice 7
  const plate=(face,hi,lo,rim,riv=1)=>v2Cv(24,24,R=>{R(FI.o,0,0,24,24);R(FI.o,1,0,22,24);R(rim,1,1,22,22);R(FI.a,2,22,21,1);R(FI.a,22,2,1,21);R(FI.o,2,2,20,20);R(face,3,3,18,18);R(hi,3,3,18,1);R(hi,3,4,1,16);R(lo,3,20,18,1);R(lo,20,4,1,17);if(riv)for(const[x,y]of[[4,4],[18,4],[4,18],[18,18]]){R(FI.o,x,y,2,2);R(rim,x,y)}});
  v2Var('plate',plate('#131a28','#2a3650','#0a0e17',FI.e));v2Var('chip',plate('#131a28','#2a3650','#0a0e17',FI.e,0));v2Var('chipHi',plate('#1d2740','#4b6190','#0f1524',FI.R,0));v2Var('plateHi',plate('#1d2740','#4b6190','#0f1524',FI.R));
  v2Var('well',v2Cv(16,16,R=>{R(FI.d,0,0,16,16);R(FI.a,0,0,16,1);R(FI.a,0,0,1,16);R(FI.o,1,1,14,14);R('#060910',2,2,12,12);R('#0c1220',2,13,12,1)}));
  // glass: the frame and its light and shade; the colour itself is the element's background. Slice 7
  const glass=(rim,hot)=>v2Cv(24,24,R=>{R(FI.o,0,0,24,24);R(rim,1,1,22,22);R(FI.a,2,22,21,1);R(FI.a,22,2,1,21);R(FI.o,2,2,20,20);R('#000',3,3,18,18);}),
    pane=(rim,a,b)=>{const c=glass(rim),g=c.getContext('2d');g.clearRect(3,3,18,18);const R=(k,x,y,w=1,h=1)=>ftR(g,k,x,y,w,h);R(a,3,3,18,2);R(a,3,5,2,14);R(b,3,18,18,3);R(b,19,5,2,13);R('rgba(4,5,10,.55)',5,5);R('rgba(4,5,10,.55)',4,4);R('rgba(4,5,10,.55)',3,3);R('rgba(4,5,10,.55)',18,18);R('rgba(4,5,10,.55)',19,19);R('rgba(4,5,10,.55)',20,20);R('rgba(4,5,10,.55)',20,3);R('rgba(4,5,10,.55)',19,4);R('rgba(4,5,10,.55)',18,5);R('rgba(4,5,10,.55)',3,20);R('rgba(4,5,10,.55)',4,19);R('rgba(4,5,10,.55)',5,18);return c};
  v2Var('glass',pane(FI.e,'rgba(255,255,255,.42)','rgba(20,4,10,.34)'));v2Var('glassHi',pane(FI.R,'rgba(255,255,255,.62)','rgba(20,4,10,.18)'));
  // quarries: the diamond leading that lies over any big pane
  v2Var('lead',v2Cv(16,24,R=>{for(let y=0;y<24;y++){const a=Math.round(y*8/12);for(const x of[a,16-a,a-16,32-a])if(x>=0&&x<16)R('rgba(4,5,10,.045)',x,y)}}));
  // an iron rule with rivets, tiles across
  v2Var('rule',v2Cv(24,4,R=>{R(FI.o,0,0,24,4);R(FI.e,0,1,24,1);R(FI.b,0,2,24,1);R(FI.R,11,1);R(FI.o,10,1);R(FI.o,12,1)}));
  // squad lancets: a dark empty one, and the frame that goes over the light. 9 x 16
  const lan=(rim,hole)=>v2Cv(9,16,(R,g)=>{ftLan(g,FI.o,0,0,9,16);ftLan(g,rim,1,1,7,14);ftLan(g,FI.o,2,3,5,11);if(hole)g.globalCompositeOperation='destination-out';ftLan(g,hole?'#000':'#0c111d',2,3,5,11);g.globalCompositeOperation='source-over';if(hole)R('rgba(4,5,10,.6)',4,4,1,10);else{R('#04050a',4,4,1,10)}});
  v2Var('lan',lan(FI.e,1));v2Var('lanOn',lan(FI.R,1));
  v2Var('lanX',v2Cv(9,16,(R,g)=>{ftLan(g,FI.o,0,0,9,16);ftLan(g,FI.c,1,1,7,14);ftLan(g,'#07090f',2,3,5,11);R(FI.d,4,4);R(FI.d,3,6);R(FI.d,4,7);R(FI.d,5,9);R(FI.d,4,10);R(FI.d,3,12)}));
  // menu mark: a lit pane beside the chosen line
  v2Var('mark',v2Cv(11,20,(R,g)=>{ftGlass(g,[g],2,3,7,16,C.amber,1,{fr:FI.R})}));
  // round bosses for thumbs: d across, an iron ring round a dark or a lit face
  const boss=(d,face,rim,lit)=>v2Cv(d,d,R=>{const m=(d-1)/2;for(let y=0;y<d;y++)for(let x=0;x<d;x++){const dx=x-m,dy=y-m,r=Math.hypot(dx,dy),R0=d/2;if(r>R0-.1)continue;const up=(dx+dy)<-R0*.3,dn=(dx+dy)>R0*.5;let c;
      if(r>R0-1.2)c=FI.o;else if(r>R0-2.3)c=up?rim[2]:dn?rim[0]:rim[1];else if(r>R0-4)c=up?rim[1]:dn?FI.a:rim[0];else if(r>R0-5.1)c=FI.o;else{c=face[1];if(up&&r>R0-7.2)c=face[2];if(dn&&r>R0-7.6)c=face[0]}R(c,x,y)}
    });
  const iron=[FI.b,FI.d,FI.r],hot=[FI.c,FI.e,FI.R];
  v2Var('fire',boss(40,['#c96f12','#ffae1c','#ffdc86'],hot));v2Var('fireOn',boss(40,['#ffae1c','#ffdc86','#fff3cf'],hot));
  v2Var('jump',boss(28,['#0c111c','#161e2f','#26324b'],iron));v2Var('jumpOn',boss(28,['#26324b','#3a4a6c','#5a6e98'],hot));
  v2Var('swap',boss(23,['#0c111c','#161e2f','#26324b'],iron));v2Var('stick',boss(32,['#07090f','#0b101b','#0f1625'],iron));v2Var('knob',boss(14,['#2d384e','#46546f','#74839f'],hot));
  // the weapon boss: a cut-corner iron plate; the middle is clear so the category's light shows through
  v2Var('tile',v2Cv(44,38,(R,g)=>{const oct=(c,i,k)=>{for(let y=i;y<38-i;y++){const e=Math.max(0,k-Math.min(y-i,37-i-y));R(c,i+e,y,44-(i+e)*2)}};oct(FI.o,0,6);oct(FI.d,1,6);for(let y=1;y<37;y++){const e=Math.max(0,6-Math.min(y-1,36-y));R(y<20?FI.r:FI.e,1+e,y)}R(FI.r,7,1,30);R(FI.b,7,36,30);oct(FI.b,3,5);oct(FI.o,4,5);g.globalCompositeOperation='destination-out';oct('#000',5,5);g.globalCompositeOperation='source-over';for(const[x,y]of[[8,2],[34,2],[8,34],[34,34]]){R(FI.o,x,y,2,2);R(FI.R,x,y)}}));
  // arsenal socket. 24 x 24, slice 5
  v2Var('sock',v2Cv(24,24,R=>{R(FI.o,0,0,24,24);R(FI.d,1,1,22,22);R(FI.e,1,1,22,1);R(FI.e,1,1,1,22);R(FI.a,1,22,22,1);R(FI.a,22,1,1,22);R(FI.o,2,2,20,20);R('#0b1019',3,3,18,18);R('#141c2b',3,20,18,1)}))
}
/* ---- stained-glass pictures for the reward cards. Every mod, doctrine, oath and rite has its own mark, drawn on a 25 px grid
   with no smoothing; weapons use the game's icons as cut glass ---- */
const FTG={};
function ftG(id){if(FTG[id]!==undefined)return FTG[id];const fn=FT_GLYPH[id];if(!fn)return FTG[id]=null;
  const c=mk(25,25),g=c.getContext('2d');g.fillStyle='#fff';const px=(x,y)=>g.fillRect(x|0,y|0,1,1);
  const k={e:v=>{g.globalCompositeOperation=v?'destination-out':'source-over'},B:(x,y,w,h)=>g.fillRect(x,y,w,h),
    D:(X,Y,r)=>{for(let y=0;y<25;y++)for(let x=0;x<25;x++)if(Math.hypot(x-X,y-Y)<=r+.25)px(x,y)},
    O:(X,Y,r,t,a0=-9,a1=9)=>{for(let y=0;y<25;y++)for(let x=0;x<25;x++){const d=Math.hypot(x-X,y-Y),a=Math.atan2(y-Y,x-X);if(d<=r+.25&&d>r-t+.25&&a>=a0&&a<=a1)px(x,y)}},
    L:(x0,y0,x1,y1,t=2)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2)||1;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n-(t-1)/2),Math.round(y0+(y1-y0)*i/n-(t-1)/2),t,t)},
    P:(...p)=>{for(let y=0;y<25;y++)for(let x=0;x<25;x++){let on=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if(yi>y+.5!==yj>y+.5&&x+.5<(xj-xi)*(y+.5-yi)/(yj-yi)+xi)on=!on}if(on)px(x,y)}},
    W:(y,t=2,x0=2,x1=22,a=1.5,f=.62)=>{for(let x=x0;x<=x1;x++)g.fillRect(x,Math.round(y+Math.sin(x*f)*a),1,t)}};
  fn(k);return FTG[id]=c}
const FT_GLYPH={
  heavy:k=>{k.P(12.5,1,18,9,18,20,7,20,7,9);k.B(5,21,15,3);k.e(1);k.B(7,12,11,1);k.B(11,14,3,4);k.e(0)},
  packed:k=>{k.D(12,14,8.5);k.B(9,2,7,5);k.e(1);k.B(6,13,13,2);k.B(11,8,2,12);k.e(0)},
  hot:k=>{k.P(1,9,16,9,23,12.5,16,16,1,16);k.L(1,5,9,5,2);k.L(1,19,9,19,2);k.e(1);k.B(4,12,9,1);k.e(0)},
  wide:k=>{k.D(12,12,3.4);k.O(12,12,7.5,2);k.O(12,12,12,2)},
  concuss:k=>{k.B(2,3,4,19);k.O(4,12,10,2,-1.1,1.1);k.O(4,12,15,2,-1,1);k.O(4,12,20,2,-.85,.85)},
  cluster:k=>{k.D(12,6,4);for(const[x,y]of[[4,14],[12,16],[20,14],[7,22],[17,22]])k.D(x,y,2.4)},
  plumb:k=>{k.L(12,1,12,12,2);k.B(6,1,14,2);k.P(6,12,19,12,12.5,24);},
  seeker:k=>{k.L(2,20,4,10,2);k.L(4,10,10,4,2);k.L(10,4,17,6,2);k.L(17,6,20,14,2);k.P(14,14,25,14,19.5,24)},
  galvanic:k=>{k.P(15,0,4,14,11,14,8,25,21,9,14,9,18,0)},
  cl:0,twin:k=>{k.D(7,16,5.6);k.D(18,12,5.6);k.B(6,8,3,3);k.B(17,4,3,3);k.e(1);k.B(3,15,9,1);k.B(14,11,9,1);k.e(0)},
  split:k=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;k.P(12.5+Math.cos(a)*12,12.5+Math.sin(a)*12,12.5+Math.cos(a+.42)*4.5,12.5+Math.sin(a+.42)*4.5,12.5+Math.cos(a-.42)*4.5,12.5+Math.sin(a-.42)*4.5)}k.D(12,12,3.2)},
  implode:k=>{for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=12.5;k.P(c+a*4,c+b*4,c+a*10+b*5,c+b*10+a*5,c+a*10-b*5,c+b*10-a*5);k.B(Math.round(12+a*11-(b?1:0)),Math.round(12+b*11-(a?1:0)),a?2:3,b?2:3)}k.D(12,12,1.8)},
  extra:k=>{for(const y of[3,10,17])k.P(2,y,16,y,22,y+2.5,16,y+5,2,y+5)},
  pierce:k=>{k.O(12,12,8,2);k.e(1);k.B(0,9,25,7);k.e(0);k.B(0,11,18,3);k.P(16,7,25,12.5,16,18)},
  ricochet:k=>{k.L(1,3,11,20,2);k.L(11,20,19,6,2);k.P(14,8,23,1,24,12);k.B(3,22,19,2)},
  fire:k=>{k.P(12,0,16,7,20,8,21,17,16,24,9,24,4,17,5,10,9,12);k.e(1);k.P(12.5,12,16,18,14,22,11,22,9,18);k.e(0)},
  frost:k=>{for(let i=0;i<3;i++){const a=i*Math.PI/3+Math.PI/2,c=Math.cos(a),s=Math.sin(a);k.L(12-c*11,12-s*11,12+c*11,12+s*11,2);for(const q of[-1,1])for(const w of[-1,1]){const x=12+q*c*7.5,y=12+q*s*7.5;k.L(x,y,x+q*Math.cos(a+w*.8)*4,y+q*Math.sin(a+w*.8)*4,1)}}},
  pull:k=>{let r=11.5;for(let a=0;a<15;a+=.05){r=11.5-a*.72;if(r<0)break;const x=12+Math.cos(a)*r,y=12+Math.sin(a)*r;k.B(Math.round(x),Math.round(y),2,2)}},
  hail:k=>FT_GLYPH.cluster(k),
  ram:k=>{k.B(20,1,4,23);k.P(3,8,12,8,18,12.5,12,17,3,17);k.L(14,3,17,6,2);k.L(14,22,17,19,2);k.B(0,11,3,3)},
  ride:k=>{k.D(17,4,2.6);k.P(10,8,19,8,15,16,9,16);k.L(9,14,4,17,2);k.O(6,26,8,2);k.O(6,26,12,2)},
  drop:k=>{k.P(12.5,14,4,5,9,5,9,0,16,0,16,5,21,5);k.B(2,16,21,2);k.B(5,20,15,2);k.B(9,23,7,2)},
  dfa:k=>{k.P(12.5,24,8,10,17,10);k.P(12.5,11,0,2,6,1,12.5,6,19,1,25,2)},
  martyr:k=>{for(let i=0;i<12;i++){const a=i*Math.PI/6+.26;k.L(12+Math.cos(a)*9,12+Math.sin(a)*9,12+Math.cos(a)*12,12+Math.sin(a)*12,1)}k.D(12,10,5.4);k.B(9,14,7,4);k.e(1);k.B(9,9,3,3);k.B(13,9,3,3);k.B(12,13,1,2);k.B(11,16,1,2);k.B(13,16,1,2);k.e(0)},
  undertaker:k=>{k.P(9,0,16,0,19,6,16,17,9,17,6,6);k.e(1);k.B(12,3,1,10);k.B(10,6,5,1);k.e(0);k.W(19);k.W(22.4)},
  qm:k=>{k.B(3,8,19,14);k.e(1);k.B(3,12,19,1);k.B(11,12,3,4);k.e(0);k.B(5,3,4,4);k.B(11,1,4,6);k.B(17,3,4,4)},
  hang:k=>{k.L(2,21,6,10,1);k.L(6,10,12,5,1);k.L(12,5,18,7,1);k.D(20,11,4);k.B(9,14,8,1);k.P(9,15,17,15,13,19);k.P(13,18,17,23,9,23)},
  blade:k=>{k.P(12.5,0,15,4,15,16,10,16,10,4);k.B(5,16,15,2);k.B(11,18,3,5);k.D(12,23,1.6);k.e(1);k.B(12,4,1,10);k.e(0)},
  abyss:k=>{k.D(12,4,3);k.P(8,8,17,8,14,14,11,14);k.W(15);k.W(19);k.W(23,2)},
  marksman:k=>{k.O(12,12,9,2);k.B(11,0,3,7);k.B(11,18,3,7);k.B(0,11,7,3);k.B(18,11,7,3);k.D(12,12,1.4)},
  pyre:k=>{FT_GLYPH.fire(k);k.e(1);k.B(0,21,25,4);k.e(0);k.L(3,24,21,20,2);k.L(3,20,21,24,2)},
  breach:k=>{k.B(1,3,23,21);k.e(1);k.P(6,3,20,1,16,8,20,13,15,17,18,24,7,24,9,16,5,11,9,8);k.B(1,10,5,1);k.B(1,17,6,1);k.B(19,8,5,1);k.B(17,16,7,1);k.e(0)},
  judgement:k=>{k.B(11,2,3,20);k.B(6,22,13,2);k.B(3,4,19,2);k.L(4,5,1,13,1);k.L(4,5,8,13,1);k.L(20,5,17,13,1);k.L(20,5,24,13,1);k.P(0,13,9,13,7,17,2,17);k.P(16,13,25,13,23,17,18,17)},
  rabble:k=>{for(const[x,y,s]of[[12,3,1],[4,8,.8],[20,8,.8]]){k.D(x,y,2.6*s);k.P(x-4*s,y+4,x+5*s,y+4,x+3.5*s,y+17*s,x-2.5*s,y+17*s)}},
  ruin:k=>{k.P(9,1,18,4,12,24,2,24);k.e(1);k.P(7,9,18,11,17,13,6,11);k.B(9,16,3,5);k.e(0);k.B(17,16,4,3);k.B(20,21,4,3);k.B(15,21,3,3);k.B(21,12,3,2)},
  sanctity:k=>{k.O(12,6,6,2);k.P(12.5,7,17,13,16,24,9,24,8,13);k.e(1);k.B(12,14,1,8);k.B(10,16,5,1);k.e(0)},
  rites:k=>{k.P(5,2,20,2,18,11,14,14,14,20,19,23,6,23,11,20,11,14,7,11);k.e(1);k.B(8,5,9,1);k.e(0)},
  ceramite:k=>{k.P(3,2,12.5,0,22,2,21,14,12.5,24,4,14);k.e(1);k.B(12,3,1,18);k.B(6,8,13,1);k.e(0)},
  conscript:k=>{k.P(12.5,0,19,7,15,7,15,12,10,12,10,7,6,7);k.P(6,25,6,18,9,14,16,14,19,18,19,25);k.e(1);k.B(12,16,1,7);k.B(10,18,5,1);k.e(0);k.B(1,23,5,2);k.B(19,23,5,2)},
  blast:k=>{k.D(12,14,7);FT_GLYPH.plusB(k)},plusB:k=>{k.e(1);k.B(11,9,3,11);k.B(8,12,9,3);k.e(0);k.B(11,1,3,4);k.B(3,4,3,3);k.B(19,4,3,3)},
  boots:k=>{k.P(7,1,15,1,15,13,23,17,23,21,7,21);k.B(6,22,18,2);k.e(1);k.B(7,5,8,1);k.B(7,9,8,1);k.e(0)},
  med:k=>{k.B(9,2,7,21);k.B(2,9,21,7)},relic:k=>{k.O(12,9,9,2);k.B(11,3,3,20);k.B(7,8,11,3);k.B(7,22,11,2)},
  mod:k=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;k.P(12.5+Math.cos(a-.25)*12,12.5+Math.sin(a-.25)*12,12.5+Math.cos(a+.25)*12,12.5+Math.sin(a+.25)*12,12.5+Math.cos(a+.6)*6,12.5+Math.sin(a+.6)*6,12.5+Math.cos(a-.6)*6,12.5+Math.sin(a-.6)*6)}k.D(12,12,7);k.e(1);k.D(12,12,3);k.e(0)},
  doc:k=>{k.P(12.5,0,22,12.5,12.5,25,3,12.5);k.e(1);k.D(12,12,3);k.e(0)},oath:k=>FT_GLYPH.sanctity(k),arms:k=>{k.L(3,3,21,21,3);k.L(21,3,3,21,3)},wrath:k=>FT_GLYPH.split(k)};
FT_GLYPH.widec=FT_GLYPH.wide;
// weapon icons, loaded once; a card drawn before its icon is in redraws itself
const FT_ICO={};
function ftIcon(id,then){const a=UI_ICONS_DATA[id];if(!a)return null;let r=FT_ICO[id];if(!r){r=FT_ICO[id]={im:new Image(),ok:false,w:[]};r.im.onload=()=>{r.ok=true;r.w.splice(0).forEach(f=>f())};r.im.src=UI_ICON_BASE+a.path}
  if(!r.ok){if(then)r.w.push(then);return null}return r.im}
// a mark or an icon as a hard-edged mask, s px square. Icons are trimmed to their own outline first
function ftMask(src,s){const c=mk(s,s),g=c.getContext('2d');if(src.width<=s*2&&src.width<60){g.imageSmoothingEnabled=false;g.drawImage(src,0,0,s,s);return c}
  let b=src._bb;if(!b)try{const t=mk(src.width,src.height),q=t.getContext('2d');q.drawImage(src,0,0);const p=q.getImageData(0,0,t.width,t.height).data;let x0=1e9,y0=1e9,x1=0,y1=0;for(let y=0;y<t.height;y++)for(let x=0;x<t.width;x++)if(p[(y*t.width+x)*4+3]>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}b=src._bb=[x0,y0,x1-x0+1,y1-y0+1]}catch(e){b=[0,0,src.width,src.height]}
  const k=s/Math.max(b[2],b[3]),w=b[2]*k,h=b[3]*k;g.drawImage(src,b[0],b[1],b[2],b[3],(s-w)/2,(s-h)/2,w,h);
  try{const d=g.getImageData(0,0,s,s),p=d.data;for(let i=0;i<p.length;i+=4){const on=p[i+3]>110&&p[i]>70;p[i]=p[i+1]=p[i+2]=255;p[i+3]=on?255:0}g.putImageData(d,0,0)}catch(e){}return c}
function ftTint(m,col){const c=mk(m.width,m.height),g=c.getContext('2d');g.drawImage(m,0,0);g.globalCompositeOperation='source-in';ftR(g,col,0,0,c.width,c.height);return c}
const FT_KC={oath:'#c9992f',doc:'#d9a53a',mod:'#7d8aa6',arms:'#4f74b8',wrath:'#c4203f',rites:'#2f9a5e',med:'#2f9a5e',relic:'#7c4fe0',route:'#2f9ab0'};
// oaths and doctrines each keep a glass of their own, so three side by side never look alike
const FT_IDC={blade:'#b3283f',abyss:'#1d8fa6',marksman:'#2f5bff',pyre:'#e8741a',breach:'#8a7f66',judgement:'#7c4fe0',rabble:'#b8447c',ruin:'#a8481f',sanctity:'#d9a53a',ram:'#a8481f',ride:'#e8741a',drop:'#2f5bff',dfa:'#7c4fe0',martyr:'#b3283f',undertaker:'#1d8fa6',qm:'#2f9a5e',hang:'#d9a53a'};
const FT_RC={Common:'#8f9a94',Rare:'#2f5bff',Epic:'#8b3cff',Legendary:'#ff8a1e'};
/* one lancet window, w x h art px. o: {kind,id,rar,weapon}. Ground of quarries in the card's colour, a jewelled border, the mark in
   pale glass on a dark roundel, and for mods the weapon it goes on below it */
function ftQuarry(iw,ih,cx,cy,R,col,o,qs){const c=mk(iw,ih),q=c.getContext('2d'),T=t=>ftMix('#070912',col,t),dim=T(.3),mid=T(.5),hi=T(.8),hot=ftMix(col,'#fff4d8',.5);ftLan(q,dim,0,0,iw,ih);q.globalCompositeOperation='source-atop';
  for(let y=0;y<ih;y++)for(let x=0;x<iw;x++){const a=x+y-cx-cy+qs*60,b=x-y-cx+cy+qs*60;if(a%qs===0||b%qs===0){ftR(q,'#04050a',x,y);continue}
    const i=Math.floor(a/qs),j=Math.floor(b/qs),X=(i+j-120+1)*qs/2,Y=(i-j)*qs/2,d=Math.hypot(X,Y)/R,r=v2h(i,j,3);ftR(q,r>.94?hot:d<1.7?(r>.4?hi:mid):r>.6?mid:dim,x,y)}
  if(o.rays)for(let k=0;k<12;k++){const a=k*Math.PI/6+Math.PI/12;for(let r=R;r<R*2.6;r++)ftR(q,r%5<1?'#04050a':hot,Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r),o.rays,o.rays)}
  return c}
function v2Win(o,w,h){const col=o.col||(o.rar?FT_RC[o.rar]||FT_KC.mod:(o.kind==='oath'||o.kind==='doc')&&FT_IDC[o.id]||FT_KC[o.kind]||FT_KC.mod),big=w>70,fr=big?5:3,bw=big?6:0,c=mk(w,h),g=c.getContext('2d');
  // iron surround
  ftLan(g,FI.o,0,0,w,h);ftLan(g,FI.r,1,1,w-2,h-2);ftLan(g,FI.d,2,2,w-3,h-3);ftLan(g,FI.c,2,3,w-4,h-5);if(big)ftLan(g,FI.a,3,4,w-6,h-7);ftLan(g,FI.o,fr-1,fr-1,w-fr*2+2,h-fr*2+2);
  let iw=w-fr*2,ih=h-fr*2,x0=fr,y0=fr;
  if(big){const b=mk(iw,ih),p=b.getContext('2d');ftLan(p,'#a31b36',0,0,iw,ih);p.globalCompositeOperation='source-atop';for(let y=0,k=0;y<ih;y+=8,k++){ftR(p,k%2?'#c9922a':'#a31b36',0,y,iw,8);ftR(p,k%2?'#f0c766':'#e0274f',0,y+1,iw,2);ftR(p,'#04050a',0,y+7,iw,1)}g.drawImage(b,x0,y0);
    ftLan(g,'#04050a',x0+bw-2,y0+bw-1,iw-bw*2+4,ih-bw*2+3);iw-=bw*2;ih-=bw*2;x0+=bw;y0+=bw}
  const two=o.weapon&&big&&!!ftG(o.id),cx=iw>>1,R=Math.round(iw*(big?.37:.4)),cy=two?ih-Math.round(iw*.5)-R-3:big?Math.round(ih*.5):Math.round(ih*.53);
  g.drawImage(ftQuarry(iw,ih,cx,cy,R,col,{rays:o.rar==='Legendary'||o.kind==='oath'||o.kind==='wrath'?(big?2:1):0},big?10:8),x0,y0);
  // the roundel: a ring of small panes round a dark ground
  const X=x0+cx,Y=y0+cy,rg=big?5:0,n=16,pale=ftMix('#fff4d8',col,.12),gr=ftMix('#05070d',col,.16),gr2=ftMix('#05070d',col,.3);
  for(let y=-R-2;y<=R+2;y++)for(let x=-R-2;x<=R+2;x++){const d=Math.hypot(x,y);if(d>R+1.6)continue;let k=FI.o;if(rg&&d<R&&d>R-rg){const a=(Math.atan2(y,x)/6.28318+1)*n%n,f=a-Math.floor(a);k=f*d*6.28/n<1?FI.o:(Math.floor(a)%2?ftMix(col,'#ffffff',.3):'#d9a53a')}else if(d<R-rg-(big?1.4:.6))k=(x*.6+y*.8)>R*.3?gr:gr2;ftR(g,k,X+x,Y+y)}
  // the mark (or the weapon itself), leaded round the edge
  const put=(m,cx,cy,colr,hi)=>{const s=m.width,x=Math.round(cx-s/2+.5),y=Math.round(cy-s/2+.5),k=ftTint(m,'#04050a');for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]])g.drawImage(k,x+a,y+b);g.drawImage(ftTint(m,colr),x,y);const t=ftTint(m,hi),q=t.getContext('2d');q.globalCompositeOperation='destination-out';q.drawImage(m,1,1);g.drawImage(t,x,y)};
  const mark=ftG(o.id)||(!o.weapon||big?null:null)||null,ic=o.weapon&&ftIcon(o.weapon,o.again),isW=!mark&&ic;
  if(o.blank);else if(o.relic){const rc=relIcon(o.relic,1),s=big?40:20;g.imageSmoothingEnabled=false;g.drawImage(rc,Math.round(X-s/2),Math.round(Y-s/2),s,s)}else if(isW)put(ftMask(ic,Math.round((R-rg)*(big?1.5:1.6))),X,Y,ftMix(pale,'#c9a868',.3),'#ffffff');
  else{const m=mark||ftG(o.kind)||ftG('mod');put(big?ftMask(m,50):m,X,Y,ftMix(pale,'#e2b04a',.18),'#ffffff')}
  if(two){const sy=y0+ih-Math.round(iw*.48);ftR(g,'#04050a',x0,sy,iw,2);ftR(g,ftMix('#05070d',col,.12),x0,sy+2,iw,y0+ih-sy-2);ftR(g,ftMix('#05070d',col,.34),x0,sy+2,iw,1);if(ic)put(ftMask(ic,Math.round(iw*.42)),x0+cx,sy+Math.round(iw*.24),'#d9a53a','#ffe2a0')}
  if(big){ftR(g,'#04050a',x0-1,y0+ih,iw+2,1);for(let x=x0-bw+1;x<x0+iw+bw-1;x++){const k=(x-x0+80)/8|0;ftR(g,(x-x0+80)%8===7?'#04050a':k%2?'#c9922a':'#a31b36',x,y0+ih+1,1,bw-2);ftR(g,(x-x0+80)%8===7?'#04050a':k%2?'#f0c766':'#e0274f',x,y0+ih+1)}}
  return c}
/* ---- HUD: a lancet of glass for every trooper, filled by health ---- */
function v2Lans(box,tm){const gaunt=!!(S.cfg&&S.cfg.gaunt),foe=gaunt&&GT&&tm===GT.foe;let L=troopers.filter(t=>t.team===tm&&!t.gone);
  if(foe&&L.length>8){const d=L.filter(t=>!t.alive);let n=L.length-8;L=L.filter(t=>t.alive||n--<=0||!d.includes(t))}
  const max=t=>t.gtMax||100;let key='';for(const t of L)key+=(t.alive?Math.ceil(Math.max(0,t.hp)/max(t)*11):'x')+(t===S.active&&(S.phase==='aim'||S.phase==='retreat')?'*':'')+(t.boss?'b':'')+'|';
  if(box._k===key)return;box._k=key;const N=[];
  for(const t of L){const seg=t.boss?Math.max(2,Math.min(5,Math.ceil(max(t)/100))):1,f=t.alive?Math.max(0,Math.min(1,t.hp/max(t))):0;
    for(let i=0;i<seg;i++){const e=document.createElement('i'),v=t.alive?Math.max(0,Math.min(1,f*seg-i)):0;e.className='lan'+(t.alive?'':' dead')+(t===S.active&&key.includes('*')?' on':'')+(seg>1?' seg':'')+(v>0&&v<.34&&t.alive?' low':'');if(v>0)e.style.setProperty('--h',(v<=0?0:Math.max(1,Math.round(v*11)))+'');N.push(e)}}
  box.replaceChildren(...N);const up=L.filter(t=>t.alive);box.setAttribute('aria-label',`${up.length} standing, ${Math.round(up.reduce((a,t)=>a+t.hp,0))} health`)}
// the floor's objective, under your squad. Takes the text the canvas used to draw
function v2Obj(s){let el=$('#v2obj');const box=$('#tl');if(!s){if(el)el.remove();return}if(!el||el.parentNode!==box){if(el)el.remove();el=document.createElement('div');el.id='v2obj';box.append(el);el._s=''}
  if(el._s===s)return;el._s=s;const p=s.split(' · '),low=x=>{x=x.toLowerCase();return x.replace(/^floor (\d)\/(\d)$/,'Floor $1 of $2').replace(/\bbellwarden\b/,'Bellwarden').replace(/\bprior\b/,'Prior').replace(/ hp\b/,' HP')};
  const a=low(p[0]||'').replace(/ of \d$/,''),b=p.slice(1).map((x,i)=>{x=low(x);return i?x:x[0].toUpperCase()+x.slice(1)});el.replaceChildren(Object.assign(document.createElement('b'),{textContent:[a,b[0]].filter(Boolean).join(', ')}),Object.assign(document.createElement('span'),{textContent:b.slice(1).join(', ')}))}
/* ---- reward cards: the window at the head of the card, then what it is and what it does ---- */
const v2Tall=()=>innerWidth>=760&&innerHeight>=600;
function v2Card(b,kind,rar,p){p=p||{};const FN={Mend:'med',Rally:'conscript',Ceramite:'ceramite','Field dressing':'rites'},nm=gtTxt(p.name)||'';if(!p.id&&!p.mod){const w=ARS.find(w=>nm===w.name||nm.startsWith(w.name+' ×'));p=Object.assign({},p,w?{weapon:w.id}:{glyph:FN[nm]||p.glyph});b.classList.add('same')}
  const st=p.mod&&p.id?['mortar','frag','rail'].find(s=>String(p.id).startsWith(s)):null,raw=String(p.id||''),id=st?raw.slice(st.length):raw.replace(/^(oath|doc)/,'');
  const wid=st||(/^a/.test(raw)&&WP[raw.slice(1)]?raw.slice(1):WP[raw]?raw:p.weapon||null),o={kind,id:FT_GLYPH[id]?id:p.glyph||'',rar:rar&&rar.n,weapon:wid,relic:p.relic};
  b.classList.add('v2card');if(rar)b.classList.add('r-'+rar.n.toLowerCase());b.style.setProperty('--gc',rar?FT_RC[rar.n]||'#8f9a94':FT_KC[kind]||'#7d8aa6');
  const pic=document.createElement('span');pic.className='v2pic';pic.setAttribute('aria-hidden','true');const draw=()=>{const big=v2Tall(),c=big?flowPic(o,104,innerHeight<800?132:146):flowPic(o,44,60);c.style.width=c.width*2+'px';c.style.height=c.height*2+'px';pic.replaceChildren(c)};o.again=draw;draw();b.prepend(pic);
  const k=b.querySelector('.gtk');if(k)k.textContent=(GT_KINDS[kind]||{}).n||'';b.dataset.kind=kind;b.dataset.kn=(GT_KINDS[kind]||{}).n||'';b.style.setProperty('--kc2',{oath:'#e2b04a',relic:'#b58cff',doc:'#dfcea4',mod:'#ff9a5a',arms:'#8fb3dc',wrath:'#ff6a74',rites:'#7fd6a0',med:'#7fd6a0'}[kind]||'#9aa6bd');
  if(kind==='oath'){const n=b.querySelector('.gtn'),m=/^Oath of (.*)$/.exec(n.textContent);n.classList.add('two');if(m)n.replaceChildren('Oath of',document.createElement('br'),m[1])}if(kind==='oath'||kind==='doc')b.classList.add('same')}
/* ---- the run record: best floor, wins, runs, and everyone who fell. Other modules extend the same object ---- */
function v2Run(){let o=null;try{o=JSON.parse(localStorage.getItem('gs2-run')||'null')}catch(e){}if(!o||typeof o!=='object')o={};return Object.assign({best:0,wins:0,runs:0},o,{graves:Array.isArray(o.graves)?o.graves:[]})}
function v2RunSave(o){try{if(o.graves&&o.graves.length>60)o.graves=o.graves.slice(-60);localStorage.setItem('gs2-run',JSON.stringify(o))}catch(e){}}
// called at the end of every floor. Rewrites this run's own entries each time, so a trooper conscripted back leaves no grave
function v2Over(dead,won){if(!GT||GT.test)return;try{const o=v2Run(),id=GT.v2id||(GT.v2id=Date.now()),at=GT.v2at||(GT.v2at={});for(const n of dead)at[n]=[GT.floor,Date.now()];
    if(o.cur!==id){o.cur=id;o.runs++}o.graves=o.graves.filter(g=>g.r!==id);for(const n of new Set(GT.fallen))o.graves.push({n,f:(at[n]||[GT.floor])[0],t:(at[n]||[0,Date.now()])[1],r:id});
    const clear=won&&GT.roster&&GT.roster.length,top=clear&&GT.floor>=GT_STAGES;o.best=Math.max(o.best||0,Math.min(GT_STAGES,GT.floor+(clear?1:0)));if(top&&o.won!==id){o.won=id;o.wins++}v2RunSave(o);FT.stale=true}catch(e){}}

/* ---- the title: sizing, the slow tilt down from the crown, the graves' names, the menu ---- */
const FT={cv:null,g:null,S:null,t0:0,n:0,cam:0,px:0,tx:0,last:-1e9,key:'',stale:true,first:true,w:0};
const ftCalm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function ftSize(){const cw=innerWidth,ch=innerHeight,dpr=window.devicePixelRatio||1,port=ch>cw*1.05,want=port?Math.max(cw/300,Math.min(cw/255,ch/500)):Math.max(ch/384,1.25),k=Math.max(1,Math.round(want*dpr)),W=Math.ceil(cw*dpr/k),H=Math.ceil(ch*dpr/k);return{W,H,k:k/dpr,port}}
function ftBuild(){const z=ftSize(),r=v2Run(),key=[z.W,z.H,z.k].join();if(FT.S&&key===FT.key&&!FT.stale)return;
  /* the spire has four tiers however many floors the climb has, and anybody who's been to the top has lit all of it */const tiers=r.wins?4:Math.ceil((r.best||0)*4/GT_STAGES-.001);const same=FT.S&&key===FT.key;FT.key=key;FT.stale=false;const cv=FT.cv||(FT.cv=$('#ftCv'));cv.width=z.W;cv.height=z.H;cv.style.width=z.W*z.k+'px';cv.style.height=z.H*z.k+'px';FT.g=cv.getContext('2d',{alpha:false});FT.k=z.k;
  const art=c=>{try{return typeof labArt!=='undefined'&&labArt.has(c)?labArt.get(c).frames[0].body:null}catch(e){return null}};
  FT.S=ftScene(z.W,z.H,z.port?{port:true,hz:.5,shore:Math.round(z.H*.11),ceil:Math.round(z.H*.15),hy:30,best:tiers,graves:r.graves,art,ex:1240,still:false}:{best:tiers,graves:r.graves,art,ex:1240,still:false});
  if(!same)FT.S.sh=-1;
  const G=FT.S.graves.filter(e=>e.n);cv.setAttribute('aria-label','The Spire at night, over black water.'+(G.length?' Graves on the shore: '+G.map(e=>e.n).join(', ')+'.':''));}
// one frame of the title. Returns false while the world should still draw underneath
function v2Title(now){const ov=$('#ov');if(ov.hidden)return false;if(FT.n++<3)return false;
  if(now-FT.last<29)return true;const dt=Math.min(.1,(now-FT.last)/1000);FT.last=now;
  if(!FT.S||FT.stale){ftBuild();if(!FT.t0){FT.t0=now;FT.cam=ftCalm()||FT.skip?0:1}FT.cv.classList.add('on')}
  const t=(now-FT.t0)/1000;FT.px+=(FT.tx-FT.px)*Math.min(1,dt*2);
  if(FT.cam>0){const D=CIT.pan,u=FT.skip?Math.min(1,(FT.u||0)+dt*1.4):Math.min(1,t/D);FT.u=u;FT.cam=u>=1?0:1-(u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2)}
  const top=Math.max(0,FT.S.spTop-FT.S.hz+(FT.S.port?70:46));ftDraw(FT.g,FT.S,t+40,FT.cam*top+(FT.cam?0:0),FT.px);return true}
addEventListener('resize',()=>{clearTimeout(FT.rz);FT.rz=setTimeout(()=>{if(!$('#ov').hidden)ftBuild();else FT.stale=true},160)});
// the graves: point or tap to read a name
function ftGraveAt(x,y){const S=FT.S;if(!S||FT.cam>.02)return null;x/=FT.k;y/=FT.k;let b=null,bd=1e9;for(const e of S.graves){if(!e.n)continue;const dx=Math.abs(x-e.x),dy=y-e.y;if(dx<e.w/2+3&&dy<4&&dy>-e.h-3){const d=dx-e.z*3;if(d<bd){bd=d;b=e}}}return b}
function ftTip(e){const el=$('#ftTip');if(!e){el.hidden=true;return}if(el.hidden||el.dataset.k!==e.n+e.x){el.dataset.k=e.n+e.x;el.replaceChildren(Object.assign(document.createElement('b'),{textContent:e.n}),Object.assign(document.createElement('span'),{textContent:'Fell on floor '+e.f}));el.hidden=false}
  const w=el.offsetWidth,x=Math.max(8,Math.min(innerWidth-w-8,e.x*FT.k-w/2));el.style.left=x+'px';el.style.top=(e.y-e.h-4)*FT.k-el.offsetHeight+'px'}
const ftItems=()=>[...document.querySelectorAll('#ftMenu button')].filter(b=>!b.hidden);
function ftSel(b){for(const x of document.querySelectorAll('#ftMenu button'))x.classList.toggle('sel',x===b)}
function ftModal(){return[...document.querySelectorAll('.modal')].some(m=>m.id!=='ov'&&!m.hidden)}
function v2Front(){v2Skin();const ov=$('#ov'),menu=$('#ftMenu');
  $('#goAscent').addEventListener('click',()=>{if(climbGo())return;$('#tgAsc').click()});// (27 Dec) a saved climb carries on (run.js)
  ov.addEventListener('pointermove',e=>{FT.tx=e.pointerType==='touch'?0:e.clientX/innerWidth*2-1;ftTip(e.target.closest('button,a')?null:ftGraveAt(e.clientX,e.clientY))});
  ov.addEventListener('pointerdown',e=>{FT.skip=true;ftTip(e.target.closest('button,a')?null:ftGraveAt(e.clientX,e.clientY))});
  menu.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&e.pointerType!=='touch')ftSel(b)});
  menu.addEventListener('focusin',e=>{const b=e.target.closest('button');if(b)ftSel(b)});
  // Escape closes whatever is open over the title
  addEventListener('keydown',e=>{if(e.code!=='Escape'||$('#winBig')||ov.hidden||S.phase!=='title')return;const m=[...document.querySelectorAll('.modal')].filter(q=>q.id!=='ov'&&!q.hidden).pop(),b=m&&[...m.querySelectorAll('button')].find(q=>/^(Close|Back|Cancel)$/.test(q.textContent.trim())&&q.offsetParent);if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}},true);
  addEventListener('keydown',e=>{if(ov.hidden||ftModal()||S.phase!=='title')return;const L=ftItems();if(!L.length)return;FT.skip=true;let i=L.findIndex(b=>b.classList.contains('sel'));const c=e.code;
    if(c==='ArrowDown'||c==='ArrowUp'||c==='KeyS'||c==='KeyW'){e.preventDefault();e.stopPropagation();i=(i+(c==='ArrowDown'||c==='KeyS'?1:-1)+L.length)%L.length;L[i].focus({preventScroll:true})}
    else if((c==='Enter'||c==='Space')&&!(document.activeElement&&document.activeElement.closest('#ov button'))){e.preventDefault();(L[i]||L[0]).click()}},true);
  // the result is as big as its own width allows
  const k=$('#eKick'),fit=()=>{const w=Math.min(innerWidth-28,920);k.style.fontSize=([129,86,64.5,53.75,43].find(z=>z<=Math.min(innerHeight<480?70:140,innerWidth<700?90:140,w/(Math.max(5,k.textContent.length)*.47)))||43)+'px'};new MutationObserver(fit).observe(k,{childList:true,characterData:true,subtree:true});addEventListener('resize',fit);
  ftSel($('#goAscent'));
  // the squad chips hang under the left column, whatever it holds
  const tl=$('#tl');new ResizeObserver(()=>{document.documentElement.style.setProperty('--tlh',Math.round(tl.getBoundingClientRect().bottom)+'px')}).observe(tl)}

// Trooper pennants. The active squad member gets first pick of the air above
// them. Small overlaps move up by one line, with a leader back to the owner.
function fieldNames(s){
  const taken=[];
  const active=S.active,turn=S.phase==='aim'||S.phase==='retreat';
  const many=document.getElementById('hud').classList.contains('many'),short=ch<=480;
  ctx.save();
  ctx.font=`700 ${11*s}px "Chakra Petch",monospace`;
  ctx.textAlign='center';
  for(const t of active&&troopers.includes(active)?[active,...troopers.filter(q=>q!==active)]:troopers){
    if(!t.alive||t.podded&&(S.esc||t.warden)||(t.gin!==undefined&&t.gin<1)||t.gtLift>.02||risenTag(t,s))continue;
    const hot=t===active&&turn,colour=t.risen?'#ff5a6a':TEAM[t.team].col;
    const left=(t.x-cam.x)/s,top=(t.y-cam.y-(t.bh?t.bh+12:30))/s;
    if(left<-5||left>cw+5||top>ch+24||top<-28)continue;
    const name=t.name.toUpperCase(),hp=String(t.hp);
    const nw=Math.ceil(ctx.measureText(name).width/s),hw=Math.ceil(ctx.measureText(hp).width/s);
    const w=nw+hw+18+(t.clr?12:0);
    const x=Math.round(clamp(left-w/2,3,cw-w-3));
    let y=Math.round(top-21);
    const corner=x<112||x+w>cw-112;
    const margin=Math.max(corner?(many?(coarse?134:145):coarse?62:78):4,
      Math.abs(x+w/2-cw/2)<w/2+78?(short?102:coarse?111:160):4,
      coarse&&x+w>cw-58?102:0);
    const blocked=()=>taken.some(a=>y<a.y+20&&y+20>a.y&&x<a.x+a.w+3&&x+w+3>a.x);
    let tries=0;
    while(blocked()&&tries++<3)y-=20;
    if(y<margin&&top+36/s+20<ch){
      y=Math.max(margin,Math.round(top+34/s+3));
      while(blocked()&&tries++<6)y+=20
    }
    // Keep the labels clear of the thumb pads on short landscape screens.
    if(coarse&&short&&y>ch-144&&(x<126||x+w>cw-196)&&top-24>margin)y=Math.round(top-24);
    taken.push({x,y,w});
    ctx.save();ctx.translate(cam.x+x*s,cam.y+y*s);ctx.scale(s,s);
    if(top-y>24||y>top){
      const a=clamp(Math.round(left-x),4,w-4);
      ctx.fillStyle=colour;ctx.fillRect(a,y>top?-4:17,1,4)
    }
    ctx.fillStyle=hot?'#111319':'rgba(4,5,9,.88)';ctx.fillRect(0,0,w,17);
    ctx.fillStyle=colour;ctx.fillRect(0,0,hot?3:2,17);
    if(hot){ctx.fillRect(0,0,w,1);ctx.fillRect(0,16,w,1)}
    ctx.restore();
    const X=cam.x+x*s,Y=cam.y+(y+12)*s;
    ctx.fillStyle=colour;ctx.fillText(name,X+(7+nw/2)*s,Y);
    ctx.fillStyle='#f2eee2';ctx.fillText(hp,X+(13+nw+hw/2)*s,Y);
    if(t.clr){
      const a=X+(w-8)*s;
      ctx.fillRect(a-3*s,Y-6*s,6*s,7*s);ctx.fillRect(a-2*s,Y-8*s,4*s,2*s);
      ctx.fillRect(a-s,Y-9*s,2*s,s)
    }
    if(hot){
      const a=t.x,b=cam.y+(y+(y>top?-4:22))*s;
      ctx.fillStyle=colour;ctx.beginPath();ctx.moveTo(a-4*s,b);ctx.lineTo(a+4*s,b);ctx.lineTo(a,b+(y>top?-4:4)*s);ctx.fill()
    }
  }
  ctx.restore()
}
