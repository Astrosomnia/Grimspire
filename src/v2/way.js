/* ==== THE WAY UP: one window ==== (30 Dec, evening, Jarred: "I don't like how we have two windows to the side to explain what's in the middle... our very first one was closer conceptually...
   I see a branching path going up a central glass pane. At the end of each battle you choose one route or the other. At that moment, the options collapse in and form the central 'true'
   journey, which crystallises into glass... the choices taking place on the pane itself. The 'rooms' in between should be present on the path itself as well")
   One pointed window on every screen. Up the middle, from the water, is the climb so far: a medallion a floor and, on the path between them, the door you went through after it. From the lamp at
   the top of it two roads fork, one up each side, and come back together under the next floor. A road is what happens in the order it happens: the fight, what it pays, the room after. The glass
   round it takes the fight's colour, and an omen cracks its medallion. The Bellwarden's rose is at the top. What you've touched is written in the panel at the foot of the window, where a donor's
   name would go.
   Climb, and the road you didn't take breaks, the one you did slides into the middle, and the window sets round it (wayForm).
   wayPlan() decides where everything goes, in one place for every size; the buttons are put there and the canvas paints the glass behind them (WAY.paint).
   The door after a floor is rolled with the road (wayDoor), so what the window shows is what you get (roomFork reads it). Looks only, but for that roll, which is between floors. */
const GT_ROMAN=['I','II','III','IV','V'],GT_RNAME={siege:'Vigil',escape:'Deluge',purge:'Purge',hunt:'Hunt',tide:'Tide',boss:'The Bellwarden'};
const WAY={px:2,FIGHT:{siege:[96,120,40],escape:[24,140,140],purge:[190,24,44],hunt:[222,150,30],tide:[34,96,206],boss:[186,16,32]},
  REW:{doc:[236,192,60],mod:[230,104,40],arms:[134,168,216],rites:[112,204,74],relic:[222,206,164]},
  PAYS:{doc:'Clear it and take one of three Doctrines.',mod:'Clear it and take one of three Mods.',arms:'Clear it and take weapons out of the crate.',rites:'Clear it and take one of three Rites.',relic:'Clear it and take one of three Relics.'},
  // the fights, as paint on the glass: drawn as lines, then cut to whole pixels
  SYM:{
  purge:(c,x,y,r)=>{for(const s of[-1,1]){c.beginPath();c.moveTo(x-r*.62*s,y-r*.62);c.lineTo(x+r*.5*s,y+r*.5);c.stroke();c.beginPath();c.moveTo(x+r*.3*s,y+r*.62);c.lineTo(x+r*.62*s,y+r*.3);c.stroke()}},
  hunt:(c,x,y,r)=>{c.beginPath();c.arc(x,y+r*.12,r*.32,0,7);c.stroke();c.beginPath();c.ellipse(x,y-r*.46,r*.46,r*.15,0,0,7);c.stroke();c.beginPath();c.moveTo(x-r*.46,y+r*.76);c.quadraticCurveTo(x,y+r*.34,x+r*.46,y+r*.76);c.stroke()},
  tide:(c,x,y,r)=>{for(let i=-1;i<=1;i++){c.beginPath();for(let u=-1;u<=1.001;u+=.1){const px=x+u*r*.7,py=y+i*r*.4+Math.sin(u*Math.PI*1.5)*r*.13;u<-.99?c.moveTo(px,py):c.lineTo(px,py)}c.stroke()}},
  siege:(c,x,y,r)=>{c.strokeRect(x-r*.5,y-r*.3,r,r*.85);for(const q of[-.5,0,.5]){c.beginPath();c.moveTo(x+q*r,y-r*.3);c.lineTo(x+q*r,y-r*.6);c.stroke()}},
  escape:(c,x,y,r)=>{for(const o of[-.12,.32]){c.beginPath();c.moveTo(x-r*.44,y+r*o);c.lineTo(x,y-r*(.44-o));c.lineTo(x+r*.44,y+r*o);c.stroke()}c.beginPath();c.moveTo(x-r*.6,y+r*.7);c.lineTo(x+r*.6,y+r*.7);c.stroke()},
  boss:(c,x,y,r)=>{c.beginPath();c.moveTo(x-r*.55,y+r*.42);c.quadraticCurveTo(x-r*.45,y-r*.6,x,y-r*.62);c.quadraticCurveTo(x+r*.45,y-r*.6,x+r*.55,y+r*.42);c.closePath();c.stroke();c.beginPath();c.moveTo(x-r*.74,y+r*.42);c.lineTo(x+r*.74,y+r*.42);c.stroke();c.fillRect(x-r*.12,y+r*.5,r*.24,r*.24)}},
  // what a floor pays, seven by seven
  MARK:{doc:['...#...','..#.#..','.#...#.','#..#..#','.#...#.','..#.#..','...#...'],mod:['..###..','.#...#.','#..#..#','#.#.#.#','#..#..#','.#...#.','..###..'],arms:['#.....#','.#...#.','..#.#..','...#...','..#.#..','##...##','##...##'],
    rites:['...#...','...#...','.#####.','...#...','...#...','...#...','...#...'],relic:['...#...','.#.#.#.','..###..','#######','..###..','.#.#.#.','...#...'],q:['..###..','.#...#.','.....#.','....#..','...#...','.......','...#...']}};
const wayMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const wayGlow=k=>k==='glz'?[255,198,74]:v2rgb(ROOMS[k].glow);
// how far (px,py) is inside a pointed opening. Less than nothing is outside it
function wayIn(L,px,py){const a=L.w/2,u=py-L.y,x=Math.abs(px+.5-L.x-a);if(L.rise<a&&u<L.rise)return Math.min(L.rise-Math.hypot(x*L.rise/a,L.rise-u),L.y+L.h-1-py);/* wider than it's tall: a round head */const rr=(a*a+L.rise*L.rise)/(2*a);return Math.min(u>=L.rise?a-x:rr-Math.hypot(x+rr-a,L.rise-u),L.y+L.h-1-py)}

