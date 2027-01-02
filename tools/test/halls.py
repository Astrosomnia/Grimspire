"""The rooms, full screen (1 Jan): the Gunsmith, the altar, the vat, the Confessional, the bell, the four Strangers and the Glazier's ten, on a climb and off the Ark.   python3 tools/test/halls.py [folder for pictures]"""
import json, sys, pathlib, numpy as np
from PIL import Image
from gs import *
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[1]; OUT = sys.argv[1] if len(sys.argv) > 1 else ''
RUN = (HERE / 'rooms.py').read_text().split('RUN = "')[1].split('"\n')[0]
bad = 0
def say(ok, t, x=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', t, '' if ok else x)
POSES = ('waits', 'home', 'ruby', 'diver', 'hand', 'sketch', 'sparrow', 'nap', 'city', 'out')
GL = "RUN({glass:60,hue:{ruby:1,cobalt:1,amber:1},heap:{ruby:14,cobalt:12,amber:9,opal:14}});{const o=relRec();o.met=1;relSave(o)}glzBench();GT.room='%s';glzOpen(()=>{window.DONE=1})"
ROOMS = [('arms', "RUN({glass:36,had:{bolter:1,mine:1},inv:{mine:1}});OPEN('arms')"), ('altar', "RUN({});OPEN('altar')"), ('vat', "RUN({glass:30,fallen:['Sixtus']});OPEN('vat')"), ('confess', "RUN({});OPEN('confess')"), ('bell', "RUN({});OPEN('bell')"),
         *[(k, "RUN({glass:14,inv:{flamer:1}});window.DONE=0;roomOpen('odd',()=>{window.DONE=1},'%s:1')" % k) for k in ('priest', 'mask', 'lend', 'wax')], *[('glz.' + k, GL % k) for k in POSES]]
# ---- the sheets themselves: every room's there, and the Glazier holds still
t = (ROOT / 'src/v2/sheets.js').read_text(); HALLS = json.loads(t[t.index('{'):].rstrip().rstrip(';'))
say(sorted(HALLS) == sorted(k for k, _ in ROOMS), 'nineteen sheets, and a way into each', sorted(HALLS))
big = {k: (ROOT / f'assets/rooms/{k}.webp').stat().st_size // 1024 for k in HALLS}; say(max(big.values()) < 330, 'none of them over 330 KB', big)
say(all(set(H) <= {'base', 'tint'} for k, H in HALLS.items() if k.startswith('glz.')), 'the Glazier has no poses any more')
# ---- the Glazier and the Gunsmith hold still: only the steam off his mug and the glow in his lenses, and only the cigar's smoke (1 Jan, Jarred)
with G(w=1774, h=888) as g:
    g.frames(2); g.p.wait_for_timeout(300)
    for k in ['arms', *('glz.' + q for q in POSES)]:
        r = json.loads(g.ev("""(async()=>{const sc=hallScene('%s',{wall:[],cage:{}},{side:()=>innerWidth});document.body.append(sc.el);sc.go();await new Promise(r=>setTimeout(r,500));const P=[];for(const t of[1.1,2.7,4.4,9.3,21.8,40.2]){sc.frame(t);P.push(sc.cv.getContext('2d').getImageData(0,0,sc.cv.width,sc.cv.height).data)}
          const V=sc.at(),M=sc.H.D.base,W=sc.cv.width,ok=(x,y)=>(M.lens||[]).some(l=>Math.abs(x-l[0])<l[2]*4+2&&Math.abs(y-l[1])<l[2]*4+2)||M.mug&&x>M.mug[0]-16&&x<M.mug[0]+24&&y<M.mug[1]+6&&y>M.mug[1]-76||M.tip&&x>M.tip[0]-16&&x<M.tip[0]+28&&y<M.tip[1]+6&&y>M.tip[1]-88;let inn=0,out=0;
          for(let n=1;n<P.length;n++)for(let i=0;i<P[0].length;i+=4)if(P[n][i]!==P[0][i]||P[n][i+1]!==P[0][i+1]||P[n][i+2]!==P[0][i+2]){const q=i/4;if(ok(q%%W/V.n+V.x,(q/W|0)/V.n+V.y))inn++;else out++}sc.el.remove();return JSON.stringify([inn,out])})()""" % k)); say(r[0] > 20 and r[1] == 0, f'{k}: nothing moves but what should', r)
SEE = "(()=>{const c=document.querySelector('.hall canvas'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let h=0,clear=0;for(let i=0;i<d.length;i+=4){h=(h*31+d[i]*3+d[i+1])|0;if(d[i+3]!==255)clear++}const r=c.getBoundingClientRect();return [h,clear,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]})()"
LAY = "(()=>{const R=e=>e.getBoundingClientRect(),q=document.querySelector('.hall .gsay'),a=q&&!q.hidden&&q.offsetParent!==null||q&&!q.hidden&&q.getClientRects().length?R(q):null,B=[...document.querySelectorAll('#gtPickL button')].map(R),t=R($('#gtPickH'));return {say:!a||a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight,clear:!a||B.every(b=>b.right<=a.left||b.left>=a.right||b.bottom<=a.top||b.top>=a.bottom),title:!a||t.right<=a.left||t.bottom<=a.top,wide:B.every(b=>b.left>=0&&b.right<=innerWidth+1),b:B.length}})()"
for w, h, ph in ((1366, 768, False), (1920, 1080, False), (390, 844, True), (844, 390, True)):
    with G(w=w, h=h, phone=ph) as g:
        g.frames(2); g.p.wait_for_timeout(400); g.ev(RUN); n = f'{w}x{h}: '
        for k, go in ROOMS if w == 1366 else ROOMS[:9] + ROOMS[9:11] + ROOMS[13:14]:
            g.ev("FLOW.deal&&FLOW.deal.end()"); g.ev(go); g.ev("FLOW.deal&&FLOW.deal.end()")
            for _ in range(60):
                g.p.wait_for_timeout(100); g.frames(1)
                if g.ev("(()=>{const c=document.querySelector('.hall canvas');return !!c&&c.width>300})()"): break
            g.p.wait_for_timeout(450); S = []
            for i in range(6): g.p.wait_for_timeout(110); g.frames(2); S.append(g.ev(SEE))
            s = S[-1]; full = s[2] <= 0 and s[3] <= 0 and s[4] >= w and s[5] >= (h if w > h else h * .55); side = s[4] >= w or w < 900 and w > h or k.startswith('glz.') and s[4] >= w * .9
            say(len({q[0] for q in S}) >= 3 and s[1] == 0 and (full or side and s[3] <= 0 and s[2] <= 0), n + k + ' fills the screen, and it moves', S[-2:])
            L = g.ev(LAY); say(all(L[q] for q in ('say', 'clear', 'title', 'wide')) and L['b'] >= 1, n + k + ": what's said is clear of the buttons, and nothing's off the side", L)
            if OUT: g.shot(f'{OUT}/{k}_{w}.png')
        g.ev("RUN({});OPEN('bell')"); g.p.wait_for_timeout(200); g.ev("[...document.querySelectorAll('#gtPickL>button.go')].pop().click()"); say(g.ev("window.DONE===1&&!document.querySelector('.hall')&&$('#gtPick').hidden"), n + 'and leaving takes the room with it')
        say(not g.err, n + 'no errors', g.err[:3])
with G(w=1366, h=768) as g:
    g.frames(2); g.p.wait_for_timeout(400); g.ev(RUN); J = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
    # a picture that won't load: the room still works, in the dark
    g.ev("for(const k of Object.keys(HALL_IM))delete HALL_IM[k];window.IM0=Image.prototype.__lookupSetter__('src');Object.defineProperty(Image.prototype,'src',{configurable:true,set(v){IM0.call(this,/assets\\/rooms/.test(v)?'assets/rooms/nothing.webp':v)},get(){return this.getAttribute('src')}});RUN({});OPEN('altar')"); g.p.wait_for_timeout(600)
    r = J("const n=CARDS().length;CARDS()[0].click();return [n,GT.roster[0].hp,document.querySelector('.hall .gsay').textContent.length>0]"); say(r[0] == 3 and r[1] == 45 and r[2], "without its picture a room still works", r)
print('all good' if not bad else f'{bad} FAILED'); raise SystemExit(bool(bad))
