// Stained-glass spire window. drawSpireWindow(canvas, state, t) paints the whole window; state:
// {N, floor (current, 1-based), plan:[{type,name}], roads:[{type,reward,name}], sel, fac:'#rrggbb'}
(function(){
const LW=300,LH=470,PAD=18;
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rgb=(c,a=1)=>`rgba(${c.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(',')},${a})`;
const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
const desat=(c,t)=>{const l=lum(c);return mix(c,[l,l,l],t)};
let rnd;const seed=s=>{let x=s>>>0||1;rnd=()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}};
// ── textures, built once
let NOISE=null,SEEDY=null;
function noiseCanvas(n,oct,sd){seed(sd);const g=[];const G=33;for(let i=0;i<G*G;i++)g.push(rnd());
  const val=(x,y)=>{const xi=Math.floor(x)%32,yi=Math.floor(y)%32,xf=x-Math.floor(x),yf=y-Math.floor(y),s=t=>t*t*(3-2*t);
    const a=g[yi*G+xi],b=g[yi*G+xi+1],c=g[(yi+1)*G+xi],d=g[(yi+1)*G+xi+1];return a+(b-a)*s(xf)+(c-a)*s(yf)+(a-b-c+d)*s(xf)*s(yf)};
  const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);
  for(let y=0;y<n;y++)for(let X=0;X<n;X++){let v=0,a=.5,f=32/n*2;for(let o=0;o<oct;o++){v+=val(X*f%32,y*f%32)*a;a*=.5;f*=2}const q=Math.round(v*255),i=(y*n+X)*4;im.data[i]=im.data[i+1]=im.data[i+2]=q;im.data[i+3]=255}
  x.putImageData(im,0,0);return c}
function textures(){if(NOISE)return;NOISE=noiseCanvas(256,5,7);
  SEEDY=document.createElement('canvas');SEEDY.width=SEEDY.height=256;const x=SEEDY.getContext('2d');seed(99);x.fillStyle='#808080';x.fillRect(0,0,256,256);
  for(let i=0;i<700;i++){const r=rnd()*1.6+.3,px=rnd()*256,py=rnd()*256;x.fillStyle=rnd()<.5?'rgba(255,255,255,.55)':'rgba(0,0,0,.35)';x.beginPath();x.ellipse(px,py,r,r*(.6+rnd()*.6),rnd()*3,0,7);x.fill()}
  // a few long streaks, as in drawn cylinder glass
  for(let i=0;i<60;i++){x.strokeStyle=`rgba(255,255,255,${.05+rnd()*.08})`;x.lineWidth=.6+rnd();const y0=rnd()*256;x.beginPath();x.moveTo(0,y0);x.bezierCurveTo(80,y0+rnd()*10-5,170,y0+rnd()*10-5,256,y0+rnd()*8-4);x.stroke()}}
// ── geometry (logical units)
const WX0=40,WX1=260,SPR=176,WY1=452,TIP=26,CX=150;
function archPath(c,inset=0){const x0=WX0+inset,x1=WX1-inset,w=x1-x0,r=w*.86,yS=SPR,yB=WY1-inset;
  // pointed arch: two arcs, each centred on the opposite side of the spring line, radius r
  const h=Math.sqrt(r*r-(r-w/2)*(r-w/2)),phi=Math.atan2(h,r-w/2);c.beginPath();c.moveTo(x0,yB);c.lineTo(x0,yS);
  c.arc(x0+r,yS,r,Math.PI,Math.PI+phi,false);c.arc(x1-r,yS,r,-phi,0,false);c.lineTo(x1,yB);c.closePath()}
