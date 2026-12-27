/* ==== THE PRIOR'S WALLS (27 Dec, Jarred: "The Prior often shoots his own feet ... Okay let's give him walls and a Lancet.")
   He carries only the Lancet now (GT_FOES.prior.kit). At the start of each of his turns, if one of your squad is within PRIORW.near, a wall goes
   up beside him on that side: a slab PRIORW.h tall, the Fabricator's girder stood on end (stampGirder), so it's stone you can blow through or lob
   over. His own blasts on his own turn don't touch him (priorOwn, in explode). At most PRIORW.max a floor, never on top of anyone, never where a wall already stands. Called from beginTurn, so it's in the sim. */
var PRIORW={near:450,gap:52,h:96,max:3};
// his own blasts never touch him: the Lancet's slug ends in a small blast, and with a wall at his elbow it went off in his face (27 Dec, seen in runs)
const priorOwn=t=>!!(t.prior&&t===S.active&&S.cfg&&S.cfg.gaunt);
function priorWall(){const p=S.active;if(!p||!p.prior||!p.alive||p.hp<=0||p.air||p.wet||!(S.cfg&&S.cfg.gaunt&&GT))return;if((p.walls||0)>=PRIORW.max)return;
  let t=null,d=PRIORW.near;for(const o of troopers)if(o.alive&&o.hp>0&&o.team===GT.me){const e=Math.hypot(o.x-p.x,(o.y-p.y)*1.3);if(e<d){d=e;t=o}}if(!t)return;
  const s=Math.sign(t.x-p.x)||p.face||1,x=Math.round(p.x+s*PRIORW.gap),y=Math.round(p.y+4-PRIORW.h/2);if(x<8||x>W-8||y-PRIORW.h/2<4||p.y+4>sump-4)return;
  for(const g of girders)if(Math.abs(g.x-x)<40&&Math.abs(g.y-y)<PRIORW.h)return;
  for(const o of troopers)if(o.alive&&Math.abs(o.x-x)<14&&o.y>y-PRIORW.h/2&&o.y-BH<y+PRIORW.h/2)return;
  stampGirder({x,y,rot:Math.PI/2,len:PRIORW.h/96});p.walls=(p.walls||0)+1;p.face=s;
  for(let i=0;i<18;i++)parts.push({k:'mote',x:x+rnd(-6,6),y:y+PRIORW.h/2-rnd(0,PRIORW.h),vx:rnd(-30,30),vy:rnd(-50,-5),life:rnd(.4,.9),max:.9,col:i%3?'#8a8f99':'#ff5a6a'});
  shake=Math.min(16,shake+4);sfx('fab');texts.push({x:p.x,y:p.y-62,txt:'The Prior walls himself in',life:1.6,col:'#ff8a96',small:true})}