/* the glass. light: the opening in the stone {x,y,w,h,rise}; tints: [{pts,r,type,lit,om}] the pieces near a path take its colour; panel: {x,y,w,h}; nodes: [{g,k,x,y,r,lit,om}]; ribbons: [{pts,w,c,lit}] */
WAY.paint=function(cv,W,H,o){cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),d=im.data,LEAD=[9,10,15],T=8;
  const set=(x,y,c,k=1)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0]*k;d[i+1]=c[1]*k;d[i+2]=c[2]*k;d[i+3]=255},onGlass=new Uint8Array(W*H);
  const q=o.q||9,BL=[[24,50,150],[32,68,174],[18,38,118],[44,82,186],[28,58,136]],ACC=[[150,22,44],[104,34,132],[150,22,44]],SEA=[[26,136,148],[18,104,128],[14,76,108],[34,158,160]];
  const seed=(i,j)=>[(i+.5+(v2h(i,j,3)-.5)*.86)*q,(j+.5+(v2h(i,j,4)-.5)*.86)*q];
  // which piece a pixel is in, and how near its lead: two nearest of the jittered points
  const piece=(x,y)=>{const I=Math.floor(x/q),J=Math.floor(y/q);let a=1e9,b=1e9,pi=0,pj=0,ax=0,ay=0;for(let j=J-1;j<=J+1;j++)for(let i=I-1;i<=I+1;i++){const s=seed(i,j),e=Math.hypot(s[0]-x,s[1]-y);if(e<a){b=a;a=e;pi=i;pj=j;ax=s[0];ay=s[1]}else if(e<b)b=e}return[pi,pj,b-a,(ax-x)+(ay-y)]};
  const glass=(x,y,pal,lit,acc)=>{const p=piece(x,y),h=v2h(p[0],p[1],6);if(p[2]<1.15)return wayMix(LEAD,[26,28,36],lit*.5);let c=h<(acc||0)?ACC[h/(acc||1)*3|0]:pal[h*97%pal.length|0];const k=lit*(.74+.46*v2h(p[0],p[1],8))*(.95+.1*v2h(x,y,2))*(p[2]<2.4&&p[3]>0?1.32:1);return[Math.min(255,c[0]*k+4),Math.min(255,c[1]*k+4),Math.min(255,c[2]*k+6)]};
  const roadPal=t=>BL.slice(0,4).map((b,i)=>wayMix(b,WAY.FIGHT[t]||[150,150,160],[.72,.86,.6,.95][i]));
  const lampY=o.lampY,fall=y=>Math.max(.26,Math.min(1,1-(lampY-y)/(H*.62)*.85)),L=o.light,PB=o.panel;
  const near=(x,y,P)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l)):0;m=Math.min(m,Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t))}return m};
  // whole pieces take a road's colour, never part of one
  const TC=new Map(),tint=(i,j)=>{const k=i*997+j;let v=TC.get(k);if(v===undefined){const s=seed(i,j);v=null;let e=1;for(const t of o.tints||[]){const u=near(s[0],s[1],t.pts)/(t.r*(.72+.56*v2h(i,j,13)));if(u<e){e=u;v=t}}TC.set(k,v)}return v},PAL={};
  const ground=(x,y)=>{const p=piece(x,y),t=tint(p[0],p[1]),lit=fall(y);if(!t)return glass(x,y,BL,lit*.62,.05);return glass(x,y,PAL[t.type]||(PAL[t.type]=roadPal(t.type)),Math.max(t.lit,lit*.3),t.om?.2:.03)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=wayIn(L,x,y);
    if(e<-T)continue;
    if(e<0){// stone: a chamfer going in, coursed, worn, and lit a little by the glass
      const dd=-e,c=(Math.floor(y/13)+(x<L.x+L.w/2?0:3)),jo=y%13===0&&dd>2.2,k=(dd<1.3?.12:dd<2.6?.4:dd<4.2?.62:dd<6.8?.5:.3)*(.82+.3*v2h(c,1,5))*(.86+.24*v2h(x,y,7))*(jo?.45:1),u=(x-L.x)/L.w;set(x,y,[150,152,162],k*(.62+.5*(u<.5?1-u:.5)));continue}
    onGlass[y*W+x]=1;const lit=fall(y);
    if(e<1){set(x,y,LEAD);continue}
    if(e<4){const v=L.y+L.h-1-y<5?x-L.x:y<L.y+L.rise?Math.abs(x-L.x-L.w/2)*.8+y:y,s=Math.floor(v/6),j=(v|0)%6===0;set(x,y,j?LEAD:s%2?[170,24,44]:[214,164,46],j?1:lit*(.8+.3*v2h(s,x>L.x?1:2)));continue}
    if(e<5){set(x,y,LEAD);continue}
    // the panel at the foot: dark glass in a gold lead, for the words
    if(PB&&y>=PB.y&&e>=5){const u=y-PB.y;if(u<1||u>=2&&u<3){set(x,y,LEAD);continue}if(u<2){set(x,y,[196,150,52],.9);continue}const p=piece(x,y);set(x,y,p[2]<1.1?[7,8,14]:[17,20,36],p[2]<1.1?1:.8+.35*v2h(p[0],p[1],8));continue}
    if(o.sea&&y>o.sea+Math.sin(x*.13)*2.2){const w=Math.sin(x*.11+Math.floor((y-o.sea)/7)*1.9)*1.8,r=((y-o.sea+w)%7+7)%7;set(x,y,r<1?LEAD:SEA[Math.min(3,((y-o.sea+w)/7|0)%4)],r<1?1:r<2.2?1.12:.8);continue}
    set(x,y,ground(x,y))}
  const disc=(cx,cy,r,f)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const e=Math.hypot(x+.5-cx,y+.5-cy);if(e<=r){const c=f(x,y,e);if(c)set(x,y,c)}}};
  // the path: glass between leads, only ever on the glass
  for(const b of o.ribbons||[])for(const[w,c]of[[b.w+1.3,LEAD],[b.w,b.c]]){let i=0;for(let q=1;q<b.pts.length;q++){const A=b.pts[q-1],B=b.pts[q],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])*1.5));for(let v=0;v<=n;v++,i++){const t=v/n,x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t;if(b.dash&&(i/9|0)%2)continue;for(let j=-Math.ceil(w);j<=w;j++)for(let k=-Math.ceil(w);k<=w;k++)if(j*j+k*k<=w*w){const X=x+k|0,Y=y+j|0;if(X>=0&&Y>=0&&X<W&&Y<H&&onGlass[Y*W+X])set(X,Y,c===LEAD?LEAD:(i/3|0)%4===0?wayMix(c,LEAD,.6):c,c===LEAD?1:(b.lit||1)*(j<0?1.1:.85))}}}}
  const inked=(fn,r)=>{const n=Math.ceil(r*2)+2,c=mk(n,n),q=c.getContext('2d');q.strokeStyle=q.fillStyle='#fff';q.lineWidth=Math.max(1.5,r*.2);q.lineCap='square';fn(q,n/2,n/2,r);const a=q.getImageData(0,0,n,n).data;return(x,y)=>{const X=Math.floor(x+n/2),Y=Math.floor(y+n/2);return X>=0&&Y>=0&&X<n&&Y<n&&a[(Y*n+X)*4+3]>118}};
  const medal=(cx,cy,r,type,lit,om)=>{const col=WAY.FIGHT[type]||[160,160,170],ri=Math.round(r*.72),n=r>14?14:10,ink=inked(WAY.SYM[type]||WAY.SYM.purge,ri-1),A=om?[210,24,44]:type==='hunt'?[48,84,180]:[214,168,60],B=om?[96,10,24]:type==='hunt'?[150,176,220]:[52,96,176];
    disc(cx,cy,r+1,()=>LEAD);disc(cx,cy,r,(x,y,e)=>{const k=lit*(1.12-(x-cx+y-cy)/r*.2);if(e>r-.9||Math.abs(e-ri)<.62)return LEAD;if(e>ri){const a=(Math.atan2(y+.5-cy,x+.5-cx)/6.28318+1)*n,s=Math.floor(a);return(a-s)*6.28*e/n<1?LEAD:(s%2?A:B).map(v=>Math.min(255,v*k))}
      if(ink(x+.5-cx,y+.5-cy))return[24,12,14];const f=1.25-e/ri*.5;return col.map(v=>Math.min(255,(v*f+26*(1-e/ri))*k))});
    if(om)for(const[a,s]of[[-.9,1],[1.5,2],[3.4,3]]){let x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r,b=a+3.14159;for(let i=0;i<r*1.1&&Math.hypot(x-cx,y-cy)<=r+.5;i++){set(x,y,[255,214,206]);if(i%3===0)set(x+1,y,LEAD);x+=Math.cos(b);y+=Math.sin(b);if(v2h(i,s,9)<.34)b+=(v2h(i,s,11)-.5)*2}}};
  const mark=(id,cx,cy,c,z=1)=>{const M=WAY.MARK[id];if(!M)return;const X=Math.round(cx-3.5*z),Y=Math.round(cy-3.5*z);M.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#')for(let b=0;b<z;b++)for(let a=0;a<z;a++)set(X+i*z+a,Y+j*z+b,c)})};
  const foil=(cx,cy,r,rew,lit)=>{const c=WAY.REW[rew]||[200,200,200],h=r*.52,L=[[0,-h],[h,0],[0,h],[-h,0]];for(const[k,p]of[[1.2,0],[0,1]])for(const[a,b]of L)disc(cx+a,cy+b,h+k,(x,y)=>p?c.map(v=>Math.min(255,v*lit*(1.15-(x-cx+y-cy)/r*.18))):LEAD);disc(cx,cy,r*.55,(x,y)=>c.map(v=>Math.min(255,v*lit*1.1)));mark(rew,cx,cy,[30,16,12])};
  // the way through after a floor: a small version of the doors themselves
  const door=(cx,cy,r,k,lit)=>{const w=Math.max(9,Math.round(r*1.5))|1,h=Math.round(r*2.1),L={x:Math.round(cx-w/2),y:Math.round(cy-h/2),w,h,rise:Math.round(w*.8)},G=k?wayGlow(k):[90,96,112],c0=L.x+(w>>1),my=L.y+Math.round(h*.52);
    for(let y=L.y-2;y<L.y+h+1;y++)for(let x=L.x-2;x<L.x+w+2;x++){const e=wayIn(L,x,y);if(e<-2)continue;set(x,y,e<-1?LEAD:e<0?[150,150,160]:e<1?LEAD:e<2?G:(x-c0)%3===0?[24,21,20]:[66,58,50],e<0||e>=2?.55+lit*.45:lit)}
    for(let y=L.y+4;y<L.y+h;y++)if(wayIn(L,c0+(w>>1)-2,y)>=1)set(c0+(w>>1)-2,y,G,lit);
    const P=k==='glz'?[[-1,-1,[255,90,130]],[0,-1,[255,214,90]],[1,-1,[90,220,255]],[-1,0,[120,240,120]],[0,0,[255,255,255]],[1,0,[255,150,60]],[-1,1,[90,130,255]],[0,1,[200,110,255]],[1,1,[255,90,130]]]:k==='altar'?[[0,-2],[0,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]]:k==='vat'?[[0,-2],[-1,-1],[0,-1],[1,-1],[0,0],[0,1],[-1,2],[1,2]]:k==='odd'?[[-1,-2],[0,-2],[1,-1],[1,0],[0,1],[0,3]]:k==='bell'?[[0,-2],[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-2,1],[-1,1],[0,1],[1,1],[2,1]]:k==='arms'?[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1],[0,-2],[0,0],[0,1]]:k?[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]]:[];for(const[a,b,c]of P)set(c0+a,my+b,c||G,Math.max(.7,lit))};
  // an omen: a splinter of red with a crack in it
  const shard=(cx,cy,r,lit)=>{const P=[[.1,-1],[.62,-.35],[.95,.25],[.25,.95],[-.3,.6],[-.85,.45],[-.6,-.25]];for(const[k,p]of[[1.25,0],[1,1]])for(let y=Math.floor(cy-r*1.4);y<=cy+r*1.4;y++)for(let x=Math.floor(cx-r*1.4);x<=cx+r*1.4;x++){const u=(x+.5-cx)/r/k,v=(y+.5-cy)/r/k;let s=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>v!==b[1]>v&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])s=!s}if(s)set(x,y,p?(u-v>.45?[255,120,120]:u+v>.5?[150,12,30]:[236,34,58]):LEAD,p?lit:1)}
    let x=cx-r*.3;for(let y=cy-r*.6;y<cy+r*.6;y++){set(x,y,[60,4,12]);if(v2h(y|0,3)<.6)x++}};
  const rose=(cx,cy,r,lit)=>{for(let i=0;i<8;i++){const a=i/8*6.28318,x0=cx+Math.cos(a)*r*.68,y0=cy+Math.sin(a)*r*.68,pr=r*.31,c=i%2?[176,22,46]:[226,142,34];disc(x0,y0,pr+1,()=>LEAD);disc(x0,y0,pr,(x,y,e)=>Math.abs(e-pr*.5)<.55?LEAD:c.map(v=>Math.min(255,v*lit*(e<pr*.5?1.25:.9))))}medal(cx,cy,r*.44,'boss',lit)};
  for(const n of o.nodes)({fight:()=>medal(n.x,n.y,n.r,n.k,n.lit,n.om),door:()=>door(n.x,n.y,n.r,n.k,n.lit),rew:()=>foil(n.x,n.y,n.r,n.k,n.lit),omen:()=>shard(n.x,n.y,n.r,n.lit),boss:()=>rose(n.x,n.y,n.r,n.lit),unk:()=>{disc(n.x,n.y,n.r+1,()=>LEAD);disc(n.x,n.y,n.r,(x,y,e)=>e>n.r-1?LEAD:e>n.r-2.4?[40,44,62]:[26,30,48]);mark('q',n.x,n.y,[112,120,146])}}[n.g])();
  for(const[x,y,c]of o.ends||[])for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const e=Math.abs(i)+Math.abs(j);if(e<=4)set(x+i,y+j,e>2?LEAD:c)}
  g.putImageData(im,0,0);
  // light coming off it, in the same pixels
  const s=mk(Math.max(4,W>>3),Math.max(4,H>>3)),z=s.getContext('2d');z.imageSmoothingEnabled=true;z.drawImage(cv,0,0,s.width,s.height);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.26;g.imageSmoothingEnabled=true;g.drawImage(s,0,0,W,H);g.restore()};

