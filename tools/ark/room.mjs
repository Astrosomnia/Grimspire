/* the Ark's room, built with pixel.mjs's things. Back to front. Numbers are in its own pixels (two of the picture's) */
import{fs,raNew,raLight,v2h,v2rgb,RABAY,W,H,MASK as MASK0,DECK,SHELF,CX,TINT,M,things,OUT}from'./pixel.mjs';
/* shadow behind a full corner, with no edge to it. (1 Jan, Jarred: "a square shadow from the first stage until the last ... like a cel in animation") k: how dark in the middle; it gives out over f */
const gloom=(R,x,y,w,h,k,f=44)=>R.dark(x-f,y-f,w+2*f,h+2*f,(i,j)=>{const d=Math.hypot(Math.max(0,f-i,i-(w+f)),Math.max(0,f-j,j-(h+f)))/f,u=Math.max(0,1-d),q=u*u*(3-2*u);return 1-(1-k)*q});
const COLD=[.74,.84,1.06],WARM=[1,.66,.34],PALE=[1,.95,.86],rn=(a,b=0,c=0)=>v2h(a|0,b|0,c|0);
const GUN=[['.................777.................7....','.wwww...ooo.8888888888888.wwwww.......7...','WWWWWWWW55557777777777777WWWWWWW8888888888','wwwwwwww66666666666666666555555555555555..','wwwwww..55o555555.55...444................','www......o44.o44....444...................','..........4....44....44...................'],
  ['..............66666666666666666..........7','.......ooo.7777777777777777777777777777777','...66666666666666666666666555555555555555.','.5555555555555555555.4444444444...........','5555555..55o55............................','4444......5..5............................'],
  ['..........777777777777....................','..........66666666666.....................','............5....5......................7.','.......ooo7777777777777777WWWWWWW888888888','WWWWWWWWWW6666666666666666wwwwwww55555....','wwwwwwwwwwwo55555555..55..................','wwwwww...55.....444.......................','www.......5.....444.......................']];
const WOODY={m:{w:['hide',.34],W:['hide',.52]}};
const SPAN=['8..8.','8..8.','88.8.','.888.','.77..','.77..','.77..','.77..','.77..','.77..','.77..','.77..','.77..','.77..','.77..','.77..','.888.','88.8.','8..8.'];
const SKULL=['....77777....','..777888877..','.77888888877.','.78888888887.','.78888888887.','.7oo888oo887.','.ooo888ooo77.','.7oo8o8oo877.','..788o88877..','...7777777...','...7o7o7o7...','...6o6o6o6...','....66666....'];
const HAND=['....8.8......','..8.8.8......','..8.8.8.8....','..8.8.8.8....','..8.8.8.8....','..8.8.8.8..8.','..8.8.8.8.88.','..8888888.8..','..888888888..','..88888888...','...888888....','...88888.....','...88888.....','...77777.....','..7777777....','..5555555....'];
const CHERUB=['..................o88o..................','...............ooo8888ooo...............','.............oo9999888877oo.............','............o999998888887776............','ooo........o9999988888888776o........ooo','o887oo....o99999888888888776.o....oo788o','.o88877ooo.o9999888888887766o.ooo77888o.','.o7777766677oooooooooooooooo77666677777o','..oo666655556o7777777777776o65555666oo..','....oo5555oo.7aaa777777aaa77.oo5555oo...','......oooo..o7aaaa7777aaaa76o..oooo.....','............o7aaaa7777aaaa76o...........','............o77aa777777aa766o...........','.............o777776677776 o............','.............o677aa77aa766o.............','..............o66aaaaaa66o..............','...............oo666666oo...............','.................oooooo.................'];

/* the hatch: a pointed opening and its stone, all struck from the same two curves, so every line of it runs alongside every other. (1 Jan, Jarred: "fix this doorway so that the opening follows one of the edges. And also
   fix the rivets so they make sense alongside it") D(x,y): how far outside the opening, how far round it, and which way is out. at(d,s): the other way about, for the left-hand side */
const HATCH=(()=>{const cx=845,top=254,a=48,rise=92,rr=(a*a+rise*rise)/(2*a),c=rr-a,sy=top+rise;return{cx,top,rr,c,D:(x,y)=>{const u=Math.abs(x+.5-cx),v=y+.5-sy,m=x+.5<cx?-1:1;if(v>=0)return[u-a,-v,m,0];const q=Math.hypot(u+c,v);return[q-rr,rr*Math.atan2(-v,u+c),m*(u+c)/q,v/q]},
  at:(d,s)=>s<0?[a+d,sy-s]:[(rr+d)*Math.cos(s/rr)-c,sy-(rr+d)*Math.sin(s/rr)]}})();
