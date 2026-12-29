/* ==== GRIMSPIRE 2.0 nave: a whole battle inside a drowned cathedral ====
   The Ascent forces it with GEN_TPL='nave'; an ordinary battle rolls it by seed (NVC.chance), or #nave in the address forces it.
   Sim: naveGen (terrain, once), S.nave (chandeliers, plain JSON), naveUpdate, naveCarve's chain check, naveDrop, naveSpawn, tplSpot's
   nave roles. Everything else here is drawing: it keeps its own state in NAVE, its own random numbers, and never touches the sim.
   Bones are laid out with the altar on the right and mirrored at the end. Units are world px; art is two texels to the px, like the kit. */
const NVC={chance:.15,bay:164,floor:740,gal:597,ledge:441,sill:548,spring:300,rise:122,roof:128,shell:46,
  drop:{dmg:42,reach:32,shove:170,g:620,fires:3},      // a chandelier landing on someone
  light:{glass:.03,moon:.5,pool:2.1,wash:.8,sat:1.5,glow:.36,slope:.448,fade:.9945}};// the baked shafts
const NAVE={wall:null,win:[],shards:[],lm:null,lmVer:0,lmDirty:true,lmBand:null,prog:null,tex:null};
const NVY=112;// the back wall's canvas starts here
function naveOn(){return!!(NS.tpl&&NS.tpl.kind==='nave')}
function naveWant(){if(GEN_TPL)return GEN_TPL==='nave';const c=S.cfg;if(!c||c.map&&c.map!=='any'||c.gaunt||c.train||NS.drowned||NS.labTestOn||/(^#|&)bldtest\b/.test(location.hash))return false;
  return S.mode!=='online'&&/(^#|&)nave\b/.test(location.hash)||hrand((S.seed^0x6e617665)|0)()<NVC.chance}

/* ---- stained glass, drawn as pixel art: shapes go down as regions, lead runs wherever two regions meet, every pane is one flat tone.
   Two texels to a world pixel, the same density as the kit. ---- */
const NVG={// four flat tones a colour, dark to light
  ruby:['#4a0a18','#8f1029','#cf1f40','#ff5468'],cobalt:['#0f1b5c','#1b379f','#2d5ce6','#6fa0ff'],cyan:['#0a424e','#12808f','#28c4d2','#97f3ff'],amber:['#5e3206','#ad660b','#ee9f1c','#ffd873'],
  viridian:['#06352a','#0c6547','#1ba372','#6fe3ab'],violet:['#26124a','#46278c','#7147d2','#ae8cff'],opal:['#5f697d','#98a4b8','#cfd9e6','#ffffff'],bone:['#6b4d33','#ab8259','#dfba8a','#ffeccb'],
  wine:['#380a24','#6a1040','#a31a62','#e0508f'],night:['#0a1030','#131f52','#1f327c','#3a55b4'],gold:['#4d360c','#8a6415','#cf9a2a','#f4cf6a'],moss:['#1c2c10','#36521a','#5f8a2c','#a3cc5c']};
const NVGK=Object.keys(NVG),nvK=n=>NVGK.indexOf(n)+1;
function nvGlass(w,h){return{w,h,r:new Uint8Array(w*h),l:new Uint8Array(w*h)}}// r: colour of each texel (0 none), l: lead
function nvPoly(q,pts,k,lead){const{w,h,r,l}=q;let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  y0=Math.max(0,Math.floor(y0));y1=Math.min(h-1,Math.ceil(y1));const n=pts.length;
  for(let y=y0;y<=y1;y++){const c=y+.5,xs=[];for(let i=0,j=n-1;i<n;j=i++){const a=pts[i],b=pts[j];if(a[1]>c!==b[1]>c)xs.push(a[0]+(c-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
    xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil(xs[i]-.5));x<Math.min(w,xs[i+1]-.5);x++){r[y*w+x]=k;l[y*w+x]=0}}
  if(lead!==0)for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];nvLine(q,a[0],a[1],b[0],b[1],lead||2)}}
function nvEll(q,cx,cy,rx,ry,k,lead){const{w,h,r,l}=q,t=(lead===undefined?2:lead);for(let y=Math.max(0,Math.floor(cy-ry-t));y<=Math.min(h-1,cy+ry+t);y++)for(let x=Math.max(0,Math.floor(cx-rx-t));x<=Math.min(w-1,cx+rx+t);x++){
    const dx=x+.5-cx,dy=y+.5-cy,e=(dx*dx)/(rx*rx)+(dy*dy)/(ry*ry);if(e<=1){r[y*w+x]=k;l[y*w+x]=0}else if(t&&dx*dx/((rx+t)*(rx+t))+dy*dy/((ry+t)*(ry+t))<=1)l[y*w+x]=1}}
function nvLine(q,x0,y0,x1,y1,t=2,only){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))),{w,h,r,l}=q,o=t>>1;
  for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n)-o,y=Math.round(y0+(y1-y0)*i/n)-o;for(let b=0;b<t;b++)for(let a=0;a<t;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<w&&Y<h&&(!only||only.includes(r[Y*w+X])))l[Y*w+X]=1}}}
// a pointed arch: signed distance to its edge, in texels (negative inside). a: half span, rise above the spring line ys
function nvArch(cx,ys,a,rise){const R=(a*a+rise*rise)/(2*a),c=R-a;return(x,y)=>{const u=Math.abs(x+.5-cx);if(y>=ys)return u-a;const v=y+.5-ys;return Math.sqrt((u+c)*(u+c)+v*v)-R}}
/* the glass inside one lancet, 232 x 464 texels. kind: 'saint' or 'roundels'. Regions first, lead after */
const NVW={w:232,h:464,cx:116,a:92,ys:140,rise:128,sill:450};
function nvWindow(o,R){const{w,h,cx,a,ys,rise,sill}=NVW,q=nvGlass(w,h),A=nvArch(cx,ys,a,rise),pick=v=>v[R()*v.length|0],P=(pts,k,l)=>nvPoly(q,pts,nvK(k),l),E=(x,y,rx,ry,k,l)=>nvEll(q,x,y,rx,ry,nvK(k),l),M=pts=>pts.map(([x,y])=>[2*cx-x,y]),both=(pts,k,l)=>{P(pts,k,l);P(M(pts),k,l)},
    [bg,bg2]=o.bg,L=(x0,y0,x1,y1,t,only)=>nvLine(q,x0,y0,x1,y1,t,only&&only.map(nvK));
  // field: a diamond quarry ground in two close tones of one colour
  for(let y=0;y<sill;y++)for(let x=0;x<w;x++){const i=y*w+x,u=x-cx+600,v=y+600,d=30,p=Math.floor((u+v)/d),s=Math.floor((u-v+1200)/d);q.r[i]=nvK((p+s)%2?bg:bg2);if((u+v)%d<2||(u-v+1200)%d<2)q.l[i]=1}
  if(o.kind==='saint'){const C=o.c,yH=122;// C: robe, mantle, hood, halo
    // canopy: a gilded gable over the head
    both([[cx,18],[cx+74,104],[cx+74,120],[cx+58,120],[cx,54]],'gold');both([[cx+58,120],[cx+76,120],[cx+76,sill-52],[cx+66,sill-52],[cx+66,132]],'gold');
    for(let y=140;y<sill-60;y+=32)for(const s of[-1,1])L(cx+s*66,y,cx+s*77,y,2);E(cx,44,9,9,'ruby');
    // wings, for angels
    if(o.wing){both([[cx+18,176],[cx+44,128],[cx+66,112],[cx+72,170],[cx+66,300],[cx+44,250],[cx+30,210]],o.wing);for(let k=0;k<5;k++)for(const s of[-1,1])L(cx+s*(28+k*4),150+k*30,cx+s*72,140+k*36,2,[o.wing]);both([[cx+20,170],[cx+44,130],[cx+64,116],[cx+58,150],[cx+30,186]],'opal')}
    // mantle, robe, folds
    both([[cx,156],[cx+22,158],[cx+46,178],[cx+54,232],[cx+60,sill-58],[cx,sill-58]],C[1]);
    P([[cx-15,166],[cx+15,166],[cx+22,240],[cx+34,sill-58],[cx-34,sill-58],[cx-22,240]],C[0]);
    for(const s of[-1,1]){L(cx+s*30,196,cx+s*48,sill-58,2,[C[1]]);L(cx+s*20,236,cx+s*56,252,2,[C[1]]);L(cx+s*26,318,cx+s*60,322,2,[C[1]])}
    L(cx-4,250,cx-12,sill-58,2,[C[0]]);L(cx+6,250,cx+14,sill-58,2,[C[0]]);P([[cx-20,238],[cx+20,238],[cx+21,250],[cx-21,250]],'gold');P([[cx-14,166],[cx+14,166],[cx+9,184],[cx-9,184]],'gold');
    L(cx-30,330,cx+30,330,2,[C[0]]);
    // halo: a wheel of rays round the head
    E(cx,yH,43,43,C[3],3);for(let k=0;k<12;k++){const t=k/12*6.2832+.26;L(cx+Math.cos(t)*24,yH+Math.sin(t)*24,cx+Math.cos(t)*43,yH+Math.sin(t)*43,2,[C[3]])}E(cx,yH,29,29,o.halo2||'opal',2);
    // hood and face
    P([[cx,yH-32],[cx+15,yH-24],[cx+23,yH-4],[cx+22,yH+20],[cx+30,yH+44],[cx-30,yH+44],[cx-22,yH+20],[cx-23,yH-4],[cx-15,yH-24]],C[2],3);
    if(o.skull){E(cx,yH+2,13,15,'opal',2);P([[cx-8,yH+12],[cx+8,yH+12],[cx+6,yH+23],[cx-6,yH+23]],'opal',0);P([[cx-10,yH-2],[cx-2,yH],[cx-3,yH+7],[cx-9,yH+7]],'night',0);P([[cx+10,yH-2],[cx+2,yH],[cx+3,yH+7],[cx+9,yH+7]],'night',0);L(cx,yH+9,cx,yH+13,2);for(const d of[-3,1,5])L(cx+d-1,yH+18,cx+d-1,yH+23,1)}
    else{E(cx,yH+3,13,17,'bone',2);L(cx-9,yH,cx-3,yH+1,2);L(cx+3,yH+1,cx+9,yH,2);L(cx,yH+1,cx,yH+9,1);L(cx-3,yH+13,cx+3,yH+13,1);if(o.beard)P([[cx-12,yH+10],[cx,yH+14],[cx+12,yH+10],[cx+7,yH+30],[cx,yH+36],[cx-7,yH+30]],'opal',2)}
    // what they carry
    const hand=(x,y)=>E(x,y,7,6,'bone',2);
    if(o.hold==='sword'){P([[cx-5,204],[cx+5,204],[cx+5,372],[cx,388],[cx-5,372]],'opal');L(cx,214,cx,380,1);P([[cx-26,196],[cx+26,196],[cx+26,205],[cx-26,205]],'amber');P([[cx-4,172],[cx+4,172],[cx+4,196],[cx-4,196]],'ruby');E(cx,168,6,6,'amber');hand(cx-9,188);hand(cx+9,182)}
    else if(o.hold==='book'){P([[cx-26,196],[cx+26,190],[cx+28,234],[cx-24,240]],'amber',3);P([[cx-19,202],[cx+20,197],[cx+21,227],[cx-18,232]],'ruby');L(cx,200,cx+1,231,2);L(cx-19,217,cx+21,212,2);hand(cx-26,222);hand(cx+27,216)}
    else if(o.hold==='lantern'){P([[cx+40,150],[cx+44,150],[cx+48,sill-58],[cx+43,sill-58]],'gold');P([[cx+24,150],[cx+62,150],[cx+56,136],[cx+30,136]],'gold');P([[cx+28,152],[cx+58,152],[cx+58,190],[cx+28,190]],'amber',3);E(cx+43,172,8,12,'opal',2);hand(cx+42,212);hand(cx-10,214)}
    else if(o.hold==='spire'){P([[cx-22,236],[cx+22,236],[cx+22,206],[cx+8,206],[cx+8,194],[cx,166],[cx-8,194],[cx-8,206],[cx-22,206]],'opal',3);P([[cx-5,236],[cx+5,236],[cx+5,218],[cx,210],[cx-5,218]],'cobalt');L(cx-14,214,cx-14,228,2);L(cx+14,214,cx+14,228,2);hand(cx-24,238);hand(cx+24,238)}
    else if(o.hold==='key'){P([[cx-3,196],[cx+3,196],[cx+3,290],[cx-3,290]],'amber');P([[cx+3,272],[cx+16,272],[cx+16,280],[cx+9,280],[cx+9,284],[cx+16,284],[cx+16,290],[cx+3,290]],'amber');E(cx,184,14,14,'amber');E(cx,184,6,6,C[0]);hand(cx-6,204);hand(cx+7,210)}
    else{E(cx,218,12,10,'bone',2);L(cx,208,cx,228,2)}
    // a plinth and the flood below it
    P([[cx-64,sill-58],[cx+64,sill-58],[cx+64,sill-48],[cx-64,sill-48]],'gold');for(let k=-3;k<=3;k++)L(cx+k*18,sill-58,cx+k*18,sill-48,2);
    P([[0,sill-46],[w,sill-46],[w,sill],[0,sill]],'night',2);
    for(let r=0;r<3;r++)for(let k=-5;k<6;k++){const x=cx+k*36+(r%2)*18,y=sill-34+r*14;P([[x-18,y+8],[x-6,y-6],[x+8,y-8],[x+4,y],[x+18,y+8],[x+18,y+14],[x-18,y+14]],r===1?'cyan':r?'cobalt':'viridian',2)}
  }else{// roundels: three great wheels up the light, one sign in each
    const rr=56,cy=[118,236,354],sg=o.signs;
    for(let k=0;k<3;k++){const y=cy[k],c1=o.c[k%o.c.length],c2=o.c[(k+1)%o.c.length];
      E(cx,y,rr+13,rr+13,o.rim||'amber',3);for(let j=0;j<16;j++){const t=j/16*6.2832;L(cx+Math.cos(t)*(rr+2),y+Math.sin(t)*(rr+2),cx+Math.cos(t)*(rr+13),y+Math.sin(t)*(rr+13),2,[o.rim||'amber'])}
      E(cx,y,rr+1,rr+1,c2,3);for(const[u,v]of[[0,-1],[1,0],[0,1],[-1,0]])E(cx+u*27,y+v*27,25,25,c1,3);P([[cx-27,y],[cx,y-27],[cx+27,y],[cx,y+27]],c1,0);nvSign(q,sg[k],cx,y)}
    for(const y of[177,295])E(cx,y,9,9,'ruby',3)}
  // border: a strip of alternating blocks all the way round
  for(let y=0;y<sill;y++)for(let x=0;x<w;x++){const d=A(x,y),i=y*w+x;if(d>-14){if(d>-13){const s=y<ys-30?Math.floor((Math.abs(x-cx))/17):Math.floor((y+9)/26)+40;q.r[i]=nvK(s%2?o.edge[0]:o.edge[1]);q.l[i]=(y<ys-30?Math.abs(x-cx)%17<2:(y+9)%26<2)?1:0}else q.l[i]=1}}
  for(let x=0;x<w;x++)for(let y=sill-3;y<sill;y++)q.l[y*w+x]=1;
  // iron saddle bars
  for(const y of o.kind==='saint'?[ys+22,ys+110,ys+198]:[177,295])for(let x=0;x<w;x++)for(let k=0;k<2;k++)q.l[(y+k)*w+x]=Math.max(q.l[(y+k)*w+x],o.kind==='saint'?0:1);
  return nvLeadUp(q,(x,y)=>y<sill&&A(x,y)<-1,R)}