/* the door a road leads to, rolled with the road so the window can show it. Two roads show two different rooms when there are two to show */
function wayDoor(r,st,not){if(!r||st>=GT_STAGES)return;let L=roomList(st);if(!L.length)return;if(L.length>1&&not)L=L.filter(k=>k!==not);r.room=roomRoll(L)}
// the climb so far, for the foot of the window: each floor, and the door you took after it
const wayWent=p=>p.k==='glz'?'The Glazier':p.k==='odd'&&p.L.odd?ODD[p.L.odd].n:ROOMS[p.k].n;
function wayPast(){const O=[];for(let f=1;f<=GT.floor;f++){const L=GT.plan[f-1]||{type:'purge'};O.push({g:'fight',k:L.type,f,L});if(L.went)O.push({g:'door',k:L.went,f,L})}return O}
const wayPlace=r=>GT_TPLN[r.tpl]?GT_TPLN[r.tpl]:'';
const wayLow=s=>s.replace(/^The /,'the ').replace(/^Open/,'open');
/* ---- where everything goes ---- in CSS px, inside a window w by h. From the foot: the panel, the climb so far, the fork, the two roads, the floors to come, the rose.
   Everything's a size at full height and shrinks together when there isn't the room. P: how many floors behind you, D: which of them have a door after, U: floors ahead you can't see */
