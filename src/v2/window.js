/* ==== THE GREAT WINDOW ==== (27 Dec, Jarred: "a more interesting version of 'The Window' than a linear row... seemingly in-situ")
   The Reliquary's first page. A pointed window in a stone wall, somebody standing under it. Each person has their own light; the rose over them has a petal
   for each, in their glass. Whoever is lit throws their colour on the wall and the floor. Everything is drawn from GLZ_ART, so more people only means more
   numbers in WINROWS (top row first). Looks only. */
const WINROWS={wide:{12:[5,7],14:[6,8]},tall:{12:[3,4,5],14:[4,5,5]}};
function winLay(W,H,n){const pick=WINROWS[W<460?'tall':'wide'][n],rows=pick||[Math.floor(n*.42),n-Math.floor(n*.42)],most=Math.max(...rows),A=361/132,floor=Math.round(Math.max(46,H*.12));let L=null;
  for(let w=130;w>=24;w--){const h=Math.round(w*A),gx=Math.round(w*.09)+3,gy=Math.round(w*.12)+4,a=(most*(w+gx)-gx)/2+Math.round(w*.16)+6,R=Math.round(w*.5),sill=H-floor-10,body=rows.length*(h+gy)-gy,top=sill-8-body;if(a*2+44>W)continue;
    // the arch springs from the head of the bottom row; its point goes up until every light's shoulders and the rose fit under it
    const spring=sill-8-h*.8,half=(y,up)=>{if(y>=spring)return a;const r=(up*up+a*a)/(2*a),t=spring-y;return t>=up?0:Math.sqrt(Math.max(0,r*r-t*t))-(r-a)};
    let up=spring-top+R*2.1;const ok=u=>{for(let r=0;r<rows.length;r++){const y=top+r*(h+gy)+h*.3,x=(rows[r]*(w+gx)-gx)/2;if(y<spring&&half(y,u)<x+5)return false}return half(top-R*.9-4,u)>R+8};while(!ok(up)&&up<a*3)up+=3;
    if(spring-up<16)continue;L={w,h,gx,gy,a,R,sill,top,spring,up,rows,half:y=>half(y,up),floor,cx:Math.round(W/2),at:[]};break}
  if(!L)return null;let i=0;L.rows.forEach((m,r)=>{for(let c=0;c<m;c++,i++)L.at.push([Math.round(L.cx+(c-(m-1)/2)*(L.w+L.gx)-L.w/2),Math.round(L.top+r*(L.h+L.gy))])});return L}
