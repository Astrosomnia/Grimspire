"""2.0 determinism: the same inputs give the same battle whether or not anything is drawn, on a normal map and in the Nave,
with every Miracle, an Amen, and a hand-over through a snapshot. Run: python3 tools/test/v2det.py"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
SCRIPT="""((draw,seed,snap)=>{
  time=0;S.lastBarrel=-9;GEN_TPL=null;const cfg0=Object.assign(mkCfg('hot',[0,1,2,3]),{mode:'hot'});newGame('hot',seed,cfg0);
  const out=[];let n=0,amen=0;
  const step=(k=1,f=[0,0,0,0,[]])=>{for(let i=0;i<k;i++){simStep(f);n++;if(draw&&n%45===0){render(.016);roseFrame(.016)}}};
  const turn=()=>{let i=0;while(S.phase!=='aim'&&S.phase!=='over'&&i++<4000)step()};
  for(let q=0;q<11;q++){turn();if(S.phase==='over')break;step(20);const a=S.active;
    if(q%2===1){S.rose[S.team]=[0,1,2,3,4,5,6,7,8,0,1,2];selectWeapon('miracle');const f=troopers.filter(o=>o.alive&&foe(o.team,S.team)).sort((p,r)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(r.x-a.x,r.y-a.y))[0];S.target=f?{x:f.x,y:f.y}:null;tryFire();step(120,[1,0,0,0,[]])}
    else{a.aim=-1.05;a.face=q%4?1:-1;S.weapon[S.team]=q%4?'mortar':'frag';S.charge=.6;S.charging=true;launch();let i=0;while(projs.length&&projs[0].vy<-20&&i++<300)step();step(1,[0,1<<KBIT.indexOf('fire'),0,0,[]]);if(projs.some(p=>p.am===1))amen++}
    let i=0;while(S.phase==='resolve'&&i++<3000)step();if(S.phase==='resolve')out.push('STUCK '+q);
    out.push(stateHash());
    if(snap&&q===6){turn();const sn=snapState(),cf=S.cfg;if(draw){newGame('hot',99,cf);step(50)}projs=[];parts=[];loadState(sn);out.push('s'+stateHash())}else if(q===6){turn();out.push('s'+stateHash())}}
  return JSON.stringify({out,mir:S.turnN,alive:troopers.filter(t=>t.alive).map(t=>t.team+':'+t.hp).join(' '),amen,nave:!!S.nave})})"""
ok=True
with G(520,340) as g:
    g.frames(2)
    print('state fns:',g.ev("[typeof stateHash,typeof snapState,typeof loadState,typeof naveWant].join()"))
    # the Nave has to come up by its own roll of the seed, as it does in a real match: forcing it with GEN_TPL isn't in the snapshot
    find="(want=>{const c=Object.assign(mkCfg('hot',[0,1,2,3]),{mode:'hot'});for(let s=31;s<400;s++){newGame('hot',s,c);if(!!S.nave===want)return s}return -1})"
    for nave in (0,1):
        seed=g.ev(find+('(true)' if nave else '(false)'));print('seed',seed)
        R=[json.loads(g.ev(SCRIPT+f"({d},{seed},{s})")) for d,s in ((0,0),(1,0),(0,1),(1,1))]
        same=R[0]==R[1]==R[2]==R[3] and R[0]['nave']==bool(nave) and R[0]['amen']>0 and not any('STUCK' in str(o) for o in R[0]['out']);ok&=same;print('PASS' if same else 'FAIL','nave' if R[0]['nave'] else 'open','drawn, undrawn and reloaded all agree,',len(R[0]['out']),'checks,',R[0]['amen'],'Amens,',R[0]['alive'])
        if not same:[print(r['out']) for r in R]
    print(g.err[:3])
sys.exit(0 if ok else 1)
