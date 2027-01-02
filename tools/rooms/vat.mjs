/* the Clone Room. body: somebody still floats in there */
import{stage,X,Y,s,rn,W,H,clamp}from'./kit.mjs';
const COLD=[.76,.88,1.02],G=[.5,1,.36];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,dark,shade,lamp,px,chain,glow,fill,ogive}=E,both=f=>{f(1);f(-1)},mx=(m,x)=>192+m*(x-192);
  E.wall(.42,{s:5});for(const x of[57,327])E.bay(x,52,30,72,142,{bw:5.6});
  both(m=>E.rib([[mx(m,72),36],[mx(m,92),26],[mx(m,112),17],[mx(m,140),9],[mx(m,162),4]],{w:4.4,id:7+m}));
  E.floor(141,.5,{wet:1});for(const x of[65,319])E.pier(x,{w:13,top:15,cap:38,base:139,k:.54});
  // ---- two more tanks: one dry and broken, one gone dark
  both(m=>{const x0=m>0?85:266,w=33;shade(x0+w/2,138,26,8,.5);R.n++;for(let y=Math.round(Y(55));y<Y(121);y++)for(let x=Math.round(X(x0));x<X(x0+w);x++){const u=((x-X(x0))/s(w))*2-1;R.put(x,y,(m>0?.16:.1)*(1-.4*Math.abs(u)),u*.9,0)}
    if(m>0){R.n++;relief([[88,71],[96,66],[107,63],[116,80],[106,90],[104,94],[110,101],[114,111],[101,106],[95,97],[90,84]],{k:.012,b:2});for(const p of[[[107,63],[116,80]],[[116,80],[106,90],[104,94]],[[104,94],[114,111]],[[88,71],[107,63]]])tube(p,1.2,.8);for(let i=0;i<10;i++)relief([[88+i*3.1,124],[89+i*3.1,121+rn(i,1)*1.6],[91+i*3.1,124]],{k:.8,b:1})}else{R.n++;relief([[277,76],[283,71],[288,76],[290,88],[289,104],[286,118],[279,118],[276,104],[275,88]],{k:.035,b:10,c:1});for(const p of[[[272,80],[276,92],[273,108]],[[276,92],[281,97]]])tube(p,1,.34)}
    R.n++;for(let y=Math.round(Y(57));y<Y(119);y++){const a=Math.round(X(x0+1.6)),b=Math.round(X(x0+w-2));R.put(a,y,.8,-.6,0);if(y%5)R.put(a+1,y,.44,-.4,0);R.put(b,y,.44,.6,0)}
    of('iron',()=>{box(x0-3.4,47,w+6.8,9,.56,{b:2});box(x0-1.4,45,w+2.8,2.6,.46,{b:1});box(x0-5,120,w+10,6,.56,{b:2});box(x0-4,126,w+8,9,.4,{b:2});box(x0-6,134.6,w+12,7,.5,{b:2});for(let i=0;i<4;i++)A.ball(X(x0+4+i*8.4),Y(51.4),1.9)})});
  // ---- pipes, and the cables slung off the top of it
  const pipe=(x,y0,y1,w,k)=>of('iron',()=>{cyl(x-w/2,y0,w,y1-y0,k);for(const y of[30,72])if(y>y0&&y<y1)box(x-w/2-1.4,y,w+2.8,4.4,k+.14,{b:2})});
  both(m=>{pipe(mx(m,128),-4,m>0?116:114,4,.5);pipe(mx(m,118.6),-4,48,4.4,.5);of('iron',()=>{for(const[y,h,a,b,k]of[[18.6,5.6,106,162,.58],[27,3.2,112,160,.44]]){const x0=Math.min(mx(m,a),mx(m,b));R.n++;for(let x=Math.round(X(x0));x<X(x0+b-a);x++)for(let j=0;j<s(h);j++){const v=(j+.5)/s(h)*2-1;R.put(x,Math.round(Y(y))+j,k*((x-X(x0))%62<2?.5:1),0,v*.95)}}box(mx(m,108)-3,17.4,6,8,.66,{b:2});box(mx(m,146)-3,17.4,6,8,.66,{b:2})});
    for(const[a,b,c,d,g,w]of[[158,14,104,42,20,2.6],[158,18,108,46,13,2],[157,22,130,68,17,2.4],[156,25,126,64,22,1.8],[132,10,158,3,3,2.2]])curve([[mx(m,a),b],[mx(m,(a*2+c)/3),(b*2+d)/3+g*.8],[mx(m,(a+c*2)/3),(b+d*2)/3+g],[mx(m,c),d]],w,.3,'iron')});
  // ---- the tank
  const x0=159.6,x1=224.4,y0=23,y1=123.6;shade(192,70,60,80,.35);of('iron',()=>{cyl(180.6,-4,23,16,.6);box(178,8,28,3.6,.66,{b:2})});
  R.n++;{const a=Math.round(X(x0)),b=Math.round(X(x1)),c=Math.round(Y(y0)),d=Math.round(Y(y1)),top=Y(30);for(let y=c;y<d;y++)for(let x=a;x<b;x++){const u=(x-a+.5)/(b-a)*2-1,v=(y-c)/(d-c),e=1-Math.pow(Math.abs(u),2.6)*.72,wet=y>top;let q=wet?(.34+.5*(1-Math.abs(v-.46)*1.15))*e:.06*e;if(wet)q*=.95+.06*Math.sin(y*.21+u*2.4+Math.sin(y*.05)*2);let c3=[q*.56+q*q*.22,q*1.12,q*.34+q*q*.12];if(Math.abs(y-top)<1.5)c3=x%7<5?[.72,1.05,.56]:[.5,.9,.36];R.glow(x,y,1,1,c3)}}
  if(st.body!==0)E.person('clone.f0');
  R.n++;{const a=Math.round(X(x0)),b=Math.round(X(x1));for(let y=Math.round(Y(y0+2));y<Y(y1);y++){R.glow(a+9,y,2,1,[.84,1.08,.7]);if(y%9<7)R.glow(a+12,y,1,1,[.56,.86,.42]);R.glow(b-11,y,2,1,[.66,.94,.5]);R.glow(a,y,2,1,[.1,.2,.08]);R.glow(b-2,y,2,1,[.08,.16,.06])}}
  of('iron',()=>{for(const y of[57,94]){R.n++;const a=Math.round(X(157)),b=Math.round(X(227));for(let x=a;x<b;x++){const u=(x-a)/(b-a)*2-1,y2=Y(y)+(1-u*u)*11;for(let j=0;j<7;j++)R.put(x,Math.round(y2)+j,.64,u*.7,(j-3)/3.4*.8)}for(const x of[157.6,226.4]){A.ball(X(x),Y(y)+2,4.4,.6);A.ball(X(x),Y(y)+2,1.8,.9)}}
    relief([[155.6,23.6],[155.6,13],[158,10.6],[226,10.6],[228.4,13],[228.4,23.6]],{k:.62,b:6});for(let i=0;i<10;i++)A.ball(X(160+i*7.1),Y(17),2.6);box(157,22.8,70,2,.4);
    box(155.6,123,73,9,.64,{b:3});for(let i=0;i<9;i++)A.ball(X(160.6+i*7.9),Y(127.6),2.5);R.wall(Math.round(X(150)),Math.round(Y(132)),Math.round(s(84)),Math.round(s(10)),.52,{cw:70,ch:30,s:3});box(149.6,131.4,84.8,1.6,.8,{b:0});dark(150,140.6,84,2,.4)});
  // a bottle of something, and the desk that runs it
  of('iron',()=>{shade(130,143,13,4,.6);relief([[121,143.4],[121,121],[123.4,115.6],[127.6,113],[132.4,113],[136.6,115.6],[139,121],[139,143.4]],{k:.5,b:18});box(127.4,110.6,5.2,3.2,.7,{b:1});R.n++;dark(122,126,16,.8,.5);box(125,130,10,6,.3)});
  shade(250,143,16,4,.6);of('iron',()=>{relief([[240,113.6],[260.4,113.6],[263,123.4],[237.4,123.4]],{k:.66,b:3});box(237.4,123,26,20.6,.44,{b:2})});R.n++;for(let i=0;i<4;i++)ball(242.6+i*5.2,118.6,1.1,1,.1),glow(242+i*5.2,118,1.4,1.3,i===2?[1.1,.66,.24]:[.6,1.1,.4]);glow(243,130.4,7.4,1.4,[.6,1.15,.4]);of('iron',()=>{for(let i=0;i<4;i++)box(241,135+i*1.8,18,.8,.22,{b:0})});
  // ---- light
  const on=1;lamp(192,76,{z:40,r:340,c:G,i:1.15*on,air:.04,fl:'tank'});lamp(192,150,{z:24,r:190,c:G,i:.95*on,fl:'tank'});lamp(192,-30,{z:90,r:420,c:COLD,i:.85});lamp(60,70,{z:60,r:170,c:COLD,i:.55});lamp(324,70,{z:60,r:170,c:COLD,i:.55});lamp(250,118,{z:12,r:40,c:G,i:.6});
  E.desk=[Math.round(X(242)),Math.round(Y(118))];E.tank=[Math.round(X(x0))+14,Math.round(Y(33)),Math.round(X(x1))-16,Math.round(Y(y1))];E.head=[X(230),Y(64)];return E}
