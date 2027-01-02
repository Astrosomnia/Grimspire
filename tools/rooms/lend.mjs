/* the Borrower's drain. fr: 0 as he was painted, 1 a breath, 2 and 3 his hand asking, 4 leaning in. lid: 1 or 2, an eye shut. got: your glass is in his hand. mean isn't a thing with him */
import{stage,X,Y,s,rn,clamp,strands}from'./kit.mjs';
const COLD=[.74,.88,1],MINT=[.6,1,.84],WARM=[1,.7,.38];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,flesh,dark,shade,lamp,px,chain,glow,fill}=E,fr=st.fr||0;
  E.wall(.4,{s:19});
  // a big round-headed drain, and nothing in it but him
  const arch=(g,top)=>{const P=[[52-g,140],[52-g,48]];for(let i=1;i<40;i++){const a=i/40*Math.PI;P.push([192-(140+g)*Math.cos(a),48-(45+g)*Math.pow(Math.sin(a),.86)])}P.push([332+g,48],[332+g,140]);return P};
  fill(arch(-4),(x,y,e)=>{const ch=13,r=Math.floor((y+5)/ch),o=rn(r,2)*30,w=33,c=Math.floor((x+o+(r%2)*17)/w),u=(x+o+(r%2)*17)-c*w,v=(y+5)-r*ch,t=rn(c,r,6),j=u<1||v<1;R.put(x,y,(j?.08:.3*(.66+.6*t)*(.9+.2*rn(x,y,7))*(v<2?1.2:v>10?.75:1)*(rn(x>>1,y>>1,3)>.985?.5:1))*Math.min(1,.3+e/34)*Math.min(1,.35+y/70),j?0:(t-.5)*.2+(u<2?-.5:u>w-3?.5:0),j?0:v<2?-.5:v>10?.5:0)});
  band(arch(0),s(10.4),{k:.56,vou:25,id:8,pr:[[-1,.3],[-.86,1],[-.5,.96],[-.38,.55],[.3,.62],[.5,.9],[.86,.9],[1,.2]]});
  E.floor(139,.5,{wet:1});
  for(const x of[36,348])E.pier(x,{w:8,top:18,cap:39.6,base:138,k:.52});
  // ---- everything he's ever borrowed
  const chest=(x,b,w,h,k,sd)=>{const l=h*.34;shade(x+w/2,b,w*.7,5,.6);of('hide',()=>{relief([[x,b-h+l],[x+.8,b-h+1.4],[x+2.4,b-h],[x+w-2.4,b-h],[x+w-.8,b-h+1.4],[x+w,b-h+l]],{k:k*1.1,b:8});});E.wood(x,b-h+l,w,h-l,k,sd,'hide');dark(x,b-h+l,w,.7,.2);of('iron',()=>{for(const u of[.16,.78])box(x+w*u,b-h,w*.07,h,.5,{b:1});box(x+w/2-1.6,b-h+l-1.4,3.6,4.6,.8,{b:1});dark(x+w/2-.4,b-h+l+.6,1.2,1.6,.15);for(const[a,c]of[[x,b-3],[x+w-3,b-3]])box(a,c,3,3,.56)})};
  chest(287,140.4,30,28,.42,1);chest(263.6,140.8,22.6,16.4,.36,2);chest(301,112.2,18.4,16,.44,3);
  for(let i=0;i<11;i++){const x=288+rn(i,1,3)*12.5,C=[[.45,.85,.9],[.75,.4,.95],[1,.6,.25],[.95,.35,.6],[.4,.6,1]][i%5];R.n++;relief([[x,112],[x+.4,109.4-rn(i,2)*2],[x+1.7,110+rn(i,4)],[x+2,112]],{k:.9,b:1});glow(x+.5,110.6,.8,1,C)}
  E.candle(305.6,96.6,21,4);E.candle(310.8,96.6,16,4);
  const cage=(x,y)=>{chain([x,-4],[x,y-3],0,{k:.42});of('iron',()=>{R.n++;const a=Math.round(X(x)),b=Math.round(Y(y));for(let j=0;j<40;j++)for(let i=-17;i<=17;i++){const w=j<15?Math.sqrt(1-Math.pow((15-j)/15,2))*17:17,u=Math.abs(i);if(u>w+.6)continue;if(u>w-1.2||j>37||j===16||j===17||(i+17)%8.5<1.1||Math.abs(i)<.6)R.put(a+i,b+j,.66,i/18*.8,j>37?-.4:0)}ball(x,y-1.6,1.4,1.4,.7)});of('bone',()=>{R.skull(Math.round(X(x)),Math.round(Y(y+13.4)),.6,2)})};cage(297.4,41.4);cage(314.6,49.6);
  // ---- him
  shade(217,151,34,6,.8);E.person('lend.f'+fr);const[gx,gy]=[[0,0],[0,0],[1.6,2.2],[-.8,-1.4],[0,0]][fr];
  if(st.got){for(let i=0;i<9;i++){const x=130+gx+i*1.7,C=[[.5,.95,1],[1,.35,.3],[1,.68,.3],[.4,.55,1],[.4,.95,.6]][i%5],h=5+rn(i,1,9)*6;R.n++;relief([[x-1,103.4+gy],[x-.4,103+gy-h],[x+1.2,104+gy-h*.8],[x+1.6,103.6+gy]],{k:.9,b:2});glow(x-.2,104+gy-h*.8,.9,h*.6,C)}}
  if(st.lid){const[a,b,r]=st.lid===1?[158.2,60.8,3.5]:[170,57,4];ball(a,b,r,r*.94,.5,{m:'ghoul'});R.n++;for(let q=-r*2;q<=r*2;q++)R.put(Math.round(X(a)+q),Math.round(Y(b+1)+(1-q*q/(r*r*4))*2),.05)}
  // ---- light
  lamp(124,92,{z:30,r:215,c:MINT,i:1.35,air:.03,fl:'mint'});lamp(140,66,{z:26,r:80,c:[.8,1,.92],i:.55,fl:'mint'});lamp(308,88,{z:22,r:150,c:WARM,i:1.25,air:.035,fl:'fire'});lamp(200,-20,{z:90,r:330,c:COLD,i:.95});lamp(150,160,{z:34,r:190,c:MINT,i:.7,fl:'mint'});lamp(38,70,{z:50,r:170,c:COLD,i:.5});lamp(346,80,{z:40,r:120,c:WARM,i:.4,fl:'fire'});lamp(262,30,{z:44,r:150,c:COLD,i:.45});
  E.head=[X(178),Y(70)];return E}
