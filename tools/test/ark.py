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
    return g.ev("""(()=>{arkOpen('%s');for(const s of ARKS)s._go=s._go||s.go||0;const s=ARKS.find(q=>q.id==='%s');let hit=0;const keep=s.go;s.go=()=>{hit=1};ARK.wipe=null;try{arkTo(s);let i=0;while(!hit&&!ARK.knock&&i++<%d)simStep([0,0,0,0,[]]);if(ARK.knock===s)hit=1;/* a door takes a beat to open */ARK.knock=ARK.wipe=null;return[hit?i/60:-1,Math.round(ARK.t.x),Math.round(ARK.t.y)]}finally{s.go=keep}})()"""%(a,b or a,n))
with G(hash='#ark') as g:
    ready(g);ok(g.ev('S.ark&&S.phase')=='title','#ark opens straight into the room')
    g.ev("arkMode('open')");ids=g.ev('ARKS.map(s=>s.id)');worst=(0,'')
    for a,b in itertools.permutations([i for i in ids if i not in('vat1','vat2')],2):
        r=go(g,a,b)
        if r[0]<0:ok(False,f'{a} to {b}: stuck at {r[1:]}')
        elif r[0]>worst[0]:worst=(r[0],f'{a} to {b}')
    ok(True,f'walked every route, the longest {worst[0]:.1f}s ({worst[1]})')
    # by hand: a hop puts you on the stairs, and without one you walk past in front of them, both sides
    r=g.ev("(()=>{arkOpen();ARK.t.x=ARKF.jump*ARK.k;ARK.t.face=-1;simStep([0,1<<KBIT.indexOf('jump'),0,0,[]]);for(let i=0;i<90;i++)simStep([0,0,0,0,[]]);return[ARK.t.x/ARK.k,ARK.t.y/ARK.k,ARK.t.air]})()")
    ok(r[1]<752 and not r[2],f'one hop from the deck puts you on the stairs ({r})')
    r=g.ev("[['left',887,430],['right',887,1344]].map(([k,a,b])=>{arkOpen();ARK.t.x=a*ARK.k;let y=0;for(let i=0;i<400&&(k==='left'?ARK.t.x>b*ARK.k:ARK.t.x<b*ARK.k);i++){simStep([1<<KBIT.indexOf(k),0,0,0,[]]);y=Math.max(y,Math.round(ARKF.deck*ARK.k)-1-ARK.t.y)}return[Math.round(ARK.t.x/ARK.k),y]})")
    ok(r[0][0]<=432 and r[1][0]>=1342 and r[0][1]==r[1][1]==0,f'and walking, you go by in front of them without touching a step ({r})')
    stuck=g.ev("(()=>{const o=[];for(let x=6;x<W-6;x+=2)for(const d of[-1,1]){arkOpen();const t=ARK.t;t.x=x;t.y=Math.round(ARKF.deck*ARK.k)-1;if(isSolid(x,t.y)||isSolid(x,t.y-20))continue;const x0=t.x;for(let i=0;i<40;i++)simStep([1<<KBIT.indexOf(d<0?'left':'right'),0,0,0,[]]);if(Math.abs(t.x-x0)<3&&x>12&&x<W-12)o.push([x,d])}return o})()")
    ok(not stuck,f'nowhere on the deck holds them ({stuck[:4]})')
    # you can see whoever's on a gallery through its railings: the gaps in front of them are clear, and so are the bars there
    ok(g.ev("(()=>{const d=ARK.front.getContext('2d').getImageData(0,0,ARKW,60).data,a=(x,y)=>d[((y-420)*ARKW+x)*4+3];return a(80,445)===0&&a(80,465)===0&&a(1430,465)===0&&a(80,430)>200&&a(1430,430)>200&&a(54,445)>200})()"),'the railings are only bars')
    # the vats: whoever's been grown can take your place, and nobody else can
    g.ev("arkMode('first');arkOpen('vat2');arkEnter(ARKS.find(s=>s.id==='vat2'))");ok(g.ev('ARK.team')==0,'an empty vat does nothing')
    g.ev("arkMode('open');arkOpen('vat2');arkEnter(ARKS.find(s=>s.id==='vat2'))");ok(g.ev('ARK.team===2&&ARK.t.team===2&&S.active===ARK.t&&FLOW.last===2&&ARK.crew.every(t=>t.team===2)'),'the Hollow step out, the squad at the hatch is theirs, and the picker starts on them')
    g.ev("arkMode('first')");ok(g.ev('ARK.team')==0,'and a room without them hands it back to the Legion')
    # the room is your save
    g.ev("localStorage.setItem('gs2-run',JSON.stringify({runs:3,best:2,wins:0,met:1,win:['diver'],panes:['diver','ghost'],fac:[1],smith:{met:1}}));arkMode('save')")
    ok(g.ev("['diver.lit','ghost.drawn','vat.1.occupied','smith','glazier','squad','reliquary'].every(k=>ARK.has.has(k))&&ARK.has.has('stores')&&ARK.hung.length===1&&ARK.hung[0].id==='ghost'&&!ARK.has.has('vat.2.occupied')"),'the room fills from the save')
    if out:g.ev('arkOpen()');g.frames(6);g.shot(f'{out}/ark-save.png')
    g.ev("localStorage.removeItem('gs2-run');arkMode('open')")
    for id,sel in(('range','#trainM'),('smith','#gunM'),('glazier','#glzM'),('relics','#relM')):
        g.ev(f"arkOpen('{id}');arkEnter(ARKS.find(s=>s.id==='{id}'))");g.p.wait_for_timeout(600);up=g.ev(f"!!$('{sel}')&&!$('{sel}').hidden");g.p.keyboard.press('Escape');ok(up and g.ev(f"$('{sel}').hidden&&S.ark"),f'{id} opens its screen, and Escape comes back to the room')
    # the window isn't a screen: you look closer, and each light is somebody
    g.ev("arkMode('returning');arkOpen('window');arkEnter(ARKS.find(s=>s.id==='window'))");g.p.wait_for_timeout(300);g.frames(20);ok(g.ev("ARK.look&&ARK.see===1&&!$('#arkC').hidden&&!flowTop()"),'the window comes closer, and it is still the room')
    g.p.wait_for_timeout(300);g.frames(4);g.p.click('.arkw[data-id=diver]');a=g.ev("$('#arkCt b').textContent");g.p.keyboard.press('ArrowRight');b=g.ev("$('#arkCt b').textContent");ok(a=='The Diver' and b!=a,f'pressing a light says who it is, and the arrows go along ({a}, {b})')
    g.ev("arkPane('anchor')");ok(g.ev("/hooks/.test($('#arkCt').textContent)"),"somebody the Glazier's still working on says so, and isn't in the window");ok(g.ev("!ARK.D.layers.some(l=>/drawn/.test(l.path))&&ARK.hung.map(o=>o.id).join()==='redhand,martyr,anchor'"),'their frames are on his hooks instead')
    g.p.keyboard.press('Escape');g.p.wait_for_timeout(300);g.frames(20);ok(g.ev('!ARK.look&&ARK.see===0&&S.ark'),'Escape steps back from it')
    g.ev("arkEnter(ARKS.find(s=>s.id==='window'))");g.p.wait_for_timeout(500);g.frames(9);ok(g.ev("(()=>{const d=ctx.getImageData(Math.round(cv.width*.02),Math.round(cv.height*.5),1,1).data;return d[0]<8&&d[1]<8&&d[2]<14})()"),"up close there's nothing of the ship");g.p.wait_for_timeout(50);g.frames(9);ok(g.ev("ARK.look&&!$('#winBig')"),"and coming back doesn't open anybody's picture by itself");g.p.keyboard.press('Escape');g.p.wait_for_timeout(500);g.frames(9)
    # from across the room: point at somebody and it says who, and who found them. Your own save says so itself
    g.ev("localStorage.setItem('gs2-run',JSON.stringify({runs:4,best:3,met:1,win:['diver'],panes:['diver','ghost'],who:{diver:'Hadrin'},whoN:{diver:4}}));arkMode('save');arkOpen('vat0')");g.frames(9);g.p.wait_for_timeout(300);g.frames(3);g.p.hover('.arkw[data-id=diver]');g.frames(2)
    ok(g.ev("ARK.pn==='diver'&&$('.arkw[data-id=diver]>span').innerText.replace(/\\s+/g,' ')")=='The Diver First carried by Hadrin on the fourth ascent','pointing at a light says who it is, who found them and when')
    ok(g.ev("$('.arkw[data-id=ghost]>span').textContent")=='The Ghost'+"On the Glazier\u2019s hooks" or 'hooks' in g.ev("$('.arkw[data-id=ghost]>span').textContent"),"and an empty one says it's on his hooks");g.p.mouse.move(5,700);g.ev("localStorage.removeItem('gs2-run');arkMode('open')")
    # nothing outside shows through the leading, and the roll stays small
    ok(g.ev("(()=>{arkMode('first');const d=ARK.room.getContext('2d').getImageData(0,0,ARKW,ARKH).data,a=(x,y)=>d[(y*ARKW+x)*4+3];return[[741,252],[816,252],[741,446],[640,300],[1130,300],[887,60],[887,150],[700,330],[700,660]].map(p=>a(...p))})()")==[255]*7+[0,255],'the black in the window is solid, and only the panes are open')
    g.ev("arkMode('open')")
    r=g.ev("(()=>{const t0=time;let a=0,b=0;for(let i=0;i<900;i++){time+=.1;arkSwell();a=Math.max(a,Math.abs(ARK.rl));b=Math.max(b,Math.abs(ARK.rs))}ARK.sway=0;arkSwell();const z=ARK.rl===0&&ARK.rs===0||Math.abs(ARK.rl)+Math.abs(ARK.rs)===0;ARK.sway=1;time=t0;return[a*57.3,b*57.3,z]})()");ok(.2<r[0]<.4 and r[1]<1.5 and r[2],f'the ship rolls a third of a degree at most, and not at all when it is off ({r})')
    # each of the three answers, and says which it is
    g.ev("$('#arkT .arkp').hidden=false");l=[]
    for n in('Bigger','Off','Small'):
        b=g.p.locator(f"#arkT .arkseg button:text-is('{n}')").bounding_box();g.p.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2);l.append(g.ev("[ARK.sway,document.querySelector('.arkseg [aria-pressed=true]').textContent]"))
    ok(l==[[2,'Bigger'],[0,'Off'],[1,'Small']],f'Roll: bigger, off and small ({l})')
    # the Scholar: he turns up once, when there's something for him to look at, and he's the one who knows how the rest are found
    g.ev("window.R0=relRec();{const o=relRec();o.relics=[];delete o.scholar;relSave(o)}arkMode('save');ARKS.find(s=>s.id==='relics').go()");ok(g.ev("!$('#relM').hidden&&!document.querySelector('#schM')&&[...document.querySelectorAll('#relL .niche.shut b')].every(b=>b.textContent==='Not found yet')&&/Nobody here/.test($('#relL').textContent)"),'nobody to tell you about the Relics you haven\'t got');
    g.ev("relOut();{const o=relRec();o.relics=['bell'];relSave(o)}arkMode('save');ARKS.find(s=>s.id==='relics').go()");g.p.wait_for_timeout(700);ok(g.ev("!$('#schM').hidden&&$('#relM').hidden&&$('#schM canvas').width>200&&!arkMet()"),'with one in hand, somebody\'s there')
    n=0
    while g.ev("!$('#schM').hidden")and n<9:L=g.ev("$('#schM .gsay').textContent");n+=1;ok('undefined'not in L and(n!=2 or'the Drowned Bell'in L),f'he says: {L}');g.ev("$('#schM .go').click()")
    g.p.wait_for_timeout(900);ok(n==7 and g.ev("arkMet()&&!!relRec().scholar&&!$('#relM').hidden&&/Scholar/.test($('#relL').textContent)&&document.querySelectorAll('#relL .niche.shut p')[0].textContent.length>5"),'he stays, and the shelves say how to find the rest')
    g.ev("relOut();ARKS.find(s=>s.id==='relics').go()");ok(g.ev("!$('#relM').hidden&&$('#schM').hidden&&ARK.D.layers.some(l=>l.when==='scholar')"),'he only does it once');g.ev("relOut();relSave(R0);arkMode('open')")
    g.ev('relShow()');ok(g.ev("$('#relT2').hidden&&$('#relT3').hidden&&!$('#relL').hidden"),'the Reliquary is Relics and Enemies');g.ev("$('#relM').hidden=true")
    # off his wall, onto the range, and back to his door
    g.ev("arkOpen('smith');arkEnter(ARKS.find(s=>s.id==='smith'))");g.p.wait_for_timeout(600);ok(g.ev("(()=>{const e=$('#gunM .arkb');e.scrollTop=1e5;const b=[...e.querySelectorAll('.gunpeg')].pop().getBoundingClientRect(),r=e.getBoundingClientRect();return b.bottom<=r.bottom+2&&r.bottom<=innerHeight})()"),'every weapon on the wall can be scrolled to')
    g.ev("[...document.querySelectorAll('#gunM button')].find(b=>/range/.test(b.textContent)).click()");ok(g.ev("S.train==='free'&&!S.ark&&$('#gunM').hidden"),'a gun off the wall starts the range');g.ev('quitToTitle()');ok(g.ev("S.ark&&(ARK.near||ARKS[1]).id==='smith'"),'and you come back to his door')
    g.ev("arkOpen('range');arkEnter(ARKS[0]);goTrain('free')");g.ev("for(let i=0;i<20;i++)simStep([0,0,0,0,[]])")
    ok(g.ev("!S.ark&&S.train==='free'&&W>900&&document.querySelector('#ark').hidden"),'the range starts a real one')
    g.ev('quitToTitle()');ok(g.ev("S.ark&&ARK.near===null||ARK.near.id==='range'&&$('#ov').hidden"),'and leaving it puts you back at its door')
    g.ev("arkOpen('ascent');arkEnter(ARKS.find(s=>s.id==='ascent'))");g.p.wait_for_timeout(300);ok(g.ev("!$('#gtPick').hidden&&$('#gtPickH').textContent")=='Confirm your faction','the hatch asks you to confirm your faction');g.p.keyboard.press('Escape');ok(g.ev("$('#gtPick').hidden"),'Escape shuts it');g.ev('flowOut()');ok(g.ev('S.ark'),'backing out of it leaves you in the room')
    g.ev('arkQuit()');g.ev('quitToTitle()');ok(g.ev("!S.ark&&!$('#ov').hidden"),'back to title stays there')
    if out:
        for n in('first','returning','open'):
            g.ev(f"ARK.team=0;arkMode('{n}');arkOpen();ARK.t.x=(ARK.mode==='first'?410:620)*ARK.k");g.frames(6);g.shot(f'{out}/ark-{n}.png')
        g.ev("ARK.lines=ARK.names=true;ARK.team=1;arkBuild();arkOpen('smith')");g.frames(8);g.shot(f'{out}/ark-lines.png');g.ev("ARK.lines=ARK.names=false;arkOpen('ascent')");g.frames(90);g.shot(f'{out}/ark-hatch.png')
    ok(not g.err,f'no errors {g.err[:3]}')
