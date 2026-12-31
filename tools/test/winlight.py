"""Light through the windows (31 Dec): it moves on the wall, the floor and an opened window, stops when they're shut, and holds still for less motion.   python3 tools/test/winlight.py"""
from gs import *
bad = 0
def say(ok, t, x=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', t, '' if ok else x)
H = "(c,y0=0)=>{const d=c.getContext('2d').getImageData(0,y0,c.width,c.height-y0).data;let h=0,m=0;for(let i=0;i<d.length;i+=4){h=(h*31+d[i]*3+d[i+1])|0;m+=d[i]+d[i+1]+d[i+2]}return [h,m/d.length|0]}"
for w, h, ph in ((1366, 768, False), (390, 844, True), (844, 390, True)):
    with G(w=w, h=h, phone=ph) as g:
        g.frames(2); g.p.wait_for_timeout(500)
        g.ev("(()=>{const o=relRec();o.met=1;o.win=GLZ_ART.filter(x=>x!=='ghost');o.panes=GLZ_ART.slice();relSave(o);relShow()})()"); g.p.wait_for_timeout(1200)
        A = []
        for i in range(12):
            g.frames(3, 400); A.append(g.ev("(()=>{const H=%s,W=document.querySelector('.gwall'),c=W.querySelector('canvas');return [H(W.querySelector('.port.lit canvas')),H(c,c._fy),H(c)[1]]})()" % H))
        say(len({a[0][0] for a in A}) > 5, f'{w}: a lit pane changes', A[:3]); say(len({a[1][0] for a in A}) > 5, f'{w}: so does the floor', A[:3]); say(max(a[1][1] for a in A) < 2.2 * max(1, min(a[1][1] for a in A)), f'{w}: and the floor never runs away', [a[1] for a in A])
        g.ev("winBig('diver')"); g.p.wait_for_timeout(1000); g.frames(3, 130); B = []
        for i in range(8): g.frames(2, 300); B.append(g.ev("(%s)(document.querySelector('#winBig canvas'))[0]" % H))
        r = g.ev("(()=>{const c=document.querySelector('#winBig canvas'),b=c.getBoundingClientRect();return [b.width/c.width,b.height/c.height,b.top>=0&&b.bottom<=innerHeight]})()")
        say(len(set(B)) > 5, f'{w}: an opened window changes', B); say(r[0] == r[1] and r[0] % 1 == 0 and r[2], f'{w}: whole pixels, and it fits', r)
        g.ev("document.querySelector('#winBig').click()"); g.frames(3, 130); say(not g.ev("!!document.querySelector('#winBig')"), f'{w}: a tap shuts it')
        g.ev("$('#relM').hidden=true"); g.frames(4, 130); say(g.ev('WINRAF') == 0, f'{w}: shut, it stops working'); say(not g.err, f'{w}: no errors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); raise SystemExit(bool(bad))
