/* ==== THE WEAPON WHEEL (touch) ====
   Hold the weapon tile, or start sliding from it, and half a window opens above your thumb. Direction picks the group, further out picks
   the weapon. Built once when it opens; after that only what changed is touched, so it keeps up with a thumb.
   Feel (25 Dec, Jarred: the magnetism was horrible, you got caught on weapons): the pointer goes where your thumb goes, at one steady
   rate, and nothing pulls it. Whatever it's nearest is picked. It can't leave the window, so there's never slack to take up on the way
   back. Picking still goes through act('w',id). */
const WHEEL={gain:2.4,still:1,past:26,card:180};// screen px per thumb px; degrees a shaky thumb can sit on a line without flickering; degrees past a group's last weapon before the next group; ms before the card
const roseNorm=a=>((a%360)+540)%360-180;
const wheelCarry=()=>!!(S.cfg&&S.cfg.gaunt&&GT&&S.team===GT.me);
function roseList(cat){return ARS.filter(x=>x.cat===cat&&!x.off&&(!x.train||S.train)&&!(wheelCarry()&&ammoOf(S.team,x)<=0&&!(x.kind==='votive'&&votiveOf(S.team))))}
function roseCatAngle(k){const step=(ROSE.to-ROSE.from)/ROSE.cats.length;return ROSE.from+step*(k+.5)}
function roseCatAt(ang){const n=ROSE.cats.length,step=(ROSE.to-ROSE.from)/n,a=roseNorm(ang-ROSE.from);if(a<-14||a>(ROSE.to-ROSE.from)+14)return null;return ROSE.cats[Math.max(0,Math.min(n-1,Math.floor(a/step)))]}
// the window itself, in 2 px blocks: leaded panes, one to a group, and the ring the weapons sit in. k: which pane is lit (-1 none)
const WHC=new Map();function wheelArt(R,k,have){const key=R+'_'+k+have.join('');if(WHC.has(key))return WHC.get(key);if(WHC.size>24)WHC.clear();const N=Math.ceil(R+8),c=mk(N,Math.ceil(N*.80)),g=c.getContext('2d'),im=g.createImageData(c.width,c.height),D=new Uint32Array(im.data.buffer),cx=N/2,cy=R/2+4,hx=(h,m)=>{const q=v2rgb(h);return(255<<24|Math.min(255,q[2]*m)<<16|Math.min(255,q[1]*m)<<8|Math.min(255,q[0]*m))>>>0};
  const css=getComputedStyle(document.documentElement),cols=ROSE.cats.map(q=>{let v=CATCOL[q];if(v&&v.startsWith('var'))v=css.getPropertyValue(v.slice(4,-1)).trim();return /^#[0-9a-f]{6}$/i.test(v)?v:'#e6e4de'}),n=ROSE.cats.length,step=(ROSE.to-ROSE.from)/n,r0=R*.27/2,r1=R*.62/2,r2=R*.655/2,r3=R/2;
  const lead=hx('#07090f',1),edge=hx('#3a4863',1),ring=[hx('#0d1320',1),hx('#111a2a',1)];
  for(let y=0;y<c.height;y++)for(let x=0;x<N;x++){const dx=x+.5-cx,dy=y+.5-cy,d=Math.hypot(dx,dy),a=roseNorm(Math.atan2(dy,dx)*180/Math.PI-ROSE.from),A=ROSE.to-ROSE.from;let q=0;const out=(a<0?-a:a-A)*Math.PI/180*d;if(d>r3+3||d<r0-3||out>2.5&&(a<0||a>A))continue;
    if(a<0||a>A||d>r3+1||d<r0-1)q=lead;else if(d>r3)q=edge;
    else if(d>=r2){q=ring[(x+y)&1];if(k>=0){const u=hx(cols[k],.2+((x+y)&1)*.05);q=u}if(d<r2+1)q=edge;if(d>r3-2)q=hx('#24304a',1)}
    else if(d>=r1)q=lead;
    else{const i=Math.min(n-1,Math.floor(a/step)),e=Math.min(a-i*step,(i+1)*step-a)*Math.PI/180*d,on=i===k;if(e<1.1)q=lead;else{// glass: brighter to the middle, a paler bevel on the upper side
        const v=(d-r0)/(r1-r0),t=v2h(x>>2,y>>2,i),b=e<2.2||d>r1-1.5||d<r0+1.5;let m=(on?.86:have[i]?.34:.12)+(1-Math.abs(v-.45)*1.4)*(on?.2:.08)+(t-.5)*.07;if(b)m*=dy<0&&d>r1-1.5?1.45:.72;q=hx(cols[i],Math.max(.05,Math.floor(m*14)/14))}}
    D[y*N+x]=q}
  g.putImageData(im,0,0);WHC.set(key,c);return c}
function roseOpen(x0,y0){const g=roseGeom(),el=$('#rose'),R=g.R=Math.round(g.R/2)*2,r=rose={px:x0,py:y0,...g,vx:g.cx,vy:g.cy,cat:null,w:null,el,nodes:[],raf:0};
  const have=ROSE.cats.map(c=>roseList(c).length?1:0);r.have=have;const N=Math.ceil(R+8),W=N*2,Hh=Math.ceil(N*.8)*2;
  el.innerHTML=`<div class="rveil"></div><canvas class="rwin" width="${N}" height="${Hh/2}" style="left:${g.cx-W/2}px;top:${g.cy-R-8}px;width:${W}px;height:${Hh}px"></canvas><div class="rlabs"></div><div class="rnodes"></div><div class="rhub" style="left:${g.cx}px;top:${g.cy}px"><b></b><small></small></div><div class="rcard" hidden><div class="rh"><span class="ri"></span><div><b></b><em></em></div></div><p></p><dl></dl></div><i class="rptr"></i>`;
  const ri=(R*.27+R*.62)/2;el.querySelector('.rlabs').innerHTML=ROSE.cats.map((c,k)=>{const a=roseCatAngle(k)*Math.PI/180;return`<span style="left:${Math.round(g.cx+Math.cos(a)*ri)}px;top:${Math.round(g.cy+Math.sin(a)*ri)}px;--c:${CATCOL[c]}"${have[k]?'':' class="no"'}>${c==='Artillery'?'Arty':c}</span>`}).join('');
  r.win=el.querySelector('.rwin').getContext('2d');r.ptr=el.querySelector('.rptr');r.card=el.querySelector('.rcard');r.nd=el.querySelector('.rnodes');r.hub=el.querySelector('.rhub');r.labs=[...el.querySelectorAll('.rlabs span')];
  const CW=Math.min(300,innerWidth-24),top=r.land?Math.max(64,g.cy-R*.62):0,CH=r.land?0:Math.max(112,Math.min(166,g.cy-R-34-58));Object.assign(r.card.style,r.land?{left:Math.max(10,g.cx-R-34-Math.min(CW,250))+'px',top:top+'px',width:Math.min(CW,250)+'px'}:{left:(innerWidth-CW)/2+'px',top:Math.max(54,g.cy-R-34-CH)+'px',width:CW+'px',height:CH+'px'});
  // the title over the window while nothing is picked
  act('a',1);/* the clock stops, as it does in the arsenal */el.hidden=false;el.classList.remove('on');document.body.classList.add('rosing');wheelPane();wheelHub();requestAnimationFrame(()=>el.classList.add('on'));r.raf=requestAnimationFrame(wheelTick)}
function wheelPane(){const r=rose,k=r.cat?ROSE.cats.indexOf(r.cat):-1,a=wheelArt(r.R,k,r.have);r.win.clearRect(0,0,999,999);r.win.drawImage(a,0,0);r.labs.forEach((l,i)=>l.classList.toggle('on',i===k));
  r.nodes=[];r.nd.innerHTML='';if(!r.cat)return;const R=r.R,r3=R*.8275,list=roseList(r.cat),m=list.length;if(!m)return;const half=Math.asin(Math.min(1,(ROSE.node/2+3)/r3))*180/Math.PI,lo=ROSE.from+half,hi=ROSE.to-half,gap=Math.min((hi-lo)/Math.max(1,m-1),2*half+3),span=(m-1)*gap,mid=Math.max(lo+span/2,Math.min(hi-span/2,roseCatAngle(k)));
  let h='';list.forEach((w,i)=>{const a=m>1?mid-span/2+i*span/(m-1):mid,x=r.cx+r3*Math.cos(a*Math.PI/180),y=r.cy+r3*Math.sin(a*Math.PI/180),am=ammoOf(S.team,w),pv=w.kind==='votive'&&votiveOf(S.team),dis=(am<=0&&!pv)||(w.kind==='jet'&&S.usedJet);r.nodes.push({w,a,x,y,dis});h+=`<div class="rnode${dis?' dis':''}" style="left:${Math.round(x)}px;top:${Math.round(y)}px;--c:${CATCOL[w.cat]}">${icon(pv?'votive_primed':w.id)}${gtGems(w.id)}${!dis&&am!==Infinity?`<i>${pv?'!':am}</i>`:''}</div>`});r.nd.innerHTML=h;[...r.nd.children].forEach((e,i)=>r.nodes[i].e=e)}
function wheelHub(){const r=rose,w=r.w,b=r.hub.firstChild,s=r.hub.lastChild;r.hub.style.setProperty('--c',r.cat?CATCOL[r.cat]:'#e6e4de');b.textContent=w?(w.short||w.name):r.cat||'';s.textContent=w?'Let go':r.cat?(r.nodes.length?'Slide out':'Empty'):'Slide';
  r.nodes.forEach(n=>n.e.classList.toggle('on',n.w===w));clearTimeout(r.t);if(!w){r.card.hidden=true;return}
  const fill=()=>{if(rose!==r||r.w!==w)return;const c=r.card,am=ammoOf(S.team,w),pv=w.kind==='votive'&&votiveOf(S.team);c.style.setProperty('--c',CATCOL[w.cat]);c.querySelector('.ri').innerHTML=icon(pv?'votive_primed':w.id);c.querySelector('b').textContent=pv?'Detonate Votive':w.name;c.querySelector('em').textContent=am<=0&&!pv?'None left':w.cat+' · '+ammoTxt(w,am,pv);{const F=gtFitted(w.id),P=c.querySelector('p');P.replaceChildren(...F.length?F.slice(0,3).flatMap((M,i)=>{const b=document.createElement('b');b.className='mn';b.style.color=M.c;b.textContent=M.n;return[...(i?[document.createElement('br')]:[]),b,' '+M.sub]}):[w.desc])}c.querySelector('dl').innerHTML='';for(const[k,v]of arsStats(w).slice(0,2)){const d=document.createElement('div'),t=document.createElement('dt'),q=document.createElement('dd');t.textContent=k;q.textContent=v;d.append(t,q);c.querySelector('dl').append(d)}c.hidden=false};
  if(!r.card.hidden)fill();else r.t=setTimeout(fill,WHEEL.card)}
function wheelPick(){const r=rose,dx=r.vx-r.cx,dy=r.vy-r.cy,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI;let cat=r.cat,w=r.w;
  if(d<r.R*.22){cat=null;w=null}
  else if(d<r.R*.62){const c=roseCatAt(ang);if(c!==r.cat&&r.cat&&c){const k=ROSE.cats.indexOf(r.cat),step=(ROSE.to-ROSE.from)/ROSE.cats.length;if(Math.abs(roseNorm(ang-roseCatAngle(k)))>=step/2+WHEEL.still)cat=c}else cat=c;w=null}
  else{if(!cat){cat=roseCatAt(ang);w=null}else if(r.nodes.length){let best=null,bd=1e9,cur=null;for(const n of r.nodes){const e=Math.abs(roseNorm(ang-n.a));if(e<bd){bd=e;best=n}if(n.w===r.w)cur=n}
      // well past the end of this group's weapons: you mean the next group along
      if(bd>WHEEL.past){const c=roseCatAt(ang);if(c&&c!==cat){cat=c;w=null}else w=best.w}else w=cur&&best!==cur&&Math.abs(roseNorm(ang-cur.a))<bd+WHEEL.still?cur.w:best.w}}
  const nc=cat!==r.cat,nw=w!==r.w;if(!nc&&!nw)return;r.cat=cat;r.w=w;if(nc){wheelPane();if(!w&&d>=r.R*.62&&cat){r.w=undefined;wheelPick();return}}wheelHub();if(nw&&w&&navigator.vibrate&&!reduce)try{navigator.vibrate(4)}catch(_){}}
function roseMove(x,y){const r=rose;if(!r)return;r.vx+=(x-r.px)*WHEEL.gain;r.vy+=(y-r.py)*WHEEL.gain;r.px=x;r.py=y;
  const X=r.vx-r.cx,Y=r.vy-r.cy,d=Math.hypot(X,Y),M=r.R*.93;if(d>M){r.vx=r.cx+X/d*M;r.vy=r.cy+Y/d*M}if(r.vy>r.cy+r.R*.3)r.vy=r.cy+r.R*.3;wheelPick()}
function wheelTick(){const r=rose;if(!r)return;r.raf=requestAnimationFrame(wheelTick);r.ptr.style.transform=`translate(${Math.round(r.vx)}px,${Math.round(r.vy)}px)`}
function roseClose(arm){const r=rose;if(!r)return;clearTimeout(r.t);cancelAnimationFrame(r.raf);rose=null;act('a',0);r.el.classList.remove('on');document.body.classList.remove('rosing');setTimeout(()=>{if(!rose){r.el.hidden=true;r.el.innerHTML=''}},ROSE.fade);
  if(arm&&r.w){const n=r.nodes.find(q=>q.w===r.w);if(n&&!n.dis&&canPick()&&localTurn())act('w',r.w.id)}}
