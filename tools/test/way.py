"""The way up (src/v2/way.js): both roads on the glass, everything on it can be touched, nothing hangs off a phone, and the door it shows is the door you get.
   python3 tools/test/way.py"""
import sys,json,pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from gs import G
bad=0
def say(ok,t,x=''):
    global bad;bad+=not ok;print('PASS' if ok else 'FAIL',t,'' if ok else x)
SET="""(()=>{localStorage.clear();gtStart(true);GT.test=false;gtTakeOath(Object.keys(GT_OATHS)[0]);GT.floor=%d;for(let f=2;f<=%d;f++)GT.plan[f-1]=gtRoute(f,['purge','hunt','tide','purge'][f-1],'mod');gtFloor();$('#gtIntro').hidden=true;GT.roster=[{name:'Ash',hp:80},{name:'Bel',hp:90}];GT.fallen=['Cor'];const o=relRec();o.met=1;relSave(o);GT.plan.forEach((L,i)=>{L.went=i%%2?'glz':'altar'});GT.plan[0].omen='gale';GT.picks=['Heavy Shells'];S.phase='over';gtRoutes()})()"""
for nm,w,h in(('phone',390,844),('small phone',360,640),('smallest phone',320,568),('short on its side',812,375),('on its side',844,390),('desktop',1280,760),('tablet',768,1024)):
    with G(w=w,h=h,phone=w<900) as g:
        g.frames(2);g.p.wait_for_timeout(500);O=[]
        for fl in(1,2,3,4):
            g.ev(SET%(fl,fl));g.p.wait_for_timeout(160)
            O.append(g.p.evaluate("""(()=>{const q=s=>[...document.querySelectorAll('#gtPickL '+s)].filter(e=>e.getClientRects().length),W=document.querySelector('.way').getBoundingClientRect(),go=document.querySelector('#gtPickL>button.go'),R=q('.road'),say=()=>document.querySelector('.wsay').textContent,T=[];
              for(const b of q('.way button')){if(document.querySelector('.way.one')&&b.classList.contains('road'))continue;const r=b.getBoundingClientRect();if(r.left<W.left+8||r.right>W.right-8||r.top<0||r.bottom>document.querySelector('.wsay').getBoundingClientRect().top+6)T.push('off:'+b.className);b.click();if(!say()||document.querySelector('.wsay').scrollHeight>document.querySelector('.wsay').clientHeight+1)T.push('say:'+b.className+say())}
              return {roads:R.length,bad:T,past:q('.wpast .wb').length,doors:q('.wl .wn[data-g=door]').length,go:!go.disabled,fits:go.getBoundingClientRect().bottom<=innerHeight+1,side:Math.max(document.querySelector('#gtPick').scrollWidth-innerWidth,Math.abs(W.left+W.right-innerWidth)-2)}})()"""))
        say([o['roads'] for o in O]==[2,2,2,1] and all(not o['bad'] and o['go'] and o['fits'] and o['side']<=0 for o in O) and [o['past'] for o in O]==([2,2,2,2] if h<480 else [2,4,6,8]) and [o['doors'] for o in O]==[2,2,2,0],nm+': two roads and then one, every piece of glass says something, and it all fits',O);say(not g.err,nm+': no errors',g.err)
        # words that run into each other, the climb so far, or the stone: twenty rolls of each floor
        L=0
        for fl in(1,2,3):
            g.ev(SET%(fl,fl));L+=json.loads(g.ev('''JSON.stringify((()=>{let n=0;for(let i=0;i<20;i++){gtRoutes();const W=document.querySelector('.way').getBoundingClientRect(),L=[...document.querySelectorAll('.wname b,.wname small,.wyc span')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>{const R=document.createRange();R.selectNodeContents(e);const r=R.getBoundingClientRect();return{t:1,x:r.left,y:r.top,r:r.right,b:r.bottom}}).concat([...document.querySelectorAll('.wpast .wn,.wtop .wunk .wn')].filter(e=>!e.closest('[hidden]')).map(e=>{const r=e.getBoundingClientRect();return{t:0,x:r.left+3,y:r.top+3,r:r.right-3,b:r.bottom-3}}));for(let a=0;a<L.length;a++){const p=L[a];if(p.t&&(p.x<W.left+24||p.r>W.right-24))n++;for(let b=a+1;b<L.length;b++){const q=L[b];if((p.t||q.t)&&Math.min(p.r,q.r)-Math.max(p.x,q.x)>1&&Math.min(p.b,q.b)-Math.max(p.y,q.y)>6)n++}}}return n})())'''))
        say(L==0,nm+': no name runs into anything',L)
with G(w=1000,h=700) as g:
    g.frames(2);g.p.wait_for_timeout(500);O=json.loads(g.ev("JSON.stringify((()=>{"+SET%(2,2)+""";const O=[];for(let i=0;i<20;i++){GT.floor=2;GT.plan[1].room=undefined;gtRoutes();const R=[...document.querySelectorAll('.road')],i0=i%2;R[i0].click();const shown=R[i0].parentNode.querySelector('.wn[data-g=door]').dataset.k,other=R[1-i0].parentNode.querySelector('.wn[data-g=door]').dataset.k,keep=gtFloor;gtFloor=()=>{};document.querySelector('#gtPickL>button.go').click();gtFloor=keep;roomFork(()=>{});const got=document.querySelectorAll('.rdoor b')[1].textContent;O.push([ROOMS[shown].n===got,shown!==other])}return O})())"""))
    say(all(a and b for a,b in O),'the door on the glass is the door you get, and two roads lead to two different rooms',O);say(not g.err,'no errors',g.err)
# the road you didn't take breaks, and yours goes up the middle
for w,h,ph in((390,844,True),(1366,768,False)):
    with G(w=w,h=h,phone=ph) as g:
        g.frames(2);g.p.wait_for_timeout(500);g.ev(SET%(1,1));g.ev("window.__GTQUICK=0;window.KF=gtFloor;window.LEFT=0;gtFloor=()=>{window.LEFT++};window.GO=()=>document.querySelector('#gtPickL>button.go').click();document.querySelectorAll('.road')[1].click()");g.p.wait_for_timeout(500);g.ev('GO()');g.frames(1,1);a=g.ev('LEFT');g.frames(40,33);b=g.ev('LEFT');g.frames(25,33);c=[g.ev('LEFT'),g.ev("$('#gtPick').hidden"),g.ev('GT.floor')]
        say([a,b,c]==[0,0,[1,True,2]],f'{w}: the window sets, once, and then you go',[a,b,c])
        g.ev(SET%(2,2));g.ev("LEFT=0;document.querySelectorAll('.road')[0].click();GO()");g.frames(5,33);g.ev("document.querySelector('.way').click()");g.frames(80,33);say(g.ev('LEFT')==1,f'{w}: and a touch skips it',g.ev('LEFT'));say(not g.err,f'{w}: no errors',g.err)
print('all good' if not bad else f'{bad} FAILED');sys.exit(bool(bad))
