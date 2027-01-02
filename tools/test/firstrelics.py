"""The three Relics that used to be given away (1 Jan 2027): First Blood, Tithe Box and Grave Lantern are earned now, and anybody who'd already played keeps them"""
import json, sys; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from gs import G
ASC = "(()=>{Object.assign(GT_DEV,{tpl:null,oath:null,seed:3});gtStartTest('climb',2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true})()"
bad = []
def say(ok, what, got=''): print('ok  ' if ok else 'FAIL', what, '' if ok else got); ok or bad.append(what)
T = "['first','tithe','lantern']"
with G(w=1280, h=800) as g:
    js = lambda s: json.loads(g.ev(f"(()=>{{const R=(()=>{{{s}}})();return JSON.stringify(R===undefined?null:R)}})()"))
    g.frames(2); g.p.wait_for_timeout(300)
    say(js(f"localStorage.removeItem('gs2-run');return {T}.map(relOpen).concat(Object.keys(RELICS).some(relOpen))") == [False] * 4, 'somebody new starts with none')
    say(js(f"relSave({{runs:3}});return {T}.map(relOpen)") == [True] * 3, 'somebody who had already climbed keeps all three')
    say(js(f"localStorage.removeItem('gs2-run');relHad();const o=relRec();o.runs=5;relSave(o);return {T}.map(relOpen)") == [False] * 3, "somebody new doesn't get them later for having climbed")
    g.ev(ASC); g.frames(3)
    say(js("localStorage.removeItem('gs2-run');GT.newRel=[];GT.relics=[];return relOffer([])") is None, 'with none, nothing offers one')
    r = js("GT.test=false;GT.tally={};GT.newRel=[];S.active=troopers.find(t=>t.team===GT.me&&t.alive);const f=troopers.find(t=>t.team===GT.foe&&t.alive);f.hp=40;f.back=0;f.gin=1;const O=[];runHurt(f,40,59);O.push(relOpen('first'));runHurt(f,40,60);O.push(relOpen('first'));const m=S.active;O.push(relOpen('tithe'));for(let i=0;i<11;i++)runCrate(m);O.push(relOpen('tithe'));runCrate(f);O.push(relOpen('tithe'));runCrate(m);O.push(relOpen('tithe'));return O")
    say(r == [False, True, False, False, False, True], 'sixty in one hit, and twelve crates of your own', r)
    r = js("const a=S.active,t=troopers.find(q=>q.team===GT.me&&q!==a&&q.alive);t.hp=0;t.alive=false;S.phase='aim';S.fired=false;S.paused=false;a.air=false;graves.push({x:a.x+4,y:a.y,team:GT.me,name:t.name,rise:1});const b=relOpen('lantern');gtKneel();return [b,t.alive,t.hp,relOpen('lantern')]")
    say(r[0] is False and r[1] and r[3], 'kneeling for somebody', r)
    say(js("return !!relOffer([])"), 'and then they can turn up'); say(not g.err, 'no errors', g.err[:3])
print('all good' if not bad else f'{len(bad)} FAILED'); sys.exit(bool(bad))
