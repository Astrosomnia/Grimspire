/* ==== THE WAY UP: one window ==== (29 Dec, Jarred: "make sure the map feels congruent with the rooms and levels; like the circles and any rooms or curses along the way
   are represented, and maybe clickable on the map... Maybe we remove that side bar entirely, and all the info takes place on the glass")
   A pixel window you read and choose on. Up the middle is the climb so far, from the water (30 Dec, Jarred: "I see no reason for it to go horizontal... If its vertical, they can meet in the middle"): a medallion
   for each floor, a little door to one side for whichever room you went through after it, a crack across any floor that carried an omen. Both roads leave from the lamp at the top of it. Each road ahead is a light of glass in its fight's colour with what's on it set in the glass: what it pays, its omen, and the door that comes after.
   Touch anything and it says what it is, in the glass above. The Bellwarden's rose is at the top.
   Every button is ordinary HTML laid out in way.css; the canvas behind measures where they ended up and paints the glass, lead and stone to suit (WAY.paint).
   Two shapes: 'tall' (phones held upright, and the last road) one lancet; 'wide' three, a road either side. The door after a floor is rolled with the road (wayDoor), so what the
   window shows is what you get (roomFork reads it). Looks only, but for that roll, which is between floors. */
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
function wayIn(L,px,py){const a=L.w/2,u=py-L.y,x=Math.abs(px+.5-L.x-a),rr=(a*a+L.rise*L.rise)/(2*a);return Math.min(u>=L.rise?a-x:rr-Math.hypot(x+rr-a,L.rise-u),L.y+L.h-1-py)}

