"""The Ark test space: every stop can be walked to from every other, each one opens what it says, a battle started in the room brings you back to it,
the room fills up from your save, and whoever you've grown can take your place. ark.py [folder] also saves pictures, desktop and phone."""
import sys,itertools
sys.path.insert(0,'tools/test')
from gs import G
out=sys.argv[1] if len(sys.argv)>1 else None
bad=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:bad.append(m)
def ready(g):
    for _ in range(150):
        if g.ev('!!S.ark'):break
        g.p.wait_for_timeout(100)
    g.frames(4)
def go(g,a,b=None,n=1600):
    """put them at stop a, press b, and step until they've arrived. Returns (seconds, x, y)"""
    return g.ev("""(()=>{arkOpen('%s');for(const s of ARKS)s._go=s._go||s.go||0;const s=ARKS.find(q=>q.id==='%s');let hit=0;const keep=s.go;s.go=()=>{hit=1};try{arkTo(s);let i=0;while(!hit&&i++<%d)simStep([0,0,0,0,[]]);return[hit?i/60:-1,Math.round(ARK.t.x),Math.round(ARK.t.y)]}finally{s.go=keep}})()"""%(a,b or a,n))
with G(hash='#ark') as g:
    ready(g);ok(g.ev('S.ark&&S.phase')=='title','#ark opens straight into the room')
    g.ev("arkMode('open')");ids=g.ev('ARKS.map(s=>s.id)');worst=(0,'')
    for a,b in itertools.permutations([i for i in ids if i not in('vat1','vat2')],2):
        r=go(g,a,b)
        if r[0]<0:ok(False,f'{a} to {b}: stuck at {r[1:]}')
        elif r[0]>worst[0]:worst=(r[0],f'{a} to {b}')
    ok(True,f'walked every route, the longest {worst[0]:.1f}s ({worst[1]})')
    # by hand: one jump up from the deck
    r=g.ev("(()=>{arkOpen();ARK.t.x=710*ARK.k;ARK.t.face=1;simStep([0,1<<KBIT.indexOf('jump'),0,0,[]]);for(let i=0;i<90;i++)simStep([0,0,0,0,[]]);return[ARK.t.y/ARK.k,ARK.t.air]})()")
    ok(r[0]<713 and not r[1],f'one jump from the deck puts you on the landing ({r})')
    stuck=g.ev("(()=>{const o=[];for(let x=6;x<W-6;x+=2)for(const d of[-1,1]){arkOpen();const t=ARK.t;t.x=x;t.y=Math.round(ARKF.deck*ARK.k)-1;if(isSolid(x,t.y)||isSolid(x,t.y-20))continue;const x0=t.x;for(let i=0;i<40;i++)simStep([1<<KBIT.indexOf(d<0?'left':'right'),0,0,0,[]]);if(Math.abs(t.x-x0)<3&&x>12&&x<W-12)o.push([x,d])}return o})()")
    ok(not stuck,f'nowhere on the deck holds them ({stuck[:4]})')
    # you can see whoever's on a gallery through its railings: the gaps in front of them are clear, and so are the bars there
    ok(g.ev("(()=>{const d=ARK.front.getContext('2d').getImageData(0,0,ARKW,60).data,a=(x,y)=>d[((y-420)*ARKW+x)*4+3];return a(80,440)===0&&a(80,472)===0&&a(1430,472)===0&&a(80,450)>200&&a(1430,450)>200&&a(54,465)>200})()"),'the railings are only bars, and waist high')
    # the vats: whoever's been grown can take your place, and nobody else can
    g.ev("arkMode('first');arkOpen('vat2');arkEnter(ARKS.find(s=>s.id==='vat2'))");ok(g.ev('ARK.team')==0,'an empty vat does nothing')
    g.ev("arkMode('open');arkOpen('vat2');arkEnter(ARKS.find(s=>s.id==='vat2'))");ok(g.ev('ARK.team===2&&ARK.t.team===2&&S.active===ARK.t&&FLOW.last===2&&ARK.crew.every(t=>t.team===2)'),'the Hollow step out, the squad at the hatch is theirs, and the picker starts on them')
    g.ev("arkMode('first')");ok(g.ev('ARK.team')==0,'and a room without them hands it back to the Legion')
    # the room is your save
    g.ev("localStorage.setItem('gs2-run',JSON.stringify({runs:3,best:2,wins:0,met:1,win:['diver'],panes:['diver','ghost'],fac:[1],smith:{met:1}}));arkMode('save')")
    ok(g.ev("['diver.lit','ghost.drawn','ghost.hung','vat.1.occupied','smith','glazier','squad','reliquary'].every(k=>ARK.has.has(k))&&!ARK.has.has('dressing')&&!ARK.has.has('saint.hung')&&!ARK.has.has('vat.2.occupied')"),'the room fills from the save')
    if out:g.ev('arkOpen()');g.frames(6);g.shot(f'{out}/ark-save.png')
    g.ev("localStorage.removeItem('gs2-run');arkMode('open')")
    for id,sel in(('range','#trainM'),('smith','#relM'),('window','#relM'),('relics','#relM')):
        g.ev(f"arkOpen('{id}');arkEnter(ARKS.find(s=>s.id==='{id}'))");up=g.ev(f"!$('{sel}').hidden");g.p.keyboard.press('Escape');ok(up and g.ev(f"$('{sel}').hidden&&S.ark"),f'{id} opens its screen, and Escape comes back to the room')
    g.ev("arkOpen('range');arkEnter(ARKS[0]);goTrain('free')");g.ev("for(let i=0;i<20;i++)simStep([0,0,0,0,[]])")
    ok(g.ev("!S.ark&&S.train==='free'&&W>900&&document.querySelector('#ark').hidden"),'the range starts a real one')
    g.ev('quitToTitle()');ok(g.ev("S.ark&&ARK.near===null||ARK.near.id==='range'&&$('#ov').hidden"),'and leaving it puts you back at its door')
    g.ev("arkOpen('ascent');arkEnter(ARKS.find(s=>s.id==='ascent'))");g.p.wait_for_timeout(300);ok(g.ev("!$('#gtPick').hidden"),'the hatch opens the squad picker');g.p.keyboard.press('Escape');ok(g.ev("$('#gtPick').hidden"),'Escape shuts it');g.ev('flowOut()');ok(g.ev('S.ark'),'backing out of it leaves you in the room')
    g.ev('arkQuit()');g.ev('quitToTitle()');ok(g.ev("!S.ark&&!$('#ov').hidden"),'back to title stays there')
    if out:
        for n in('first','returning','open'):
            g.ev(f"ARK.team=0;arkMode('{n}');arkOpen();ARK.t.x=(ARK.mode==='first'?410:620)*ARK.k");g.frames(6);g.shot(f'{out}/ark-{n}.png')
        g.ev("ARK.lines=ARK.names=true;ARK.team=1;arkBuild();arkOpen('smith')");g.frames(8);g.shot(f'{out}/ark-lines.png');g.ev("ARK.lines=ARK.names=false;arkOpen('ascent')");g.frames(90);g.shot(f'{out}/ark-hatch.png')
    ok(not g.err,f'no errors {g.err[:3]}')
with G(hash='') as g:ok(g.ev("!document.querySelector('#goArk')&&!S.ark"),'nobody finds it in the live game')
if out:
    for n,w,h in(('tall',390,844),('wide',844,390)):
        with G(w,h,phone=True,hash='#ark',dpr=2) as g:
            ready(g);g.ev("arkMode('returning');arkOpen('vat0')");g.frames(12);g.shot(f'{out}/ark-{n}.png');ok(not g.err,f'{n} phone: no errors {g.err[:3]}')
print('\n'.join(['']+bad) if bad else '\nall good');sys.exit(bool(bad))
