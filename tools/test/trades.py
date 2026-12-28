"""The Risen's trades (28 Dec): what glances off the Penitent, its leap, the Chorister's ring, and the mask, each rule played out in the real game.
python3 tools/test/trades.py [picture folder]"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
import re,pathlib
SETUP=re.search(r'SETUP="""(.*?)"""',pathlib.Path(__file__.rsplit('/',1)[0]+'/dec28.py').read_text(),re.S).group(1)
MORE=""";window.T9={
 // a flat floor with exactly these on it, in a row from x, gap apart
 set(kinds,x=700,gap=40,fl=3){T8.go('open','purge',fl);const me=T8.me;GT.pend=[];GT.shimmer=false;troopers=troopers.filter(t=>t.team===GT.me);T8.f=[];const n0=troopers.length;for(const k of kinds){gtMakeFoe(k,false)}T8.f=troopers.slice(n0);T8.flat();troopers=[me,...T8.f];T8.f.forEach((f,i)=>{f.x=x+i*gap;f.y=599;f.face=-1;f.gin=1;f.gtMax=f.hp});me.x=200;S.active=me;S.team=GT.me;S.phase='aim';return T8.f},
 rush(n=1400){S.phase='end';S.wait=0;S.active=null;S.team=GT.me;const x=T8.f.map(f=>f.x);nextTurn();let i=0,b='';while(i++<n&&!(S.ev&&S.ev.k==='rush'))simStep([0,0,0,0,[]]);while(i++<n&&S.ev&&S.ev.k==='rush'&&S.ev.st==='move')simStep([0,0,0,0,[]]);return T8.f.map((f,k)=>Math.round(x[k]-f.x))}};1"""
bad=0
def say(ok,name,got=''):
    global bad;bad+=not ok;print('PASS' if ok else 'FAIL',name,'' if ok else got,flush=True)
with G(w=1280,h=760) as g:
    js=lambda c:json.loads(g.ev('JSON.stringify((()=>{'+c+'})())'))
    g.frames(2);g.p.wait_for_timeout(400);g.ev(SETUP);g.ev(MORE)
    # the Penitent: what glances and what bites
    shell="const fly=(vx,vy,x,y)=>{const q={w:WP.mortar,x,y,vx,vy,owner:T8.me,age:.5,fuse:0,rest:false};projs.push(q);S.phase='resolve';let n=0;while(n++<400&&projs.includes(q)&&!q.rc)simStep([0,0,0,0,[]]);const o=[!!q.rc,Math.round(q.vx),Math.round(q.vy),p.hp];n=0;while(n++<500&&projs.includes(q))simStep([0,0,0,0,[]]);return[...o,Math.round(q.x),p.hp]};"
    r=js("const[p]=T9.set(['penitent'],700);"+shell+"return fly(420,60,600,565)");say(r[0] and r[3]==60 and r[1]<420 and r[2]<0,'a flat shell glances off its back and flies on',r);print('   ',r)
    r=js("const[p]=T9.set(['penitent'],700);"+shell+"return fly(60,500,672,340)");say(not r[0] and r[5]<=60-40,'one that comes down on it bites',r);print('   ',r)
    r=js("const O=[];for(const[x,y]of[[700,579],[676,596],[724,596]]){const[p]=T9.set(['penitent'],700);T8.boom('mortar',x,y);O.push(60-p.hp,Math.round(Math.abs(p.vx)))}return O");say(r[0]>=45 and r[2]<r[0]*.5 and r[4]<r[0]*.5,'a blast beside it does less than half of one above it',r);print('   ',r)
    r=js("const[p]=T9.set(['penitent'],700);p.knocked=true;p.air=true;p.y-=30;T8.boom('mortar',676,560);return 60-p.hp");say(r>25,'thrown in the air it has no back to hide behind',r)
    r=js("const O=[];for(const a of[0,.25,1.1]){const[p,b]=T9.set(['penitent','acolyte'],700,-150);b.x=560;b.y=480;for(let x=540;x<580;x++)for(let y=481;y<486;y++)solid[y*W+x]=1;const y0=590-Math.tan(a)*300;const h=T8.me;h.y=y0+13;gtRail(h,400,y0,Math.cos(a),Math.sin(a));O.push([60-p.hp,70-b.hp,tracers.length])}return O");say(r[0][0]==0 and r[1][0]==0 and r[2][0]>0,'the Carbine glances off it too, unless you shoot down onto it',r);print('   ',r)
    # it crawls, slower than a Delver, and leaps
    r=js("T9.set(['peon'],900);const d=T9.rush()[0];T9.set(['penitent'],900);const c=T9.rush()[0];return[d,c]");say(r[1]>30 and r[1]<r[0]*.72,'it crawls, and a Delver outruns it (px a turn)',r);print('   ',r)
    r=js("const[p]=T9.set(['penitent'],275);const me=T8.me,h=me.hp;T9.rush(1);const seen=[];for(let i=0;i<900&&S.ev;i++){simStep([0,0,0,0,[]]);const e=S.ev;if(e&&e.k==='rush'&&seen[seen.length-1]!==e.st)seen.push(e.st)}return[h-me.hp,seen,Math.round(p.x),Math.round(me.x-200),p.trFly||0]");say(r[0]>=6 and 'fly' in r[1] and r[3]!=0,'in reach it rears up, leaps and sends you flying',r);print('   ',r)
    r=js("const[p]=T9.set(['penitent'],275);for(let y=560;y<600;y++)for(let x=235;x<243;x++)solid[y*W+x]=1;return[trCan(p,T8.me)]");say(r==[False],'not through a wall',r)
    r=js("const[p]=T9.set(['penitent'],250);T8.me.y=555;for(let x=180;x<215;x++)for(let y=556;y<600;y++)solid[y*W+x]=1;return[trCan(p,T8.me),!!trArc(p,T8.me)&&trArc(p,T8.me).y1]");say(r[0] and abs(r[1]-555)<3,'but it can reach you up on a ledge',r)
    # the Chorister
    heal="const end=()=>{S.phase='end';S.wait=0;S.active=null;S.team=GT.me;nextTurn();let i=0,k=[];while(i++<900){simStep([0,0,0,0,[]]);if(S.ev&&k[k.length-1]!==S.ev.k)k.push(S.ev.k);if(S.phase==='aim'||k.includes('hymn')&&!S.ev)break}return k};"
    r=js(heal+"const[c,a,b]=T9.set(['chorister','acolyte','acolyte'],800,60);b.x=560;a.hp=30;b.hp=30;const r0=c.trR,k=end();return[a.hp,b.hp,r0,c.trR,k]");say(r[0]==42 and r[1]==30 and r[3]==r[2]+60 and 'hymn' in r[4],'whoever is in the ring gets 12 back, whoever is out of it nothing, and the ring grows',r);print('   ',r)
    r=js("const[c,a]=T9.set(['chorister','acolyte'],800,60);a.hp=65;c.trR=450;const go=()=>{trHymnGo();for(let i=0;i<120&&S.ev;i++)trHymnStep(S.ev,1/60);return a.hp};return[go(),go(),go(),c.trR,S.ev]");say(r==[77,89,90,480,None],'it goes past full, by 20 at most, and the ring stops at 480',r)
    r=js("const[c,a]=T9.set(['chorister','acolyte'],800,60);a.hp=30;const q=[];c.trR=200;shove(c,200,-90);q.push(c.trR,trOn(c));T8.run(200);const ev=[];trHymn(ev);q.push(ev.length,trOn(c));GT.myTurns+=2;q.push(trOn(c));return q");say(r==[90,False,0,False,True],'knock it over and the ring starts small again, after a turn off',r)
    r=js("const[c,a]=T9.set(['chorister','acolyte'],800,60);a.hp=90;const ev=[];trHymn(ev);return[ev.length,c.trR]");say(r==[0,150],'nobody with room for more: the ring grows and nothing holds up the game',r)
    r=js("T9.set(['chorister','acolyte','penitent']);return T8.f.indexOf(gtGunner(T8.f))");say(r==1,'neither of them ever takes the shot',r)
    r=js("T9.set(['chorister']);const w=gtWon();winCheck();return[w,T8.f.map(f=>f.alive)]");say(r[0] and r[1]==[False],'with nobody left to sing to it stops, and the floor is won',r)
    r=js("T9.set(['chorister','penitent']);const w=gtWon();winCheck();return[w,T8.f.map(f=>f.alive)]");say(not r[0] and all(r[1]),'but not while a Penitent is still coming',r)
    # who turns up, with room to stand
    out={}
    for fl,k in((2,'purge'),(3,'purge'),(3,'hunt'),(3,'tide')):
        n=ok=near=0
        for s in range(6):
            r=js("localStorage.clear();gtStart(true);GT.test=false;GT.floor=%d;GT.plan[%d]=gtRoute(%d,'%s','mod');gtFloor();const o=troopers.find(t=>risenStill(t)||t.gk==='penitent');if(!o)return null;const p=o.gk==='penitent';return[trFits(o.x,o.y,p?14:8,p?24:48),troopers.filter(t=>t.gk&&t!==o&&Math.hypot(t.x-o.x,t.y-o.y)<(p?170:90)).length,o.gk]"%(fl,fl-1,fl,k))
            if r:n+=1;ok+=r[0];near+=r[1]>0
        out[f'{k} {fl}']=[n,ok,near]
    # company inside the first ring: 25 floors in 30 (29 Dec), so three in six is the least to expect
    say(all(v[0]==6 and v[1]>=5 and v[2]>=3 for v in out.values()),'they turn up on their floors, with room, among the others',out);print('   ',out)
    # one face for all of them
    r=js("let n=0;const m=moMask;moMask=(...a)=>{n++;return m(...a)};const O={};for(const k of['peon','acolyte','pavise','thurifer','pontifex','prior','penitent','chorister','mosaic','tessera']){n=0;rzBake(k,{b:0,d:0,up:0,s:9,m:'cobalt,ruby,gold'.slice(0,k==='tessera'?6:99)});O[k]=n}moMask=m;return O");say(all(v==1 for v in r.values()),'one mask on every one of them',r)
    say(not g.err,'no page errors',g.err[:3])
print('all good' if not bad else f'{bad} wrong');sys.exit(bad>0)
