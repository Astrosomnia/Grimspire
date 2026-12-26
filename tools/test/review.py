"""What was left of GPT's stage 2 review, played out (25 Dec). python3 tools/test/review.py [index.html]"""
import sys,json
from gs import G
game=sys.argv[1] if len(sys.argv)>1 else 'index.html';bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('PASS' if c else 'FAIL',n,x)
RUN="Object.assign(GT_DEV,{tpl:'bridge',seed:41000,fight:null});gtStartTest('',2);{let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]])}"
with G(w=390,h=844,phone=True,hash='#mono',dpr=1,game=game) as g:
    g.frames(2);g.p.wait_for_timeout(300);g.ev(RUN);g.frames(2)
    b=json.loads(g.ev("(()=>{const r=$('#bArs').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()"))
    up=g.ev("!$('#gtIntro').hidden");g.p.touchscreen.tap(*b);g.p.wait_for_timeout(350)
    ok('the tap that sends the floor card away does only that',up and g.ev("$('#gtIntro').classList.contains('out')||$('#gtIntro').hidden") and g.ev("$('#arsenal').hidden"))
    g.p.wait_for_timeout(800);g.p.touchscreen.tap(*b);g.p.wait_for_timeout(350);ok('  and the next tap opens the arsenal',g.ev("!$('#arsenal').hidden"));g.ev("closeArsenal()")
    a=json.loads(g.ev("(()=>{const q=time-GT.t0;setPause(true);for(let i=0;i<1800;i++)simStep([0,0,0,0,[]]);const r=time-GT.t0;setPause(false);for(let i=0;i<60;i++)simStep([0,0,0,0,[]]);return JSON.stringify([q,r,time-GT.t0])})()"));ok('thirty seconds on pause is not run time',a[1]-a[0]<.1 and .9<a[2]-a[1]<1.1,[round(v,1) for v in a])
    k=g.ev("(()=>{let got=[];VOX.now=[];const o=RR;const m=troopers.filter(t=>t.team===GT.me&&t.alive);for(const t of m.slice(2)){t.alive=false;t.hp=0}const v=m[1];S.active=null;for(let i=0;i<40;i++){VOX.now=[];VOX.last=-99;v.hp=0;v.alive=true;voiceKill(v,false);if(VOX.now[0])got.push(VOX.now[0].k)}return [...new Set(got)].join()})()");ok('the last one standing gets the last-one line',k=='last',k)
    ok('a report says which floor of which run',g.ev("typeof repWhere==='function'&&repWhere()") and 'ascent floor 2/%s '%g.ev('GT_STAGES') in g.ev("repWhere()"),g.ev("typeof repWhere==='function'&&repWhere()"))
with G(w=1100,h=700,hash='#mono',dpr=1,game=game) as g:
    g.frames(2);g.p.wait_for_timeout(300);g.ev("newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}))");g.frames(2)
    r=[]
    for c in('KeyG','KeyR','Digit3','KeyK'):
        g.ev("$('#keys').hidden=false;buildKeys();[...document.querySelectorAll('#kGrid .krow')][4].querySelectorAll('.kslot')[1].click()");g.ev("window.dispatchEvent(new KeyboardEvent('keydown',{code:'%s',bubbles:true,cancelable:true}))"%c);r.append(g.ev("KEYS.fire.includes('%s')"%c))
    ok('G, R and the digits keep their own jobs; K can be Fire',r==[False,False,False,True],r);print(g.err[:2]);bad+=len(g.err)
BT="[...document.querySelectorAll('#ov button')].filter(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+20,r.y+r.height/2);return b.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&e&&(e===b||b.contains(e))}).length"
for way in('pause menu','end of a run'):
    with G(w=1280,h=720,hash='#mono',dpr=1,game=game,raf=True) as g:
        g.p.wait_for_timeout(1200);n0=g.ev(BT);g.ev("document.querySelector('#goAscent').click()");g.p.wait_for_timeout(2200)
        for _ in range(4):
            if g.ev("S.phase")!='title':break
            g.ev("[...document.querySelectorAll('#gtPick button')].filter(b=>b.checkVisibility()&&!/Back/.test(b.textContent)&&!b.disabled)[0]?.click()");g.p.wait_for_timeout(1300)
        g.ev("(()=>{let i=0;while(S.phase!=='aim'&&i++<4000)simStep([0,0,0,0,[]]);gtIntroOut()})()");g.p.wait_for_timeout(900)
        if way=='pause menu':
            g.ev("setPause(true)");g.p.wait_for_timeout(200);g.p.click('#pQuit');g.p.wait_for_timeout(150)
            if g.ev("!$('#pause').hidden"):g.p.click('#pQuit')
        else:
            g.ev("(()=>{for(const t of troopers)if(t.team===GT.me){t.hp=0;t.alive=false}let i=0;while(S.phase!=='over'&&i++<6000)simStep([0,0,0,0,[]])})()");g.p.wait_for_timeout(4500);g.ev("[...document.querySelectorAll('#end button')].filter(b=>/title|menu/i.test(b.textContent))[0]?.click()")
        g.p.wait_for_timeout(1500);n1=g.ev(BT);ok('leaving a climb by the '+way+' lands on a title you can use',g.ev("S.phase")=='title' and n1==n0>0,[n0,n1,g.ev("S.phase")]);bad+=len(g.err)
sys.exit(bad>0)
