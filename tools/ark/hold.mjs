/* the wake-up's pictures: the Ark below deck, drawn with the Ark's own things (pixel.mjs), one of its pixels to one of the map's.
   back: what's behind you. front: the face of everything you can stand on. Where things are comes from WK in src/v2/wake.js, so move them there and run tools/ark/hold.py again.
     node tools/ark/hold.mjs OUT */
import{fs,raNew,raLight,v2h,things}from'./pixel.mjs';import vm from'node:vm';
const OUT=process.argv.at(-1),src=fs.readFileSync(new URL('../../src/v2/wake.js',import.meta.url),'utf8'),i0=src.indexOf('const WK='),WK=vm.runInNewContext('('+src.slice(i0+9,src.indexOf('\nconst WKSAY'))
  .replace(/;\s*(\/\*[\s\S]*)?$/,'')+')'),W=WK.w,H=WK.h,D=WK.deck,F=WK.floor,rn=(a,b=0,c=0)=>v2h(a|0,b|0,c|0);
const TINT=[[.95,.985,1.07],[.93,.98,1.1],[1.1,.97,.82],[1.04,.94,.84],[1.1,1.04,.9],[1.14,.88,.76],[.95,1.03,.88],[1.2,1.02,.66],[1.12,1.04,.88],[1.08,1.03,.92],[1.02,.98,.95]];
// one even light from up and to the left, so it only says which way things face. The lamps are the game's own
function save(name,R,gain){raLight(R,[{x:W*.3,y:-1400,z:2600,r:9000,c:[1,1,1],i:1}]);const f=R.L[0].F,o=Buffer.alloc(W*H*4);for(let i=0;i<W*H;i++){if(!R.id[i])continue;const t=TINT[R.tn[i]]||TINT[0],j=i*4,v=R.em[i]?0:Math.pow(Math.min(1,f[i]*gain),.8);for(let c=0;c<3;c++)o[j+c]=Math.min(255,Math.round((R.em[i]?R.e[i*3+c]:v*t[c])*24)/24*255);o[j+3]=255}fs.writeFileSync(`${OUT}/${name}.raw`,o)}

/* ---- behind ---- */
{const R=raNew(W,H),fl=[],L=[],A=things(R,fl,L),of=A.of,rib=(x,y0,y1,w=12)=>of('iron',()=>{R.box(x,y0,w,y1-y0,.34,{b:1});R.box(x+3,y0,w-6,y1-y0,.22,{b:1});for(let y=y0+10;y<y1-4;y+=22){A.rivet(x+1,y,.7);A.rivet(x+w-3,y,.7)}}),
  pipe=(P,w=6,k=.4)=>A.tube(P,w,k);
  // the hull, course on course, and darker up under the deck
  /* more of her behind everything, for when you've made a hole */R.wall(330,604,1470,296,.15,{cw:17,ch:8,s:11});R.wall(346,614,1214,156,.25,{cw:17,ch:8,s:4});R.dark(346,614,1214,156,(i,j)=>.5+.5*Math.min(1,j/70));R.wall(1200,770,180,110,.2,{cw:17,ch:8,s:9});
  for(const x of[346,432,552,640,716,816,1016,1086,1116,1410,1480,1548])rib(x,614,770);
  // pipes the length of her
  pipe([[346,627],[1560,627]],7,.42);pipe([[346,638],[700,638]],4,.34);pipe([[716,638],[1100,638]],4,.34);for(let x=372;x<1550;x+=68)A.flange(x,622,5,11);
  // the vats. Theirs are lit, yours is the one on the left
  WK.vats.forEach((x,i)=>{pipe([[x,690],[x,630]],6,.46);A.flange(x-5,664,10,4);pipe([[x-13,708],[x-17,702],[x-17,640]],3,.34);of('iron',()=>{R.cyl(x-5,686,10,8,.56,{band:4});R.n++;for(let j=0;j<12;j++){const hw=Math.round(6+Math.sqrt(1-Math.pow(1-j/12,2))*10);for(let u=-hw;u<hw;u++)R.put(x+u,693+j,.52,u/hw*.95,-.7+j*.05)}R.cyl(x-17,705,34,7,.62);R.cyl(x-15,712,30,4,.4);for(const u of[-14,-7,6,13])A.rivet(x+u,708)});
    R.n++;for(let j=0;j<44;j++)for(let u=-13;u<13;u++){const v=(u+.5)/13,q=1-Math.abs(v)*.55,c=i?[.2,.5,.46]:[.07,.14,.14];R.glow(x+u,716+j,1,1,c.map(k=>k*q*(.75+.25*(j/44))))}R.n++;for(let j=3;j<41;j++){R.glow(x-11,716+j,1,1,i?[.62,.92,.86]:[.24,.34,.34]);if(j>6&&j<26)R.glow(x-9,716+j,1,1,i?[.36,.7,.64]:[.16,.24,.24])}
    of('iron',()=>{for(const u of[-16,13])R.cyl(x+u,714,3,47,.56)})});
  A.plank(630,706,54);A.books(634,706,20,13);A.jar(660,706,8,11,.3);A.bottle(674,706,12,.34);A.plank(630,736,54);A.chest(634,736,22,14,.46);A.coil(670,730,5,.5);A.barrel(652,770,18,24,.4);
  // the hold: shelves, things under nets, lamps
  A.post(734,654,3,116);A.post(790,654,3,116);for(const y of[676,706,736])A.plank(732,y,63);A.crate(738,676,20,14,.44);A.trunk(762,676,24,15,.44);A.books(738,706,26,14);A.jar(768,706,9,13,.3);A.bottle(784,706,12,.36);A.chest(738,736,26,15,.46);A.crate(768,736,18,16,.4,{x:0});A.barrel(742,770,18,24,.42);A.barrel(764,770,18,24,.36);
  A.plank(842,690,40);A.flat(846,690,18,3);A.jar(868,690,9,13,.3);A.chain(858,614,52);A.chain(1000,614,70);A.lantern(1040,640);A.chain(1040,614,26);A.lantern(770,636);A.chain(770,614,22);A.coil(1066,706,9,.5);A.plank(1052,718,32);A.barrel(1030,770,18,24,.34);
  // the flooded hold
  A.lantern(1150,640);A.chain(1150,614,26);A.lantern(1446,646);A.chain(1446,614,32);A.plank(1130,712,44);A.crate(1134,712,16,12,.4);A.bottle(1160,712,12,.3);A.trunk(1460,770,30,17,.4);A.barrel(1426,770,18,24,.38);for(const x of[1224,1290,1356])rib(x,690,880,10);
  of('iron',()=>{/* the way up */for(const x of[WK.hatch[0]-3,WK.hatch[1]])R.box(x,D+2,3,F-D-2,.5,{b:1})});
  // on deck: two masts with nothing left on them, and the rail
  for(const[x,y,w]of[[760,250,10],[1310,214,11]]){of('oak',()=>R.cyl(x,y,w,D-y,.3,{band:37}));of('iron',()=>{for(const q of[y+40,y+150,D-40])R.box(x-2,q,w+4,5,.5,{b:1})});of('oak',()=>R.cyl(x-74,y+52,150+w,6,.3));for(const s of[-1,1])for(const o of[70,120])A.curve(t=>[x+w/2+s*o*t,y+20+(D-y-20)*t+Math.sin(t*Math.PI)*-6],1.4,.26,'cloth',{st:.004});A.pennant(x-60,y+58,22,46,1);A.pennant(x+30,y+58,16,30,0)}
  of('iron',()=>{for(let x=352;x<1590;x+=34)if(rn(x,3)>.16)R.box(x,D-20,3,20,.3,{b:1});for(let x=352;x<1590;x+=34)if(rn(x,3)>.16&&rn(x+34,3)>.16&&x<1550)R.box(x,D-21,37,3,.36,{b:1})});
  // a way in, at the top of the hole in the Spire
  {const[cx,y]=WK.out,w=34,h=56;R.arch(cx-w/2,y-h,w,h,.62,3,{vou:8,d:4});R.n++;R.lan(cx-w/2,y-h,w,h,(a,b,e)=>{const q=Math.min(1,.45+e/16);R.glow(a,b,1,1,[1*q,.78*q,.46*q])},{open:1})}
  for(const[a,b,y]of WK.ledge)if(a<100)A.candle(a+12,y,8);else A.candle(b-14,y,7);
  save('back',R,2.3)}

