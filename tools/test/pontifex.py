"""The Pontifex (30 Dec 2026): it reads the ground, and never lays a girder nobody can use. Built scenes, then real floors.
python3 tools/test/pontifex.py [real floors to try, 24] [folder for pictures]"""
import json, sys
from gs import G
bad = 0; NF = int(sys.argv[1]) if len(sys.argv) > 1 else 24; OUT = sys.argv[2] if len(sys.argv) > 2 else ''
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
D = __file__.rsplit('/', 1)[0]
RUN = open(D + '/rooms.py').read().split('RUN = "')[1].split('"\n')[0]; GO = open(D + '/dec30c.py').read().split('GO = r"""')[1].split('"""')[0]
SC = r""";window.BOX=(x0,y0,x1,y1,v)=>{for(let y=Math.max(0,y0|0);y<Math.min(H,y1);y++)for(let x=Math.max(0,x0|0);x<Math.min(W,x1);x++)solid[y*W+x]=v;for(const g of[mctx,tctx]){if(v){g.fillStyle=g===mctx?'#fff':'#4a4e58';g.fillRect(x0,y0,x1-x0,y1-y0)}else g.clearRect(x0,y0,x1-x0,y1-y0)}};
window.SCENE=(land,foes,me)=>{GO('marksman');W;BOX(0,0,W,H,0);girders.length=0;builds.length=0;crates.length=0;mines.length=0;barrels.length=0;fixtures.length=0;fires.length=0;if(window.NS&&NS.kit)NS.kit.length=0;sump=H-40;GT.pend=[];for(const b of land)BOX(b[0],b[1],b[2],b[3]===undefined?H-60:b[3],1);
 const M_=troopers.filter(t=>t.team===GT.me),F_=troopers.filter(t=>t.team===GT.foe);const T0=F_[0];troopers=troopers.filter(t=>t.team===GT.me);M_.forEach((t,i)=>{t.alive=i===0;t.hp=i===0?100:0;t.gone=i>0;if(!i){t.x=me[0];t.y=me[1];t.vx=t.vy=0;t.air=false}});
 window.F=foes.map(([k,x,y],i)=>{const o=Object.assign({},T0,{gk:k,name:GT_FOES[k].name+' '+(i+1),x,y,hp:GT_FOES[k].hp,gtMax:GT_FOES[k].hp,alive:true,gin:1,air:false,wet:false,vx:0,vy:0,gtNew:-1,thief:0,stag:false,gtFrost:0,gtSub:0,down:0,gtLost:0,mos:null,prior:false,boss:false,gtClaw:-9,gtStuck:0});troopers.push(o);return o});gtWon=()=>false;GT.tide=null;S.wind=0;window.SAY_=[];const b0=window.B0||(window.B0=banner);banner=(a,b,c)=>{SAY_.push(b);b0(a,b,c)}};
window.PPLAN=()=>{const M=gtNavBuild();gtNavFrom(M,true);const w=F.filter(p=>p.alive&&risenRusher(p)).map(p=>({p,target:gtPrey(p)})),p=F.find(q=>q.gk==='pontifex');const P=pontPlan(M,w,p);return P&&{x:P.g.x,y:P.g.y,rot:+P.g.rot.toFixed(2),half:P.half||0,walk:P.walk?[P.walk.x,P.walk.y]:0,free:P.freed.map(q=>q.name),who:P.who.map(q=>q.name),v:+P.v.toFixed(1)}};
// play the rush for real
window.PRUSH=()=>{S.team=GT.foe;S.phase='event';S.events=[];S.ev=null;const g0=girders.length;gtRushStart();let i=0;while((S.ev&&S.ev.k==='rush'||builds.length)&&i++<2400){const e=S.ev;if(!e){simStep([0,0,0,0,[]]);continue}simStep([0,0,0,0,[]])}S.turnN++;return girders.length-g0};
window.PCUT=()=>{const M=gtNavBuild();gtNavFrom(M,true);return F.filter(p=>p.alive&&!gtNavAt(M,p)).map(p=>p.name)}"""
S = {  # name: land [x0,top,x1,(bottom)], foes, me, what should happen
 'an ally over a gap': ("[[60,600,400],[540,600,1200]]", "[['pontifex',300,599],['peon',340,599]]", "[1100,599]"),
 'an ally over a gap, the Pontifex already across': ("[[60,600,400],[540,600,1200]]", "[['peon',340,599],['pontifex',600,599]]", "[1100,599]"),
 'only itself cut off': ("[[60,600,400],[540,600,1200]]", "[['pontifex',300,599],['peon',900,599]]", "[1100,599]"),
 'an ally down a pit': ("[[60,480,400],[400,600,560],[560,480,1200]]", "[['peon',480,599],['pontifex',650,479]]", "[1100,479]"),
 'a wall in the way': ("[[60,600,1200],[600,490,1200]]", "[['peon',400,599],['pontifex',300,599]]", "[1000,489]"),
 'nobody needs one': ("[[60,600,1200]]", "[['peon',300,599],['pontifex',240,599]]", "[1100,599]"),
 'too wide for one': ("[[60,600,400],[630,600,1200]]", "[['peon',340,599],['pontifex',300,599]]", "[1100,599]"),
 'too far to throw': ("[[60,600,700],[840,600,1240]]", "[['peon',640,599],['pontifex',200,599]]", "[1180,599]"),
 'the long way round': ("[[60,400,420],[60,640,1240],[560,400,1240,420],[1180,420,1240]]", "[['peon',300,399],['pontifex',360,399]]", "[700,399]")}
