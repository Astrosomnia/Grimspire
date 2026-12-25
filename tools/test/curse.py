#!/usr/bin/env python3
"""Cursed crates: every curse does what its card says, in the Ascent and in Skirmish, and lets go when it should.
  python3 tools/test/curse.py [index.html]"""
import sys, json
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += (not ok); print('PASS' if ok else 'FAIL', what, '' if ok else got, flush=True)
ASC = """(()=>{Object.assign(GT_DEV,{tpl:null,oath:null,seed:3});gtStartTest('climb',2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;S.cu={a:[],used:[],fl:0}})();"""
SK = """newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}"""
# lay a curse on whoever's up; run n steps; end the turn; run to this squad's next turn
LIB = """window.CT={step(n=1,f){for(let i=0;i<n;i++)simStep(f||[0,0,0,0,[]])},
 lay(id){const e=cuNew(id,S.active);if(!e)return null;cuLand(e);CT.step(2);return e},
 end(){S.phase='end';S.wait=0;S.charging=false;projs.length=0;let i=0;const n=S.turnN;while(S.turnN===n&&i++<4000)CT.step();},
 pass(){/* the next squad's turn */CT.end();let i=0;while(S.phase!=='aim'&&S.phase!=='over'&&i++<9000)CT.step();return S.team},
 round(tm){let k=0;do{CT.pass();k++;if(S.team!==tm&&S.phase==='aim'){/* sit the other side out */}}while(S.team!==tm&&S.phase!=='over'&&k<12);return S.team===tm},
 safe(){for(const t of troopers){t.hp=400;if(t.gtMax)t.gtMax=400}},flat(){for(const t of troopers)t.stag=false}};"""
def js(g, s): 
    try: r = g.ev('(()=>{' + s + '})()')
    except Exception as e: return [str(e).split('\n')[0]] * 6
    return json.loads(r) if isinstance(r, str) else r