function wayPlan(w,h,P,D,U,one){const low=h<400,big=w>=480&&h>=560,cx=w/2,head=low?34:big?30:28,foot=low?58:big?112:h<600?102:108,base=h-14-foot;
  const Z={rose:low?62:big?118:96,unk:low?0:big?30:26,past:low?26:big?60:50,door:low?18:big?40:34,med:low?64:big?116:84,rew:low?26:big?44:34,room:low?30:big?52:42,gap:low?3:big?8:6,name:low?46:big?66:52};
  if(one){Z.rose=low?110:big?210:170;Z.unk=0}
  // on its side there's no height for it all: the water's over everything but the last floor
  const skip=low?Math.max(0,P-1):0;P-=skip;D=D.slice(skip);
  const doors=D.filter(Boolean).length,need=k=>(P*Z.past+doors*Z.door*1.36+(P+doors)*Z.gap+Z.rose+U*(Z.unk+Z.gap)+(one?30:low?Z.med*.62+18:Z.med*.62+Z.rew+Z.room*1.36+Z.gap*3))*k,fit=()=>Math.min(1,(base-head-10)/need(1));if(fit()<1){Z.past*=.84;Z.door*=.84}const k=fit();for(const q in Z)Z[q]*=k;Z.name=Math.max(Z.name,low?32:38);
  const N={past:[],up:[],roads:[]},O={w,h,cx,low,big,head,foot,base,Z,N,skip};let y=base-Z.gap*1.5;
  for(let f=0;f<P;f++){y-=Z.past/2;N.past.push({f:f+skip,g:'fight',x:cx,y,s:Z.past});y-=Z.past/2+Z.gap;if(D[f]){y-=Z.door*.68;N.past.push({f:f+skip,g:'door',x:cx,y,s:Z.door});y-=Z.door*.68+Z.gap}}
  O.fork=[cx,y-4];let t=head+Z.rose/2;N.rose={x:cx,y:t,s:Z.rose};t+=Z.rose/2+Z.gap;for(let i=0;i<U;i++)if(Z.unk){t+=Z.unk/2;N.up.unshift({x:cx,y:t,s:Z.unk});t+=Z.unk/2+Z.gap}
  O.join=[cx,t-Z.gap];if(one)return O;
  // the roads: up the outside, and in again under whatever's next
  const side=low?w*.31:Math.min(w*.265,Z.med*1.45),my=Math.min(O.fork[1]-(low?4:Z.med*.16),base-Z.med*.5-Z.name),jy=O.join[1]+(low?4:6),top=low?my-Z.med*.1:my-Z.med*.5-Z.gap;
  for(const d of[-1,1]){const x=cx+d*side,q=u=>[x+(cx-x)*u*u,top+(jy-top)*(2*u-u*u)],b=low?u=>[x-d*Z.med*.4+(cx-x+d*Z.med*.4)*u,my-8+(jy-my+8)*Math.sin(u*1.5708)]:q,R=b(low?.36:top-jy<130?.19:.27),G=b(low?.72:.76);
    N.roads.push({d,med:{x,y:my,s:Z.med},rew:{x:R[0],y:R[1],s:Z.rew},room:{x:G[0],y:G[1],s:Z.room},in:[O.fork,[cx+d*side*.34,O.fork[1]-Z.gap],[x-d*Z.med*.4,my+Z.med*(low?.3:.12)]],out:Array.from({length:13},(_,i)=>b(i/12)),name:{x,y:my+Z.med*.5+2}})}
  return O}