function winScene(cv,L,W,H,ids){const k=2,w=Math.ceil(W/k),h=Math.ceil(H/k),g=cv.getContext('2d');cv.width=w;cv.height=h;const rnd=ftRnd(91),R=(c,x,y,a=1,b=1)=>ftR(g,c,x,y,a,b),cx=L.cx/k,sill=Math.round(L.sill/k),fy=sill+5,half=y=>L.half(y*k)/k,tip=Math.floor((L.spring-L.up)/k);
  // the wall, its courses and two piers
  R('#0b0d13',0,0,w,h);for(let y=0,r=0;y<fy;y+=11,r++){R('#07080d',0,y,w,1);for(let x=(r%2?-13:0);x<w;x+=26){R('#07080d',x,y,1,11);if(rnd()<.2)R(rnd()<.5?'#0f121a':'#090b10',x+1,y+1,25,10);if(rnd()<.12)R('#151924',x+3+rnd()*14,y+1,4+rnd()*7,1)}}
  const px=Math.max(15,Math.round(L.a/k+(w/2-L.a/k)*.55));for(const s of[-1,1]){const x=Math.round(cx+s*px)-7;R('#04050a',x-2,0,18,fy);R('#171b25',x,0,14,fy);R('#262c3a',x+(s<0?10:0),0,4,fy);R('#0f1219',x+(s<0?0:11),0,3,fy);for(const y of[Math.round(h*.16),fy-15]){R('#04050a',x-4,y-1,22,8);R('#2f3646',x-3,y,20,5);R('#465068',x-3,y,20,1)}}
  // the stone round the window: a dark lip, a lit edge, the moulding, and the shadow inside it
  for(let y=Math.max(0,tip-9);y<sill;y++){const q=half(Math.max(tip+.01,y)),o=y<tip?Math.sqrt(Math.max(0,1-Math.pow((tip-y)/9,2)))*7*(tip-y<9?1-(tip-y)/9:0):q+8,i=y<tip?0:q;const oo=Math.round(o),ii=Math.round(i);if(oo<1)continue;R('#04050a',cx-oo-2,y,oo*2+4,1);R('#3c465a',cx-oo,y,oo*2,1);R('#232936',cx-oo+1,y,oo*2-2,1);if((y-tip)%13===0)R('#0b0d13',cx-oo+1,y,oo*2-2,1);if(ii>0){R('#0a0c12',cx-ii-1,y,ii*2+2,1);R('#141821',cx-ii+1,y,ii*2-2,1)}}
  // each light's own moulding
  const lw=Math.round(L.w/k),lh=Math.round(L.h/k);for(const[x,y]of L.at){const X=Math.round(x/k),Y=Math.round(y/k);ftLan(g,'#2b3240',X-3,Y-4,lw+6,lh+6);ftLan(g,'#04050a',X-2,Y-2,lw+4,lh+4)}
  // the rose: a petal each
  const Rr=Math.round(L.R/k),ry=Math.round((L.top-L.R*1.02-4)/k),n=ids.length,lit=ids.map(glzBought),all=lit.every(Boolean);for(let y=-Rr-3;y<=Rr+3;y++)for(let x=-Rr-3;x<=Rr+3;x++){const d=Math.hypot(x,y);if(d>Rr+3)continue;let c='#04050a';if(d>Rr+1.4)c='#2f3646';else if(d<Rr*.24)c=all?'#fff3cf':d<Rr*.16?'#232936':'#04050a';else if(d<Rr&&d>Rr*.32){let a=(Math.atan2(x,-y)/6.2832+1)%1*n;const i=Math.floor(a),e=Math.min(a-i,1-(a-i))*6.2832/n*d;if(e>.75){const C=PNC[PANES[ids[i]].c];c=lit[i]?(x+y<-Rr*.5?ftMix(C[0],C[1],.45):d>Rr*.8?ftMix(C[0],C[2],.4):C[0]):'#121722'}}R(c,Math.round(cx)+x,ry+y)}
  // sill, floor
  const sw=Math.round(L.a/k)+13;R('#04050a',cx-sw-1,sill-1,sw*2+2,7);R('#2b3240',cx-sw,sill,sw*2,4);R('#4a5570',cx-sw,sill,sw*2,1);
  R('#04050a',0,fy,w,h);for(let y=fy+1,r=0;y<h;r++){const t=3+r*2;R(r%2?'#0c0f16':'#0e1119',0,y,w,t);R('#1a1f2b',0,y,w,1);const s=24+r*12;for(let x=(cx%s)-s+(r%2?s/2:0);x<w;x+=s)R('#04050a',x,y,1,t);y+=t}
  // what the lit ones throw: a bloom on the stone, a leaning shaft, and themselves lying in the wet
  g.save();g.globalCompositeOperation='lighter';ids.forEach((id,i)=>{if(!lit[i])return;const[x,y]=L.at[i],C=PNC[PANES[id].c][3].join(','),mx=(x+L.w/2)/k,my=(y+L.h/2)/k,rr=lh*.95,q=g.createRadialGradient(mx,my,lw*.3,mx,my,rr);q.addColorStop(0,`rgba(${C},.17)`);q.addColorStop(1,`rgba(${C},0)`);g.fillStyle=q;g.fillRect(mx-rr,my-rr,rr*2,rr*2);
    const lean=(mx-cx)*.32,v=g.createLinearGradient(0,my,0,h);v.addColorStop(0,`rgba(${C},.07)`);v.addColorStop(1,`rgba(${C},.02)`);g.fillStyle=v;g.beginPath();g.moveTo(mx-lw/2,my);g.lineTo(mx+lw/2,my);g.lineTo(mx+lw*.7+lean,h);g.lineTo(mx-lw*.7+lean,h);g.fill();
    for(let yy=fy+1;yy<h;yy++){const u=(yy-fy)/(h-fy),j=Math.round((v2h(yy,i)-.5)*(2+u*7)),W2=Math.round(lw*(.75+.45*u)*(.75+.35*v2h(yy,i,3)));g.fillStyle=`rgba(${C},${(.34*(1-u*.55)).toFixed(3)})`;g.fillRect(Math.round(mx+lean*u-W2/2)+j,yy,W2,1)}});g.restore();
  // somebody looking up at it, and candles
  // seen from behind: helmet, pack, a long coat, the gun down at their side. r is whatever light catches them
  {const near=ids.map((id,i)=>lit[i]?[Math.abs(L.at[i][0]+L.w/2-(L.cx-L.a*.5)),PNC[PANES[id].c][0]]:null).filter(Boolean).sort((a,b)=>a[0]-b[0])[0],m=v2px(['....rrrr.....','...rkkkkk....','...rkkkkk....','...kkkkkk....','....kkkk.....','..rkkkkkkk...','.rkkdddkkkk..','.rkkdddkkkk..','.rkkdddkkkkg.','.rkkdddkkkkg.','.rkkkkkkkkkg.','.kkkkkkkkkkg.','..kkkkkkkk.g.','..rkkkkkkk.gg','..rkkkkkkk..g','..rkkkkkkk..g','.rkkkkkkkkk.g','.rkkkkkkkkk..','.rkkkkkkkkk..','.kkkkkkkkkkk.','...kkk.kkk...','...kkk.kkk...','..kkkk.kkkk..'],{k:'#04050a',d:'#0d1017',g:'#04050a',r:near?ftMix(near[1],'#04050a',.35):'#2b3240'}),z=Math.max(1,Math.round(lh*.42/23)),x=Math.round(cx-L.a/k*.5-6*z),y=Math.round(fy+(h-fy)*.5-23*z);g.imageSmoothingEnabled=false;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-1,y+23*z-1,13*z+2,2);g.drawImage(m,x,y,m.width*z,m.height*z)}
  for(let i=0;i<Math.round(w/16);i++){const x=rnd()*w|0;if(Math.abs(x-cx)<L.a/k+8)continue;const t=2+rnd()*6|0;R('#b8ae98',x,fy-t,2,t);R('#6f6654',x+1,fy-t,1,t);R('#ffb21e',x,fy-t-3,2,2);R('#fff0c0',x,fy-t-2);R('rgba(255,150,40,.09)',x-4,fy-t-7,10,9)}
  for(let i=0;i<4;i++){g.fillStyle='rgba(4,5,10,.16)';const e=w*(.03+i*.035)|0;g.fillRect(0,0,e,h);g.fillRect(w-e,0,e,h)}}