/* the glass. lights: openings in the stone {x,y,w,h,rise,road}; panes: roads set inside one of them; nodes: [{g,k,x,y,r,lit,om}]; ribbons */
WAY.paint=function(cv,W,H,o){cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),d=im.data,LEAD=[9,10,15],T=8;
  const set=(x,y,c,k=1)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0]*k;d[i+1]=c[1]*k;d[i+2]=c[2]*k;d[i+3]=255},onGlass=new Uint8Array(W*H);
  const q=o.q||9,BL=[[24,50,150],[32,68,174],[18,38,118],[44,82,186],[28,58,136]],ACC=[[150,22,44],[104,34,132],[150,22,44]],SEA=[[26,136,148],[18,104,128],[14,76,108],[34,158,160]];
  const seed=(i,j)=>[(i+.5+(v2h(i,j,3)-.5)*.86)*q,(j+.5+(v2h(i,j,4)-.5)*.86)*q];
  // which piece a pixel is in, and how near its lead: two nearest of the jittered points
  const piece=(x,y)=>{const I=Math.floor(x/q),J=Math.floor(y/q);let a=1e9,b=1e9,pi=0,pj=0,ax=0,ay=0;for(let j=J-1;j<=J+1;j++)for(let i=I-1;i<=I+1;i++){const s=seed(i,j),e=Math.hypot(s[0]-x,s[1]-y);if(e<a){b=a;a=e;pi=i;pj=j;ax=s[0];ay=s[1]}else if(e<b)b=e}return[pi,pj,b-a,(ax-x)+(ay-y)]};
  const glass=(x,y,pal,lit,acc)=>{const p=piece(x,y),h=v2h(p[0],p[1],6);if(p[2]<1.15)return wayMix(LEAD,[26,28,36],lit*.5);let c=h<(acc||0)?ACC[h/(acc||1)*3|0]:pal[h*97%pal.length|0];const k=lit*(.74+.46*v2h(p[0],p[1],8))*(.95+.1*v2h(x,y,2))*(p[2]<2.4&&p[3]>0?1.32:1);return[Math.min(255,c[0]*k+4),Math.min(255,c[1]*k+4),Math.min(255,c[2]*k+6)]};
  const roadPal=t=>BL.slice(0,4).map((b,i)=>wayMix(b,WAY.FIGHT[t]||[150,150,160],[.72,.86,.6,.95][i]));
  const lampY=o.lampY,fall=y=>Math.max(.3,Math.min(1,1-(lampY-y)/(H*.62)*.85));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let L=null,e=-1e9;for(const l of o.lights){const v=wayIn(l,x,y);if(v>e){e=v;L=l}}
    if(e<-T)continue;
    if(e<0){// stone: a chamfer going in, coursed, worn, and lit a little by the glass
      const dd=-e,c=(Math.floor(y/13)+(x<L.x+L.w/2?0:3)),jo=y%13===0&&dd>2.2,k=(dd<1.3?.12:dd<2.6?.4:dd<4.2?.62:dd<6.8?.5:.3)*(.82+.3*v2h(c,1,5))*(.86+.24*v2h(x,y,7))*(jo?.45:1),u=(x-L.x)/L.w;set(x,y,[150,152,162],k*(.62+.5*(u<.5?1-u:.5)));continue}
    onGlass[y*W+x]=1;const lit=fall(y),R=L.road;
    if(e<1){set(x,y,LEAD);continue}
    if(e<4){const v=L.y+L.h-1-y<5?x-L.x:y<L.y+L.rise?Math.abs(x-L.x-L.w/2)*.8+y:y,s=Math.floor(v/6),j=(v|0)%6===0;set(x,y,j?LEAD:s%2?[170,24,44]:[214,164,46],j?1:(R?R.lit:lit)*(.8+.3*v2h(s,x>L.x?1:2)));continue}
    if(e<5){set(x,y,LEAD);continue}
    if(o.sea&&y>o.sea+Math.sin(x*.13)*2.2&&!R){const w=Math.sin(x*.11+Math.floor((y-o.sea)/7)*1.9)*1.8,r=((y-o.sea+w)%7+7)%7;set(x,y,r<1?LEAD:SEA[Math.min(3,((y-o.sea+w)/7|0)%4)],r<1?1:r<2.2?1.12:.8);continue}
    set(x,y,R?glass(x,y,roadPal(R.type),R.lit,R.om?.16:0):glass(x,y,BL,lit*.62,.05))}
  // roads set in the one big window: their own opening, leaded round in gold
  for(const p of o.panes||[])for(let y=p.y|0;y<p.y+p.h;y++)for(let x=p.x|0;x<=p.x+p.w;x++){const e=wayIn(p,x,y);if(e<0)continue;set(x,y,...(e<1?[LEAD]:e<2.6?[p.road.sel?[255,226,140]:[196,150,52],p.road.sel?1:.35+p.road.lit*.6]:e<3.6?[LEAD]:[glass(x,y,roadPal(p.road.type),p.road.lit,p.road.om?.16:0)]))}
  const disc=(cx,cy,r,f)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const e=Math.hypot(x+.5-cx,y+.5-cy);if(e<=r){const c=f(x,y,e);if(c)set(x,y,c)}}};
  // the path: glass between leads, only ever on the glass
  for(const b of o.ribbons||[])for(const[w,c]of[[b.w+1.3,LEAD],[b.w,b.c]]){const n=Math.ceil(Math.hypot(b.b[0]-b.a[0],b.b[1]-b.a[1])*1.5);for(let i=0;i<=n;i++){const t=i/n,x=b.a[0]+(b.b[0]-b.a[0])*(b.curve===2?t**7:b.curve?t*t*(3-2*t):t),y=b.a[1]+(b.b[1]-b.a[1])*(b.curve===2?1-(1-t)**1.6:b.curve?Math.sin(t*1.5708):t);for(let j=-Math.ceil(w);j<=w;j++)for(let k=-Math.ceil(w);k<=w;k++)if(j*j+k*k<=w*w){const X=x+k|0,Y=y+j|0;if(onGlass[Y*W+X])set(X,Y,c===LEAD?LEAD:(i/3|0)%4===0?wayMix(c,LEAD,.6):c,c===LEAD?1:(b.lit||1)*(j<0?1.1:.85))}}}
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
function gtSpire(st,opts){const N=GT_STAGES,P=$('#gtPick'),one=opts.length<2,wrap=glzEl('div','way gtwin'),cv=document.createElement('canvas'),top=glzEl('div','wtop'),say=glzEl('p','wsay'),roads=glzEl('div','gtroads'),past=glzEl('div','wpast'),go=glzEl('button','go','Climb');
  go.type='button';go.disabled=true;say.setAttribute('aria-live','polite');cv.setAttribute('aria-hidden','true');cv.className='wcv';
  const cur=gtL();if(cur&&!cur.got){cur.got=(GT.picks||[]).slice(GT.pickN||0);GT.pickN=(GT.picks||[]).length}
  let sel=null,on=null,geo=null,raf=0,last=0;
  const tell=(t,x,red)=>{say.replaceChildren(glzEl('b','',t),...[].concat(x||[]).filter(Boolean).map(s=>glzEl('span',/^Omen\./.test(s)||red?'om':'',s.replace(/^Omen\. /,''))));say.classList.remove('in');void say.offsetWidth;say.classList.add('in')};
  // anything set in the glass: a button with a hole the size of its picture, which the canvas fills
  const node=(g,k,cls,label,act)=>{const b=glzEl('button','wb '+(cls||'')),i=glzEl('i','wn');b.type='button';i.dataset.g=g;i.dataset.k=k||'';b.append(i);if(label)b.setAttribute('aria-label',label);b.addEventListener('click',()=>{mark(b);act()});return b};
  const mark=b=>{if(on)on.classList.remove('on');on=b;b.classList.add('on')};
  const pick=(i,quiet)=>{const was=sel;sel=i;const r=opts[i].r;[...roads.children].forEach((e,j)=>{e.classList.toggle('sel',j===i);e.classList.toggle('off',j!==i);e.querySelector('.road').setAttribute('aria-pressed',String(j===i))});go.disabled=false;if(!quiet){mark(roads.children[i].querySelector('.road'));tell(one?'The last floor':(GT_RNAME[r.type]||r.name)+(wayPlace(r)?', '+wayLow(wayPlace(r)):''),r.how);if(!coarse&&!document.body.classList.contains('kb'))go.focus({preventScroll:true})}if(was!==i){sfx('clink');paint()}};
  // the top: the rose, and the floors you can't see yet
  if(!one){top.append(node('boss','','wrose','The Bellwarden, floor '+N,()=>tell('The Bellwarden','He\u2019s on the last floor. Floor '+N+'.')));for(let f=N-1;f>st;f--)top.append(node('unk','','wunk','Floor '+f,()=>tell('Floor '+f,'Too high to see from here.')))}
  opts.forEach((o,i)=>{const r=o.r,b=glzEl('div','wl'),m=glzEl('button','road'),ic=glzEl('i','wn'),chips=glzEl('div','wycs'),nm=glzEl('span');m.type='button';m.setAttribute('aria-pressed','false');ic.dataset.g=one?'boss':'fight';ic.dataset.k=r.type;
    nm.append(glzEl('b','',GT_RNAME[r.type]||r.name),glzEl('small','',wayPlace(r)));m.append(ic,nm);m.addEventListener('click',()=>pick(i));b.append(m);
    const chip=(g,k,cls,t,sub,act)=>{const c=node(g,k,'wyc '+cls,'',()=>{pick(i,1);act()}),s=glzEl('span','',t);if(t)c.append(s);else c.setAttribute('aria-label',g==='omen'?'An omen':k);chips.append(c);return c};
    if(r.reward)chip('rew',r.reward,'',GT_REWARDS[r.reward].name,'',()=>tell(GT_REWARDS[r.reward].name,WAY.PAYS[r.reward]));else if(r.type==='collect')chip('rew','glass','','Whatever you save','',()=>tell('Whatever you save',WAY.PAYS.glass));
    if(r.omen&&CU[r.omen]){b.classList.add('omen');chip('omen',r.omen,'om','','',()=>tell('Omen: '+CU[r.omen].n,[OMEN_SAY[r.omen]+'.',omenPays(r)],1))}
    if(r.room)chip('door',r.room,'dr',ROOMS[r.room].n,'',()=>tell(ROOMS[r.room].n,['After this floor: the Glazier\u2019s door or this one.',roomTxt(ROOMS[r.room].sub)+'.'])).style.setProperty('--dg',ROOMS[r.room].glow);
    if(chips.children.length)b.append(chips);roads.append(b)});
  const seat=p=>{const e=past.lastChild,row=GT.floor-p.f+2;e.style.gridRow=row;e.style.gridColumn=p.g==='fight'?2:p.f%2?3:1;if(p.g==='door')e.classList.add(p.f%2?'rt':'lt')};
  const here=glzEl('i','whe');here.style.gridRow=1;here.style.gridColumn=2;past.append(here);
  wayPast().forEach(p=>{const L=p.L;past.append(p.g==='fight'?node('fight',p.k,'wf','Floor '+p.f+', '+(GT_RNAME[p.k]||p.k),()=>tell('Floor '+p.f+': '+(GT_RNAME[p.k]||p.k)+(wayPlace(L)?', '+wayLow(wayPlace(L)):''),[L.omen&&CU[L.omen]?'Omen. Under '+CU[L.omen].n+'.':'',L.got&&L.got.length?'You came away with '+L.got.slice(0,4).join(', ')+(L.got.length>4?' and more':'')+'.':'Cleared.'])):node('door',p.k,'wd',wayWent(p),()=>tell(wayWent(p),'The door you took after floor '+p.f+'.')));if(L.omen&&p.g==='fight')past.lastChild.dataset.om=1;seat(p)});
  wrap.append(cv,top,say,roads,past);wrap.classList.toggle('one',one);
  const paint=()=>{if(!wrap.isConnected)return;const w=innerWidth,h=innerHeight,wide=!one&&w>=740,low=h<480;wrap.className=wrap.className.replace(/ ?\b(wide|tall|low)\b/g,'')+(wide?' wide':' tall')+(low?' low':'');
    const s=WAY.px,B=wrap.getBoundingClientRect(),W=Math.floor(B.width/s),H=Math.floor(B.height/s),T=9;if(W<40||H<40)return;const at=e=>{const r=e.getBoundingClientRect();return{x:(r.left-B.left)/s,y:(r.top-B.top)/s,w:r.width/s,h:r.height/s}};cv.style.width=W*s+'px';cv.style.height=H*s+'px';
    const RL=opts.map((o,i)=>({type:o.r.type,om:!!o.r.omen,sel:sel===i,lit:sel===i?.6:sel==null?.42:.2})),els=[...roads.children].map(at),lights=[],panes=[];
    if(wide){const c=at(top),x0=Math.round(c.x),x1=Math.round(c.x+c.w),a=els[0],b=els[1],sy=Math.round(low?H*.06:H*.2);
      lights.push({x:T,y:sy,w:x0-T-T,h:H-T-sy+T-1,rise:Math.round((x0-T*2)*.6),road:RL[0]},{x:x0,y:T,w:x1-x0,h:H-T,rise:Math.round((x1-x0)*.72)},{x:x1+T,y:sy,w:W-T-x1-T,h:H-T-sy+T-1,rise:Math.round((W-T*2-x1)*.6),road:RL[1]})}
    else{lights.push({x:T,y:T,w:W-T*2,h:H-T,rise:Math.round((W-T*2)*(low?.54:.62))});if(!one)els.forEach((e,i)=>panes.push({x:Math.round(e.x),y:Math.round(e.y),w:Math.round(e.w),h:Math.round(e.h),rise:Math.round(e.w*.42),road:RL[i]}))}
    const nodes=[...wrap.querySelectorAll('.wn')].map(e=>{const r=at(e),q=e.closest('.wl'),i=q?[...roads.children].indexOf(q):-1,f=e.closest('.wf,.wd'),n={g:e.dataset.g,k:e.dataset.k,x:r.x+r.w/2,y:r.y+r.h/2,r:Math.max(5,Math.round(Math.min(r.w,r.h)/2)-1),el:e};n.lit=i>=0?(sel===i?1.1:sel==null?.9:.45):f?.92:n.g==='boss'?.5:.4;if(one&&n.g==='boss')n.lit=1.05;n.om=f?!!f.dataset.om:i>=0&&n.g==='fight'&&!!opts[i].r.omen;return n});
    const F=nodes.filter(n=>n.el.closest('.wpast')),fac=v2rgb(TEAM[GT.me].col),rb=[],ends=[],end=(r=>({x:r.x+r.w/2,y:r.y+r.h/2}))(at(here)),foot=F.length?F[0].y:H*.9,up=nodes.filter(n=>n.el.closest('.wtop'));
    for(let i=1;i<=F.length;i++){const q=F[i]||end;rb.push({a:[F[i-1].x,F[i-1].y],b:[q.x,q.y],w:1.6,c:fac})}ends.push([end.x,end.y,[255,240,200]]);for(let i=1;i<up.length;i++)rb.push({a:[up[i-1].x,up[i-1].y],b:[up[i].x,up[i].y],w:1,c:[70,78,104],lit:.8});
    if(end)els.forEach((e,i)=>{const to=wide?[i?lights[2].x+(low?9:16):lights[0].x+lights[0].w-(low?9:16),end.y-(low?8:20)]:one?null:[e.x+e.w/2,e.y+e.h-1];if(to&&wide)ends.push([...to,sel!=null&&sel!==i?[110,90,50]:[255,214,110]]);if(to)rb.push({a:[end.x,end.y],b:to,w:1.8,c:[255,206,92],lit:RL[i].sel?1:sel==null?.8:.32,curve:1})});
    if(one&&end){const m=nodes.find(n=>n.g==='boss');rb.push({a:[end.x,end.y],b:[m.x,m.y],w:1.8,c:[255,206,92],lit:.55,curve:2})}
    rb.sort((a,b)=>(a.lit||1)-(b.lit||1));const by=document.createElement('canvas');WAY.paint(by,W,H,{lights,panes,nodes,ends,ribbons:rb,q:W>300?11:9,lampY:end.y,sea:GT.floor>1?foot+3:0,fac});geo={by,nodes,W,H,glint:Array.from({length:16},(_,i)=>[v2h(i,1,21),v2h(i,2,21),v2h(i,3,21)*9])};frame(0)};
  const frame=t=>{if(!geo)return;const g=cv.getContext('2d');if(cv.width!==geo.W||cv.height!==geo.H){cv.width=geo.W;cv.height=geo.H}g.clearRect(0,0,geo.W,geo.H);g.drawImage(geo.by,0,0);g.save();g.globalCompositeOperation='source-atop';
    // glints going over the glass, and the omens smouldering
    for(const[a,b,c]of geo.glint){const u=(t*.22+c)%3;if(u>.5)continue;const x=12+a*(geo.W-24)|0,y=14+b*(geo.H-28)|0,k=Math.sin(u/.5*3.1416);g.fillStyle=`rgba(255,250,236,${(.5*k).toFixed(2)})`;g.fillRect(x,y,1,1);if(k>.6){g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3)}}
    for(const n of geo.nodes)if(n.g==='omen'||n.om){const k=.1+.1*Math.sin(t*5+n.x)+.07*Math.sin(t*13);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,30,50,${Math.max(0,k*n.lit).toFixed(2)})`;for(let j=-n.r;j<=n.r;j++){const w=Math.sqrt(n.r*n.r-j*j)|0;g.fillRect(n.x-w|0,n.y+j|0,w*2,1)}g.globalCompositeOperation='source-atop'}
    g.restore()};
  const loop=ms=>{if(P.hidden||!wrap.isConnected){removeEventListener('resize',re);return}if(ms-last>110){last=ms;frame(ms/1000)}raf=requestAnimationFrame(loop)},re=()=>{clearTimeout(re.t);re.t=setTimeout(()=>{paint();paint()},60)};
  go.addEventListener('click',()=>{if(sel==null)return;cancelAnimationFrame(raf);removeEventListener('resize',re);P.hidden=true;opts[sel].go();gtFloor()});
  $('#gtPickH').textContent='The way up';$('#gtPickTxt').hidden=true;$('#gtPickL').replaceChildren(wrap,go);P.classList.remove('crate');P.hidden=false;flowScreen(1);P.classList.add('wayP');
  if(one)pick(0);else tell('Floor '+st+' of '+N,'Two roads. Touch anything in the glass.');paint();paint();if(!reduce)raf=requestAnimationFrame(loop);addEventListener('resize',re);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>paint());
  if(!one&&!coarse){const f=roads.querySelector('.road');if(f)f.focus({preventScroll:true})}}
