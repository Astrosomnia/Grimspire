"""The Risen's trades (28 Dec): the Penitent, the Chorister, the Delver and the mask, each rule played out in the real game.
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
    # the Penitent
    r=js("const[p,a]=T9.set(['penitent','acolyte']);hurt(a,30);return[a.hp,p.hp]");say(r==[70,60],'a hit on a Risen beside it lands on the Penitent instead',r)
    r=js("const[p,a]=T9.set(['penitent','acolyte'],700,200);hurt(a,30);return[a.hp,p.hp]");say(r==[40,90],'but not from too far away',r)
    r=js("const[p,a]=T9.set(['penitent','acolyte']);p.hp=12;hurt(a,30);return[a.hp,p.hp]");say(r==[52,0],'it can only take what it has left',r)
    r=js("const[p,a,b]=T9.set(['penitent','acolyte','acolyte'],700,14);T8.boom('mortar',712,590);const h=[a.hp,b.hp,p.hp],o=[trOn(p),p.trOff-GT.myTurns];const k=p.trT;T8.run(200);hurt(a,10);return[...h,...o,a.hp]");say(230-sum(r[:3])>100 and r[2]==0 and r[3] is False and r[0]+r[1]>85,'one shell into a crowd: it takes all it can, and dies of it',r);print('   ',r)
    r=js("const[p,a]=T9.set(['penitent','acolyte']);shove(p,200,-90);T8.run(200);const o=[trOn(p)];GT.myTurns++;o.push(trOn(p));GT.myTurns++;o.push(trOn(p));return o");say(r==[False,False,True],'it stays knocked out through your next turn, then goes back to it',r)
    r=js("const[p,t]=T9.set(['penitent','acolyte']);t.mos=['cobalt'];t.mos0=['cobalt'];t.tess=true;hurt(t,30);const a=[t.hp,p.hp];t.mos=[];hurt(t,30);return[...a,t.hp,p.hp]");say(r==[55,90,55,60],'whole glass looks after itself; a broken Tessera can be prayed for',r)
    r=js("const[p,a]=T9.set(['penitent','acolyte']);a.y=sump+20;a.wet=true;for(let i=0;i<900&&a.alive;i++)simStep([0,0,0,0,[]]);return[a.alive,p.hp]");print('    in the water:',r)
    # the Chorister
    r=js("T9.set(['peon'],600);const one=T9.rush();T9.set(['peon','chorister'],600,100);const sung=T9.rush();T9.set(['peon','chorister'],600,100);shove(T8.f[1],220,-90);T8.run(160);T8.f[1].x=700;const off=T9.rush();return[one[0],sung[0],sung[1],off[0]]")
    say(r[1]>r[0]*1.2 and abs(r[3]-r[0])<6 and r[2]==0,'the rush goes further while it sings, and not when it has been floored (px)',r);print('   ',r)
    r=js("T9.set(['chorister','penitent']);return[gtGunner(T8.f)===undefined||gtGunner(T8.f)===null||!risenStill(gtGunner(T8.f)),T9.set(['chorister','acolyte','penitent']).indexOf(gtGunner(T8.f))]");say(r[1]==1,'neither of them ever takes the shot',r)
    r=js("T9.set(['chorister','penitent']);const w=gtWon();winCheck();return[w,T8.f.map(f=>f.alive),S.phase]");say(r[0] and r[1]==[False,False],'with nobody left to work for they stop, and the floor is won',r)
    r=js("T9.set(['chorister','penitent','peon']);const w=gtWon();winCheck();return[w,T8.f.map(f=>f.alive)]");say(not r[0] and all(r[1]),'but not while anyone still needs them',r)
    # who turns up, with room to stand
    out={}
    for fl,k in((2,'purge'),(3,'purge'),(3,'hunt'),(3,'tide')):
        n=ok=cov=0
        for s in range(6):
            r=js("localStorage.clear();gtStart(true);GT.test=false;GT.floor=%d;GT.plan[%d]=gtRoute(%d,'%s','mod');gtFloor();const o=troopers.find(risenStill);if(!o)return null;const p=o.gk==='penitent';return[trFits(o.x,o.y,p?13:8,p?28:48),troopers.filter(t=>t.gk&&trFor(t)).length||troopers.filter(t=>t.gk&&t!==o&&!(t.mos&&t.mos.length)&&Math.hypot(t.x-o.x,t.y-o.y)<TRADE.penitent.reach).length]"%(fl,fl-1,fl,k))
            if r:n+=1;ok+=r[0];cov+=r[1]>0
        out[f'{k} {fl}']=[n,ok,cov]
    say(all(v[0]==6 and v[1]>=5 for v in out.values()) and out['purge 3'][2]>=5 and out['hunt 3'][2]==6,'they turn up on their floors, with room, and the Penitent has somebody to pray for',out);print('   ',out)
    # one face for all of them
    r=js("let n=0;const m=moMask;moMask=(...a)=>{n++;return m(...a)};const O={};for(const k of['peon','acolyte','pavise','thurifer','pontifex','prior','penitent','chorister','mosaic','tessera']){n=0;rzBake(k,{b:0,d:0,up:0,s:9,m:'cobalt,ruby,gold'.slice(0,k==='tessera'?6:99)});O[k]=n}moMask=m;return O");say(all(v==1 for v in r.values()),'one mask on every one of them',r)
    say(not g.err,'no page errors',g.err[:3])
print('all good' if not bad else f'{bad} wrong');sys.exit(bad>0)