function nvSign(q,s,cx,cy){const P=(p,k,l)=>nvPoly(q,p.map(([x,y])=>[cx+x,cy+y]),nvK(k),l),E=(x,y,rx,ry,k,l)=>nvEll(q,cx+x,cy+y,rx,ry,nvK(k),l),L=(a,b,c,d,t)=>nvLine(q,cx+a,cy+b,cx+c,cy+d,t);
  if(s==='skull'){E(0,-6,24,24,'opal',3);P([[-13,12],[13,12],[11,30],[-11,30]],'opal',3);P([[-13,10],[13,10],[13,16],[-13,16]],'opal',0);E(-9,-4,6,7,'night',2);E(9,-4,6,7,'night',2);P([[0,4],[4,12],[-4,12]],'night',0);for(const x of[-5,0,5])L(x,20,x,30,2)}
  else if(s==='sun'){for(let k=0;k<12;k++){const t=k/12*6.2832,a=.2;P([[Math.cos(t-a)*18,Math.sin(t-a)*18],[Math.cos(t)*42,Math.sin(t)*42],[Math.cos(t+a)*18,Math.sin(t+a)*18]],k%2?'amber':'ruby',2)}E(0,0,19,19,'amber',3);E(0,0,9,9,'opal',2)}
  else if(s==='moon'){E(0,0,30,30,'opal',3);E(12,-5,24,24,'cobalt',2);P([[14,-20],[17,-11],[26,-10],[19,-4],[21,5],[14,0],[7,5],[9,-4],[2,-10],[11,-11]],'amber',2)}
  else if(s==='sword'){P([[-5,-10],[5,-10],[5,30],[0,42],[-5,30]],'opal',2);P([[-20,-18],[20,-18],[20,-9],[-20,-9]],'amber',2);P([[-4,-38],[4,-38],[4,-18],[-4,-18]],'ruby',2);E(0,-40,6,6,'amber',2)}
  else if(s==='eye'){P([[-38,0],[-18,-17],[0,-21],[18,-17],[38,0],[18,17],[0,21],[-18,17]],'opal',3);E(0,0,16,16,'cyan',3);E(0,0,7,7,'night',2)}
  else if(s==='flame'){P([[0,-42],[16,-16],[12,-14],[24,8],[16,32],[-16,32],[-24,8],[-12,-6],[-8,-24]],'ruby',3);P([[1,-20],[11,4],[9,28],[-9,28],[-12,8],[-3,0]],'amber',2);P([[0,4],[5,16],[3,28],[-4,28],[-5,16]],'opal',2)}
  else if(s==='ship'){P([[-34,14],[34,14],[22,32],[-22,32]],'amber',3);P([[-3,-40],[1,-40],[1,14],[-3,14]],'gold',2);P([[3,-36],[28,8],[3,8]],'opal',3);P([[-5,-28],[-24,8],[-5,8]],'opal',3);L(-28,22,28,22,2)}
  else{// the spire
    P([[0,-44],[9,-6],[9,4],[24,4],[24,34],[-24,34],[-24,4],[-9,4],[-9,-6]],'opal',3);P([[-5,34],[5,34],[5,18],[0,10],[-5,18]],'cobalt',2);L(-16,12,-16,24,3);L(16,12,16,24,3);L(0,-28,0,-2,2)}}
// find the panes the lead makes, give each one flat tone, and paint it: { c: canvas, id: which pane each texel is in, n: panes }
function nvLeadUp(q,inside,R,dim=0){const{w,h,r,l}=q,id=new Int16Array(w*h),st=[],big=w>=150;
  // the big windows sit on a grid of two texels, so their curves step the way everything else here does
  if(big)for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const I=[y*w+x,x+1<w?y*w+x+1:y*w+x,y+1<h?(y+1)*w+x:y*w+x];I.push(I[2]+(I[1]-I[0]));const k=r[I[3]],m=(l[I[0]]+l[I[1]]+l[I[2]]+l[I[3]])>=2?1:0;for(const j of I){r[j]=k;l[j]=m}}
  if(big)for(let y=0;y<h-2;y+=2)for(let x=0;x<w-2;x+=2){const i=y*w+x;if(l[i]||!inside(x,y))continue;if((r[i+2]!==r[i]&&!l[i+2])||(r[i+2*w]!==r[i]&&!l[i+2*w]))for(const j of[i,i+1,i+w,i+w+1])l[j]=1}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!inside(x,y)){id[i]=-1;continue}if(!l[i]&&x+1<w&&y+1<h){if((r[i+1]!==r[i]&&!l[i+1])||(r[i+w]!==r[i]&&!l[i+w]))l[i]=1}}
  const c=mk(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,rgb=NVGK.map(k=>NVG[k].map(v2rgb));let n=0;const pane=[];
  for(let i0=0;i0<w*h;i0++){if(id[i0]||l[i0])continue;n++;const k=r[i0]-1;st.length=0;st.push(i0);id[i0]=n;let m=0,sy=0,sx=0;const mem=[];
    while(st.length){const i=st.pop(),x=i%w,y=(i-x)/w;mem.push(i);m++;sx+=x;sy+=y;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&!id[j]&&!l[j]&&r[j]===r[i0]){id[j]=n;st.push(j)}}
    // one tone a pane: mostly the middle two, the brightest up high where the moon is, the odd dark one
    const u=R(),hi=1-sy/m/h,t=k<0?0:dim?(u<.45?0:u<.93?1:2):u<.12?0:u<.5-hi*.2?1:u<.92-hi*.2?2:3,v=rgb[k<0?0:k][t],v0=rgb[k<0?0:k][Math.max(0,t-1)];pane.push([sx/m,sy/m,m,k,t]);
    const v2=rgb[k<0?0:k][Math.min(3,t+1)],gx=n*37%11,gr=big&&m>60;
    for(const i of mem){let e=m>40&&(l[i+w]||l[i+1])?v0:v;if(gr){const X=(i%w)>>1,Y=((i/w)|0)>>1,I=(Y*2)*w+X*2;/* a pale bevel on the lit side, a dark one opposite, streaks and seeds in the glass */if(l[I-1]||l[I-w])e=v2;else if(l[I+2]||l[I+2*w])e=v0;else{const z=v2h((X+Y*(n%3-1)*.5|0)>>1,n,gx),s=v2h(X,Y,n);if(z<.2&&(X+Y)%2===0)e=v2;else if(z>.84&&(X+Y)%2)e=v0;if(s<.012)e=v2}}d[i*4]=e[0];d[i*4+1]=e[1];d[i*4+2]=e[2];d[i*4+3]=255}}
  for(let i=0;i<w*h;i++)if(id[i]===0){const S_=r[i]===0,e=S_&&(i>=w&&r[i-w]!==0||r[i-1]!==0);d[i*4]=S_?e?65:37:4;d[i*4+1]=S_?e?81:48:5;d[i*4+2]=S_?e?111:70:9;d[i*4+3]=S_?250:255}// lead, or stone tracery where no glass was drawn
  g.putImageData(im,0,0);return{w,h,c,id,pane,n}}
/* the rose: r texels in radius. Twelve petals, twelve roundels, one eye */
function nvRose(rad,o,R){const w=rad*2+4,q=nvGlass(w,w),c=w/2,N=12,K=nvK;
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const dx=x+.5-c,dy=y+.5-c,d=Math.sqrt(dx*dx+dy*dy)/rad,i=y*w+x;let a=(Math.atan2(dx,-dy)/6.28318+1)%1*N,s=Math.floor(a),f=a-s-.5,k=0,L=0;
    const arc=Math.abs(f)/N*6.28318*d*rad;// texels off the petal's own axis
    if(d>1)continue;
    if(d<.13){k=K(o.eye[0]);}else if(d<.155)L=1;
    else if(d<.27){k=K(o.eye[1]);if(Math.abs(Math.abs(f)-.5)/N*6.28*d*rad<1.2)L=1}
    else if(d<.3)L=2;
    else if(d<.7){const half=d*rad*3.14159/N-5,u=(d-.3)/.4,wd=Math.min(half,u>.72?half*Math.sqrt(Math.max(0,1-((u-.72)/.28)**2)):half);
      if(arc>wd+3)k=K('night');else if(arc>wd)L=2;else{k=K(o.pet[s%o.pet.length]);const u2=arc/wd;if(u<.86&&u>.12&&u2<.56){if(u2>.5||u>.8||u<.17)L=1;else k=K(o.in[s%o.in.length])}if(Math.abs(u-.5)<.012)L=1}}
    if(d>=.6&&!L){// roundels between the petals' heads
      const a2=(a+.5)%N,s2=Math.floor(a2),t=((s2)/N)*6.28318,rx=Math.sin(t)*rad*.8,ry=-Math.cos(t)*rad*.8,e=Math.sqrt((dx-rx)**2+(dy-ry)**2)/rad;
      const t3=((s+.5)/N)*6.28318,px=Math.sin(t3)*rad*.8,py=-Math.cos(t3)*rad*.8,e3=Math.sqrt((dx-px)**2+(dy-py)**2)/rad;
      if(d>.7||k===K('night')){if(e<.055)k=K(o.dot[s2%2]);else if(e<.066)L=1;else if(e<.135)k=K(o.ring[s2%o.ring.length]);else if(e<.158)L=2;
        else if(e3<.05)k=K('amber');else if(e3<.062)L=1;else if(d>.7)k=K(o.gap)}
      if(d>.955)L=2;else if(d>.93&&!L){k=K('gold');if(Math.abs((a*3)%1-.5)>.47)L=1}}
    q.r[i]=k||K('night');if(L)q.l[i]=1;if(L===2)q.r[i]=0}
  const S=nvLeadUp(q,(x,y)=>{const dx=x+.5-c,dy=y+.5-c;return dx*dx+dy*dy<=rad*rad},R);S.stone=q.r;return S}
/* ---- stone: a tone and a height for every texel, then one pass of edges so every top is pale, every side has a keyline ---- */
const NVS=['#000','#2b3448','#42506a','#5a6b88','#6d80a0','#7f94b6','#93a9ca','#a9bfdd','#b9cde4','#cbddf0','#39404f','#8b98b2','#6b5a34','#b89a55'].map(v2rgb);// 10,11 iron; 12,13 old gold
// blocks laid in courses: calls put(i, tone offset 0..2, joint 0|1, edge -1|0|1) over a texel rect
function nvBlocks(r,x0,y0,x1,y1,o){const{ch=16,bw=42,lo=4,z=124,seed=0,ins,oy=0}=o,w=r.w;x0=Math.max(0,x0|0);x1=Math.min(w,x1|0);y0=Math.max(0,y0|0);y1=Math.min(r.h,y1|0);
  for(let y=y0;y<y1;y++){const row=Math.floor((y+oy)/ch),fy=y+oy-row*ch,b=Math.round(bw*(.78+.5*v2h(row,seed,3))),off=Math.floor(v2h(row,seed,5)*b);let id=-1e9,tn=0,zz=z;
    for(let x=x0;x<x1;x++){if(ins&&!ins(x,y))continue;const k=Math.floor((x+off)/b),fx=x+off-k*b;if(k!==id){id=k;const h=v2h(k,row,seed+7);tn=h<.16?-1:h<.62?0:h<.9?1:2;zz=z+tn*7}
      const i=y*w+x;if(fy===0||fx===0){r.t[i]=2;r.z[i]=z-46}else{r.t[i]=lo+tn+(fy===1&&lo<8?1:0)-(fy===ch-1?1:0);r.z[i]=zz}}}}
function nvRect(r,x0,y0,x1,y1,t,z){x0=Math.max(0,Math.round(x0));x1=Math.min(r.w,Math.round(x1));y0=Math.max(0,Math.round(y0));y1=Math.min(r.h,Math.round(y1));if(x1<=x0)return;for(let y=y0;y<y1;y++){r.t.fill(t,y*r.w+x0,y*r.w+x1);if(r.z)r.z.fill(z,y*r.w+x0,y*r.w+x1)}}
// a ring of voussoirs round a pointed arch: [A] from nvArch, th texels deep
function nvRing(r,A,cx,ys,a,rise,x0,y0,x1,y1,th,t,z,len=30){const Rr=(a*a+rise*rise)/(2*a),c=Rr-a;for(let y=Math.max(0,y0|0);y<Math.min(r.h,y1);y++)for(let x=Math.max(0,x0|0);x<Math.min(r.w,x1);x++){const d=A(x,y);if(d<=0||d>th)continue;
    const s=y>=ys?-(y-ys):Math.atan2(ys-y-.5,Math.abs(x+.5-cx)+c)*Rr,k=Math.floor(s/len),f=s-k*len,i=y*r.w+x,sd=x<cx?1:0;
    if(f<1.6||d>th-1.2){r.t[i]=1;r.z[i]=z-60}else{r.t[i]=t+(v2h(k,sd,9)<.4?1:0)+(d<2.4?1:0)-(d>th-3.2?1:0);r.z[i]=z+(d<th*.35?14:0)}}}
// the pass over every edge. art texels (tone >= 10, or flagged in keep) are left as drawn
function nvEdges(r){const{w,h,t,z}=r,up=new Uint8Array(w),n=new Uint8Array(w*h);n.set(t);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!n[i]){up[x]=0;continue}const u=up[x]<30?++up[x]:30;if(n[i]>=10)continue;
      const L=x>0&&!n[i-1],Rt=x<w-1&&!n[i+1],L2=x>1&&!n[i-2],R2=x<w-2&&!n[i+2];let d=0;for(let k=1;k<=6;k++)if(y+k<h&&!n[i+k*w]){d=k;break}
      if(u<=2){t[i]=9;z[i]=206}else if(u<=4){t[i]=v2h(x>>5,y>>5,1)<.5?6:7;z[i]=200}else if(u===5||u===6){t[i]=2;z[i]=120}
      else if(L||Rt){t[i]=1;z[i]=70}else if(L2){t[i]=Math.min(8,t[i]+2);z[i]+=10}else if(R2)t[i]=2;
      else if(d&&d<=2){t[i]=1;z[i]=60}else if(d&&d<=5){t[i]=Math.max(2,t[i]-2);z[i]-=14}}}
