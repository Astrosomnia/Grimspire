/* ==== THE GLAZIER'S WORKSHOP, IN CODE ==== (31 Dec, Jarred: "I'd be very curious to see your Glazier attempt, too")
   The same bench as the painted 'home' picture, built and lit like the other rooms (roomart.js), so it moves. He's putting the last piece in a window with the metal hand. The window is the
   colour of the first Pane he has for sale, and it lights him. Frames: 0 piece held off, 1 nearly, 2 in (it catches), 3 he stops and looks at you. st.c the colour, st.fr the frame */
RA_ROOM.glazier=st=>{const R=raNew(RAW,RAH),fr=st.fr||0,by=133,C=v2rgb(!st.c||st.c===V2.C.gold?'#ffc93a':st.c).map(v=>v/255),hx=139,hy=60,up=fr===3,WX=219,WY=20,WW=60,cap=(...a)=>a;R.wetY=by+1;
  const L=(a,b,w0,c,d,w1,k,o={})=>{const W=Math.max(w0,w1),dx=c-a,dy=d-b,l2=dx*dx+dy*dy||1;if(!o.same)R.n++;for(let y=Math.floor(Math.min(b,d)-W);y<=Math.max(b,d)+W;y++)for(let x=Math.floor(Math.min(a,c)-W);x<=Math.max(a,c)+W;x++){const t=((x+.5-a)*dx+(y+.5-b)*dy)/l2,u=Math.max(0,Math.min(1,t)),w=w0+(w1-w0)*u,X=x+.5-a-dx*u,Y=y+.5-b-dy*u;if(X*X+Y*Y>w*w)continue;R.put(x,y,k*(o.rib&&Math.floor(t*o.rib)%2?.5:1)*(.93+.14*v2h(x,y,3)),X/w*.9,Y/w*.9)}};
  const ring=(cx,cy,r,w,k)=>{R.n++;for(let y=-r-w;y<=r+w;y++)for(let x=-r-w;x<=r+w;x++){const d=Math.hypot(x,y);if(d<r||d>r+w)continue;const q=((d-r)/w*2-1)*.8;R.put(cx+x,cy+y,k*(.9+.2*v2h(cx+x,cy+y,2)),x/d*q,y/d*q)}};
  // the inside of a hull: planks, then ribs with rivets down them
  R.n++;for(let y=0;y<by;y++)for(let x=0;x<RAW;x++){const p=Math.floor((y+Math.abs(x-192)*.05)/11);R.put(x,y,(y+Math.abs(x-192)*.05)%11<1?.05:.17*(.75+.5*v2h(p,x>>5,4))*(.92+.16*v2h(x>>2,y,5)),0,((y%11)/11-.5)*.3)}
  for(const[x0,b]of[[24,-14],[66,-9],[112,-4],[170,3],[222,10],[270,20],[316,31],[356,40]]){R.n++;for(let y=0;y<by;y++){const t=y/by,x=x0+b*Math.sin(t*1.9)*1.1-(1-t)*(1-t)*b*1.3|0;for(let i=0;i<8;i++)R.put(x+i,y,.4*(i<1?1.2:i>6?.6:1)*(.9+.2*v2h(x+i,y>>1,6)),i<2?-.65:i>5?.65:0,0);if(y%14===5)for(const[a,c]of[[3,0],[4,0],[3,1],[4,1]])R.put(x+a,y-c,.95,c?-.2:.2,c?-.6:.5)}}
  // cables slung under the roof, and the sea going past
  for(const o of[0,3]){R.n++;for(let x=196;x<RAW;x++){const y=4+o+Math.sin((x-196)/62)*9+(x-196)*.07;R.put(x,y,.5,0,-.7);R.put(x,y+1,.25,0,.6)}}
  R.ports=[[294,60,18],[342,60,18]];for(const[x,y,r]of R.ports){ring(x,y,r,7,.52);for(let i=0;i<10;i++){const a=i*.628+.3;R.ball(Math.round(x+Math.cos(a)*(r+3.5)),Math.round(y+Math.sin(a)*(r+3.5)),1.3,1.3,.95)}R.n++;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j);if(d>r-.3)continue;const sea=j>5,v=sea?.12+.05*(v2h((x+i)>>2,j,3)>.6?1:0)+(j===6?.12:0):.26+.16*(1-(j+r)/(r+6))+.05*v2h((x+i)>>3,(j+40)>>2,9),e=d>r-3?.55:1;R.glow(x+i,y+j,1,1,[v*.86*e,v*.95*e,v*1.08*e])}}
  // left wall: a wheel of tracery, and frames nobody's filled yet
  ring(64,52,17,2,.62);ring(64,52,4,1,.62);for(let i=0;i<8;i++){const a=i*Math.PI/4;L(64+Math.cos(a)*5,52+Math.sin(a)*5,.7,64+Math.cos(a)*17,52+Math.sin(a)*17,.7,.6)}for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;R.n++;for(let q=0;q<6.3;q+=.1){const X=64+Math.cos(a)*12.5+Math.cos(q)*4,Y=52+Math.sin(a)*12.5+Math.sin(q)*4;R.put(X,Y,.5,Math.cos(q)*.5,Math.sin(q)*.5)}}
  for(const[x,y,w]of[[48,90,15],[62,84,16],[77,92,14]]){R.arch(x,y,w,by-y,.55,1,{d:2});R.n++;R.lan(x,y,w,by-y,(X,Y)=>R.put(X,Y,.07),{open:1});R.box(x+(w>>1),y+8,1,by-y-8,.5,{b:0})}
  // the lamp, on its great jointed arm
  R.box(22,by-26,20,26,.42,{b:2});for(let i=0;i<5;i++)R.cyl(24,by-24+i*4,16,3,.55);L(33,by-26,3.2,27,58,3.2,.55);L(38,by-28,1.4,33,58,1.4,.7);L(28,56,3.4,60,17,2.8,.55);L(33,58,1.2,64,20,1.2,.7);L(60,16,2.6,98,12,2.4,.55);for(const[x,y,r]of[[33,by-26,4],[29,57,5],[61,17,4.4],[98,12,3.4]]){R.ball(x,y,r,r,.8);R.ball(x,y,1.4,1.4,.15)}
  R.box(95,14,7,6,.6,{b:1});R.poly([[93,19],[104,19],[116,30],[116,33],[81,33],[81,30]],.52,0,-.35,{rnd:.85});R.n++;for(let x=-16;x<=16;x++)for(let j=0;j<4;j++)if(x*x/260+(j-1)*(j-1)/9<1)R.glow(98+x,33+j,1,1,j>2?[.7,.66,.56]:[1,.97,.88]);
  // him. Coat first, then the head, melted together out of a skull, cheekbones and a jaw
  const coat=(x,y)=>.24*(1+.2*Math.sin(Math.abs(x-hx)*.12-y*.42+Math.sin(x*.1)*1.4)),B=R.flesh([cap(hx-16,hy+44,22,hx+18,hy+44,22,0,'b'),cap(hx-18,hy+66,26,hx+18,hy+66,26,0,'b'),cap(hx-27,hy+38,14,hx-41,hy+59,13,0,'b'),cap(hx-41,hy+59,13,hx-26,hy+66,11,0,'b'),cap(hx+27,hy+38,14,hx+46,hy+50,12,0,'b')],coat,{s:12});
  for(const[a,b,c,d,q]of[[-20,30,-38,40,-3],[-22,38,-46,50,-4],[-24,46,-50,62,-4],[-24,56,-46,70,-3],[20,34,42,44,-4],[22,44,48,56,-4]])for(let u=0;u<=1;u+=.03){const x=hx+a+(c-a)*u,y=hy+b+(d-b)*u+Math.sin(u*Math.PI)*q;R.n=B;R.put(x,y,.09+.1*u,0,.5);if(u<.85)R.put(x,y-1,.33-.14*u,0,-.65)}R.n=B+1;
  // apron, bib and the pencils in it
  R.poly([[hx-15,hy+32],[hx+17,hy+32],[hx+22,by],[hx-20,by]],.4,0,-.1,{rnd:.5});for(const s of[-1,1])R.poly([[hx+s*13-2,hy+20],[hx+s*13+3,hy+20],[hx+s*13+3,hy+36],[hx+s*13-2,hy+36]],.44,s*.2,0);R.box(hx-9,hy+46,20,13,.46,{b:1});for(const[x,h]of[[-6,7],[-2,5],[2,8],[6,6]])R.box(hx+x,hy+47-h,2,h,.85,{b:0});
  const lean=up?0:1,X=hx+lean,Y=hy+(up?-1:0);
  R.flesh([cap(hx,hy+22,9,X,Y+10,9)],.4,{});R.poly([[hx-14,hy+22],[hx-4,hy+27],[hx+6,hy+27],[hx+16,hy+22],[hx+19,hy+33],[hx-17,hy+33]],.27,0,-.4,{rnd:.7});
  // tubes from the eyepiece round to the back of his neck
  for(const[a,b]of[[0,0],[4,3]]){const P=[[X-13,Y-9+b],[X-24-a,Y-6+b],[X-25-a,Y+12+b],[X-15,Y+24]];for(let i=0;i<3;i++)L(P[i][0],P[i][1],2,P[i+1][0],P[i+1][1],2,.42,{rib:7,same:i>0})}
  const face=(x,y)=>{const u=x-X,v=y-Y,au=Math.abs(u);let k=.86;if(v>7.5&&!(au<5&&v<13.5))k*=.62+.36*v2h(x,y,8);/* stubble */
    for(const[q,m]of[[-15,9],[-11.5,11],[-8,10]])if(Math.abs(v-q-u*u*.018)<.55&&au<m&&v2h(x>>1,q|0,4)>.18)k*=.5;/* a lifetime of raising one eyebrow */
    const e=Math.hypot(u-7,(v-1)*1.2);if(e<5)k*=.36+.12*e;if(u>3.5&&u<11&&Math.abs(v-5-(u-7)*(u-7)*-.07)<.6)k*=.6;/* the bag under it */
    const n=u-1.5;if(Math.abs(n-2.8)<.8&&v>-1&&v<7)k*=.42;if(Math.abs(v-8.3)<.7&&Math.abs(n)<3.4)k*=.35;if(Math.abs(n+.4)<1.2&&v>-1&&v<6.5)k*=1.25;
    if(Math.abs(Math.abs(u-1)-(4.6+(v-7)*.42))<.6&&v>6&&v<14)k*=.5;return k};
  R.flesh([cap(X-1,Y-9,14.5,X+1,Y-7,14.5),cap(X,Y+1,12.5,X,Y+11,8.6),cap(X-8.5,Y+4,4.6,X-5,Y+10,4,0,0,6),cap(X+8.5,Y+4,4.6,X+5,Y+10,4,0,0,6),cap(X+3,Y-3.2,2.6,X+11,Y-3,2.4,0,0,9),cap(X+1,Y-2,1.8,X+1.5,Y+5,3.4,0,0,16),cap(X,Y+15.5,5,X+1,Y+15.5,5,0,0,4),cap(X+14.5,Y-1,2.8,X+13.6,Y+4,2.2,0,0,3)],face,{s:4});const FI=R.n;
  R.n++;for(let i=-5;i<=5;i++)R.put(X+1+i,Y+11+(Math.abs(i)>3?1:0),.05);for(let i=-2;i<=2;i++)R.put(X+1+i,Y+12,.8,0,-.3);(R.kin=R.kin||{})[R.n]=FI;
  // the eye he was born with
  R.n++;R.kin[R.n]=FI;for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)if(Math.abs(i)+Math.abs(j)*1.5<4)R.put(X+7+i,Y+1+j,.95);const gz=up?-1:1;R.box(X+7+gz-(up?0:0),Y,2,3,.02,{b:0});R.kin[R.n]=FI;R.n++;R.kin[R.n]=FI;for(let i=-4;i<=4;i++)R.put(X+7+i,Y-2-(Math.abs(i)<3?1:0)+(i>2?1:0),.1);R.eye=[X+4,Y,7,3];
  // and the one he wasn't
  L(X-15,Y-9,2.4,X+9,Y-14,1.6,.34);R.ball(X-6,Y+1,8,8,.5);ring(X-6,Y+1,5,2,.8);R.ball(X-6,Y+1,5,5,.08);R.n++;const lx=X-6+(up?0:1),ly=Y+1+(up?0:1);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i*i+j*j<6)R.glow(lx+i,ly+j,1,1,i*i+j*j<2?[1,1,1]:[.72,.8,.86]);R.ball(X-14,Y-7,3.4,3.4,.55);R.ball(X-14,Y-7,1.4,1.4,.1);R.ball(X-8,Y-11,2.4,2.4,.6);R.n++;R.glow(X-8,Y-11,1,1,[.8,.86,.9]);
  // the arm that goes behind the window, and comes out over the top of it
  const HX=WX+WW/2+1,G=R.flesh([cap(hx+40,hy+46,12,WX+18,hy+44,11,0,'b'),cap(WX+18,hy+44,11,HX+5,hy+4,8,0,'b'),cap(HX+5,hy+4,8,HX+3,hy-14,6.4,0,'h'),cap(HX+3,hy-14,7,HX+1,hy-17,6.5,0,'h')],(x,y,t)=>t==='h'?.44:coat(x,y),{s:8});
  // the window. A frame, leads, and a piece short
  const WH=by-WY,fig=(x,y)=>{const u=x-WX,v=y-WY;const hd=Math.hypot(u+2,(v-44)*.9);if(v>WH-18)return 4;if(hd<9)return 3;const sh=v>50?7+Math.min(20,(v-50)*.62):0;if(Math.abs(u+1)<sh)return 2;return hd<23?1:0};
  const seeds=[];for(let i=0;i<54;i++)seeds.push([WX-WW/2+v2h(i,1,31)*WW,WY+v2h(i,2,31)*WH,v2h(i,3,31)]);const at=(x,y)=>{const f=fig(x,y);let a=1e9,b=1e9,n=0;const u=x-WX+2,v=y-WY-44;if(f===1||f===0){const q=Math.atan2(v,u)/(f?.42:.3),c=Math.floor(q);n=c*7+f*50+(f?0:Math.floor(Math.hypot(u,v)/22)*13);const e=Math.min(q-c,1-q+c)*Math.hypot(u,v)*(f?.42:.3);return[f,n,Math.min(e,f?99:Math.abs(Math.hypot(u,v)%22-0))]}if(f===4){const q=(y-WY-WH+18+Math.sin(x*.22)*2.5)/6,c=Math.floor(q);return[f,c+90,Math.min(q-c,1-q+c)*6]}if(f===3)return[f,70+(u>1?1:0),Math.abs(u-1.5)];if(f===2){const sh=7+Math.min(20,(y-WY-50)*.62),q=(x-WX+1)/sh*2.6+Math.sin((y-WY)*.05)*.35,c=Math.floor(q),z=(y-WY+c*13+(x-WX)*.35)/34,m=Math.floor(z);return[2,c*5+m*3+40,Math.min((q-c)*sh/2.6,(1-q+c)*sh/2.6,Math.min(z-m,1-z+m)*30)]}seeds.forEach((s,i)=>{const d=Math.hypot(x-s[0],(y-s[1])*.6);if(d<a){b=a;a=d;n=i}else if(d<b)b=d});return[f,n,(b-a)*.6]};
  const gap=[WX-WW/2+8,WY+58],inGap=(x,y)=>x-gap[0]>=-4&&x-gap[0]<=4&&y-gap[1]>=-6&&y-gap[1]<=6&&Math.abs(x-gap[0])*1.4+Math.abs(y-gap[1])<7.5,lit=fr===2?1.12:.92;R.arch(WX-WW/2,WY,WW,WH,.42,1,{d:4});R.n++;
  R.lan(WX-WW/2,WY,WW,WH,(x,y,e)=>{const[f,n,d]=at(x,y),q=.6+.55*v2h(n,3,12),g=.86+.24*v2h(x>>1,y>>1,3)+(v2h(x,y,9)>.95?.2:0);const F=[fig(x-1,y),fig(x,y-1),fig(x+1,y)];if(e<1.5||d<.62||F.some(v=>v!==f)){R.put(x,y,.09,0,-.2);return}if(inGap(x,y)){if(fr===2)R.glow(x,y,1,1,C.map(v=>Math.min(1,v*1.05+.12)));else R.put(x,y,.05);return}
    const v=q*g*lit,w=f===2?[.5,.51,.55]:f===3?[.86,.83,.78]:f===4?[.28,.31,.37]:C.map(c=>c*(f===1?.95:.6)+.02);R.glow(x,y,1,1,w.map(c=>Math.min(1,c*v)))},{});
  // four fingers over the top of the frame
  {const c=[];for(let f=0;f<4;f++)c.push(cap(HX+3,hy-23+f*5,3.2,HX-4,hy-24+f*5,2.8,f+1,'f'),cap(HX-4,hy-24+f*5,2.8,HX-9,hy-22+f*5,2.3,f+1,'f'));c.push(cap(HX+4,hy-22,4,HX+4,hy-9,4.5,0,'h'));R.flesh(c,(x,y,t)=>x<HX-3?.6:.3,{s:4,kin:G})}
  // the bench: the top, then drawers
  R.n++;for(let y=0;y<8;y++)for(let x=0;x<RAW;x++){R.put(x,by+y,(y===0?.7:.42)*(.8+.35*v2h(x>>4,y>>1,14))*(.94+.12*v2h(x,by+y,2)),0,y<1?-.95:-.75);R.wet[(by+y)*RAW+x]=.75}R.box(0,by+8,RAW,3,.5,{b:1});R.box(0,by+11,RAW,RAH-by-11,.2,{b:1});for(const x of[78,164,250]){R.box(x,by+14,78,22,.3,{b:2});R.box(x+30,by+20,18,3,.8,{b:1});R.box(x+30,by+22,2,5,.7,{b:0});R.box(x+46,by+22,2,5,.7,{b:0})}for(let x=70;x<340;x+=86){R.box(x,by+8,7,40,.36,{b:1});R.ball(x+3,by+12,1.6,1.6,.9)}
  // what's on it
  R.poly([[30,by-3],[66,by-3],[64,by+22],[58,by+19],[53,by+30],[46,by+24],[40,by+31],[34,by+22]],.62,0,0,{rnd:.3,fold:.55});for(let i=0;i<3;i++){R.n++;for(let a=0;a<6.3;a+=.03){const x=58+Math.cos(a)*(15-i),y=by-3-i*2+Math.sin(a)*3.4;R.put(x,y,.75,Math.cos(a)*.5,Math.sin(a)*.8-.3)}}
  L(84,by+1,1.5,97,by+4,1.5,.3);L(97,by+4,1.4,110,by+6,.5,.9);L(120,by+2,1.2,134,by+5,1.2,.55);L(121,by+6,1.2,134,by+3,1.2,.55);
  ring(261,by-4,2,2,.6);R.cyl(262,by-10,12,12,.6,{band:5});R.ball(268,by-10,6,1.6,.2);R.mug=[268,by-11];R.box(286,by-16,20,18,.5,{b:2});R.box(280,by-24,14,10,.58,{b:2});R.box(297,by-24,12,10,.55,{b:2});R.box(308,by-20,18,3,.75,{b:1});R.box(324,by-26,3,30,.7,{b:1});R.ball(325,by-26,3,3,.85);R.ball(325,by+5,3,3,.85);
  R.n++;for(const[x,y,r]of[[156,by+3,4],[166,by+5,3],[246,by+4,4],[254,by+2,2]])for(let j=0;j<r;j++)for(let i=0;i<=j*2;i++)R.glow(x-j+i,y+j-1,1,1,C.map(v=>v*(j?.75:1)));
  // the metal hand
  const[tx,ty]=[[gap[0]-13,gap[1]+5],[gap[0]-6,gap[1]+2],[gap[0]-1,gap[1]+1],[gap[0]-14,gap[1]+8]][fr],ex=hx-33,ey=by-7,wx=tx-19,wy=ty+16;
  R.flesh([cap(hx-43,hy+58,13,ex-5,ey-6,12,0,'b'),cap(ex-5,ey-6,12,ex+3,ey-5,10,0,'e')],(x,y,t)=>coat(x,y),{s:9,only:['e'],kin:B});
  L(ex+4,ey-6,5.4,wx-4,wy+3,3.4,.5);L(ex+6,ey-9,1.5,wx-3,wy-1,1.3,.95);L(ex+8,ey-1,1.3,wx-2,wy+6,1.2,.8);R.ball(ex+4,ey-5,6.4,6.4,.62);R.ball(ex+4,ey-5,2.4,2.4,.18);R.ball(wx-2,wy+2,4.4,4.4,.75);R.ball(wx-2,wy+2,1.5,1.5,.15);R.flesh([cap(wx+2,wy,4.6,wx+8,wy-5,5)],.6,{});
  for(const[a,b,c,d,e,f]of[[9,-1,15,-3,12,2],[10,-4,17,-7,16,-2],[9,-8,16,-12,19,-9]]){L(wx+a,wy+b,1.9,wx+c,wy+d,1.6,.72);L(wx+c,wy+d,1.6,wx+e,wy+f,1.2,.8);R.ball(wx+c,wy+d,1.9,1.9,.95)}
  L(wx+6,wy-9,2,wx+12,wy-15,1.8,.78);L(wx+12,wy-15,1.7,tx-1,ty-1,1.2,.86);R.ball(wx+12,wy-15,2,2,.98);
  if(fr!==2){R.n++;for(let j=-5;j<=5;j++)for(let i=-3;i<=3;i++)if(Math.abs(i)*1.5+Math.abs(j)<5.6)R.glow(tx+2+i,ty+j,1,1,C.map(v=>Math.min(1,v*(i<0?1.1:.85)+.06)))}
  const warm=fr===2?1.5:1.05;
  R.S=[{x:101,y:34,z:34,r:112,c:[1,.95,.84],i:2.05,air:.05},{x:WX-30,y:WY+58,z:15,r:74,c:C.map(v=>.12+v*.95),i:warm,air:.03},{x:318,y:56,z:26,r:96,c:[.72,.84,1],i:.75,air:.03},{x:192,y:-30,z:70,r:260,c:[.8,.88,1],i:.72,sq:.7},{x:170,y:RAH+10,z:50,r:150,c:[.8,.88,1],i:.45}];
  R.fl=t=>{const u=t%9.1;return[u<.1?.6:u<.2?1:u<.28?.8:1,1+.05*Math.sin(t*2.1),.9+.1*Math.sin(t*.9),1,1]};
  R.frames=4;R.frame=t=>{const u=(t+1)%11;if(u>8)return u<10.4?3:0;const q=u%4;return q<1.3?0:q<1.6?1:q<3?2:q<3.25?1:0};
  R.live=(g,t)=>{// rain on the glass, a blink, steam off his tea
    for(const[x,y,r]of R.ports)for(let i=0;i<15;i++){const a=v2h(i,x,2)*2*r-r,q=((v2h(i,x,3)+t*(1.1+v2h(i,x,4)*.6))%1)*(2*r)-r;for(let j=0;j<5;j++){const X0=a-j*.35,Y0=q+j;if(Math.hypot(X0,Y0)<r-2){g.fillStyle=Y0>5?'#59636e':'#aeb9c4';g.fillRect(Math.round(x+X0),Math.round(y+Y0),1,1)}}}
    if((t%4.7)<.17){g.fillStyle='#5a544c';g.fillRect(R.eye[0],R.eye[1],R.eye[2],R.eye[3])}
    g.fillStyle='#7d858f';for(let i=0;i<16;i++){const q=(t*.3+i/16)%1;if(((i*5+(t*9|0))&3)<4-q*4)g.fillRect(Math.round(R.mug[0]+Math.sin(q*7+t*1.2)*(1+q*3)),Math.round(R.mug[1]-q*26),q<.4?2:1,1)}};return R};
