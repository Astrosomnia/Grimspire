/* every room, every way it can be, as plain pixels for build.py to pack.   PEOPLE=folder node tools/rooms/build.mjs OUT [room ...]
   base: the room with nothing lying in the wet of its floor    wet: what does, for the game to ripple    lit.<lamp>: what that lamp adds when it flares, for the game to flicker
   and a patch for each thing that can change: only the pixels that do */
import fs from'node:fs';import{raLight,expose,dither,W,H}from'./kit.mjs';
const[,,OUT,...only]=process.argv,F=(n,o={})=>Object.fromEntries(Array.from({length:n},(_,i)=>['f'+(i+1),Object.assign({fr:i+1},o)]));
const VIEWS={arms:{lit:['tube','fire','cage'],v:{...F(4),gone:{gone:1}}},lend:{lit:['mint','fire'],v:{...F(4),lid1:{lid:1},lid2:{lid:2},got:{got:1}}},priest:{lit:['fire','low'],v:{...F(3),mean:{mean:1},taken:{taken:1}}},mask:{lit:['lamp','fire'],v:{...F(4),mean:{mean:1}}},
  wax:{lit:['fire'],v:{brow:{pose:'brow'},left:{pose:'left'},right:{pose:'right'},frontUp:{pose:'frontUp'},sideL:{pose:'sideL'},sideR:{pose:'sideR'},backUp:{pose:'backUp'},back:{pose:'back'},seam:{seam:1},arrow:{arrow:1}}},
  altar:{lit:['blood','fire'],v:{g0:{gone:'100'},g1:{gone:'010'},g2:{gone:'001'}}},vat:{lit:['tank'],v:{empty:{body:0}}},confess:{lit:['booth','fire'],v:{done:{done:1}}},bell:{lit:['fire'],v:{ph1:{ph:1},ph2:{ph:2},ph3:{ph:3},snap:{snap:1}}}};
fs.mkdirSync(OUT,{recursive:true});
for(const k of only.length?only:Object.keys(VIEWS)){const t0=Date.now(),m=await import('./'+k+'.mjs'),V=VIEWS[k],out=[],list=[];let at=0;
  const add=(name,d,meta={})=>{let x0=W,y0=H,x1=-1,y1=-1;for(let i=0;i<W*H;i++)if(d[i*4+3]){const x=i%W,y=i/W|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0){console.log('  nothing in',k,name);return}const w=x1-x0+1,h=y1-y0+1,c=new Uint8Array(w*h*4);for(let y=0;y<h;y++)c.set(d.subarray(((y0+y)*W+x0)*4,((y0+y)*W+x0+w)*4),y*w*4);out.push(Buffer.from(c));list.push({name,at,x:x0,y:y0,w,h,...meta});at+=c.length};
  const info=E=>{const q={flames:E.flames.map(([x,y,s])=>[Math.round(x/2),Math.round(y/2),s])};for(const a of['eyes','tip','nib','fx','tank','desk','runs'])if(E[a])q[a]=JSON.parse(JSON.stringify(E[a]),(_,v)=>typeof v==='number'?Math.round(v):v);return q};
  const E=m.draw({});raLight(E.R,E.L);const e0=expose(E.R),B=dither(e0),I=info(E);add('base',B,{...I,head:E.head.map(Math.round),wetY:E.R.wetY});
  // light, as what it adds
  const more=(name,e1,N)=>{const q=new Float32Array(e1.length);for(let i=0;i<q.length;i++)q[i]=Math.max(0,e1[i]-e0[i]-.004);const d=dither(q,N);for(let i=0;i<W*H;i++)if(!d[i*4]&&!d[i*4+1]&&!d[i*4+2])d[i*4+3]=0;add(name,d)};
  more('wet',expose(E.R,{wet:.42}),15);for(const l of V.lit)more('lit.'+l,expose(E.R,{boost:{[l]:1.42}}),15);
  for(const n in V.v){const Q=m.draw(V.v[n]);raLight(Q.R,Q.L);const d=dither(expose(Q.R,{relit:n==='taken'}));let c=0;for(let i=0;i<W*H;i++){const j=i*4;if(d[j]===B[j]&&d[j+1]===B[j+1]&&d[j+2]===B[j+2])d[j+3]=0;else c++}const J=info(Q),x={};for(const a in J)if(JSON.stringify(J[a])!==JSON.stringify(I[a]))x[a]=J[a];add(n,d,x)}
  fs.writeFileSync(`${OUT}/${k}.bin`,Buffer.concat(out));fs.writeFileSync(`${OUT}/${k}.json`,JSON.stringify(list));console.log(k,list.length,'pieces',((Date.now()-t0)/1000).toFixed(1)+'s')}
