"""The strangers' stories (30 Dec 2026): every meeting of all three, one a climb. python3 tools/test/strangers.py [folder for pictures]"""
import json, sys
from gs import G
bad = 0; OUT = sys.argv[1] if len(sys.argv) > 1 else ''
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:900])
RUN = open(__file__.replace('strangers.py', 'rooms.py')).read().split('RUN = "')[1].split('"\n')[0]
P = """;window.NEXT=o=>{const r=relRec().odd;RUN(Object.assign({glass:14},o));const q=relRec();q.odd=r;relSave(q);GT.kills=20};
window.MEET=k=>{window.DONE=0;$('#gtPick').hidden=true;roomOpen('odd',()=>{window.DONE=1},k)};window.LINE=()=>document.querySelector('.gsay').textContent;window.GO=()=>document.querySelector('#gtPickL>button.go');
window.CARD=n=>{const b=CARDS().find(b=>b.textContent.startsWith(n));if(!b)throw Error('no card '+n+' in '+CARDS().map(b=>b.textContent));b.click()};window.WHO=n=>[...document.querySelectorAll('.gsqb')].find(b=>b.textContent.startsWith(n)).click();window.ASK=()=>{const b=document.querySelector('.rtalk button:not(:disabled)');if(!b)return'';b.click();return LINE()};
window.FIT=()=>[...document.querySelectorAll('#gtPickL button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})&&(()=>{const a=document.querySelector('.gsay').getBoundingClientRect(),c=document.querySelector('.hall canvas').getBoundingClientRect();return a.top>=c.top&&[...document.querySelectorAll('#gtPickL button')].every(b=>{const r=b.getBoundingClientRect();return r.top>=a.bottom||r.left>=a.right||r.right<=a.left||r.bottom<=a.top})})()"""
for w, h, ph in ((1366, 768, False), (390, 844, True)):
    with G(w=w, h=h, phone=ph) as g:
        js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())")); t = f'{w}: '
        g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN + P)
        if OUT: g.ev("NEXT();MEET('priest:3')"); g.frames(4); g.p.wait_for_timeout(300); g.frames(4); g.shot(f'{OUT}/before_{w}.png') if OUT else None
        def shot(n):
            g.frames(4); g.p.wait_for_timeout(250); g.frames(4)
            if OUT: g.shot(f'{OUT}/{n}_{w}.png')
        # what every meeting says, that it fits, and that asking costs nothing
        for k, n in (('priest', 6), ('mask', 5), ('lend', 5)):
            for i in range(n):
                r = js(f"NEXT({{fell:[{{n:'Thrask',f:1}}]}});MEET('{k}:{i}');const a=LINE(),f=FIT(),b=[GT.glass,GT.roster.map(q=>q.hp).join()],c=ASK();return [a,f,c,FIT(),b.join()===[GT.glass,GT.roster.map(q=>q.hp).join()].join(),!!document.querySelector('.rtalk button:not(:disabled)'),CARDS().map(b=>b.textContent)]")
                say(r[1] and r[3] and r[4] and not r[5], t + f'{k} {i + 1}: {r[0]} / {r[2]}', r); shot(f'{k}{i + 1}')
        # the Priest, climb by climb
        r = js("localStorage.clear();relSave({had:1});const O=[];NEXT();MEET('priest');O.push(CARDS().length);NEXT();MEET('priest');O.push(CARDS().length);NEXT();MEET('priest');CARD('Sit');WHO('Castor');O.push(GT.roster[1].hp,relRec().odd.priest.pew);NEXT();MEET('priest');O.push(LINE(),ASK());NEXT();GT.roster=[{name:'Orsk',hp:80},{name:'Vael',hp:60}];MEET('priest');O.push(CARDS().length);CARD('Slip');O.push(GT.glass);NEXT();MEET('priest');O.push(LINE());NEXT();MEET('priest');O.push(LINE());return O")
        say(r[:4] == [0, 3, 150, 'Castor'] and r[4].startswith('Castor never') and r[5].startswith('Castor!') and r[6:8] == [2, 29] and 'plate' in r[8] and 'lovely service' in r[9], t + 'the Priest: a seat, who is still in it, the service, and what he thinks of thieves', r)
        r = js("NEXT();MEET('priest:4');CARD('Stay');const a=GT.roster.map(q=>q.hp).join(),b=GO().textContent;GO().click();const c=$('#gtPickH').textContent,d=document.querySelectorAll('#gtPickL button').length,n0=(GT.relics||[]).length;return [a,b,c,d>1,window.DONE,n0]")
        say(r == ['60,40', 'Go on', 'It went on for some time', True, 0, 0], t + 'stay for the service: it costs everybody, and then the Relics', r); shot('priest5gift')
        r = js("document.querySelector('#gtPickL button').click();return [(GT.relics||[]).length,window.DONE]"); g.p.wait_for_timeout(900); r = js("return [(GT.relics||[]).length,window.DONE]")
        say(r == [1, 1], t + 'and on you go with one', r)
        # the Maskmaker
        r = js("localStorage.clear();NEXT();MEET('mask');NEXT();MEET('mask');NEXT();MEET('mask');CARD('Tell');NEXT();MEET('mask');CARD('Sit');WHO('Castor');const a=[GT.roster[1].hp,GT.mask];NEXT();MEET('mask:2');CARD('Say');return a.concat(GT.glass)")
        say(r == [60, 'Castor', 22], t + 'the Maskmaker: tell him about his face and yours is free after', r)
        r = js("localStorage.clear();NEXT();MEET('mask');CARD('Smash');NEXT();MEET('mask');const a=[LINE(),CARDS().map(b=>b.textContent.slice(0,5)).join()];NEXT();MEET('mask');return a.concat(LINE())")
        say(r[0].startswith('That one was') and r[1] == 'Smash' and 'yours ready' in r[2], t + 'smash one, and he picks up where he was the time after that', r)
        # the Borrower
        r = js("localStorage.clear();NEXT();MEET('lend:2');CARD('Lend');WHO('Corvin');const a=GT.roster[0].hp,R=Math.random;Math.random=()=>0;const b=oddOwed();GT.plan[1]=gtRoute(2,'purge','mod');GT.floor=2;const c=oddOwed(),d=GT.roster[0].hp;MEET('lend:2');CARD('Lend');WHO('Corvin');NEXT();const e=oddOwed();Math.random=R;return [a,b,c,d,e,GT.roster.map(q=>q.hp).join(),oddOwed()]")
        say(r[:2] == [40, ''] and 'for Corvin' in r[2] and r[3] == 120 and 'It fits Castor' in r[4] and r[5:] == ['80,140', ''], t + 'the Borrower: a hand lent comes back, to somebody', r)
        r = js("localStorage.clear();NEXT();MEET('lend:3');const a=CARDS()[0].textContent;ASK();const b=CARDS()[0].textContent;CARD('Take');const n=Object.keys(GT.inv||{}).length,c=GT.grudge;NEXT();GT.oath='gunner';MEET('lend:3');CARD('Break');return [/won/.test(a),/2 more Delvers/.test(b),n>0,c,GT.glass,Object.keys(GT.inv||{}).length]")
        say(r == [True, True, True, 2, 24, 0], t + 'somebody\'s gun: ask, and he tells you what it costs. A Gunner gets the glass out of it', r)
        # a record from before any of this
        r = js("localStorage.clear();NEXT();const q=relRec();q.odd={priest:{n:4},mask:{n:1,mean:1},lend:{n:2,owed:0}};relSave(q);GT.kills=20;GT.glass=14;MEET('priest');const a=LINE();MEET('mask');const b=LINE();MEET('lend');return [a,b,LINE()]")
        say(r[0].startswith('You came back') and r[1].startswith('That one') and r[2].startswith('I never forget'), t + 'people you had already met pick up at their second meeting', r)
        say(not g.err, t + 'no errors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
