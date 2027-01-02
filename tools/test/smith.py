"""The Gunsmith (1 Jan 2027): what he says and when, the wall, that its counts agree with the game's own, and trying one on the range. python3 tools/test/smith.py [folder for pictures]"""
import json, sys
from gs import G
bad = 0; OUT = sys.argv[1] if len(sys.argv) > 1 else ''
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:900])
RUN = open(__file__.replace('smith.py', 'rooms.py')).read().split('RUN = "')[1].split('"\n')[0]
P = """;window.NEXT=o=>{const r=relRec();$('#gtPick').hidden=true;RUN(Object.assign({glass:14,had:{},inv:{}},o));const q=relRec();q.guns=r.guns;q.smith=r.smith;q.runs=r.runs;relSave(q)};
window.LINE=()=>document.querySelector('.gsay').textContent;window.SET=f=>{const o=relRec();f(o);relSave(o)};window.TAB=n=>document.querySelector('#'+n)"""
for w, h, ph in ((1366, 768, False), (390, 844, True)):
    with G(w=w, h=h, phone=ph) as g:
        js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())")); t = f'{w}: '
        def shot(n):
            g.frames(4); g.p.wait_for_timeout(300); g.frames(4)
            if OUT: g.shot(f'{OUT}/{n}_{w}.png')
        g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN + P)
        # ---- what he says
        r = js("localStorage.clear();NEXT();OPEN('arms');return [$('#gtPickH').textContent,LINE()]"); shot('meet'); g.p.wait_for_timeout(2900); r.append(g.ev('LINE()'))
        say(r == ['The Gunsmith', 'You’ll have to speak up.', 'Guns, is it? Mind that one. It’s loaded.'], t + 'the first time', r)
        r = js("NEXT();gtAdd('bolter',2);OPEN('arms');const a=LINE();NEXT();gtAdd('bolter',2);OPEN('arms');return [a,LINE(),relRec().guns.bolter.sm]")
        say(r[0] == 'Where’d you get that?' and r[1] != r[0] and r[2] == 1, t + 'a gun he has never seen, once', r)
        r = js("NEXT();SET(o=>{o.smith={met:1}});Math.random0=Math.random;const O=[];for(let i=0;i<6;i++){NEXT();Math.random=()=>.99;OPEN('arms');Math.random=Math.random0;O.push(LINE())}return O")
        say(len(set(r)) == 6, t + 'six visits, six different things', r)
        r = js("NEXT({smithN:2});GT.roster.pop();OPEN('arms');const a=LINE();Math.random=()=>0;NEXT();gtAdd('bolter',1);GT.inv.bolter=0;OPEN('arms');const b=LINE();NEXT();GT.had.rapture=1;GT.inv.rapture=1;SET(o=>{o.guns.rapture={c:1,sm:1}});OPEN('arms');const c=LINE();Math.random=Math.random0;return [a,b,c]")
        say(r[0].startswith('There were more') and 'Litany Gun' in r[1] and r[2].startswith('Who let you'), t + 'somebody missing, a gun run dry, and a Wrath weapon', r)
        r = js("NEXT({glass:60});OPEN('arms');const c=CARDS('.garms:not(.small) .rcard'),I=b=>Object.keys(WP).find(k=>WP[k].name===b.querySelector('b').textContent.split(' ×')[0]),q=c.find(b=>gunSort(I(b))),id=I(q);q.click();const a=LINE()===SMITH.sell[id];const m=CARDS('.garms.small .rcard');return [a,relRec().guns[id].c>0,GT.inv[id]>0,GT_ARMS.concat(GT_WRATH.map(x=>[x])).every(x=>SMITH.sell[x[0]]||x[0]==='cutter')]")
        say(r == [True, True, True, True], t + 'each gun gets its own line as he hands it over, and it is on the wall', r)
        r = js("const q=document.querySelector('.gsay').getBoundingClientRect(),B=[...document.querySelectorAll('#gtPickL button')].map(b=>b.getBoundingClientRect());return [q.left>=0&&B.every(b=>b.right<=q.left||b.left>=q.right||b.bottom<=q.top||b.top>=q.bottom),q.right<=innerWidth,document.documentElement.scrollWidth<=innerWidth]")
        say(all(r), t + 'and it fits', r)
        # ---- the wall
        r = js("localStorage.clear();NEXT();$('#gtPick').hidden=true;relShow('guns');return [$('#relN').textContent,document.querySelectorAll('.gunpeg').length,document.querySelectorAll('.gunpeg.shut').length,document.querySelectorAll('.guncard button').length]")
        say(r == ['5 of 21 found', 21, 16, 0], t + 'an empty wall: your own five, and no range in the middle of a climb', r)
        g.ev("$('#relM').hidden=true;SET(o=>{o.runs=3});gtAdd('moth',1);relShow()"); r = js("return [!!TAB('relT3').querySelector('i')]"); g.ev("relShow('guns')")
        r += js("const b=[...document.querySelectorAll('.gunpeg')].find(b=>/Grave Moth/.test(b.textContent)),a=!!b.querySelector('i');b.click();return [a,!!b.querySelector('i'),document.querySelector('.guncard').textContent,gunNews(),[...document.querySelectorAll('#gunL .gunpeg,.reltabs button')].every(b=>{const q=b.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1})]"); shot('wall')
        say(r[:3] == [True, True, False] and 'Climb 4, floor 1' in r[3] and r[4:] == [False, True], t + 'a new one is marked until you look at it, and says where you found it', r)
        # a real wheel, or a real finger's worth of scroll on a phone: the last gun on the wall comes into sight, inside the frame (1 Jan: it ran off the bottom and stayed there)
        q = js("const L=$('#gunL').getBoundingClientRect(),P=document.querySelector('#relM .apanel').getBoundingClientRect();return [L.left+L.width/2,L.top+L.height/2,L.bottom<=P.bottom+1&&L.bottom<=innerHeight]")
        if ph: g.ev("$('#gunL').scrollBy(0,9999);1")
        else: g.p.mouse.move(q[0], min(q[1], h - 40)); g.p.mouse.wheel(0, 4000)
        g.p.wait_for_timeout(500); r = js("const b=[...document.querySelectorAll('#gunL .gunpeg')].pop().getBoundingClientRect(),L=$('#gunL').getBoundingClientRect(),c=document.querySelector('.guncard');return [b.bottom<=L.bottom+1,b.top>=L.top-1,$('#gunL').scrollTop>0]")
        say(q[2] and all(r), t + 'the wall stays in the frame and scrolls to the last gun', [q, r]); g.ev("$('#gunL').scrollTop=0;1")
        # ---- the range
        g.ev("$('#relM').hidden=true;S.phase='title';relShow('guns');[...document.querySelectorAll('.gunpeg')].find(b=>/Grave Moth/.test(b.textContent)).click();document.querySelector('.guncard button').click()"); g.frames(3)
        r = js("return [S.train,curW().id,$('#relM').hidden,S.phase]"); say(r == ['free', 'moth', True, 'aim'], t + 'try it on the range: Free Fire with it in your hands', r)
        r = js("const a=JSON.stringify(relRec().guns);for(let i=0;i<30;i++)simStep([0,0,0,0,[]]);tryFire();for(let i=0;i<400;i++)simStep([0,0,0,0,[]]);return [a===JSON.stringify(relRec().guns),Object.keys(GUNX.p).length]")
        say(r == [True, 0], t + 'and nothing you do there counts', r)
        say(not g.err, t + 'no errors', g.err[:3])
