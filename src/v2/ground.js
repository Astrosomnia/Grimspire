/* ==== THE GROUND ====
   Hills, banks and floating islands used to be the same small brick everywhere, so a hill read as a wall cut to a hill's outline. Now they're
   heaps of the same crags the kit is built on. And the ends of the land step in and out instead of dropping straight down.
   (24 Dec, Jarred) brick for the moment: the rock still has rough edges. #rock in the address shows it while it's being polished; ROCKS=true brings it back.
   groundEdge changes the shape of the map (sim) and stays on either way; the rest is paint. */
var ROCKS=/(^#|&)rock\b/.test(location.hash);
var GRK={art:['R05','R08','R09','R10','R05','R08'],row:88,step:180,edge:34};// which crags, how far apart the rows are, how far the ends of the land step in
/* sim: the first and last stretch of land. Rows whose edge is dead straight get bitten back a slab at a time */
function groundEdge(){if(!GRK||NS.drowned||GEN_TPL==='shaft'||GEN_TPL==='room')return;const R=hrand((Math.random()*2147483647)|0),g=mctx,kit=(x,y)=>(NS.kit||[]).some(p=>x>p.x-2&&x<p.x+p.w+2&&y>p.y-2&&y<p.y+p.h+2)||carvBoxes.some(c=>x>c.x0+36&&x<c.x1-36&&y>c.y0&&y<c.y1-9);// nor out of a statue
  for(const s of[1,-1]){const at=y=>{for(let k=0;k<W*.3;k++){const x=s>0?k:W-1-k;if(solid[y*W+x])return k}return-1},E=new Int16Array(H);for(let y=0;y<H;y++)E[y]=at(y);
    let d=6,y=0;while(y<H){const st=9+(R()*13|0),e=E[Math.min(H-1,y+(st>>1))];d=clamp(d+(R()-.46)*24,0,GRK.edge);if(e>=0&&y>40){const a=E[Math.max(0,y-18)],b=E[Math.min(H-1,y+st+18)],x=s>0?e:W-1-e;
        if(a>=0&&b>=0&&(Math.abs(a-e)<4||Math.abs(b-e)<4)&&!kit(x+s*6,y+(st>>1))){const n=Math.round(d);let deep=n>1;/* (30 Dec) only out of proper ground: a cross near the edge used to lose its post */for(let yy=y;deep&&yy<Math.min(H,y+st);yy+=3)for(let k=n;k<n+24&&deep;k+=3)if(!solid[yy*W+clamp(x+s*k,0,W-1)])deep=false;if(deep){const x0=s>0?e-3:W-e-n,x1=s>0?e+n:W-e+3;for(let yy=y;yy<Math.min(H,y+st);yy++){const lean=((yy-y)*.35)|0;for(let x=Math.max(0,x0);x<Math.min(W,x1);x++){if(s>0?x>=x1-lean:x<x0+lean)continue;solid[yy*W+x]=0}}
            g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(let yy=y;yy<Math.min(H,y+st);yy++){const lean=((yy-y)*.35)|0;g.fillRect(s>0?x0:x0+lean,yy,s>0?n+3-lean:n+3-lean,1)}g.restore()}}}y+=st}}}
/* paint: the ground is a heap of the kit's own crags, each row standing in front of the one above, seen only where the ground is. Their tone
   goes into the terrain's canvas and their relief into a height map the lit renderer reads the same way it reads the kit's */
function groundRock(){if(!GRK||!ROCKS||GEN_TPL==='shaft'||typeof labArt==='undefined')return;const A=GRK.art.filter(k=>labArt.has(k)&&labArt.get(k).frames[0]&&labArt.get(k).frames[0].height).map(k=>{const a=labArt.get(k),f=a.frames[0];return{b:nsKitBright(f.body),h:litMaskedHeight(f.body,f.height),w:f.body.width/2,t:f.body.height/2}});if(!A.length)return;
  const sd=(S.seed|0)%9973,c=mk(W,H),h=mk(W,H),m=mk(W,H),g=c.getContext('2d'),q=h.getContext('2d'),n=m.getContext('2d'),im=n.createImageData(W,H),M=new Uint32Array(im.data.buffer),st=struct.width>1?sctx.getImageData(0,0,W,H).data:null,ca=carv.width>1?cctx.getImageData(0,0,W,H).data:null;let y0=H;
  // the brick footings under a crag are ground too: masonry with bare rock right under it, as long as it's wide. Posts and piers stay as they are
  if(st){const S2=i=>st[i*4+3]>60&&solid[i],foot=new Uint8Array(W*H);for(let x=0;x<W;x++)for(let y=H-1;y>0;y--){const p=y*W+x;if(S2(p)&&(y===H-1||foot[p+W]||(solid[p+W]&&!S2(p+W))))foot[p]=1}
    for(let y=0;y<H;y++)for(let x=0;x<W;){if(!foot[y*W+x]){x++;continue}let e=x;while(e<W&&foot[y*W+e])e++;if(e-x>=44)for(let k=x;k<e;k++)st[(y*W+k)*4+3]=0;x=e}}
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++)if(solid[p]&&!(st&&st[p*4+3]>60)&&!(ca&&ca[p*4+3]>60)){M[p]=0xffffffff;if(y<y0)y0=y}if(y0>=H)return;n.putImageData(im,0,0);
  let r=0;for(let y=y0-150;y<H+40;y+=GRK.row,r++){const o=v2h(r,sd)*GRK.step;for(let x=-160-o,i=0;x<W+40;i++){const a=A[Math.min(A.length-1,v2h(r,i,sd)*A.length|0)],yy=Math.round(y+(v2h(i,r,sd+5)-.5)*44),fl=v2h(i,r,sd+9)<.5,X=Math.round(x);
      for(const[G,s]of[[g,a.b],[q,a.h]]){G.save();if(fl){G.translate(X+a.w,yy);G.scale(-1,1)}else G.translate(X,yy);if(G===q){G.globalCompositeOperation='destination-out';G.drawImage(a.b,0,0,a.w,a.t);G.globalCompositeOperation='source-over'}G.drawImage(s,0,0,a.w,a.t);G.restore()}
      x+=a.w*(.46+.2*v2h(i,r,sd+3))}}
  // it darkens with depth the way the brick did
  g.globalCompositeOperation='source-atop';const gr=g.createLinearGradient(0,H*.45,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(const G of[g,q]){G.globalCompositeOperation='destination-in';G.drawImage(m,0,0);G.globalCompositeOperation='destination-out';
    for(const k of NS.kit||[]){if(!k.body)continue;G.save();if(k.clip){G.beginPath();G.rect(...k.clip);G.clip()}if(k.flip){G.translate(k.x+k.w,k.y);G.scale(-1,1)}else G.translate(k.x,k.y);G.drawImage(k.body,0,0,k.w,k.h);G.restore()}}
  tctx.save();tctx.globalCompositeOperation='source-atop';tctx.drawImage(c,0,0);tctx.restore();(NS.carvH||(NS.carvH=[])).unshift({x:0,y:0,c:h})}
