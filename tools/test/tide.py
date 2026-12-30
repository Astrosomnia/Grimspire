"""The Tide (31 Dec 2026): the same threat on every kind of map. Nobody's under before two rises, somebody is after three, and most are by the end if they stay put.
python3 tools/test/tide.py"""
import json, sys
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
RUN = open(__file__.replace('tide.py', 'rooms.py')).read().split('RUN = "')[1].split('"\n')[0]
with G(640, 400) as g:
    g.frames(1); g.p.wait_for_timeout(300); g.ev(RUN); A = []
    for tpl in ('nave', 'bridge', 'climb', 'open', 'room', 'colossus'):
        L = json.loads(g.ev("""JSON.stringify((()=>{const O=[];for(let s=0;s<10;s++){Object.assign(GT_DEV,{tpl:'%s',seed:700+s*13});gtStart(true);GT.floor=3;GT.plan=[gtRoute(1,'purge','doc'),gtRoute(2,'purge','mod'),gtRoute(3,'tide','mod')];GT.plan[2].tpl='%s';GT.plan[2].seed=700+s*13;GT.roster=['A','B','C','D'].map(n=>({name:n,hp:100}));GT.oath='marksman';gtFloor();
          const lv=GT.tide.lv,m=troopers.filter(t=>t.team===GT.me&&t.alive),up=lv.map((y,k)=>(k?lv[k-1]:sump)-y);O.push([up,lv.map(y=>m.filter(t=>t.y>=y-4).length),gtTideNext()===lv[0]])}return O})())""" % (tpl, tpl)))
        A += L; print('   ', tpl, 'under after each rise:', ' '.join(''.join(map(str, x[1])) for x in L), '| rises', L[0][0])
    say(all(min(x[0]) >= 20 and max(x[0][1:]) <= 86 and x[2] for x in A), 'every rise counts, and after the first surge none is a wall', [x[0] for x in A if min(x[0]) < 20 or max(x[0][1:]) > 86])
    say(sum(x[1][0] == 0 for x in A) >= 55 and sum(x[1][1] <= 2 for x in A) >= 55, 'time to move first', [x[1] for x in A]); say(all(x[1][3] >= 1 for x in A) and sum(x[1][4] >= 2 for x in A) >= 52, 'and nobody can sit it out for long', [x[1] for x in A if x[1][3] < 1 or x[1][4] < 2])
    say(not g.err, 'no errors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
