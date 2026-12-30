/* ==== OMENS (27 Dec, from the 2.4 doc. Jarred: "Like this a lot. But the reward is better than the risk"; "happy to move to Omens")
   A road can carry an omen: one of the curses already built, on your squad for the WHOLE floor (a curse lasts a few turns), shown on the road.
   Clear the floor and it pays OMW.pay white glass on top, a small fixed bonus. From floor 2, OMW.p of roads, never the Bellwarden's.
   The pool leaves out anything that bends gravity or throws (Moonfall, Slippery): that's still Jarred's call.
   Hooks: gtRoutes (omenRoll), the road buttons in gtSpire, gtSetup (omenStart), gtOver before glzPay (omenPay). The omen lives on the route,
   so a saved climb continues with the same one. EVERY NUMBER IS IN OMW. */
var OMW={p:.4,pay:3,pool:['dark','gale','soft','vol','water']};
const OMEN_SAY={dark:'Lights out, all floor',gale:'Full wind on your turns, all floor',soft:'Every blast digs twice as deep, all floor',vol:'Anyone who dies blows up, all floor',water:'The sump starts high'};
function omenRoll(r,st){if(!r||r.type==='boss'||r.type==='escape'||r.type==='collect'||st<2||!GT.knell&&Math.random()>=OMW.p)return;if(GT.knell)r.knell=1;// the Bell Rope: it's coming whichever way you go, and it pays nothing
  const k=GT.knell==='candle'?'dark':OMW.pool[Math.random()*OMW.pool.length|0];r.omen=k;if(GT.knell==='candle')r.candle=1;
  r.how=(r.how||[]).concat(['Omen. '+OMEN_SAY[k]+'. '+omenPays(r)])}
const omenPays=r=>r.candle?'Clear it, and the Priest pays you with a Relic.':r.knell?'The bell called this one. It pays nothing.':'Clear it for '+OMW.pay+' more glass.';
function omenStart(L){if(!L||!L.omen||!CU[L.omen]||!S.cu)return;const t=troopers.find(o=>o.team===GT.me&&o.alive&&!o.gone);if(!t)return;const e=cuNew(L.omen,t);if(!e)return;
  cuLand(e);if(CU[L.omen].at!=='now'&&S.cu.a.includes(e))e.left=99;texts.push({x:t.x,y:t.y-70,txt:'Cursed · '+CU[L.omen].n,life:2.6,col:'#ff8a96',small:true})}
function omenPay(){const L=gtL();if(!L||!L.omen||L.knell||!pnOn())return;const B=GT.broke||(GT.broke={});B.opal=(B.opal||0)+OMW.pay}