const tierY=(f,N)=>f>=N?100:418-(f-1)*((418-216)/Math.max(1,N-2));
// ── glass
let PIX=0;// pixel mode: flat two-tone glass, hard lead; set per draw
function pane(c,path,col,lit,cx,cy,r,k){
  if(PIX){const base=mix(desat(col,(1-lit)*.6),[8,9,14],(1-lit)*.72),hi=mix(base,[255,248,228],.22+.18*lit),u=PIX;
    c.save();path();c.clip();c.fillStyle=rgb(hi);c.fillRect(cx-r*2,cy-r*2,r*4,r*4);c.translate(u*1.2,u*1.2);path();c.fillStyle=rgb(base);c.fill();
    c.translate(u*1.4,u*1.4);path();c.fillStyle=rgb(mix(base,[0,0,0],.28));c.globalAlpha=lit>.6?.0:.0;c.fill();c.restore();return}
  c.save();path();c.clip();
  const base=mix(desat(col,(1-lit)*.6),[8,9,14],(1-lit)*.72);
  c.fillStyle=rgb(base);c.fillRect(cx-r*2,cy-r*2,r*4,r*4);
  // thinner in the middle: light comes through brighter there
  const g=c.createRadialGradient(cx-r*.25,cy-r*.3,0,cx,cy,r*1.25);g.addColorStop(0,rgb(mix(base,[255,250,235],.28*lit+.04),.85));g.addColorStop(.55,rgb(base,0));g.addColorStop(1,rgb(mix(base,[0,0,0],.45),.6));
  c.fillStyle=g;c.fillRect(cx-r*2,cy-r*2,r*4,r*4);
  c.globalCompositeOperation='overlay';c.globalAlpha=.55;c.fillStyle=c.createPattern(NOISE,'repeat');c.translate(cx*.37,cy*.53);c.fillRect(-r*3-cx*.37,-r*3-cy*.53,r*6+cx,r*6+cy);c.setTransform(1,0,0,1,0,0);
  c.restore();
  c.save();path();c.clip();c.globalCompositeOperation='overlay';c.globalAlpha=.45;c.fillStyle=c.createPattern(SEEDY,'repeat');c.fillRect(cx-r*2,cy-r*2,r*4,r*4);c.restore()}
function came(c,path,w,k){if(PIX){c.save();path();c.lineJoin='miter';c.strokeStyle='#0b0b0e';c.lineWidth=Math.max(PIX,w*.6);c.stroke();c.restore();return}c.save();path();c.lineJoin='round';c.lineCap='round';c.strokeStyle='#0c0d10';c.lineWidth=w;c.stroke();
  c.strokeStyle='rgba(120,124,132,.55)';c.lineWidth=w*.22;c.translate(-w*.14,-w*.18);c.stroke();c.restore()}
// grisaille: brown-black glass paint, slightly rough
function paint(c,fn,w,lit){c.save();c.strokeStyle=`rgba(28,18,12,${.78+.15*(1-lit)})`;c.fillStyle=c.strokeStyle;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';fn(c);c.restore()}
const SYM={
  purge:(c,x,y,r)=>{for(const s of[-1,1]){c.beginPath();c.moveTo(x-r*.62*s,y-r*.62);c.lineTo(x+r*.5*s,y+r*.5);c.stroke();c.beginPath();c.moveTo(x+r*.3*s,y+r*.62);c.lineTo(x+r*.62*s,y+r*.3);c.stroke()}},
  hunt:(c,x,y,r)=>{c.beginPath();c.arc(x,y+r*.12,r*.32,0,7);c.stroke();c.beginPath();c.ellipse(x,y-r*.42,r*.42,r*.13,0,0,7);c.stroke();c.beginPath();c.moveTo(x-r*.42,y+r*.72);c.quadraticCurveTo(x,y+r*.3,x+r*.42,y+r*.72);c.stroke()},
  tide:(c,x,y,r)=>{for(let i=-1;i<=1;i++){c.beginPath();for(let u=-1;u<=1.001;u+=.1){const px=x+u*r*.68,py=y+i*r*.34+Math.sin(u*Math.PI*1.5)*r*.11;u<-.99?c.moveTo(px,py):c.lineTo(px,py)}c.stroke()}},
  boss:(c,x,y,r)=>{c.beginPath();c.moveTo(x-r*.55,y+r*.45);c.quadraticCurveTo(x-r*.45,y-r*.55,x,y-r*.6);c.quadraticCurveTo(x+r*.45,y-r*.55,x+r*.55,y+r*.45);c.closePath();c.stroke();c.beginPath();c.moveTo(x-r*.7,y+r*.45);c.lineTo(x+r*.7,y+r*.45);c.stroke();c.beginPath();c.arc(x,y+r*.62,r*.12,0,7);c.fill();c.beginPath();c.moveTo(x,y-r*.6);c.lineTo(x,y-r*.78);c.stroke()},
  doc:(c,x,y,r)=>{c.beginPath();c.moveTo(x,y-r*.7);c.lineTo(x+r*.5,y);c.lineTo(x,y+r*.7);c.lineTo(x-r*.5,y);c.closePath();c.stroke();c.beginPath();c.arc(x,y,r*.14,0,7);c.fill()},
  mod:(c,x,y,r)=>{c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;c.lineTo(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62)}c.closePath();c.stroke();c.beginPath();c.arc(x,y,r*.26,0,7);c.stroke()},
  arms:(c,x,y,r)=>{for(const s of[-1,1]){c.beginPath();c.moveTo(x-r*.6*s,y-r*.6);c.lineTo(x+r*.6*s,y+r*.6);c.stroke()}},
  rites:(c,x,y,r)=>{c.beginPath();c.moveTo(x,y-r*.65);c.lineTo(x,y+r*.65);c.moveTo(x-r*.42,y-r*.18);c.lineTo(x+r*.42,y-r*.18);c.stroke()}};
