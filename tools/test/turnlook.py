"""1 Jan 2027 (Jarred): on your turn the view pans to your trooper a little closer, then goes back to the zoom you had. And the arrow over them is half as big again.
python3 tools/test/turnlook.py [folder]   a folder gets pictures of it, wide and on a phone"""
import json, sys
from pathlib import Path
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:900])
out = sys.argv[1] if len(sys.argv) > 1 else ''
SET = """window.ST=(seed)=>{localStorage.clear();Object.assign(GT_DEV,{tpl:'open',seed:seed||3,oath:'marksman'});gtStartTest('',1);S.ctl[GT.me]='h';let i=0;while(!(S.phase==='aim'&&S.team===GT.me)&&i++<9000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;GT.lift=null;crates.forEach(c=>c.landed=true);S.camFree=false;TZ.k='';turnZ=0;cam.x=S.active.x>W/2?0:W-cw/scale;S.camSnap=true};
window.RUN=(n,f)=>{const O=[];for(let i=0;i<n;i++){if(f)f(i);updCamera(1/60);const a=S.active;O.push([+(scale/(baseScale*S.zoom)).toFixed(4),Math.round((a.x-cam.x)*scale-cw/2),Math.round((a.y-12-cam.y)*scale-(70+ch-(coarse?40:70))/2)])}return O};1"""
for name, kw in {'wide': dict(w=1366, h=768), 'phone': dict(w=390, h=844, phone=True)}.items():
    with G(**kw) as g:
        js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
        g.frames(2); g.p.wait_for_timeout(400); g.ev(SET); print('--', name)
        r = js("ST();const z=S.zoom;return [RUN(260),z,S.zoom,turnF()]"); K = [o[0] for o in r[0]]; top = max(K); at = K.index(top)
        say(1.2 < top < 1.26 and K[-1] == 1 and r[1] == r[2] and r[3] == 1, 'in by about a quarter, and back to exactly the zoom you had', [top, K[-1], r[1:]])
        say(at < 80 and next(i for i, k in enumerate(K) if i > at and k < 1.01) < 200, 'there within a second and a bit, back again inside three', [at, K[::12]])
        say(abs(r[0][at][1]) < 40, 'and on the trooper by the time it\'s closest', r[0][at])
        D = r[0][at:]; say(max(abs(D[i][1] - D[i - 1][1]) for i in range(1, len(D))) <= 3 and abs(D[-1][1]) < 40, 'pulling back out, they hold still in the middle', [D[0], D[-1]])
        step = max(abs(K[i] - K[i - 1]) for i in range(1, len(K))); say(step < .02, 'no jumps', step)
        r = js("ST();const A=RUN(40),z=turnF();S.moved=true;const B=RUN(50);return [z,turnF(),A.length]"); say(r[0] > 1.1 and r[1] < 1.01, 'move and it lets go at once', r)
        r = js("ST();RUN(40);S.active.aim+=.2;const B=RUN(50);return turnF()"); say(r < 1.01, 'so does aiming', r)
        r = js("ST();RUN(50);const z0=S.zoom,w=toWorld(cw*.3,ch*.4),s0=scale;setZoom(z0*1.02,cw*.3,ch*.4);const v=toWorld(cw*.3,ch*.4);const s1=scale;RUN(120);return [Math.hypot(v.x-w.x,v.y-w.y),s1/s0,S.zoom/z0,scale/(baseScale*S.zoom)]")
        say(r[0] < .5 and abs(r[1] - 1.02) < .001 and abs(r[2] - 1.02) < .001 and abs(r[3] - 1) < .001, 'scroll or pinch in the middle of it: no jump, and your new zoom is the one you get', r)
        r = js("ST();RUN(260);const k=TZ.k;const A=RUN(60);return [Math.max(...A.map(a=>a[0])),TZ.k===k]"); say(r == [1, True], 'once a turn', r)
        r = js("ST();S.turnN++;S.ctl[S.team]='c';const A=RUN(90);S.ctl[S.team]='h';return Math.max(...A.map(a=>a[0]))"); say(r == 1, 'not for the machine\'s turns', r)
        r = js("ST();$('#gtIntro').hidden=false;$('#gtIntro').classList.remove('out');const A=RUN(90);$('#gtIntro').hidden=true;const B=RUN(90);return [Math.max(...A.map(a=>a[0])),Math.max(...B.map(a=>a[0]))]")
        say(r[0] == 1 and r[1] > 1.2, 'it waits for the floor\'s card to go', r)
        r = js("ST();const h=()=>JSON.stringify([S.active.x,S.active.y,S.timer,S.wind,troopers.map(t=>[t.x,t.y,t.hp])]),a=h();RUN(200);return a===h()"); say(r, 'and nothing in the fight knows about it', r)
        if out:
            Path(out).mkdir(parents=True, exist_ok=True)
            g.ev("ST();S.paused=false;1")
            for n, k in (('a-start', 1), ('b-closest', 32), ('c-back', 75)):
                g.frames(k); g.p.wait_for_timeout(200); g.shot(f'{out}/turn-{name}-{n}.png')
            g.ev("VOX.now=[{t:S.active,s:'Mind the glass. All of it.',at:time-1.5,k:'floor'}];1"); g.frames(1); g.shot(f'{out}/turn-{name}-d-talk.png')
        say(not g.err, 'no errors', g.err[:3])
sys.exit(bad > 0)
