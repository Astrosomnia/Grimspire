"""Invite links (#join=ASH-4721): copy one, open it on a second device, join from it. Also a bad code, a full match, other flags in the
address, and a link opened in the middle of a battle. Uses the game's own stand-in (?mock=1). Run: python3 tools/test/invite.py [picture folder]"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
OUT=sys.argv[1] if len(sys.argv)>1 else ''
F='''n=>{for(let i=0;i<n;i++){const q=window.__raf;window.__raf=[];window.__now+=33;for(const f of q)f(window.__now)}}'''
def ok(c,t):
    print('ok  ' if c else 'FAIL',t)
    if not c:sys.exit(1)
with G(390,844,hash='?mock=1',phone=True) as g:
    a=g.p;a.evaluate("sessionStorage.setItem('gsuid','devA')");ev=lambda p,c:p.evaluate('c=>window.__ev(c)',c)
    def page(url,who):
        p=g.cx.new_page();p.on('pageerror',lambda e:g.err.append(who+' '+str(e)))
        p.add_init_script("sessionStorage.setItem('gsuid','%s');window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return window.__raf.length};window.__now=20000;"%who)
        p.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort())
        p.goto(url,wait_until='load');p.wait_for_function('!!window.GRIMSPIRE_ART_READY && !!window.__G',polling=100,timeout=60000);p.evaluate(F,5);p.wait_for_timeout(100);return p
    a.evaluate(F,5);ok(ev(a,"$('#net').hidden"),'no link, no Online window')
    ev(a,"$('#goNet').click()");ev(a,"$('#nCreate').click()");a.wait_for_timeout(500)
    ev(a,"window.__clip='';navigator.clipboard.writeText=t=>{window.__clip=t;return Promise.resolve()}");ev(a,"$('#nCopy').click()");a.wait_for_timeout(100)
    link=ev(a,'__clip');code=ev(a,'NET.code');print('    ',link)
    ok(link.endswith('?mock=1#join='+code[:3]+'-'+code[3:]) and ev(a,"$('#nCopy').textContent")=='Link copied','the button copies the link')
    if OUT:a.screenshot(path=OUT+'/host.png')
    b=page(link,'devB')
    ok(ev(b,"!$('#net').hidden&&$('#nCode').value")==code[:3]+'-'+code[3:],'the link opens Online with the code in')
    ok(ev(b,"['#nCreate','#nModeG','#nCnt','#nResume'].every(q=>!$(q).offsetParent)&&!!$('#nJoin').offsetParent&&!!$('#nFac').offsetParent"),'only the squad and Join are showing')
    ok(ev(b,"JSON.parse(localStorage.getItem('gsm:m:%s')).seats.length"%code)==1,'opening it takes no seat')
    ok('join' not in b.url and 'mock=1' in b.url,'the address is clean afterwards')
    if OUT:b.screenshot(path=OUT+'/guest.png')
    ev(b,"$('#nJoin').click()")
    for _ in range(20):
        a.evaluate(F,2);b.evaluate(F,2);b.wait_for_timeout(100)
        if ev(a,'NET.started') and ev(b,'NET.started'):break
    ok(ev(a,'NET.started') and ev(b,'NET.started') and ev(a,'S.seed')==ev(b,'S.seed'),'both are in the same battle')
    ev(b,"location.hash='join=ASH-4721'");b.wait_for_timeout(200)
    ok(ev(b,"$('#net').hidden&&S.phase!=='title'&&NET.started"),'a link in the middle of a battle leaves it alone')
    c=page(link,'devC');ev(c,"$('#nJoin').click()");c.wait_for_timeout(300);m=ev(c,"$('#nMsg').textContent");ok('full' in m,'a full match says so: '+m)
    ev(c,"$('#nClose').click();$('#goNet').click()");ok(ev(c,"!!$('#nCreate').offsetParent"),'Online opened by hand is back to normal')
    d=page(link.split('#')[0]+'#fps&join=zzz9999','devD');ok(d.url.endswith('#fps'),'other flags in the address stay')
    ev(d,"$('#nJoin').click()");d.wait_for_timeout(300);m=ev(d,"$('#nMsg').textContent");ok('No match' in m,'a code that never was says so: '+m)
    bad=[e for e in g.err if 'ERR_FAILED' not in e and 'Failed to load' not in e];ok(not bad,'no errors '+str(bad[:3]))
