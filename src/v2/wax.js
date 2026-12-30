/* ==== THE VOTIVE ==== (30 Dec, ChatGPT's stranger, the one Jarred liked: "A cheerful old man, two boots and several tons of cold wax. He's been facing the wrong way for years."
   Jarred: "The question is what it does for a run. I say it gives a relic unlock.")
   He never says a word, so what's written is what he does. He turns up, not often, once you've set somebody alight; oftener if you've a Flamer with a charge in it, because that's what he needs.
   Warm his boots and the wax lets go: he rocks, gets up, shuffles half a turn and sits down again facing the window. That's for good. After that you might come across the back of him.
     what it does for a run   Candle End, his Relic, which can't be had any other way: you leave with it if you've room, and it can turn up on every climb after
     walk away                and next time he's scraped an arrow in the wax with his heel
   It never costs you a door: both are there again after, whatever you did. rec.odd.wax {n, turned, drops}. The camera never moves, and the window's in view from the start. EVERY NUMBER IS IN WAXW. */
var WAXW={odds:.4,after:.15,x:168,step:[.75,.55,.35,.55,.35,1,.8,.8,.9,1.1]};
const waxHas=()=>(GT.inv&&GT.inv.flamer)||0;
ODD.wax={n:'The Votive',glow:'#ffb060',w:()=>waxHas()?1.4:.5,ok:()=>{if(!(GT.lit||GT.had&&GT.had.flamer))return false;if(GT.waxR===undefined)GT.waxR=Math.random();const r=oddRec('wax');return GT.waxR<(r.turned?WAXW.after:waxHas()?1:WAXW.odds)},
  room:(box,sc,st,no,go)=>{const t=st.again!==undefined?+st.again:-1,r=t>=0?{n:t>1?1:0,turned:t===3,drops:3}:oddRec('wax');if(t>=1&&t<3&&!waxHas())GT.inv.flamer=1;GT.odd='wax';gtL().odd='wax';$('#gtPickH').textContent='The Votive';st.free=1;
    const cards=glzEl('div','rcards one'),talk=glzEl('div','rtalk'),bub=sc.el.querySelector('.gsay'),say=x=>sc.talk(x);bub.classList.add('nar');st.pose=r.turned?'back':'front';st.arrow=!r.turned&&(r.n||0)>0;st.drops=r.drops||0;st.brow=!r.turned&&waxHas()>0;oddSave('wax',{n:(r.n||0)+1});
    if(r.turned){st.drops=Math.min(9,(r.drops||2)+1);oddSave('wax',{drops:st.drops});go.textContent='Back up';say('He\u2019s still watching the rain.');return}
    let armed=0,on=0;
    const warm=()=>{GT.inv.flamer--;if(GT.inv.flamer<1)delete GT.inv.flamer;on=1;oddSave('wax',{turned:1,drops:1});GT.picks.push('The Votive: warmed his boots');const room=(GT.relics||[]).length<RELW.max&&!(GT.relics||[]).includes('stub');deed('wax');if(room)(GT.relics||(GT.relics=[])).push('stub');
      draw();sfx('flame');
      // the wax lets go; he rocks, once, twice; he's up; round he goes; and down
      const S_=[[{seam:1},'The wax lets go.'],[{tilt:-1},'He rocks once.'],[{tilt:0}],[{tilt:1},'Twice.'],[{tilt:0}],[{up:1},'He gets up.'],[{pose:'side',tilt:.4}],[{pose:'side',tilt:-.4},'He takes his time.'],[{pose:'back',tilt:0}],[{up:0},'He sits back down.']];
      let i=0;const go1=()=>{if(!sc.el.isConnected)return;if(i<S_.length){const[o,x]=S_[i];Object.assign(st,o);sc.draw();if(x)say(x);if(i===5||i===9)noise(.12,180,.16,'lowpass');else if(i)noise(.05,420,.06,'lowpass');setTimeout(go1,(reduce?.25:1)*WAXW.step[i++]*1000);return}
        say('He can see the rain.');st.dropAt=performance.now()/1000+.9;end(room)};go1()};
    const end=room=>{const b=glzEl('div','rcard up wxr'),d=glzEl('span'),R=RELICS.stub;b.append(relIcon('stub',3));d.append(glzEl('em','','Relic'),glzEl('b','',R.n),glzEl('small','',R.s),glzEl('small','wxn',room?'He\u2019d been sitting on it. It\u2019s yours, and it can turn up on every climb from now on.':'He\u2019d been sitting on it. You\u2019ve no room for it this time, but it can turn up on every climb from now on.'));b.append(d);cards.replaceChildren(b);sfx('relbell');
      // the first drop's his. You can stay for the second
      let stay=0;go.disabled=false;go.textContent='Stay a while';go.addEventListener('click',e=>{if(stay===2)return;e.stopImmediatePropagation();if(stay)return;stay=1;go.disabled=true;st.drops=1;st.dropAt=performance.now()/1000+1.6;say('');setTimeout(()=>{if(!sc.el.isConnected)return;st.drops=2;oddSave('wax',{drops:2});stay=2;go.disabled=false;go.textContent='Back up';say('He doesn\u2019t look round.')},reduce?300:3200)},true)};
    const draw=()=>{if(on){cards.replaceChildren();talk.replaceChildren();go.disabled=true;go.textContent='Back up';return}const n=waxHas(),b=glzEl('button','rcard'),d=glzEl('span');b.type='button';
      d.append(glzEl('b','',armed?'Go on, then?':'Warm his boots'),glzEl('small','',!n?'You\u2019d need a Brimstone Flamer. One charge would do it':armed?'Touch again. That\u2019s one charge of the Flamer gone':`One charge of the Brimstone Flamer. You have ${n}`));b.append(d);b.classList.toggle('short',!n);
      b.addEventListener('click',()=>{if(!waxHas()){no(b);say('He looks where a Flamer would be.');return}if(!armed){armed=1;sfx('clink');draw();return}warm()});cards.replaceChildren(b);
      const q=glzEl('button','','What\u2019s behind you?');q.type='button';q.disabled=!!st.asked;q.addEventListener('click',()=>{st.asked=1;sfx('clink');say('He can\u2019t turn his head that far.');draw()});talk.replaceChildren(q)};
    go.textContent='Leave him';box.append(cards,talk);draw();say(st.arrow&&st.brow?'He\u2019s scraped an arrow in the wax, pointing at his boots. Then he sees the Flamer, and both his eyebrows go up.':st.arrow?'He\u2019s scraped an arrow in the wax with his heel. It points at his boots.':st.brow?'Both his eyebrows go up. He looks at the Flamer, then at his boots.':'He\u2019s very pleased to see you. He doesn\u2019t get up.')}};