/* the bones. Returns NS.tpl and the texel layers. R is seeded from the sim's generator, so every device builds the same church */
function naveBones(R){const B=NVC.bay,F=NVC.floor,G=NVC.gal,C=NVC.ledge,n=Math.floor((W-180)/B),L=Math.round((W-n*B)/4)*2,Rt=L+n*B,SH=NVC.shell,Y0=90,w=W*2,h=(H-Y0)*2,r={w,h,t:new Uint8Array(w*h),z:new Uint8Array(w*h)},
    rr=(a,b)=>a+R()*(b-a),ri=(a,b)=>a+(R()*(b-a+1)|0),X=v=>v*2,Y=v=>(v-Y0)*2,line=i=>L+i*B,
    rc=(x0,y0,x1,y1,t,z)=>nvRect(r,X(x0),Y(y0),X(x1),Y(y1),t,z),mas=(x0,y0,x1,y1,o={})=>nvBlocks(r,X(x0),Y(y0),X(x1),Y(y1),o),cut=(x0,y0,x1,y1)=>nvRect(r,X(x0),Y(y0),X(x1),Y(y1),0,0),
    // a rough bite out of the stone: its sides step in and out a course at a time
    bite=(x0,y0,x1,y1,j=9,c=7)=>{for(let y=y0;y<y1;y+=c)cut(x0+Math.round(rr(-j,j)*.5),y,x1+Math.round(rr(-j,j)*.5),Math.min(y1,y+c))};
  const ax=Rt-2*B,T={kind:'nave',L,R:Rt,F,G,C,n,bay:B,mir:false,holes:[],gal:[],ledges:[],breach:[],rungs:[],alt:null,start:[L+6,L+B*1.9],mid:0,beam:null};
  // ---- vault, roof and shell
  {const RT=NVC.roof,ys=NVC.spring,op=[];for(let i=0;i<n-2;i++)op.push([line(i)+B/2,B/2-9,NVC.rise,ys]);op.push([ax+B,B-10,146,ys+8]);
    const A=op.map(o=>nvArch(X(o[0]),Y(o[3]),o[1]*2,o[2]*2)),at=x=>{const i=Math.floor((x/2-L)/B);return i<0||i>=n?-1:Math.min(i,n-2)};
    nvBlocks(r,X(L-SH),Y(RT),X(Rt+SH),Y(ys+2),{ch:14,bw:34,lo:3,z:112,seed:11,ins:(x,y)=>{const i=at(x);return i<0||A[i](x,y)>0}});
    op.forEach((o,i)=>nvRing(r,A[i],X(o[0]),Y(o[3]),o[1]*2,o[2]*2,X(o[0]-o[1]-9),Y(RT+8),X(o[0]+o[1]+9),Y(ys+2),18,5,170));
    // springers: each rib comes down to a carved corbel
    for(let i=1;i<=n-2;i++){const x=line(i);for(let k=0;k<20;k++){const hw=k<3?12:k<11?9-(k-3)*.35:Math.max(2,6-(k-11)*.5);rc(x-hw,ys+k,x+hw,ys+k+1,k<3?8:k<4?1:5,k<3?200:150);if(k>3&&k<12)for(let q=-2;q<=2;q++)rc(x+q*3.2-.5,ys+k,x+q*3.2+.5,ys+k+1,k%4===3?7:2,k%4===3?190:100)}}
    // parapet and pinnacles against the sky
    for(let x=L-SH;x<Rt+SH-8;x+=16)mas(x,RT-6,x+9,RT,{lo:4});for(let i=0;i<=n;i++)if(i!==n-1){const x=line(i);mas(x-7,RT-16,x+7,RT,{lo:4});for(let k=0;k<13;k++)rc(x-6+k*.46,RT-17-k*1.4,x+6-k*.46,RT-15.4-k*1.4,5,150)}
    mas(L-SH,RT,L,H,{ch:20,bw:56,seed:21});mas(Rt,RT,Rt+SH,H,{ch:20,bw:56,seed:22})}
  // ---- floor over the crypt: thin at each crown, deep at each pier
  {const p=B/2,a=26,ys=F+84,rise=34,op=[];for(let x=L+p/2;x<Rt;x+=p)op.push(x);const A=op.map(x=>nvArch(X(x),Y(ys),a*2,rise*2));
    nvBlocks(r,X(L),Y(F),X(Rt),Y(H),{ch:18,bw:52,seed:31,oy:4,ins:(x,y)=>{const i=Math.floor((x/2-L)/p);return i<0||i>=op.length||A[i](x,y)>0}});
    op.forEach((x,i)=>nvRing(r,A[i],X(x),Y(ys),a*2,rise*2,X(x-a-7),Y(ys-rise-8),X(x+a+7),Y(ys+1),13,5,168,24));
    for(let i=1;i<op.length;i++){const x=(op[i]+op[i-1])/2;rc(x-17,ys,x+17,ys+4,8,200);rc(x-16,ys+4,x+16,ys+5,1,80)}
    rc(L,F+20,Rt,F+22,7,190);rc(L,F+22,Rt,F+23.5,1,70)}
  // ---- the altar: eight steps up to a wide platform
  const aT=F-56,x1=ax+84;{for(let s=0;s<8;s++)mas(ax+4+s*10,F-7*(s+1),Rt,F-7*s,{ch:14,bw:60,lo:5,seed:41+s});rc(x1,aT+9,Rt,aT+11,2,90);
    for(let x=x1+8;x+20<Rt;x+=25){rc(x,aT+15,x+20,aT+47,3,92);rc(x+2,aT+17,x+18,aT+45,2,76);for(let q=0;q<4;q++){const cx=x+(q&1?13:7),cy=aT+(q&2?37:25);nvDisc(r,X(cx),Y(cy),10,5,160);nvDisc(r,X(cx),Y(cy),5,3,100)}}
    // the altar itself, against the far end
    const bx=Rt-66;mas(bx,aT-21,bx+50,aT,{ch:12,bw:26,lo:5,seed:47});rc(bx-3,aT-22,bx+53,aT-18,8,210);for(let k=0;k<4;k++){rc(bx+5+k*11,aT-14,bx+12+k*11,aT-2,2,80);rc(bx+7+k*11,aT-12,bx+10+k*11,aT-3,12,150)}
    T.alt=[x1+2,Rt-72,aT];T.start0=ax}
  // ---- galleries, in runs along the wall; the west bay is always the organ loft
  const mb=n>5?1+Math.round((n-4)/2):-1,gal=[];for(let i=0;i<n-2;i++)gal.push(i===0||(i!==mb&&R()<.66));if(!gal.slice(1).some(Boolean)){const k=mb===1?2:1;gal[k]=true}if(n>6&&!gal.some((g,i)=>i>mb&&g))gal[n-3]=true;
  const span=(x0,x1)=>{x0=Math.round(x0);x1=Math.round(x1);mas(x0,G,x1,G+15,{ch:15,bw:46,lo:5,z:150,seed:51,oy:((G-Y0)*2)%15?15-((G-Y0)*2)%15:0});rc(x0,G+11,x1,G+12.5,1,70);rc(x0,G+12.5,x1,G+15,7,196)};
  const brac=(x0,x1)=>{// a pair of pointed heads hung under the slab, coming down to corbels: you walk beneath
    const m=(x0+x1)/2,a=(x1-x0)/4-6,ys=G+45,rise=Math.min(28,a*.95<20?20:28);for(const c of[(x0+m)/2,(m+x1)/2]){const A=nvArch(X(c),Y(ys),a*2,Math.max(rise,a+.5)*2);nvBlocks(r,X(c-a-6),Y(G+15),X(c+a+6),Y(ys),{ch:12,bw:26,lo:3,z:104,seed:61,ins:(x,y)=>A(x,y)>0});nvRing(r,A,X(c),Y(ys),a*2,Math.max(rise,a+.5)*2,X(c-a-6),Y(G+15),X(c+a+6),Y(ys),10,5,165,20)}
    for(const c of[x0+6,m,x1-6])for(let k=0;k<9;k++){const hw=k<2?7:6-k*.55;rc(Math.max(x0,c-hw),ys+k,Math.min(x1,c+hw),ys+k+1,k<2?8:k===2?1:k%3?5:3,k<2?200:140)}};
  const runs=[];for(let i=0;i<gal.length;i++)if(gal[i]){const l=runs[runs.length-1];if(l&&l[1]===i-1)l[1]=i;else runs.push([i,i])}
  const occ=[[L-4,L+B*.55],[ax-6,Rt]],free=(a,b,m=8)=>!occ.some(o=>Math.min(b,o[1]+m)>Math.max(a,o[0]-m));
  for(const[i0,i1]of runs){let a=line(i0),b=line(i1+1);const wEnd=i0>0,eEnd=i1<n-3;if(wEnd)a+=rr(4,16);if(eEnd)b-=rr(4,16);if(i1===n-3)b-=10;a=Math.round(a);b=Math.round(b);
    for(let i=i0;i<=i1;i++)brac(Math.max(a,line(i)),Math.min(b,line(i+1)));span(a,b);
    // a bay with its floor gone: jump it, or go round
    if(i1-i0>0&&R()<.7){const i=ri(Math.max(i0,1),i1),gx=line(i)+B/2+rr(-22,22),gw=rr(34,52);bite(gx-gw/2,G-1,gx+gw/2,G+56,8,6);T.gal.push([a,gx-gw/2-4],[gx+gw/2+4,b])}else T.gal.push([a,b]);
    if(wEnd)bite(a-14,G-1,a,G+58,10,6);if(eEnd)bite(b,G-1,b+14,G+58,10,6);
    // ways up. A broken flight hangs off an open end: its foot is a jump above the floor, so you can still walk under it. Or iron rungs
    const ends=[];if(wEnd)ends.push([a,-1,i0-1]);if(eEnd)ends.push([b,1,i1+1]);const pick=ends.sort(()=>R()-.5),nW=Math.max(1,Math.min(ends.length||1,i1-i0>1||R()<.4?2:1));let made=0;
    for(const[x,d,bay]of pick){if(made>=nW)break;const len=116,x0=d>0?x:x-len,ok=free(Math.min(x,x+d*(len+20)),Math.max(x,x+d*(len+20)),0);
      if(bay!==mb&&ok&&R()<(n<6?.25:.62)&&(d>0?x+len+26<ax-4:x-len-26>L+30)){const N=14,rise=(F-42-G)/N,run=8;for(let k=0;k<N;k++){const y=G+rise*(k+1)-rise,sx=d>0?x+k*run:x-(k+1)*run;mas(sx,Math.round(y+rise),sx+run,Math.round(y+rise)+13+(k<2?5:0),{ch:14,bw:30,lo:5,seed:71})}
        bite(d>0?x+N*run:x-N*run-6,F-50,d>0?x+N*run+6:x-N*run,F-20,6,5);occ.push([Math.min(x,x+d*150),Math.max(x,x+d*150)]);made++}
      else{nvLadder(d>0?x+1:x-35,G,F);made++}}
    if(!made){const x=line(i0)+(i0?B/2:B-46)-17;cut(x,G-1,x+34,G+60);nvLadder(x,G,F)}}
  function nvLadder(x,yt,yb){x=Math.round(x);const k=Math.ceil((yb-yt)/38),dy=(yb-yt)/k;for(let i=0;i<k;i++){const y=Math.round(yt+i*dy);cut(x,y-1,x+34,y+4);T.rungs.push([x,y,34])}T.lad=(T.lad||[]).concat([[x,yt,yb]]);occ.push([x-4,x+38])}
  // ---- clerestory ledges round the piers, reached by rungs from the gallery
  {const c=[];for(let i=1;i<n-2;i++)if(gal[i]&&gal[i-1])c.push(i);const want=Math.min(c.length,W>1700?3:W>1200?2:1);for(let q=0;q<want;q++){const i=c.splice(R()*c.length|0,1)[0],x=line(i);if(T.gal.every(g=>!(g[0]<x-20&&g[1]>x+20)))continue;
      const l=ri(30,44),q0=R()<.25?0:l,q1=q0&&R()<.25?0:l;for(const[s,ln]of[[-1,q0],[1,q1]])if(ln){const a=s<0?x-17-ln:x+17,b=a+ln;mas(a,C,b,C+10,{ch:20,bw:40,lo:5,z:150,seed:81});for(let k=0;k<9;k++)mas(s<0?b-ln*.55*(1-k/9)-3:a,C+10+k*2,s<0?b:a+ln*.55*(1-k/9)+3,C+12+k*2,{lo:4,z:130});T.ledges.push([a,b])}
      nvLadder(x-17,C,G)}}
  // ---- the crossing: a pulpit on the floor and a rood beam on chains over it
  if(mb>0){const x=line(mb)+B/2,px=x+rr(-16,16);T.mid=x;const by=F-108;rc(x-64,by,x+64,by+9,5,150);rc(x-64,by+3,x+64,by+4,2,90);for(let k=-60;k<64;k+=15)rc(x+k,by+4,x+k+9,by+8,k%2?12:6,170);for(const s of[-1,1]){rc(x+s*64-4,by-3,x+s*64+4,by+13,7,190)}
    T.beam=[x-64,x+64,by];
    mas(px-39,F-14,px+39,F,{ch:14,bw:40,lo:5,seed:91});mas(px-31,F-27,px+31,F-14,{ch:13,bw:34,lo:5,seed:92});mas(px-20,F-46,px+20,F-27,{ch:19,bw:80,lo:5,seed:93});for(let k=-1;k<=1;k++){rc(px+k*12-4,F-42,px+k*12+4,F-30,2,80);nvDisc(r,X(px+k*12),Y(F-36),6,6,170)}nvLadder(px-17,by,F-46);occ.push([px-44,px+44]);T.pulpit=px}else T.mid=(L+ax)/2;
  // ---- holes in the floor, down to the water
  {const want=(n<6?2:n<9?2:3)+(n>6&&R()<.5?1:0),cand=[];for(let x=L+B*2.05;x<ax-40;x+=6)cand.push(x);/* never under the squad's own feet */let k=0;while(T.holes.length<want&&k++<400){const x=cand[R()*cand.length|0],wide=R()<.55&&k<200,hw=wide?rr(50,64):rr(28,33),side=T.holes.length===0?x<T.mid:T.holes.length===1?x>T.mid:true;if(k<250&&!side)continue;if(T.holes.some(q=>Math.abs(q[2]-x)<(k<300?150:98)))continue;
      if(!free(x-hw,x+hw,k<300?14:k<360?4:0)||x+hw>ax-14)continue;bite(x-hw,F-1,x+hw,H,10,9);
      if(wide){const sx=x+rr(-10,10),y0=F+ri(4,16);mas(sx-14,y0,sx+14,H,{ch:18,bw:60,seed:95});rc(sx-17,y0+8,sx+17,y0+12,7,196);for(let q=0;q<3;q++)cut(sx-14+q*10,y0-1,sx-8+q*10,y0+ri(0,3))}
      T.holes.push([Math.round(x-hw),Math.round(x+hw),x,wide]);occ.push([x-hw,x+hw])}}
  // ---- breaches: whole bays of the vault down, and the rubble they left
  {const c=[];for(let i=0;i<n-2;i++)c.push(i);const nb=n<6?2:n<9?3:4,wt=i=>Math.abs(i-(n-2)*.42);let first=true;for(let q=0;q<nb&&c.length;q++){const i=first?c.slice().sort((a,b)=>wt(a)-wt(b))[ri(0,1)%c.length]:c[R()*c.length|0];first=false;const thin=q>1;/* the first two are whole bays down; the rest are holes a crate fits through */for(const k of thin?[i]:[i-1,i,i+1]){const j=c.indexOf(k);if(j>=0)c.splice(j,1)}
      const x=line(i)+B/2+rr(-12,12),bw=thin?rr(44,66):rr(98,132);let l=x-bw/2-rr(8,18),e=x+bw/2+rr(8,18);for(let y=NVC.roof-34;y<NVC.spring-30;y+=7){cut(l+rr(-5,5),y,e+rr(-5,5),y+7);l+=rr(-2,4.5);e-=rr(-2,4.5)}
      T.breach.push([Math.round(x-bw/2),Math.round(x+bw/2),i]);
      // where it came down, a little along the slant of the light
      const m=x+rr(-30,40),hw=rr(34,50),hgt=rr(16,30);if(free(m-hw,m+hw,2)){for(let k=-hw;k<hw;k+=rr(8,13)){const u=1-Math.abs(k)/hw,y=Math.round(hgt*Math.sqrt(u)/6)*6;if(y>0)mas(m+k,F-y,m+k+13,F+1,{ch:12+ri(0,6),bw:20,lo:4+ri(0,1),seed:ri(100,900)})}occ.push([m-hw,m+hw])}}}
  // ---- broken pier stumps: cover
  for(let i=1;i<n-2;i++){const x=line(i);if(R()<.42&&free(x-16,x+16,10)){const hh=ri(22,40);mas(x-14,F-6,x+14,F,{lo:5});mas(x-10,F-hh,x+10,F-6,{ch:18,bw:60,lo:5,seed:i});for(let q=0;q<4;q++)cut(x-10+q*5,F-hh-1,x-5+q*5,F-hh+ri(0,6));rc(x-3,F-hh+7,x-1,F-6,7,190);rc(x+4,F-hh+7,x+5,F-6,3,90);occ.push([x-16,x+16])}}
  // ---- doors: west at the floor, east at the altar. Each opens on a ledge over open water
  cut(L-SH-1,F-50,L+1,F);cut(Rt-1,aT-50,Rt+SH+1,aT);for(const[x0,x1,y]of[[L-SH,L,F-50],[Rt,Rt+SH,aT-50]]){mas(x0-2,y-9,x1+2,y,{ch:18,bw:22,lo:6,z:170,seed:97})}
  for(const[x0,d,y]of[[L-SH,-1,F],[Rt+SH,1,aT]]){const ln=Math.min(24,L-SH-8);for(let k=0;k<6;k++){const q=ln*(1-k*.15);mas(d<0?x0-q:x0,y+k*(k?14:0),d<0?x0:x0+q,y+(k+1)*14,{ch:14,bw:36,seed:98+k})}}
  for(const[x,y,q]of T.rungs)rc(x,y,x+q,y+3,10,170),rc(x,y,x+q,y+1,11,210);
  T.free=occ;return{T,r,Y0,runs,gal}}
