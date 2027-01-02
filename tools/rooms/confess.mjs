/* the Confessional. done: you've said it, and there's nobody behind the curtain any more */
import{stage,X,Y,s,rn,W,H,clamp}from'./kit.mjs';
const COLD=[.78,.86,1.05],WARM=[1,.72,.38],GOLD=[1,.74,.3];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,dark,shade,lamp,px,glow,fill,ogive}=E,done=!!st.done,both=f=>{f(1);f(-1)},C=192,mx=(m,x)=>C+m*(x-C);
  E.wall(.42,{s:7});for(const x of[66,318]){E.bay(x,54,32,74,145,{bw:5.6})}both(m=>E.rib([[mx(m,74),37],[mx(m,100),25],[mx(m,134),16],[mx(m,164),11],[C,9]],{w:4.6,id:5+m}));
  E.floor(143,.46,{wet:.9});for(const x of[66,318])E.pier(x,{w:13,top:19,cap:41.6,base:141,k:.56});
  // ---- the booth: three bays of dark oak under a roof of spires
  shade(C,146,102,10,.7);of('oak',()=>{R.n++;const a=Math.round(X(103)),b=Math.round(X(281)),t=Math.round(Y(50)),d=Math.round(Y(146));for(let y=t;y<d;y++)for(let x=a;x<b;x++){const p=Math.floor((x-a)/12),v=(x-a)%12;R.put(x,y,v<1?.05:.3*(.8+.4*rn(p,3))*(1+.1*Math.sin(v*1.3+Math.sin(y*.06+p)*1.6)),v<2?-.5:v>10?.5:0,0)}});
  const gable=(x,w,top,base)=>{relief([[x-w,base],[x,top],[x+w,base]],{m:'iron',k:.5,b:3,wear:.12});for(const m of[-1,1]){band([[x+m*(w+2),base+1],[x,top-1]],s(3.4),{k:.66,m:'stone',pr:[[-1,.1],[-.6,1],[.1,.7],[.5,1],[1,.1]]});for(let t=.14;t<.94;t+=.155){const a=x+m*(w+2)*(1-t),b=base+1+(top-2-base)*t;relief([[a+m*.4,b-1],[a+m*3.4,b-4.4],[a+m*4.4,b-1.6],[a+m*2,b+.8]],{k:.66,b:3,c:1})}}
      fill(ogive(x,9,top+w*.72,top+w*.72+6,top+w*.72+12),(a,b)=>R.put(a,b,.03,0,0));band(ogive(x,11,top+w*.72-1.6,top+w*.72+6,top+w*.72+13),s(1.9),{k:.68});box(x-6.6,top+w*.72+12.4,13.2,2,.7);
      box(x-.9,top-11,1.9,11,.72);box(x-3.6,top-8,7.3,1.9,.74)};
  gable(134.6,23,19.6,57);gable(249.4,23,19.6,57);gable(C,27,5,58);for(const[a,b]of[[111,158],[165.6,218.4],[226,273]])box(a,56,b-a,3.2,.56,{b:2});
  // where you kneel, each side
  both(m=>{const x=mx(m,134.6);fill(ogive(x,40,67,92,146),(a,b,e)=>R.put(a,b,.085*Math.min(1,.4+e/20),0,0));band(ogive(x,42,64.6,92,146),s(3.4),{m:'oak',k:.62,pr:[[-1,.1],[-.5,1],[.1,.5],[.5,.9],[1,.1]]});
    of('oak',()=>{box(x-14.4,81.6,28.8,26,.6,{b:3})});R.n++;const a=Math.round(X(x-11)),b=Math.round(Y(84)),w=Math.round(s(22)),h=Math.round(s(21));for(let j=0;j<h;j++)for(let i=0;i<w;i++){const bar=(i+j)%9<2||(i-j+900)%9<2,q=done?.05:.5+.62*(1-Math.hypot(i-w/2,(j-h*.55)*.9)/(w*.72));if(bar)R.put(a+i,b+j,.26,(i+j)%9<1?-.4:.3,-.2);else R.glow(a+i,b+j,1,1,[q*1.05,q*.74,q*.24])}
    E.wood(x-15,124.6,30,4.4,.56,3);E.wood(x-13.6,129,27.2,13.4,.3,5);of('oak',()=>{box(x-11.4,131.4,22.6,8.6,.38,{b:1})});dark(x-14,129,28,1.6,.4)});
  // the middle door, and whoever sits behind it
  fill(ogive(C,46,56,88,146),(a,b,e)=>{const u=(a-X(C))/s(23),v=(b-Y(56))/s(90),q=done?.02:Math.max(0,.62*(1-v*1.9)*(1-Math.abs(u)*.6));R.glow(a,b,1,1,[q*1.05+.012,q*.68+.01,q*.2+.012])});
  if(!done){R.n++;for(const x of[C-2.8,C+2.2])glow(x,87,1.5,1,[1.05,.98,.72])}
  /* the curtains: gathered at the top, tied back at the side. Shut, when it's over */both(m=>{const g=done?.2:1,P=[[C+m*1,57],[C+m*9,64],[C+m*17,74],[C+m*21.6,86],[C+m*22.4,100],[C+m*22.4,145.6],[C+m*(done?.4:8),145.6],[C+m*(done?.4:9.6),128],[C+m*(done?.4:13.4),112],[C+m*(done?.4:12.6),104],[C+m*(done?.4:8.6),90],[C+m*(done?.4:5),74]],F=[];
    for(let i=0;i<6;i++){const t=i/5,q=done?[2+t*18,3+t*17]:null;F.push([done?[[C+m*(1+t*3),62],[C+m*q[0],96],[C+m*q[1],145]]:[[C+m*(1.6+t*4),60],[C+m*(7+t*13),88],[C+m*(14+t*6.4),109],[C+m*(11+t*9.6),128],[C+m*(9.4+t*12),145]],3.2,1.9])}
    relief(P,{m:'brass',c:0,k:.52,b:10,amp:.7,folds:F});if(!done){R.n++;of('brass',()=>tube([[C+m*12.6,108],[C+m*22,106]],4,.66))}});
  band(ogive(C,48.6,53,88,146),s(4),{m:'oak',k:.66,pr:[[-1,.1],[-.5,1],[.1,.5],[.5,.9],[1,.1]]});
  // posts between, each with a spire of its own
  for(const x of[106.6,161.6,222.4,277.4]){of('oak',()=>{cyl(x-4,50,8,90,.54,{fl:3});for(const[q,y,h,k]of[[5.6,47.4,2.6,.66],[4.8,50,2,.56],[5.4,137,3,.6],[6.2,140,6,.54]])box(x-q,y,q*2,h,k,{b:2})});relief([[x-3.6,47.6],[x-.3,26],[x+.3,26],[x+3.6,47.6]],{k:.6,b:5});ball(x,25.4,1.7,1.7,.8);for(const y of[38,43])box(x-3.6,y,7.2,1.2,.6)}
  E.wood(97.6,143.6,188.8,3.4,.6,9);E.wood(95.6,146.6,192.8,4.4,.44,8);
  // ---- a rack of candles each side, one out for everyone who's been
  both(m=>{const x=mx(m,70);shade(x,149,24,5,.6);for(let r=0;r<3;r++){const y=121+r*10.2,l=36-r*2;for(let i=0;i<7;i++){const a=x-l/2+2.6+i*(l-5.4)/6;if(rn(i,r,7+m)<.2)of('wax',()=>box(a-.9,y-2.4,2,2.6,.5));else E.candle(a-.8,y,[20,15,11][r]*(.66+.6*rn(i,r,9+m)),r<1?4:3)}of('rust',()=>{box(x-19,y,38,2,.56,{b:1});box(x-19,y+2,38,1,.3,{b:0})})}of('rust',()=>{for(const a of[-19.6,18])box(x+a,119,1.8,31,.46,{b:1});box(x-19,148,38,1.8,.42)})});
  // ---- light
  const on=done?.1:1;lamp(C,84,{z:26,r:170,c:GOLD,i:1.15*on,air:.035*on,fl:'booth'});lamp(134.6,95,{z:14,r:70,c:GOLD,i:.9*on,fl:'booth'});lamp(249.4,95,{z:14,r:70,c:GOLD,i:.9*on,fl:'booth'});lamp(70,112,{z:26,r:190,c:WARM,i:1.55,air:.03,fl:'fire'});lamp(314,112,{z:26,r:190,c:WARM,i:1.55,air:.03,fl:'fire'});lamp(C,156,{z:24,r:150,c:GOLD,i:.8*on,fl:'booth'});lamp(C+14,-30,{z:100,r:480,c:COLD,i:1.05});
  E.head=[X(C+16),Y(72)];return E}