/* ---- the picture ---- a stand of candles, what's run off it, and somebody underneath */
ODD_ART.wax=st=>{const R=raNew(RAW,RAH),cx=RAW/2,X=WAXW.x,B=RAF+11,up=st.up?7:0,tl=(st.tilt||0),pose=st.pose||'front',back=pose==='back',side=pose==='side',wx=238,ww=64,wy=16,wh=98;raChamber(R,{s:23,wet:.75,bays:[],pier:136});
  // the window: no glass left in it, and the rain
  R.arch(wx,wy,ww,wh,.6,3,{d:4,vou:8});R.n++;R.lan(wx,wy,ww,wh,(x,y,e)=>{if(e<1.4){R.put(x,y,.2);return}const v=(y-wy)/wh,m=Math.hypot(x-wx-44,y-wy-34),k=.15+.24*v+(m<8?.62:m<20?.16*(1-(m-8)/12):0),city=y>wy+wh-14-10*v2h(x>>3,3,7)-(x>>3)%3*5;R.glow(x,y,1,1,city?[.07,.085,.12]:[k*.86,k*.94,k*1.12])},{rise:62});
  R.n++;for(let y=wy+20;y<wy+wh;y++)for(const x of[wx+ww/3|0,wx+ww*2/3|0]){R.put(x,y,.42,-.5,0);R.put(x+1,y,.3,.5,0)}for(const y of[wy+50,wy+78])for(let x=wx+2;x<wx+ww-2;x++)R.put(x,y,.36,0,-.5);R.box(wx-10,wy+wh-1,ww+20,6,.68,{b:1});
  // the stand: two iron shelves of candles, and years of what's come off them
  for(const x of[X-46,X+44]){R.box(x,28,3,B-34,.3,{b:1});R.box(x-5,B-7,13,4,.34,{b:1})}R.box(X-52,38,107,4,.4,{b:1});R.box(X-40,20,83,4,.4,{b:1});for(let i=0;i<9;i++)R.box(X-48+i*12,42,1,4,.3,{b:0});
  for(let i=0;i<17;i++){const x=X-50+i*6+(v2h(i,1,5)*3|0),l=5+v2h(i,2,5)*17,w=1.4+v2h(i,3,5)*1.8;R.poly([[x-w,40],[x+w,40],[x+.6,42+l],[x-.6,42+l]],.86,0,0,{rnd:.8})}for(let i=0;i<9;i++){const x=X-36+i*9,l=4+v2h(i,4,5)*9;R.poly([[x-1.6,23],[x+1.6,23],[x,25+l]],.84,0,0,{rnd:.8})}
  for(let i=0;i<11;i++)R.candle(X-49+i*10,37,4+v2h(i,6,5)*7|0);for(let i=0;i<8;i++)R.candle(X-36+i*10,19,4+v2h(i,7,5)*8|0);
  // the pool he's set in, with the shape of him left in it once he's up
  R.ball(X,B+3,60,8,.95);R.ball(X-22,B+6,34,6,1.02);R.ball(X+26,B+5,30,6,1);if(st.up)R.ball(X,B+2,37,4,.2);
  if(st.arrow){R.n++;const ax=X-49,ay=B+4;for(let i=0;i<24;i++)for(let j=0;j<2;j++)R.put(ax+i,ay+j,.05);for(let i=0;i<6;i++)for(let j=0;j<2;j++){R.put(ax+23-i-j,ay-i,.05);R.put(ax+23-i-j,ay+1+i,.05)}}
  // boots
  const by=B+1,boot=(x,w,f)=>{if(f>0){R.box(x,by-6,w-5,7,.3,{b:1});R.box(x,by-1,w,5,.36,{b:1,r:1});R.box(x-1,by+4,w+2,2,.12,{b:0})}else{R.ball(x+w/2,by,w/2,7,.36);R.box(x,by+4,w,3,.12,{b:0});R.n++;for(let i=0;i<4;i++)R.put(x+3+i,by-4+(i>1?1:0),.95,-.3,-.6);for(let j=0;j<3;j++)for(let i=0;i<4;i++)if((i+j)%2===0)R.put(x+w/2-2+i,by-1+j,.75)}};
  if(back&&!st.up);else if(side){boot(X-8,15,1);boot(X+3,15,1)}
  // him: one lump of wax with a head on it. Leaning's done by the foot
  const T=B-68-up,b0=B+1-up,sh=y=>X+tl*5*(b0-y)/68,W=st.seam||back||side?[16,24,31,35,36]:[16,24,32,38,44],Y=[T+4,T+20,T+40,b0-8,b0],pts=[];W.forEach((w,i)=>pts.push([sh(Y[i])+w,Y[i]]));for(let i=W.length-1;i>=0;i--)pts.push([sh(Y[i])-W[i],Y[i]]);R.poly(pts,1.12,0,0,{rnd:.9,fold:.42});
  for(let i=0;i<13;i++){const u=(i/12-.5)*1.8,y0=T+10+v2h(i,8,5)*22,l=16+v2h(i,9,5)*30,y1=Math.min(b0-1,y0+l),xa=sh(y0)+u*18,xb=sh(y1)+u*(18+(y1-y0)*.34);R.poly([[xa-1.6,y0],[xa+1.6,y0],[xb+2.3,y1-2],[xb,y1],[xb-2.3,y1-2]],1.3,u*.5,0,{rnd:.8})}
  if(st.seam&&!st.up&&!back){R.n++;for(let i=-35;i<=35;i++){R.put(X+i,b0,.03);if(v2h(i,4,3)<.6)R.glow(X+i,b0-1,1,1,[1,.55,.16])}}
  if(!back&&!side){boot(X-18,15,-1);boot(X+4,15,-1);for(const s of[-1,1]){R.ball(sh(b0-24)+s*17,b0-24,5,4,.74);R.n++;for(let f=0;f<3;f++)R.put(sh(b0-24)+s*17-2+f*2,b0-22,.3)}}else if(back&&!st.up){R.box(X-13,by+1,9,3,.15,{b:0});R.box(X+4,by+1,9,3,.15,{b:0})}else if(back){boot(X-13,11,1);boot(X+4,11,1)}
  // the head. Bald, delighted, and with a few candles of its own
  const hx=Math.round(sh(T)),hy=T-5;R.ball(hx,hy,14,14,.84);R.poly((back?[[hx-14,hy-3],[hx-10,hy-12],[hx,hy-15],[hx+10,hy-12],[hx+14,hy-3],[hx+11,hy+8],[hx+7,hy-1],[hx+2,hy+10],[hx-3,hy-1],[hx-8,hy+7]]:[[hx-14,hy-4],[hx-10,hy-12],[hx,hy-15],[hx+10,hy-12],[hx+14,hy-4],[hx+12,hy-3],[hx+8,hy-10],[hx+3,hy-8],[hx-2,hy-11],[hx-7,hy-8],[hx-11,hy-3]]),1.2,0,-.2,{rnd:.8});for(const[a,h]of[[-6,5],[0,7],[5,4]])R.candle(hx+a,hy-13+Math.abs(a)*.3|0,h);
  if(pose==='front'){const q=st.brow?3:0;R.n++;for(const s of[-1,1]){for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<11)R.put(hx+s*6+i,hy+j,.04);
      R.n++;for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)R.put(hx+s*6+i,hy-5-q-(Math.abs(i)<3?1:0)+j,1.5,0,j?.2:-.4)}
    R.poly([[hx-13,hy+4],[hx-8,hy+7],[hx,hy+6],[hx+8,hy+7],[hx+13,hy+4],[hx+11,hy+15],[hx+6,hy+19],[hx+3,hy+28],[hx-1,hy+22],[hx-5,hy+24],[hx-9,hy+15]],1.3,0,0,{rnd:.6,fold:.9});R.ball(hx,hy+4,3.6,3.2,1.15);
    R.n++;for(let i=-6;i<=6;i++){const y=hy+11-Math.round(i*i*.09);R.put(hx+i,y,.04);if(Math.abs(i)<5)R.put(hx+i,y-1,.04);if(Math.abs(i)<4)R.put(hx+i,y-2,1.4)}}
  else if(side){R.poly([[hx+1,hy+5],[hx+13,hy+6],[hx+16,hy+13],[hx+10,hy+24],[hx+6,hy+17],[hx+2,hy+14]],1.3,.2,0,{rnd:.6,fold:.9});R.ball(hx+14,hy+3,3.6,3.2,1.15);R.n++;for(let j=-2;j<=2;j++)for(let i=0;i<4;i++)R.put(hx+7+i,hy+j,.04);R.n++;for(let i=0;i<8;i++)R.put(hx+5+i,hy-5-(i>1&&i<6?1:0),1.5,0,-.4);R.ball(hx-2,hy+2,2.5,3.6,.8)}
  else for(const s of[-1,1])R.ball(hx+s*14,hy+2,2.4,3.6,.95);
  for(const[a,h]of[[-17,7],[18,5]])R.candle(sh(T+8)+a|0,T+10,h);
  // what's landed on his shoulder since
  R.n++;for(let i=0;i<Math.min(9,st.drops||0);i++){const x=hx+17+v2h(i,3,9)*6|0,y=T+11+(i>>1);R.put(x,y,1,0,-.7);R.put(x+1,y,.95,.3,-.6);R.put(x,y+1,.9,0,0)}
  raTrooper(R,cx-102,RAH-3,2);
  R.S=[{x:X-6,y:B-46,z:62,r:96,c:[1,.86,.62],i:.42},{x:X,y:26,z:26,r:118,c:[1,.78,.46],i:1.35,air:.05},{x:wx+ww/2,y:66,z:22,r:120,c:[.66,.78,1],i:back?1.25:.9,air:.045},{x:X-10,y:B-4,z:26,r:56,c:st.seam?[1,.5,.14]:[1,.74,.44],i:st.seam&&!back?1.1:.32},{x:cx-60,y:-40,z:60,r:210,c:[.8,.88,1],i:.8,sq:.8}];
  R.fl=t=>{const f=n=>1+.07*Math.sin(t*8.3+n)+.05*Math.sin(t*12.9+n*2);return[f(1),f(0),1,f(3),1]};
  R.live=(g,t)=>{// rain, only in the opening; his eyes; and one drop of wax at a time
    const a=ww/2,rise=62,rr=(a*a+rise*rise)/(2*a);for(let i=0;i<44;i++){const x=wx+3+v2h(i,1,61)*(ww-6)|0,sp=90+v2h(i,2,61)*70,y=(t*sp+v2h(i,3,61)*200)%(wh+8)-4|0,L=3+(i%3),h=y>=rise?a:Math.sqrt(Math.max(0,rr*rr-(rise-y)**2))-(rr-a);if(Math.abs(x-wx-a)>h-3||y<2||y+L>wh-3)continue;g.fillStyle=i%3?'rgba(170,188,220,.42)':'rgba(220,232,255,.7)';g.fillRect(x,wy+y,1,L)}
    if(pose==='front'){const look=st.brow&&t%5<2.2?[0,1]:[-1,0],bl=t%6.3<.14;g.fillStyle='#fff3d6';if(!bl)for(const s of[-1,1])g.fillRect(hx+s*6+look[0]-(s<0?0:1),hy+look[1]-1,2,3)}
    if(st.dropAt){const u=t-st.dropAt,y0=46,y1=T+9;if(u>0){const y=y0+150*u*u;g.fillStyle='#fff6e0';if(y<y1)g.fillRect(hx+18,y|0,1,3);else g.fillRect(hx+17,y1+2,3,1)}}};return R};
