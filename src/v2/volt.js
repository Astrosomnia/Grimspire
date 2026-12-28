/* ==== LIGHTNING ==== (28 Dec, Jarred: "we need to make the electrical explosion look like an electric explosion. The shell it fires should also be a different
   colour. And let's make the shocked status look a little cooler too")
   Galvanic Mortar shells, from the barrel to the last twitch. Drawing only, apart from the marks other code leaves:
     p.gv      a shell in flight that's carrying it        GT_SHOT.shock   the blast going off is one (explode asks fxVoltWash to take the fire out of it)
     tr.vo     a tracer that's an arc, not a bullet        t.gtShock       Shocked: its next attack fizzles
   Everything is drawn in whole world pixels: a blue halo with a white thread down the middle, reshuffled about twenty times a second */
const VOLT={col:'#1c5cf2',mid:'#4aa0ff',hot:'#ffffff',rgb:[48,120,255],list:[],hz:21};
const voltTick=()=>Math.floor(time*(reduce?5:VOLT.hz));
// a jagged line. amp: how far it strays. w: how thick the halo is. fk: how many side branches
function voltBolt(x0,y0,x1,y1,sd,amp,w=3,fk=0,a=1){const L=Math.hypot(x1-x0,y1-y0);if(L<2)return;const n=Math.max(2,Math.ceil(L/6)),nx=-(y1-y0)/L,ny=(x1-x0)/L,P=[];
  for(let i=0;i<=n;i++){const u=i/n,k=i&&i<n?(v2h(i*7+3,sd,5)-.5)*2*amp*(.55+.45*Math.sin(u*3.14))+(v2h(i>>2,sd,9)-.5)*1.5*amp*Math.sin(u*3.14):0;P.push([x0+(x1-x0)*u+nx*k,y0+(y1-y0)*u+ny*k])}
  for(const[c,z,q]of[[VOLT.col,w,.8],[VOLT.mid,Math.max(1,w-1.4),.9],[VOLT.hot,Math.max(1,w-2),1]]){ctx.fillStyle=c;ctx.globalAlpha=a*q;for(let i=0;i<n;i++){const A=P[i],B=P[i+1],m=Math.max(1,Math.ceil(Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1])))),z1=c===VOLT.col?z:Math.max(1,z*(1-i/n*.5));for(let j=0;j<m;j++)ctx.fillRect(Math.round(A[0]+(B[0]-A[0])*j/m-z1/2),Math.round(A[1]+(B[1]-A[1])*j/m-z1/2),z1,z1)}}
  for(let f=0;f<fk;f++){const i=1+Math.floor(v2h(f,sd,21)*(n-1)),A=P[i],q=Math.atan2(y1-y0,x1-x0)+(v2h(f,sd,22)<.5?-1:1)*(.5+v2h(f,sd,23)*.6),l=L*(.18+.22*v2h(f,sd,24));voltBolt(A[0],A[1],A[0]+Math.cos(q)*l,A[1]+Math.sin(q)*l,sd*3+f+1,amp*.6,Math.max(2,w-1),0,a*.85)}ctx.globalAlpha=1}
