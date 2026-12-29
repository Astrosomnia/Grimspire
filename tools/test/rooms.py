"""The rooms between floors added from 30 Dec on: the Armoury first. python3 tools/test/rooms.py [folder for pictures]"""
import json, sys
from gs import G
bad = 0; OUT = sys.argv[1] if len(sys.argv) > 1 else ''
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
RUN = "window.RUN=o=>{localStorage.clear();const r=relRec();r.met=1;relSave(r);gtStart(true);GT.test=false;GT.oath='pyre';gtFloor();let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;S.phase='over';GT.panes={};GT.hue={};GT.roster=[{name:'Corvin',hp:80},{name:'Castor',hp:60}];Object.assign(GT,o)};window.OPEN=k=>{window.DONE=0;roomOpen(k,()=>{window.DONE=1})};window.CARDS=q=>[...document.querySelectorAll(q||'#gtPickL .rcard')]"
for w, h, ph in ((1366, 768, False), (390, 844, True)):
    with G(w=w, h=h, phone=ph) as g:
        js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
        def shot(n):
            g.frames(4); g.p.wait_for_timeout(250); g.frames(4)
            if OUT: g.shot(f'{OUT}/{n}_{w}.png')
        g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN); t = f'{w}: '
        # ---- the Armoury
        r = js("RUN({glass:0});const a=ROOMS.arms.ok(1),b=ROOMS.arms.ok();GT.glass=4;const c=ROOMS.arms.ok();GT.oath='gunner';return [a,b,c,ROOMS.arms.ok(1)]")
        say(r == [True, False, True, False], t + 'Armoury: the map can promise it, but never a door you cannot afford, and never for a Gunner', r)
        g.ev("RUN({glass:30,had:{bolter:1,mine:1,nuke:1},inv:{mine:1}});OPEN('arms')"); shot('arms')
        r = js("const c=CARDS();return [c.length,CARDS('.garms.small .rcard').length,c.every(b=>b.getBoundingClientRect().right<=innerWidth),document.querySelectorAll('.wgun .lit').length]")
        say(r[:3] == [6, 2, True], t + 'three guns, one in the cage, and more for the two you carried', r)
        r = js("const c=()=>CARDS('.garms:not(.small) .rcard'),m=()=>CARDS('.garms.small .rcard'),O=[];c()[0].click();O.push(GT.glass,Object.keys(GT.inv).length,c()[0].disabled);m()[0].click();O.push(GT.glass,GT.inv.bolter);m()[0].click();O.push(GT.glass,GT.inv.bolter);c()[3].click();O.push(GT.glass);c()[1].click();O.push(GT.glass,c()[1].classList.contains('no'));return O")
        say(r == [24, 2, True, 20, 2, 16, 4, 2, 2, True], t + 'prices, one of each off the wall, as much ammo as you can pay for, and nothing you cannot', r)
        shot('arms2')
        g.ev("[...document.querySelectorAll('#gtPickL>button.go')].pop().click()"); say(g.ev('window.DONE') == 1, t + 'and back up')
        # ---- a gun you've run dry
        r = js("RUN({});S.phase='aim';S.team=GT.me;S.active=troopers.find(t=>t.team===GT.me);const A=S.ammo[GT.me];GT.had={};for(const k of ['bolter','las','scatter'])A[k]=0;A.bolter=1;useAmmo(WP.bolter);buildArsenal();const T=id=>document.querySelector('#agrid .tile[data-w='+id+']');const b=T('bolter');showArsDetail(WP.bolter);return [A.bolter,!!b,b&&b.getAttribute('aria-disabled'),b&&b.querySelector('i')&&b.querySelector('i').textContent,!!T('las'),/Armoury/.test($('#adet p').textContent),$('#aArm').disabled]")
        say(r == [0, True, 'true', '0', False, True, True], t + 'an empty gun goes grey and stays. One you never had is not there', r)
        r = js("const m=troopers.find(t=>t.team===GT.me);GT.had={las:1};S.ammo[GT.me].las=0;let n=0;for(let i=0;i<200;i++){gtCrate({type:'arms',x:0,y:0},m);if([...document.querySelectorAll('#gtPickL button')].some(b=>/empty one/.test(b.textContent)))n++;$('#gtPick').hidden=true;S.paused=false}return n")
        say(80 <= r <= 180, t + 'and crates are likelier to have more for it', r)
        say(not g.err, t + 'no errors', g.err[:4])
print('all good' if not bad else f'{bad} BAD'); sys.exit(bad > 0)
