/* ==== THE RANGE ==== (2 Jan 2027, Jarred: "Can you jump on an initial pass ... a simple 6 challenges to begin as a foundation and proof of concept ... Eventually I think we'll do Bronze, Silver, Gold ones", then:
   "we don't have to copy worms' Challenges sequential target structure ... I still want our own take")
   The Gunsmith's challenge rooms. One weapon or tool each, in real time, all of them on or under the Ark, and each with a rule of its own made out of what the game's made of: light, water and the bell.
     lights   Lancet Rifle    lanterns on a wire, and a lit one lights its neighbours again
     rafts    Pyre Mortar     boarders on the tide, in a wind that won't sit still. None of them touches her
     bilge    Frag Charge     she's filling up, and the plugs are all round corners. The lowest goes under first
     tide     Grapnel         up the mast with the water behind you
     lamps    Seraph Pack     carry a flame to every brazier before it dies. Each one you light gives it back
     orders   Tolling Bell    everybody in the sump, with three bells
   HOW THEY START (Jarred): you've met him on a climb, and the second time, back on the Ark, he's read the report on the last one: "looked like this might be just the thing you need". He picks one to go with how your people died (o.rep,
   rangeFell). After that they're all on his wall. TO ADD ONE: an entry in RANGE and a rule in RGR, then python3 tools/ark/range.py for its pictures.
   A room's a climb floor that isn't kept, like the wake-up, and runs on its hooks (wake.js, S.wake.tr): nothing in it counts toward a Relic, a Feat or the wall. Walking, jumping, aiming and the weapons are the game's own.
   best is kept in the run record, o.range[id]={b,n}. medal: [bronze, silver, gold] for each, all null until Jarred's played them. hi: more is better.
   EVERY WORD AND EVERY NUMBER IS CLAUDE'S, FOR JARRED TO CHANGE */
const RGO=['lights','rafts','bilge','tide','lamps','orders'];
const RANGE={
  lights:{n:'Lights Out',w:'rail',how:['Put out every lantern.','Any still lit will light the rest of the wire again, so do a whole wire, quick.'],say:'Somebody keeps lighting them.',unit:'s',medal:null,
    W:1000,H:640,sump:630,at:[90,560],wire:[[[330,318],[398,346],[470,324]],[[420,512],[486,532],[556,510]],[[700,330],[756,404],[824,344],[886,436]]],again:4.2,
    solid:[['hull',0,0,1000,250],['hull',0,250,40,640],['hull',960,250,1000,640],['hull',40,560,960,640],['deck',340,430,600,440],['beam',628,250,646,470],['crate',300,530,336,560],['crate',262,500,300,530],['crate',262,530,300,560],['chest',660,534,700,560]]},
  rafts:{n:'Repel Boarders',w:'mortar',how:['Sink every raft before it reaches her.','Watch the wind.'],say:'Don\u2019t let them scratch her.',unit:'m',hi:1,z:.76,edge:1350/* further back, and looking out to sea */,now:1/* the clock doesn't wait for you */,medal:null,
    W:1500,H:900,sump:760,at:[1236,599],hull:1128,from:380,raft:[[3.5,28],[6,24],[13,36],[19,28],[24,42],[30,32]],
    solid:[['hull',1130,600,1500,900],['crate',1300,570,1336,600],['stern',1390,540,1500,600]]},
  bilge:{n:'The Bilge',w:'frag',how:['Blow all four plugs and she\u2019ll drain.','Nothing goes off underwater. Start low.'],say:'Mind your feet.',unit:'s',wet:1,down:736/* and looking down: that's where it starts */,medal:null,
    W:900,H:800,sump:742,rise:7.5,drain:58,at:[450,279],plug:[[40,476,52,522],[848,420,860,466],[424,700,476,712],[848,236,860,278]],
    solid:[['hull',0,0,900,130],['hull',0,130,40,800],['hull',860,130,900,800],['hull',40,700,860,800],['deck',406,280,494,292],['bulk',236,300,250,590],['deck',40,522,130,532],['deck',610,360,770,370],['bulk',610,370,622,470],['deck',790,278,860,288],['deck',780,466,860,476],['bulk',360,620,372,700],['bulk',528,620,540,700]]},
  tide:{n:'High Water',w:'grapnel',how:['Get to the top of the mast.','The water\u2019s right behind you.'],say:'I can\u2019t swim either.',unit:'s',wet:1,keep:1,medal:null,
    W:620,H:1500,sump:1470,rise:17,at:[236,1399],aim:-.95,top:150,
    solid:[['hull',0,1400,620,1500],['nest',330,1306,470,1318],['nest',130,1212,270,1224],['nest',350,1114,490,1126],['nest',120,1016,250,1028],['nest',340,918,470,930],['nest',150,818,280,830],['nest',350,716,490,728],['nest',110,616,240,628],['nest',330,514,450,526],['nest',140,410,270,422],['nest',350,306,480,318],['nest',190,196,430,208]]},
  lamps:{n:'Lamplighter',w:'jet',how:['Light every brazier off your own flame.','It won\u2019t last. Each one you light gives it back.'],say:'Don\u2019t breathe on it.',unit:'s',wet:1,keep:1,medal:null,
    W:1600,H:900,sump:790,at:[300,639],flame:11,lamp:[[250,640],[430,420],[690,270],[960,420],[1210,250],[1350,520],[1530,660],[90,700]],
    solid:[['hull',200,640,1440,900],['stern',1290,520,1440,640],['nest',380,420,480,432],['nest',640,270,740,282],['nest',910,420,1010,432],['nest',1160,250,1260,262],['rock',1490,660,1570,900],['rock',50,700,130,900],['crate',560,610,596,640],['crate',860,610,896,640]]},
  orders:{n:'Last Orders',w:'bell',how:['Put all five in the sump.','You\u2019ve three bells.'],say:'That one\u2019s how I lost the hearing.',unit:'bells',left:3,medal:null,
    W:1000,H:760,sump:640,at:[500,419],fit:[62,846]/* all five of them, from the start */,foe:[[222,470],[262,470],[742,440],[786,440],[104,350]],
    solid:[['hull',430,420,570,760],['plank',190,470,330,478],['plank',700,440,830,448],['rock',80,350,128,760],['post',254,478,266,760],['post',758,448,770,760],['crate',540,392,568,420]]}};
