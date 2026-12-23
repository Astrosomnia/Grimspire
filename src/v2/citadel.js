/* ==== THE CITADEL: the Spire on the title, and the city stacked up its sides ====
   One canvas, painted once: ten storeys of cathedral on top of each other, a crown, five lesser spires roped to it by bridges.
   Same art grid and helpers as front.js. gl = lit glass only, for the glow and the reflection. s.best (floors climbed) lights it from the bottom up. */
const CIT={HW:216,n:10,pan:17,crown:236};// half width; storeys; seconds for the opening shot to come down it
function ftCitadel(s){const n=CIT.n,HW=CIT.HW,hs=[],ws=[];let tot=0;for(let i=0;i<n;i++){const u=i/(n-1);ws.push(Math.round(76-50*Math.pow(u,.92)));hs.push(Math.round(110-38*u));tot+=hs[i]}
  const Hh=tot+CIT.crown+40,c=mk(HW*2,Hh),g=c.getContext('2d'),gc=mk(HW*2,Hh),e=gc.getContext('2d'),cx=HW,B=Hh,rnd=ftRnd(77),E=[g,e],G=V2.C;
  const GC=[[G.cobalt,G.cyan,G.amber],[G.ruby,G.amber,G.magenta],[G.amber,G.ruby,G.opal],[G.cobalt,G.violet,G.opal],[G.magenta,G.ruby,G.amber],[G.cyan,G.cobalt,G.opal],[G.amber,G.magenta,G.opal],[G.violet,G.cobalt,G.cyan],[G.ruby,G.magenta,G.amber],[G.opal,G.cyan,G.magenta]];
  const Y=[];{let y=B;for(let i=0;i<n;i++){Y.push(y);y-=hs[i]}Y.push(y)}const top=Y[n];
  const litUp=y=>(s.best>=1+Math.floor((B-y)/tot*3.99))?1:.5;
  // a neon line let into the stone: a dark slot, the light, and it goes on the glow layer too
  const neon=(x,y0,y1,col,w=1)=>{ftR(g,FTC.o,x-1,y0-1,w+2,y1-y0+2);for(const q of E){ftR(q,ftMix(col,'#ffffff',.35),x,y0,w,y1-y0)}};
  const wall=(x,y0,w,h,f)=>{ftR(g,FTC.o,x-1,y0,w+2,h);ftR(g,f||FTC.a,x,y0,w,h);ftR(g,FTC.b,x,y0,Math.round(w*.56),h);ftBlocks(g,x+3,y0,w-6,h,rnd,FTC.o)};
  // ---- the lesser spires, back ones first. x from the middle, foot, storeys of [width, height]
  const sat=(dx,foot,L,cols,back)=>{let y=foot;const X=cx+dx,tone=back?'#0a1020':FTC.a;L.forEach(([w,h],k)=>{const x=Math.round(X-w/2),y0=y-h;wall(x,y0,w,h,tone);
      ftPier(g,x,y0-3,y,5,[y0+Math.round(h*.5)]);ftPier(g,x+w,y0-3,y,5,[y0+Math.round(h*.5)]);ftPin(g,x,y0-3,4,16);ftPin(g,x+w,y0-3,4,16);ftParapet(g,x-1,y0-4,w+2,7);
      const m=Math.max(1,Math.floor((w-10)/8));for(let r=0;r<Math.floor((h-16)/26);r++)for(let i=0;i<m;i++){if(rnd()<.2)continue;const gx=Math.round(x+w/2+(i-(m-1)/2)*8-1);ftGlass(g,E,gx,y0+12+r*26,3,14,cols[(r+i+k)%cols.length],rnd()<.15?.25:.8*litUp(y0))}
      ftCourse(g,x,y0+Math.round(h*.5),w);y=y0});
    const w=L[L.length-1][0],h=Math.round(w*2.9);for(let r=0;r<h;r++){const hw=Math.max(.5,w/2*Math.pow(r/h,1.1));ftR(g,FTC.o,X-hw-1,y-h+r,hw*2+2,1);ftR(g,tone,X-hw,y-h+r,hw*2,1);ftR(g,FTC.d,X-hw,y-h+r,Math.max(1,hw*.4),1);if(r%9===5&&hw>1.5){ftR(g,FTC.c,X-hw-2,y-h+r,2,1);ftR(g,FTC.c,X+hw,y-h+r,2,1)}}
    ftR(g,FTC.r,X,y-h-9,1,10);ftR(g,FTC.r,X-2,y-h-6,5,1);neon(X,y-Math.round(h*.55),y-7,cols[0]);return y};
  sat(-152,B,[[40,190],[33,150],[25,130],[17,96]],[G.magenta,G.amber],1);sat(160,B,[[42,230],[34,170],[25,140],[16,110]],[G.cobalt,G.cyan],1);
  sat(-94,B,[[44,300],[36,230],[27,160],[19,120]],[G.cyan,G.opal],1);sat(98,B,[[42,340],[34,240],[25,150],[17,106]],[G.amber,G.magenta],1);
  // outer piers standing in the water, and the flying buttresses that lean on them
  for(const sd of[-1,1]){const X=cx+sd*125,X2=cx+sd*101,wreck=sd>0;
    ftFlyer(g,cx+sd*60,B-196,X2,B-150,6);ftFlyer(g,cx+sd*70,B-120,X2,B-96,4);if(!wreck){ftFlyer(g,cx+sd*105,B-104,X,B-78,5);ftFlyer(g,cx+sd*105,B-55,X,B-37,4)}
    ftPier(g,X2,B-154,B,11,[B-116,B-72,B-31]);ftPin(g,X2,B-153,9,36);
    if(wreck){ftFlyer(g,cx+sd*105,B-104,cx+sd*114,B-94,5);ftPier(g,X,B-58,B,14,[B-27]);for(const[a,b,w]of[[-8,-62,3],[-5,-67,5],[0,-63,4],[4,-60,4]])ftR(g,FTC.b,X+a,B+b,w,8);ftR(g,FTC.r,X-5,B-67,4,1)}
    else{ftPier(g,X,B-80,B,13,[B-53,B-25]);ftPin(g,X,B-79,11,38);ftGlass(g,E,X-1,B-46,3,13,G.cobalt,.8)}
    ftGlass(g,E,X2-1,B-106,3,13,G.ruby,.75);ftGlass(g,E,X2-1,B-60,3,13,G.cobalt,.7)}
  // the nearer pair, stood on the shoulders of the first storeys
  sat(-184,B,[[34,120],[27,104],[19,86]],[G.amber,G.ruby],0);sat(186,B,[[32,96],[25,120],[18,90]],[G.cyan,G.violet],0);
  // bridges: a deck on arches, slung between a storey and a spire
  const bridge=(x0,x1,y,th=9)=>{const a=Math.min(x0,x1),w=Math.abs(x1-x0),k=Math.max(1,Math.round(w/22));ftR(g,FTC.o,a-1,y-1,w+2,th+13);ftR(g,FTC.b,a,y,w,th+11);ftR(g,FTC.r,a,y,w,1);ftR(g,FTC.d,a,y+1,w,2);g.save();g.globalCompositeOperation='destination-out';for(let i=0;i<k;i++)ftLan(g,'#000',Math.round(a+i*w/k+2),y+6,Math.round(w/k)-4,th+12);g.restore();ftParapet(g,a,y-6,w,7);for(let x=a+6;x<a+w-3;x+=14){for(const q of E)ftR(q,'#ffb21e',x,y-8,1,2);ftR(g,FTC.o,x,y-6,1,5)}};
  bridge(cx-168,cx-ws[2]+2,Y[2]-30);bridge(cx+ws[2]-2,cx+176,Y[2]-58);bridge(cx-140,cx-ws[4]+2,Y[4]-40,7);bridge(cx+ws[4]-2,cx+149,Y[4]-14,7);bridge(cx-83,cx-ws[7]+2,Y[7]-20,5);bridge(cx+ws[7]-2,cx+88,Y[7]-50,5);
  // ---- the great tower, top down so each parapet stands in front of the wall behind it
  for(let i=n-1;i>=0;i--){const y0=Y[i+1],y1=Y[i],hw=ws[i],h=y1-y0,C=GC[i],lit=litUp((y0+y1)/2),cb=Math.round(hw*.39),pw=Math.round(4+hw/26),cw=pw+3,hall=i%4===2,ring=i===5;
    wall(cx-hw,y0,hw*2,h);
    if(hall){// a hall of tall lights, wall to wall
      const lw=hw>45?7:5,m=Math.floor((hw*2-cw*2-6)/(lw+6));for(let k=0;k<m;k++){const x=Math.round(cx+(k-(m-1)/2)*(lw+6)-lw/2),t=Math.abs(k-(m-1)/2);ftGlass(g,E,x,y0+12+Math.round(t*1.6),lw,h-34-Math.round(t*1.6),C[(k+9)%2],.95*lit)}ftCourse(g,cx-hw,y1-14,hw*2)}
    else{const in0=cb+3+Math.ceil(pw/2)+2,in1=hw-Math.ceil(cw/2)-2,bw=in1-in0,lw=i<2?4:3,ln=Math.max(1,Math.floor((bw+2)/(lw+4)));
      for(const sd of[-1,1]){if(bw>5)for(let k=0;k<ln;k++){const x=Math.round(cx+sd*(in0+(k+.5)*bw/ln)-lw/2),dark=rnd()<.16;ftGlass(g,E,x,y0+16,lw,Math.round(h*.27),C[0],dark?0:.95*lit);ftGlass(g,E,x,y0+Math.round(h*.55),lw,Math.round(h*.25),C[i===0?1:0],rnd()<.2?0:.7*lit)}
        const a=sd<0?cx-in1-1:cx+in0-1;if(bw>3){ftCourse(g,a,y0+Math.round(h*.45),bw+2);ftCourse(g,a,y1-Math.round(h*.13),bw+2)}}}
    ftParapet(g,cx-hw+4,y0-4,hw*2-8,8);
    // the middle bay
    if(!hall){const R=Math.round(hw*.235),ry=y0+Math.round(14+R*1.12);ftR(g,FTC.o,cx-cb-1,y0+2,cb*2+2,h-2);ftR(g,FTC.b,cx-cb,y0+4,cb*2,h-4);const gh=Math.round(10+hw*.22);
      ftGable(g,cx,y0-Math.round(8+hw*.125),cb*2,gh,FTC.b);ftR(g,FTC.c,cx-cb+3,y0+14,2,h-20);ftR(g,FTC.a,cx+cb-5,y0+14,2,h-20);ftGlass(g,E,cx-1,y0-4,3,i<3?8:5,C[2],.9);
      if(ring){// a saint's halo let into the wall, lit from behind
        for(const q of E)for(let y=-R-3;y<=R+3;y++)for(let x=-R-3;x<=R+3;x++){const d=Math.hypot(x,y);if((d<R+2&&d>R-1.4)||(Math.abs(x)<1&&Math.abs(y)<R+5)||(Math.abs(y)<1&&d<R+4&&d>R*.4)||(d<R*.4&&d>R*.4-1.6))ftR(q,'#ff6aa8',cx+x,ry+y+3,1,1)}}
      else ftRose(g,E,cx,ry,R,C,lit,i<3?8:6);
      const dy=ry+R+7;if(i===0){const dw=24;for(let k=3;k>0;k--)ftLan(g,[0,FTC.e,FTC.a,FTC.c][k],cx-dw/2-k*2,dy-k*2+4,dw+k*4,y1-dy+k*2);ftLan(g,FTC.o,cx-dw/2-1,dy+3,dw+2,y1-dy);
        const dk=mk(dw,y1-dy-4),q=dk.getContext('2d');ftLan(q,'#7a3016',0,0,dw,dk.height);q.globalCompositeOperation='source-atop';ftR(q,'#c95f1c',3,13,dw-6,99);ftR(q,G.amber,6,21,dw-12,99);ftR(q,'#ffe2a0',9,31,dw-18,99);
        ftR(q,FTC.o,dw/2-1,0,2,99);for(let r=11;r<dk.height;r+=9)ftR(q,FTC.o,0,r,dw,1);g.drawImage(dk,cx-dw/2,dy+4);e.drawImage(dk,cx-dw/2,dy+4)}
      else{const w=Math.max(2,Math.round(hw/13)),gap=w+4;for(let k=0;k<3;k++)ftGlass(g,E,Math.round(cx+(k-1)*gap-w/2),dy+(k===1?0:4)+(ring?4:0),w,Math.max(5,y1-dy-8-(k===1?0:4)-(ring?4:0)),C[k===1?0:1],(k===1?1:.85)*lit)}
      for(const sd of[-1,1]){ftPier(g,cx+sd*(cb+3),y0-2,y1,pw,[y0+Math.round(h*.45),y1-Math.round(h*.13)]);ftPin(g,cx+sd*(cb+3),y0-2,pw-1,Math.round(11+hw*.2))}}
    for(const sd of[-1,1]){ftPier(g,cx+sd*hw,y0-4,y1,cw,[y0+Math.round(h*.3),y0+Math.round(h*.64)]);if(i===1&&sd>0){ftR(g,FTC.b,cx+hw-4,y0-9,4,6);ftR(g,FTC.b,cx+hw,y0-7,4,4)}else ftPin(g,cx+sd*hw,y0-4,cw-1,Math.round(15+hw*.25));
      if(i%3===1)neon(cx+sd*(hw-1),y0+Math.round(h*.36),y0+Math.round(h*.6),i%2?G.magenta:G.cyan)}
    // banners down the face of the taller storeys
    if(i===3||i===6)for(const sd of[-1,1]){const w=i===3?9:7,x=Math.round(cx+sd*(cb+(hw-cb)/2)-w/2),L=Math.round(h*.62);ftR(g,FTC.o,x-1,y0+8,w+2,L+2);for(let r=0;r<L;r++){const f=r>L-6?Math.abs((x+3)-(x+w/2)|0):0;ftR(g,r%14<1?'#5d0f2a':'#8a1c40',x,y0+9+r,w,1)}ftR(g,'#c4346a',x,y0+9,1,L);ftR(g,'#e6b0c0',x+(w>>1),y0+15,1,L-14);ftR(g,'#e6b0c0',x+2,y0+19,w-4,1)}}
  // ---- the crown: a broach spire with a ring round it and a line of light up the middle, out into the sky
  {const y1=top,y0=top-CIT.crown+26,w0=ws[n-1]-5;for(let r=0;r<y1-y0;r++){const u=r/(y1-y0),hw=Math.max(1,Math.round(w0*Math.pow(u,1.18)));ftR(g,FTC.o,cx-hw-1,y0+r,hw*2+2,1);ftR(g,FTC.a,cx-hw,y0+r,hw*2,1);ftR(g,FTC.d,cx-hw,y0+r,Math.max(1,hw*.3|0),1);ftR(g,FTC.b,cx-hw*.2|0,y0+r,Math.max(1,hw*.35|0),1);if(r%11===6&&hw>2){ftR(g,FTC.d,cx-hw-3,y0+r-1,3,2);ftR(g,FTC.c,cx+hw,y0+r-1,3,2)}}
    for(const[a,h]of[[.94,18],[.8,15],[.67,12]]){const y=Math.round(y0+(y1-y0)*a);ftGlass(g,E,cx-5,y-h,3,h,G.opal,.9);ftGlass(g,E,cx+3,y-h,3,h,G.opal,.9)}
    neon(cx-1,y0+16,y1-8,G.magenta,2);const ry=Math.round(y0+(y1-y0)*.42);for(const q of E)for(let y=-17;y<=17;y++)for(let x=-17;x<=17;x++){const d=Math.hypot(x,y);if((d<15.4&&d>12.8)||(Math.abs(y)<1&&d>12&&d<18)||(Math.abs(Math.abs(x)-Math.abs(y))<1&&d>14&&d<17.5))ftR(q,q===g&&d<13.6?'#ffc0da':'#ff4f97',cx+x,ry+y,1,1)}
    ftR(g,FTC.r,cx-1,y0-20,2,22);ftR(g,FTC.r,cx-5,y0-13,10,2)}
  for(const[x0,y0,x1,y1,s2]of[[cx-ws[1],Y[2]-4,cx-101,B-182,15],[cx+ws[1],Y[2]+4,cx+101,B-182,19]])for(let k=0;k<=40;k++){const u=k/40,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(u*3.14159)*s2;ftR(g,k%2?FTC.o:FTC.c,x,y,k%2?1:2,1)}
  // light: moon on the left edges, magenta on the right, cyan up off the water in steps
  const d=g.getImageData(0,0,HW*2,Hh),p=d.data,W=HW*2,rim=v2rgb('#a9b3d8'),rim2=v2rgb('#5b698f'),cy=v2rgb('#1f8fa8'),mg=v2rgb('#8a2a5c');
  for(let y=0;y<Hh;y++){const up=B-y,k=up<96?Math.round((1-up/96)*7)/7*.36:0,hz=Math.min(.34,Math.max(0,(up-420)/2600));let on=0;for(let x=0;x<W;x++){const i=(y*W+x)*4,a=p[i+3]>0;
      if(a){const l=p[i]+p[i+1]+p[i+2];if(k&&l<230&&l>45){p[i]+=(cy[0]-p[i])*k*.8;p[i+1]+=(cy[1]-p[i+1])*k*.8;p[i+2]+=(cy[2]-p[i+2])*k*.8}else if(hz&&l<230){p[i]+=(52-p[i])*hz;p[i+1]+=(40-p[i+1])*hz;p[i+2]+=(84-p[i+2])*hz}/* the higher it goes the more sky is in front of it */}
      if(a&&!on)for(let q=0;q<2;q++){const j=i+q*4;if(p[j+3]){const z=q?rim2:rim;p[j]=z[0];p[j+1]=z[1];p[j+2]=z[2]}}
      if(!a&&on){const j=i-4;p[j]=mg[0]*.55;p[j+1]=mg[1]*.6;p[j+2]=mg[2]*.75}on=a}}
  g.putImageData(d,0,0);return{c,gl:gc,cx:HW,B:Hh,top:Hh-tot-CIT.crown+26}}
