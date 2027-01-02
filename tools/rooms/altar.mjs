/* the Blood Altar. gone: which tablets have been turned, as a string of 0s and 1s */
import{stage,X,Y,s,rn,W,H}from'./kit.mjs';
const COLD=[.78,.86,1.05],WARM=[1,.74,.42],RED=[1,.13,.16];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,dark,shade,lamp,px,chain,glow,fill,ogive}=E,gone=st.gone||'000';
  E.wall(.42,{s:3});
  for(const[x,m]of[[77,1],[307,-1]]){E.bay(x,56,30,72,138,{bw:5.6});E.rib([[x+m*7,34],[x+m*30,22],[x+m*64,10],[x+m*100,2],[x+m*118,0]],{w:4.6,id:x})}
  // the apse, toothed round the edge, and the one who takes it
  {const p=ogive(191.6,128,-2,78,140);fill(p,(x,y,e)=>R.put(x,y,.075*Math.min(1,.25+e/40)*(.85+.3*rn(x>>4,y>>3,2)),0,0));band(ogive(191.6,134,-7,78,140),s(11),{k:.56,vou:27,id:4,pr:[[-1,.2],[-.88,.95],[-.66,.9],[-.54,.4],[-.3,.55],[-.14,1],[.1,.95],[.24,.45],[.46,.55],[.6,.95],[.84,.9],[1,.1]]});
    const q=ogive(191.6,121,3,78,140,34);for(let i=3;i<q.length-3;i+=2){const[a,b]=q[i],[c,d]=q[i+1],mx=(a+c)/2,my=(b+d)/2,nx=191.6-mx,ny=66-my,l=Math.hypot(nx,ny);if(my<100)relief([[a,b],[c,d],[mx+nx/l*4.6,my+ny/l*4.6]],{k:.42,b:3})}}
  E.floor(150,.48,{wet:.9});E.person('giant.f0');R.n++;for(const x of[187.2,194.4])glow(x,38,2.2,2,[1.1,.34,.34]);
  for(const x of[80,304])E.pier(x,{w:11,top:17,cap:37,base:130,k:.56});
  // ---- steps up to it
  for(const[y,w,h,k]of[[136,84,6,.42],[141,92,6,.44],[145.6,112,7,.46]]){const a=192-w,b=w*2;E.box(a,y,b,1.4,k*1.5,{b:0});R.wall(Math.round(X(a)),Math.round(Y(y+1)),Math.round(s(b)),Math.round(s(h-1)),k,{cw:46,ch:20,s:y|0});dark(a,y+1.2,b,1.6,.5)}
  // ---- the slab: a worn table on a carved chest
  shade(192,138,78,10,.5);for(const m of[-1,1])for(const[d,w,k]of[[58.6,3,.5],[63,3,.4],[67.6,3.4,.52]])cyl(191.6+m*d-w/2,112,w,24,k);box(120,135,143,2.2,.5);
  for(const m of[-1,1])box(191.6+m*64-9,110,18,4,.62,{b:2});
  box(134,110.6,115.4,25.6,.5,{b:2});for(let i=0;i<5;i++){const x=147+i*22.3;band(ogive(x,16.5,115.6,125,136),s(1.7),{k:.66,raw:0});band(ogive(x,13,119,126,136),s(1.3),{k:.44});fill(ogive(x,11,121.6,128,136.4),(a,b,e)=>R.put(a,b,.03,0,0))}
  for(let i=0;i<6;i++){const x=135.8+i*22.3;cyl(x-1,111,2.4,25,.72);box(x-1.9,111,4.2,1.8,.8);box(x-1.9,134,4.2,2.2,.76)}box(134,110.6,115.4,2.4,.78);
  box(116.6,102.8,150.4,6,.78,{b:3});box(119.4,107.4,145,3,.58,{b:2});dark(119,110.4,145,2.2,.5);R.n++;for(let i=0;i<26;i++)R.dark(X(120)+rn(i,1,6)*290|0,Y(103.6)+rn(i,2,6)*8|0,4+rn(i,3,6)*18|0,1,.6);
  // what's on offer: tablets lying face down against his knees
  for(let i=0;i<3;i++){const x=168.6+i*23;if(gone[i]==='1'){dark(x-7,103,14,1.2,.5);continue}relief([[x-8.4,104],[x-8.4,95],[x-7,90.6],[x-4,88.4],[x,87.8],[x+4,88.4],[x+7,90.6],[x+8.4,95],[x+8.4,104]],{k:.72,b:6,amp:1.1});relief([[x-5.6,103.4],[x-5.6,95.6],[x-4,92.4],[x,91],[x+4,92.4],[x+5.6,95.6],[x+5.6,103.4]],{k:.4,b:2});R.n++;glow(x-.7,93.4,1.7,8,[1.15,.36,.34]);glow(x-3,95.6,6.2,1.7,[1.15,.36,.34])}
  // ---- blood: out of the mouths of it, down the steps, and into the floor
  E.runs=[];const run=(p,w)=>{const L=[];for(let i=0;i+1<p.length;i++){const[a,b]=p[i],[c,d]=p[i+1];for(let t=0;t<1;t+=.1){const u=t*t*(3-2*t);L.push([X(a+(c-a)*u),Y(b+(d-b)*t)])}}E.runs.push(L.filter((_,i)=>i%3===0));R.n++;for(const[x,y]of L)for(let q=-w;q<=w;q++){const e=Math.abs(q)/w;R.glow(Math.round(x+q),Math.round(y),1,2,e>.75?[.3,.02,.04]:q<-w*.1&&q>-w*.5?[1.1,.38,.36]:[.74,.07,.1])}};
  R.n++;for(let y=-11;y<=11;y++){const w=s(43)*Math.sqrt(Math.max(0,1-y*y/132));for(let x=-w;x<w;x++){const e=Math.hypot(x/s(43),y/11.5);R.glow(Math.round(X(191.6)+x),Math.round(Y(164.6))+y,1,1,e>.94?[.12,.01,.02]:Math.abs(x)<9+4*Math.sin(y)&&rn(x>>2,y,3)<.72?[.62,.06,.09]:rn(x>>4,y>>1,6)>.86?[.46,.04,.07]:[.24,.015,.035])}}
  run([[147.4,132],[146,139],[149.4,146],[149.8,151]],3);run([[169,132],[169.4,138],[162.6,145],[168.6,152],[169.4,160]],3.4);run([[191.6,132],[192,137],[187.6,143],[195.8,150],[189.4,157],[190.6,163]],4);run([[214,132],[213.4,140],[221,149],[213,156],[212.6,161]],3.4);run([[236.4,132],[237.6,139],[234,146],[234.2,150.6]],3);R.n++;for(let i=0;i<5;i++)ball(147.4+i*22.2,132.6,1.5,1.3,.1),glow(146.6+i*22.2,131.8,1.6,1.4,[1.1,.4,.38]);
  // ---- censers, candles, and who came before
  for(const x of[118.4,265]){chain([x,-4],[x,44]);for(const d of[-1,0,1])tube([[x,44],[x+d*7,55]],1.3,.5);of('brass',()=>{relief([[x-8,56],[x+8,56],[x+7,59],[x-7,59]],{k:.7,b:4});relief([[x-7.4,64],[x+7.4,64],[x+5,68.4],[x+1.4,70],[x,72.4],[x-1.4,70],[x-5,68.4]],{k:.6,b:8})});of('iron',()=>box(x-7.4,58.6,14.8,5.6,.14));R.n++;for(const d of[-5.6,-1.6,2.4]){glow(x+d,60.4,2.6,2.6,[1.15,.66,.2]);glow(x+d+.5,60.8,1.5,1.2,[1.2,1,.6])}of('iron',()=>{for(const d of[-7.4,-2.6,1.4,5.6])box(x+d,58.6,1.2,5.6,.3,{b:0})})}
  const skull=(x,y,k=.62)=>of('bone',()=>{const a=Math.round(X(x)),b=Math.round(Y(y));relief([[x-4,y-1],[x-3.6,y-4.4],[x,y-6.4],[x+3.6,y-4.4],[x+4,y-1],[x+2.6,y+1.6],[x+2.2,y+4],[x-2.2,y+4],[x-2.6,y+1.6]],{c:1,k,b:9});R.n++;ball(x-1.7,y-.6,1.15,1.1,.03);ball(x+1.7,y-.6,1.15,1.1,.03);R.put(a,b+4,.05);R.put(a,b+5,.05);for(let i=-3;i<4;i+=2)R.put(a+i,b+8,.12)});
  for(const[x,y]of[[55,139.4],[63.6,141.4],[74.6,141],[66,133],[306,141],[315,141.6],[326,139.6],[318,133]])skull(x,y);
  for(const[x,b,h,w]of[[84.6,140,47,5],[89.6,144,27,4],[93,142.6,56,5],[98,144,38,4],[103,144,46,5],[278,144,46,5],[283,144,38,4],[288,142.6,56,5],[292.4,144,27,4],[297,140,47,5]])E.candle(x,b,h,w);
  // ---- light
  lamp(191.6,140,{z:30,r:220,c:RED,i:1.75,air:.035,fl:'blood'});lamp(191.6,96,{z:22,r:130,c:RED,i:.6,fl:'blood'});lamp(93,118,{z:24,r:150,c:WARM,i:1.3,air:.025,fl:'fire'});lamp(289,118,{z:24,r:150,c:WARM,i:1.3,air:.025,fl:'fire'});lamp(118.4,62,{z:16,r:66,c:WARM,i:.7,fl:'fire'});lamp(265,62,{z:16,r:66,c:WARM,i:.7,fl:'fire'});lamp(178,-22,{z:90,r:430,c:COLD,i:1.15});lamp(191.6,165,{z:20,r:130,c:RED,i:.8,fl:'blood'});
  E.head=[X(212),Y(44)];return E}