let RGN=null;// the one that's loading or being played
const rangeLive=()=>!!(S.wake&&S.wake.tr),rangeRec=()=>{const o=relRec();return o.range&&typeof o.range==='object'?o.range:{}},rangeBest=id=>(rangeRec()[id]||{}).b,rangeWin=(T,a,b)=>b===undefined||(T.hi?a>b:a<b);
const rangeNum=(T,v)=>T.unit==='s'?`${Math.floor(v/60)}:${(v%60).toFixed(1).padStart(4,'0')}`:T.unit==='m'?`${Math.max(0,Math.round(v))} m`:`${v} ${v===1?'bell':'bells'}`;
const RGART={};
function rangeLoad(id){const A=RGART[id]||(RGART[id]={});return A.wait||(A.wait=Promise.all(['back','front'].map(k=>new Promise(ok=>{const i=new Image();i.onload=()=>{A[k]=i;ok()};i.onerror=()=>ok();i.src=`assets/range/${id}-${k}.webp`}))))}

/* ---- the map ---- */
function rangeGen(D){const{g,both}=D,T=RGN,A=RGART[T.id]||{};g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);sctx.clearRect(0,0,W,H);hollow.getContext('2d').clearRect(0,0,W,H);
  const M={kind:'wake',cracks:[],crumb:[],x0:0,x1:W};for(const[k,x0,y0,x1,y1]of T.solid){both(c=>c.fillRect(x0,y0,x1-x0,y1-y0));if(T.keep&&k==='nest')M.crumb.push({x0,x1,y:y0,h:y1-y0,t:-1})}
  for(const[x0,y0,x1,y1]of T.plug||[]){both(c=>c.fillRect(x0,y0,x1-x0,y1-y0));M.cracks.push({x0,y0,x1,y1,open:false})}
  const d=g.getImageData(0,0,W,H).data;for(let i=0;i<W*H;i++)solid[i]=d[i*4+3]>127?1:0;
  NS.falls=[];NS.sewers=[];NS.pools=[];NS.water=[];NS.gas=[];NS.sewerFit=0;S.gasq=[];rungM.fill(0);gratM.fill(0);waterM.fill(0);fixtures=[];barrels=[];puddles=[];NS.tpl=M;
  for(const[x,y,r,c,i]of RGLAMP[T.id]||[])NS.roomLights.push({x,y,r,c:c?[255,178,100]:[170,200,255],i,h:.05,ph:NS.roomLights.length});
  paintTerrain();if(A.front){tctx.globalCompositeOperation='source-atop';tctx.drawImage(A.front,0,0);tctx.globalCompositeOperation='source-over'}
  if(A.back){baCtx.drawImage(A.back,0,0);NS.backArt=true}carvRelief();struct.width=1;struct.height=1;carv.width=1;carv.height=1;rimDirty=true}
// x, y, how far, warm, how strong
const RGLAMP={lights:[[110,330,150,0,.45],[620,520,120,0,.3]],rafts:[[1230,540,220,0,.5],[1440,500,110,1,.7],[1000,640,260,0,.3]],bilge:[[450,210,190,1,.75],[140,300,170,0,.5],[740,210,150,0,.5],[450,620,180,0,.55],[140,470,120,1,.5],[800,410,120,1,.5]],
  tide:[1400,1306,1212,1114,1016,918,818,716,616,514,410,306,196].map((y,i)=>[i%2?400:190,y-34,150,i%3===0?1:0,.6]),lamps:[[330,560,240,0,.5],[800,560,260,0,.5],[1200,560,240,0,.45],[700,220,140,0,.4],[1210,200,140,0,.4],[430,370,130,0,.35],[960,370,130,0,.35]],orders:[[500,350,200,0,.65],[250,420,150,0,.55],[770,390,150,0,.55],[104,310,110,1,.6]]};