with G(hash='') as g:
    g.frames(6);g.p.wait_for_timeout(600);g.frames(6);ok(g.ev("!document.querySelector('#goArk')&&!S.ark&&!!FT.S&&!FT.S.L.ark&&!arkBoard()"),'nobody finds it in the live game, and she isn\'t on the title');g.ev('gtStart()');g.p.wait_for_timeout(1400);ok(g.ev("$('#gtPickH').textContent")=='Choose your squad','and the title still asks you to choose');g.ev('flowOut()');g.ev("relShow('guns')");ok(g.ev("!$('#relT2').hidden&&!$('#relT3').hidden&&!$('#gunL').hidden"),'where the window and the weapons are still in the Reliquary')
    ok(g.ev("(()=>{const e=$('#gunL');e.scrollTop=1e5;const b=[...e.querySelectorAll('.gunpeg')].pop().getBoundingClientRect();return b.bottom<=$('#relM .apanel').getBoundingClientRect().bottom+2})()"),'and the weapons scroll there too')
# from the title, when it's the Ark's own build: she's on the water, and the Ascent takes you aboard
for w,h,ph in((1366,768,False),(390,844,True),(844,390,True)):
    with G(w,h,phone=ph,hash='') as g:
        g.frames(4);g.p.wait_for_timeout(700);g.ev("window.GS_ARK=1;arkFront();FT.stale=true;FT.skip=true");g.frames(70);r=g.ev("[FT.S.ax,FT.S.ax+ARK.ship.w,FT.S.W]");ok(r[0]>0 and r[1]<=r[2]+2,f'{w}x{h}: she is on the title ({r})')
        g.p.click('#goAscent')
        for _ in range(40):
            g.p.wait_for_timeout(100);g.frames(1)
            if g.ev('S.ark&&!ARK.boarding'):break
        g.p.wait_for_timeout(400);g.frames(4);ok(g.ev("S.ark&&$('#ov').hidden&&!ARK.wipe&&+$('#arkF').style.opacity===0")and not g.err,'and the Ascent takes you aboard')
with G(390,844,phone=True,hash='') as g:g.ev("relShow('guns')");ok(g.ev("(()=>{const c=$('#gunL .guncard');return c.scrollHeight<=c.clientHeight+1&&c.getBoundingClientRect().bottom<=c.nextElementSibling.getBoundingClientRect().top})()"),'on a phone as well, with the card whole')
if out:
    for n,w,h in(('tall',390,844),('wide',844,390)):
        with G(w,h,phone=True,hash='#ark',dpr=2) as g:
            ready(g);g.ev("arkMode('returning');arkOpen('vat0')");g.frames(12);g.shot(f'{out}/ark-{n}.png');ok(not g.err,f'{n} phone: no errors {g.err[:3]}')
print('\n'.join(['']+bad) if bad else '\nall good');sys.exit(bool(bad))