const FIGHT={purge:[178,24,40],hunt:[214,150,32],tide:[30,92,190],boss:[170,14,28]};
const REWARD={doc:[226,184,60],mod:[214,96,36],arms:[120,150,196],rites:[110,190,70]};
const QUARRY=[[150,170,150],[170,176,150],[140,160,168],[176,170,140],[160,168,160]];
function medallion(c,x,y,r,type,lit,k,opts={}){const col=FIGHT[type]||[160,160,160];
  // border ring: alternating segments of a contrasting glass
  const ringCol=type==='tide'?[196,160,60]:type==='hunt'?[40,70,150]:[40,90,150];const n=10,ri=r*.74;
  for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,cc=i%2?ringCol:mix(ringCol,[230,220,190],.35);
    pane(c,()=>{c.beginPath();c.arc(x,y,r,a0,a1);c.arc(x,y,ri,a1,a0,true);c.closePath()},cc,lit,x+Math.cos((a0+a1)/2)*r*.87,y+Math.sin((a0+a1)/2)*r*.87,r*.3,k)}
  pane(c,()=>{c.beginPath();c.arc(x,y,ri,0,7)},col,lit,x,y,ri,k);
  paint(c,cc=>SYM[type](cc,x,y,ri),Math.max(1.2,ri*.13),lit);
  came(c,()=>{c.beginPath();c.arc(x,y,r,0,7)},2.6,k);came(c,()=>{c.beginPath();c.arc(x,y,ri,0,7)},2,k);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;came(c,()=>{c.beginPath();c.moveTo(x+Math.cos(a)*ri,y+Math.sin(a)*ri);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)},1.6,k)}}
function quatrefoil(c,x,y,r,rew,lit,k){const col=REWARD[rew]||[200,200,200],path=()=>{c.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2;c.moveTo(x+Math.cos(a)*r*.5+r*.5,y+Math.sin(a)*r*.5);c.arc(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.5,0,7)}};
  pane(c,path,col,lit,x,y,r,k);paint(c,cc=>SYM[rew]&&SYM[rew](cc,x,y,r*.85),Math.max(1,r*.12),lit);came(c,path,2,k)}
function rose(c,x,y,r,lit,k,sel){const col=FIGHT.boss;
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,px=x+Math.cos(a)*r*.68,py=y+Math.sin(a)*r*.68,pr=r*.32;
    pane(c,()=>{c.beginPath();c.arc(px,py,pr,0,7)},i%2?[150,20,40]:[200,120,30],lit,px,py,pr,k);paint(c,cc=>{cc.beginPath();cc.arc(px,py,pr*.45,0,7);cc.stroke()},1,lit);
    came(c,()=>{c.beginPath();c.arc(px,py,pr,0,7)},2,k)}
  medallion(c,x,y,r*.4,'boss',lit,k)}