function nvDisc(r,cx,cy,rad,t,z){for(let y=Math.floor(cy-rad);y<=cy+rad;y++)for(let x=Math.floor(cx-rad);x<=cx+rad;x++)if((x+.5-cx)**2+(y+.5-cy)**2<=rad*rad&&x>=0&&y>=0&&x<r.w&&y<r.h){r.t[y*r.w+x]=t;if(r.z)r.z[y*r.w+x]=z}}
function nvMirror(r){for(const a of[r.t,r.z])for(let y=0;y<r.h;y++)a.subarray(y*r.w,(y+1)*r.w).reverse()}
/* ---- the far wall. Everything here is behind you: cooler and much darker than anything you can stand on ---- */
const NVB=['#000','#04060a','#080b13','#0d121d','#131a29','#1a2336','#232e45','#2f3c57','#41516f','#3c2f16','#6b5428','#a98a48','#2a0f1a','#10263a','#1a4a5c'].map((h,i)=>v2rgb(h).map(v=>i>2&&i<9?Math.round(v*(i>5?.74:.84)):v));// 9-11 dull gold, 12 dark cloth, 13-14 far glass
const nvW=y=>(y-NVY)*2;// world y to a wall texel row
function nvShaft(r,x,y0,y1,ws){// a cluster of rolls: ws = [half width, tone] from the outside in
  for(const[hw,t]of ws){nvRect(r,x-hw,y0,x+hw,y1,Math.max(1,t-2));nvRect(r,x-hw+1.5,y0,x+hw-1.5,y1,t);nvRect(r,x-hw+2,y0,x-hw+4,y1,t+1);nvRect(r,x+hw-5,y0,x+hw-1,y1,Math.max(1,t-1))}}
function nvBand(r,x0,x1,y,hs){for(const[h,t]of hs){nvRect(r,x0,y,x1,y+h,t);y+=h}}
function nvFill(r,A,x0,y0,x1,y1,t,lo=-1e9,hi=0){for(let y=Math.max(0,y0|0);y<Math.min(r.h,y1);y++)for(let x=Math.max(0,x0|0);x<Math.min(r.w,x1);x++){const d=A(x,y);if(d>lo&&d<=hi)r.t[y*r.w+x]=t}}
function nvBay(o){const wd=o.w||328,h=(H-NVY)*2,r={w:wd,h,t:new Uint8Array(wd*h),z:new Uint8Array(wd*h)},F=nvW(NVC.floor),G=nvW(NVC.gal),SL=nvW(NVC.sill),cx=wd/2,B=(x0,y0,x1,y1,q)=>nvBlocks(r,x0,y0,x1,y1,Object.assign({ch:18,bw:46,lo:3,seed:o.seed||1},q));
  B(0,0,wd,h);
  // the vault going away from you: web, wall rib, cross rib
  {const half=cx,ys=nvW(330),D=nvArch(cx,ys-10,half,(o.big?300:276)),WR=nvArch(cx,ys,half-24,o.big?270:226);for(let y=0;y<ys;y++)for(let x=0;x<wd;x++){const d=D(x,y),e=WR(x,y),i=y*wd+x;if(e>0){const a=Math.atan2(ys-y,Math.abs(x-cx)+30),k=Math.floor(a*26);r.t[i]=(Math.floor(e/14)+k)%2?2:3;if(e%14<1.2||a*26-k<.06)r.t[i]=1}
        if(e>0&&e<11)r.t[i]=e<2||e>9?1:e<5?6:4;if(d>-9&&d<8)r.t[i]=d<-7||d>6?1:d<-2?7:5}}
  // crossed ribs behind, meeting at a boss
  for(let s=-1;s<=1;s+=2)for(let k=0;k<=1;k+=.0016){const x=cx+s*(cx-14)*(1-k),y=nvW(330)-(o.big?262:232)*Math.sin(k*1.5708);nvRect(r,x-3,y-2,x+3,y+3,1);}
  for(let s=-1;s<=1;s+=2)for(let k=0;k<=1;k+=.0016){const x=cx+s*(cx-14)*(1-k),y=nvW(330)-(o.big?262:232)*Math.sin(k*1.5708);nvRect(r,x-2,y-1,x+2,y+1,5)}
  nvDisc(r,cx,nvW(330)-(o.big?262:232),13,1);nvDisc(r,cx,nvW(330)-(o.big?262:232),11,6);nvDisc(r,cx,nvW(330)-(o.big?262:232),7,3);nvDisc(r,cx,nvW(330)-(o.big?262:232),3,8);
  // string courses
  nvBand(r,0,wd,SL+4,[[2,1],[3,7],[4,5],[2,3],[3,1]]);nvBand(r,0,wd,G+22,[[2,1],[4,7],[3,5],[3,2]]);
  if(!o.noTri){// the triforium: a run of small arches in shadow
    const p=(wd-44)/(o.big?12:6);for(let x=22+p/2;x<wd-22;x+=p){const A=nvArch(x,SL+46,p/2-8,24);nvFill(r,A,x-p/2,SL+16,x+p/2,G+20,1);nvFill(r,A,x-p/2,SL+16,x+p/2,SL+46,6,0,4);nvFill(r,A,x-p/2,SL+16,x+p/2,SL+46,2,4,6)}
    for(let x=22;x<=wd-22;x+=p){nvShaft(r,x,SL+48,G+20,[[6,5]]);nvBand(r,x-8,x+8,SL+42,[[3,7],[3,3]]);nvBand(r,x-8,x+8,G+14,[[4,6],[2,2]])}}
  if(!o.noAisle){// the aisle beyond: a deep arch, a second dark wall, two far windows
    for(const c of o.big?[164,492]:[cx]){const ys=nvW(684),a=116,rs=132,A=nvArch(c,ys,a,rs);nvFill(r,A,c-a-20,ys-rs-20,c+a+20,F,1);
      const IA=nvArch(c,ys+6,a-26,rs-28);nvFill(r,IA,c-a,ys-rs,c+a,F,2,-1e9,-8);nvFill(r,IA,c-a,ys-rs,c+a,F,4,-8,-3);nvFill(r,IA,c-a,ys-rs,c+a,F,1,-3,0);
      for(let y=ys-20;y<F-4;y+=16)nvRect(r,c-a+34,y,c+a-34,y+1.4,1);
      nvBand(r,c-a+34,c+a-34,nvW(708),[[2,3],[2,1]]);
      nvRing(r,A,c,ys,a,rs,c-a-18,ys-rs-18,c+a+18,ys+2,15,4,0,26);nvFill(r,A,c-a-18,ys-rs-18,c+a+18,ys,1,15,17);
      for(const s of[-1,1]){nvShaft(r,c+s*(a+6),ys,F-12,[[13,4],[7,6]]);nvBand(r,c+s*(a+6)-17,c+s*(a+6)+17,ys-8,[[3,7],[3,5],[4,2]]);nvBand(r,c+s*(a+6)-17,c+s*(a+6)+17,F-18,[[3,6],[8,4],[7,5]])}}}
  // the great piers at the bay lines
  for(const x of[0,wd]){nvShaft(r,x,nvW(334),F-10,[[30,3],[22,4],[11,6]]);for(const y of[nvW(400),nvW(470),SL+3,G+22,nvW(668)])nvBand(r,x-32,x+32,y,[[1.5,1],[3,7],[3,4],[1.5,1]]);
    nvBand(r,x-38,x+38,nvW(322),[[4,8],[3,5],[2,1]]);for(let k=0;k<9;k++)nvRect(r,x-36+k*.8,nvW(322)+9+k*2,x+36-k*.8,nvW(322)+11+k*2,k%3===2?2:5);for(let q=-28;q<=28;q+=8)nvRect(r,x+q-1,nvW(322)+11,x+q+2,nvW(322)+24,2);
    nvBand(r,x-36,x+36,F-26,[[4,6],[10,4],[4,6],[8,3]])}
  // the crypt under it
  {nvRect(r,0,F,wd,h,1);nvBlocks(r,0,F,wd,F+70,{ch:16,bw:50,lo:2,seed:15});nvBand(r,0,wd,F,[[2,5],[4,3],[2,1]]);const p=82;for(let x=p/2;x<wd;x+=p){const A=nvArch(x,F+128,34,44);nvFill(r,A,x-p/2,F+60,x+p/2,h,2,0,1e9);nvFill(r,A,x-p/2,F+60,x+p/2,F+128,4,0,5);for(let y=F+128;y<h;y+=14)nvRect(r,x-p/2,y,x-34,y+1,1),nvRect(r,x+34,y,x+p/2,y+1,1)}for(let x=0;x<=wd;x+=p){nvRect(r,x-7,F+128,x+7,h,3);nvRect(r,x-6,F+128,x-3,h,4);nvBand(r,x-9,x+9,F+122,[[3,5],[3,2]])}}
  if(o.organ)nvOrgan(r,cx);if(o.big)nvReredos(r,cx);
  // age: lost blocks, and cracks that follow the courses
  {const R=hrand(o.seed*977+5);for(let k=0;k<26;k++){const x=R()*wd|0,y=R()*(F-40)|0,i=y*wd+x;if(r.t[i]===3||r.t[i]===4){const X0=x-(x%23),Y0=y-(y%18)+1;for(let yy=Y0;yy<Y0+16;yy++)for(let xx=X0;xx<X0+22&&xx<wd;xx++){const j=yy*wd+xx;if(r.t[j]===3||r.t[j]===4||r.t[j]===2)r.t[j]=yy<Y0+3?1:2}}}
    for(let k=0;k<3;k++){let x=40+R()*(wd-80),y=nvW(560)+R()*80;for(let s=0;s<16;s++){nvRect(r,x,y,x+2,y+5,1);x+=(R()-.5)*8;y+=5}}}
  return r}
// a filled polygon on a tone raster, and the one figure every statue here is cut from: hood, cloak, hands on a sword
function nvPl(r,pts,t){let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}const n=pts.length;for(let y=Math.max(0,Math.floor(y0));y<=Math.min(r.h-1,Math.ceil(y1));y++){const c=y+.5,xs=[];for(let i=0,j=n-1;i<n;j=i++){const a=pts[i],b=pts[j];if(a[1]>c!==b[1]>c)xs.push(a[0]+(c-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((a,b)=>a-b);
    for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil(xs[i]-.5));x<Math.min(r.w,xs[i+1]-.5);x++)r.t[y*r.w+x]=t}}
function nvSaint(r,cx,y,k=1){const P=(p,t)=>nvPl(r,p.map(([a,b])=>[cx+a*k,y+b*k]),t);nvDisc(r,cx,y+17*k,20*k,1);nvDisc(r,cx,y+17*k,18.5*k,11);nvDisc(r,cx,y+17*k,15*k,9);
  P([[0,-5],[13,4],[17,20],[21,34],[27,46],[29,133],[-29,133],[-27,46],[-21,34],[-17,20],[-13,4]],1);P([[0,-2],[11,6],[14,20],[18,34],[24,46],[26,130],[-26,130],[-24,46],[-18,34],[-14,20],[-11,6]],5);
  P([[-3,-1],[-11,6],[-14,20],[-18,34],[-24,46],[-26,130],[-19,130],[-17,50],[-11,36],[-8,20],[-6,8]],7);P([[4,0],[11,6],[14,20],[18,34],[24,46],[26,130],[13,130],[12,56],[10,38],[9,20]],3);
  P([[0,7],[6,12],[7,23],[0,31],[-7,23],[-6,12]],1);P([[-8,48],[8,48],[11,130],[-11,130]],4);for(const q of[-15,-5,5,15])P([[q*.8,62],[q*.8+1.6,62],[q+1.8,130],[q-.4,130]],2);
  P([[-2.4,60],[2.4,60],[2.4,122],[0,128],[-2.4,122]],1);P([[-1.4,60],[1.4,60],[1.4,121],[0,126],[-1.4,121]],8);P([[-10,56],[10,56],[10,60],[-10,60]],11);P([[-8,48],[8,48],[7,57],[-7,57]],7);P([[1,48],[8,48],[7,57],[1,57]],5);
  P([[-31,130],[31,130],[33,140],[-33,140]],1);P([[-30,131],[30,131],[31,138],[-31,138]],6);P([[-30,131],[30,131],[30,133],[-30,133]],8)}
// organ pipes over the west door: two towers and a dip between, dull tin and old gold
function nvOrgan(r,cx){const G=nvW(NVC.gal),top=nvW(424),base=G+20;nvRect(r,cx-140,top+60,cx+140,base,2);
  const pw=17;for(let k=-8;k<=8;k++){const u=Math.abs(k)/8,t=Math.abs(Math.abs(k)-5),ht=250-t*30-(Math.abs(k)>7?26:0)+(k===0?26:0),x=cx+k*pw,y0=base-46-ht*.86;
    nvRect(r,x-7.5,y0,x+7.5,base-34,1);nvRect(r,x-6,y0,x+6,base-36,6);nvRect(r,x-6,y0,x-3,base-36,8);nvRect(r,x-2,y0,x+1,base-36,7);nvRect(r,x+4,y0,x+6,base-36,4);nvRect(r,x-6,y0,x+6,y0+3,11);nvRect(r,x-6,y0+9,x+6,y0+11,3);
    const m=base-70-(k%2?10:0);nvRect(r,x-5,m,x+5,m+3,11);nvRect(r,x-5,m+3,x+5,m+12,1);for(let q=0;q<5;q++)nvRect(r,x-5+q,m+12+q*2,x+5-q,m+14+q*2,5)}
  nvBand(r,cx-150,cx+150,base-36,[[3,11],[5,9],[2,1],[22,4],[2,1],[4,10]]);for(let x=cx-140;x<cx+140;x+=20){nvRect(r,x+3,base-24,x+17,base-8,2);nvDisc(r,x+10,base-16,5,9);nvDisc(r,x+10,base-16,2,11)}
  for(const s of[-1,0,1]){const x=cx+s*(s?144:0),y=s?top+66:top+10;if(!s)continue;nvRect(r,x-9,y,x+9,base-34,1);nvRect(r,x-7,y,x+7,base-34,5);nvRect(r,x-6,y,x-3,base-34,7);for(let k=0;k<26;k++){const hw=9*(1-k/26);nvRect(r,x-hw,y-k*2.4,x+hw,y-k*2.4+3,k%6===5?11:6)}nvDisc(r,x,y-66,5,11)}}
