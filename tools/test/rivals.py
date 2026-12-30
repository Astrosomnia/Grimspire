"""Rivals (31 Dec 2026): another squad under its own name and colours, anyone but you. python3 tools/test/rivals.py [picture]"""
import json, sys
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
RUN = open(__file__.replace('rivals.py', 'rooms.py')).read().split('RUN = "')[1].split('"\n')[0]
with G(w=1200, h=720) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())")); g.frames(2); g.p.wait_for_timeout(500); C = js("return TEAM.map(t=>[t.name,t.col])"); g.ev(RUN)
    r = js("RUN({});const o=[];for(const me of[0,1,2,3]){GT.me=me;const s=new Set();for(let i=0;i<60;i++)s.add(gtRoute(2,'rivals','mod').rival);o.push([...s].sort().join(''))}return o"); say(r == ['123', '023', '013', '012'], 'anyone you are not', r)
    for who in (1, 2, 3):
        r = js(f"RUN({{}});GT.floor=2;GT.plan=[gtRoute(1,'purge','doc'),gtRoute(2,'rivals','mod')];const L=GT.plan[1];while(L.rival!=={who})Object.assign(L,gtRoute(2,'rivals','mod'));L.seed=5;gtFloor();let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);risenSkin();const F=troopers.filter(t=>t.team===GT.foe);return [GT.foe,F.length,F.some(t=>t.risen||t.gk),TEAM[GT.foe].col,L.how[0]]")
        g.frames(3, 33); n = js("return [...document.querySelectorAll('.tname')].map(e=>e.textContent)")
        say(r[:4] == [who, 4, False, C[who][1]] and C[who][0] in n and 'The Risen' not in n and C[who][0].replace('The ', '') in r[4], f'{C[who][0]}: four of them, their name, their colour', [r, n])
        if who == 1 and len(sys.argv) > 1: g.ev("$('#gtIntro').hidden=true;const f=troopers.find(t=>t.team===GT.foe);S.camFree=true;cam.x=f.x-cw/scale/2;cam.y=f.y-ch/scale/2"); g.frames(4, 33); g.shot(sys.argv[1])
    r = js("let i=0;const t0=S.turnN;while(S.turnN<t0+6&&S.phase!=='over'&&i++<40000){if(S.phase==='aim'&&S.team===GT.me){S.phase='end';S.wait=0}simStep([0,0,0,0,[]])}return [S.turnN>=t0+6||S.phase==='over']"); say(r == [True], 'they take their turns', r)
    r = js("GT.floor=3;GT.plan[2]=gtRoute(3,'purge','mod');gtFloor();let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);risenSkin();return [GT.foe,TEAM[GT.foe].col===RISEN.col,troopers.filter(t=>t.team===GT.foe).every(t=>t.risen)]"); g.frames(2, 33); n = js("return [...document.querySelectorAll('.tname')].map(e=>e.textContent)")
    say(r == [2, True, True] and 'The Risen' in n, 'and the floor after is the Risen again', [r, n]); g.ev("quitToTitle()"); g.frames(3, 33); r = js("return TEAM.map(t=>[t.name,t.col])"); say(r == C, 'every squad has its own colour back at the title', r)
    say(not g.err, 'no errors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
