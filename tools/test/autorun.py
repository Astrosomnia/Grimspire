"""The machine plays both sides of Ascent floors, to compare builds. Not a stand-in for a person: it never says Amen and plays safe.
python3 tools/test/autorun.py [index.html] [floors 1,2,3,4] [templates bridge,open,climb,room] [seeds 3] [build none|exec|...]"""
import sys,json,time;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
game=sys.argv[1] if len(sys.argv)>1 else None
floors=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1,2,3,4').split(',')]
tpls=(sys.argv[3] if len(sys.argv)>3 else 'bridge,open,climb,room').split(',')
n=int(sys.argv[4]) if len(sys.argv)>4 else 3
build=sys.argv[5] if len(sys.argv)>5 else ''
if build=='none':build=''
rows=[]
with G(640,400,game=game) as g:
    g.frames(1)
    for fl in floors:
        for tpl in tpls:
            if fl==4 and tpl=='room':continue
            for sd in range(n):
                t=time.time()
                r=json.loads(g.ev("""(()=>{Object.assign(GT_DEV,{tpl:'%s',seed:%d});gtStartTest('%s',%d);S.ctl[GT.me]='c';let i=0,casts=0,err='';const L=gtL(),ft=GT.floor;let stall=0,lt=-1,ls=0;
                  try{while(S.phase!=='over'&&i++<60000){if(!$('#gtPick').hidden){const b=$('#gtPickL').children[0];if(b)b.click()}simStep([0,0,0,0,[]]);if(typeof V2R!=='undefined'){if(V2R.smash){casts++;V2R.smash=null}V2R.shards=[];V2R.feats=[]}if(S.turnN!==lt){lt=S.turnN;ls=i}else if(i-ls>7200){err='stall '+S.phase+' '+(S.active&&S.active.name);break}}}catch(e){err=e.stack.slice(0,300)}
                  const me=troopers.filter(o=>o.team===GT.me&&o.alive);return JSON.stringify({type:L.type,won:me.length>0&&S.phase==='over'&&(L.type!=='boss'||!troopers.some(o=>o.boss&&o.alive)),alive:me.length,hp:me.reduce((a,o)=>a+o.hp,0),turns:S.turnN,ticks:i,casts,feats:GT.feats||{},err})})()"""%(tpl,41000+sd*7,build,fl)))
                r.update(floor=fl,tpl=tpl,seed=sd);rows.append(r)
                if r['err'] or '-v' in sys.argv:print(r,flush=True)
                if g.err:print('PAGE',g.err[:2]);g.err.clear()
for fl in floors:
    R=[r for r in rows if r['floor']==fl]
    if R:print(f"floor {fl} {R[0]['type']:6} won {sum(r['won'] for r in R)}/{len(R)}  alive {sum(r['alive'] for r in R)/len(R):.1f}  hp {sum(r['hp'] for r in R)/len(R):.0f}  turns {sum(r['turns'] for r in R)/len(R):.0f}  secs {sum(r['ticks'] for r in R)/len(R)/60:.0f}  miracles {sum(r['casts'] for r in R)/len(R):.1f}")