// behind the altar: five gilt niches, a king in each
function nvReredos(r,cx){const F=nvW(NVC.floor-56),y0=nvW(598);nvRect(r,cx-250,y0-6,cx+250,F+4,1);nvRect(r,cx-246,y0-2,cx+246,F,3);nvBand(r,cx-252,cx+252,y0-10,[[4,11],[3,9],[3,1]]);
  for(let k=-2;k<=2;k++){const x=cx+k*94,A=nvArch(x,y0+62,34,46);nvFill(r,A,x-44,y0+4,x+44,F-10,1);nvFill(r,A,x-44,y0+4,x+44,y0+62,11,0,3);nvFill(r,A,x-44,y0+4,x+44,y0+62,9,3,6);
    nvSaint(r,x,y0+26,.98)}
  for(let k=-2.5;k<=2.5;k++){const x=cx+k*94;nvShaft(r,x,y0+4,F-6,[[7,5]]);for(let q=0;q<18;q++)nvRect(r,x-6+q/3,y0-10-q*2,x+6-q/3,y0-8-q*2,q%5===4?11:9)}}
// tones to a canvas. alpha 250 marks stone; full alpha is glass and glows
function nvPaint(r,pal,al){const c=mk(r.w,r.h),g=c.getContext('2d'),im=g.createImageData(r.w,r.h),u=new Uint32Array(im.data.buffer),lut=pal.map((p,i)=>i?(al<<24|p[2]<<16|p[1]<<8|p[0])>>>0:0);for(let i=0;i<u.length;i++)u[i]=lut[r.t[i]];g.putImageData(im,0,0);return c}
/* ---- building it ---- */
const NVSAINT=[{bg:['cobalt','night'],c:['ruby','violet','opal','amber'],edge:['ruby','amber'],hold:'sword'},{bg:['wine','ruby'],c:['cobalt','viridian','gold','amber'],edge:['cobalt','opal'],hold:'book',beard:1},
    {bg:['viridian','moss'],c:['opal','ruby','violet','gold'],edge:['violet','amber'],hold:'lantern'},{bg:['violet','night'],c:['cyan','cobalt','cobalt','amber'],edge:['amber','cyan'],wing:'cyan',hold:'spire'},
    {bg:['cobalt','night'],c:['amber','viridian','ruby','gold'],edge:['viridian','cobalt'],hold:'key',beard:1},{bg:['viridian','cobalt'],c:['night','violet','night','amber'],edge:['cyan','violet'],skull:1,hold:'sword',halo2:'ruby'},
    {bg:['ruby','wine'],c:['opal','cyan','opal','gold'],edge:['cyan','cobalt'],wing:'opal',hold:'sword'}],
  NVROUND=[{bg:['night','cobalt'],c:['ruby','cobalt','violet'],edge:['amber','ruby'],signs:['sun','skull','ship']},{bg:['viridian','moss'],c:['cobalt','violet','ruby'],edge:['amber','viridian'],signs:['moon','eye','spire']},
    {bg:['violet','night'],c:['viridian','cobalt','ruby'],edge:['cobalt','cyan'],signs:['flame','ship','sword'],rim:'gold'},{bg:['cobalt','night'],c:['viridian','ruby','cobalt'],edge:['cyan','amber'],signs:['eye','sun','skull']}],
  NVROSE=[{eye:['amber','ruby'],pet:['cobalt','ruby'],in:['cyan','amber'],dot:['amber','opal'],ring:['violet','cobalt'],gap:'night'},{eye:['opal','cyan'],pet:['ruby','violet','cobalt'],in:['amber','cyan','opal'],dot:['ruby','amber'],ring:['viridian','cobalt'],gap:'night'},
    {eye:['amber','violet'],pet:['cobalt','viridian'],in:['opal','amber'],dot:['opal','ruby'],ring:['ruby','violet'],gap:'night'}];
function naveGen(){sump=H-40;// (27 Dec) a rock map rolled first may have moved the water: the Nave's floor sits on the usual sump
  const R=hrand((Math.random()*2147483647)|0),mir=R()<.5,{T,r,Y0}=naveBones(R),w=r.w;
  if(mir){nvMirror(r);const f=a=>W-a,iv=q=>[f(q[1]),f(q[0]),...q.slice(2)];[T.L,T.R]=[f(T.R),f(T.L)];for(const k of['holes','gal','ledges','breach'])T[k]=T[k].map(iv);T.holes=T.holes.map(q=>[q[0],q[1],f(q[2]),q[3]]);T.rungs=T.rungs.map(([x,y,q])=>[f(x+q),y,q]);T.lad=(T.lad||[]).map(([x,a,b])=>[f(x+34),a,b]);
    T.start=iv(T.start);T.alt=iv(T.alt);if(T.beam)T.beam=iv(T.beam);T.mid=f(T.mid);if(T.pulpit)T.pulpit=f(T.pulpit);T.free=T.free.map(iv)}
  T.mir=mir;NS.tpl=T;nvEdges(r);for(const c of[hollow,gutsC,baCtx.canvas,back])c.getContext('2d').clearRect(0,0,W,H);
  for(let y=Y0;y<H;y++)for(let x=0,a=(y-Y0)*2*w,b=y*W;x<W;x++)solid[b+x]=r.t[a+x*2]?1:0;
  {const im=mctx.createImageData(W,H),u=new Uint32Array(im.data.buffer);for(let i=0;i<W*H;i++)if(solid[i])u[i]=0xffffffff;mctx.putImageData(im,0,0)}
  tctx.globalCompositeOperation='copy';tctx.drawImage(mask,0,0);tctx.globalCompositeOperation='source-in';tctx.fillStyle='#8c909a';tctx.fillRect(0,0,W,H);tctx.globalCompositeOperation='source-over';
  // the stone goes in as kit pieces, already at the brightness the kit is lifted to, so it is lit, scorched and carved like everything else
  const cw_=500,ch_=270,lut=NVS.map((p,i)=>i?(255<<24|p[2]<<16|p[1]<<8|p[0])>>>0:0);for(let ty=0;ty<r.h;ty+=ch_)for(let tx=0;tx<w;tx+=cw_){const q=Math.min(cw_,w-tx),s=Math.min(ch_,r.h-ty);let any=false,c=null;
      for(let y=0;y<s&&!any;y+=2)for(let x=0;x<q;x+=2)if(r.t[(ty+y)*w+tx+x]){any=true;break}if(!any)continue;
      c=mk(q,s);const g=c.getContext('2d'),im=g.createImageData(q,s),u=new Uint32Array(im.data.buffer);for(let y=0;y<s;y++)for(let x=0;x<q;x++)u[y*q+x]=lut[r.t[(ty+y)*w+tx+x]];g.putImageData(im,0,0);c._nsB=c;
      NS.kit.push({id:'NAVE',x:tx/2,y:Y0+ty/2,w:q/2,h:s/2,flip:false,body:c,solid:c,emis:null,light:null})}
  {const c=mk(W,r.h>>1),g=c.getContext('2d'),im=g.createImageData(W,r.h>>1),u=new Uint32Array(im.data.buffer);for(let y=0;y<r.h>>1;y++)for(let x=0;x<W;x++){const a=y*2*w+x*2;if(!r.t[a])continue;const v=(r.z[a]+r.z[a+1]+r.z[a+w]+r.z[a+w+1])>>2;u[y*W+x]=(255<<24|v<<16|v<<8|v)>>>0}g.putImageData(im,0,0);NS.carvH=[{x:0,y:Y0,c}]}
  // what the ordinary generator leaves behind for everyone else
  NS.falls=[];NS.sewers=[];NS.pools=[];NS.water=[];NS.gas=[];NS.sewerFit=0;S.gasq=[];rungM.fill(0);gratM.fill(0);waterM.fill(0);NS.labRungs=T.rungs;
  for(const[x,y,q]of T.rungs)for(let yy=y;yy<y+3;yy++)for(let xx=Math.max(0,x);xx<Math.min(W,x+q);xx++)rungM[yy*W+xx]=1;
  fixtures=[];barrels=[];puddles=[];struct.width=1;struct.height=1;carv.width=1;carv.height=1;rimDirty=true;
  naveWall(T,R);
  // promethium, and wet flags to catch the light
  const ok=(x,m)=>x>T.L+20&&x<T.R-20&&!T.holes.some(q=>x>q[0]-m&&x<q[1]+m)&&isSolid(x,T.F+1)&&!isSolid(x,T.F-1);
  for(let k=0;k<80&&barrels.length<Math.max(2,Math.round(4*W/W0));k++){const x=Math.round(T.L+30+R()*(T.R-T.L-60)),y=T.F-1;if(ok(x,16)&&ok(x-7,14)&&ok(x+7,14)&&Math.abs(x-(T.start[0]+T.start[1])/2)>150&&!barrels.some(b=>Math.abs(b.x-x)<120))barrels.push({x,y,vy:0,fuse:-1,alive:true})}
  for(let k=0;k<120&&puddles.length<16;k++){const x=T.L+20+R()*(T.R-T.L-40),pw=18+R()*26;if(ok(x,pw/2+6)&&ok(x-pw/2,8)&&ok(x+pw/2,8)&&!puddles.some(p=>Math.abs(p.x-x)<44))puddles.push({x,y:T.F,w:pw,rip:[]})}
  // coronas of candles on long chains, clear of the breaches: one over the altar, the rest down the nave
  const bx=i=>{const x=(T.mir?W-T.R:T.L)+i*T.bay+T.bay/2;return T.mir?W-x:x},ch=[],hang=(x,y)=>{x=Math.round(x);let a=NVC.roof+4;while(a<400&&isSolid(x,a))a++;if(a>=400||!isSolid(x,a-4))return;ch.push({x,y:Math.round(y),ay:a,vy:0,st:0,hit:[]})};
  hang((T.alt[0]+T.alt[1])/2,T.F-56-128);{const c=[];for(let i=1;i<T.n-2;i++)if(!T.breach.some(b=>b[2]===i))c.push(i);const want=W>1200?2:1;for(let q=0;q<want&&c.length;q++){const i=c.splice(R()*c.length|0,1)[0];hang(bx(i)+(R()-.5)*20,T.F-250-R()*40)}}
  S.nave={ch,br:[]};NAVE.src=S.nave;NAVE.shards=[]}
// windows, the wall they sit in, and where the sky gets through
function naveWall(T,R){const c=NAVE.wall||(NAVE.wall=mk(1,1)),ww=W*2,hh=(H-NVY)*2;c.width=ww;c.height=hh;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
  const B=NAVE.bays||(NAVE.bays={a:nvPaint(nvBay({seed:3}),NVB,250),b:nvPaint(nvBay({seed:8}),NVB,250),org:nvPaint(nvBay({seed:5,organ:1,noTri:1}),NVB,250),big:nvPaint(nvBay({seed:6,w:656,big:1,noTri:1,noAisle:1}),NVB,250)}),
    bx=i=>(T.mir?W-T.R:T.L)+i*T.bay,at=(x,w)=>T.mir?W-x-w:x;
  for(let i=0;i<T.n-2;i++)g.drawImage(i===0?B.org:i%2?B.a:B.b,at(bx(i),T.bay)*2,0);g.drawImage(B.big,at(bx(T.n-2),T.bay*2)*2,0);
  g.clearRect(0,0,ww,(NVC.roof+3-NVY)*2);
  // iron uprights behind the rungs
  for(const[x,yt,yb]of T.lad||[])for(const o of[3,29]){g.globalCompositeOperation='source-atop';g.fillStyle='#04060a';g.fillRect((x+o)*2-1,(yt-NVY)*2,7,(yb-yt)*2);g.fillStyle='#41516f';g.fillRect((x+o)*2,(yt-NVY)*2,4,(yb-yt)*2);g.globalCompositeOperation='source-over'}
  if(T.beam){g.globalCompositeOperation='source-atop';for(const s of[0,1]){const x=T.beam[s]+(s?-3:3),y1=T.beam[2]-3;for(let y=NVC.spring+20;y<y1;y+=5){g.fillStyle='#41516f';g.fillRect(x*2-((y/5|0)%2?3:1),(y-NVY)*2,(y/5|0)%2?6:3,8);g.fillStyle='#1a2336';g.fillRect(x*2,(y-NVY)*2+2,1,5)}}g.globalCompositeOperation='source-over';
    // the angel over the crossing, wings up, on the rood beam
    nvAngel(g,(T.beam[0]+T.beam[1]),(T.beam[2]-NVY)*2)}
  // the sky, where the vault is down
  for(const[a,b]of T.breach){const m=(a+b)/2+7,hw=(b-a)/2+4;const pts=k=>{const RR_=hrand(a*31+7),q=[],y1=NVC.spring-14;for(let y=NVY;y<=y1;y+=9){const u=(y-NVY)/(y1-NVY);q.push([m-(hw+k)*(1-u*u*.75)+(RR_()-.5)*13,y+(k?3:0)],[m-(hw+k)*(1-u*u*.75)+(RR_()-.5)*13,y+9+(k?3:0)])}const p2=[];for(let y=NVY;y<=y1;y+=9){const u=(y-NVY)/(y1-NVY);p2.push([m+(hw+k)*(1-u*u*.75)+(RR_()-.5)*13,y+9+(k?3:0)],[m+(hw+k)*(1-u*u*.75)+(RR_()-.5)*13,y+(k?3:0)])}return q.concat(p2.reverse()).map(([x,y])=>[Math.round(x)*2,Math.round((y-NVY))*2])};
    g.globalCompositeOperation='source-atop';g.fillStyle='#41516f';poly(g,pts(3));g.globalCompositeOperation='destination-out';g.fillStyle='#000';poly(g,pts(0));g.globalCompositeOperation='source-over'}
  // glass
  // (each design is drawn once a session; a window keeps its own copy to break)
  NAVE.win=[];const D=NAVE.designs||(NAVE.designs={}),des=(k,f)=>D[k]||(D[k]=f(hrand(k.length*7919+k.charCodeAt(k.length-1)*131+k.charCodeAt(0)))),add=(q,x,y,frame)=>{const o={x:Math.round(x),y:Math.round(y),w:q.w/2,h:q.h/2,q,pane:q.pane,n:q.n,frame,miss:[],lost:0};
    if(!q.avg){let r=0,a=0,b=0,m=0;for(const p of q.pane){if(p[3]<0)continue;const v=v2rgb(NVG[NVGK[p[3]]][p[4]]);r+=v[0]*p[2];a+=v[1]*p[2];b+=v[2]*p[2];m+=p[2]}const k=235/Math.max(r,a,b);q.avg=[r*k|0,a*k|0,b*k|0];q.m=m}o.avg=q.avg;o.m=q.m;NAVE.win.push(o)};
  const deal=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},sa=deal(NVSAINT.map((_,i)=>i)),ro=deal(NVROUND.map((_,i)=>i));let si=0,ri=0;const first=R()<.5?0:1;
  for(let i=1;i<T.n-2;i++){const sn=(i+first)%2===0,k=sn?sa[si++%sa.length]:ro[ri++%ro.length],q=des((sn?'s':'r')+k,rr=>nvWindow(Object.assign({kind:sn?'saint':'roundels'},(sn?NVSAINT:NVROUND)[k]),rr));add(q,at(bx(i)+T.bay/2-NVW.w/4,NVW.w/2),NVC.sill-NVW.sill/2,'lancet')}
  // the aisle's own windows, small and far: two to a bay, kept dim and above head height
  const far=deal([['cobalt','cyan'],['ruby','amber'],['viridian','cyan'],['violet','cobalt'],['cobalt','ruby']]);for(let i=0;i<T.n-2;i++)for(const s of[-1,1])add(des('far'+far[i%far.length].join(''),rr=>nvLight(rr,0,far[i%far.length],1)),at(bx(i)+T.bay/2+s*21-13,26),650,'far');
  const rx=T.mir?W-(bx(T.n-2)+T.bay):bx(T.n-2)+T.bay,rk=R()*NVROSE.length|0,rose=des('w'+rk,rr=>nvRose(200,NVROSE[rk],rr));add(rose,rx-rose.w/4,NVC.sill-154-rose.w/4,'rose');
  for(let k=-2;k<=2;k++)add(des('l'+(k+2),rr=>nvLight(rr,k)),rx+k*36-15,NVC.sill-42,'light');
  {const k=R()*NVROSE.length|0;add(des('o'+k,rr=>nvRose(66,NVROSE[k],rr)),at(bx(0)+T.bay/2-34,68),344,'oculus')}
  for(const o of NAVE.win){naveFrame(g,o);for(let k=0,n=R()*4|0;k<n;k++){const p=1+(R()*o.n|0),q=o.pane[p-1];if(q&&q[2]<420)o.miss.push(p)}naveFresh(o);naveStamp(g,o)}// a few panes long gone
  NAVE.lmDirty=true;NAVE.ls=null}
