/* the Priest's chapel. fr: 0 to 3, his hands drifting. mean: what's behind the veil, and the plate's been robbed. taken: you've got his candle */
import{stage,X,Y,s,rn,clamp}from'./kit.mjs';
const COLD=[.78,.87,1.05],WARM=[1,.72,.38];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,flesh,dark,shade,lamp,px,chain,glow,fill,ogive}=E,fr=st.fr||0;
  E.wall(.44,{s:13});
  for(const x of[62,321]){E.bay(x,54,34,74,140,{bw:5.4});shade(x,120,30,40,.3)}
  // the doorway behind him, with no door in it
  {const p=ogive(192,104,-6,82,140);fill(p,(x,y,e)=>R.put(x,y,.085*Math.min(1,.2+e/40),0,0));band(ogive(192,108,-10,82,140),s(9.6),{k:.58,vou:27,id:4,pr:[[-1,.2],[-.88,.95],[-.62,.9],[-.5,.4],[-.28,.55],[-.12,1],[.1,.95],[.24,.45],[.46,.55],[.6,.95],[.84,.9],[1,.1]]})}
  for(const[x,m]of[[61,1],[322,-1]])E.rib([[x+m*7,37],[x+m*34,24],[x+m*70,11],[x+m*112,3],[x+m*132,1]],{w:4.6,id:x})
  E.floor(139,.46,{wet:.8});
  for(const x of[61,322])E.pier(x,{w:11,top:18,cap:39,base:137,k:.56});
  // the plate on its stand, with what people have left
  shade(111,141,18,5,.6);cyl(109.6,119,4,20,.6);box(106,136,11,2.6,.6,{b:2});box(102.6,138.4,18,2.6,.64,{b:2});relief([[96.8,113],[126,113],[124,117.4],[117,120.6],[106,120.6],[99,117.4]],{k:.7,b:8});R.n++;for(let a=Math.round(X(98));a<X(125);a++)for(let j=0;j<4;j++)R.put(a,Math.round(Y(112.4))+j,j<1?.95:.3,0,j<1?-.7:0);
  if(!st.mean)for(let i=0;i<15;i++){const x=100.6+i*1.52,C=[[1,.2,.2],[.3,.55,1],[1,.7,.2],[.3,.9,.6],[.3,.9,1],[.85,.35,.7]][(i*5)%6],h=2.6+rn(i,1,4)*3.4;R.n++;relief([[x-.6,113.4],[x+1,113.6-h],[x+2.4,114-h*.8],[x+1,113.8]],{k:.95,b:1});glow(x+.3,113.4-h*.7,1,h*.55,C)}
  // ---- him, and one hand more than there should be
  shade(192,146,62,10,.7);
  E.person('priest.f'+fr);const up=[0,.56,1.05,.52][fr];
  of('brass',()=>{relief([[268.6,102.8-up],[287,102.8-up],[284,105.2-up],[272,105.2-up]],{k:.8,b:4});R.n++;for(let i=Math.round(X(268.6));i<X(287);i++)R.put(i,Math.round(Y(102.4-up)),1,0,-.6)});if(!st.taken)E.candle(276,102.8-up,24,5);E.fx=[X(277.2),Y(89-up)];
  if(st.mean){R.n++;for(const x of[187.2,195.2])glow(x,49,2,1.5,[1.1,.25,.16])}
  // ---- the pews, and everybody still in them
  const pew=(x0,x1,y,h,k)=>{E.wood(x0,y,x1-x0,h,k*.72,y);E.wood(x0,y-1,x1-x0,3.4,k*1.2,y+1);dark(x0,y+2.4,x1-x0,2,(i,j)=>.35+.14*j);for(const x of[x0-2,x1-3.4]){E.wood(x,y-3.6,5.6,h+5,k,x);E.wood(x-.7,y-4.6,7,2,k*1.25,x)}};
  for(const[a,b]of[[18,160],[224,366]])pew(a,b,148,14,.4);
  E.person('pew.f0',{br:1.15});
  for(const[x,h,w]of[[65.6,17,4],[72.4,42,5],[78.8,28,4]])E.candle(x,147.6,h,w);for(const[x,h,w]of[[302.4,20,4],[309.4,48,5],[315.6,27,4]])E.candle(x,147.6,h,w);
  for(const[a,b]of[[22,148],[236,362]]){pew(a,b,158,26,.46);for(let x=a+13;x<b-8;x+=23.4)for(const[u,v]of[[-1.5,0],[1.5,0],[0,-1.5],[0,1.5]])ball(x+u,169.4+v,1.6,1.6,.05)}
  // ---- light
  const on=st.taken?.0:1;lamp(277,86,{z:24,r:205,c:WARM,i:1.45,air:.03,fl:'fire',on});lamp(73,124,{z:20,r:120,c:WARM,i:1.15,air:.03,fl:'low'});lamp(310,122,{z:20,r:120,c:WARM,i:1.15,air:.03,fl:'low'});lamp(178,-16,{z:84,r:420,c:COLD,i:1.15});lamp(192,52,{z:46,r:96,c:[1,.95,.88],i:.42});lamp(192,160,{z:36,r:170,c:COLD,i:.5});
  E.head=[X(206),Y(52)];return E}
