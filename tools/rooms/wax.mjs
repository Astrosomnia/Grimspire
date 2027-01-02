/* the Votive: two boots and several tons of cold wax. pose: one of people.py's. seam: the wax has let go. arrow: what he's scraped in it with his heel */
import{stage,X,Y,s,rn,clamp,smooth}from'./kit.mjs';
const COLD=[.74,.84,1.06],WARM=[1,.72,.4];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,flesh,dark,shade,lamp,px,glow,fill,ogive}=E,pose=st.pose||'front';
  E.wall(.42,{s:23});
  E.rib([[60,35],[90,22],[120,11],[154,4],[190,1.4],[226,5],[256,12]],{w:4.6,id:2});E.rib([[312,26],[322,31],[334,38]],{w:4.6,id:3});
  // ---- the window: no glass left in it
  {const p=ogive(284,67,14,76,113),x0=X(250.5),x1=X(317.5),mx=X(295.5),my=Y(49.6),K=[[.07,.1,.17],[.1,.14,.24],[.14,.2,.33],[.2,.27,.43],[.27,.35,.54],[.35,.44,.64],[.45,.55,.76]],hz=Math.round(Y(100)),T=(x,c,h,w)=>{const u=Math.abs(x-c),v=u/w,p=q=>clamp(1-Math.abs(v-q)/.07,0,1)*.16;return u<w?h*Math.max(v<.3?1-v*1.5:0,v<.38?.56:v<.68?.42:.27,(v<.45?.5:.36)+p(.38)+p(.68)-.02,.24+p(.95)):0};
    fill(p,(x,y,e)=>{const v=(y-Y(14))/(hz-Y(14)),d=Math.hypot(x-mx,y-my),z=(((y&3)*4+(x&3)))/16;let c;if(y>=hz){const w=rn(x>>3,y,4)*.8+Math.exp(-Math.pow((x-mx)/16,2))*3.4*(rn(x>>2,y,6)>.35)-(y-hz)*.03;c=K[clamp(Math.floor(w+1+z*.9),0,6)]}else{const g=1+4.2*v+1.9*Math.exp(-d/34)+(rn(x>>4,y>>2,3)-.5)*.5;c=K[clamp(Math.floor(g+z*.95),0,6)];if(d<16)c=d<15?[.86,.92,1]:[.66,.74,.9];if(d<14&&(Math.hypot(x-mx+4,y-my-3)<3.4||Math.hypot(x-mx-5,y-my+4)<2.6||Math.hypot(x-mx-2,y-my-7)<2))c=[.72,.8,.94];
        const H=Math.max(T(x,X(269),s(38),16),T(x,X(305.6),s(34),18),T(x,X(256.6),s(21),9),T(x,X(316),s(16),9),s(5)+rn(x>>2,2)*9,x>X(279)&&x<X(298)?s(13):0);if(y>hz-H){const ar=x>X(279)&&x<X(298)&&y>hz-s(10)&&(x-X(279))%9>2.6&&(x-X(279))%9<7.4&&y<hz-s(4);if(!ar)c=K[y>hz-4?1:0]}}R.glow(x,y,1,1,c)});
    band(ogive(284,79,7.6,76,113),s(14),{k:.56,vou:26,id:9,pr:[[-1,.1],[-.9,.95],[-.68,.9],[-.56,.35],[-.34,.5],[-.2,.95],[0,.95],[.14,.4],[.36,.5],[.5,.95],[.78,.9],[.9,.5],[1,.1]]});box(236.6,112.6,93,3,.72,{b:2});box(238.6,115.6,89,3.4,.56,{b:2});dark(238,119,90,5,(i,j)=>.4+.06*j)}
  E.floor(140,.48,{wet:1});for(const x of[51,341])E.pier(x,{w:12,top:18,cap:39,base:138,k:.56});
  // ---- the stand: two iron shelves of candles, and years of what's come off them
  shade(167,142,62,6,.4);of('rust',()=>{for(const x of[118.4,214.6]){cyl(x-1.4,22,2.8,112,.42);ball(x,21.6,2,2.4,.6);for(const y of[62,98])box(x-2,y,4,2,.5);cyl(x-3,132,6,4,.5);box(x-4.6,136,9.4,2.4,.5,{b:1});box(x-6.4,138.4,13,3.4,.42,{b:1})}});
  const fl=[];for(const[y,L]of[[25.4,[[128,9],[140.4,13],[152,12],[163,20],[173.4,12],[185.4,12],[197.4,10],[208.4,10]]],[41.6,[[124.8,8],[136,9],[147,9.6],[158,8],[169,10],[179.4,10],[190.4,8],[201.4,10],[210.4,8]]]]){of('rust',()=>{box(114.6,y,104,2.8,.5,{b:1});for(let x=118;x<216;x+=10.6)box(x,y+.6,1,1.4,.7)});
    for(const[x,h]of L){of('wax',()=>{const l=2+rn(x,y,3)*5;relief([[x-3,y+.6],[x+3,y+.6],[x+2.4,y+2.6],[x+.8,y+2.8+l*.6],[x,y+3+l],[x-.8,y+2.8+l*.5],[x-2.4,y+2.6]],{k:.66,b:4,c:0})});E.candle(x-1.4,y+.4,h*1.9,6)}}
  // ---- him, and the pool he's set in
  shade(165,153,72,10,.6);E.person('wax.'+pose);
  if(st.arrow){R.n++;const a=X(109),b=Y(150.6);for(let i=0;i<46;i++)for(let j=0;j<4;j++)R.put(a+i,b+j+(i>>4),.07,0,j<1?.5:0);for(let i=0;i<13;i++)for(let j=0;j<4;j++){R.put(a+46-i-j,b+2-i*.8,.07);R.put(a+46-i-j,b+4+i*.7,.07)}}
  // the seam, where it's let go of the floor
  if(st.seam){R.n++;for(let x=X(121);x<X(210);x++){const q=Math.abs(x-X(165))/(X(210)-X(165)),y=Y(146+6*Math.sqrt(1-q*q));R.put(x,y,.03);R.put(x,y+1,.03);if(rn(x>>1,3)<.66)R.glow(x|0,y-1|0,1,1,[1.1,.56,.16])}}
  // ---- light
  lamp(165,32,{z:26,r:235,c:[1,.76,.45],i:1.9,air:.045,fl:'fire'});lamp(150,70,{z:50,r:150,c:[1,.87,.68],i:1.05,fl:'fire'});lamp(284,70,{z:30,r:200,c:COLD,i:1.1,air:.025});lamp(165,160,{z:30,r:150,c:WARM,i:.6,fl:'fire'});lamp(284,160,{z:28,r:120,c:COLD,i:.7});lamp(192,-40,{z:120,r:520,c:COLD,i:.55});lamp(60,90,{z:50,r:150,c:COLD,i:.45});
  E.head=[X(184),Y(72)];E.win=[284,67,14,76,113];return E}