// a plain narrow light: a column of lozenges in one colour
function nvLight(R,k,c0,far){const w=far?52:60,h=far?112:92,q=nvGlass(w,h),A=far?nvArch(26,30,22,28):nvArch(30,34,26,31),c=c0||[['cobalt','cyan'],['ruby','amber'],['violet','opal']][Math.abs(k)],m=w/2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-m+600,v=y+600,i=y*w+x,p=Math.floor((u+v)/22),s=Math.floor((u-v+1100)/22),d=A(x,y);q.r[i]=nvK(d>-6?c[1]:c[(p+s)%2&&p%3===0?1:0]);if(d>-7.5&&d<-6||d<=-7.5&&((u+v)%22<2||(u-v+1100)%22<2)||d>-6&&y%16<2)q.l[i]=1}return nvLeadUp(q,(x,y)=>A(x,y)<0&&y<h-2,R,far?1:0)}
// the angel over the crossing: a hooded figure on the beam with its wings up, in the far wall's stone
function nvAngel(g,cx,by){const w=260,h=250,r={w,h,t:new Uint8Array(w*h)},X=w/2,Y=h-168;for(const s of[1,-1]){const P=(p,t)=>nvPl(r,p.map(([x,y])=>[X+s*x*1.2,Y+y*1.2]),t),lt=s<0?1:0;// lit from the left
    P([[10,50],[24,10],[42,-26],[62,-54],[80,-64],[92,-50],[95,-14],[90,26],[78,58],[60,86],[40,98],[22,92]],1);P([[14,50],[27,12],[45,-24],[64,-50],[79,-59],[88,-47],[91,-14],[86,25],[75,56],[58,82],[40,93],[24,87]],3+lt);
    for(let k=0;k<7;k++){const a=k/6;P([[30+a*26,80-a*22],[34+a*26,82-a*24],[88-a*4,-40+k*17],[84-a*4,-44+k*17]],1)}
    P([[14,50],[27,12],[45,-24],[56,-32],[62,-8],[54,24],[38,48],[22,62]],4+lt);for(let k=0;k<4;k++)P([[20+k*6,56-k*8],[22+k*6,58-k*8],[60-k*2,-14+k*13],[58-k*2,-18+k*13]],2);
    P([[14,50],[27,12],[45,-24],[64,-50],[79,-59],[82,-55],[66,-44],[49,-20],[32,14],[20,48]],6+lt)}
  nvSaint(r,X,Y,1.2);const c=nvPaint(r,NVB,250);g.save();g.globalCompositeOperation='source-atop';g.drawImage(c,Math.round(cx-w/2),Math.round(by-h+4));g.restore()}
// stone round an opening, then the glass over it
function naveFrame(g,o){const x=o.x*2,y=(o.y-NVY)*2,w=o.w*2,h=o.h*2,c=mk(w+40,h+40),q=c.getContext('2d'),im=q.createImageData(w+40,h+40),u=new Uint32Array(im.data.buffer),put=(i,t)=>{const p=NVB[t];u[i]=(250<<24|p[2]<<16|p[1]<<8|p[0])>>>0},cx=w/2+20;
  const A=o.frame==='lancet'?nvArch(cx,NVW.ys+20,NVW.a,NVW.rise):o.frame==='light'?nvArch(cx,54,26,31):o.frame==='far'?nvArch(cx,50,22,28):null,rad=w/2-2,bot=o.frame==='lancet'?NVW.sill+20:h+18;
  for(let j=0;j<h+40;j++)for(let i=0;i<w+40;i++){const d=A?(j>bot?1e9:A(i,j)):Math.sqrt((i+.5-cx)**2+(j+.5-cx)**2)-rad,k=j*(w+40)+i,dp=o.frame==='light'?9:o.frame==='far'?6:18;if(d<-1||d>dp)continue;put(k,d<2?1:d<dp*.35?4:d<dp*.42?1:d<dp*.8?7:d<dp*.88?5:1);if(d>dp*.42&&d<dp*.8&&d<dp*.55)put(k,8)}
  q.putImageData(im,0,0);g.globalCompositeOperation='source-atop';g.drawImage(c,x-20,y-20);g.globalCompositeOperation='source-over';
  const e=o.avg.map(v=>v*.34|0);o.rim=`rgb(${e})`;// the splay catches the glass's own colour
  g.globalCompositeOperation='source-atop';g.strokeStyle=o.rim;g.lineWidth=1.5;g.beginPath();if(!A)g.arc(x+w/2,y+w/2,rad+3,0,7);else for(let j=0;j<h;j++){}g.stroke();g.globalCompositeOperation='source-over';
  // the opening itself starts as night
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';if(A){for(let j=0;j<h;j++){let a=-1;for(let i=0;i<w+40;i++)if(A(i,j+20)<-1&&j+20<=bot-1){if(a<0)a=i;}else if(a>=0){g.fillRect(x-20+a,y+j,i-a,1);a=-1}}}else{g.beginPath();g.arc(x+w/2,y+w/2,rad,0,7);g.fill()}g.globalCompositeOperation='source-over'}
function naveStamp(g,o){g.drawImage(o.c,o.x*2,(o.y-NVY)*2)}
// a window as the match began: the design, less the panes this church had already lost
function naveFresh(o){const q=o.q,w=q.w,h=q.h;if(!o.c)o.c=mk(w,h);const g=o.c.getContext('2d',{willReadFrequently:true});g.globalCompositeOperation='copy';g.drawImage(q.c,0,0);g.globalCompositeOperation='source-over';o.id=q.id.slice();o.lost=0;
  if(o.miss.length){const im=g.getImageData(0,0,w,h),u=new Uint32Array(im.data.buffer);for(let i=0;i<u.length;i++)if(o.id[i]>0&&o.miss.includes(o.id[i])){u[i]=0;o.id[i]=-1}g.putImageData(im,0,0)}}
/* ---- breaking it. S.nave.br lists every blast that reached the glass, so a loaded match (or a watcher's) rebuilds the same holes ---- */
function naveSync(){if(!S.nave||NAVE.src===S.nave)return;NAVE.src=S.nave;if(!naveOn())return;for(const o of NAVE.win){naveFresh(o);naveRestamp(o)}for(const[x,y,r]of S.nave.br)naveBreak(x,y,r,true);NAVE.lmDirty=true;NAVE.ls=null;LIT.key=null}
function naveGlassAt(x,y){if(!naveOn())return false;for(const o of NAVE.win){const i=Math.floor((x-o.x)*2),j=Math.floor((y-o.y)*2);if(i>=0&&j>=0&&i<o.c.width&&j<o.c.height&&o.id[j*o.c.width+i]>=0)return true}return false}
function naveRestamp(o){const g=NAVE.wall.getContext('2d'),w=o.c.width,h=o.c.height,x=o.x*2,y=(o.y-NVY)*2;// wipe the old glass (full alpha only; the stone round it stays), then lay down what's left
  const im=g.getImageData(x,y,w,h),d=im.data,s=o.c.getContext('2d').getImageData(0,0,w,h).data;for(let i=0;i<w*h;i++){if(o.q.id[i]<0&&!s[i*4+3])continue;const k=i*4;d[k]=s[k];d[k+1]=s[k+1];d[k+2]=s[k+2];d[k+3]=s[k+3]}g.putImageData(im,x,y);litDirty(o.x-2,o.y-2,o.x+o.w+2,o.y+o.h+2)}
// how much glass a blast takes (texels). Whole panes go with it: the hole follows the lead
function naveBreak(cx,cy,r,quiet){let all=0;const sd=Math.round(cx)*31+Math.round(cy)*17+Math.round(r);
  for(const o of NAVE.win){if(cx+r<o.x||cx-r>o.x+o.w||cy+r<o.y||cy-r>o.y+o.h)continue;const w=o.c.width,h=o.c.height,ox=(cx-o.x)*2,oy=(cy-o.y)*2,R2=r*2,cnt=new Uint16Array(o.n+1),g=o.c.getContext('2d'),im=g.getImageData(0,0,w,h),u=new Uint32Array(im.data.buffer),
      rad=(dx,dy)=>{const k=Math.floor((Math.atan2(dy,dx)+3.2)*3.2);return R2*(.80+.26*v2h(k,sd,2))},x0=Math.max(0,ox-R2*1.1|0),x1=Math.min(w,ox+R2*1.1),y0=Math.max(0,oy-R2*1.1|0),y1=Math.min(h,oy+R2*1.1);
    const hit=(x,y)=>{const dx=(x&~3)+2-ox,dy=(y&~3)+2-oy;return dx*dx+dy*dy<rad(dx,dy)**2};for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const p=o.id[y*w+x];if(p>0&&hit(x,y))cnt[p]++}
    const gone=new Uint8Array(o.n+1);for(let p=1;p<=o.n;p++)if(cnt[p]&&cnt[p]>o.pane[p-1][2]*(.66+.3*v2h(p,sd,4)))gone[p]=1;let n=0;
    for(let i=0;i<w*h;i++){const p=o.id[i];if(p<0)continue;const x=i%w,y=(i-x)/w;
      if(p===0){// lead holds on where a pane still does; bare ends are snapped short
        const dx=x+.5-ox,dy=y+.5-oy,q=dx*dx+dy*dy;if(q>R2*R2*1.6)continue;let keep=false;for(const j of[i-1,i+1,i-w,i+w,i-2,i+2,i-2*w,i+2*w])if(o.id[j]>0&&!gone[o.id[j]]&&!hit(j%w,(j/w)|0)){keep=true;break}if(keep||(q>R2*R2*.55&&v2h(x>>3,y>>3,sd)<.3))continue;u[i]=0;o.id[i]=-1;continue}
      if(gone[p]||(x>=x0&&x<x1&&y>=y0&&y<y1&&hit(x,y))){if(!quiet&&n%46===0&&NAVE.shards.length<260)naveShard(o.x+x/2,o.y+y/2,u[i],cx,cy);u[i]=0;o.id[i]=-1;o.lost++;n++}}
    if(!n)continue;all+=n;{const e=6,X0=Math.max(e,x0-8),X1=Math.min(w-e,x1+8),Y0=Math.max(e,y0-8),Y1=Math.min(h-e,y1+8);for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const i=y*w+x;if(o.id[i]<=0)continue;const nr=!(u[i-2]>>>24)||!(u[i+2]>>>24)||!(u[i-2*w]>>>24)||!(u[i+2*w]>>>24),fr=!nr&&(!(u[i-e]>>>24)||!(u[i+e]>>>24)||!(u[i-e*w]>>>24)||!(u[i+e*w]>>>24));if(!nr&&!fr)continue;const c=u[i],k=nr?.18:.58;u[i]=(255<<24|((c>>16&255)*k)<<16|((c>>8&255)*k)<<8|(c&255)*k)>>>0}}g.putImageData(im,0,0);naveRestamp(o);naveLo(o);naveRelight(o.x-24,o.y-24,o.x+o.w+24,o.y+o.h+24)}
  return all}
function naveShard(x,y,c,cx,cy){const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,s=40+RR()*150;NAVE.shards.push({x,y,vx:dx/d*s+(RR()-.5)*60,vy:dy/d*s*.7-50-RR()*70,s:1.2+RR()*2.6,c:`rgb(${c&255},${c>>8&255},${c>>16&255})`,l:2.6+RR()*2.4,b:0,p:RR()*6})}
// carve() calls this for every blast, carveLine() for every cut. Chains and coronas are sim; the glass is only what you see
function naveCarve(cx,cy,r){if(S.esc)towerSmash(cx,cy,r);if(!S.nave)return;naveSync();if(naveOn())naveRelight(cx-r*1.6,cy-r*1.6,cx+r*1.6,cy+r*1.6);
  for(const c of S.nave.ch)if(c.st===0&&((Math.abs(c.x-cx)<r+2&&cy+r>c.ay&&cy-r<c.y)||(Math.abs(c.x-cx)<r*.8+22&&Math.abs(c.y-cy)<r*.8+9)))naveCut(c);
  if(!naveOn())return;
  if(r<9)return;if(NAVE.win.some(o=>cx+r>o.x&&cx-r<o.x+o.w&&cy+r>o.y&&cy-r<o.y+o.h)){const b=[Math.round(cx),Math.round(cy),Math.round(r)],n=naveBreak(b[0],b[1],b[2]);
    if(n>60){S.nave.br.push(b);if(S.nave.br.length>120)S.nave.br.shift();sfx('glass',n);if(n>1400&&typeof roseEvent==='function')roseEvent('glass',{x:cx,y:cy})}}
  naveChar(cx,cy,r)}
function naveCarveLine(x0,y0,x1,y1,r){if(!S.nave&&!S.esc)return;const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/Math.max(14,r*1.3)));for(let i=0;i<=n;i++)naveCarve(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,r)}
/* A blast knocks stones out of the far wall. (30 Dec, Jarred: "The Nave destruction still feels incongruent with the rest of the world. It's very vector-y and coded") It was a black
   polygon with a few squares in it. Now it goes stone by stone, on the wall's own courses: whole ones drop out and show the rubble the wall is packed with, the ones round the edge lose
   their corners, the lip above throws a shadow and the ledge below catches the light, and soot is dithered over what's left. Only the biggest go through to the sky. Drawing only */