/* ---- in front ---- */
{const R=raNew(W,H),fl=[],L=[],A=things(R,fl,L),of=A.of;
  for(const[k,x0,y0,x1,y1]of WK.solid){const w=x1-x0,h=y1-y0;
    if(k==='hull'||k==='stern'||k==='house'){R.wall(x0,y0,w,h,k==='house'?.42:.46,{cw:21,ch:9,s:k.length});of('iron',()=>{if(k!=='hull'||w>60){R.box(x0,y0,w,4,.8,{b:1});for(let x=x0+9;x<x1-4;x+=23)A.rivet(x,y0+1)}});if(k==='stern'||k==='house')for(let x=x0+14;x<x1-10;x+=36)A.ball(x,y0+9,2.2)}
    else if(k==='deck'){of('wood',()=>{R.box(x0,y0,w,9,.52,{b:1});R.n++;for(let x=x0+7;x<x1;x+=15+rn(x,2)*9|0)for(let y=y0+1;y<y0+8;y++)R.put(x,y,.14)});of('iron',()=>{R.box(x0,y0+9,w,h-9,.5,{b:1});for(let x=x0+12;x<x1;x+=28)A.rivet(x,y0+11)})}
    else if(k==='bulk'||k==='beam'){of('iron',()=>{R.box(x0,y0,w,h,.44,{b:2});if(k==='beam'){R.box(x0,y1-8,w,8,.66,{b:1});for(let x=x0+12;x<x1-6;x+=18)A.rivet(x,y1-5);for(let x=x0+30;x<x1-20;x+=54)R.box(x,y0+4,5,h-14,.3,{b:1})}else for(let y=y0+8;y<y1-4;y+=14){A.rivet(x0+3,y);A.rivet(x1-5,y)}});if(k==='bulk')of('iron',()=>R.box(x0-3,y1-6,w+6,6,.72,{b:1}))}
    else if(k==='foot')of('iron',()=>{R.cyl(x0,y0,w,h,.56);R.box(x0,y0,w,3,.74,{b:1});for(const u of[6,16,w-18,w-8])A.rivet(x0+u,y0+5)});
    else if(k==='chest')A.chest(x0,y1,w,h,.5,{star:h>30});else A.crate(x0,y1,w,h,.54)}
  {const[a,b,c,d]=WK.crack;of('oak',()=>{R.box(a,b,c-a,d-b,.4,{b:1});R.n++;for(const y of[b+9,b+22,b+35])for(let x=a;x<c;x++)R.put(x,y,.12)})}
  save('front',R,1.75)}
