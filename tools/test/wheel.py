"""The touch weapon wheel: the pointer goes exactly where the thumb goes, stays where it's left, and a sweep passes every weapon evenly.
python3 tools/test/wheel.py [index.html]"""
import sys,json,math
from gs import G
game=sys.argv[1] if len(sys.argv)>1 else 'index.html';bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('PASS' if c else 'FAIL',n,x)
with G(w=390,h=844,phone=True,hash='#mono',dpr=1,game=game) as g:
    g.frames(2);g.p.wait_for_timeout(300)
    g.ev("goTrain('free');{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}");g.frames(3)
    S="JSON.stringify(rose?{x:rose.vx,y:rose.vy,cx:rose.cx,cy:rose.cy,R:rose.R,cat:rose.cat,w:rose.w&&rose.w.id,n:rose.nodes.map(n=>[n.w.id,n.a])}:null)";st=lambda:json.loads(g.ev(S))
    b=json.loads(g.ev("(()=>{const r=document.querySelector('#bArs').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()"))
    send=lambda t,x,y:g.ev("document.querySelector('#bArs').dispatchEvent(new PointerEvent('%s',{pointerId:7,pointerType:'touch',isPrimary:true,bubbles:true,clientX:%f,clientY:%f}))"%(t,x,y))
    send('pointerdown',*b);g.p.wait_for_timeout(260);o=st();ok('a hold opens it',bool(o))
    # out to the ring, up and left, in uneven steps: slow, then a flick
    ox,oy=o['x'],o['y'];x,y=b;k=[]
    for dx,dy,ms in((-2,-3,40),(-3,-4,40),(-9,-14,8),(-10,-16,8),(-1,-1,60)):
        x+=dx;y+=dy;send('pointermove',x,y);g.p.wait_for_timeout(ms);s=st();k.append(((s['x']-ox)/(x-b[0]),(s['y']-oy)/(y-b[1])))
    flat=[v for p in k for v in p];ok('one steady rate, slow or fast',max(flat)-min(flat)<.02,[round(min(flat),2),round(max(flat),2)])
    a=st();g.p.wait_for_timeout(300);g.ev("for(let i=0;i<30;i++)wheelTick()");c=st();ok('left alone it stays put',math.hypot(a['x']-c['x'],a['y']-c['y'])<.01,round(math.hypot(a['x']-c['x'],a['y']-c['y']),2))
    # round the ring, thumb px by thumb px: how far each weapon lasts
    want=lambda ang,r:(o['cx']+math.cos(math.radians(ang))*o['R']*r,o['cy']+math.sin(math.radians(ang))*o['R']*r);G_=flat[0];seen=[]
    def go(X,Y):
        global x,y
        s=st()
        for _ in range(60):
            s=st();dx,dy=(X-s['x'])/G_,(Y-s['y'])/G_;d=math.hypot(dx,dy)
            if d<.4:break
            q=min(1,1/d);x+=dx*q;y+=dy*q;send('pointermove',x,y)
        return st()
    for ang in range(-213,-36,2):s=go(*want(ang,.83));seen.append((ang,s['cat'],s['w']))
    run=[];
    for ang,ca,w in seen:
        if not run or run[-1][1]!=w:run.append([ca,w,0])
        run[-1][2]+=2
    print('  ',[(r[0][:4],r[1],r[2]) for r in run]);mid=[r[2] for r in run[1:-1]];ok('no weapon holds on longer than the rest',max(mid)<=40,mid)
    s=go(*want(-150,.45));send('pointermove',x,y);w0=st();ok('back to the panes lets go of the weapon',w0['w'] is None,w0['cat'])
    s=go(*want(-150,.83));w=s['w'];send('pointerup',x,y);g.frames(4);ok('let go arms it',g.ev("S.weapon||curW().id")==w or g.ev("curW().id")==w,[w,g.ev("curW().id")]);print(g.err[:2]);bad+=len(g.err)
sys.exit(bad>0)
