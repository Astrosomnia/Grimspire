"""30 Dec 2026, second half: Close shave, Subvert, the Bore, and C4 to C8 of the balance pass. python3 tools/test/dec30b.py"""
import json, re, sys
from pathlib import Path
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
P = (Path(__file__).parent / 'panes.py').read_text()
START = re.search(r'^START = "(.*?)"#', P, re.M).group(1); HELP = re.search(r'HELP = r"""(.*?)"""', P, re.S).group(1)
FLAT = "window.F=(x0,x1,y)=>{for(let X=Math.max(0,x0)|0;X<Math.min(W,x1);X++)for(let Y=0;Y<H;Y++)solid[Y*W+X]=Y<y?0:1};window.KEEP=solid.slice();window.L2=()=>{solid.set(KEEP);T.stage('butcher',90,60);T.f=troopers.filter(o=>o.team===GT.foe&&!o.warden).slice(0,2);while(T.f.length<2){const o={...T.f[0],name:'Two'};troopers.push(o);T.f.push(o)}for(const o of T.f){o.gk='peon';o.prior=false;o.mos=null;o.kit=undefined;o.bw=0;o.bh=undefined}S.wind=0;GT.relics=[];GT.oath=null;GT.mods={mortar:[],frag:[],rail:[]};fires.length=0;S.ev=null;for(const o of troopers){o.gtSub=0;o.back=0;o.clr=0;o.arm=0}GT.clear={}};window.turn=()=>{S.turnN+=2;S.feat=null;S.rose[GT.me]=[]};window.did=k=>(S.feat&&S.feat.g[k])||0;window.live=(o,x,y,hp=90)=>Object.assign(o,{alive:true,kc:0,hp,x,y,vx:0,vy:0,air:false,wet:false,skid:false,knocked:false,down:0,gin:1,dissolve:0,rapt:0,hurtN:-1})"
with G(w=1280, h=720) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{L2();{c}}})())"))
    g.frames(2); g.ev(START); g.ev(HELP); g.ev(FLAT)
    # ---- Close shave
    r = js("const t=S.active,m=troopers.find(o=>o.team===GT.me&&o!==t),[f]=T.f,O=[];for(const [d,hurtIt,saw] of [[30,0,0],[30,1,0],[200,0,0],[30,0,1]]){turn();selectWeapon(saw?'chain':'mortar');live(f,t.x+300,300,20);live(m,f.x+d,300,80);hurt(f,40);if(hurtIt)hurt(m,3);roseShave();O.push(did('shave'))}selectWeapon('mortar');return O")
    say(r == [1, 0, 0, 0], 'Close shave: beside one of yours, not hurt, not up close with a blade', r)
    r = js("return [PANES.escape.feat,RC[FEATS.shave.c],RC[FEATS.shieldbreak.c],glzDeed('escape'),Object.keys(FEATHOW).every(k=>FEATS[k])]")
    say(r == ['shave', 'viridian', 'opal', 'Close shave, twice', True], 'it is the Escape Artist\'s now, and Shieldbreaker is a white bonus', r)
    # ---- Subvert
    AS = "const me=GT.me,fo=GT.foe,as=f=>{GT.me=1;GT.foe=3;for(const t of troopers)t.team=t.team===me?1:t.team===fo?3:t.team;const st=S.team;S.team=1;GT.fl={};try{return f()}finally{for(const t of troopers)t.team=t.team===1?me:t.team===3?fo:t.team;GT.me=me;GT.foe=fo;S.team=st}};"
    r = js(AS + "const [a,b]=T.f;return as(()=>{facRail(a);facRail(b);const w={gk:'warden',warden:true,team:3,hp:9};const x=[a.gtSub,b.gtSub||0];GT.fl={};facRail(w);return x.concat(w.gtSub||0,GT.fl.subv||0)})")
    say(r == [1, 0, 0, 0], 'Subvert: once a floor, on whoever you hit first, never the Bellwarden', r)
    for gk, want in (('peon', 1), ('pavise', 1), ('penitent', 1), ('thurifer', 0)):
        r = js(AS + f"const t=S.active,[a,b]=T.f;F(0,W,500);troopers.filter(o=>o.team===me).forEach((o,i)=>live(o,700+i*20,499,100));live(a,300,499,60);live(b,420,499,200);a.gk='{gk}';a.gtSub=0;b.gk='peon';const o=as(()=>{{facRail(a);S.phase='event';S.active=null;S.events=[];S.ev=null;gtRushStart();const n=S.ev&&S.ev.wave.length;let i=0,back=0;b.gtFrost=0;while(S.ev&&i++<4000){{runEvent(1/60);for(const o of troopers)updTrooper(o,1/60);updProjs(1/60)}}return [200-b.hp,a.gtSub,a.alive&&a.hp>0?1:0,troopers.filter(o=>o.team===1&&o.hp<100).length,i<4000]}});a.gk='peon';b.gk='peon';S.ev=null;S.phase='aim';S.active=t;S.team=GT.me;return o")
        say(r[0] >= 40 and r[1] == 0 and r[2] == want and r[4], f'a subverted {gk} goes for its own side and lands one', r)
    r = js(AS + "const t=S.active,[a,b]=T.f;a.gk='chorister';live(a,300,499,45);a.trR=90;troopers.filter(o=>o.team===me).forEach(o=>o.hp=50);const o=as(()=>{a.gtSub=1;const ev=[];trHymn(ev);S.phase='event';trHymnGo();for(let i=0;i<120&&S.ev;i++)trHymnStep(S.ev,1/60);return [ev,troopers.filter(o=>o.team===1&&o.alive).map(o=>o.hp),a.gtSub]});a.gk='peon';S.ev=null;S.phase='aim';return o")
    say(r[0] == ['hymn'] and set(r[1]) == {65} and r[2] == 0, 'a subverted Chorister sings for you', r)
    r = js(AS + "const[a]=T.f;return as(()=>{const s=TRAITS[1].s;GT.oath='gunner';const q=TRAITS[1].s;selectWeapon('mortar');turn();live(a,a.x,a.y,90);S.active.team=1;hurt(a,20);GT.oath=null;return [/Lancet/.test(s),/Mortar/.test(q),a.gtSub]})")
    say(r == [True, True, 1], 'a Gunner subverts with the Mortar', r)
    # ---- the Bore
    BORE = "const t=S.active,[f,q]=T.f;F(0,W,500);const slab=(x0,x1,y0,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)solid[y*W+x]=1};live(q,60,499);q.alive=false;troopers.filter(o=>o.team===GT.me).forEach((o,i)=>live(o,120+i*20,499,100));const go=(w,x,y,vx,vy,o)=>{GT.oath=o;turn();S.phase='resolve';S.fired=true;S.weapon[S.team]=w;const p={w:WP[w],x,y,vx,vy,owner:t,age:1,fuse:3,rest:false,shot:1};projs.length=0;projs.push(p);let n=0;while(projs.length&&n++<600)updProjs(1/60);S.phase='aim';S.fired=false;GT.oath=null;return [p.bored?1:0,Math.round(p.x),Math.round(p.y)]};"
    r = js(BORE + "slab(500,540,200,500);const O=[];for(const o of [null,'breach']){slab(500,540,200,500);live(f,612,499,90);O.push(go('mortar',440,440,400,40,o).concat(f.hp<90))}return O")
    say(r[0][0] == 0 and not r[0][3] and r[1][0] == 1 and r[1][3], 'the Bore: through a wall it would have wasted itself on, and onto whoever is behind it', r)
    r = js(BORE + "slab(500,540,200,500);live(f,470,499,90);const a=go('mortar',380,470,500,-60,'breach').concat(f.hp<90);live(f,612,499,90);slab(500,540,200,500);const b=go('mortar',420,300,200,300,'breach');f.x=900;slab(500,540,200,500);const c=go('mortar',440,440,400,40,'breach');return [a,b,c]")
    say(r[0][0] == 0 and r[0][3] and r[1][0] == 0 and r[2][0] == 0, 'at somebody\'s feet it goes off at their feet. Into the floor, or with nobody behind the wall, it goes off there', r)
    r = js(BORE + "slab(500,540,200,500);live(f,612,499,90);const m=troopers.find(o=>o.team===GT.me&&o!==t);m.x=618;return go('mortar',440,440,400,40,'breach')")
    say(r[0] == 0, 'never onto your own', r)
    r = js(BORE + "const O=[];for(const o of [null,'breach']){slab(500,540,200,500);live(f,650,499,90);O.push(go('frag',440,440,400,-40,o))}return O")
    say(r[0][0] == 0 and r[1][0] == 1, 'a Frag does it too', r)
    # ---- the Gunner, and whoever has just been brought back
    r = js("const t=S.active,[f]=T.f,O=[];gtTakeOath('gunner');O.push(GT.mods.mortar.length);for(const w of ['mortar','frag','jet']){turn();S.weapon[S.team]=w;live(f,f.x,f.y,90);hurt(f,20);O.push(90-f.hp)}GT.oath=null;S.weapon[S.team]='mortar';return O")
    say(r == [0, 24, 24, 20], 'the Gunner: no Guillotine to start with, 20% more from the Mortar and the Frag', r)
    r = js("const t=S.active,m=troopers.find(o=>o.team===GT.me&&o!==t);m.hp=100;gtBack(m);S.active=null;hurt(m,40);S.active=t;const a=m.hp;S.team=GT.foe;S.active=T.f[0];const s=S.phase;gtTurn();S.active=null;hurt(m,40);const b=m.hp;S.team=GT.me;S.active=t;GT.pend=[];gtTurn();S.active=null;hurt(m,20);S.active=t;const c=m.hp;S.phase=s;return [a,b,c]")
    say(r == [80, 60, 40], 'brought back: half damage until your next turn', r)
    # ---- crates
    r = js("const t=S.active,[f]=T.f;F(0,W,500);troopers.filter(o=>o.team===GT.foe&&o!==f).forEach(o=>o.alive=false);live(f,800,499,70);f.kit=['mortar','rail','frag'];crates.length=0;crates.push({x:500,y:499,vy:0,type:'arms',landed:true});const a=crateShot(f);f.kit=['mortar'];const b=crateShot(f);const q=T.f[1];live(q,505,499);const c=crateShot(f);q.alive=false;f.kit=undefined;crates.length=0;return [a&&a.w,b&&b.w,c]")
    say(r == ['rail', 'mortar', None], 'one of the Risen with nothing to shoot at can find a crate, but not beside its own', r)
    # ---- drops and water
    r = js("const [f]=T.f;F(0,400,300);F(400,W,560);live(f,398,299,60);const a=gtDropOk(406,299,f);f.hp=3;const b=gtDropOk(406,299,f);return [a,b,GT_RUSH.drop]")
    say(r == [True, False, 290], 'they drop off higher ledges, unless the fall would finish them', r)
    r = js("const [f]=T.f,O=[];const s=Math.round(sump);for(const daft of [true,false]){F(0,300,s-30);for(let x=300;x<W;x++)for(let y=0;y<H;y++)solid[y*W+x]=y>=s-30+Math.min(60,(x-300)*.5)?1:0;live(f,290,s-31,60);f.face=1;const a={p:f,daft};for(let i=0;i<400&&!a.edge&&f.y<s;i++)gtStep(a,1/60,1.7,true);O.push(f.y>=s-9)}return O")
    say(r == [True, False], 'most of them stop at the edge of the sump', r)
    say(not g.err, 'no errors', g.err[:4])
    # ---- the Bellwarden
    g.ev("localStorage.clear();gtStart(true);GT.test=false;gtTakeOath('pyre');GT.floor=5;GT.plan[4]=gtRoute(5,'boss',null);gtFloor();let i=0;while(S.phase!=='aim'&&i++<9000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;window.B=gtBoss();1")
    bj = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
    r = bj("const x=B.x,y=B.y,b0=solid.slice();for(const q of [-30,0,30])carve(x+q,y+14,44,true,true);carveLine(x-60,y+8,x+60,y+8,9);const n=isSolid(x,y+1),e=isSolid(x+70,y+20),lost=b0.reduce((a,v,i)=>a+(v&&!solid[i]),0);for(let i=0;i<60;i++)updTrooper(B,1/60);const o=[n,Math.abs(B.y-y)<2,lost>800];B.wdRage=true;carve(B.x,B.y+10,50,true,true);o.push(isSolid(B.x,B.y+4));B.wdRage=false;solid.set(b0);B.x=x;B.y=y;B.air=false;return o")
    say(r == [True, True, True, False], 'the stone it stands on cannot be dug, until its armour is off', r)
    r = bj("B.hp=B.gtMax;const y=B.y,x=B.x;enterWater(B);const O=[B.alive,B.podded,B.hp===Math.round(B.gtMax/2),B.wdRage,GT.mark,gtWon()];window.X0=x;return O")
    say(r == [True, True, True, True, None, False], 'in the water: gone, on half its health, and the floor is not won', r)
    r = bj("S.ctl[GT.me]='h';const L=[],me=GT.me;let n=GT.myTurns,i=0,seen=null,back=null;for(const t of troopers)if(t.team===me)t.hp=900;while(i++<40000&&!back){if(S.phase==='aim'&&S.team===me&&GT.myTurns===n+1&&!seen)seen={at:B.wdAt&&B.wdAt.slice(),pod:B.podded};if(S.phase==='aim'&&S.team===me){S.phase='end';S.wait=0}simStep([0,0,0,0,[]]);if(!B.podded&&B.gin>=1)back={x:Math.round(B.x),y:Math.round(B.y),turn:GT.myTurns-n,solid:isSolid(B.x,B.y+1)||B.wdAir}}return {seen,back,x0:X0}")
    ok = r['seen'] and r['seen']['at'] and r['seen']['pod'] and r['back'] and r['back']['turn'] == 1 and r['back']['solid']
    say(ok and abs(r['back']['x'] - r['x0']) > 80, 'you get a turn without it, you are shown where, and it climbs out somewhere else', r)
    r = bj("let i=0;const t0=S.turnN;let mx=0;while(i++<4000&&S.turnN===t0&&S.phase!=='over'){simStep([0,0,0,0,[]]);mx=Math.max(mx,AI.wd?AI.wd.leaps:0)}return [mx,S.phase]")
    say(1 <= r[0] <= 3 or r[1] == 'over', 'and it leaps, up to three times a turn', r)
    r = bj("sinkDrown(B,'lost to the sump');return [B.alive,B.podded]")
    say(r == [False, False], 'the second time, it stays down', r)
    say(not g.err, 'no errors', g.err[:4])
print('all good' if not bad else f'{bad} BAD')
sys.exit(bad > 0)
