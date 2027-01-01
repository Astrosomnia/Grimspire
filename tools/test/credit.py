"""Whose kill it is when water or fire finishes somebody later (31 Dec 2026). python3 tools/test/credit.py"""
import json, re
from pathlib import Path
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
P = (Path(__file__).parent / 'panes.py').read_text()
START = re.search(r'^START = "(.*?)"#', P, re.M).group(1); HELP = re.search(r'HELP = r"""(.*?)"""', P, re.S).group(1)
# a slope into shallow water on the right, and dry ground on the left. theirs(): the same moment, on the other side's turn
MORE = r"""GT.test=false;window.KEEP=solid.slice();
window.L=()=>{solid.set(KEEP);T.stage('butcher',90,60);T.f=troopers.filter(o=>o.team===GT.foe&&!o.warden).slice(0,2);const s=Math.round(sump);for(let x=0;x<W;x++)for(let y=0;y<H;y++)solid[y*W+x]=y>=(x<600?s-120:s+18)?1:0;rimDirty=true;
 fires.length=0;S.ev=null;S.rose=[[],[],[],[]];S.feat=S.lateF=null;S.stats.kills=S.stats.kills.map(()=>0);S.stats.ff=S.stats.ff.map(()=>0);S.stats.dealt=S.stats.dealt.map(()=>0);GT.feats={};GT.tally={};
 for(const o of troopers){o.hbW=o.hbT=undefined;o.wetBy=o.litBy=o.gtBurnBy=undefined;o.gtBurn=o.burn=o.fcd=0;o.inW=0;o.wet=false;o.blood=0;o.kLate=0}
 troopers.filter(o=>o.team===GT.me).forEach((o,i)=>{o.x=100+i*40;o.y=s-121});T.f.forEach((o,i)=>{o.x=400+i*40;o.y=s-121;o.gin=1;o.alive=true;o.hp=90;o.kc=0})};
window.wade=f=>{f.x=800;f.y=sump+2;f.air=true;f.vy=40;enterWater(f);if(!f.wet)throw Error('not shallow')};
window.soak=(f,n=400)=>{for(let i=0;i<n&&f.alive&&f.hp>0;i++){updSwim(f,1/60)}if(f.wet&&f.alive&&f.hp<=0)updSwim(f,1/60)};
window.turnTo=(team,t)=>{S.turnN++;S.team=team;S.active=t;S.phase='aim'};
window.tot=()=>[S.stats.kills[GT.me],S.stats.kills[GT.foe],S.rose[GT.me].filter(c=>c===7).length,S.rose[GT.foe].length,GT.feats.drown||0,GT.feats.sin||0,GT.tally.drown||0]"""
with G(w=1280, h=720) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{L();const me=S.active,[f,q]=T.f;{c}}})())"))
    g.frames(2); g.ev(START); g.ev(HELP); g.ev(MORE + ";1")
    KNOCK = "shove(f,200,-50);wade(f);f.hp=8;"
    r = js(KNOCK + "turnTo(GT.foe,q);soak(f);return [f.alive].concat(tot(),S.stats.ff[GT.foe],S.active===q)")
    say(r == [False, 1, 0, 1, 0, 0, 0, 1, 0, True], 'knocked into the shallows, and the water finishes them on their own side\'s turn: your kill and its glass, and not Baptised', r)
    r = js(KNOCK + "for(let i=0;i<7;i++)turnTo(i%2?GT.me:GT.foe,i%2?me:q);turnTo(GT.foe,q);soak(f);return tot()")
    say(r == [1, 0, 1, 0, 0, 0, 1], 'however many turns it takes', r)
    r = js(KNOCK + "turnTo(GT.foe,q);S.phase='event';S.active=null;soak(f);return tot()")
    say(r == [1, 0, 1, 0, 0, 0, 1], 'and between turns, with nobody up', r)
    r = js(KNOCK + "soak(f);return tot()")
    say(r == [1, 0, 1, 0, 0, 0, 1], 'on your own turn it is paid once, the usual way', r)
    r = js("turnTo(GT.foe,q);wade(f);f.hp=8;soak(f);return tot().slice(0,3).concat(tot()[4],tot()[6])")
    say(r == [0, 0, 0, 0, 0], 'waded in by themselves: nobody\'s', r)
    r = js("turnTo(GT.foe,q);wade(f);f.hp=8;turnTo(GT.me,me);soak(f);return tot()")
    say(r == [0, 0, 0, 0, 0, 0, 0], 'nor is it yours for happening on your turn', r)
    r = js("S.phase='event';S.active=null;wade(f);f.hp=8;turnTo(GT.foe,q);soak(f);return tot().slice(0,3)")
    say(r == [0, 0, 0], 'the sump came up to them: nobody\'s', r)
    r = js(KNOCK + "f.hp=60;f.wet=false;f.y=sump-125;f.x=300;turnTo(GT.foe,q);turnTo(GT.me,me);turnTo(GT.foe,q);f.hp=8;wade(f);soak(f);return tot().slice(0,3)")
    say(r == [0, 0, 0], 'got out, and walked back in on a later turn: not yours any more', r)
    r = js("turnTo(GT.foe,q);wade(f);turnTo(GT.me,me);hurt(f,10);f.hp=8;turnTo(GT.foe,q);soak(f);return tot().slice(0,3)")
    say(r == [1, 0, 1], 'already in the water when you shot them: yours', r)
    r = js("const m=troopers.find(o=>o.team===GT.me&&o!==me);turnTo(GT.foe,q);shove(m,200,-50);wade(m);m.hp=8;turnTo(GT.me,me);soak(m);return [m.alive,S.stats.kills[GT.foe],S.stats.kills[GT.me],S.stats.ff[GT.me],GT.feats.sin||0]")
    say(r == [False, 1, 0, 0, 0], 'the same the other way round: one of yours they put in the water is theirs', r)
    r = js("shove(f,200,-50);f.inW=0;wetMark(f);f.inW=1;f.hp=5;turnTo(GT.foe,q);slowly('water',()=>hurt(f,5,true));return [f.hp].concat(tot())")
    say(r == [0, 1, 0, 1, 0, 0, 0, 0], 'chest-deep in a pool: a kill, and not a drowning unless they go under', r)
    DEEP = "for(let x=600;x<W;x++)for(let y=0;y<H;y++)solid[y*W+x]=0;"
    r = js("shove(f,200,-50);" + DEEP + "f.x=800;f.y=sump+2;enterWater(f);return [f.alive].concat(tot())")
    say(r == [False, 1, 0, 1, 0, 1, 0, 1], 'straight into the deep: Baptised', r)
    r = js(KNOCK + "turnTo(GT.foe,q);" + DEEP + "soak(f,3);return [f.alive].concat(tot())")
    say(r == [False, 1, 0, 1, 0, 1, 0, 1], 'knocked into the shallows, and the deep has them on a later turn: Baptised', r)
    # ---- burning
    r = js("gtIgnite(f,15);f.hp=5;turnTo(GT.foe,q);S.phase='event';S.active=null;gtBurnOne(f);return [f.hp].concat(tot())")
    say(r[:4] == [0, 1, 0, 1] and r[5] == 0 and r[6] == 0, 'set Burning, and it kills them between turns: your kill and its glass', r)
    r = js("gtIgnite(f,15);f.hp=5;turnTo(GT.foe,q);burnTrooper(f,0);S.active=null;gtBurnOne(f);return GT.kills!==undefined&&f.gtBurnBy===troopers.indexOf(me)")
    say(r is True, 'who lit it is remembered', r)
    FIRE = "const s=()=>{for(let i=0;i<300&&f.hp>0;i++){burnTrooper(f,3,0,0,fires[0]?fires[0].by:-1);time+=.6}};"
    r = js(FIRE + "addFire(f.x,f.y-1,troopers.indexOf(me));f.hp=8;turnTo(GT.foe,q);s();return [f.hp].concat(tot())")
    say(r[:4] == [0, 1, 0, 1] and r[6] == 0, 'standing in flames you laid, on their turn: yours', r)
    r = js(FIRE + "addFire(f.x,f.y-1);f.hp=8;turnTo(GT.foe,q);s();return tot().slice(0,3)")
    say(r == [0, 0, 0], 'a fire nobody laid: nobody\'s', r)
    # ---- what hangs off it
    r = js(KNOCK + "GT.relics=['stone'];crates.length=0;turnTo(GT.foe,q);soak(f);const n=crates.length;GT.relics=[];return n")
    say(r == 1, 'the Weeping Stone still pays', r)
    r = js("S.feat=null;shove(f,200,-50);wade(f);f.hp=8;shove(q,200,-50);wade(q);q.hp=8;turnTo(GT.foe,troopers.find(o=>o.team===GT.foe&&o!==f&&o!==q));S.active.alive=true;soak(f);soak(q);return tot().concat(GT.feats.two||0)")
    say(r == [2, 0, 2, 0, 0, 0, 2, 0], 'two of them: two kills, but not Two at once', r)
    say(not g.err, 'no errors', g.err[:4])
print('all good' if not bad else f'{bad} failed')