/* ---- in, and round again ---- */
function rangeStart(id,quiet){const T=RANGE[id];if(!T)return Promise.resolve();initAudio();T.id=id;const F=wakeDark();F.classList.add('cut','on');const from=rangeLive()?S.wake.home:S.ark;return rangeLoad(id).then(()=>{wakeOff();arkOff();ARK.home=null;FLOW.last=ARK.team||0;RGN=T;gtStart(true);GT.plan[0]={type:'purge',name:T.n,foes:[],diff:'recruit',tpl:'wake',wake:1,reward:null,sub:'',how:T.how};gtFloor();S.wake.home=from;rangeCard(quiet?'':'in');setTimeout(()=>F.classList.remove('cut','on'),80)})}
const rangeMark=(x,y,o)=>Object.assign({team:GT.foe,name:'',x,y:y+12,vx:0,vy:0,hp:999,gtMax:999,alive:true,face:1,aim:0,air:false,anim:0,moving:false,lastPow:{},risen:true,mk:1},o);
function rangeSetup(mine){const T=RGN,t=mine[0],V=S.wake={tr:T,st:'trial',t:0,dark:0,clk:0,go:false,shots:0,left:T.left,done:0,all:0,wd:0};troopers=[t];[t.x,t.y]=T.at;t.face=T.at[0]>W/2?-1:1;t.aim=T.aim||-.35;t.air=false;t.vx=t.vy=0;crates=[];mines=[];sump=T.sump;S.td=0;for(const c of NS.tpl.crumb)crumbKeep(c);for(const w of ARS)if(w.ammo>=0)S.ammo[GT.me][w.id]=w.id===T.w?T.left||9:0;/* bells are counted as they're used */
  S.train='wake';S.armed=true;NS.trainSpawn=[t.x,t.y];S.weapon[GT.me]=T.w;RGR[T.id].set(V,T);wakeDom();document.body.classList.add('ranging');document.body.dataset.rg=T.id;$('#wakeX').textContent='Leave';rangeHud()}
function rangeLeave(){const back=S.wake&&S.wake.home;RGN=null;quitToTitle();if(back){arkOpen('smith');ARK.home='smith';arkWall().talk('');if(!reduce)arkWipe()}}
// true: hold everything else
function rangeUpdate(dt){const V=S.wake,T=V.tr,R=RGR[T.id],t=troopers[0];V.t+=dt;if(V.wait||V.over&&V.t>V.over){updParts(dt);return true}
  wakeKeep(dt);S.deathCam=null;/* (it'd take the controls off you while it looks) */S.wind=V.wd;if(T.left===undefined)S.ammo[GT.me][T.w]=9;/* and nothing else ever ends up in your hands */if(S.weapon[GT.me]!==T.w&&!S.jet){S.weapon[GT.me]=T.w;S.shots=curW().shots||1;updWeapUI()}
  /* on your feet, the pack's full again */if(T.w==='jet'&&S.usedJet&&!t.air&&(!S.jet||S.jet.parked)){S.jet=null;S.usedJet=false}
  if(!V.go&&(T.now||Math.abs(t.x-T.at[0])>3||S.charging||S.jet||S.hook||projs.length||S.fired||t.air&&V.t>.5))V.go=true;
  if(!V.over&&V.go){V.clk+=dt;const r=R.step(V,T,dt,t);if(S.td>0){S.td=0;if(T.wet){rangeEnd(false,'Drowned');return false}}if(r)rangeEnd(r===true,r===true?'':r)}
  return false}
function rangeEnd(won,why){const V=S.wake,T=V.tr;if(V.over)return;V.over=V.t+.9;V.won=won;V.why=why||'';const v=T.unit==='s'?V.clk:T.unit==='m'?V.near:V.shots,o=relRec(),q=o.range=rangeRec(),b=q[T.id]||(q[T.id]={n:0});b.n++;V.val=v;V.was=b.b;if(won&&rangeWin(T,v,b.b)){b.b=Math.round(v*100)/100;V.best=1}relSave(o);sfx(won?'relbell':'gloomp');setTimeout(()=>{if(S.wake===V)rangeCard('out')},reduce?200:1000)}