function winShow(){const E=$('#winL'),ids=GLZ_ART,n=ids.filter(glzBought).length,keep=E.scrollTop;if(!WINSEL||!PANES[WINSEL])WINSEL=ids.find(glzBought)||ids[0];
  let wall=E.querySelector('.gwall'),t=E.querySelector('.gwt');if(!wall){wall=glzEl('div','gwall');t=glzEl('div','gwt');t.setAttribute('aria-live','polite');wall.append(glzEl('canvas'));E.replaceChildren(wall,t)}
  const W=wall.clientWidth,H=wall.clientHeight,L=winLay(W,H,ids.length);if(!L)return;const key=[W,H,GT&&GT.me||0,typeof SPR!=='undefined'&&SPR.ready?1:0,ids.map(id=>glzBought(id)?2:glzMet()&&glzDrawn(id)?1:0).join('')].join();
  if(wall.dataset.k!==key){wall.dataset.k=key;const cv=wall.querySelector('canvas');cv.setAttribute('aria-hidden','true');winScene(cv,L,W,H,ids);wall.replaceChildren(cv,...ids.map((id,i)=>{const lit=glzBought(id),dr=glzMet()&&glzDrawn(id),b=glzEl('button',lit?'lit':dr?'drawn':'gap');b.type='button';b.dataset.id=id;b.setAttribute('aria-label',lit||dr?PANES[id].n:'Not found yet');b.style.cssText=`left:${L.at[i][0]}px;top:${L.at[i][1]}px;width:${L.w}px;--pc:${V2.C[PANES[id].c]}`;b.append(glzPort(id,lit));b.addEventListener('click',()=>{WINSEL=id;winShow()});return b}))}
  for(const b of wall.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===WINSEL));
  const id=WINSEL,Q=PANES[id],lit=glzBought(id),dr=glzMet()&&glzDrawn(id),who=(relRec().who||{})[id];t.style.setProperty('--pc',V2.C[Q.c]);t.replaceChildren();
  if(dr||lit){t.append(glzEl('b','',Q.n),glzEl('u','',FEATS[Q.feat].n),glzEl('p','',Q.lit+'.'));if(lit&&who)t.append(glzEl('small','','First carried by '+who+'.'));if(!lit)t.append(glzEl('small','','The Glazier has the drawing. Buy it from him once and it stays here.'))}
  else t.append(glzEl('b','','Somebody\u2019s missing'),...(glzMet()?[glzEl('p','',glzDeed(id)+'.')]:[]));
  $('#relN').textContent=`${n} of ${ids.length}`;E.scrollTop=keep}
addEventListener('resize',()=>{if(!$('#relM').hidden&&!$('#winL').hidden)winShow()});