WANT = {'an ally over a gap': ('A bridge|across', 1), 'an ally over a gap, the Pontifex already across': ('A bridge for Delver', 1), 'only itself cut off': ('its own way', 1), 'an ally down a pit': ('for Delver', 1), 'a wall in the way': ('ramp|bridge|way', 1),
 'nobody needs one': ('', 0), 'too wide for one': ('starts a bridge / A bridge for', 2), 'too far to throw': ('bridge', 1)}
import re
with G(w=1366, h=768) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())")); g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN); g.ev(GO + SC)
    for n, (land, foes, me) in S.items():
        a = js(f"SCENE({land},{foes},{me});return [PCUT(),PPLAN()]")
        if OUT: g.ev("S.camFree=true;S.zoom=.8;scale=baseScale*.8;cam.x=F[0].x-300;cam.y=300"); g.frames(2, 33)
        L = []
        for k in range(3):
            L.append(js("const n=PRUSH();return [n,SAY_.splice(0).filter(s=>/bridge|ramp|way|cut/i.test(s||'')),PCUT(),F.map(p=>[p.name,p.x|0,p.y|0,p.alive])]"))
            if OUT and not k: g.frames(3, 33); g.shot(f"{OUT}/{n.replace(' ', '_')}.png")
        print('   ', n, '| cut off:', a[0], '| plan:', a[1]); [print('       rush', i + 1, x) for i, x in enumerate(L)]
        if n in WANT:
            w, c = WANT[n]; said = ' / '.join(s for x in L for s in x[1]); laid = sum(x[0] for x in L)
            say(laid == c and (not w or re.search(w, said)) and not L[-1][2], n, [laid, said, L[-1][2]])
    say(not g.err, 'no errors', g.err[:3])
    # real floors: every girder it lays has to be some use to somebody the moment it's down
    r = js("""const O={floors:0,cut:0,laid:0,free:0,cuts:0,halves:0,walks:0,ms:0,worst:0,old:0,oldUse:0,bad:0};
      for(let s=0;s<%d;s++)for(const tpl of['bridge','climb','open','room','nave','colossus']){Object.assign(GT_DEV,{tpl,seed:300+s*7});gtStartTest('',2+s%%2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);
        let F=troopers.filter(t=>t.team===GT.foe&&t.alive&&!t.warden&&!t.boss&&!(t.gin<1)&&risenRusher(t));if(F.length<2)continue;let p=F.find(t=>t.gk==='pontifex');if(!p){p=F.find(t=>t.gk==='peon'||t.gk==='thurifer')||F[0];p.gk='pontifex'}O.floors++;
        const M=gtNavBuild();gtNavFrom(M,true);const before=F.map(q=>{const n=gtNavAt(M,q);return n?n.d:1e9});O.cut+=before.some(d=>d>=1e9)?1:0;const w=F.map(q=>({p:q,target:gtPrey(q)}));const t=performance.now(),P=pontPlan(M,w,p),ms=performance.now()-t;O.ms+=ms;O.worst=Math.max(O.worst,ms);
        const use=g=>{const was=solid.slice();stampGirder(g);const N=gtNavBuild();gtNavFrom(N,true);girders.pop();solid.set(was);const D=F.map(q=>{const n=gtNavAt(N,q);return n?n.d:1e9});let fr=0,sv=0,lost=0;D.forEach((d,i)=>{if(before[i]>=1e9&&d<1e9)fr++;else if(before[i]<1e9){sv+=before[i]-Math.min(d,30);if(d>=1e9)lost++}});return[fr,sv,lost]};
        if(P){if(P.walk)O.walks++;else if(P.half)O.halves++;else{O.laid++;const[fr,sv,lost]=use({x:P.g.x,y:P.g.y,rot:P.g.rot,len:1});if(fr)O.free++;else if(sv>1)O.cuts++;else O.bad++;if(lost)O.bad++}}
        if(before.some(d=>d>=1e9)&&window.OLDSPOT){const d0=Math.sign(gtPrey(p).x-p.x)||1,b=OLDSPOT(p,d0,gtPrey(p))||OLDSPOT(p,-d0,gtPrey(p));if(b){O.old++;const[fr,sv]=use({x:b.x,y:b.y,rot:b.rot,len:1});if(fr||sv>1)O.oldUse++}}}
      O.ms=+(O.ms/O.floors).toFixed(1);O.worst=+O.worst.toFixed(1);return O""" % max(1, NF // 6)) if not g.ev("""(()=>{window.OLDOK=(x,y)=>x>50&&x<W-50&&!girders.some(g=>Math.hypot(g.x-x,g.y-y)<40)&&!troopers.some(o=>o.alive&&Math.abs(o.x-x)<50&&o.y>y-2&&o.y-(o.bh||BH)<y+6);
      window.OLDSPOT=(p,d,t)=>{let x=p.x,y=p.y;for(let i=0;i*2<230;i++){const nx=x+d*2;if(nx<30||nx>W-30)return null;let up=0;while(up<12&&isSolid(nx,y-up))up++;if(up>=12){const gx=x+d*34,gy=y-27;if(t.y>y-30||gy<40)return null;return OLDOK(gx,gy)?{x:gx,y:gy,rot:-d*.62}:null}y-=up;let k=0;while(k<40&&!isSolid(nx,y+1+k))k++;if(k>=40){const gx=nx+d*44,gy=y+3;return gy<sump-8&&OLDOK(gx,gy)?{x:gx,y:gy,rot:0}:null}y+=k;x=nx}return null}})()""") else 0
    print('    real floors:', r); say(r['bad'] == 0 and r['free'] > 0, 'on real floors, every girder it lays is of use the moment it is down', r)
    say(not g.err, 'no errors on real floors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