// along the ground from (x,y): the lie of the stone out to R on one side
function voltCreep(x,y,R,d){const P=[];let Y=y;for(let q=0;q<=R;q+=5){const X=x+d*q;let k=-14;while(k<=16&&!(isSolid(X,Y+k+1)&&!isSolid(X,Y+k)))k++;if(k>16)break;Y+=k;P.push([X,Y])}return P}
/* ---- the blast ---- no fireball, no smoke: a white snap, then bolts thrown out of it that crawl off over the stone */
function fxVolt(x,y,r){VOLT.list.push({x,y,r,t:0,d:reduce?.6:.95,sd:Math.floor(RR()*9999),g:[voltCreep(x,y-2,r*1.9,1),voltCreep(x,y-2,r*1.9,-1)]});if(VOLT.list.length>8)VOLT.list.shift();voltSfx('blast')}
// called from explode with where its own dust began: takes back the flames, the smoke and the stone, and leaves sparks
function fxVoltWash(n0){for(let i=parts.length-1;i>=n0;i--){const p=parts[i];if(p.k==='ember'){p.k='spark';p.col=i%3?'#7cc4ff':'#ffffff';p.life*=.7;p.max=Math.max(p.life,.5)}else if(p.k==='fire'||p.k==='smoke'||p.k==='debris')parts.splice(i,1)}}
/* ---- drawn over the world ---- */
function voltDraw(){const dt=FRAME_DT||.016,T=voltTick();
  for(let i=VOLT.list.length-1;i>=0;i--){const e=VOLT.list[i];e.t+=S.hitstop>0?dt*.15:S.slow?dt*.45:dt;const u=e.t/e.d;if(u>=1){VOLT.list.splice(i,1);continue}const r=e.r;ctx.save();
    // the snap: a hard white disc with a blue edge, gone in four frames
    if(u<.16){const q=Math.round(r*(.75-u*2.4));for(const[c,z]of[[VOLT.col,q+4],[VOLT.mid,q+2],[VOLT.hot,q]]){ctx.fillStyle=c;for(let y=-z;y<=z;y+=2){const h=Math.round(Math.sqrt(Math.max(0,z*z-y*y)));ctx.fillRect(Math.round(e.x)-h,Math.round(e.y)+y,h*2,2)}}}
    // bolts out of the middle, longest at first
    if(u<.62){const n=Math.round(10*(1-u*.9)),R=r*(1.05+.6*Math.min(1,u*3));for(let k=0;k<n;k++){const s=e.sd+k*37+T*5;if(v2h(k,T+e.sd,3)<u*.7)continue;const a=(k+v2h(k,e.sd,1)*.8)/n*6.2832,l=R*(.6+.5*v2h(k,s,2));voltBolt(e.x,e.y,e.x+Math.cos(a)*l,e.y+Math.sin(a)*l*.92,s,r*.17,u<.3?4:3,u<.4?2:1,1-u*.6)}}
    // a broken cage of it round the edge of the blast
    if(u>.05&&u<.55){const R=r*(.7+.6*u*1.6),n=7;for(let k=0;k<n;k++){const s=e.sd+k*13+T*3;if(v2h(k,s,6)<.35)continue;const a=(k+T*.13)/n*6.2832,b=a+.7;voltBolt(e.x+Math.cos(a)*R,e.y+Math.sin(a)*R*.95,e.x+Math.cos(b)*R,e.y+Math.sin(b)*R*.95,s,r*.1,2,0,.9-u)}}
    // and what's left crawls away along the ground
    if(u>.08)for(const G of e.g){const L=G.length;if(L<3)continue;const h=Math.min(L-1,Math.round(L*Math.min(1,u*2.2))),b=Math.max(0,Math.round(L*(u-.45)*1.5));for(let k=b;k<h;k+=3){if(v2h(k,T,8)<.2+u*.5)continue;const A=G[k],B=G[Math.min(L-1,k+3)];voltBolt(A[0],A[1]-1,B[0],B[1]-1,k*17+T*7,3.6,2,0,1-u*.7);if(v2h(k,T,11)>.72)voltBolt(A[0],A[1]-1,A[0]+(v2h(k,T,12)-.5)*10,A[1]-5-v2h(k,T,13)*r*.35,k+T,2.4,2,0,1-u)}}
    ctx.restore()}
  for(const t of troopers)if(t.alive&&t.gtShock&&!(t.gin<1)&&!t.podded)voltBody(t,T);
  for(let i=VOLT_OFF.length-1;i>=0;i--){const q=VOLT_OFF[i],u=(time-q.t0)/.5;if(u<0||u>1){VOLT_OFF.splice(i,1);continue}for(let k=0;k<6;k++){if(v2h(k,T,31)<u)continue;const a=k/6*6.2832+v2h(k,T,32),l=(14+16*v2h(k,T,33))*(1-u*.4);voltBolt(q.x,q.y,q.x+Math.cos(a)*l,q.y+Math.sin(a)*l,k*7+T,4,3,1,1-u*.6)}}}
/* ---- Shocked ---- it crawls over them in fits: a few arcs from one part of the body to another, one down to the ground, then nothing for a moment */
function voltBody(t,T){const h=(risenOn(t)?RZTOP[rzKind(t)]||24:t.bh||BH)-3,w=6+(t.bw||0)*.8,sd=(t.x|0)*3+(t.gk?t.gk.length:1),beat=(time*1.15+v2h(sd,1))%1,hard=beat<.42;ctx.save();
  const at=(k,q)=>[t.x+(v2h(k,q,41)-.5)*2*w,t.y-2-v2h(k,q,42)*h];
  for(let k=0;k<(hard?3:1);k++){const q=sd+T+k*11;if(!hard&&v2h(k,q,43)<.55)continue;const A=at(k,q),B=at(k+5,q);voltBolt(A[0],A[1],B[0],B[1],q,4,hard?3:2,hard&&k<2?1:0,1)}
  if(hard&&v2h(1,sd+T,44)>.45){const d=v2h(2,sd+T,45)<.5?-1:1,X=t.x+d*(w+5+v2h(3,sd+T,46)*9);let y=t.y-6,k=0;while(k<26&&!isSolid(X,y)){y++;k++}if(k<26)voltBolt(t.x+d*w*.6,t.y-h*.55,X,y,sd+T,4,2,1,1)}ctx.restore()}