const NVCH={ch:16,bw:42,out:.8,chip:1.12,soot:1.62,sky:58};
function naveChar(cx,cy,r){const g=NAVE.wall.getContext('2d',{willReadFrequently:true}),C=NVCH,X=cx*2,Y=(cy-NVY)*2,k=r*2*.92,m=k*C.soot;if(Y+k<0||k<8)return;
  const x0=Math.max(0,Math.floor(X-m)),y0=Math.max(0,Math.floor(Y-m)),x1=Math.min(NAVE.wall.width,Math.ceil(X+m)),y1=Math.min(NAVE.wall.height,Math.ceil(Y+m)),w=x1-x0,h=y1-y0;if(w<4||h<4)return;
  const im=g.getImageData(x0,y0,w,h),d=im.data,S_=new Uint8Array(w*h),B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],sd=(cx|0)*7+(cy|0)*13,deep=r>C.sky?(r-30)/r*.8:0;
  // S_: 0 left alone, 1 out, 2 out and through to the sky
  for(let y=0;y<h;y++){const wy=y+y0,row=Math.floor(wy/C.ch),b=Math.round(C.bw*(.78+.5*v2h(row,3,3))),off=Math.floor(v2h(row,3,5)*b);
    for(let x=0;x<w;x++){const i=y*w+x,a=d[i*4+3];if(a<200||a>252)continue;const wx=x+x0,q=Math.floor((wx+off)/b),mx=(q+.5)*b-off,my=(row+.5)*C.ch,D=Math.hypot(mx-X,(my-Y)*1.06)/k+(v2h(q,row,sd)-.5)*.34;
      if(D<C.out)S_[i]=deep&&D<deep?2:1;
      else if(D<C.chip){const e=Math.hypot(wx-X,wy-Y)/k+(v2h(wx>>2,wy>>2,sd)-.5)*.3+(v2h(wx>>1,wy>>1,sd+1)-.5)*.1;if(e<.86)S_[i]=1}}}
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:S_[y*w+x],put=(i,c)=>{d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,s=S_[i],wx=x+x0,wy=y+y0;
    if(s===2){d[i*4+3]=0;continue}
    if(s===1){// the packing: small rough stones in dark mortar, a course or two back
      let a=1e9,b=1e9,n=0,ax=0,ay=0;const I=Math.floor(wx/12),J=Math.floor(wy/9);for(let v=J-1;v<=J+1;v++)for(let u=I-1;u<=I+1;u++){const px=(u+.5+(v2h(u,v,31)-.5)*.8)*12,py=(v+.5+(v2h(u,v,32)-.5)*.8)*9,e=Math.max(Math.abs(px-wx)*.62,Math.abs(py-wy)*.95)+Math.abs(px-wx)*.2;if(e<a){b=a;a=e;n=v2h(u,v,33);ax=px;ay=py}else if(e<b)b=e}
      let t=b-a<1.1?1:n<.42?2:n<.86?3:4;if(t>1&&wy<ay-1&&b-a<2.6)t++;
      let up=99;for(let z=1;z<=12;z++)if(!at(x,y-z)){up=z;break}if(up<=4)t=1;else if(up<=9&&B4[(wy&3)*4+(wx&3)]<10)t=Math.max(1,t-1);
      if(!at(x-1,y)||!at(x-2,y))t=1;if(at(x,y+1)===2||at(x+1,y)===2)t=5;put(i,NVB[t]);continue}
    const a=d[i*4+3];if(a<200||a>252)continue;
    // the broken edge: a ledge catches the light, an overhang doesn't
    if(at(x,y-1)){put(i,NVB[7]);continue}if(at(x,y-2)){put(i,NVB[6]);continue}
    if(at(x,y+1)||at(x+1,y)||at(x-1,y)){put(i,NVB[2]);continue}
    const D=Math.hypot(wx-X,wy-Y)/k,q=(C.soot-D)/(C.soot-.9);if(q>0&&B4[(wy>>1&3)*4+(wx>>1&3)]<q*13){d[i*4]*=.7;d[i*4+1]*=.7;d[i*4+2]*=.73}}
  g.putImageData(im,x0,y0);const K=m/2;
  for(const o of NAVE.win)if(cx+K>o.x&&cx-K<o.x+o.w&&cy+K>o.y&&cy-K<o.y+o.h)naveRestamp(o);litDirty(cx-K,cy-K,cx+K,cy+K)}

/* ---- the light: every shaft in the building, baked to one small map. Down each beam the glass above adds its colour, stone in the way
   takes a bright pool and casts a shadow, and moonlight comes in wherever the roof is open. Runs again only when something breaks ---- */
const NVQ=3;// one cell of light is this many px
function naveRelight(x0,y0,x1,y1){// only the beams that cross the damage are worked out again
  const a=(x0-NVC.light.slope*y1)/NVQ-4,b=(x1-NVC.light.slope*y0)/NVQ+4,d=NAVE.lmBand;if(NAVE.lmDirty)return;NAVE.lmBand=d?[Math.min(d[0],a),Math.max(d[1],b)]:[a,b]}
// one window's colours at the size of the light map
function naveLo(o){const L=NAVE.ls;if(!L)return;const x0=Math.floor(o.x/NVQ),y0=Math.floor(o.y/NVQ),w=Math.ceil(o.w/NVQ)+1,h=Math.ceil(o.h/NVQ)+1,c=NAVE.lc||(NAVE.lc=mk(1,1));c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha=o.frame==='rose'||o.frame==='far'?.5:1;g.drawImage(o.c,o.x/NVQ-x0,o.y/NVQ-y0,o.w/NVQ,o.h/NVQ);
  const d=g.getImageData(0,0,w,h).data,S_=12;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=L.gw||Y>=L.gh)continue;const i=(Y*L.gw+X)*4,k=(y*w+x)*4,m=((Y/S_|0)*L.sw+(X/S_|0))*3,a=d[k+3]/255;for(let c=0;c<3;c++){const v=d[k+c]*a;L.sm[m+c]+=(v-L.s[i+c])/(S_*S_);L.s[i+c]=v}L.s[i+3]=a>.03?1:0}}
function naveBake(){const T=NS.tpl,gw=Math.ceil(W/NVQ),gh=Math.ceil(H/NVQ),K=NVC.light;let L=NAVE.ls;if(!L||L.gw!==gw){const sw=Math.ceil(gw/12),sh=Math.ceil(gh/12);L=NAVE.ls={gw,gh,sw,sh,s:new Float32Array(gw*gh*4),sm:new Float32Array(sw*sh*3)};for(const o of NAVE.win)naveLo(o);NAVE.lmDirty=true}
  const off=Math.ceil(gh*K.slope)+2,n=gw+off+2,full=NAVE.lmDirty||!NAVE.lm||NAVE.lm.length!==gw*gh*4,out=full&&(!NAVE.lm||NAVE.lm.length!==gw*gh*4)?new Uint8Array(gw*gh*4):NAVE.lm,k0=full?1:Math.max(1,Math.floor(NAVE.lmBand[0]+off)),k1=full?n-1:Math.min(n-1,Math.ceil(NAVE.lmBand[1]+off));NAVE.lmDirty=false;NAVE.lmBand=null;
  const A=new Float32Array(n*4);for(let k=0;k<n;k++)A[k*4+3]=K.moon;const s=L.s,sm=L.sm,sw=L.sw,sh=L.sh,xi=T.L-NVC.shell+4,xo=T.R+NVC.shell-4,gn=K.glass/255;
  // each beam k runs down and to the right; a cell sits between beams k-1 and k
  for(let y=0;y<gh;y++){const sl=K.slope*y,fi=Math.floor(sl),f=sl-fi,g=1-f,wy=Math.min(H-1,y*NVQ+1),in_=wy>NVC.roof+6,xa=Math.max(0,k0+fi-off),xb=Math.min(gw,k1+1+fi-off),gy=Math.max(0,Math.min(sh-1.001,(y+.5)/12-.5)),gy0=gy|0,gfy=gy-gy0;
    for(let x=xa;x<xb;x++){const k=(x-fi+off)*4,i=(y*gw+x)*4,wx=Math.min(W-1,x*NVQ+1),so=solid[wy*W+wx];if(s[i+3])for(let c=0;c<3;c++){const v=s[i+c]*gn;A[k+c]+=v*g;A[k-4+c]+=v*f}
      const kk=k>>2;let r=A[k]*g+A[k-4]*f,gg=A[k+1]*g+A[k-3]*f,bb=A[k+2]*g+A[k-2]*f;const mn=(r<gg?r<bb?r:bb:gg<bb?gg:bb)*K.wash,p=A[k+3]*g+A[k-1]*f;
      r=(r-mn)*K.sat+.56*p;gg=(gg-mn)*K.sat+.7*p;bb=(bb-mn)*K.sat+.95*p;// overlapping colours wash out to white: take most of the white back out
      if(so){r*=K.pool;gg*=K.pool;bb*=K.pool;for(let c=0;c<3;c++){A[k+c]*=.62;A[k-4+c]*=.62}A[k+3]*=.55;A[k-1]*=.55}
      if(!full&&(kk<=k0||kk>=k1))continue;// the band's own edges are missing a neighbour
      if(!in_||wx<xi||wx>xo){out[i]=out[i+1]=out[i+2]=out[i+3]=0;continue}
      const gx=Math.max(0,Math.min(sw-1.001,(x+.5)/12-.5)),gx0=gx|0,gfx=gx-gx0,m=(gy0*sw+gx0)*3,e=K.glow/255,mx=Math.max(r,gg,bb),q=c=>((sm[m+c]*(1-gfx)+sm[m+3+c]*gfx)*(1-gfy)+(sm[m+sw*3+c]*(1-gfx)+sm[m+sw*3+3+c]*gfx)*gfy)*e;
      const vf=so?1:Math.min(1,Math.max(0,(wy-NVC.roof-6)/120));/* out in the open sky a shaft has nothing to show up on: it gathers as it comes in */r=(r+q(0))*127*vf;gg=(gg+q(1))*127*vf;bb=(bb+q(2))*127*vf;out[i]=r>255?255:r;out[i+1]=gg>255?255:gg;out[i+2]=bb>255?255:bb;out[i+3]=so?0:mx>.49?255*vf:mx*520*vf}
    for(let k=Math.max(0,k0-1)*4;k<(k1+1)*4;k++)A[k]*=K.fade}
  NAVE.lm=out;NAVE.gw=gw;NAVE.gh=gh;NAVE.lmVer=(NAVE.lmVer||0)+1;NAVE.lmC=null}
// called by the lit renderer while it adds up the frame's lights: one more light, the shape of the whole church
function naveLM(ls){if(!naveOn())return;const gl=LIT.gl;if(NAVE.lmDirty||NAVE.lmBand||!NAVE.lm)naveBake();
  if(!NAVE.prog||NAVE.pgl!==gl){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(x));return x},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 v;uniform sampler2D t;uniform float s;layout(location=0) out vec4 o;layout(location=1) out vec4 o2;void main(){vec4 q=texture(t,v);vec3 c=q.rgb*2.*s;o=vec4(c,q.a);float w=dot(c,vec3(.3,.59,.11));o2=vec4(normalize(vec3(-.409,-.913,.35))*w,w);}'));
    gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);NAVE.prog=p;NAVE.pgl=gl;NAVE.ut=gl.getUniformLocation(p,'t');NAVE.us=gl.getUniformLocation(p,'s');NAVE.tex=gl.createTexture();NAVE.texVer=-1}
  gl.useProgram(NAVE.prog);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,NAVE.tex);
  if(NAVE.texVer!==NAVE.lmVer){NAVE.texVer=NAVE.lmVer;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,NAVE.gw,NAVE.gh,0,gl.RGBA,gl.UNSIGNED_BYTE,NAVE.lm);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
  gl.uniform1i(NAVE.ut,0);gl.uniform1f(NAVE.us,ls);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindTexture(gl.TEXTURE_2D,LIT.T.alb)}// unit 0 is the stone's
// the wall and its glass ride in the texture the lit renderer keeps for lit windows; the shader tells them apart by alpha
function naveEmis(g,K){g.save();g.setTransform(K/2,0,0,K/2,0,0);g.imageSmoothingEnabled=false;g.globalCompositeOperation='copy';g.drawImage(NAVE.wall,0,NVY*2);g.restore()}
function naveFlush(x0,y0,w,h){const gl=LIT.gl,K=LIT.px?LIT.G:2,c=NAVE.pc||(NAVE.pc=mk(1,1)),ax=Math.floor(x0*K),ay=Math.floor(y0*K),aw=Math.ceil(w*K),ah=Math.ceil(h*K);c.width=aw;c.height=ah;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.setTransform(K/2,0,0,K/2,-ax,-ay);g.drawImage(NAVE.wall,0,NVY*2);
  gl.bindTexture(gl.TEXTURE_2D,LIT.T.emis);gl.texSubImage2D(gl.TEXTURE_2D,0,ax,ay,gl.RGBA,gl.UNSIGNED_BYTE,c)}
// without the lit renderer: the same wall and the same light, laid on flat
function naveFlat(){if(!naveOn())return;ctx.drawImage(NAVE.wall,0,NVY,W,H-NVY);if(NAVE.lmDirty||NAVE.lmBand||!NAVE.lm)naveBake();if(!NAVE.lmC){const c=NAVE.lmC=mk(NAVE.gw,NAVE.gh),g=c.getContext('2d'),im=g.createImageData(NAVE.gw,NAVE.gh);for(let i=0;i<NAVE.lm.length;i+=4){im.data[i]=NAVE.lm[i];im.data[i+1]=NAVE.lm[i+1];im.data[i+2]=NAVE.lm[i+2];im.data[i+3]=70}g.putImageData(im,0,0)}ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(NAVE.lmC,0,0,W,H);ctx.restore()}
function naveLights(L){if(!naveOn())return;for(const o of NAVE.win){if(o.frame==='far'||o.frame==='light')continue;const k=Math.max(0,1-o.lost/o.m);if(k>.05)L.push({x:o.x+o.w/2,y:o.y+o.h*.62,r:o.frame==='rose'?180:o.frame==='lancet'?120:46,c:o.avg,i:(o.frame==='rose'?.5:.34)*k,h:.02})}
  if(S.nave)for(const c of S.nave.ch)if(c.st<2)L.push({x:c.x,y:c.y-4,r:150,c:[255,178,96],i:.62*(.94+.06*Math.sin(time*5.1+c.ay+c.x)),h:.05})}

/* ---- chandeliers (sim) ---- */
function naveCut(c){if(c.st)return;c.st=1;c.vy=0;sfx('clank')}
function naveBusy(){return!!(S.nave&&S.nave.ch.some(c=>c.st===1))}
function nvSegNear(x0,y0,x1,y1,c){// does a straight shot cross the corona or its chain?
  const dx=x1-x0,dy=y1-y0;for(const[bx0,by0,bx1,by1]of[c.lamp?[c.x-24,c.y-72,c.x+24,c.y+6]:[c.x-23,c.y-9,c.x+23,c.y+7],[c.x-2.5,c.ay,c.x+2.5,c.y]]){let a=0,b=1,ok=true;for(const[p,d,lo,hi]of[[x0,dx,bx0,bx1],[y0,dy,by0,by1]]){if(d===0){if(p<lo||p>hi)ok=false}else{let t0=(lo-p)/d,t1=(hi-p)/d;if(t0>t1){const q=t0;t0=t1;t1=q}a=Math.max(a,t0);b=Math.min(b,t1)}}if(ok&&a<=b)return true}return false}
function naveUpdate(dt){if(!S.nave)return;naveSync();{const a=S.active;if(a&&a.vw!==S.turnN&&(S.phase==='aim'||S.phase==='retreat')&&naveHigh().includes(a)){a.vw=S.turnN;texts.push({x:a.x,y:a.y-58,txt:'The vault is cracking',life:2.6,col:'#e6d3a0',small:true});for(let i=0;i<6;i++)debris(a.x+rnd(-16,16),a.y+2);sfx('clank')}}const D=NVC.drop;
  for(const c of S.nave.ch){
    if(c.st===0){if(!isSolid(c.x,c.ay-3)&&!isSolid(c.x-3,c.ay-3)&&!isSolid(c.x+3,c.ay-3)){naveCut(c);continue}
      for(const p of projs)if(p._px!==undefined&&p.x>c.x-70&&p.x<c.x+70&&nvSegNear(p._px,p._py,p.x,p.y,c)){naveCut(c);sparks(p.x,p.y,8);break}
      if(!c.st)for(const q of[tracers,beams]){for(const b of q)if(nvSegNear(b.x0,b.y0,b.x1,b.y1,c)){naveCut(c);sparks(c.x,c.y,8);break}if(c.st)break}
    }else if(c.st===1){c.vy=Math.min(c.vy+D.g*dt,900);const n=Math.max(1,Math.ceil(c.vy*dt));let land=false;for(let k=0;k<n&&!land;k++){if(isSolid(c.x,c.y+8)||isSolid(c.x-15,c.y+8)||isSolid(c.x+15,c.y+8)){land=true;break}c.y+=c.vy*dt/n}
      const hitAt=(t,i,reach)=>{if(!t.alive||t.podded||c.hit.includes(i)||(t.gin!==undefined&&t.gin<1))return;if(Math.abs(t.x-c.x)>reach+(t.bw||0)||t.y<c.y-6||t.y-(t.bh||BH)>c.y+12)return;c.hit.push(i);hurt(t,D.dmg);const s=Math.sign(t.x-c.x)||(i%2?1:-1);shove(t,s*D.shove,-90);if(!c.told&&S.active&&foe(S.active.team,t.team)){c.told=1;if(typeof roseEvent==='function')roseEvent('chandelier',{x:c.x,y:c.y})}};
      if(c.vy>90)troopers.forEach((t,i)=>hitAt(t,i,20));
      if(land){const hard=c.vy>150;c.st=2;c.vy=0;if(hard){troopers.forEach((t,i)=>hitAt(t,i,D.reach));for(let k=0;k<D.fires;k++)addFire(c.x+(k-(D.fires-1)/2)*15,c.y+5);shake=Math.min(18,shake+9);sfx('corona');puff(c.x-12,c.y+7);puff(c.x+12,c.y+7);sparks(c.x,c.y+4,18);boom={x:c.x,y:c.y,t:.7};flashes.push({x:c.x,y:c.y,r:120,c:FIRE,life:.35,max:.35,i:.9})}}
      else if(c.y>sump){c.st=3;splash(c.x,sump);steam(c.x,sump,14);sfx('gloomp')}
    }else if(c.st===2&&![-15,0,15].some(d=>isSolid(c.x+d,c.y+8)||isSolid(c.x+d,c.y+9))){c.st=1;c.vy=0}}}