export function room(F,layer='all'){
  const R=raNew(W,H),flames=[],L=[],A=things(R,flames,L),of=A.of,/* how far each corner's got: 1 to 4, and a bare name is all of it (2 Jan, Jarred: "build up slowly ... just the book on the plinth. And then more goods, more candles") */LV=k=>{for(const f of F)if(f===k)return 4;else if(f.startsWith(k+'.'))return +f.slice(k.length+1);return 0},S=LV('smith'),G=LV('glazier'),T=LV('stores'),Q=LV('reliquary'),both=f=>{f(0);R.mir=W-1;f(1);R.mir=0};
  // ---- the hull: dark brick, and nothing at all high up
  R.wall(0,0,W,H,.30,{cw:17,ch:8,s:4});R.n++;for(let y=0;y<SHELF;y++)for(let x=0;x<W;x++){const i=y*W+x,d=Math.min(x,W-1-x),v=Math.max(0,Math.min(1,(y-(70+20*rn(x>>4,2)))/70));R.a[i]*=.12+.88*v*(.55+.45*rn(x>>3,y>>3,6))}
  both(()=>{A.rib(600,300,553,577,0,DECK,.40,{s:15,bolt:3,id:3});A.rib(577.5,292,322,327,0,250,.3,{s:30,id:5});A.rib(577.5,292,331,357,0,DECK,.46,{s:15,two:1,bolt:4,id:7});A.rib(577.5,292,368,380,0,SHELF+30,.34,{s:13,id:9});
    // the plates that hold them
    R.n++;of('iron',()=>{const X=277,Y=136,c=Math.cos(.52),s=Math.sin(.52);for(let v=-15;v<=15;v++)for(let u=-17;u<=17;u++)for(const o of[0,.5]){const x=Math.round(X+(u+o)*c-v*s),y=Math.round(Y+(u+o)*s+v*c),e=u<-15||v<-13?1:u>15||v>13?-1:0;R.put(x,y,.5*(.9+.2*rn(x,y,3))*(e>0?1.5:e<0?.55:1),0,e*-.5)}for(const[a,b]of[[-11,-9],[11,-9],[-11,9],[11,9]])A.ball(X+a*c-b*s,Y+a*s+b*c,2.6)})});
  // ---- the stone under the window, and the wet in front of it
  R.wall(322,350,243,40,.36,{cw:13,ch:6,s:12});R.dark(322,350,243,8,(i,j)=>.3+.08*j);R.floor(0,386,W,8,.5,CX,{wet:.55});R.wetY=386;
  // cables slung along the top, and the pipe down to the range
  both(()=>{for(const[a,b,s,w]of[[14,136,76,4],[26,184,62,3],[64,184,36,3]])A.curve(t=>[a+(b-a)*t,-4+Math.sin(t*Math.PI)*s],w,.34,'iron',{st:.02})});
  A.tube([[106,0],[106,50]],8,.5,'iron',{band:0});A.tube([[106,52],[98,58],[66,58]],8,.5);A.tube([[64,58],[57,66],[57,120]],8,.5);A.tube([[56,122],[48,128],[24,128]],8,.5);A.tube([[22,128],[14,134],[14,142]],8,.5);for(const[x,y,w,h]of[[100,20,13,5],[74,52,5,13],[51,80,13,5],[51,104,13,5],[34,122,5,13]])A.flange(x,y,w,h);
  both(()=>{/* chains either side of the window */A.chain(245,196,DECK-196-120,.4);of('iron',()=>{R.box(238,192,15,13,.5,{b:2});A.rivet(244,197)})});

  // ---- the range
  R.n++;gloom(R,-60,158,222,80,.5,50);
  of('oak',()=>{R.box(0,147,54,91,.3,{b:1});R.n++;for(let x=6;x<52;x+=7)for(let y=149;y<238;y++)R.put(x,y,.06)});
  R.n++;for(let y=-17;y<=17;y++)for(let x=-17;x<=17;x++){const d=Math.hypot(x,y);if(d<16.5&&d>11.5||d<7.5&&d>3){if(rn(x+40,y+40,2)>.07)R.put(29+x,175+y,(x+40)%7===0?.3:.86,0,0)}}
  of('iron',()=>{R.box(47,198,3,18,.6,{b:1});A.rivet(48,195);A.rivet(48,217);R.box(0,229,54,9,.34,{b:1});for(let x=5;x<52;x+=12)A.rivet(x,233)});
  // down the range: lamps running away, three targets
  R.n++;{const x0=54,x1=92,y0=148,y1=238,vx=48,vy=203;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const fl=y>215+(x-x0)*.28,wl=y>173+(x-x0)*-.9+14;let v=fl?.5+.16*((x+y*2)%9<1?-1:.3):wl?.34+.1*((x%5===0)?-1.4:.3)-(y-180)*.0006:.15+.05*((x+y)%11===0?-1:.4);v*=.72+.5*(x-x0)/(x1-x0)*.5+.25;R.glow(x,y,1,1,[v*.86,v*.93,v*1.06])}
    for(const[a,b,c]of[[150,1,7],[162,.8,6],[173,.62,5],[183,.45,3],[191,.3,2]])for(const[o,q]of[[12,1],[27,.9]]){const X=54+o*b+(1-b)*2,l=c;for(let i=0;i<l+4;i++)R.glow(X+i,a-i*.55+(o>20?10*b:0),1,o>20?1:2,[1,1,1])}
    for(const x of[60,72,83]){for(let y=187;y<196;y++)R.glow(x+3,y,1,1,'#2a3040');R.glow(x,196,8,13,'#d8d6ce');for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++){const d=Math.hypot(i,j*.8);if(d<3.4&&d>2.2||d<1)R.glow(x+4+i,202+j,1,1,'#23283a')}}}
  of('iron',()=>{R.box(51,147,4,91,.66,{b:1});R.box(91,147,3,91,.66,{b:1});R.box(94,147,10,91,.34,{b:1});R.box(103,147,3,91,.56,{b:1});for(const y of[160,182,204,224]){R.box(95,y,9,6,.56,{b:1});A.rivet(98,y+2)}});
  L.push({x:72,y:196,z:20,r:60,c:[.86,.94,1.06],i:.75,air:.03});
  // the beam over it all
  of('iron',()=>{R.box(0,138,S?208:203,9,.52,{b:2});for(let x=7;x<200;x+=19)A.ball(x,142,2);R.n++;for(let x=42;x<200;x+=46)for(let y=139;y<146;y++)R.put(x,y,.1)});R.dark(0,147,208,4,(i,j)=>.3+.17*j);
  L.push({x:127,y:110,z:16,r:44,c:PALE,i:1.5,air:.07},{x:127,y:124,z:24,r:70,c:PALE,i:.55});

  // ---- above the range, and the Gunsmith's wall
  if(S){
    if(S>3)both(m=>{if(m)return;const Y=t=>60+Math.sin(t*Math.PI)*16-t*30;A.curve(t=>[88+102*t,74+Math.sin(t*Math.PI)*16-t*28],2,.4,'cloth');for(const[t,w,h,s]of[[.14,13,22,0],[.34,16,26,1],[.56,13,22,0],[.76,14,24,1],[.92,9,15,0]])A.pennant(88+102*t-w/2|0,74+Math.sin(t*Math.PI)*16-t*28,w,h,s)});
    if(S>3)A.curve(t=>[226+70*t,18+Math.sin(t*Math.PI)*10-t*16],2,.4,'cloth');if(S>3)for(const[t,w,h,s]of[[.27,18,34,1],[.55,10,17,1],[.85,9,20,0]])A.pennant(226+70*t-w/2|0,18+Math.sin(t*Math.PI)*10-t*16,w,h,s);
    if(S>2){A.plank(72,129,33);A.trunk(75,129,20,16,.5)}if(S>3)A.jar(97,129,7,13,.3);
    if(S>1){A.plank(140,129,58);A.trunk(165,129,20,18,.44);A.books(143,129,9,24)}if(S>2){A.crate(153,129,11,26,.36,{x:0});A.flat(187,129,11,3);A.candles([[188,121,6],[192,122,9,3]],.95,40)}if(S>3){A.crate(171,111,15,12,.42);A.crate(172,99,11,9,.36,{x:0})}
    if(S>1){A.plank(16,128,18);A.candles(S>2?[[18,128,7],[21,128,10],[25,128,7],[29,128,5]]:[[21,128,10],[25,128,7]],S>2?1.1:.8,46)}if(S>3)A.candles([[38,124,6],[42,124,9,3]],.6,36);
    A.plank(206,105,52);if(S>1)A.books(209,105,18,11);if(S>2)A.jar(230,105,6,9);A.candles(S>2?[[243,105,6],[247,105,10,3],[252,105,8]]:[[247,105,10,3]],S>2?1.1:.95,46);
    // the rack: a case on the wall, with his rifles on its shelves
    const x=170,y=149,w=72,h=58;R.dark(x-1,y+2,w+4,h+2,.3);of('wood',()=>{R.box(x,y,w,h,.2,{b:1});R.n++;for(let j=3;j<h-3;j+=4)for(let i=4;i<w-4;i+=4)R.put(x+i+(j&4?2:0),y+j,.07)});GUN.forEach((g,i)=>{if(S>[1,0,2][i])A.spr(x+4,y+[6,20,34][i]-(i===2?1:0),g,'iron',WOODY);A.plank(x+2,y+[14,28,43][i],50,.6)});
    SPAN.forEach((_,i)=>0);if(S>1)for(const[d,t]of[[56,0],[62,0]])A.spr(x+d,y+6,SPAN,'iron');if(S>2)of('iron',()=>{R.box(x+56,y+31,11,4,.6,{b:1});R.box(x+60,y+35,3,10,.4,{b:1})});
    of('drab',()=>{for(const[d,q,k]of[[5,8,.5],[14,8,.44],[24,5,.6],[30,5,.56],[38,11,.4]].slice(0,S+1))R.box(x+d,y+h-9,q,7,k,{b:1})});of('drab',()=>R.box(x+56,y+h-10,11,8,.46,{b:1}));
    of('iron',()=>{for(const[a,b,c,d]of[[x-2,y-2,w+4,4],[x-2,y+h-2,w+4,4],[x-2,y-2,4,h+4],[x+w-2,y-2,4,h+4],[x+52,y,3,h]])R.box(a,b,c,d,.5,{b:1});for(const a of[x-1,x+52,x+w-1])for(const b of[y-1,y+h-1])A.rivet(a,b)});
    // his kettle
    if(S>1)of('iron',()=>{R.box(241,204,13,3,.56,{b:1});R.poly([[243,206],[246,206],[246,214]],.4);R.ball(247,197,5,6,.7);R.box(243,199,9,5,.62,{b:1});R.box(245,189,5,2,.75,{b:0});R.put(247,188,.9);R.px(252,196,.6);R.px(253,195,.6);R.px(241,195,.6);R.px(240,197,.6);R.px(241,199,.6)});
    // chests, and something under a sheet
    A.chest(163,SHELF,40,17,.46,{star:1});if(S>2)A.chest(168,SHELF-17,31,14,.4);
  }
  // ---- the gallery itself, both sides
  // ---- the hatch: three courses of stone going in, a stud in the middle of every other block of the outside one. It's behind the gallery, which goes over the point of it
  R.n++;for(let y=HATCH.top-34;y<DECK;y++)for(let x=770;x<W;x++){const[d,s,nx,ny]=HATCH.D(x,y);if(d<0||d>=19)continue;const b=d<6?0:d<12?1:2,w=b===2?7:6,v=(d-b*6)/w*2-1,j=((s+400+b*7.5)%15)<1.05;R.put(x,y,[.62,.52,.46][b]*(d-b*6<1?.42:j?.45:1)*(.92+.16*rn(x>>1,y>>1,4))*(.94+.12*rn((s+400+b*7.5)/15|0,b,9)),nx*v*.85,ny*v*.85-.1)}
  for(let s=-37.5;s<120;s+=22.5){const[u,y]=HATCH.at(15.4,s);if(y<SHELF+19)break;for(const m of[-1,1]){const x=Math.round(HATCH.cx+m*u),Y=Math.round(y);R.n++;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(Math.hypot(i,j)<3.9)R.dark(x+i,Y+j,1,1,.45);A.ball(x,Y,2.5)}}
  both(m=>{const w=202;of('iron',()=>{R.box(0,SHELF,w,3,.82,{b:1});for(let x=14;x<w;x+=21)R.put(x,SHELF,.2),R.put(x,SHELF+1,.2)});R.wall(0,SHELF+3,w-1,7,.46,{cw:21,ch:7,s:8});for(let x=8;x<w-6;x+=31)A.ball(x,SHELF+6,2.2);R.dark(0,SHELF+10,w-4,8,(i,j)=>.3+.09*j);
    of('iron',()=>{for(const x of[28,76,124,164]){R.box(x,SHELF+10,13,3,.5,{b:1});R.box(x+3,SHELF+13,7,4,.36,{b:1})}})});

  // ---- the Glazier's end
  if(G){
    A.tube([[628,77],[768,77]],7,.5);A.tube([[766,77],[773,70],[773,0]],7,.5);for(const x of[645,681,716,752])A.flange(x-4,72,9,11);A.chain(640,0,73);
    if(G>1){of('wood',()=>R.box(650,207,35,31,.14,{b:1}));A.plank(648,214,38);if(G>2)A.books(651,214,31,24);else A.books(651,214,12,20);A.books(652,234,18,13,{lean:1});if(G>2)A.flat(672,234,12,2);A.plank(648,234,38,.44);A.post(648,214,3,24);A.post(683,214,3,24)}
    A.crate(714,SHELF,17,22,.42,{x:-1});if(G>2){/* plain sheets of glass, stood in straw */of('iron',()=>{for(const[a,c,d]of[[694,199,9],[700,195,10],[706,201,8]]){R.n++;for(let j=0;j<20;j++)for(let i=0;i<d;i++){const e=i===0||j===0||i===d-1;R.put(a+i,c+j,e?.95:(i+j)%9<2?.5:.2,i===0?-.5:0,j===0?-.5:0)}}});of('paper',()=>{R.n++;for(let i=0;i<26;i++)for(let j=0;j<1+rn(i,2)*3;j++)R.put(690+i,214-j,.6,(rn(i,4)-.5),-.3)});A.crate(690,SHELF,26,24,.5)}if(G>3)A.drape([[685,214],[701,213],[703,222],[700,233],[695,226],[691,236],[686,228]],.72);A.candles(G>1?[[718,216,8],[723,216,7]]:[[718,216,8]],1,44);if(G>3)A.drape([[729,208],[735,208],[735,216],[730,219]],.3);
    // glass leaning on the wall, waiting
    for(const[x0,y0,w,h,sl,C]of[[862,182,20,56,.09,['#1c3f9c','#3058c0','#8fa7e8','#26305c','#3a4460']],[847,174,22,64,.12,['#b87c18','#d8a630','#8a3a16','#3a4460','#4a5268']],[831,166,23,72,.15,['#a01454','#c83078','#5a1034','#3a4460','#59627a']]].slice(0,G>2?3:G)){R.n++;const g=[];R.lan(0,0,w,h,(a,b,e)=>g.push([a,b,e]),{open:0});for(const[a,b,e]of g){const X=Math.round(x0+a+(h-b)*-sl+h*sl*.5),Y=y0+b;if(Y>=SHELF)continue;if(e<2.4){of('iron',()=>{R.put(X,Y,e<1.2?.95:.55,a<w/2?-.5:.5,-.2)});continue}
      let d1=9,d2=9,id=0;const s=4.6;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=Math.floor(a/s)+i,cy=Math.floor(b/s)+j,px=(cx+.2+.6*rn(cx+x0,cy,1))*s,py=(cy+.2+.6*rn(cx+x0,cy,2))*s,d=Math.hypot(a-px,b-py);if(d<d1){d2=d1;d1=d;id=cx*31+cy}else if(d<d2)d2=d}if(d2-d1<.8)R.put(X,Y,.06);else{const c=C[rn(id+500,x0,3)*C.length|0],q=parseInt(c.slice(1),16),k=(.34+.5*rn(id+500,x0,4))*(1.15-.5*a/w)*(b<h*.3?1:.8);R.glow(X,Y,1,1,[(q>>16)/255*k,(q>>8&255)/255*k,(q&255)/255*k])}}}
    if(G>1){A.plank(826,152,38);if(G>3)of('wood',()=>{R.box(827,132,3,20,.4,{b:1});R.box(827,130,28,3,.44,{b:1})});if(G>2)A.books(831,152,9,13);A.bottle(843,152,13);if(G>3)A.books(855,152,8,16);A.candles(G>2?[[846,152,6],[849,152,10,3],[853,152,6]]:[[849,152,10,3]],G>2?1.1:.9,48)}
  }
  // the porthole
  of('iron',()=>{R.n++;for(let y=-21;y<=21;y++)for(let x=-21;x<=21;x++){const d=Math.hypot(x,y);if(d<20.6&&d>14.2){const u=(d-17.4)/3.4;R.put(776+x,132+y,.56,x/d*u*.95,y/d*u*.95)}}for(let i=0;i<12;i++){const a=i/12*6.283+.26;A.rivet(Math.round(776+Math.cos(a)*17.4),Math.round(132+Math.sin(a)*17.4))}});

  // ---- the vats
  for(let i=0;i<4;i++){const x=36+43*i,t=F.has('vat'+i);
    A.tube([[x,302],[x,272]],5,.46);A.tube([[x,272],[x+4,267],[x+9,267]],5,.46);A.tube([[x+10,266],[x+10,246]],5,.46);A.flange(x-4,282,9,4);A.flange(x+6,254,9,4);A.tube([[x-9,312],[x-13,306],[x-13,262],[x-9,257],[x-9,246]],2.5,.34);
    of('iron',()=>{R.cyl(x-5,290,10,8,.6,{band:4});R.n++;for(let j=0;j<10;j++){const hw=Math.round(6+Math.sqrt(1-Math.pow(1-j/10,2))*9);for(let u=-hw;u<hw;u++)R.put(x+u,297+j,.56,u/hw*.95,-.8+j*.07)}R.cyl(x-17,306,34,7,.66);R.cyl(x-15,313,30,5,.4);for(const u of[-14,-7,6,13])A.rivet(x+u,309)});
    // the glass: dark and dry, until somebody's in it
    R.n++;for(let j=0;j<50;j++)for(let u=-14;u<14;u++){const v=(u+.5)/14,q=.13*(1-Math.abs(v)*.6);R.put(x+u,318+j,q,v*.95,0)}R.n++;for(let j=3;j<47;j++){R.put(x-12,318+j,.72,-.5,0);if(j>6&&j<30)R.put(x-10,318+j,.34,-.4,0);R.put(x+12,318+j,.34,.5,0)}
    of('iron',()=>{for(const u of[-16,14]){R.cyl(x+u,316,3,54,.6)}R.cyl(x-16,367,33,6,.62);R.cyl(x-19,373,39,12,.5);R.cyl(x-21,385,43,9,.58);for(const u of[-17,-11,10,16])A.rivet(x+u,388);R.n++;for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const d=Math.hypot(a,b);if(d<6.4&&d>4.2||d<1.8||d<4.4&&(Math.abs(a)<.8||Math.abs(b)<.8||Math.abs(Math.abs(a)-Math.abs(b))<.5))R.put(x+a,378+b,.8,a/7,b/7)}});
    R.n++;R.glow(x-1,309,3,3,[.1,.16,.2]);for(const u of[-3,1])R.glow(x+u,388,3,2,[.07,.12,.13])}
  // pipes running off to the left of them
  A.tube([[0,330],[8,330],[11,326],[11,270],[15,264],[24,264]],4,.4);

  // ---- under the stairs on the left: stores
  if(T){
    gloom(R,216,304,50,92,[1,.92,.78,.66,.58][T],34);A.post(201,300,3,94);A.post(232,300,3,94);A.post(262,330,3,64);
    if(T>3)A.curve(t=>[200+22*t,278+Math.sin(t*Math.PI)*8],2,.4,'paper');A.plank(200,298,40,.4);
    A.plank(199,317,64);if(T>1)A.crate(203,317,14,10,.44,{x:0});if(T>2)A.crate(206,307,9,8,.4,{x:0});A.candles(T>1?[[219,317,11,3],[223,317,7],[226,317,5]]:[[219,317,11,3]],.95,44);if(T>1)A.crate(231,317,18,9,.48);if(T>2)A.trunk(233,308,15,10,.4);if(T>3)A.crate(251,317,11,8,.38,{x:0});
    A.plank(202,346,31);for(const[x,h,k]of[[211,15,.36],[221,16,.28],[206,11,.3],[227,12,.34],[216,12,.5]].slice(0,[0,1,3,4,5][T]))A.bottle(x,346,h,k);
    A.plank(234,354,30);if(T>1)A.chest(236,354,14,14,.5);if(T>2)A.crate(251,354,12,12,.44);if(T>3)A.trunk(240,340,18,9,.48);
    A.plank(202,368,31);if(T>1)A.coil(224,363,5,.56);if(T>2){A.flat(205,368,15,2);A.coil(213,361,4,.5)}
    A.crate(204,DECK-3,28,17,.46);if(T>3)A.flat(208,DECK-20,18,2);if(T>1)A.trunk(250,DECK-2,23,18,.48);if(T>2)A.crate(236,DECK-2,13,18,.4);if(T>2)A.drape([[236,362],[262,361],[264,378],[259,374],[255,381],[249,375],[243,383],[238,375],[235,379]],.66,.8);A.barrel(273,DECK-2,12,16);
    if(T>1){A.table(271,DECK-3,18,26);A.candles(T>2?[[272,DECK-29,7],[276,DECK-29,11,3],[280,DECK-29,13,3],[284,DECK-29,6],[287,DECK-29,8]]:[[276,DECK-29,11,3],[284,DECK-29,6]],T>2?1.35:.95,60)}
    if(T>2)A.table(287,DECK-3,18,13);if(T>2)A.candles([[288,DECK-16,6],[292,DECK-16,9,3],[296,DECK-16,12,3],[300,DECK-16,7],[303,DECK-16,5]],1.35,60);
  }
  // ---- and on the right: the Reliquary
  if(Q){
    gloom(R,606,306,118,96,[1,1,.74,.62,.54][Q]);if(Q>1){for(const[x,y]of[[640,312],[668,284],[752,312]])A.post(x,y,3,DECK-y);A.post(706,284,3,60,.36)}
    if(Q>1)A.plank(668,291,60);if(Q>1)of('iron',()=>{/* an urn */R.poly([[674,291],[684,291],[682,287],[676,287]],.6,0,-.2);R.ball(679,282,6,5,.62);R.box(674,277,11,2,.72,{b:1});R.box(677,271,5,6,.5,{b:1});R.box(678,266,3,5,.7,{b:0});R.box(676,268,7,2,.7,{b:0})});
    if(Q>2)of('brass',()=>{R.n++;R.lan(690,271,20,20,(a,b,e,u)=>{if(e<1.6||Math.abs(Math.abs(u)-4.5)<.7&&b>276)R.put(a,b,.85,u/12,-.3)},{open:1});R.box(688,289,24,2,.7,{b:0})});if(Q>1)A.candles(Q>2?[[686,291,5],[713,291,7],[717,291,5]]:[[713,291,7]],Q>2?.85:.7,40);
    if(Q>1)A.plank(645,317,109);if(Q>3)A.spr(657,302,['..7.....7....','.777...777...','.7777o7777...','..7777777....','...77777.....','.7.66666.7...','.776666677...','..7766677....','...66666.....','..666.666....','..66...66....','.5555.5555...','.55.....55...'],'stone');if(Q>1)A.spr(688,304,SKULL,'bone');if(Q>2){A.jar(677,317,9,15,.24);A.spr(708,301,HAND,'bone')}if(Q>3){A.jar(727,317,10,14,.24);R.n++;for(let j=0;j<5;j++)R.put(731,305-j,.8);A.crate(740,317,11,9,.4)}
    if(Q>1)A.plank(638,343,116);
    // a wing, feather by feather
    if(Q>2)of('bone',()=>{for(let i=0;i<8;i++){const a=-1.35+i*.17,l=23-i*1.7;A.tube([[647+i*.6,339-i*.3],[647+Math.cos(a)*l*.72+i*.4,340+Math.sin(a)*l],[650+Math.cos(a)*l*1.05,341+Math.sin(a)*l*.96]],2.6,.6+.05*(i%3),'bone')}R.ball(648,339,3,4,.8)});
    if(Q>1)of('brass',()=>{/* the sphere */R.n++;for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const d=Math.hypot(x,y),e=Math.hypot(x,y*2.6);if(d<11.2&&d>9.4||e<11&&e>9||Math.abs(x*.5+y)<.7&&d<10||Math.abs(x-y*.4)<.7&&d<10)R.put(683+x,329+y,.78,x/12,y/12)}R.ball(683,329,2,2,1);R.box(682,340,3,3,.7,{b:0});R.box(678,341,11,2,.6,{b:0})});
    if(Q>2)of('brass',()=>{R.box(704,327,11,16,.3,{b:1});R.poly([[703,327],[709,318],[716,327]],.7,0,-.3);R.box(709,313,1,5,.9,{b:0});R.box(707,315,5,1,.9,{b:0});R.n++;R.lan(706,329,7,13,(a,b,e)=>R.glow(a,b,1,1,[.8*Math.min(1,e/2.5),.55*Math.min(1,e/2.5),.25*Math.min(1,e/2.5)]))});
    if(Q>1){A.jar(718,343,9,14,.16);A.candles([[721,342,8]],.8,36)}if(Q>2)A.books(729,343,23,13);
    if(Q>1){A.plank(638,367,38);A.bottle(657,367,13)}if(Q>2){A.jar(643,367,9,9,.44);A.jar(667,367,7,12,.3)}if(Q>3)A.bottle(662,367,10,.5);
    // the book, on its desk
    of('wood',()=>{R.poly([[682,367],[726,367],[720,374],[688,374]],.5,0,-.4);R.box(689,374,31,3,.5,{b:1});R.box(693,377,4,14,.4,{b:1});R.box(712,377,4,14,.4,{b:1});R.box(686,390,37,3,.5,{b:1});R.box(697,377,15,13,.16,{b:0})});A.candles([[701,390,5],[705,390,7],[709,390,4]],Q>1?.35:.9,Q>1?26:44);
    of('hide',()=>R.poly([[683,366],[691,346],[726,347],[724,367]],.3,0,-.3));of('paper',()=>{R.poly([[685,364],[692,345],[706,348],[704,367]],.92,-.25,-.35);R.poly([[704,367],[706,348],[710,345],[726,346],[722,364]],.95,.2,-.35);R.n++;for(let j=0;j<7;j++)for(let i=0;i<11;i++){if(rn(i,j,31)<.2)continue;R.put(692+i-j*.35,349+j*2.2,.36);R.put(710+i-j*.15,349+j*2.2,.36)}R.n++;for(let j=0;j<19;j++)R.put(706-j*.1,348+j,.3)});
    if(Q>2)A.table(728,DECK-3,15,33);if(Q>2)A.candles([[729,DECK-36,8],[732,DECK-36,11,3],[736,DECK-36,7],[739,DECK-36,9]],1.2,56);if(Q>3)A.flat(723,DECK-12,14,4);
    if(Q>3)A.crate(641,DECK-2,26,17,.4);if(Q>3)A.drape([[640,376],[657,375],[668,376],[669,392],[661,387],[656,391],[649,386],[643,391]],.7,.85);if(Q>2)A.crate(668,DECK-2,10,12,.36,{x:0});if(Q>3)A.crate(668,DECK-14,9,7,.4,{x:0});
    if(Q>3)for(const[x,h,s]of[[745,26,-.1],[751,31,0],[756,23,.16]])of('paper',()=>{R.poly([[x+h*s,DECK-2-h],[x+5+h*s,DECK-2-h],[x+5,DECK-2],[x,DECK-2]],.66,0,0,{rnd:.9})});
    if(Q>3)A.curve(t=>[712+46*t,258+Math.sin(t*Math.PI)*9],3,.5,'cloth');if(Q>3)of('cloth',()=>{R.n++;for(let j=0;j<60;j++)for(let i=0;i<20;i++){const v=i<2||i>17,e=46+(10-Math.abs(i-9.5))*.5+rn(i>>1,4)*12-Math.abs(i-9.5)*.5;if(j>e)continue;R.put(733+i,262+j,(v||j>38+Math.abs(i-9.5)*-.8+4?.5:.3)*(.9+.16*Math.sin(i*.8)),Math.cos(i*.8)*.4,0)}R.n++;for(let d=-6;d<=6;d++){R.put(743+d,283,.95);R.put(743,283+d,.95)}for(const[a,b]of[[2,2],[-2,2],[2,-2],[-2,-2]])R.put(743+a,283+b,.7)});
    if(Q>2)gloom(R,590,340,34,54,.86,30);if(Q>1)A.table(604,DECK-3,18,26);if(Q>1)A.candles(Q>2?[[605,DECK-29,6],[608,DECK-29,10,3],[612,DECK-29,13,3],[616,DECK-29,7],[619,DECK-29,5]]:[[608,DECK-29,10,3],[616,DECK-29,7]],Q>2?1.35:.95,60);if(Q>3)A.table(583,DECK-3,18,13);if(Q>3)A.candles([[584,DECK-16,5],[587,DECK-16,8,3],[591,DECK-16,12,3],[596,DECK-16,8],[599,DECK-16,6]],1.35,60);
    if(Q>1){A.post(636,300,2,60,.3);A.plank(634,330,4)}
  }
  // ---- holes: what's behind the glass, the hatch and the porthole
  const hole=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;R.id[i]=0;R.em[i]=0;R.a[i]=0};
  for(let y=HATCH.top-2;y<DECK;y++)for(let x=780;x<W;x++)if(HATCH.D(x,y)[0]<0)hole(x,y);for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++)if(Math.hypot(x,y)<14.6)hole(776+x,132+y);
  // ---- the window's leadwork: rounded bars, going by how far each pixel is from an opening
  {const MASK=MASK0.slice();/* under the stairs is the stores' wall, not the window's foot */if(!F.has('bare'))for(let y=SHELF;y<H;y++)for(let x=0;x<W;x++){const X=Math.min(x,W-1-x);if(X<352&&y>SHELF+(X-194)*.8896+16)MASK[y*W+x]=9}
    const open=i=>MASK[i]!==1&&MASK[i]!==9,Rm=4;for(let i=0;i<W*H;i++)if(MASK[i]!==9){R.id[i]=0;R.em[i]=0;R.a[i]=0}R.n++;const id=R.n;of('iron',()=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(MASK[i]!==1)continue;let d=9,gx=0,gy=0;for(let b=-Rm;b<=Rm;b++)for(let a=-Rm;a<=Rm;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;if(open(Y*W+X)){const q=Math.hypot(a,b);if(q<d)d=q;const k=1/(q*q*q);gx+=a*k;gy+=b*k}}const l=Math.hypot(gx,gy)||1,e=d<1.5?.85:d<2.6?.4:0,X=Math.min(x,W-1-x)+.5-577.5,Y=Math.min(0,y+.5-292),r=Math.hypot(X,Y),q=r-301;if(d>4&&q>0){/* out past the glass */const u=(q%5.6)/5.6*2-1,on=q<16.8;R.put(x,y,on?.46-.07*(q/5.6|0):.12,on?-X/r*u*(x<CX?-.9:.9)*-1:0,on?-Y/r*u*.9*-1:0);continue}R.put(x,y,d>4?.16:d<1.5?.62:d<2.6?.44:.26,gx/l*e,gy/l*e)}});
    // the bolts along its rails
    for(const[y,x0,x1,s]of[[212,300,590,18.5],[311,330,556,18.6],[353,338,550,18.5]])for(let x=x0;x<=x1;x+=s)if(MASK[y*W+(x|0)]===1)A.rivet(x|0,y,1)}
  // ---- the stairs: three flights' worth of iron, short of the deck
  const st0=R.n;if(!F.has('bare'))both(()=>{const n=22,x0=194,st=(750-476)/22/2;of('iron',()=>{R.n++;for(let x=x0-4;x<352;x++){const y=Math.round(SHELF+(x-x0)*.8896+11),u=x-x0+4;for(let j=0;j<10;j++)R.put(x,y+j,u%29===0?.14:j===0?.8:j===9?.16:.34,-.1,j===0?-.7:j>7?.6:0)}for(let x=x0+6;x<350;x+=14.5)A.rivet(x|0,Math.round(SHELF+(x-x0)*.8896+15));
      for(let i=0;i<n;i++){const x=x0+7*i,y=Math.round(SHELF+i*st);R.box(x,y+2,7,8,.3,{b:1});R.n++;for(let j=3;j<10;j++)R.put(x+6,y+j,.62,.6,0);R.box(x-1,y,9,2,.9,{b:1});R.put(x+2,y,1,0,-.4);R.put(x+3,y,1,0,-.4)}
      const y=375;R.box(348,y,39,2,.92,{b:1});R.box(348,y+2,39,4,.4,{b:1});R.n++;for(let x=353;x<382;x+=3){R.put(x,y+3,.06);R.put(x+1,y+3,.06)}R.box(347,y+1,5,6,.56,{b:1});R.box(383,y+1,5,6,.56,{b:1});A.rivet(349,y+3);A.rivet(385,y+3);R.n++;R.glow(354,y+6,11,1,[.95,1,1.1]);R.glow(375,y+6,8,1,[.95,1,1.1])})});
  R.stairs=[st0+1,R.n];
  L.push({x:366,y:386,z:9,r:26,c:COLD,i:.7,air:.03},{x:W-1-366,y:386,z:9,r:26,c:COLD,i:.7,air:.03});
  // ---- the deck's edge, and the keel under it
  of('iron',()=>{R.box(0,DECK,W,2,.9,{b:1});R.box(0,DECK+2,W,2,.5,{b:1});R.n++;for(let x=0;x<W;x++)if(rn(x>>3,7)<.13&&x%8===0)for(let j=0;j<4;j++)R.put(x,DECK+j,.14)});R.wall(0,DECK+4,W,9,.34,{cw:15,ch:5,s:3});R.dark(0,DECK+13,W,H-DECK-13,(i,j)=>Math.max(.1,.42-.009*j));
  for(const x of[56,232,432,618,792]){R.n++;for(let y=DECK+13;y<H;y++)for(let i=-9;i<=9;i++){const X=Math.round(x+i+(y-DECK-13)*(x<CX?-.24:.24)),c=(y-DECK-13)%12===0;R.put(X,y,c?.06:.24*(.8+.4*rn(x,y/12|0)),Math.abs(i)>7?Math.sign(i)*.6:0,0)}}
  // the hatch's own rail, in front of the sea
  of('iron',()=>{for(const x of[807,842,877]){R.cyl(x-2,361,5,33,.34);A.rivet(x-1,388)}R.box(797,370,90,2,.5,{b:1});R.box(797,359,90,4,.74,{b:1})});
  // ---- light: night from above, the sky through the window, the four lamps hanging in front of it
  L.push({x:CX,y:-70,z:130,r:600,c:COLD,i:1.5,sq:.85},{x:CX,y:200,z:70,r:230,c:COLD,i:.95,air:.012},{x:845,y:318,z:26,r:110,c:COLD,i:1.25,air:.04},{x:776,y:132,z:12,r:40,c:COLD,i:.8},{x:60,y:140,z:70,r:220,c:COLD,i:.55},{x:820,y:140,z:70,r:220,c:COLD,i:.6},
    // along the vats, down each flight, and low across the deck
    {x:100,y:300,z:46,r:120,c:COLD,i:1.15,air:.01},{x:250,y:236,z:40,r:110,c:COLD,i:.85},{x:W-250,y:236,z:40,r:110,c:COLD,i:.85},{x:330,y:330,z:26,r:70,c:COLD,i:.8},{x:W-330,y:330,z:26,r:70,c:COLD,i:.8},{x:CX,y:372,z:30,r:150,c:COLD,i:.7});
  for(const[x,y]of[[315,112],[384,70],[502,70],[571,112]])L.push({x,y:y+10,z:16,r:42,c:COLD,i:1.25,air:.035});
  L.push({x:191,y:306,z:11,r:38,c:WARM,i:1,air:.06});if(Q>1)L.push({x:718,y:284,z:11,r:38,c:WARM,i:.9,air:.06});
  R.flames=[];raLight(R,L);return{R,flames}}

