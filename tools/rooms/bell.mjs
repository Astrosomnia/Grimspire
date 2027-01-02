/* the Belltower. ph: 0 hanging still, 1 to 3 as it swings. snap: the rope's gone, and something heard it */
import{stage,X,Y,s,rn,W,H,clamp,smooth}from'./kit.mjs';
const WARM=[1,.72,.4];
export function draw(st={}){const E=stage(),{R,A,of,box,cyl,ball,relief,band,tube,curve,dark,shade,lamp,px,chain,glow,fill,ogive}=E,ph=st.ph||0,T=[0,-4,3,6][ph]*Math.PI/180,dy=[0,9,4,-2][ph],red=!!st.snap,NIGHT=red?[1,.24,.18]:[.72,.84,1.06];
  E.wall(.42,{s:11});
  // louvres either side, with the night behind them
  for(const x of[89,294]){const p=ogive(x,46,27,64,112);fill(p,(a,b,e)=>{const q=(b-Y(26))%15,v=.5*(1-Math.abs(b-Y(70))/240);if(q<8)R.put(a,b,.5-.03*q,0,-.85+q*.16);else R.glow(a,b,1,1,NIGHT.map(c=>c*v*(q>12?.6:1)))});band(ogive(x,53,20,64,113),s(8),{k:.5,vou:25,id:x|0,pr:[[-1,.1],[-.86,.95],[-.5,.9],[-.34,.35],[0,.5],[.16,.95],[.66,.95],[.82,.4],[1,.1]]});box(x-30,112,60,4.4,.62,{b:2})}
  E.floor(147,.48,{wet:.85});
  for(const[x,m]of[[38,1],[347,-1]]){E.pier(x,{w:10,top:8,cap:33,base:144,k:.54});}
  // ---- the frame it swings in
  for(const m of[1,-1]){const a=q=>192+m*(q-192);E.band([[a(34),33],[a(110),8]],s(7),{m:'oak',k:.46,pr:[[-1,.1],[-.8,1],[.8,1],[1,.1]]});E.band([[a(108),4],[a(136),49]],s(7.4),{m:'oak',k:.5,pr:[[-1,.1],[-.8,1],[.8,1],[1,.1]]});A.ball(X(a(133.4)),Y(45),2.4);A.ball(X(a(111)),Y(8),2.4)}
  E.wood(106,-4,172,10.6,.44,3);of('iron',()=>{for(const x of[113,260])box(x,1.6,11,7.4,.6,{b:2})});
  // ---- the bell: far too big for the room
  const c=Math.cos(T),z=Math.sin(T),L=([x,y])=>[192+(x-192)*c-(y-4)*z,4+(x-192)*z+(y-4)*c],hw=y=>{const u=clamp((y-4)/78,0,1);return u<.1?10+u*110:u<.72?21+(u-.1)*23:35.2+Math.pow((u-.72)/.28,1.55)*18.8};
  shade(192,60,74,62,.5);relief([[187,-3],[197,-3],[203,6],[181,6]].map(L),{m:'iron',k:.56,b:6});
  {const P=[],Q=[];for(let y=4;y<=82;y+=2){P.push([192-hw(y),y]);Q.unshift([192+hw(y),y])}/* the mouth of it, and the dark inside */const M=[];for(let i=0;i<=60;i++){const a=i/30*Math.PI;M.push([192-Math.cos(a)*53.6,82+Math.sin(a)*(i<30?10:7)])}relief(M.map(L),{m:'iron',k:(x,y)=>.13,b:3});
    const bot=[];for(let i=1;i<30;i++){const a=i/30*Math.PI;bot.push([192+Math.cos(a)*54,82-Math.sin(a)*4.6])}const all=P.concat(bot.reverse(),Q).map(L);
    relief(all,{m:'iron',b:3,amp:.6,lip:.4,k:(X0,Y0)=>{const x=192+(X0-192)*c+(Y0-4)*z,y=4-(X0-192)*z+(Y0-4)*c,h=hw(y),u=(x-192)/h;let k=.6*(.9+.14*rn(x*.9+u*9,y*.06,5))*(rn(x*1.1,y*.16,8)>.9?.8:1)*(1-.62*Math.pow(Math.abs(u+.12),2.2))*(1+.85*Math.exp(-Math.pow((u+.3)/.13,2))+.3*Math.exp(-Math.pow((u-.52)/.1,2)));for(const[a,w,q]of[[16,.8,.55],[17.6,.6,1.3],[25,.5,.7],[52,.7,.62],[53.6,.6,1.3],[55.6,.6,.66],[69,.6,1.25],[70.4,.7,.6],[77.4,.6,1.2]])if(Math.abs(y-a-u*u*-1.2)<w)k*=q;
      for(const[q,w]of[[0,1],[-.55,.62],[.55,.62]]){const d=(u-q)*h/Math.sqrt(1-q*q*.6),e=y-40;if(Math.abs(d)<1.3*w&&e>-9.4*w&&e<9*w||Math.abs(e+3*w)<1.3*w&&Math.abs(d)<6.4*w)k*=.4}if(y>78&&rn(x*.5,3)>.82)k*=.5;return k},f:(X0,Y0)=>{const x=192+(X0-192)*c+(Y0-4)*z,y=4-(X0-192)*z+(Y0-4)*c,h=hw(y),u=clamp((x-192)/h,-1,1);return s(h)*.62*Math.sqrt(1-u*u*.98)+(y>58?-Math.pow((y-58)/24,2)*9:0)}})}
  if(red){R.n++;let[x,y]=[X(200),Y(30)];for(let i=0;i<108;i++){R.glow(Math.round(x),Math.round(y),i%9<6?2:1,1,i%11<8?[1.15,.3,.2]:[.6,.1,.07]);x+=rn(i,3)<.5?0:rn(i,9)<.5?1:-1;y++}}
  // what swings in it, and the rope: hemp, with a knot where everybody's hands went
  {const[a,b]=L([192-Math.sin(T)*30,87]);of('iron',()=>{tube([L([192,80.4]),[a,b-4]],6,.3);ball(a,b,6,5.6,.56)});const y0=b+5,y1=red?y0+9:127+dy,rope=(x,ya,yb,w=3.2)=>of('paper',()=>{R.n++;for(let y=Math.round(Y(ya));y<Y(yb);y++)for(let i=-w;i<=w;i++){const t=((y*.55+i*1.1)%5+5)%5;R.put(Math.round(X(x)+Math.sin((y-Y(ya))*.03)*(ph?4*Math.sign(-T):0)+i),y,t<1.4?.28:.72,i/w*.9,(t-3)*.16)}});
    rope(a,y0,y1);if(!red){const sw=(ph?4*Math.sign(-T):0)*Math.sin((Y(y1)-Y(y0))*.03)/2.1,x=a+sw;of('paper',()=>{for(const[u,q]of[[0,5],[3.4,5.6],[6.6,4.6]])ball(x,y1+u,q,2.7,.66);R.n++;relief([[x-3,y1+8],[x+3,y1+8],[x+4.6,y1+15],[x+2,y1+14],[x+.4,y1+16.4],[x-1.6,y1+14.2],[x-4.4,y1+15.4]],{k:(u,v,d,px_)=>px_%3?.62:.3,b:4})})}
    else of('paper',()=>{R.n++;for(let q=0;q<19;q+=.012){const r=12+q*1.7,x=X(206)+Math.cos(q)*r,y=Y(155)+Math.sin(q)*r*.34-Math.max(0,3-q)*1.4;R.put(Math.round(x),Math.round(y),.4+.3*((q*12|0)%2),0,-.6);R.put(Math.round(x),Math.round(y)+1,.3,0,.3)}tube([[178,157],[170,160],[160,158],[152,161]],5,.6,'paper',{band:5})})}
  // little bells on a shelf nobody's polished, and a stair that goes up into the dark
  E.wood(24,110.6,64,3.4,.5,4);for(const[x,l]of[[29.6,24],[47.4,20]])of('oak',()=>{cyl(x-1.4,114,2.8,l,.5);ball(x,114+l*.5,2,3,.5)});for(const[x,h]of[[58,11],[69.6,13],[81,11]]){tube([[x,114],[x,118]],1.4,.6);relief([[x-1.4,118],[x+1.4,118],[x+2.6,118+h*.6],[x+4.6,118+h],[x-4.6,118+h],[x-2.6,118+h*.6]],{m:'brass',k:.6,b:6});of('iron',()=>ball(x,118+h+.8,1.1,1.1,.5))}
  for(let i=0;i<9;i++){const x=293+i*7.7,y=140.6-i*8.9;shade(x+18,y+6,22,5,.4);relief([[x+.6,y+2.4],[x+40,y+2.4],[x+40,y+9],[x+.6,y+9]],{k:.36,b:2,wear:.14});box(x-1,y,42,2.6,.72,{b:1});dark(x,y+2.6,40,1.6,.4)}
  for(const[x,h,w]of[[116.4,16,5],[123.8,27,4],[131,39,4],[249.4,33,4],[256.4,20,5]])E.candle(x,148,h,w);
  // ---- light
  lamp(89,70,{z:26,r:210,c:NIGHT,i:1.15,air:.03,fl:red?'red':'night'});lamp(294,70,{z:26,r:210,c:NIGHT,i:1.15,air:.03,fl:red?'red':'night'});lamp(124,134,{z:26,r:170,c:WARM,i:1.1,air:.02,fl:'fire'});lamp(253,136,{z:26,r:150,c:WARM,i:1.05,air:.02,fl:'fire'});lamp(192,120,{z:40,r:170,c:WARM,i:.62,fl:'fire'});lamp(178,-30,{z:110,r:460,c:red?[1,.5,.46]:[.78,.87,1.05],i:1});
  E.head=[X(240),Y(110)];return E}