def run(game):
    for mode, START in (('Ascent', ASC), ('Skirmish', SK)):
        with G(w=900, h=600, hash='#mono', game=game) as g:
            g.frames(2); g.p.wait_for_timeout(500); g.ev(LIB)
            def fresh(): g.ev(START); g.ev('CT.safe()')
            fresh(); r = js(g, "const l=Math.max(...troopers.filter(t=>t.alive&&!t.gk).map(t=>t.y));sump=Math.max(sump,l+70);const a=sump;CT.lay('water');CT.step(240);return JSON.stringify([a-sump,l<sump-2,S.cu.a.length,troopers.filter(t=>t.alive&&!t.gk&&t.wet).length])")
            say(r[0] >= 14 and r[1] and r[2] == 0 and r[3] == 0, f'{mode}: High water rises to somebody\'s boots and no further', r)
            fresh(); r = js(g, "const t=S.active,p=[t.x,t.y],e=CT.lay('swap');if(!e)return'null';const o=troopers[e.f];return JSON.stringify([Math.hypot(o.x-p[0],o.y-p[1])<14,o!==t,foe(o.team,t.team),Math.hypot(t.x-p[0],t.y-p[1])>20])")
            say(r == [True]*4, f'{mode}: Trade places swaps you with one of them', r)
            fresh(); r = js(g, "const t=S.active,n=mines.length;CT.lay('gift');const m=mines[mines.length-1];const d=[mines.length-n,Math.abs(m.x-t.x)<8];CT.step(60*7);return JSON.stringify([...d,mines.includes(m)&&!m.dead,t.hp<400])")
            say(r[0] == 1 and r[1] and not r[2] and r[3], f'{mode}: Parting gift goes off if you stand on it', r)
            fresh(); r = js(g, "const t=S.active,x0=t.x,y0=t.y,J=()=>{Object.assign(t,{x:x0,y:y0,vx:0,vy:-255,air:true,crouch:0,recover:0,down:0});let hi=0;for(let i=0;i<60;i++){t.vx=0;CT.step();hi=Math.max(hi,y0-t.y)}return hi};const a=J();CT.lay('moon');const b=J(),g1=G;cuLift(S.cu.a[0]);return JSON.stringify([Math.round(a),Math.round(b),g1<G,G])")
            say(r[1] > r[0]*1.4 and r[2] and r[3] == 620, f'{mode}: Moonfall, a jump goes {r[0]} then {r[1]} px', r)
            fresh(); r = js(g, "const D=()=>{let n=0;for(let i=0;i<solid.length;i++)n+=solid[i];return n},t=S.active,x=t.x,y=t.y+30;const keep=solid.slice();const dig=()=>{solid.set(keep);const n=D();explode(x,y,40,0);return n-D()};const a=dig();CT.lay('soft');const b=dig();return JSON.stringify([cuDig(40)/40,+(b/a).toFixed(1)])")
            say(r[0] == 2 and r[1] > 1.5, f'{mode}: Soft stone digs twice as deep ({r[1]}x the stone)', r)
            fresh(); r = js(g, "const t=S.active,K=()=>{t.vx=t.vy=0;t.air=t.knocked=t.skid=false;shove(t,100,-10);return t.vx};const a=K();CT.lay('slip');const b=K(),o=troopers.find(q=>q.alive&&foe(q.team,t.team)&&!q.warden);const Q=()=>{o.vx=o.vy=0;o.air=o.knocked=o.skid=false;shove(o,100,-10);return o.vx};const c=Q();cuLift(S.cu.a[0]);return JSON.stringify([+(b/a).toFixed(2),Q()===c])")
            say(1.35 < r[0] < 1.5 and r[1], f'{mode}: Slippery shoves your squad further, not theirs', r)
            fresh(); r = js(g, "const t=S.active;CT.lay('vol');const o=troopers.find(q=>q.alive&&q!==t&&!q.warden);const m=troopers.find(q=>q.alive&&q!==t&&q!==o&&!q.warden);m.x=o.x+14;m.y=o.y;const h=m.hp;o.hp=0;killTrooper(o);return JSON.stringify([m.hp<h])")
            say(r == [True], f'{mode}: Volatile, the dead blow up', r)
            fresh(); r = js(g, "const t=S.active,e=CT.lay('bound');if(!e)return'null';const o=troopers[e.f];o.hp=t.hp=200;hurt(o,30,true);const a=[t.hp<200];const h=o.hp;hurt(t,20,true);a.push(o.hp<h);t.hp=5;o.hp=200;hurt(o,90,true);a.push(t.hp===1);o.alive=false;CT.step(3);a.push(S.cu.a.length===0);return JSON.stringify(a)")
            say(r == [True]*4, f'{mode}: Bound shares every hit, never finishes you, ends with either of you', r)
            fresh(); r = js(g, "const t=S.active,e=CT.lay('potato'),o=troopers.find(q=>q.alive&&foe(q.team,t.team)&&!q.warden);const a=[e.d.h===troopers.indexOf(t)];hurt(o,3,true);a.push(e.d.h===troopers.indexOf(o));const tm=S.team;let k=0;const left=[e.left];while(S.cu&&S.cu.a.includes(e)&&k++<9&&S.phase!=='over'){CT.safe();const h=o.hp;CT.round(tm);left.push(S.cu&&S.cu.a.includes(e)?e.left:'boom')}return JSON.stringify([a,left])")
            say(r[0] == [True, True] and r[1][-1] == 'boom' and len(r[1]) == 5, f'{mode}: Hot potato passes on a hit and blows after three more turns', r)
            for id, n, probe in (('frag', 3, "!hasAmmo(WP.mortar)&&!hasAmmo(WP.rail)&&hasAmmo(WP.frag)&&curW().id==='frag'&&hasAmmo(WP.grapnel)"), ('dip', 3, "ARS.filter(w=>!cuTool(w)&&!w.off&&hasAmmo(w)&&w.kind!=='votive').length===1&&hasAmmo(curW())&&!cuTool(curW())"),
                                 ('gale', 3, "Math.abs(S.wind)===1"), ('dark', 2, "cuMine('dark')"), ('cross', 2, "cuX()===-1"), ('head', 1, "cuFlip()"), ('pin', 3, "cuOn('pin',S.team)"), ('back', 3, "cuOn('back',S.team)")):
                fresh(); r = js(g, f"const tm=S.team,am=JSON.stringify(S.ammo[tm]),e=CT.lay('{id}');const now=!!({probe});const seen=[];for(let i=0;i<{n}+1;i++){{CT.safe();if(!CT.round(tm))break;seen.push(!!({probe}))}}return JSON.stringify([now&&'{id}'!=='gale',seen,S.cu.a.length])")
                say(r[0] is False and r[1] == [True]*n + [r[1][-1] if id == 'gale' else False] and r[2] == 0, f'{mode}: {id} starts next turn, lasts {n}, then lets go', r)
            fresh(); r = js(g, "const t=S.active,tm=S.team;CT.lay('cross');CT.safe();CT.round(tm);const a=S.active,x=a.x,am=a.aim,wide=()=>1;CT.step(12,[1,0,0,0,[]]);const dx=a.x-x;CT.step(10,[4,0,0,0,[]]);return JSON.stringify([dx>=0&&a.face===1,a.aim>am])")
            say(r == [True, True], f'{mode}: Crossed wires, left walks right and up aims down', r)
            fresh(); r = js(g, "const tm=S.team;CT.lay('stag');const a=[S.stag];CT.safe();CT.pass();const b=S.stag;CT.safe();while(S.team!==tm)CT.pass();const c=S.stag;const n=S.turnN;CT.pass();const d=S.team!==tm?S.stag:null;CT.safe();while(S.team!==tm||S.turnN===n)CT.pass();return JSON.stringify([a[0],b,c,d,S.stag,S.cu.a.length])")
            say(r[0] is False and r[2] is True and r[3] in (True, None) and r[4] is False and r[5] == 0, f'{mode}: Seized up holds everybody for one round', r)
            fresh(); r = js(g, "const tm=S.team;CT.lay('sleep');CT.safe();const P=()=>troopers.filter(t=>t.team===tm&&t.alive).map(t=>[Math.round(t.x),Math.round(t.y)]);let a=P();const mv=[];for(let i=0;i<4;i++){CT.safe();const q0=P();CT.round(tm);const q=P();mv.push(q.filter((p,k)=>q0[k]&&Math.hypot(p[0]-q0[k][0],p[1]-q0[k][1])>60).length)}const dry=troopers.filter(t=>t.team===tm&&t.alive&&t.wet).length;return JSON.stringify([mv,dry,S.cu.a.length])")
            say(min(r[0][:3]) >= 2 and r[2] == 0, f'{mode}: Sleepwalker moves the squad three turns running', r)
            fresh(); r = js(g, "const t=S.active;t.hp=400;CT.lay('back');cuBegin();S.weapon[S.team]='mortar';S.shots=1;t.aim=-1.2;t.face=t.x<W/2?1:-1;S.charging=true;S.charge=.5;const A=troopers.filter(o=>foe(o.team,t.team));const keep=A.map(o=>[o.x,o.y]);A.forEach((o,i)=>{o.x=t.face>0?20+i*9:W-20-i*9;o.y=60});launch();let bk=null,near=1e9,i=0;while(i++<900){CT.step();A.forEach((o,k)=>{o.vx=o.vy=0;o.x=t.face>0?20+k*9:W-20-k*9;o.y=60;o.air=false});const p=projs.find(p=>p.cuBack);if(p){bk=p;near=Math.min(near,Math.hypot(p.x-t.x,p.y-t.y+12))}else if(bk)break}return JSON.stringify([!!bk,Math.round(near)])")
            say(r[0] and r[1] < 60, f'{mode}: Return to sender, a miss comes back to within {r[1]} px', r)
            fresh(); r = js(g, "const t=S.active;CT.lay('pin');cuBegin();let x=0,y=0;for(let k=90;k<W-90;k+=5){const a=surf(k);if(a<sump-60&&a>140&&Math.abs(surf(k+8)-a)<6&&Math.abs(surf(k-8)-a)<6&&!troopers.some(q=>q.alive&&Math.abs(q.x-k)<60)&&!barrels.some(q=>Math.abs(q.x-k)<40)){x=k;y=a;break}}projs.push({w:WP.mortar,x,y:y-90,vx:20,vy:60,owner:t,age:1,fuse:0,rest:false});S.phase='resolve';let b=0,up=false,i=0;while(projs.length&&i++<900){CT.step();const p=projs[0];if(p&&p.pb){b=1;if(p.vy<0)up=true}}return JSON.stringify([b,up,projs.length])")
            say(r[0] == 1 and r[1] and r[2] == 0, f'{mode}: Pinball bounces once, then blows', r)
            g.ev(START.replace('seed:3','seed:4')); g.ev('CT.safe()'); r = js(g, "crates=[];const tm=S.team,ctl=S.ctl[tm];CT.lay('poss');const am=JSON.stringify(S.ammo[tm]);CT.safe();CT.end();let i=0;while(!(S.team===tm&&S.phase==='aim')&&i++<30000){if(S.phase==='aim'&&S.team!==tm){CT.end()}else CT.step()}const on=isCPU(),n=S.turnN;i=0;let fired=false;while(S.turnN===n&&i++<60*50){crates=[];CT.step();if(S.fired)fired=true}let k=0;while(!(S.team===tm&&S.phase==='aim')&&k++<30000){if(S.phase==='aim'&&S.team!==tm)CT.end();else CT.step()}return JSON.stringify([on,fired,Math.round(i/60),S.ctl[tm]===ctl,isCPU()])")
            say(r[0] and r[1] and r[2] < 40 and r[3] and not r[4], f'{mode}: Possessed plays one turn ({r[2]} s) and hands it back', r)
            if mode == 'Ascent':
                fresh(); r = js(g, "const t=S.active;CT.lay('mark');const f=troopers.find(o=>o.alive&&o.team===GT.foe);const a=[foesOf(f).length===1&&foesOf(f)[0]===t,gtPrey(f)===t];const tm=S.team;CT.safe();CT.round(tm);a.push(cuOn('mark'));CT.safe();CT.round(tm);a.push(cuOn('mark'));return JSON.stringify(a)")
                say(r == [True, True, True, False], 'Ascent: Marked, the Risen go for one trooper for two rounds', r)
            else:
                fresh(); say(js(g, "return JSON.stringify(cuCan('mark',S.active))") is False, 'Skirmish: Marked never comes up against people')
            # the crate itself
            g.ev("window.__h=CU_HASH;CU_HASH='gale'"); fresh()
            if mode == 'Ascent':
                g.ev("gtCrate({x:S.active.x,y:S.active.y,type:'arms'},S.active)"); a = js(g, "return JSON.stringify([!$('#cuM').hidden,$('#gtPick').hidden,S.paused])")
                g.p.wait_for_timeout(2100); g.frames(2); b = js(g, "return JSON.stringify([$('#cuM').hidden,!$('#gtPick').hidden,!!$('#cuBar'),$('#gtPickL').children.length])")
                g.ev("$('#gtPickL button').click();CT.step(3)"); g.frames(3); c = js(g, "return JSON.stringify([$('#gtPick').hidden,!$('#cuBar'),S.cu.a.map(e=>e.id),S.paused,!!document.querySelector('.cuchip')])")
                say(a == [True]*3 and b[:3] == [True]*3 and b[3] >= 3 and c == [True, True, ['gale'], False, True], 'Ascent: sigil, then the crate with the curse over it, then it lands', [a, b, c])
            else:
                r = js(g, "const t=S.active;collect({x:t.x,y:t.y,type:'arms'},t);const h=S.cuHold>0,tm=S.timer;CT.step(30);const st=S.timer===tm;CT.step(200);return JSON.stringify([h,st,S.cuHold,S.cu.a.map(e=>e.id)])")
                say(r == [True, True, 0, ['gale']], 'Skirmish: the world stops for the card, then it lands', r)
            g.ev("CU_HASH=''"); fresh()
            r = js(g, "const n=4000;let k=0;const t=S.active;if(cuAsc())GT.floor=2;for(let i=0;i<n;i++){S.cu={a:[],used:[],fl:0};if(cuRoll(t))k++}let f1=0;if(cuAsc()){GT.floor=1;for(let i=0;i<400;i++){S.cu={a:[],used:[],fl:0};if(cuRoll(t))f1++}GT.floor=2;S.cu={a:[],used:[],fl:1};for(let i=0;i<400;i++)if(cuRoll(t))f1++}return JSON.stringify([k/n,f1])")
            want = 1/6 if mode == 'Ascent' else 1/5
            say(abs(r[0]-want) < .03 and r[1] == 0, f'{mode}: about one crate in {round(1/want)}' + (', none on floor one, one a floor' if mode == 'Ascent' else ''), r)
            print(g.err[:3]); global bad; bad += bool(g.err)

