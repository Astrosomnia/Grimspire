"""2.0 determinism: the same inputs give the same battle whether or not anything is drawn, on a city map, a rock map, in the Nave and on both statues,
with every Miracle, an Amen, and a hand-over through a snapshot. Run: python3 tools/test/v2det.py"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
SCRIPT="""((draw,seed,snap,map)=>{
  time=0;S.lastBarrel=-9;GEN_TPL=null;const cfg0=Object.assign(mkCfg('hot',[0,1,2,3]),{mode:'hot',map});newGame('hot',seed,cfg0);
  const out=[];let n=0,amen=0;
  const step=(k=1,f=[0,0,0,0,[]])=>{for(let i=0;i<k;i++){simStep(f);n++;if(draw&&n%45===0){render(.016);roseFrame(.016)}}};
  const turn=()=>{let i=0;while(S.phase!=='aim'&&S.phase!=='over'&&i++<4000)step()};
  for(let q=0;q<11;q++){turn();if(S.phase==='over')break;step(20);const a=S.active;
    if(q%2===1){S.rose[S.team]=[0,1,2,3,4,5,6,7,8,0,1,2];selectWeapon('miracle');const f=troopers.filter(o=>o.alive&&foe(o.team,S.team)).sort((p,r)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(r.x-a.x,r.y-a.y))[0];S.target=f?{x:f.x,y:f.y}:null;tryFire();step(120,[1,0,0,0,[]])}
    else{a.aim=-1.05;a.face=q%4?1:-1;S.weapon[S.team]=q%4?'mortar':'frag';S.charge=.6;S.charging=true;launch();let i=0;while(projs.length&&projs[0].vy<-20&&i++<300)step();step(1,[0,1<<KBIT.indexOf('fire'),0,0,[]]);if(projs.some(p=>p.am===1))amen++}
    let i=0;while(S.phase==='resolve'&&i++<3000)step();if(S.phase==='resolve')out.push('STUCK '+q);
    out.push(stateHash());
    if(snap&&q===6){turn();const sn=snapState(),cf=S.cfg;if(draw){newGame('hot',99,cf);step(50)}projs=[];parts=[];loadState(sn);out.push('s'+stateHash())}else if(q===6){turn();out.push('s'+stateHash())}}
  return JSON.stringify({out,mir:S.turnN,alive:troopers.filter(t=>t.alive).map(t=>t.team+':'+t.hp).join(' '),amen,kind:KIND()})})"""
ok=True
with G(520,340) as g:
    g.frames(2)
    print('state fns:',g.ev("[typeof stateHash,typeof snapState,typeof loadState,typeof naveWant].join()"))
    g.ev("window.KIND=()=>S.nave&&S.nave.ch&&S.nave.ch.some(c=>c.lamp)||NS.tpl&&NS.tpl.kind==='colossus'?NS.tpl.k:S.nave?'nave':['spires','islands','canyon'].includes(S.layout)?'rock':'city'")
    # each map comes up the way a real match brings it up, by the seed or the map setting: forcing it with GEN_TPL isn't in the snapshot
    find="((want,map)=>{const c=Object.assign(mkCfg('hot',[0,1,2,3]),{mode:'hot',map});for(let s=31;s<400;s++){newGame('hot',s,c);if(KIND()===want)return s}return -1})"
    for kind,mp in (('city','open'),('rock','open'),('nave','any'),('saint','any'),('sleeper','colossus')):
        seed=g.ev(find+f"('{kind}','{mp}')")
        R=[json.loads(g.ev(SCRIPT+f"({d},{seed},{s},'{mp}')")) for d,s in ((0,0),(1,0),(0,1),(1,1))]
        same=R[0]==R[1]==R[2]==R[3] and R[0]['kind']==kind and R[0]['amen']>0 and not any('STUCK' in str(o) for o in R[0]['out']);ok&=same;print('PASS' if same else 'FAIL',kind,'seed',seed,'drawn, undrawn and reloaded all agree,',len(R[0]['out']),'checks,',R[0]['amen'],'Amens,',R[0]['alive'],flush=True)
        if not same:[print(r['kind'],r['out']) for r in R]
    print(g.err[:3])
sys.exit(0 if ok else 1)