// the rails go over whoever's behind them
export function rails(){const R=raNew(W,H),L=[],A=things(R,[],L);both(R,m=>{const P=m?[6,40,74,106,141,173].map(x=>193-x+0):[27,57,90,122,152,186];A.of('iron',()=>{for(const x of P)if(x>0){R.cyl(x-1,214,3,24,.66);R.box(x-3,235,7,3,.7,{b:1})}R.box(0,225,194,2,.5,{b:1});R.box(0,213,194,4,.84,{b:1});R.n++;for(let x=9;x<194;x+=23)R.put(x,214,.2)})});L.push({x:CX,y:-70,z:120,r:560,c:COLD,i:1.25,sq:.9},{x:60,y:150,z:60,r:210,c:COLD,i:.5},{x:820,y:150,z:60,r:210,c:COLD,i:.5});raLight(R,L);return R}
const both=(R,f)=>{f(0);R.mir=W-1;f(1);R.mir=0};
// something on its own, with a lamp of its own on it
export function alone(w,h,draw,Ls){const R=raNew(w,h),fl=[],L=[],A=things(R,fl,L);draw(R,A);raLight(R,[...L,...(Ls||[{x:w*.3,y:-20,z:40,r:120,c:COLD,i:1.2}])]);return R}
const door=(k,open)=>alone(58,90,(R,A)=>{const G={glz:[1,.78,.3],arms:[.36,.72,1]}[k],x=10,w=38,y=14,b=86,h=b-y,cx=29;R.arch(x,y,w,h,.62,3,{vou:6,d:3});R.dark(0,b,58,4,0);R.n++;
    // what's behind it, then the leaf: ajar, it's swung in and there's less of it
    R.lan(x,y,w,h,(a,c,e,u)=>{const q=(open?1.05:.62)-.4*Math.abs(u)/19;R.glow(a,c,1,1,G.map(v=>v*q+.05))},{rise:36,open:1});const gp=open?11:1,lx=x+1;A.of('oak',()=>{R.n++;R.lan(x,y,w,h,(a,c,e)=>{const i=a-lx;if(i<0||a>=x+w-gp||e<1)return;const pl=Math.floor(i/5),v=i%5;R.put(a,c,v===0?.08:.44+.2*v2h(pl,c>>3,4)+.08*v2h(a,c,3),v===1?-.5:v===4?.45:0,0)},{rise:36,open:1})});
    const m=lx+((w-gp)>>1)-1,my=b-30;A.of('iron',()=>{for(const Y of[b-46,b-10]){R.n++;for(let a=lx;a<x+w-gp-1;a++)for(let j=0;j<3;j++)R.put(a,Y+j,(a-lx)%7===4&&j===1?1:.66,0,j?.5:-.7)}});
    if(k==='glz'){A.of('iron',()=>R.ball(m,my,9,9,.6));R.n++;const C=['#d40c14','#ff7410','#1248ff','#14c878','#8a4cff','#22e6f0','#ff62c6','#ffe838'];for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const d=Math.hypot(i,j);if(d>7.4)continue;const a=(Math.atan2(i,-j)/6.2832+1)%1*8,q=Math.floor(a),v=Math.min(a-q,1-(a-q))*6.28/8*d;if(d<2)R.glow(m+i,my+j,1,1,[1.1,1,.8]);else if(v<.5||d<2.8||d>6.8)R.put(m+i,my+j,.1);else{const c=parseInt(C[q].slice(1),16);R.glow(m+i,my+j,1,1,[(c>>16)/255,(c>>8&255)/255,(c&255)/255])}}}
    else{A.of('iron',()=>R.box(m-8,my-10,17,19,.4,{b:1}));R.n++;for(const[d,t]of[[-5,3],[0,0],[5,3]])for(let j=t;j<14;j++){const e=j-t,q=e<1?0:e<3?1:1;for(let i=-q;i<=q;i++)R.glow(m+d+i,my-7+j,1,1,e>8-t?[.16,.4,.62]:i<0?[.75,.95,1.1]:[.36,.72,1])}}
    A.of('iron',()=>{R.ball(x+w-gp-6,b-25,2,2,.9)})},[{x:29,y:-10,z:40,r:130,c:COLD,i:1.15},{x:29,y:50,z:8,r:30,c:{glz:[1,.78,.3],arms:[.36,.72,1]}[k],i:open?1:.5}]);