const RGREACH=30;// how near you hold your flame to a brazier
/* ---- the rules ---- set: put out what's in it. step: true when it's done, a few words when it's lost. left: what's still to do, for the corner */
const RGR={
  lights:{set(V,T){V.w=T.wire.map(L=>({L:L.map(([x,y])=>{const l={x,y,r:96,c:[255,186,104],i:1,h:.05,ph:x};NS.roomLights.push(l);const m=rangeMark(x,y,{lamp:l,on:true});troopers.push(m);return m}),c:0}));V.all=V.w.reduce((a,w)=>a+w.L.length,0)},
    step(V,T,dt){let dark=0;for(const w of V.w){for(const m of w.L)if(m.on&&m.hp<999){m.on=m.alive=false;m.lamp.i=.05;w.c=T.again;rangeBits(m.x,m.y-12,'#ffcf7a');sfx('clink')}const on=w.L.filter(m=>m.on).length;dark+=w.L.length-on;if(on&&on<w.L.length){w.c-=dt;if(w.c<=0){const[m]=rangeNext(w);m.on=m.alive=true;m.hp=999;m.lamp.i=1;w.c=T.again;sfx('ember')}}}V.done=dark;return dark===V.all}},
  rafts:{set(V,T){V.r=T.raft.map(([at,v])=>({at,v,x:T.from,up:2,m:[],out:false}));V.all=V.r.length;V.near=(T.hull-T.from-28)/13;V.wt=0;V.wd=.3},
    step(V,T,dt){V.wt-=dt;if(V.wt<=0){V.wt=6.5;V.wi=(V.wi||0)+1;V.wd=[.3,-.5,.7,-.2,.9,-.8][V.wi%6]}let up=0;for(const r of V.r){if(r.gone){r.dy=(r.dy||0)+dt*26;continue}if(!r.out){if(V.clk<r.at)continue;r.out=true;for(const d of[-13,12]){const m=rangeMark(r.x+d,T.sump-20,{gk:'peon',hp:34,gtMax:34,ride:d});troopers.push(m);r.m.push(m)}}
        r.x+=r.v*dt;const y=T.sump-5+Math.sin(V.clk*1.7+r.at)*2;r.y=y;for(const m of r.m){if(m.alive&&m.hp<=0){m.alive=false;foeDown(m);rangeBits(m.x,m.y-12,'#ff5a6a')}m.x=r.x+m.ride;m.y=y-4;m.face=1}
        /* a shell goes off on the boards, not only on whoever's stood on them */for(let i=projs.length-1;i>=0;i--){const p=projs[i];if(Math.abs(p.x-r.x)<31&&p.y>y-9&&p.y<y+14){p.y=y-9;projs.splice(i,1);detonate(p)}}
        V.near=Math.min(V.near,(T.hull-r.x-28)/13);if(!r.m.some(m=>m.alive)){r.gone=true;V.done++;splash(r.x,T.sump);sfx('gloomp')}else if(r.x+28>=T.hull)return'They\u2019re aboard'}return V.done===V.all}},
  bilge:{set(V,T){V.all=T.plug.length;V.low=0},
    step(V,T,dt){const n=NS.tpl.cracks.filter(c=>c.open).length;if(n>V.done){V.low+=(n-V.done)*T.drain;V.done=n;sfx('flood');sfx('relbell')}if(V.low>0){const d=Math.min(V.low,dt*70);V.low-=d;sump=Math.min(T.sump,sump+d)}else if(V.done<V.all)sump-=T.rise*dt;
      for(const c of NS.tpl.cracks)if(c.open&&RR()<.7)parts.push({k:'splash',x:(c.x0+c.x1)/2+(RR()-.5)*8,y:c.y1,vx:(RR()-.5)*60,vy:-RR()*50,life:.5,max:.5});return V.done===V.all}},
  tide:{set(V,T){V.all=T.solid.filter(s=>s[0]==='nest').length},
    step(V,T,dt,t){if(V.clk>(T.hold||1.5))sump-=(T.rise+Math.max(0,sump-t.y-330)*.25)*dt;V.done=Math.max(V.done,T.solid.filter(s=>s[0]==='nest'&&s[2]>=t.y-2).length);return!t.air&&!t.haul&&t.y<T.top+60&&isSolid(t.x,t.y+1)}},
  lamps:{set(V,T){V.f=T.flame;V.l=T.lamp.map(([x,y],i)=>{const q={x,y:y-22,r:120,c:[255,178,92],i:i?.04:1.1,h:.05,ph:i};NS.roomLights.push(q);return{x,y,on:!i,q}});V.all=V.l.length-1},
    step(V,T,dt,t){V.f-=dt;for(const l of V.l)if(Math.hypot(t.x-l.x,t.y-12-(l.y-14))<RGREACH){if(!l.on){l.on=true;l.q.i=1.1;V.done++;sfx('ember');sfx('relbell');rangeBits(l.x,l.y-22,'#ffd27a')}V.f=T.flame}if(V.done===V.all)return true;return V.f<=0?'Your flame went out':false}},
  orders:{set(V,T){V.all=T.foe.length;for(const[x,y]of T.foe)troopers.push(rangeFoe('peon',x,y-1,x<T.at[0]?1:-1))},
    step(V,T,dt){{const n=S.ammo[GT.me].bell;if(n<V.left){V.shots+=V.left-n;V.left=n}}/* thrown clean off the edge of everything counts */for(const o of troopers)if(o.risen&&o.alive&&(o.x<-20||o.x>W+20)){o.alive=false;splash(clamp(o.x,4,W-4),sump)}V.done=V.all-troopers.filter(o=>o.risen&&o.alive).length;if(V.done===V.all)return true;if(V.left<=0&&!projs.length&&settled()){V.q=(V.q||0)+dt;if(V.q>.8)return'Out of bells'}else V.q=0;return false}}};