# ---- the counts, over machine-played fights with every gun in hand
with G(640, 400) as g:
    g.frames(1); K = D = k = d = n = 0; used = set()
    for sd in range(8):
        r = json.loads(g.ev("""(()=>{localStorage.clear();Object.assign(GT_DEV,{tpl:'%s',seed:%d});gtStartTest('exec',%d);GT.test=false;S.ctl[GT.me]='c';for(const[id,c]of GT_ARMS)S.ammo[GT.me][id]=c+1;GUNX.p={};
          let i=0;const seen=()=>{for(const q of document.querySelectorAll('#gtPick:not([hidden]) #gtPickL button')){q.click();break}};while(S.phase!=='over'&&i++<50000){seen();simStep([0,0,0,0,[]]);V2R.shards=[];V2R.feats=[]}
          const G=relRec().guns||{},T=q=>Object.values(G).reduce((a,x)=>a+(x[q]|0),0),st=S.stats;return JSON.stringify({K:st.kills[GT.me],D:st.dealt[GT.me],shots:st.shots[GT.me],k:T('k'),d:T('d'),n:T('n'),mir:!!S.mirN,by:Object.fromEntries(Object.entries(G).map(([a,x])=>[a,[x.n|0,x.k|0,x.d|0]])),o:S.phase})})()""" % (['open', 'bridge', 'climb', 'nave'][sd % 4], 51000 + sd * 7, sd % 3 + 1)))
        if OUT: print(r)
        K += r['K']; D += r['D']; k += r['k']; d += r['d']; n += r['n']; used |= set(r['by'])
    say(K > 20 and k <= K and d <= D and k >= K * .8 and d >= D * .8, f'wall says {k} downed and {d} damage, the game says {K} and {D} ({n} shots, {len(used)} weapons)', [k, K, d, D, sorted(used)]); say(not g.err, 'no errors', g.err[:3])
print('bad', bad); sys.exit(bad > 0)
