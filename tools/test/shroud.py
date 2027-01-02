"""The no-damage Deed and its Relic, Clean Shroud (1 Jan).   python3 tools/test/shroud.py [picture]"""
import json, sys
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:500])
RUN = "window.RUN=(rel,keep)=>{if(!keep)localStorage.clear();gtStart(true);GT.test=false;GT.relics=rel||[];gtFloor();let i=0;while((S.phase!=='aim'||S.team!==GT.me)&&i++<9000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;window.M=troopers.filter(t=>t.team===GT.me);window.F=troopers.filter(t=>t.team===GT.foe)}"
with G(w=1366, h=768) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())")); g.frames(2); g.p.wait_for_timeout(400); g.ev(RUN)
    r = js("RUN();const O=[];for(let i=0;i<3;i++){if(i)RUN([],1);runOver(true);O.push(relRec().tot.clean,relOpen('shroud'))}return O")
    say(r == [1, False, 2, False, 3, True], 'three clean floors, over any number of climbs, and the Relic is yours', r)
    r = js("const O=[],n=()=>(relRec().tot||{}).clean||0,T=f=>{RUN();f();runOver(true);O.push(n())};T(()=>hurt(M[0],1));T(()=>gtLand(M[0],12));T(()=>{M[0].hp=0;abyss(M[0])});T(()=>{GT.relics=['charter'];M[0].hp=40;runSave(M[0])});T(()=>hurt(F[0],30));T(()=>{M[0].clr=1;hurt(M[0],30)});T(()=>{});RUN();runOver(false);O.push(n());return O")
    say(r == [0, 0, 0, 0, 1, 1, 1, 0], 'a scratch, a fall, a drowning or a rescue spoils it. Hurting them, or a hit your white Pane took, does not. Losing never counts', r)
    r = js("RUN(['shroud']);const[a,b]=M,h=[a.hp,b.hp];hurt(a,3);const s=h[0]-a.hp;hurt(a,40);const t=h[0]-a.hp;hurt(b,20);const u=h[1]-b.hp;GT.floor=2;runFloor();const k=b.hp;hurt(b,50);return [s>0,t===s,u>0,b.hp===k]")
    say(r == [True, True, True, True], 'the first real hit does nothing, the next one lands, and it is back on the next floor', r)
    r = js("RUN(['shroud']);const a=M[0];a.clr=1;const h=a.hp;hurt(a,40);const c=a.clr;hurt(a,40);return [a.hp===h,c,a.clr]"); say(r == [True, 1, 0], 'it goes before a white Pane does', r)
    r = js("RUN(['shroud']);const h=F[0].hp;hurt(F[0],20);return h-F[0].hp>0"); say(r, 'and the Risen get nothing from it', r)
    r = js("RUN();{const o=relRec();o.scholar=1;relSave(o)}relShow('rel');const d=[...document.querySelectorAll('#relL .niche')];return [d.length,Object.keys(RELICS).length,d.some(e=>/without taking any damage/.test(e.textContent)),relIcon('shroud',3).width>0]"); say(r[0] == r[1] and r[2] and r[3], 'it is in the Reliquary with its Deed', r)
    if len(sys.argv) > 1:
        g.ev("const o=relRec();o.relics=['shroud'];relSave(o);relShow('rel')"); g.frames(3); g.p.wait_for_timeout(300); g.ev("[...document.querySelectorAll('#relL>*')].find(e=>/Clean Shroud/.test(e.textContent)).scrollIntoView()"); g.frames(2); g.shot(sys.argv[1])
    say(not g.err, 'no errors', g.err[:3])
print('all good' if not bad else f'{bad} BAD'); sys.exit(bad > 0)