/* ---- where people stand (sim) ---- */
function naveTop(y){return naveOn()?Math.max(y,NVC.spring+20):y}// nobody and nothing is placed on the roof
function naveStands(x0,x1,y0,y1){return tplStands(Math.max(NS.tpl.L+8,x0),Math.min(NS.tpl.R-8,x1),Math.max(NVC.spring+20,y0),y1,false)}
function naveZones(){const T=NS.tpl,all=naveStands(T.L,T.R,0,sump-60),hole=x=>T.holes.some(h=>x>h[0]-10&&x<h[1]+10),z={floor:[],gal:[],altar:[],high:[]};for(const p of all){const[x,y]=p;if(isRung(x,y+1))continue;if(y<T.G-40)z.high.push(p);else if(y<T.G+12)z.gal.push(p);else if(x>T.alt[0]-8&&x<T.alt[1]+80&&y<T.F-40&&x>=T.alt[0]-60)z.altar.push(p);else if(!hole(x)||y>T.F-4)z.floor.push(p)}return z}
function naveSpawn(){const z=naveZones(),used=[],gap0=Math.min(120,(W-200)/troopers.length*1.5);
  troopers.forEach((t,i)=>{const u=Math.random(),k=u<.5?'floor':u<.8?'gal':u<.92?'altar':'high';let p=null;for(const g of[gap0,gap0*.7,gap0*.45,24]){for(const q of[k,'floor','gal','altar']){p=z[q].length?tplPick(z[q].filter(s=>!NS.tpl.holes.some(h=>s[0]>h[0]-34&&s[0]<h[1]+34)),used,g):null;if(p)break}if(p)break}
    if(!p)return;t.x=p[0];t.y=p[1];t.face=t.x<W/2?1:-1;used.push(t)})}
function naveSpot(role,taken){const T=NS.tpl,z=naveZones(),W1=T.start,off=p=>!(p[0]>W1[0]&&p[0]<W1[1]+(T.mir?0:30)),far=p=>Math.abs(p[0]-(W1[0]+W1[1])/2)>T.bay*1.7,pick=(l,g=20)=>tplPick(l,taken,g);
  if(role==='start')return tplStart(z.floor.filter(p=>p[0]>W1[0]&&p[0]<W1[1]&&!T.holes.some(h=>p[0]>h[0]-14&&p[0]<h[1]+14)),taken)||tplStart(z.floor.filter(p=>!far(p)),taken);
  if(role==='boss')return pick(z.altar.filter(p=>p[0]>T.alt[0]+24&&p[0]<T.alt[1]-24&&Math.abs(p[1]-(T.alt[2]-1))<3),30)||pick(z.altar);
  if(role==='altar')return pick(z.altar.filter(p=>p[1]<T.F-50))||pick(z.altar);
  if(role==='gallery')return pick(z.gal.filter(far))||pick(z.high.filter(far))||pick(z.altar);
  if(role==='ledge')return pick(z.high.filter(far))||pick(z.gal.filter(far))||pick(z.altar);
  return pick(z.floor.filter(p=>far(p)&&off(p)))||pick(z.gal.filter(far))||pick(z.floor.filter(off))}
function naveRole(o){const r=Math.random();if(o.warden)return'boss';if(o.boss||o.prior)return'altar';if(risenRusher(o))return r<.62?'nave':r<.85?'gallery':'altar';return r<.45?'gallery':r<.65?'ledge':'altar'}
// supplies come down through the holes in the vault, wherever there's dry stone under one
function naveDrop(avoid){const ok=[];for(let x=NS.tpl.L+12;x<NS.tpl.R-12;x+=4){const y=surf(x);if(y>NVC.spring+20&&y<sump-30&&surf(x-6)>NVC.spring+20&&surf(x+6)>NVC.spring+20&&!isSolid(x,y-30)&&!avoid.some(a=>Math.abs(a-x)<34))ok.push([x,y])}
  if(!ok.length)return null;let best=null,bd=-1;for(let i=0;i<8;i++){const[x,y]=ok[Math.floor(Math.random()*ok.length)];let d=1e9;for(const t of troopers)if(t.alive)d=Math.min(d,Math.hypot(t.x-x,t.y-y));if(d>bd){bd=d;best=x}if(d>=CRATE_CLEAR)break}return best}
/* (28 Dec, Jarred: "The Nave level totally fucks enemies up if you fly up to the top") the top of the vault is out of reach of everything that claws. So it isn't
   somewhere to stay: stand on it and it cracks, and as your turn ends it drops you through. One shot from up there, then you're in among them. The Ascent only */
const naveHigh=()=>naveOn()&&S.cfg&&S.cfg.gaunt&&GT?troopers.filter(t=>t.team===GT.me&&t.alive&&t.hp>0&&!t.podded&&t.y<NVC.spring+10&&!t.air&&isSolid(t.x,t.y+2)):[];
function naveVault(){const L=naveHigh();S.ev={k:'vault',t:0,i:L.map(t=>troopers.indexOf(t))};for(const t of L){for(let i=0;i<12;i++)debris(t.x+rnd(-20,20),t.y+2);puff(t.x-10,t.y);puff(t.x+10,t.y)}if(L.length){sfx('clank');shake=Math.min(12,shake+6)}}
function naveVaultStep(e,dt){e.t+=dt;if(!e.go){if(e.t<.7)return;e.go=1;for(const i of e.i){const t=troopers[i];if(!t||!t.alive)continue;let gap=0;for(let y=t.y;y<NVC.spring+120&&gap<40;y+=10){if(isSolid(t.x,y+4)||isSolid(t.x-8,y+4)||isSolid(t.x+8,y+4)){carve(t.x,y+6,19,true,true);gap=0}else gap+=10}for(let q=0;q<16;q++)debris(t.x+rnd(-16,16),t.y+rnd(0,40));t.air=true;t.fy=undefined}sfx('gloomp');shake=Math.min(18,shake+9);return}
  if(e.t<1.1||troopers.some(t=>t.alive&&(t.air||t.skid))&&e.t<6||!settled())return;S.ev=null}
// something falling from the sky starts under the vault instead, if the vault is still there
function naveSky(x,y){if(!naveOn())return y;let v=0;while(v<NVC.spring+30&&!isSolid(x,v))v++;if(v>=NVC.spring+30)return y;while(v<NVC.spring+40&&isSolid(x,v))v++;return v+4}

/* ---- drawing what moves ---- */
function naveLift(y,vh){return(coarse&&ch>cw?0:Math.min(74,vh*.18))*clamp((y-NVC.gal+40)/60,0,1)}// the camera sits a little high over the floor, except on an upright phone, where that would put the squad under the thumb controls
function naveSprites(){const S_=NAVE.spr={},I=['#07090d','#131922','#222c3b','#374660','#5b7092'],R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  {const c=S_.chain=mk(6,900),g=c.getContext('2d');for(let y=0;y<900;y+=9){R(g,I[0],0,y,6,7);R(g,I[3],1,y+1,1,5);R(g,I[2],4,y+1,1,5);g.clearRect(2,y+2,2,3);R(g,I[0],2,y+6,2,4);R(g,I[4],2,y+7,1,2)}}
  {const c=S_.ring=mk(108,66),g=c.getContext('2d'),X=54,Y=46,A=47,B=9;S_.fp=[];// a wide iron hoop seen a little from below, three chains to a hub, candles all the way round
    const ln=(x0,y0,x1,y1)=>{const n=Math.abs(y1-y0);for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n);R(g,I[0],x-1,y0+i,4,1);R(g,i%5<3?I[3]:I[1],x,y0+i,2,1)}},candle=(t,near)=>{const x=Math.round(X+Math.cos(t)*A),y=Math.round(Y+Math.sin(t)*B);R(g,I[0],x-4,y-3,9,6);R(g,near?I[4]:I[2],x-3,y-2,7,2);R(g,near?'#d9c69a':'#8f7b55',x-2,y-13,5,11);R(g,near?'#f3e8c8':'#b39c6e',x-2,y-13,2,11);R(g,near?'#8f7b55':'#5d4f36',x+2,y-11,1,9);S_.fp.push([(x+.5)/2-27,(y-13)/2-16.5,near])};
    const hoop=(a0,a1,near)=>{for(let q=a0;q<=a1;q+=.012){const x=Math.round(X+Math.cos(q)*A),y=Math.round(Y+Math.sin(q)*B),e=Math.cos(q-2.6);R(g,I[0],x,y-1,1,near?13:9);R(g,I[near?(e>.35?4:e>-.2?3:2):1],x,y,1,near?10:6);if(near){R(g,I[4],x,y,1,1);R(g,I[1],x,y+7,1,1);if(Math.floor(q*9)%2)R(g,I[1],x,y+3,1,3)}}};
    ln(X,6,X-26,Y-8);ln(X,6,X+26,Y-8);hoop(Math.PI,Math.PI*2,0);for(const d of[200,235,270,305,340])candle(d*Math.PI/180,0);ln(X,6,X-34,Y+6);ln(X,6,X+34,Y+6);hoop(0,Math.PI,1);for(const d of[178,148,118,90,62,32,2])candle(d*Math.PI/180,1);
    for(const d of[160,125,90,55,20]){const x=Math.round(X+Math.cos(d*Math.PI/180)*A),y=Math.round(Y+Math.sin(d*Math.PI/180)*B)+10;R(g,I[0],x-2,y,5,5);R(g,I[3],x-1,y,3,3);R(g,I[0],x-1,y+5,3,2)}
    R(g,I[0],X-6,0,12,9);R(g,I[4],X-5,1,10,2);R(g,I[2],X-5,3,10,4)}
  S_.fl=[0,1,2].map(i=>{const c=mk(8,14),g=c.getContext('2d'),o=[0,1,-1][i];R(g,'#ff8a1e',2,5,4,7);R(g,'#ff8a1e',3+o*.5|0,2,2,4);R(g,'#ffc23c',2,7,4,5);R(g,'#fff3b8',3,8,2,4);R(g,'#ffb21e',3+(o>0?1:0),1+(i&1),1,3);return c});
  return S_}
function naveDraw(dt){if(!naveOn())return;const P=NAVE.spr||naveSprites(),x0=cam.x-60,x1=cam.x+cw/scale+60;ctx.save();ctx.imageSmoothingEnabled=false;
  const flame=(x,y,k)=>ctx.drawImage(P.fl[Math.floor(time*8+k*1.7)%3],x-2,y-7,4,7);
  // candles on the altar
  const T=NS.tpl,ax=T.mir?T.L+16:T.R-66,ay=T.alt[2]-22;for(let k=0;k<5;k++){const x=ax+4+k*10.5,h=k===2?11:7;if(!isSolid(x,ay+2)||isSolid(x,ay-3))continue;ctx.fillStyle='#c9b083';ctx.fillRect(x-1.5,ay-h,3,h);ctx.fillStyle='#7d6a48';ctx.fillRect(x+.5,ay-h,1,h);flame(x,ay-h,k)}
  if(S.nave)for(const c of S.nave.ch){if(c.st===3||c.x<x0||c.x>x1)continue;ctx.save();if(c.st===0){const a=Math.sin(time*.7+c.x)*.008,ln=c.y-30-c.ay;ctx.translate(c.x,c.ay);ctx.rotate(a);ctx.drawImage(P.chain,0,0,6,Math.round(ln*2),-1.5,0,3,ln);ctx.translate(0,ln);ctx.drawImage(P.ring,-27,0,54,33);P.fp.forEach(([x,y],k)=>flame(x,y+16.5,k+c.x))}
    else{ctx.translate(c.x,c.y+(c.st===2?6:0));ctx.rotate(c.st===2?.13*(Math.round(c.x)%2?1:-1):Math.sin(c.y*.02)*.1);ctx.drawImage(P.ring,-27,-26,54,33);if(c.st===1)P.fp.forEach(([x,y],k)=>flame(x,y-9.5,k))}ctx.restore()}
  // falling glass: each piece keeps its colour, tumbles, and lies where it lands for a moment
  const A=NAVE.shards;if(dt>0&&!S.paused)for(let i=A.length-1;i>=0;i--){const s=A[i];s.l-=dt;if(s.l<=0||s.y>sump){if(s.y>sump&&RR()<.4)parts.push({k:'splash',x:s.x,y:sump,vx:(RR()-.5)*30,vy:-30-RR()*50,life:.4,max:.5});A.splice(i,1);continue}if(s.b>1)continue;s.vy+=G*.9*dt;s.vx*=.995;const ny=s.y+s.vy*dt,nx=s.x+s.vx*dt;if(isSolid(nx,ny)){s.b++;s.vy*=-.28;s.vx*=.4;if(s.b>1){s.vx=s.vy=0}}else{s.x=nx;s.y=ny}}
  for(const s of A){if(s.x<x0||s.x>x1)continue;const t=Math.sin(time*13+s.p),w=s.b>1?s.s:s.s*(.35+.65*Math.abs(t)),h=s.b>1?1:s.s*(1.35-.5*Math.abs(t));ctx.globalAlpha=Math.min(1,s.l*1.5);ctx.fillStyle=s.b<2&&t>.86?'#ffffff':s.c;ctx.fillRect(s.x-w/2,s.y-h/2,w,h)}
  ctx.restore()}
function naveSfx(k,n){if(k==='glass'){const big=(n||0)>1200;noise(big?.5:.25,big?5200:7200,big?.34:.2,'highpass');noise(.09,2600,.25,'bandpass');const N=big?12:5;for(let i=0;i<N;i++)setTimeout(()=>{const f=2100+RR()*3900;tone(f,f*.985,.1+RR()*.22,.028+RR()*.03,'sine');if(i%3===0)tone(f*2.41,f*2.38,.07,.014,'sine')},20+i*i*(big?6:9)+RR()*40)}
  else{noise(.5,900,.5);tone(96,38,.5,.4);for(const[f,g,d]of[[311,.09,1.1],[467,.06,.8],[733,.05,.6],[1190,.03,.35]])tone(f,f*.992,d,g,'triangle');setTimeout(()=>{noise(.2,3000,.16,'bandpass');tone(410,402,.4,.05,'square')},130);setTimeout(()=>tone(286,281,.7,.04,'triangle'),290)}}