// a Risen that isn't here to fight (gtMakeFoe wants a floor to put him on)
function rangeFoe(k,x,y,face){const K=GT_FOES[k];return{team:GT.foe,gtMax:K.hp,name:K.name,x,y,vx:0,vy:0,hp:K.hp,alive:true,face,aim:-.45,air:false,anim:0,moving:false,lastPow:{},risen:true,gk:k,kit:K.kit,dmgK:K.dmgK,light:K.light||0,heavy:K.heavy||0,boss:false,prior:false,gin:1}}
// the next one to catch, and who it catches off
function rangeNext(w){let b=null;for(const m of w.L)if(!m.on)for(const o of w.L)if(o.on){const d=Math.hypot(m.x-o.x,m.y-o.y);if(!b||d<b[2])b=[m,o,d]}return b}
function rangeBits(x,y,c){for(let i=0;i<18;i++)parts.push({k:'debris',x:x+rnd(-5,5),y:y+rnd(-6,6),vx:rnd(-90,90),vy:rnd(-110,20),life:rnd(.4,.9),max:.9,s:rnd(1,2.2),col:i%3?c:'#8b93a6'})}

/* ---- drawing ---- behind you, in the map's own pixels */
const rangeR=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
function rangeFlame(x,y,h,i){const t=reduce?0:time,u=v2h(Math.floor(t*10),i);rangeR('#ff8a1e',x-2,y-h*.6,5,h*.6);rangeR('#ffb84a',x-1+(u>.7?1:0),y-h*(.72+.2*u),3,h*.7);rangeR('#fff1c8',x,y-h*.45,1,h*.4);if(u>.4)rangeR('#ff8a1e',x+(u>.7?2:-1),y-h*(1+.2*u),1,2)}
function rangeBehind(){const V=S.wake,T=V.tr;ctx.save();
  if(V.w)for(const w of V.w){ctx.fillStyle='#4b566d';for(let i=0;i+1<w.L.length;i++){const a=w.L[i],b=w.L[i+1],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/2);for(let q=0;q<=n;q++){const u=q/n;ctx.fillRect(Math.round(a.x+(b.x-a.x)*u),Math.round(a.y-22+(b.y-a.y)*u+Math.sin(u*Math.PI)*9),1,1)}}
    const on=w.L.filter(m=>m.on).length;for(const m of w.L){const x=Math.round(m.x),y=m.y-12;rangeR('#2a303e',x-1,y-12,2,4);rangeR('#59647a',x-5,y-9,10,2);rangeR('#07090f',x-5,y-7,10,14);rangeR('#59647a',x-6,y+7,12,2);rangeR(m.on?'#ffb84a':'#161b27',x-4,y-6,8,12);if(m.on){rangeR('#fff1c8',x-1,y-3,2,7);rangeR('#ffe0a0',x-2,y-1,4,5)}rangeR('#2a303e',x-5,y-7,1,14);rangeR('#2a303e',x+4,y-7,1,14)}
    /* and the spark, on its way along the wire to the next */if(on&&on<w.L.length){const[m,o]=rangeNext(w),i=w.L.indexOf(o),j=w.L.indexOf(m),u=clamp(1-w.c/T.again,0,1),s=Math.sign(j-i),n=Math.abs(j-i),p=Math.min(n-1,Math.floor(u*n)),a=w.L[i+s*p],b=w.L[i+s*(p+1)],f=u*n-p,x=a.x+(b.x-a.x)*f,y=a.y-22+(b.y-a.y)*f+Math.sin(f*Math.PI)*9;
      /* the wire burns behind it, all the way back to the one that's still lit */for(let g=0;g<u*n;g+=.02){const q=Math.min(n-1,Math.floor(g)),A=w.L[i+s*q],B=w.L[i+s*(q+1)],h=g-q,X=A.x+(B.x-A.x)*h,Y=A.y-22+(B.y-A.y)*h+Math.sin(h*Math.PI)*9;rangeR(v2h(g*50|0,Math.floor(time*9))>.5?'#ffb84a':'#ff6a1e',X,Y-1,2,3)}
      rangeR('#ff8a1e',x-4,y-4,9,9);rangeR('#ffd27a',x-3,y-3,7,7);rangeR('#fff1c8',x-1,y-1,3,3);if(!reduce&&!S.paused&&RR()<.5)parts.push({k:'ember',x,y,vx:rnd(-24,24),vy:rnd(-40,10),life:.5,max:.5})}}
  if(V.r)for(const r of V.r){if(!r.out||r.gone&&r.dy>26)continue;const y=Math.round(r.y+(r.dy||0)),x=Math.round(r.x);for(const m of r.m)if(m.alive)drawRisen(m);rangeR('#07090f',x-29,y-5,58,9);for(let i=0;i<7;i++)rangeR(i%2?'#6b6f7a':'#8b8f9a',x-28+i*8,y-4,7,5);rangeR('#39435a',x-28,y+1,56,2);rangeR('#c9cedb',x-28,y-4,56,1)}
  if(V.l)V.l.forEach((l,i)=>{rangeR('#07090f',l.x-9,l.y-16,18,8);rangeR('#59647a',l.x-8,l.y-15,16,2);rangeR('#39435a',l.x-7,l.y-13,14,4);rangeR('#2a303e',l.x-2,l.y-9,4,9);rangeR('#39435a',l.x-6,l.y-2,12,2);if(l.on)rangeFlame(l.x,l.y-15,15,i)});
  ctx.restore()}