function gtSpire(st,opts){const N=GT_STAGES,P=$('#gtPick'),one=opts.length<2,wrap=glzEl('div','way gtwin'),cv=document.createElement('canvas'),top=glzEl('div','wtop'),say=glzEl('p','wsay'),roads=glzEl('div','gtroads'),past=glzEl('div','wpast'),go=glzEl('button','go','Climb');
  go.type='button';go.disabled=true;say.setAttribute('aria-live','polite');cv.setAttribute('aria-hidden','true');cv.className='wcv';
  const cur=gtL();if(cur&&!cur.got){cur.got=(GT.picks||[]).slice(GT.pickN||0);GT.pickN=(GT.picks||[]).length}
  let sel=null,on=null,geo=null,raf=0,last=0,form=null,ready=null,rt=0;
  const tell=(t,x,red)=>{say.replaceChildren(glzEl('b','',t),...[].concat(x||[]).filter(Boolean).map(s=>{const c=/^Cursed\. /.test(s),e=glzEl('span',c||red?'om':'',s.replace(/^Cursed\. /,''));if(c)e.prepend(glzEl('strong','','Cursed floor'),' ');return e}));fitSay();say.classList.remove('in');void say.offsetWidth;say.classList.add('in')};
  // as big as it can be and still fit the panel
  const fitSay=()=>{say.style.fontSize='';say.classList.remove('long');if(!say.clientHeight)return;if(say.scrollHeight>say.clientHeight+16)say.classList.add('long');for(let z=parseFloat(getComputedStyle(say).fontSize);z>10.5&&say.scrollHeight>say.clientHeight;)say.style.fontSize=(z-=.5)+'px'};
  // anything set in the glass: a button with a hole the size of its picture, which the canvas fills
  const node=(g,k,cls,label,act)=>{const b=glzEl('button','wb '+(cls||'')),i=glzEl('i','wn');b.type='button';i.dataset.g=g;i.dataset.k=k||'';b.append(i);if(label)b.setAttribute('aria-label',label);b.addEventListener('click',()=>{mark(b);act()});return b};
  const mark=b=>{if(on)on.classList.remove('on');on=b;b.classList.add('on')};
  const title=r=>(GT_RNAME[r.type]||r.name)+(wayPlace(r)?', '+wayLow(wayPlace(r)):'');
  const pick=(i,quiet)=>{const was=sel;sel=i;const r=opts[i].r;[...roads.children].forEach((e,j)=>{e.classList.toggle('sel',j===i);e.classList.toggle('off',j!==i);e.querySelector('.road').setAttribute('aria-pressed',String(j===i))});go.disabled=false;if(!quiet){mark(roads.children[i].querySelector('.road'));tell(one?'The last floor':title(r),(r.how||[]).map(h=>/^Omen\. /.test(h)?'Cursed. '+omenPays(r):h)/* (30 Dec, Jarred: "It's still explaining what the Curse is ... Let's just have it say CURSED FLOOR in red"). You find out which when you get there */);if(!coarse&&!document.body.classList.contains('kb'))go.focus({preventScroll:true})}if(was!==i){sfx('clink');paint();clearTimeout(rt);if(!one&&!reduce)rt=setTimeout(()=>{if(!form&&geo&&sel===i&&wrap.isConnected&&!P.hidden)ready=[geo,i,wayForm(cv,geo,i,opts[i].r,leave)]},220)}};
  // the top: the rose, and the floors you can't see yet
  if(!one){top.append(node('boss','','wrose','The Bellwarden, floor '+N,()=>tell('The Bellwarden','He\u2019s on the last floor. Floor '+N+'.')));for(let f=N-1;f>st;f--)top.append(node('unk','','wunk','Floor '+f,()=>tell('Floor '+f,'Too high to see from here.')))}
  opts.forEach((o,i)=>{const r=o.r,b=glzEl('div','wl'),m=glzEl('button','road'),ic=glzEl('i','wn'),nm=glzEl('span','wname');m.type='button';m.setAttribute('aria-pressed','false');ic.dataset.g=one?'boss':'fight';ic.dataset.k=r.type;
    nm.append(glzEl('b','',(GT_RNAME[r.type]||r.name).replace(/^The (?!B)/,'')),glzEl('small','',wayPlace(r)));m.append(ic,nm);m.addEventListener('click',()=>pick(i));b.append(m);
    const chip=(g,k,cls,t,act)=>{const c=node(g,k,'wyc '+cls,'',()=>{pick(i,1);act()});if(t)c.append(glzEl('span','',t));else c.setAttribute('aria-label',g==='omen'?'Cursed floor':k);b.append(c);return c};
    if(r.reward)chip('rew',r.reward,'rw',GT_REWARDS[r.reward].name,()=>tell(GT_REWARDS[r.reward].name,WAY.PAYS[r.reward]));else if(r.type==='collect')chip('rew','glass','rw','Glass',()=>tell('Whatever you save',WAY.PAYS.glass));
    if(r.omen&&CU[r.omen]){b.classList.add('omen');chip('omen',r.omen,'om','',()=>tell('',['Cursed. '+omenPays(r)]))}
    if(r.room)chip('door',r.room,'dr',ROOMS[r.room].n,()=>tell(ROOMS[r.room].n,['After this floor: the Glazier\u2019s door or this one.',roomTxt(ROOMS[r.room].sub)+'.'])).style.setProperty('--dg',ROOMS[r.room].glow);
    roads.append(b)});
  const W0=wayPast();W0.forEach(p=>{const L=p.L;past.append(p.g==='fight'?node('fight',p.k,'wf','Floor '+p.f+', '+(GT_RNAME[p.k]||p.k),()=>tell('Floor '+p.f+': '+title(Object.assign({type:p.k},L)),[L.omen&&CU[L.omen]?'Cursed. '+CU[L.omen].n+'.':'',L.got&&L.got.length?'You came away with '+L.got.slice(0,4).join(', ')+(L.got.length>4?' and more':'')+'.':'Cleared.'])):node('door',p.k,'wd',wayWent(p),()=>tell(wayWent(p),'The door you took after floor '+p.f+'.')));if(L.omen&&p.g==='fight')past.lastChild.dataset.om=1});
  wrap.append(cv,top,past,roads,say);wrap.classList.toggle('one',one);
  const paint=()=>{if(!wrap.isConnected||form)return;const s=WAY.px,B=wrap.getBoundingClientRect(),w=B.width,h=B.height,W=Math.floor(w/s),H=Math.floor(h/s),T=9;if(W<40||H<40)return;
    const D=Array.from({length:GT.floor},(_,f)=>W0.some(p=>p.g==='door'&&p.f===f+1)),G=wayPlan(w,h,GT.floor,D,Math.max(0,N-1-st),one),nodes=[];
    wrap.classList.toggle('low',G.low);wrap.classList.toggle('big',G.big);wrap.classList.toggle('tight',!G.low&&!one&&G.Z.med<70);cv.style.width=W*s+'px';cv.style.height=H*s+'px';
    const V=(p)=>[p[0]/s,p[1]/s],lit=i=>sel===i?1.1:sel==null?.92:.42;
    // a button centred on its picture, never smaller than a fingertip
    const seat=(b,n,o,min=40)=>{const i=b.querySelector('.wn'),z=n.s,g=i.dataset.g,hh=g==='door'?z*1.36:z,bw=Math.max(z,min),bh=Math.max(hh,min);b.style.cssText+=`;left:${n.x-bw/2}px;top:${n.y-bh/2}px;width:${bw}px;height:${bh}px`;i.style.cssText=`left:${(bw-z)/2}px;top:${(bh-hh)/2}px;width:${z}px;height:${hh}px`;
      const q=Object.assign({g,k:i.dataset.k,x:n.x/s,y:n.y/s,r:Math.max(5,Math.round(z/s/2)-1),el:b},o);nodes.push(q);return q};
    {const kids=[...past.children],off=kids.length-G.N.past.length;kids.forEach((b,j)=>{b.hidden=j<off;if(j>=off)seat(b,G.N.past[j-off],{lit:.98,om:!!b.dataset.om},34)})}
    if(!one)[...top.children].forEach((b,j)=>{const n=j?G.N.up[G.N.up.length-j]:G.N.rose;b.hidden=!n;if(n)seat(b,n,{lit:j?.42:.52},30)});
    const tints=[],rb=[],fac=v2rgb(TEAM[GT.me].col),F=G.N.past,col=[255,206,92];
    F.forEach(n=>{if(n.g==='fight')tints.push({pts:[V([n.x,n.y])],r:n.s/s*.95,type:GT.plan[n.f]&&GT.plan[n.f].type,lit:.72,om:GT.plan[n.f]&&GT.plan[n.f].omen})});
    if(F.length)rb.push({pts:[...F.map(n=>V([n.x,n.y])),V(G.fork)],w:2,c:fac});
    if(!one&&G.N.up.length)rb.push({pts:[...G.N.up.map(n=>V([n.x,n.y])),V([G.N.rose.x,G.N.rose.y])],w:1,c:[70,78,104],lit:.8});
    opts.forEach((o,i)=>{const b=roads.children[i],m=b.querySelector('.road'),ic=m.querySelector('.wn'),nm=m.querySelector('.wname');
      if(one){const n=G.N.rose,z=n.s;m.style.cssText=`left:${n.x-z/2}px;top:${n.y-z/2}px;width:${z}px;height:${z}px`;ic.style.cssText=`left:0;top:0;width:${z}px;height:${z}px`;nodes.push({g:'boss',k:'boss',x:n.x/s,y:n.y/s,r:Math.round(z/s/2)-1,lit:1.05,el:m});rb.push({pts:[V(G.fork),V([n.x,n.y])],w:2,c:col,lit:.9});tints.push({pts:[V([n.x,n.y])],r:z/s*.8,type:'boss',lit:.4});return}
      const R=G.N.roads[i],M=R.med,x0=R.d<0?22:w/2+6,x1=R.d<0?w/2-6:w-22,y0=R.room.y-R.room.s*.7,y1=R.name.y+G.Z.name;
      // the road itself is one big button: its half of the glass, from the room down to the name
      m.style.cssText=`left:${x0}px;top:${y0}px;width:${x1-x0}px;height:${y1-y0}px`;ic.style.cssText=`left:${M.x-x0-M.s/2}px;top:${M.y-y0-M.s/2}px;width:${M.s}px;height:${M.s}px`;const nw=Math.min(w*.46,(R.d<0?M.x-14:w-14-M.x)*2);nm.style.cssText=`left:${M.x-x0-nw/2}px;top:${R.name.y-y0}px;width:${nw}px`;
      nodes.push({g:'fight',k:o.r.type,x:M.x/s,y:M.y/s,r:Math.round(M.s/s/2)-1,lit:lit(i),om:!!o.r.omen,el:m,road:i});
      for(const[c,n]of[['.rw',R.rew],['.dr',R.room]]){const e=b.querySelector(c);if(e){seat(e,n,{lit:lit(i),road:i});e.classList.toggle('lt',R.d<0);
        // its name goes on the inside, unless the door's name is already there
        if(c==='.rw')e.classList.toggle('out',!G.low&&!!o.r.room&&R.rew.y-R.room.y-R.room.s*.68-16<13)}}
      const e=b.querySelector('.om');if(e)seat(e,{x:M.x+R.d*M.s*.52,y:M.y-M.s*.4,s:M.s*.36},{lit:lit(i),road:i},34);
      const L=sel===i?1:sel==null?.85:.3;rb.push({pts:[...R.in,[M.x,M.y]].map(V),w:2.2,c:col,lit:L},{pts:[[M.x,M.y],...R.out].map(V),w:2.2,c:col,lit:L});
      tints.push({pts:[[M.x,M.y],...R.out.slice(0,10)].map(V),r:M.s/s*.8,type:o.r.type,lit:sel===i?.92:sel==null?.6:.2,om:o.r.omen})});
    // on a very small screen a name with nowhere to go is left to the picture (touch it and it still says), and two long room names shrink to miss each other
    if(!one){for(const e of roads.querySelectorAll('.rw')){e.classList.remove('hush');const q=e.querySelector('span').getBoundingClientRect();e.classList.toggle('hush',q.left<B.left+27||q.right>B.right-27)}
      const Q=[...roads.querySelectorAll('.dr span')];Q.forEach(e=>e.style.fontSize='');if(Q.length===2)for(let z=parseFloat(getComputedStyle(Q[0]).fontSize);z>9.5&&Q[0].getBoundingClientRect().right+4>Q[1].getBoundingClientRect().left;){z-=.5;Q.forEach(e=>e.style.fontSize=z+'px')}}
    rb.sort((a,b)=>(a.lit||1)-(b.lit||1));
    say.style.cssText=`left:26px;right:26px;top:${G.base+7}px;height:${G.foot-12}px`;fitSay();
    const rise=Math.round(G.low?H*.34:(W-T*2)*(H>W*1.5?.62:.56)),op={light:{x:T,y:T,w:W-T*2,h:H-T,rise},panel:{y:Math.round(G.base/s)},nodes,ends:[[...V(G.fork),[255,240,200]]],ribbons:rb,tints,q:W>220?11:9,lampY:G.fork[1]/s,sea:GT.floor>1&&F.length?F[0].y/s+4:0};
    const by=document.createElement('canvas');WAY.paint(by,W,H,op);geo={by,nodes,W,H,G,op,s,glint:Array.from({length:16},(_,i)=>[v2h(i,1,21),v2h(i,2,21),v2h(i,3,21)*9])};frame(0)};
  const frame=t=>{if(!geo||form)return;const g=cv.getContext('2d');if(cv.width!==geo.W||cv.height!==geo.H){cv.width=geo.W;cv.height=geo.H}g.clearRect(0,0,geo.W,geo.H);g.drawImage(geo.by,0,0);g.save();g.globalCompositeOperation='source-atop';
    // glints going over the glass, and the omens smouldering
    for(const[a,b,c]of geo.glint){const u=(t*.22+c)%3;if(u>.5)continue;const x=12+a*(geo.W-24)|0,y=14+b*(geo.op.panel.y-20)|0,k=Math.sin(u/.5*3.1416);g.fillStyle=`rgba(255,250,236,${(.5*k).toFixed(2)})`;g.fillRect(x,y,1,1);if(k>.6){g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3)}}
    for(const n of geo.nodes)if(n.g==='omen'||n.om){const k=.1+.1*Math.sin(t*5+n.x)+.07*Math.sin(t*13);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,30,50,${Math.max(0,k*n.lit).toFixed(2)})`;for(let j=-n.r;j<=n.r;j++){const w=Math.sqrt(n.r*n.r-j*j)|0;g.fillRect(n.x-w|0,n.y+j|0,w*2,1)}g.globalCompositeOperation='source-atop'}
    g.restore()};
  const loop=ms=>{if(P.hidden||!wrap.isConnected){removeEventListener('resize',re);return}if(form){if(form(ms))return;raf=requestAnimationFrame(loop);return}if(ms-last>110){last=ms;frame(ms/1000)}raf=requestAnimationFrame(loop)},re=()=>{clearTimeout(re.t);re.t=setTimeout(()=>{paint();paint()},60)};
  const leave=()=>{cancelAnimationFrame(raf);clearTimeout(rt);removeEventListener('resize',re);form=null;P.hidden=true;opts[sel].go();gtFloor()};
  go.addEventListener('click',()=>{if(sel==null)return;if(form){leave();return}
    // nothing to watch: somebody who's asked for less movement, the last road, or a test
    if(reduce||one||!geo||window.__GTLIFTA!=null||window.__GTQUICK||document.hidden){leave();return}
    form=ready&&ready[0]===geo&&ready[1]===sel?ready[2]:wayForm(cv,geo,sel,opts[sel].r,leave);ready=null;wrap.classList.add('form');tell('Floor '+st+': '+title(opts[sel].r),'');sfx('rosebreak')});
  wrap.addEventListener('click',e=>{if(form){e.stopPropagation();leave()}},true);
  $('#gtPickH').textContent='The way up';$('#gtPickTxt').hidden=true;$('#gtPickL').replaceChildren(wrap,go);P.classList.remove('crate');P.hidden=false;flowScreen(1);P.classList.add('wayP');
  if(one)pick(0);else tell('Floor '+st+' of '+N,'Two roads. Touch anything in the glass.');paint();paint();if(!reduce)raf=requestAnimationFrame(loop);addEventListener('resize',re);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>paint());
  if(!one&&!coarse){const f=roads.querySelector('.road');if(f)f.focus({preventScroll:true})}}

/* ---- the road you took becomes the way you came ---- (30 Dec, Jarred: "the options collapse in and form the central 'true' journey, which crystallises into glass. It can be clear and large in
   the centre of the window") Three pictures of the same window, swapped a piece of glass at a time: as it was, with neither road in it, and with the one you took up the middle.
     the other road goes dark, piece by piece, and drops   the fight, what it pays and the room slide in along with their path   the window sets round them, outward from the middle
   Returns what the loop calls every frame; true once it's over */
const WAYF={breakT:.42,slide:[.2,.72],set:[.68,1.18],end:1.95};
function wayForm(cv,geo,sel,r,done){const{W,H,G,op,s,by}=geo,q=op.q,cx=G.cx/s,mine=geo.nodes.filter(n=>n.road===sel&&n.g!=='omen'),other=geo.nodes.filter(n=>n.road!==undefined&&n.road!==sel),rest=geo.nodes.filter(n=>n.road===undefined),col=[255,206,92],B=c=>{const o=document.createElement('canvas');WAY.paint(o,W,H,c);return o};
  const past=op.ribbons.filter(b=>b.c!==col&&!(b.c[0]===255&&b.c[1]===206)),mid=op.tints.filter(t=>t.pts.length===1);
  const C=B(Object.assign({},op,{nodes:rest,ribbons:past,tints:mid}));
  // up the middle, as big as there's room for
  const F=G.fork[1]/s,J=G.join[1]/s,room=F-J-8,tall=n=>n.g==='door'?n.r*2.4:n.r*2,big=Math.min(1.35,room*(mine.length>1?.6:.9)/tall(mine[0])),sum=mine.slice(1).reduce((a,n)=>a+tall(n)+3,0),small=sum?Math.min(1.25,(room-tall(mine[0])*big)/sum):1;let y=F-3;
  const to=mine.map((n,i)=>{const z=i?small:big,hh=tall(n)*z;y-=hh/2;const o=Object.assign({},n,{x:cx,y,r:Math.max(4,Math.round(n.r*z)),lit:1.12});y-=hh/2+3*z;return o}),pts=[[cx,F],[cx,J]];
  const D=B(Object.assign({},op,{nodes:[...rest,...to],ribbons:[...past,{pts,w:2.4,c:col}],tints:[{pts:[[cx,to[0].y],[cx,to[to.length-1].y]],r:Math.max(to[0].r*2.1,W*.2),type:r.type,lit:1,om:r.omen},...mid]}));
  // which piece of glass each pixel is in
  const T1=new Float32Array(W*H),T2=new Float32Array(W*H),FL=new Uint8Array(W*H),TC=new Map(),px=c=>c.getContext('2d').getImageData(0,0,W,H).data,A=px(by),E=px(C),K=px(D),seed=(i,j)=>[(i+.5+(v2h(i,j,3)-.5)*.86)*q,(j+.5+(v2h(i,j,4)-.5)*.86)*q],far=Math.hypot(W/2,H*.7);
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const I=Math.floor(X/q),Q=Math.floor(Y/q);let a=1e9,pi=0,pj=0,sx=0,sy=0;for(let j=Q-1;j<=Q+1;j++)for(let i=I-1;i<=I+1;i++){const p=seed(i,j),e=(p[0]-X)**2+(p[1]-Y)**2;if(e<a){a=e;pi=i;pj=j;sx=p[0];sy=p[1]}}
    const h=v2h(pi,pj,17),k=(pi+9)*9973+pj;let f=TC.get(k);if(f===undefined){const u=(Math.max(0,Math.min(H-1,sy|0))*W+Math.max(0,Math.min(W-1,sx|0)))*4,df=(p,q)=>Math.abs(p[u]-q[u])+Math.abs(p[u+1]-q[u+1])+Math.abs(p[u+2]-q[u+2])>40;TC.set(k,f=sy>op.panel.y||wayIn(op.light,sx,sy)<4?0:(df(A,E)?1:0)|(df(E,K)?2:0))}FL[Y*W+X]=f;const gone=(sx<cx)===(G.N.roads[sel].d<0);T1[Y*W+X]=gone?WAYF.slide[0]+h*.22:h*WAYF.breakT;T2[Y*W+X]=WAYF.set[0]+(WAYF.set[1]-WAYF.set[0])*Math.min(1,Math.hypot(sx-cx,sy-to[0].y)/far)+h*.09}
  const g=cv.getContext('2d'),im=g.createImageData(W,H),d=im.data;
  // the road you didn't take, coming down in bits
  const bits=other.flatMap((n,i)=>Array.from({length:n.g==='fight'?22:9},(_,j)=>{const a=v2h(i,j,31)*6.283,u=v2h(i,j,32)*n.r,c=WAY.FIGHT[n.k]||WAY.REW[n.k]||[180,150,90];return{x:n.x+Math.cos(a)*u,y:n.y+Math.sin(a)*u,vx:Math.cos(a)*14*v2h(i,j,33),vy:-10-26*v2h(i,j,34),t:v2h(i,j,35)*.3,c:j%4?c:[255,230,190],z:1+(j%3>0)}}));
  const cut=mine.map(n=>{const dr=n.g==='door',w=dr?(Math.max(9,Math.round(n.r*1.5))|1)/2+2:n.r+1,R=dr?Math.round(n.r*2.1)/2+2:n.r+1,CW=Math.ceil(w)*2+1,CH=Math.ceil(R)*2+1,mx=CW/2,my=CH/2,c=mk(CW,CH),x=c.getContext('2d');x.drawImage(by,Math.round(n.x)-(CW>>1),Math.round(n.y)-(CH>>1),CW,CH,0,0,CW,CH);x.globalCompositeOperation='destination-in';x.beginPath();
    if(dr){x.moveTo(mx-w,my+R);x.lineTo(mx-w,my-R*.3);x.quadraticCurveTo(mx-w*.8,my-R*.75,mx,my-R);x.quadraticCurveTo(mx+w*.8,my-R*.75,mx+w,my-R*.3);x.lineTo(mx+w,my+R)}else if(n.g==='rew')for(const[a,b]of[[0,-1],[1,0],[0,1],[-1,0]]){x.moveTo(mx,my);x.arc(mx+a*n.r*.52,my+b*n.r*.52,n.r*.52+1.2,0,7)}else x.arc(mx,my,n.r+.6,0,7);x.fill();return{c,n}});
  let t0=0,said=0;return ms=>{if(!t0)t0=ms;const t=(ms-t0)/1000*(window.__GTSLOW||1);if(t>=WAYF.end){done();return true}
    for(let i=0;i<W*H;i++){const o=i*4,b=t>=T2[i]?K:t>=T1[i]?E:A,f=b===K?FL[i]&2?Math.max(0,1-(t-T2[i])/.24)**2*.75:0:b===E&&FL[i]&1?Math.max(0,1-(t-T1[i])/.09)*.4:0;d[o]=b[o]+(255-b[o])*f;d[o+1]=b[o+1]+(250-b[o+1])*f;d[o+2]=b[o+2]+(236-b[o+2])*f;d[o+3]=b[o+3]}g.putImageData(im,0,0);
    if(t<WAYF.set[0]+.12){const u=clamp((t-WAYF.slide[0])/(WAYF.slide[1]-WAYF.slide[0]),0,1),e=u*u*(3-2*u);if(t>WAYF.slide[0]*.6){g.imageSmoothingEnabled=false;const at=cut.map(({c,n},i)=>{const o=to[i],k=1+(o.r/n.r-1)*e;return[n.x+(o.x-n.x)*e,n.y+(o.y-n.y)*e,c.width*k,c.height*k,c]});
        for(const[w,c]of[[7,'#090a0f'],[4,'#ffce5c']]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();g.moveTo(cx,F);for(const p of at)g.lineTo(Math.round(p[0]),Math.round(p[1]));g.lineTo(cx,J);g.stroke()}
        for(const[x,Y,w,h,c]of at)g.drawImage(c,Math.round(x-w/2),Math.round(Y-h/2),Math.round(w),Math.round(h))}}
    for(const b of bits){const u=t-b.t;if(u<0||u>1.1)continue;const X=b.x+b.vx*u|0,Y=b.y+b.vy*u+150*u*u|0;if(X<9||X>W-9||Y>op.panel.y)continue;g.fillStyle=`rgba(${b.c.map(v=>v|0).join()},${(1-u/1.1).toFixed(2)})`;g.fillRect(X,Y,b.z,b.z)}
    if(!said&&t>=WAYF.set[0]){said=1;sfx('assemble');buzz(18)}return false}}
