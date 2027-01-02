/* the hull, the deck and everything on them, for whoever needs a piece of the ship (hold.mjs, range.mjs). Same things as the Ark's own room (pixel.mjs) */
import{fs,raLight,v2h}from'./pixel.mjs';
const rn=(a,b=0,c=0)=>v2h(a|0,b|0,c|0);
const TINT=[[.95,.985,1.07],[.93,.98,1.1],[1.1,.97,.82],[1.04,.94,.84],[1.1,1.04,.9],[1.14,.88,.76],[.95,1.03,.88],[1.2,1.02,.66],[1.12,1.04,.88],[1.08,1.03,.92],[1.02,.98,.95]];
// one even light from up and to the left, so it only says which way things face. The lamps are the game's own
export function save(OUT,name,R,W,H,gain){raLight(R,[{x:W*.3,y:-1400,z:2600,r:9000,c:[1,1,1],i:1}]);const f=R.L[0].F,o=Buffer.alloc(W*H*4);for(let i=0;i<W*H;i++){if(!R.id[i])continue;const t=TINT[R.tn[i]]||TINT[0],j=i*4,v=R.em[i]?0:Math.pow(Math.min(1,f[i]*gain),.8);for(let c=0;c<3;c++)o[j+c]=Math.min(255,Math.round((R.em[i]?R.e[i*3+c]:v*t[c])*24)/24*255);o[j+3]=255}fs.writeFileSync(`${OUT}/${name}.raw`,o)}

/* the face of everything you can stand on: [what, x0, y0, x1, y1] */
export function front(R,A,list){const of=A.of;
  for(const[k,x0,y0,x1,y1]of list){const w=x1-x0,h=y1-y0;
    if(k==='hull'||k==='stern'||k==='house'){R.wall(x0,y0,w,h,k==='house'?.42:.46,{cw:21,ch:9,s:k.length});of('iron',()=>{if(k!=='hull'||w>60){R.box(x0,y0,w,4,.8,{b:1});for(let x=x0+9;x<x1-4;x+=23)A.rivet(x,y0+1)}});if(k==='stern'||k==='house')for(let x=x0+14;x<x1-10;x+=36)A.ball(x,y0+9,2.2)}
    else if(k==='deck'){of('wood',()=>{R.box(x0,y0,w,9,.52,{b:1});R.n++;for(let x=x0+7;x<x1;x+=15+rn(x,2)*9|0)for(let y=y0+1;y<y0+8;y++)R.put(x,y,.14)});of('iron',()=>{R.box(x0,y0+9,w,h-9,.5,{b:1});for(let x=x0+12;x<x1;x+=28)A.rivet(x,y0+11)})}
    else if(k==='bulk'||k==='beam'){of('iron',()=>{R.box(x0,y0,w,h,.44,{b:2});if(k==='beam'){R.box(x0,y1-8,w,8,.66,{b:1});for(let x=x0+12;x<x1-6;x+=18)A.rivet(x,y1-5);for(let x=x0+30;x<x1-20;x+=54)R.box(x,y0+4,5,h-14,.3,{b:1})}else for(let y=y0+8;y<y1-4;y+=14){A.rivet(x0+3,y);A.rivet(x1-5,y)}});if(k==='bulk')of('iron',()=>R.box(x0-3,y1-6,w+6,6,.72,{b:1}))}
    else if(k==='nest'||k==='plank'){of('wood',()=>{R.box(x0,y0,w,Math.max(4,h-4),.56,{b:1});R.n++;for(let x=x0+6;x<x1-2;x+=11+rn(x,2)*6|0)for(let y=y0+1;y<y0+h-4;y++)R.put(x,y,.16)});of('iron',()=>{R.box(x0,y1-4,w,4,.5,{b:1});for(let x=x0+6;x<x1;x+=18)A.rivet(x,y1-3)})}
    else if(k==='post')of('oak',()=>R.cyl(x0,y0,w,h,.42,{band:34}));
    else if(k==='rock')R.wall(x0,y0,w,h,.4,{cw:24,ch:11,s:x0%7});
    else if(k==='foot')of('iron',()=>{R.cyl(x0,y0,w,h,.56);R.box(x0,y0,w,3,.74,{b:1});for(const u of[6,16,w-18,w-8])A.rivet(x0+u,y0+5)});
    else if(k==='chest')A.chest(x0,y1,w,h,.5,{star:h>30});else A.crate(x0,y1,w,h,.54)}
}