export const bits={'door/arms0':door('arms',0),'door/arms1':door('arms',1),'door/glz0':door('glz',0),'door/glz1':door('glz',1),
  cherub:alone(44,80,(R,A)=>{A.chain(21,0,62,.6);A.spr(1,61,CHERUB,'iron',{glow:{a:[1.2,.62,.16]}})},[{x:10,y:20,z:40,r:120,c:COLD,i:1.25},{x:21,y:72,z:9,r:14,c:WARM,i:.5}]),
  lantern:alone(12,78,(R,A)=>{A.chain(5,0,54,.5);A.lantern(5,54)}),oil:alone(12,50,(R,A)=>{A.chain(5,0,24,.5);A.lantern(5,24)}),
  'lamp-range':alone(32,114,(R,A)=>{A.chain(16,0,93,.6);A.lamp(16,92)},[{x:4,y:40,z:40,r:130,c:COLD,i:1.3}]),
  lampA:alone(36,120,(R,A)=>{A.chain(18,0,106,.6);A.of('iron',()=>{R.box(15,104,6,3,.6,{b:1});R.n++;for(let j=0;j<5;j++){const q=Math.round(5+j*2.6);for(let i=-q;i<=q;i++)R.put(18+i,107+j,j?.34:.6,i/q*.8,-.5)}R.n++;R.glow(3,112,31,2,[1,1,1.05])})},[{x:4,y:40,z:40,r:130,c:COLD,i:1.3}]),
  lampB:alone(36,78,(R,A)=>{A.chain(18,0,63,.6);A.of('iron',()=>{R.box(15,62,6,3,.6,{b:1});R.n++;for(let j=0;j<5;j++){const q=Math.round(5+j*2.6);for(let i=-q;i<=q;i++)R.put(18+i,65+j,j?.34:.6,i/q*.8,-.5)}R.n++;R.glow(3,70,31,2,[1,1,1.05])})},[{x:4,y:10,z:40,r:130,c:COLD,i:1.3}])};

