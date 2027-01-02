/* the Gunsmith's. fr: 0 as he was painted, 1 a breath, 2 and 3 filing, 4 his head back to look at you. gone: the cage is empty. The three guns on his board are the game's own, put up by the game */
import{stage,X,Y,s,rn}from'./kit.mjs';
export const COLD=[.74,.85,1.06],WARM=[1,.68,.36];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,flesh,dark,shade,lamp,px,chain,glow}=E,fr=st.fr||0;
  E.wall(.4,{s:9});E.floor(141,.46,{wet:.5});
  for(const x of[36,347])E.pier(x,{w:12,top:24,cap:44,base:140,k:.5});
  // chains, slung from the light to the piers
  chain([132,15],[38,47],9);chain([252,15],[345,46],9);for(const x of[143,241])chain([x,-4],[x,14]);
  // ---- the board: planks in an iron frame
  shade(96,72,52,52,.5);of('oak',()=>{R.n++;const x0=Math.round(X(58)),x1=Math.round(X(133)),y0=Math.round(Y(29)),y1=Math.round(Y(112));for(let x=x0;x<x1;x++)for(let y=y0;y<y1;y++){const u=x-x0,p=Math.floor(u/21),v=u%21,g=Math.sin((v+rn(p,3)*9)*1.1+Math.sin(y*.045+p*2)*1.6+rn(p,y>>4)*.4),kn=Math.hypot(v-6-rn(p,8)*9,(y-y0-20-rn(p,9)*120)*.55);let k=.3*(.8+.4*rn(p,4))*(1+.12*g);if(kn<4)k*=.55+.1*kn;R.put(x,y,v<1?.05:k,v<2?-.55:v>18?.5:g*.12,0)}});
  of('iron',()=>{for(const[a,b,c,d]of[[56.5,27.5,78,3],[56.5,110.5,78,3],[56.5,27.5,2.6,86],[132,27.5,2.6,86]])box(a,b,c,d,.62,{b:2});for(const x of[57.8,133.3])for(const y of[29,70,112])A.ball(X(x),Y(y),2.4)});
  // ---- the light over the bench, and a rail of his tools
  of('iron',()=>{box(133,14,118,5.4,.62,{b:2});for(let x=136;x<250;x+=9.5)px(x,16.5,.95,-.3,-.4);box(138,19,108,1,.2,{b:0})});R.n++;glow(140,20,105,1.6,[.95,1.06,1.16]);glow(141,21.6,103,.5,[.5,.62,.72]);for(const x of[138.5,245])of('iron',()=>box(x,19.4,2,2.8,.8));
  of('iron',()=>{box(150,24.5,91,1.6,.62);for(const[x,l,t]of[[155,17,0],[167,17,0],[178,13,1],[213,15,2],[225,17,0],[236,17,0]]){box(x-.5,25,1,3,.9);if(t===0){box(x-1,27,2,l-2,.7);box(x-4,24.6+l,7.6,4.6,.78,{b:2})}else if(t===1){box(x-.7,27,1.6,l-4,.6);R.n++;for(let a=0;a<6.3;a+=.12)for(let q=0;q<2.4;q+=.7)R.put(X(x+.2)+Math.cos(a)*(5+q),Y(25+l)+Math.sin(a)*(5+q),.8,Math.cos(a)*.6,Math.sin(a)*.6)}else{relief([[x-1,27],[x+1,27],[x+1.4,27+l*.6],[x+3.4,27+l],[x-2.6,27+l],[x-1,27+l*.6]],{k:.7,b:3})}}});
  // ---- the cage
  shade(292,74,44,48,.5);of('iron',()=>{for(const[a,b,c,d]of[[255.5,33.5,72,5],[255.5,109,72,5],[255.5,33.5,4.6,80.5],[323,33.5,4.6,80.5]])box(a,b,c,d,.64,{b:2});for(const x of[257.7,325.2])for(const y of[36,54,92,111.5])A.ball(X(x),Y(y),2.2)});
  R.n++;for(let y=Math.round(Y(38.5));y<Y(109);y++)for(let x=Math.round(X(260));x<X(323);x++){const d=Math.min(x-X(260),X(323)-x,y-Y(38.5));R.put(x,y,.2*(.8+.4*rn(x>>4,y>>3,4))*Math.min(1,.35+d/22),0,0)}of('wood',()=>{box(261,87.5,61,3,.42);});dark(260,90.5,63,4,(i,j)=>.4+.07*j);
  E.cage=()=>of('iron',()=>{for(const x of[264,273.3,282.6,291.9,301.2,310.5,319.8]){if(st.gone&&x>280&&x<303)continue;R.n++;const a=Math.round(X(x)),y0=Math.round(Y(38.5)),y1=Math.round(Y(109));for(let y=y0;y<y1;y++){R.put(a-1,y,.9,-.7,0);R.put(a,y,.72,0,0);R.put(a+1,y,.5,.7,0)}}for(const y of[51,95.5])box(260,y,63,2.4,.72,{b:1})});E.cage();
  if(!st.gone){of('iron',()=>{box(286.5,69,11.5,12,.86,{b:2})});R.n++;ball(292.2,73.6,1.3,1.3,.03);relief([[291.6,74],[292.9,74],[293.6,78],[291,78]],{k:.03,b:1});of('iron',()=>{R.n++;for(let a=Math.PI;a<=6.29;a+=.06)for(let q=0;q<2.6;q+=.7)R.put(X(292.2)+Math.cos(a)*(8+q),Y(69)+Math.sin(a)*(7.5+q),.8,Math.cos(a)*.6,Math.sin(a)*.6)})}else of('iron',()=>{relief([[303,40],[306,40],[317,96],[314,97]],{k:.6,b:3})});

  // ---- him, behind a barrel as long as he is
  shade(192,92,66,46,.5);relief([[150,98],[236,98],[240,110],[242,122.4],[133,122.4],[139,108]],{m:'plain',c:0,k:.09,b:10});of('iron',()=>{R.n++;const y=112.6,q=s(3);for(let a=Math.round(X(162));a<X(216.5);a++){const u=0,t=a<X(165)||a>X(211)?q+1.4:q;for(let j=-t;j<=t;j++)R.put(a,Math.round(Y(y)+j),((a-X(162))%37<2?.95:.72),0,j/t*.95)}R.n++;for(let j=-4;j<=4;j++)R.put(Math.round(X(162)),Math.round(Y(y)+j),.03);});

  E.person('arms.f'+fr);E.eyes=null;
  // ---- the bench
  const wood=E.wood;
  shade(164,150,108,16,.75);R.n++;dark(70,128,188,31,.3);of('oak',()=>{R.n++;for(let y=Math.round(Y(128));y<Y(158);y++)for(let x=Math.round(X(70));x<X(258);x++)R.put(x,y,.12*(.8+.4*rn(x>>5,y>>2,3)),0,0)});
  for(const[x,w]of[[69,10],[158,10.4],[249,10.4]])wood(x,128,w,31,.48,x);
  for(const[a,b,w,h]of[[90,131,27,7],[86,139.6,32,11.4],[123,139.6,30,11.4],[175,139.6,34,11.4],[214,139.6,30,11.4]]){wood(a,b,w,h,.5,a);of('iron',()=>{const c=a+w/2;box(c-3.6,b+h/2-1,7.2,2.4,.75,{b:1});dark(c-3,b+h/2+1.4,6.4,1,.5)})}
  wood(62.5,121.4,202.5,7.8,.62,3);R.n++;for(let i=0;i<46;i++)R.dark(X(66)+rn(i,1,6)*410|0,Y(123)+rn(i,2,6)*10|0,6+rn(i,3,6)*18|0,1,.5);dark(63,129.2,201,2.6,(i,j)=>.4+.1*j);
  // shells he's filled
  for(const[x,h]of[[80.5,16],[89.5,16.5],[98.4,12.5]])of('brass',()=>{cyl(x-3.4,121.6-h*.68,6.8,h*.68,.6);of('iron',()=>relief([[x-3.2,121.6-h*.68],[x-3,121.6-h*.84],[x-1.2,121.6-h],[x+1.2,121.6-h],[x+3,121.6-h*.84],[x+3.2,121.6-h*.68]],{k:.78,b:6,c:0}));box(x-3.9,120,7.8,1.7,.8);box(x-3.5,121.6-h*.68,7,1,.9)});
  // the vice, and a barrel as long as he is
  of('iron',()=>{box(178,118.6,31,4,.56,{b:2});box(185,107.4,6,13.4,.66,{b:2});box(193.5,107.4,6,13.4,.66,{b:2});box(185.6,120,13.2,8.6,.58,{b:2});cyl(188,122.4,8.4,3,.8);tube([[197,123.4],[211,132]],5,.78);ball(197,123.2,1.9,1.9,.9);ball(211.4,132.2,1.7,1.7,.95)});
  // a mug he shouldn't have put there, and two candles
  of('felt',()=>{cyl(235,111,8.6,10,.74);R.n++;for(let i=-8;i<9;i++)R.put(X(239.3)+i,Y(111.2),.07);});of('felt',()=>{R.n++;for(let a=-1.5;a<1.5;a+=.06)for(let q=0;q<2.4;q+=.7)R.put(X(243.4)+Math.cos(a)*(6+q),Y(115.6)+Math.sin(a)*(5.5+q),.66,Math.cos(a)*.6,Math.sin(a)*.6)});
  E.candle(251,121.6,26,5);E.candle(257.2,121.6,11,4);of('wax',()=>{relief([[248,121],[251,119.6],[256,120.6],[262,119.8],[263,121.8],[259,122.4],[259,125],[257.6,125],[257,122.6],[249,122.6]],{k:.8,b:3,c:1})});
  // something big, under a sheet, with its feet sticking out
  shade(292,157,36,8,.7);of('iron',()=>{box(271,155,8.6,5.4,.5,{b:2});box(305,155,9,5.4,.5,{b:2})});
  relief([[264,158],[267,143],[273,130],[281,122.6],[289,120.8],[297,123],[303,122.6],[309,121],[314,124],[318,136],[321,149],[323,158],[309,156.6],[300,158.6],[290,156.8],[278,158.8]],{m:'cloth',c:1,k:.44,b:22,amp:.9,folds:[[[[281,123],[273,138],[269,157]],3.4,4],[[[289,122],[283,140],[281,157]],4,4.5],[[[297,124],[293,141],[294,157]],4.6,4],[[[304,124],[304,140],[301,156]],3.6,4],[[[311,123],[313,140],[314,156]],3.4,4],[[[285,122],[278,139],[275,157]],-1.8,3],[[[293,123],[288,141],[287,157]],-2,3],[[[308,123],[309,140],[308,156]],-1.8,3]]});of('iron',()=>{cyl(308.6,121,6.6,5,.72);box(307.8,120.4,8.2,1.4,.85)});
  // ---- light
  lamp(192,19,{z:38,r:230,c:[.78,.92,1.1],i:1.25,air:.035,fl:'tube'});lamp(192,60,{z:60,r:190,c:COLD,i:.7,fl:'tube'});lamp(250,98,{z:24,r:118,c:WARM,i:1.35,air:.035,fl:'fire'});lamp(292,76,{z:16,r:72,c:[1,.34,.27],i:st.gone?.25:1.1,air:st.gone?0:.07,fl:'cage'});
  lamp(192,-40,{z:150,r:560,c:COLD,i:.62});lamp(120,150,{z:36,r:190,c:COLD,i:.62});lamp(250,150,{z:30,r:120,c:WARM,i:.5,fl:'fire'});lamp(50,66,{z:60,r:170,c:COLD,i:.42});lamp(340,66,{z:60,r:170,c:COLD,i:.42});lamp(190,76,{z:40,r:90,c:[.95,.97,1.02],i:.62});
  E.tip=[X(211.4),Y(64.6)];E.nib=[X(206+[0,0,-2.4,2.2,0][fr]),Y(108)];E.head=[X(212),Y(62)];return E}
