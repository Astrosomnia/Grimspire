"""The wake-up, played start to finish with the real controls: walk, jump, aim, fire, change guns, up the rungs, the fight on the deck, the climb, and onto floor one.
Steps the sim without drawing it, so it's quick.   python3 tools/test/wake.py"""
import sys;from gs import *
ok=True;WKH=46
def say(n,v,x=''):
    global ok;ok&=bool(v);print('ok  ' if v else 'FAIL',n,x,flush=True)
with G(1366,768,hash='#test') as g:
    ev=g.ev;st=lambda:ev('S.wake&&S.wake.st')
    ev("window.__k=(h,p,n)=>{const b=L=>KBIT.map(k=>L.includes(k)?1:0).reduce((a,v,i)=>a|v<<i,0);for(let i=0;i<n;i++)simStep([b(h),i?0:b(p),0,0,[]])};1")
    k=lambda h,n,p='':ev(f"__k({h.split()!r},{p.split()!r},{n})")
    at=lambda:ev("[S.active.x,S.active.y]")
    before=ev("localStorage.getItem('gs2-run')||''")
    g.p.evaluate("()=>new Promise(r=>{window.__ev('wakeStart()').then(()=>r(1))})")
    say('its own map',ev("NS.tpl.kind==='wake'&&W===WK.w&&H===WK.h"));say('the pictures loaded',ev("!!WKART.back&&!!WKART.front"));say('opens on the words',st()=='say')
    for i in range(6):ev("S.wake.st==='say'&&S.wake.next()")
    k('',30);say('held still in the glass',st()=='glass')
    for i in range(3):k('',14);k('',2,'jump')
    k('',16);k('',1,'jump') if st()=='glass' else 0;say('three knocks and out',st()=='walk',st());k('',30)
    for i in range(60):
        k('right',10)
        if at()[0]>724:break
    k('',10);say('walk',st()=='jump',at())
    for i in range(60):
        k('right',4,'jump');k('right',26)
        if st()!='jump':break
    k('',40);say('jump, over the crates',st()=='aim',at())
    k('up',8);k('',2);say('aim',st()=='fire',st())
    for i in range(5):
        k('fire',30,'fire');k('',150)
        if ev("NS.tpl.cracks[0].open"):break
    say('the boards go',ev("NS.tpl.cracks[0].open"),f'{i+1} shots')
    for i in range(60):
        k('right',8,'jump');k('right',16)
        if at()[0]>1150:break
    k('',20);say('somebody the other side of the water',st()=='guns' and ev("troopers.some(t=>t.risen)"),at())
    say('no holes but yours',ev("(()=>{let n=0;for(let x=335;x<1600;x++)if(!isSolid(x,604))n++;return n})()")<=WKH,)
    ev("openArsenal();1");k('',4);say('the arsenal opens',st()=='pick',st());ev("selectWeapon('rail');closeArsenal();1");k('',4);say('the rifle',st()=='shot',st())
    hp=ev("S.wake.risen.hp")
    for i in range(6):
        ev("S.active.face=1;S.active.aim=0;1");k('fire',2,'fire');k('',110)
        if st()!='shot':break
    say('down he goes, and the bridge with him',st()=='cross' and ev("S.wake.drop.done"),f'{i+1} shots');k('',60);say('and he\'s gone',ev("!troopers.some(t=>t.risen&&t.alive)"))
    # fall in on purpose first: it puts you back
    ev("S.active.x=1290;S.active.y=800;S.active.air=true;1");k('',200);say('out of the water by yourself',at()[1]<772 and ev("!S.active.wet"),at())
    for i in range(80):
        k('right',12)
        if at()[0]>1518:break
    say('over the bridge',st()=='up',at())
    for i in range(20):
        d='right' if at()[0]<1522 else 'left' if at()[0]>1530 else ''
        k(d,3);k('',30,'jump')
        if st()=='fight':break
    say('up through the rungs',st()=='fight',at() if ev('!!S.active') else '')
    say('only what you\'ve been shown in the arsenal',ev("ARS.every(w=>w.ammo<0||!(S.ammo[GT.me][w.id]>(w.id==='cutter'?1:0)))"))
    say('two of you, two of them',ev("troopers.filter(t=>!t.gk).length===2&&troopers.filter(t=>t.gk).length===2"))
    say('a real turn clock',ev("S.train===null&&!wakeLive()"))
    for i in range(80):
        k('',20)
        if ev("S.team===GT.me&&S.phase==='aim'"):break
    say('you go first',ev("GT.myTurns===1&&S.team===GT.me"));g.p.evaluate("()=>0");say('with the card up',ev("!$('#gtIntro').hidden"));ev("$('#gtIntro').hidden=true;1")
    turns=0;lost=0
    ev("S.ctl[GT.me]='c';1")   # the game's own machine plays your side, no better than a beginner
    tn=0
    for i in range(1400):
        if st()!='fight':break
        k('',30);lost+=1 if ev("S.wake.redo>2.6") else 0;tn=max(tn,ev("GT.myTurns|0"))
        if '-v' in sys.argv:print('   f',i,ev('[S.team,GT.myTurns,S.phase,sump|0,S.ev&&S.ev.k,S.weapon[S.team],troopers.map(t=>t.hp+"@"+(t.x|0)+","+(t.y|0)).join(" ")].join()'))
    turns=tn;ev("S.ctl[GT.me]='h';1")
    say('the deck is yours',st()=='climb',f'{turns} turns, {lost} goes lost')
    say('no swapping to the one at the top',not ev('canSwitch()'))
    k('',60);s0=ev('sump');k('',60);say('and the water comes',ev('sump')<s0,(round(s0),round(ev('sump'))));secs=0;dr=0;was=0
    for i in range(900):
        if st()!='climb':break
        x,y=at();a,w=ev("[S.active.air,S.active.wet]");n=ev("WK.ledge.find(l=>l[2]<S.active.y-20)||null");h=[192,300] if not n else n
        if w:dr+=1
        if w and x>332:k('left',4,'jump' if abs(x-was)<.2 else '');secs+=4;was=x;continue
        edge=h[0] if h[0]>150 else h[1];into='right' if h[0]>150 else 'left'
        if n and not a and n[0]-5<x<n[1]+5:k('left' if into=='right' else 'right',4);secs+=4;continue   # not from underneath
        if x>332 and not a and abs(x-was)<1:k('left',4,'jump');k('left',24);secs+=28;was=0;continue   # something on the deck to get over
        was=x
        k('right' if (n and x<(n[0]+n[1])/2 or not n and x<246) else 'left',4,'jump' if n and not a and abs(x-edge)<44 else '');secs+=4
    say('up the Spire',st()=='gone',f'{secs/60:.0f} s, {dr} steps wet');g.p.wait_for_timeout(1500)
    say('onto floor one of a real climb',ev("!S.wake&&!GT.test&&GT.floor===1&&NS.tpl?.kind!=='wake'&&!S.train&&troopers.filter(t=>t.team===GT.me).length===4"),ev("[GT.floor,gtL().type,W].join()"))
    say('everything put away',ev("!document.body.classList.contains('waking')&&relRec().woke===1&&!relRec().tot"))
    # skipping, leaving, and losing
    g.p.evaluate("()=>new Promise(r=>{window.__ev('quitToTitle(),wakeStart()').then(()=>r(1))})");ev("$('#wakeX').click();1");g.p.wait_for_timeout(1500);say('Skip goes straight there',ev("!S.wake&&GT.floor===1&&!GT.test"))
    g.p.evaluate("()=>new Promise(r=>{window.__ev('quitToTitle(),wakeStart()').then(()=>r(1))})");ev("quitToTitle();1");say('and you can leave',ev("!S.wake&&S.phase==='title'&&!document.body.classList.contains('waking')"))
    g.p.evaluate("()=>new Promise(r=>{window.__ev('wakeStart()').then(()=>r(1))})");ev("S.wake.st='up';troopers[0].x=1500;troopers[0].y=599;wakeFight();1");k('',200);ev("gameOver(S.ally[GT.foe]);1");say('lose and there\'s another of you',ev("S.wake.st==='fight'&&troopers.filter(t=>!t.gk&&t.alive&&t.hp===100).length===2&&troopers.filter(t=>t.gk).length===2"))
    say('no errors',not g.err,g.err[:3])
print('ALL OK' if ok else 'SOMETHING FAILED');sys.exit(not ok)