// flat, dithered steps, the same as raShow's
export function show(R,o={}){const{w,h}=R,L=R.L,N=15,d=new Uint8Array(w*h*4),wy=R.wetY||h,at=i=>{let r=.012,q=.013,b=.017;const t=TINT[R.tn[i]];for(const l of L){const f=l.F[i];if(f){r+=f*l.c[0];q+=f*l.c[1];b+=f*l.c[2]}}return[r*t[0],q*t[1],b*t[2]]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,j=i*4;if(!R.id[i])continue;let o3=R.em[i]?[R.e[i*3],R.e[i*3+1],R.e[i*3+2]]:at(i);const s=R.em[i]?0:R.wet[i];if(s>0&&y>=wy){const sy=wy-1-((y-wy)*1.7|0)+((x>>1)+y&1),sx=x+Math.round(Math.sin(y*2.1)*(1+(y-wy)*.03));if(sy>0&&sx>=0&&sx<w&&R.id[sy*w+sx]){const q=sy*w+sx,t=R.em[q]?[R.e[q*3],R.e[q*3+1],R.e[q*3+2]]:at(q);o3=o3.map((v,c)=>v+t[c]*s*.6)}}
    const z=(RABAY[(y&3)*4+(x&3)]+.5)/16;for(let c=0;c<3;c++){const v=Math.pow(Math.max(0,Math.min(1,(o3[c]*1.12-.02)/(1+o3[c]*.2))),.74);d[j+c]=Math.min(255,Math.floor(v*N+z*.9)/N*255)}d[j+3]=255}return d}

