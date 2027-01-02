/* the Maskmaker's. fr: 0 stopped, 1 a breath, 2 and 3 carving, 4 his head a little on one side. He never looks down. mean: one's been smashed, and he knows which */
import{stage,X,Y,s,rn,clamp}from'./kit.mjs';
const COLD=[.77,.87,1.05],LAMP=[1,.9,.72],WARM=[1,.68,.36];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,flesh,dark,shade,lamp,px,glow,fill,wood}=E,fr=st.fr||0;
  E.wall(.36,{s:17});
  // a big round-headed recess, boarded and dark
  const arch=g=>{const P=[[65-g,142],[65-g,44]];for(let i=1;i<40;i++){const a=i/40*Math.PI;P.push([192-(127+g)*Math.cos(a),44-(42+g)*Math.pow(Math.sin(a),.84)])}P.push([319+g,44],[319+g,142]);return P};
  of('oak',()=>fill(arch(-2),(x,y,e)=>{const p=Math.floor(x/24),v=x%24;R.put(x,y,v<1?.03:.16*(.72+.5*rn(p,2))*(1+.12*Math.sin(v*1.2+Math.sin(y*.05+p)*1.5))*Math.min(1,.3+e/20)*Math.min(1,.3+y/60),v<2?-.5:v>21?.5:0,0)}));
  band(arch(0),s(7.6),{k:.5,vou:23,id:6,pr:[[-1,.3],[-.8,1],[-.4,.9],[-.25,.5],[.4,.6],[.7,.95],[1,.2]]});
  // pipes, strapped to the wall
  for(const m of[-1,1])for(const[a,w,k]of[[132.4,3.4,.42],[138.2,3,.34]]){cyl(192+m*a-w/2,16,w,126,k);of('iron',()=>{for(const y of[50,95,123])box(192+m*a-w/2-1.2,y+(a|0)%5,w+2.4,3.4,k+.16,{b:1})})}
  E.floor(141,.46,{wet:.55});for(const x of[43,341])E.pier(x,{w:12,top:19,cap:40,base:139,k:.48});
  // ---- the shelves, and a wall of the same face
  const face=(x,y,z,k,o={})=>{const P=[[0,0],[3.4,.5],[5.9,3],[6.9,7.6],[6.5,12.6],[4.9,17.2],[2.6,20.4],[0,21.6]].map(([a,b])=>[a*z,b*z]),C=P.concat(P.slice(1,-1).reverse().map(([a,b])=>[-a,b])),L=([a,b])=>[x+a+(o.lean||0)*(b-10*z),y+b];
      relief(C.map(L),{m:'bone',c:1,k:(u,v)=>k*(rn(u*1.7,v*1.7,o.sd||1)>.97?.8:1),b:13*z,amp:.95,f:(u,v)=>{const a=(u-x-(o.lean||0)*(v-y-10*z))/z,b=(v-y)/z;return 1.9*Math.exp(-a*a/1.6)*(b>6&&b<14?Math.sin((b-6)/8*Math.PI):0)-1.3*Math.exp(-(Math.pow(Math.abs(a)-3.1,2)/5+Math.pow(b-10.4,2)/5))},folds:o.crack?[[[[x-1*z,y],[x+1.4*z,y+6*z],[x-.8*z,y+12*z],[x+1*z,y+21*z]],3,1]]:[]});
      R.n++;for(const m of[-1,1])ball(x+m*3*z+(o.lean||0)*.4*z,y+10.6*z,1.45*z,1.35*z,.02)};
  const SH=[23.4,50.4,78.4,105];for(const y of SH){wood(69,y,247,2.6,.42,y);dark(69,y+2.6,247,3,(i,j)=>.35+.09*j);of('iron',()=>{for(const x of[92,152,232,292])box(x,y+2.4,1.4,2.6,.5)})}
  SH.slice(0,3).forEach((y,r)=>{for(let c=0;c<12;c++){const x=83+c*19.9,n=r*12+c;of('iron',()=>box(x-.4,y+2.4,.9,2.2,.7,{b:0}));if(r===1&&c===10||st.mean&&(n===3||n===24)){of('iron',()=>{R.n++;const a=Math.round(X(x)),b=Math.round(Y(y+4));for(let j=0;j<8;j++)R.put(a,b+j,.8,-.3,0);for(let q=0;q<=Math.PI;q+=.2)R.put(a+3-Math.round(Math.cos(q)*3),b+8+Math.round(Math.sin(q)*3),.85,0,.4);R.put(a+6,b+7,.8)});continue}if(Math.abs(x-192)<[14,44,74][r]&&r)continue;face(x,y+4,1,.52+.2*rn(c,r,3),{sd:n})}});
  // ---- him. There's a lot of him, and it's all behind the bench
  shade(192,94,100,56,.5);E.person('mask.f'+fr);{const T=fr===4?-.105:0,c=Math.cos(T),z=Math.sin(T);R.n++;E.eyes=[-1,1].map(m=>{const u=m*7.3+.3,v=-27.4,q=[Math.round(X(192.6+u*c-v*z)),Math.round(Y(92+u*z+v*c+(fr===4?.3:0)))];if(st.mean)R.glow(q[0],q[1],2,2,[1.1,.24,.15]);else{R.glow(q[0],q[1],2,1,[1.05,.95,.72]);R.glow(q[0],q[1]+1,1,1,[.5,.44,.3])}return q})}
  // ---- the bench
  shade(192,154,110,12,.7);wood(104,134,177,18.6,.26,1);for(let i=0;i<9;i++)dark(104+i*20.8,135,.8,17,.3);dark(104,134,177,3.4,(i,j)=>.3+.09*j);wood(104,151,177,4,.36,7);for(const x of[93,280])wood(x,133,11.4,25,.44,x);wood(88.6,125.8,207,7.6,.6,4);for(let i=0;i<50;i++)R.dark(X(92)+rn(i,1,6)*420|0,Y(127.4)+rn(i,2,6)*10|0,5+rn(i,3,6)*17|0,1,.52);dark(89,133.4,206,1.6,.4);
  // what he's taken off so far
  for(let i=0;i<120;i++){const u=rn(i,1,4)-.5,x=194+u*104,y=125.6-rn(i,2,4)*2.6*(1-Math.abs(u)*1.4);if(y>126)continue;of('bone',()=>{R.put(X(x),Y(y),.85,(rn(i,3,4)-.5)*1.4,-.6);R.put(X(x)+1,Y(y),.6,.4,-.4)})}for(const x of[155,163.6,174,209,219,229.6,240])of('bone',()=>{R.n++;for(let a=.4;a<5.4;a+=.25)R.put(Math.round(X(x)+Math.cos(a)*4.4),Math.round(Y(123.4)+Math.sin(a)*4.2),.8,Math.cos(a)*.6,Math.sin(a)*.6)});
  // ---- two candles, burnt down by his elbow, and the lamp
  of('wax',()=>{relief([[122,126],[125,124],[131,125],[138,124],[142,126.2],[137,127.4],[134,127.4],[133.4,132.4],[131.8,132.4],[131.4,127.4],[124,127.4]],{k:.76,b:3,c:1})});E.candle(125.8,125.4,31,6);E.candle(133.8,125.4,17,5);
  of('iron',()=>{relief([[252.6,122.6],[255,120.8],[273,120.8],[275.4,122.6],[275.4,126],[252.6,126]],{k:.56,b:4});box(259,118,10,3.2,.6,{b:1});for(const d of[0,3.6])tube([[262+d,118.6],[272.6+d,83]],2.6,.74);tube([[252.6,61.6],[274.6,80.8]],3.4,.66);tube([[250,57.6],[273,77.6]],2.2,.5);ball(274.6,81.4,3.2,3.2,.72);ball(274.6,81.4,1.3,1.3,.95);ball(264,117,2.4,2.4,.8);ball(249,56.4,3,3,.7);curve([[240,57],[243,53],[247.6,52.4],[249.6,56]],3,.6)});
  relief([[237,58.6],[245,58],[250.4,61.6],[250.6,81],[240,79.6],[230,75],[223.4,71.6],[229,64.6]],{m:'iron',k:.5,b:17,c:0});R.n++;relief([[223,71.4],[227,70.8],[236,73.6],[245,77.4],[250.8,81.4],[246,82],[237,79.6],[228,75.6]],{k:1,b:2,c:1});R.n++;for(let t=0;t<1;t+=.012){const x=225+t*23.6,y=72.2+t*8.6;for(let q=-2.6*Math.sin(t*Math.PI);q<=2.6*Math.sin(t*Math.PI);q+=.4)glow(x+q*.3,y+q,.5,.5,[1.15,1.02,.78])}
  E.beam=[X(236),Y(77)];
  // ---- light
  lamp(228,92,{z:30,r:200,c:LAMP,i:1.5,air:.03,fl:'lamp'});lamp(205,106,{z:20,r:80,c:LAMP,i:.6,fl:'lamp'});lamp(130,108,{z:22,r:130,c:WARM,i:1.1,air:.035,fl:'fire'});lamp(192,-10,{z:80,r:360,c:COLD,i:1.3});lamp(192,164,{z:30,r:180,c:LAMP,i:.55,fl:'lamp'});lamp(192,60,{z:52,r:90,c:[1,.96,.9],i:.4});for(const x of[42,342])lamp(x,80,{z:50,r:150,c:COLD,i:.4});
  E.head=[X(209),Y(70)];return E}
