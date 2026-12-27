/* ==== TWO NEW OATHS (27 Dec, from the 2.4 doc. Jarred: Glass "Sick", Gunner "Love") ====
   Glass   Miracles take VOWW.glass.mir panes, not twelve, but you can never Consecrate. Every floor starts with VOWW.glass.lit panes lit
           (roseNeed in roseFull and roseCast, consCan, runFloor). The window still has twelve panes; the Miracle is ready once eight are lit
   Gunner  only the Mortar and the Frag Charge (and Tools, and a Miracle): every other weapon reads empty (gtGunLock in ammoOf). Both take a
           third mod (gtSock), the Forge stops offering Lancet mods, and you start with the Guillotine on the Mortar
   Both are offered with the other Oaths when a climb starts, and in the Confessional. EVERY NUMBER IS IN VOWW. */
var VOWW={glass:{mir:8,lit:2},gunner:{arms:['mortar','frag','miracle']}};
GT_OATHS.glass={name:'Oath of the Glass',sub:'Miracles take eight panes, but you can never Consecrate. Every floor starts with two panes lit'};
GT_OATHS.gunner={name:'Oath of the Gunner',sub:'Only the Mortar and the Frag Charge, and each takes a third mod. Start with the Guillotine on the Mortar'};
GT_OATH_GIFT.gunner=['mortar','guillo'];
function roseNeed(team){return S.cfg&&S.cfg.gaunt&&GT&&team===GT.me&&GT.oath==='glass'?VOWW.glass.mir:RW.n}
function gtGunLock(team,w){return!!(S.cfg&&S.cfg.gaunt&&GT&&GT.oath==='gunner'&&team===GT.me&&w&&w.cat!=='Tools'&&!VOWW.gunner.arms.includes(w.id))}

/* ==== THREE NEW RELICS (27 Dec, from the 2.4 doc. Jarred: Weeping Stone "Cool", Holy Water "Cool", Belfry Hook "a neat idea", if it can't grab the wrong people)
   Weeping Stone  a Risen drowned on your turn sends an arms crate down by parachute onto the nearest dry footing (runDrown)
   Holy Water     curses that last a few turns end one turn sooner on your squad (cuLand). The omens half waits for omens
   Belfry Hook    the Grapnel's hook catches a Risen if its head hits one before anything else, and hauls it toward you. Never your own squad, never
                  the Bellwarden. Stone first and it's the Grapnel as ever, so you aim past a Risen to swing, at it to grab (hookFly, updHook) */
Object.assign(VOWW,{stone:{drop:140},hook:{vx:420,vy:-260,heavyK:.55}});
RELICS.stone={n:'Weeping Stone',s:'Drown one of the Risen on your turn and an arms crate comes down near where it went under.',deed:'Drown three in one turn',k:'drown3',at:1};
RELICS.water={n:'Holy Water',s:'Curses that last a few turns end one turn sooner on your squad.',deed:'Be cursed three times in one run',k:'cursed',at:3};
RELICS.hook={n:'Belfry Hook',s:'Hit one of the Risen with the Grapnel\u2019s hook and it hauls them toward you. Hit stone first and it swings as usual.',deed:'Throw the Grapnel ten times in one run',k:'grapnel',at:10};
RELPX.stone=['....................','.......kkkkkk.......','.....kkssssssk......','....kssssssssskk....','...ksssSsssssssk....','...kssSkkSsssssk....','..ksssSccSssssssk...','..kssssccssssssSk...','..ksssscssssssSSk...','..ksssscsssssSSSk...','..kssssssssssSSSk...','..ksssssssssSSSSk...','...kssssssSSSSSk....','...kSssssSSSSSSk....','....kSSSSSSSSSk.....','.....kkSSSSSkk......','.......kkkkk........','........c...........','........C...........','....................'];
RELPX.water=['.........kk.........','........kwwk........','........kssk........','........kwwk........','.......kkwwkk.......','......kw....wk......','.....kw......wk.....','....kw........wk....','....kwcccccccCwk....','....kcccccccccCk....','....kcccwccccCCk....','....kccccccccCCk....','.....kcccccCCCk.....','......kkCCCCkk......','........kkkk........','....................','....................','....................','....................','....................'];
RELPX.hook=['.........ss.........','.........ss.........','.........ss.........','........kllk........','........kwlk........','........kllk........','.........kl.........','.........kl.........','...kk....kl....kk...','..klk....kl....klk..','..kl.....kl.....lk..','..kl.....kl.....lk..','..klk...klk....klk..','...kllkkllkkkkllk...','....kllllllllllk....','......kkkkkkkk......','....................','....................','....................','....................'];
// Weeping Stone: the nearest dry footing to where it went under, and a crate down onto it
function vowStone(t){if(!relHas('stone')||t.team!==GT.foe||!S.active||S.active.team!==GT.me)return;const L=tplStands(30,W-30,40,sump-14,true);if(!L.length)return;let b=L[0];for(const p of L)if(Math.abs(p[0]-t.x)<Math.abs(b[0]-t.x))b=p;
  crates.push({x:b[0],y:Math.max(20,b[1]-VOWW.stone.drop),vy:0,type:'arms',landed:false,para:true});texts.push({x:b[0],y:b[1]-60,txt:RELICS.stone.n,life:1.6,col:'#e6d3a0',small:true})}
function vowDrown3(){if(!relOn()||!S.active||S.active.team!==GT.me)return;const F=GT.fl||(GT.fl={});if(F.dn!==S.turnN){F.dn=S.turnN;F.dc=0}if(++F.dc===3)deed('drown3')}
// Belfry Hook: who the hook's head is in, if anyone
function vowHookAt(owner,x,y){if(!relHas('hook')||!owner||owner.team!==GT.me)return null;for(const o of troopers)if(o.alive&&o.hp>0&&o.team===GT.foe&&!o.warden&&!o.boss&&!o.wet&&Math.abs(o.x-x)<8&&y>o.y-BH-2&&y<o.y+1)return o;return null}
function vowHaul(t,o){S.hook=null;const k=gtWeight(o)>1?VOWW.hook.heavyK:1,s=Math.sign(t.x-o.x)||-o.face||1;o.vx=s*VOWW.hook.vx*k;o.vy=VOWW.hook.vy*k;o.air=true;o.skid=false;o.crouch=0;
  sparks(o.x,o.y-14,8);texts.push({x:o.x,y:o.y-50,txt:'Hooked',life:1.3,col:'#e6d3a0',small:true});sfx('rope');S.camSnap=true}
