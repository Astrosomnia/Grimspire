"""The pictures drawn in code (31 Dec): the Glazier's ten paintings in motion, the strangers, and the black they end in.   python3 tools/test/workshop.py"""
from gs import *
RUN = open(__file__.replace('workshop.py', 'rooms.py')).read().split('RUN = "')[1].split('"\n')[0]
bad = 0
POSES = ('waits', 'home', 'ruby', 'diver', 'hand', 'sketch', 'sparrow', 'nap', 'city', 'out')
def say(ok, t, x=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', t, '' if ok else x)
for w, h, ph in ((1366, 768, False), (390, 844, True), (844, 390, True)):
    with G(w=w, h=h, phone=ph) as g:
        g.frames(2); g.p.wait_for_timeout(400); g.ev(RUN)
        SEE = "(()=>{const c=document.querySelector('.rpic canvas,.gpic canvas'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let h=0,clear=0;for(let i=0;i<d.length;i+=4){h=(h*31+d[i]*3+d[i+1])|0;if(d[i+3]!==255)clear++}return [c.width,h,clear,d[0]+d[1]+d[2]]})()"
        for name, go in (('Maskmaker', "RUN({glass:14});roomOpen('odd',()=>{},'mask:0')"), ('Priest', "RUN({glass:14});roomOpen('odd',()=>{},'priest:0')"), ('Borrower', "RUN({glass:14});roomOpen('odd',()=>{},'lend:0')"), *[('Glazier '+k, "RUN({glass:40});GT_DEV.glz='%s';glzShop(()=>{})" % k) for k in (POSES if w == 1366 else POSES[:2])]):
            g.ev(go)
            for _ in range(60):
                g.p.wait_for_timeout(150); g.frames(2, 130)
                if g.ev("!!document.querySelector('.rpic canvas,.gpic canvas')&&!document.querySelector('#gtPick').hidden"): break
            g.p.wait_for_timeout(1500); S = [None] * 16
            for i in range(16): g.frames(1, 330); S[i] = g.ev(SEE)
            say(len({s[1] for s in S}) >= 4, f'{w}: the {name} moves', S[:3]); say(all(s[0] == 384 and s[2] == 0 and s[3] == 0 for s in S), f'{w}: the {name} ends in solid black, with nothing showing through', S[:3])
        say(not g.err, f'{w}: no errors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); raise SystemExit(bool(bad))
