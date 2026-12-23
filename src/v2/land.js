/* ==== THE LAND: composed rock maps ====
   Three of the rock layouts used to be a few sine waves with small things scattered over them: the same loaf of rock every time, islands and
   planks that nothing held up, and the water so far down you never saw a reflection. Now each is a picture with one thing to look at:
     spires  -> the Crag:   one mountain in terraces, something big on top, and a stack cut off from it by a channel with a bridge over
     islands -> the Stacks: rock standing out of high water, close enough to jump or bridge
     canyon  -> the Gorge:  two cliffs, ledges down the inside, one great span across, and sometimes a hand reaching up between them
   Nothing floats. The Ruins are as they were. All of it is sim: it comes from the map's own seed.
   To go back: LAND.on=false, or #oldland in the address to look at the old way. */
var LAND={on:!/(^#|&)oldland\b/.test(location.hash),sump:{spires:762,islands:648,canyon:762}};
function landWant(L){return!!(LAND&&LAND.on&&LAND.sump[L])}
function landPlan(L){const r=(a,b)=>a+Math.random()*(b-a),k=clamp(W/1500,.7,1.25),sm=LAND.sump[L],P=[],T=[],SP=[],WA=[];let F=null;
  // P: the ground line as knots. go: walk to x at this height (gently uneven). cliff: a steep step, leaning a little
  let x=0,y=H+30;const at=(X,Y)=>{x=X;y=Y;P.push([X,Y])},go=(d,s=0)=>{const n=Math.max(1,Math.round(d/34)),x0=x,y0=y;for(let i=1;i<=n;i++)at(x0+d*i/n,y0+s*i/n+(i<n?r(-5,5):0))},cliff=Y=>{const h=Math.abs(Y-y),w=r(7,13)+Math.min(14,h*.08);at(x+w*.45,y+(Y-y)*r(.42,.6));at(x+w*.55,Y)},
    // out of or into the water at the end of the land: a low shelf, sometimes
    rise=top=>{at(x,sm+60);if(Math.random()<.7){cliff(sm-r(16,34));go(r(26,54));}while(y-top>150){cliff(y-r(62,104));go(r(30,64)*k)}cliff(top)},
    fall=()=>{while(sm-y>150){cliff(y+r(62,104));go(r(30,64)*k)}if(Math.random()<.7&&sm-y>60){cliff(sm-r(16,34));go(r(26,54))}cliff(sm+60)},
    sea=w=>{WA.push([x,x+w]);cliff(H+30);at(x+w,H+30)};
  if(L==='spires'){const top=r(352,402),pw=r(330,400)*Math.max(.86,k),n0=Math.round(r(1,2.4)*k),n1=Math.round(r(1,2)*k),ch=W>=1200;
    at(0,H+30);at(r(34,58),H+30);const y1=top+n0*62+r(10,40);rise(Math.min(sm-90,y1));
    for(let i=0;i<n0;i++){const w=r(96,150)*k,a=x;go(w,r(-10,8));T.push([a,x,y]);cliff(Math.max(top+20,y-r(48,72)))}
    if(y>top+8)cliff(top);{const a=x;go(pw,r(-6,6));F=[a,x,y]}
    for(let i=0;i<n1;i++){cliff(y+r(52,84));const w=r(100,150)*k,a=x;go(w,r(-6,12));T.push([a,x,y])}
    if(ch){const a=x,ya=y,w=r(120,170);sea(w);const yb=Math.min(sm-110,ya+r(-50,40));cliff(yb);SP.push([a-14,x+10,Math.max(ya,yb)-r(2,10)]);const b=x;go(Math.max(120,Math.min(r(170,250),W-x-150)),r(-6,6));T.push([b,x,y,1])}
    fall()}
  else if(L==='islands'){const wf=r(330,384)*(W<1200?.84:1),gap=W<1200?60:r(60,84),n=1+Math.max(W<1200?2:3,Math.round((W-80-wf)/254)),f=1+(Math.random()*(n-2)|0),open=1+(Math.random()*(n-1)|0),ow=(W-80-wf-gap*(n-1))/(n-1);
    at(0,H+30);at(40,H+30);let ya=0,xa=0;for(let i=0;i<n;i++){const w=i===f?wf:ow*r(.86,1.12),t=i===f?r(404,440):Math.abs(i-f)%2?r(462,528):r(376,462);if(i)x=P[P.length-1][0];
      const ledL=Math.random()<.55,ledR=Math.random()<.55,lw=r(20,34);at(x,sm+60);if(ledL){cliff(Math.min(sm-20,t+r(52,96)));go(lw)}cliff(t);const a=x;go(Math.max(80,w-(ledL?lw+14:0)-(ledR?lw+14:0)-26),r(-8,8));if(i===f)F=[a,x,y];else T.push([a,x,y,1]);
      if(i&&i!==open)SP.push([xa-10,a+(t<ya-30?-2:10),Math.max(ya,t)-4]);/* one gap stays open; a bridge that meets a taller stack runs into its side */xa=x;ya=y;if(ledR){cliff(Math.min(sm-20,y+r(52,96)));go(lw)}if(i<n-1)sea(gap)}
    cliff(sm+60);
    // the steps in and out of the water take room too: draw it all in to fit
    {const k0=(W-80)/Math.max(200,x-40),q=v=>40+(v-40)*k0;for(const p of P)if(p[0]>40)p[0]=q(p[0]);for(const l of[T,SP,WA,[F]])for(const o of l){o[0]=q(o[0]);o[1]=q(o[1])}x=q(x)}}
  else{const g=clamp(r(250,340)*k,200,400),a=Math.random()<.5,c=(a?r(.52,.62):r(.38,.48))*W,hi=r(340,384),lo=r(430,490),yl=a?hi:lo,yr=a?lo:hi;
    at(0,H+30);at(r(34,58),H+30);if(W<1200&&a)rise(yl);else{rise(yl+r(40,96));const b=x;go(Math.max(60,(c-g/2-x)*r(.26,.4)),r(-6,6));T.push([b,x,y])}cliff(yl);{const b=x;go(c-g/2-x,r(-6,6));if(a)F=[b,x,y];else T.push([b,x,y,1])}
    // ledges down each side, for as long as there's still a proper drop between them
    const el=x,er=c+g/2,inn=[];let xx=er,yy=yr;for(let i=0;i<4;i++){const d=r(76,124),w=r(28,46);if(xx-x-w<128)break;if(i%2===0){if(y+d>sm-36)continue;cliff(y+d);go(w)}else{if(yy+d>sm-36)continue;inn.push([xx-13,yy+d],[xx-13-w,yy+d+r(-3,3)]);yy+=d;xx-=13+w}}
    WA.push([x+16,xx-16]);cliff(H+30);at(xx-14,H+30);
    for(let i=inn.length-1;i>=0;i-=2){at(inn[i][0],inn[i][1]);at(inn[i-1][0],inn[i-1][1])}at(er,yr);const b=x;go((W-70-er)*(W<1200?.78:r(.55,.72)),r(-6,6));if(!a)F=[b,x,y];else T.push([b,x,y,1]);
    cliff(Math.min(sm-100,y+r(40,96)));{const b2=x;go(Math.max(60,W-x-r(120,170)),r(-4,10));T.push([b2,x,y])}SP.push([el-12,er+12,Math.max(yl,yr)-r(0,8),1]);fall()}
  at(Math.max(x,W+4),H+30);
  // turn it round half the time
  if(Math.random()<.5){for(const p of P)p[0]=W-p[0];P.reverse();const f=q=>[W-q[1],W-q[0],...q.slice(2)];for(const l of[T,SP,WA])for(let i=0;i<l.length;i++)l[i]=f(l[i]);F=F&&f(F)}
  // where towers go: the widest shoulders first, and always one on the far side of the water
  const tw=T.filter(t=>t[1]-t[0]>84).sort((p,q)=>(q[3]||0)-(p[3]||0)||(q[1]-q[0])-(p[1]-p[0])),want=clamp(Math.round((L==='islands'?3:2.6)*k),2,4),towers=tw.slice(0,want).map(t=>{const m=(t[0]+t[1])/2,o=(t[1]-t[0]-TWK)/2-8;return Math.round(m+r(-1,1)*Math.max(0,o))});
  return{L,sump:sm,P,focal:F,shelves:T,spans:SP,water:WA,towers}}
const TWK=60;// about how wide a kit tower stands
function landFill(p,hs){const P=p.P;let j=0;const ph=Math.random()*9,q=Math.random()*9;for(let x=0;x<=W;x++){while(j<P.length-2&&P[j+1][0]<x)j++;const a=P[j],b=P[j+1],d=b[0]-a[0],t=d>0?clamp((x-a[0])/d,0,1):1;hs[x]=a[1]+(b[1]-a[1])*t+Math.sin(x*.21+ph)*1.3+Math.sin(x*.093+q)*2}}
/* no cliff is a ruled line: every steep face is bitten back a slab at a time, and here and there a slab is left sticking out to stand on */
function landRough(g,p){const r=(a,b)=>a+Math.random()*(b-a),P=p.P;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],h=Math.abs(b[1]-a[1]),w=b[0]-a[0];if(h<26||w<=0||w>h*.8)continue;const dir=b[1]>a[1]?1:-1,y0=Math.min(a[1],b[1])+8,y1=Math.min(H,Math.max(a[1],b[1]));let y=y0,d=r(0,6);
    while(y<y1){const s=r(9,21),t=(y+s/2-a[1])/(b[1]-a[1]),x=a[0]+w*t;d=clamp(d+r(-7,7),-9,13);const e=Math.min(y1,y+s);if(d>1.5){g.globalCompositeOperation='destination-out';g.fillRect(Math.round(dir>0?x-d:x-14),Math.round(y),Math.round(d+14),Math.round(e-y));g.globalCompositeOperation='source-over'}else if(d<-1.5&&y>y0+10)g.fillRect(Math.round(dir>0?x-12:x+d),Math.round(y),Math.round(12-d),Math.round(e-y));y=e}}}
/* a cave with a floor you can stand on, not an oval */
function landCave(g,x,y,a,b){const r=(p,q)=>p+Math.random()*(q-p),n=15,q=[];for(let i=0;i<n;i++){const t=i/n*6.28318,k=r(.8,1.12);q.push([x+Math.cos(t)*a*k,y+Math.min(Math.sin(t)*b*k,b*.5+r(-2,2))])}g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}