// ---- everything out, as plain pixels and a list
if(OUT){const out=[],list=[];let at=0;const add=(name,d,w,h,x,y,x2={})=>{out.push(Buffer.from(d));list.push({name,at,w,h,x,y,...x2});at+=d.length},t0=Date.now(),base=room(new Set());const B=show(base.R);add('base',B,W,H,0,0);add('bare',show(room(new Set(['bare'])).R),W,H,0,0);const fl=base.flames.map(f=>[...f,'always']);
  /* the stairs again, by themselves, to go over the window's glass (2 Jan, Jarred: "something funny going on with the glass and the right hand stair": the waves were laid over them) */{const d=B.slice(),[a,b]=base.R.stairs,on=i=>base.R.id[i]>=a&&base.R.id[i]<=b;for(let i=0;i<W*H;i++)if(!on(i)){const x=i%W,e=x&&on(i-1)||x<W-1&&on(i+1)||i>=W&&on(i-W)||i<W*(H-1)&&on(i+W);d.set(e?[7,9,15,255]:[0,0,0,0],i*4)}add('stairs',d,W,H,0,0)}
  for(const f of['smith','glazier','stores','reliquary']){let P=B,was=new Set();for(let n=1;n<5;n++){const q=room(new Set([f+'.'+n])),D=show(q.R),d=D.slice();let x0=W,y0=H,x1=0,y1=0;for(let i=0;i<W*H;i++){const j=i*4;if(d[j]===P[j]&&d[j+1]===P[j+1]&&d[j+2]===P[j+2]&&d[j+3]===P[j+3])d[j+3]=0;else{const x=i%W,y=i/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}const w=x1-x0+1,h=y1-y0+1,c=new Uint8Array(w*h*4);for(let y=0;y<h;y++)c.set(d.subarray(((y0+y)*W+x0)*4,((y0+y)*W+x0+w)*4),y*w*4);add(f+'.'+n,c,w,h,x0,y0);P=D;for(const e of q.flames)if(!was.has(e+'')){was.add(e+'');fl.push([...e,f+'.'+n])}}}
  add('rails',show(rails()),W,H,0,0);for(const k in bits)add('bit/'+k,show(bits[k]),bits[k].w,bits[k].h,0,0);
  fs.writeFileSync(OUT+'.bin',Buffer.concat(out));fs.writeFileSync(OUT+'.json',JSON.stringify({list,flames:fl}));console.log('drawn in',((Date.now()-t0)/1000).toFixed(1)+'s')}