// ── the whole window
function drawSpireWindow(cv,st,t){textures();PIX=st.pixel?(LW+PAD*2)/st.pixel:0;const c=cv.getContext('2d'),k=cv.width/(LW+PAD*2);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
  c.setTransform(k,0,0,k,PAD*k,PAD*k);
  const N=st.N,F=st.floor,fac=hex(st.fac||'#ff2e88'),next=F+1,litTo=tierY(F,N)-30,waterY=F>1?tierY(F,N)+42:WY1+4;
  const litAt=y=>y>litTo+40?1:y>litTo-40?.3+.7*(y-(litTo-40))/80:.3;
  // stone surround
  c.save();archPath(c,-16);const sg=c.createLinearGradient(0,0,LW,LH);sg.addColorStop(0,'#2a2a30');sg.addColorStop(1,'#16161b');c.fillStyle=sg;c.fill();
  if(!PIX){c.globalCompositeOperation='overlay';c.globalAlpha=.5;c.fillStyle=c.createPattern(NOISE,'repeat');c.fill()}c.restore();
  c.save();archPath(c,-16);c.strokeStyle='rgba(200,196,186,.18)';c.lineWidth=1.2;c.stroke();archPath(c,-6);c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=3;c.stroke();c.restore();
  // voussoir joints on the arch and courses down the jambs
  c.save();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.9;for(let y=SPR+22;y<WY1;y+=26){c.beginPath();c.moveTo(WX0-16,y);c.lineTo(WX0-6,y);c.moveTo(WX1+6,y);c.lineTo(WX1+16,y);c.stroke()}c.restore();
  // glazing
  c.save();archPath(c);c.clip();c.fillStyle='#06070a';c.fillRect(0,0,LW,LH);
  // the ground: a Chartres-blue mosaic of irregular pieces, a ruby or violet one here and there
  seed(1234);const q=15,cols=Math.ceil((WX1-WX0)/q)+2,rows=Math.ceil(LH/q)+2,P=[];
  for(let j=0;j<=rows;j++){P[j]=[];for(let i=0;i<=cols;i++)P[j][i]=[WX0-q+i*q+(rnd()-.5)*q*.7,-q+j*q+(rnd()-.5)*q*.7]}
  const BLUES=[[22,46,138],[30,62,160],[18,36,110],[40,74,170],[26,52,128]],ACC=[[150,22,36],[110,30,110],[150,22,36]],pieces=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=P[j][i],b=P[j][i+1],cc=P[j+1][i+1],d=P[j+1][i],tri=rnd()<.5;
    const quads=tri?[[a,b,cc],[a,cc,d]]:[[a,b,cc,d]];for(const pts of quads){const r=rnd(),col=r<.05?ACC[Math.floor(rnd()*ACC.length)]:BLUES[Math.floor(rnd()*BLUES.length)];pieces.push({pts,col})}}
  for(const pc of pieces){const cx=pc.pts.reduce((s,p)=>s+p[0],0)/pc.pts.length,cy=pc.pts.reduce((s,p)=>s+p[1],0)/pc.pts.length,path=()=>{c.beginPath();pc.pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};
    pane(c,path,pc.col,litAt(cy),cx,cy,q*.75,k);pc.path=path}
  for(const pc of pieces)came(c,pc.path,1.4,k);
  // a jewelled border band just inside the stone: ruby and gold pieces, with pearls of white glass
  {const bw=9;c.save();archPath(c);archPath(c,bw);c.restore();
    const steps=120;let prev=null;const pts=[];c.save();const tmp=document.createElement('canvas').getContext('2d');
    // sample the arch outline by walking a path approximation
    const outline=[];const w=WX1-WX0,r=w*.86,h=Math.sqrt(r*r-(r-w/2)*(r-w/2)),phi=Math.atan2(h,r-w/2),ins=bw/2;
    for(let y=WY1;y>=SPR;y-=6)outline.push([WX0+ins,y]);
    for(let u=0;u<=1;u+=1/30){const a=Math.PI+phi*u;outline.push([WX0+r+Math.cos(a)*(r-ins),SPR+Math.sin(a)*(r-ins)])}
    for(let u=1;u>=0;u-=1/30){const a=-phi*u;outline.push([WX1-r+Math.cos(a)*(r-ins),SPR+Math.sin(a)*(r-ins)])}
    for(let y=SPR;y<=WY1;y+=6)outline.push([WX1-ins,y]);
    for(let i=0;i<outline.length-1;i++){const[x0,y0]=outline[i],[x1,y1]=outline[i+1],dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L*bw/2,ny=dx/L*bw/2;
      const path=()=>{c.beginPath();c.moveTo(x0+nx,y0+ny);c.lineTo(x1+nx,y1+ny);c.lineTo(x1-nx,y1-ny);c.lineTo(x0-nx,y0-ny);c.closePath()},col=i%2?[160,20,34]:[200,150,40];
      pane(c,path,col,litAt((y0+y1)/2),(x0+x1)/2,(y0+y1)/2,bw,k);came(c,path,1.2,k);
      if(i%4===0){const path2=()=>{c.beginPath();c.arc(x0,y0,2.1,0,7)};pane(c,path2,[230,226,210],litAt(y0),x0,y0,2.2,k);came(c,path2,1,k)}}
    c.restore()}
  // the path you've climbed: a ribbon of your faction's glass up the centre, and the forks ahead in clear glass
  const ribbon=(x0,y0,x1,y1,col,l,w=9)=>{const path=()=>{c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(x0,(y0+y1)/2,x1,(y0+y1)/2,x1,y1)};
    c.save();path();c.strokeStyle='#0c0d10';c.lineWidth=w+3;c.stroke();c.strokeStyle=rgb(mix(desat(col,(1-l)*.6),[8,9,14],(1-l)*.7));c.lineWidth=w;c.stroke();
    if(!PIX){c.globalCompositeOperation='overlay';c.globalAlpha=.5;c.strokeStyle=c.createPattern(NOISE,'repeat');c.stroke()}c.restore()};
  for(let f=2;f<=F;f++)ribbon(CX,tierY(f-1,N),CX,tierY(f,N),fac,1);
  const xs=st.roads.length>1?[96,204]:[CX],ny=tierY(next,N);
  if(next<=N)st.roads.forEach((r,i)=>ribbon(CX,tierY(F,N),xs[i],ny+(next>=N?40:30),[226,178,60],st.sel===i?1.1:.7,st.sel===i?8:6));
  // floors still above: dark glass, nothing known yet
  for(let f=next+1;f<N;f++){const y=tierY(f,N),path=()=>{c.beginPath();c.arc(CX,y,18,0,7)};pane(c,path,[60,60,90],.3,CX,y,18,k);
    paint(c,cc=>{cc.font='bold 16px serif';cc.textAlign='center';cc.textBaseline='middle';cc.fillText('?',CX,y+1)},1,.3);came(c,path,2.4,k)}
  // water glass at the bottom: the sump has risen over the floors you've left
  if(F>1){seed(77);for(let i=0;i<4;i++){const y0=waterY+i*((WY1-waterY)/4),y1=waterY+(i+1)*((WY1-waterY)/4),l=1-i*.12;
      const path=()=>{c.beginPath();c.moveTo(WX0-2,y0);for(let x=WX0;x<=WX1+2;x+=10)c.lineTo(x,y0+Math.sin(x*.07+i*1.7)*3.2);c.lineTo(WX1+2,y1+4);c.lineTo(WX0-2,y1+4);c.closePath()};
      pane(c,path,mix([24,128,140],[8,30,62],i/3),l*.9,CX,(y0+y1)/2,(WX1-WX0)/2,k);came(c,path,2,k);
      for(let x=WX0+14+i*9;x<WX1;x+=46)came(c,()=>{c.beginPath();c.moveTo(x,y0+6);c.quadraticCurveTo(x+8,y0+2,x+16,y0+7)},1.2,k)}}
  // floors behind you: medallions of the fights you won, lit
  for(let f=1;f<=F&&f<N;f++){const L=st.plan[f-1]||{type:'purge'},y=tierY(f,N);medallion(c,CX,y,22,L.type,f>=F||y<waterY?1:.7,k)}
  // the choice ahead
  if(next<N)st.roads.forEach((r,i)=>{const x=xs[i],l=st.sel===i?1.15:st.sel==null?.85:.55;medallion(c,x,ny,27,r.type,l,k);if(r.reward){ribbon(x,ny+27,x,ny+44,[226,178,60],l,4);quatrefoil(c,x,ny+56,15,r.reward,l,k)}});
  // the rose: the Bellwarden waits at the top
  rose(c,CX,tierY(N,N),46,next>=N?(st.sel!=null?1.1:.85):.38,k);
  c.restore();
  // mullion edge and the frame's inner bevel over the glass
  c.save();archPath(c);c.strokeStyle='#0a0a0d';c.lineWidth=5;c.stroke();archPath(c,-2.5);c.strokeStyle='rgba(210,204,190,.22)';c.lineWidth=1;c.stroke();c.restore();
  return{k,xs,ny,next,rose:{x:CX,y:tierY(N,N),r:46}}}
// light: lit glass glowing outward. Built at low res and scaled up (portable blur).
function glowFrom(cv){const s=document.createElement('canvas'),w=Math.max(8,cv.width>>3),h=Math.max(8,cv.height>>3);s.width=w;s.height=h;const x=s.getContext('2d');
  x.imageSmoothingEnabled=true;x.drawImage(cv,0,0,w,h);const s2=document.createElement('canvas');s2.width=w>>1;s2.height=h>>1;s2.getContext('2d').drawImage(s,0,0,s2.width,s2.height);
  x.clearRect(0,0,w,h);x.drawImage(s2,0,0,w,h);return s}
window.SpireWindow={draw:drawSpireWindow,glow:glowFrom,tierY,LW,LH,PAD,CX};
})();