def marks():
    # the mark by the squad's name: clear of the names, the clock and the pause button on every screen, and it opens and shuts
    for w, h, ph in ((1280, 720, False), (390, 760, True), (844, 390, True), (360, 640, True)):
        with G(w=w, h=h, phone=ph, hash='#mono') as g:
            g.frames(2); g.p.wait_for_timeout(500); g.ev(LIB); hits = []; n = 0
            for start in (ASC, "newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));CT.step(300)", "newGame('hot',35,Object.assign(mkCfg('hot',[0,1,2,3]),{mode:'hot',map:'open'}));CT.step(300)"):
                g.ev(start); g.ev("for(const tm of new Set(cuAsc()?[GT.me]:S.order)){const e=cuNew('gale',troopers.find(t=>t.team===tm));cuLand(e)}"); g.frames(4)
                r = js(g, "const R=o=>o.getBoundingClientRect(),X=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1,M=[...document.querySelectorAll('.cuchip')],T=[R($('#glass')),R($('#pauseBtn')),...[...document.querySelectorAll('#hud .team')].map(cuSpan)];return JSON.stringify([M.length,M.filter(m=>T.some(t=>X(R(m),t))||R(m).left<0||R(m).right>innerWidth).map(m=>m.id)])")
                n += r[0]; hits += r[1]
            say(n == 7 and not hits, f'{w}x{h}: the mark sits clear of the names, the clock and pause', [n, hits])
            x, y = js(g, "const r=$('.cuchip').getBoundingClientRect();return JSON.stringify([r.left+19,r.top+20])"); see = "return JSON.stringify([!!document.querySelector('.cuchip.open'),getComputedStyle($('.cutip')).visibility==='visible',(r=>r.left>=0&&r.right<=innerWidth)($('.cutip').getBoundingClientRect()),S.fired||S.paused||false])"
            act = (lambda a, b: g.p.touchscreen.tap(a, b)) if ph else (lambda a, b: g.p.mouse.move(a, b))
            act(x, y); g.frames(2); g.p.wait_for_timeout(300); o = js(g, see)
            act(*((x, y) if ph else (w/2, h/2))); g.frames(2); g.p.wait_for_function("getComputedStyle(document.querySelector('.cutip')).visibility==='hidden'", timeout=5000, polling=100); c = js(g, see)
            if ph: act(x, y); g.frames(2); act(w/2, h/2); g.frames(2); g.p.wait_for_timeout(400); c2 = js(g, see); c = [c[0] or c2[0], c[1] or c2[1], c[2], c[3] or c2[3]]
            say(o == [True, True, True, False] and c[:2] == [False, False] and not c[3], f"{w}x{h}: {'a tap' if ph else 'pointing at it'} opens it, {'another tap, or a tap elsewhere,' if ph else 'moving off'} shuts it", [o, c])
            say(js(g, "return JSON.stringify(Object.keys(CU).filter(id=>CU[id].at!=='now'&&!CU_IS[id]))") == [], 'every curse that stays has something to say')
            print(g.err[:3]); global bad; bad += bool(g.err)
if len(sys.argv) < 2 or sys.argv[1] == 'marks': marks()
if sys.argv[1:] != ['marks']: run(sys.argv[1] if len(sys.argv) > 1 else None)
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