// over everything. k is the scale
function rangeDraw(k){const V=S.wake,T=V.tr,X=x=>(x-cam.x)*k,Y=y=>(y-cam.y)*k;ctx.save();for(const c of NS.tpl.cracks)if(!c.open)crackDraw(c,k);
  // past the edges of an indoor one there's only more ship
  if(T.solid[0][2]===0&&T.solid[0][4]<400){ctx.fillStyle='#030408';if(X(0)>0)ctx.fillRect(0,0,X(0)+1,ch);if(X(W)<cw)ctx.fillRect(X(W)-1,0,cw-X(W)+2,ch);if(Y(0)>0)ctx.fillRect(0,0,cw,Y(0)+1)}
  if(T.top&&troopers[0].y>T.top+90){const y=Math.max(70,Y(T.top)-14);ctx.fillStyle=TEAM[GT.me].col;for(const[q,w]of[[0,1],[1,3],[2,5]])ctx.fillRect(X(310)-w*k,y+q*2*k,w*2*k,2*k)}
  // what to go for. The first thing to throw a hook at, and whichever plug the water gets to first
  const point=(x,y)=>{const b=Math.round(Math.abs(Math.sin(time*3.4))*5);for(const[c,o]of[['#04050a',1],['#ffe08a',0]]){ctx.fillStyle=c;for(const[q,w]of[[0,1],[1,3],[2,5],[3,7]])ctx.fillRect(X(x-w/2-o),Y(y-b-q*2-o),(w+2*o)*k,(2+2*o)*k)}},mark=(x0,y0,x1,y1)=>{const u=reduce?.5:.35+.3*Math.sin(time*5),w=2*k,n=8*k;ctx.fillStyle=`rgba(255,176,74,${u})`;ctx.fillRect(X(x0),Y(y0),(x1-x0)*k,(y1-y0)*k);ctx.fillStyle='#ffe08a';for(const[a,b,sx,sy]of[[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){ctx.fillRect(Math.min(X(a),X(a)+sx*n),Math.min(Y(b),Y(b)+sy*w),n,w);ctx.fillRect(Math.min(X(a),X(a)+sx*w),Math.min(Y(b),Y(b)+sy*n),w,n)}};
  if(T.top&&!V.done){const q=T.solid.find(o=>o[0]==='nest');mark(q[1]+10,q[2]-3,q[3]-10,q[2]+9);point((q[1]+q[3])/2,q[2]-12)}
  if(T.plug){const c=NS.tpl.cracks.filter(c=>!c.open).sort((a,b)=>b.y1-a.y1)[0];if(c){mark(c.x0-3,c.y0-3,c.x1+3,c.y1+3);crackDraw(c,k);point((c.x0+c.x1)/2+(c.x0<60?16:c.x1>W-60?-16:0),c.y0-10)}}
  // how near you've got to be to light it
  if(V.l){const t=troopers[0];for(const l of V.l)if(!l.on){const d=Math.hypot(t.x-l.x,t.y-l.y),u=clamp(1.5-d/170,.22,1),n=28;ctx.fillStyle=`rgba(255,210,122,${u.toFixed(2)})`;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(reduce?0:time*.5);ctx.fillRect(Math.round(X(l.x+Math.cos(a)*(RGREACH-4))-k),Math.round(Y(l.y-14+Math.sin(a)*(RGREACH-4))-k),2*k,2*k)}}}
  if(V.l){const t=troopers[0],u=clamp(V.f/T.flame,0,1),x=X(t.x-t.face*9),y=Y(t.y-20),n=time*10|0;ctx.globalCompositeOperation='lighter';const z=ctx.createRadialGradient(x,y,0,x,y,(20+46*u)*k);z.addColorStop(0,`rgba(255,170,80,${.2+.35*u})`);z.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=z;ctx.fillRect(x-70*k,y-70*k,140*k,140*k);ctx.globalCompositeOperation='source-over';
    const h=(3+10*u)*k;ctx.fillStyle='#ff8a1e';ctx.fillRect(x-2*k,y-h*.6,4*k,h*.6);ctx.fillStyle='#ffd27a';ctx.fillRect(x-k+(v2h(n,1)>.6?k:0),y-h,2*k,h*.9);ctx.fillStyle='#fff1c8';ctx.fillRect(x-.5*k,y-h*.5,k,h*.45);/* how long it's got */const w=30*k,bx=X(t.x)-w/2,by=Y(t.y-44),hot=u<.3&&(reduce||n%4<2);ctx.fillStyle='#04050a';ctx.fillRect(bx-1.5*k,by-1.5*k,w+3*k,7*k);ctx.fillStyle='#2a303e';ctx.fillRect(bx,by,w,4*k);ctx.fillStyle=u<.3?hot?'#fff1c8':'#ff4a2a':'#ffb84a';ctx.fillRect(bx,by,Math.max(k,w*u),4*k)}
  // where the rest of them are, off the edge of the screen
  const m=V.w?V.w.flatMap(w=>w.L.filter(o=>o.on).map(o=>[o.x,o.y-12])):V.l?V.l.filter(l=>!l.on).map(l=>[l.x,l.y-20]):V.r?V.r.filter(r=>r.out&&!r.gone).map(r=>[r.x,r.y-20]):T.plug?NS.tpl.cracks.filter(c=>!c.open).map(c=>[(c.x0+c.x1)/2,(c.y0+c.y1)/2]):T.foe?troopers.filter(o=>o.risen&&o.alive).map(o=>[o.x,o.y-12]):[];
  const q=16,t0=78,b0=coarse?ch-150:ch-q;for(const[x,y]of m){const X0=X(x),Y0=Y(y);if(X0>-4&&X0<cw+4&&Y0>50&&Y0<ch+4)continue;const px=clamp(X0,q,cw-q),py=clamp(Y0,t0,b0),a=Math.atan2(Y0-py,X0-px);ctx.save();ctx.translate(Math.round(px),Math.round(py));ctx.rotate(a);for(const[c,g]of[['#04050a',2],['#ffcf7a',0]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(9+g*1.6,0);ctx.lineTo(-5-g,-8-g*1.4);ctx.lineTo(-5-g,8+g*1.4);ctx.fill()}ctx.restore()}
  ctx.restore();rangeTick()}

/* far enough back to see the lot. Upright phones only hold it until you start, or you'd be four pixels tall */
function rangeFit(){const V=S.wake,[a,b]=V.tr.fit,f=Math.min(1,cw/((b-a)*scale));return coarse&&ch>cw&&V.go&&V.clk>.6?Math.max(f,.78):f}

/* ---- the corner, and the cards ---- */
function rangeHud(){let h=$('#rgH');if(!h){h=document.createElement('div');h.id='rgH';h.append(document.createElement('b'),document.createElement('span'));const a=document.createElement('button');a.id='rgA';a.type='button';a.textContent='Start over';a.addEventListener('click',e=>{e.stopPropagation();a.blur();if(rangeLive())rangeStart(S.wake.tr.id,true)});document.body.append(h,a)}h._k=''}
function rangeTick(){const V=S.wake,T=V.tr,h=$('#rgH'),a=T.unit==='bells'?`${Math.max(0,V.left)} ${V.left===1?'bell':'bells'} left`:rangeNum({unit:'s'},V.clk),b=T.id==='tide'?`${V.done} of ${V.all} up`:`${V.done} of ${V.all}${T.unit==='m'?' sunk':''}`,k=a+b;document.body.dataset.wk=5;if(h._k!==k){h._k=k;h.children[0].textContent=a;h.children[1].textContent=b}}
// what: 'in' before, 'out' after, '' none
function rangeCard(what){let C=$('#rgC');if(!C){C=document.createElement('div');C.id='rgC';C.setAttribute('role','dialog');document.body.append(C)}C.replaceChildren();C.hidden=!what;const V=S.wake;if(V)V.wait=what==='in'||what==='out';if(!what)return;const T=V.tr,E=glzEl,b=rangeBest(T.id),B=(n,f,c)=>{const q=E('button',c||'',n);q.type='button';q.addEventListener('click',e=>{e.stopPropagation();f()});return q},row=E('div','rgb');C.setAttribute('aria-label',T.n);
  if(what==='in'){C.append(E('h2','',T.n),E('u','',WP[T.w].name),...T.how.map(x=>E('p','',x)));if(b!==undefined)C.append(E('small','','Your best: '+rangeNum(T,b)));row.append(B('Start',()=>{rangeCard('');S.armed=true;press.clear();LP.clear()},'go'))}
  else{C.append(E('h2','',V.won?rangeNum(T,V.val):V.why),E('u','',T.n),E('p','',V.won?V.best?V.was===undefined?'That\u2019s one done.':'Your best yet. It was '+rangeNum(T,V.was)+'.':'Your best is '+rangeNum(T,V.was)+'.':`${V.done} of ${V.all}.`));
    row.append(B('Again',()=>rangeStart(T.id,true),'go'),B(V.home?'Back to the Gunsmith':'Leave',rangeLeave))}C.append(row);const q=row.firstChild;if(!coarse)q.focus({preventScroll:true})}
function rangeEat(e){if(!rangeLive()||e.altKey||e.ctrlKey||e.metaKey)return;const C=$('#rgC'),up=C&&!C.hidden;if(up){if(e.type==='keydown'&&!e.repeat&&/^(Enter|Space|KeyR)$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();const f=document.activeElement;(f&&C.contains(f)&&f.tagName==='BUTTON'?f:C.querySelector('.go')).click()}return}
  /* R is round again, whenever you like */if(e.code==='KeyR'&&!e.repeat&&!S.paused){e.preventDefault();e.stopImmediatePropagation();rangeStart(S.wake.tr.id,true)}}
addEventListener('keydown',rangeEat,true);

/* ---- the report ---- how they died, last climb. Written down as it happens (statKill), read out by the Gunsmith */
/* what did it, at the moment it lands (runCut): by the time somebody's counted as dead the turn can be somebody else's */
function rangeHit(t){const a=S.active,hot=SLOWK==='burn'||SLOWK==='fire'||HBY==='fire',o=hot?troopers[SLOWK==='burn'?t.gtBurnBy:t.litBy]:null;t.how=hot?o&&o.team===GT.me?'burn':'fire':S.ev&&S.ev.k==='rush'?'close':a&&a.team===GT.me?'own':a&&a.gk==='acolyte'?'shot':'close'}
function rangeFell(t,drown){if(!GT||GT.test||!(S.cfg&&S.cfg.gaunt)||t.team!==GT.me||S.wake)return;const o=relRec(),k=drown?'water':t.how||'close',r=o.rep&&o.rep.id===o.cur?o.rep:{id:o.cur,c:{}};r.c[k]=(r.c[k]||0)+1;o.rep=r;relSave(o)}
/* what it says, the room he picks for it, and what he makes of it. (2 Jan) ChatGPT's idea and mostly his lines. "Saw the report" and "just the thing" are Jarred's */
const RGREP={water:['Drowned.','tide','Can\u2019t teach you to swim. Come on.'],shot:['Shot, from a long way off.','lights','Did you even see him?'],close:['Hand to hand.','orders','Let them get a bit close, didn\u2019t you?'],own:['Your own side did it.','rafts','I had to read that one twice.'],
  burn:['Burnt.','lamps','You know the hot end faces away from you?'],fire:['Burnt.','lamps','Stand further back.'],none:['Not your best.','bilge']};
const rangeWhy=()=>{const c=(relRec().rep||{}).c||{},k=Object.keys(c).filter(q=>RGREP[q]).sort((a,b)=>c[b]-c[a])[0];return RGREP[k||'none']};
const RGSAY=()=>{const w=rangeWhy();return['You again. Good.','Saw your report. '+w[0],...(w[2]?[w[2]]:[]),'Built you something out the back. Might be just the thing.']};
// has he told you yet? On the test bar's own rooms, yes
const rangeOpen=()=>ARK.mode!=='save'&&ARK.mode!==''||!!relRec().range0;
function rangeMeet(sc,b,then){const L=RGSAY();let i=0;const q=glzEl('button','rgo','Go on'),tell=()=>{sc.talk(L[i]);q.textContent=i<L.length-1?'Go on':'Show me'};q.type='button';q.addEventListener('click',()=>{if(++i<L.length){tell();return}const o=relRec();o.range0=rangeWhy()[1];relSave(o);q.remove();then()});b.append(q);tell();if(!coarse)q.focus({preventScroll:true})}
// the list, on his wall. The one he picked for you is first
function rangeList(sc){const E=glzEl,d=E('div','rgl'),pick=relRec().range0,ids=RGO.slice().sort((a,b)=>(b===pick)-(a===pick));for(const id of ids){const T=RANGE[id],b=rangeBest(id),q=E('button','rgq'),n=E('div');q.type='button';q.dataset.id=id;q.insertAdjacentHTML('afterbegin',icon(T.w));n.append(E('b','',T.n),E('u','',WP[T.w].name));q.append(n,E('small','',b!==undefined?rangeNum(T,b):id===pick?'He built this one for you':''));q.addEventListener('pointerenter',()=>sc.talk(T.say));q.addEventListener('click',()=>{const P=$('#gunM');if(P){P.hidden=true;P.replaceChildren()}rangeStart(id)});d.append(q)}return d}