// what's left of an attack that never came
const VOLT_OFF=[];function voltOff(t){VOLT_OFF.push({x:t.x,y:t.y-(t.bh||BH)*.55,t0:time});voltSfx('off')}
// an arc from one body to the next
function voltArc(tr){const a=tr.life/tr.max,T=voltTick();for(let k=0;k<(a>.5?3:2);k++)voltBolt(tr.x0,tr.y0,tr.x1,tr.y1,T*3+k*29,9+k*6,k?2:4,k?0:3,Math.min(1,a*1.6)*(k?.7:1))}
// the shell: a white bead spitting sparks, with a thread of lightning behind it instead of fire
function voltShell(p){const T=voltTick(),v=Math.hypot(p.vx,p.vy)||1,x=-p.vx/v,y=-p.vy/v,l=Math.min(30,v*.07);voltBolt(p.x,p.y,p.x+x*l,p.y+y*l,T,4,3,1,.9);for(let k=0;k<3;k++){const a=v2h(k,T,51)*6.2832,q=5+v2h(k,T,52)*5;voltBolt(p.x,p.y,p.x+Math.cos(a)*q,p.y+Math.sin(a)*q,T+k*9,2.4,2,0,1)}
  const X=Math.round(p.x),Y=Math.round(p.y);for(const[c,q]of[[VOLT.col,5],[VOLT.mid,3],[VOLT.hot,2]]){ctx.fillStyle=c;ctx.fillRect(X-q,Y-q+1,q*2,q*2-2);ctx.fillRect(X-q+1,Y-q,q*2-2,q*2)}}
/* ---- its light ---- */
function voltLights(L){const T=voltTick();for(const e of VOLT.list){const u=e.t/e.d;L.push({x:e.x,y:e.y,r:e.r*2.6,c:VOLT.rgb,i:(1-u)*(.2+.4*v2h(T,e.sd,61)),h:.03*(1-u)})}
  for(const t of troopers)if(t.alive&&t.gtShock&&!(t.gin<1)){const sd=(t.x|0)*3+(t.gk?t.gk.length:1),hard=(time*1.15+v2h(sd,1))%1<.42;L.push({x:t.x,y:t.y-14,r:62,c:VOLT.rgb,i:hard?.2+.3*v2h(T,sd,62):.08,h:.02})}}
/* ---- the mark under their feet ---- the same place Burning puts its flames */
const VOLT_PIP=['...xx','..xx.','.xxxx','..xx.','.xx..','.x...'];
function voltPip(sx,sy,k){const z=Math.max(1,Math.round(k*.8)),x0=Math.round(sx-2.5*z),y0=Math.round(sy+3*k),on=(time*1.15)%1<.6;const F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x0+a*z,y0+b*z,w*z,h*z)};for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])VOLT_PIP.forEach((r,j)=>[...r].forEach((q,i)=>q==='x'&&F('#07090f',i+a,j+b,1,1)));VOLT_PIP.forEach((r,j)=>[...r].forEach((q,i)=>q==='x'&&F(on&&j<3?'#ffffff':'#7cc4ff',i,j,1,1)))}
/* ---- sound ---- */
const VOLT_SND={};function voltSfx(k){if(time-(VOLT_SND[k]??-9)<.12&&time>=(VOLT_SND[k]??-9))return;VOLT_SND[k]=time;
  if(k==='blast'){noise(.05,5200,.7,'bandpass');noise(.5,2600,.34,'bandpass');tone(1900,90,.22,.22,'sawtooth');tone(120,46,.5,.4);for(let i=0;i<5;i++)setTimeout(()=>{noise(.03+.03*i%.05,3400+i*700,.22,'bandpass');tone(900+i*330,220,.05,.07,'square')},90+i*85)}
  else{noise(.12,4200,.3,'bandpass');tone(1400,120,.14,.12,'sawtooth')}}
