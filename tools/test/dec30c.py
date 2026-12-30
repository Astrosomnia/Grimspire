"""30 Dec 2026, third batch (Jarred's notes while the maps were being mended): burn deaths, Last Stand in water, Judgement by drowning, Uphill's angle, the Abyss and Delvers,
the lift, and what the Collection shows at the end. python3 tools/test/dec30c.py"""
import json, sys
from pathlib import Path
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
RUN = (Path(__file__).parent / 'rooms.py').read_text().split('RUN = "')[1].split('"\n')[0]
GO = r"""window.GO=(oath,s=2)=>{RUN({});GT.floor=1;GT.plan=[gtRoute(1,'purge','doc')];GT.plan[0].tpl='open';GT.plan[0].seed=s;GT.oath=null;GT.mods={mortar:[],frag:[],rail:[]};GT.docs=[];gtFloor();gtTakeOath(oath||'judgement');if(oath!=='judgement')GT.judged=null;let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;
window.F=troopers.filter(t=>t.team===GT.foe&&t.alive);window.M=troopers.filter(t=>t.team===GT.me&&t.alive)};window.CAMS=[];1"""
with G(w=1000, h=600) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
    g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN); g.ev(GO)
    # ---- burning
    r = js("GO('marksman');const[a,b,c]=F;for(const f of F)f.gtBurn=0;a.hp=5;b.hp=4;c.hp=40;for(const f of[a,b,c]){f.gtBurn=3;f.gtBurnD=6}S.phase='end';S.wait=0;const seen=[],hp=[];let i=0;while(i++<4000){simStep([0,0,0,0,[]]);if(S.ev&&S.ev.k==='burn'){if(hp.length<1)hp.push(c.hp);const f=S.ev.f;if(f&&!seen.includes(f.name+f.x))seen.push(f.name+f.x);window.WAS=1}else if(window.WAS)break}window.WAS=0;return [hp[0],seen.length,a.alive,b.alive,c.alive,i<4000]")
    say(r == [34, 2, False, False, True, True], 'burning: whoever it won\'t finish burns at once, and each one it will is looked at before it dies', r)
    r = js("GO('marksman');for(const f of F){f.hp=3;f.gtBurn=2;f.gtBurnD=6}GT.pend=[];S.phase='end';S.wait=0;let i=0;while(S.phase!=='over'&&i++<9000)simStep([0,0,0,0,[]]);return [S.phase,F.some(f=>f.alive)]")
    say(r == ['over', False], 'and if that was the last of them, the floor is won', r)
    r = js("return [0,1,2,3].map(t=>{const d=GT_FX.fire.v[t];const a={gtBurnD:d};GT.oath=null;const n=gtBurnDmg(a)*GT_STATUS.burn.turns;GT.oath='pyre';return [n,gtBurnDmg(a)*GT_STATUS.burn.turns]})")
    print('     burn in all, by rarity [plain, Oath of the Pyre]:', r)
    # ---- Last Stand
    r = js("GO('marksman');const was=GT.me;const t=M[0],o=M[1];const as=f=>{const m=GT.me;for(const x of M)x.team=0;GT.me=0;S.team=0;GT.fl={};try{return f()}finally{for(const x of M)x.team=m;GT.me=m;S.team=m}};return as(()=>{const y=t.y;S.active=null;t.hp=5;t.wet=true;hurt(t,5,true);const a=[t.hp,!!GT.fl.stand];t.wet=false;t.hp=5;t.alive=true;hurt(t,9);return a.concat(t.hp,!!GT.fl.stand)})")
    say(r == [0, False, 1, True], 'Last Stand: not spent on the water, still there for a blow', r)
    # ---- Judgement
    J = "const f=F.find(x=>x.gk==='peon')||F[0];GT.judged={t:f,w:'fist'};GT.judgeN=0;S.active=M[0];S.team=GT.me;S.phase='resolve';S.weapon[S.team]="
    r = js("GO('judgement');" + J + "'fist';hurt(f,3);f.y=sump+4;sinkDrown(f,'drowned');return [GT.judgeN,GT.judged,f.alive]")
    say(r == [1, None, False], 'Judgement: into the water with the Thunder Fist counts', r)
    r = js("GO('judgement');" + J + "'mortar';hurt(f,3);f.y=sump+4;sinkDrown(f,'drowned');return GT.judgeN")
    say(r == 0, 'and with something else it doesn\'t', r)
    # ---- Uphill
    r = js("GO('marksman');const a=S.active=M[0],f=F[0],O=[];for(const[dx,up]of[[0,205],[195,205],[230,205],[60,190],[-300,320],[-340,320]]){f.x=a.x+dx;f.y=a.y-up;f.alive=true;f.hp=40;roseMark();O.push(f.upT===S.turnN)}return O")
    say(r == [True, True, False, False, True, False], 'Uphill: 200 up at least, and never flatter than 45 degrees', r)
    # ---- the Abyss
    r = js("GO('marksman');const f=F.find(x=>x.gk==='peon')||F[0];f.gk='peon';S.active=M[0];S.team=GT.me;S.phase='resolve';const z=(h,l)=>{f.gtMax=45;f.alive=true;f.hp=h;roseMark();hurt(f,41);if(f.hp>0)gtLand(f,l);return f.hp};const a=z(45,8),b=z(45,30);f.gtMax=45;f.alive=true;f.hp=6;roseMark();gtLand(f,8);const c=f.hp;f.alive=true;f.hp=45;roseMark();hurt(f,48);return [KH(),a,b,c,f.hp]".replace('KH()',"GT_FOES.peon.hp"))
    say(r == [45, 1, 0, 0, 0], 'a Delver has 45: a near miss and a tumble leave it standing; a real drop, a second go or a direct hit do not', r)
    r = js("GO('abyss');const f=F.find(x=>x.gk==='peon')||F[0];S.active=M[0];S.team=GT.me;S.phase='resolve';f.gtMax=f.hp=40;roseMark();hurt(f,48);const a=f.hp;gtLand(f,60);const b=[f.hp,f.alive];f.hp=20;roseMark();gtLand(f,60);const c=f.hp;GT.oath='marksman';f.hp=40;f.alive=true;roseMark();gtLand(f,60);return [a,...b,c,f.hp]")
    say(r == [4, 1, True, 0, 0], 'the Abyss: a landing never finishes one that was unhurt. One that was hurt already, or without the Oath, it does', r)
    # ---- the lift
    g.ev("GO('marksman',20);document.head.append(Object.assign(document.createElement('style'),{textContent:'.banner,#banner{display:none!important}'}));gtLift(()=>{});const d=drawGauntFx;let a=null;const u=updCamera;updCamera=function(dt){u(dt);a=[cam.x,cam.y]};drawGauntFx=function(){d();CAMS.push(Math.hypot(cam.x-a[0],cam.y-a[1]))};1")
    for a in (.3, 1.2, 2, 2.6, 3): g.ev(f'window.__GTLIFTA={a};1'); g.frames(5)
    r = js("const c=CAMS;window.__GTLIFTA=null;GT.lift=null;return [c.length>10,Math.max(...c)]")
    say(r[0] and r[1] == 0, 'lifted off: the camera never moves half way through a frame', r)
    # ---- the Collection's end
    r = js("RUN({glass:3});window.DN=0;GT.kept=[2,6,8,[[0,0],[1,1],[2,2],[3,0],[4,1],[5,1]]];clEnd(()=>{window.DN=1});const b=document.querySelector('#gtPickL>button.go');b.click();const o=[document.querySelector('.clN').textContent,[...document.querySelectorAll('.clI small')].map(e=>e.textContent).join(),window.DN];b.click();return o.concat(window.DN,$('#gtPick').hidden,GT.kept)")
    say(r == ['8', 'Saved,Saved,Taken,Drowned,Taken,Taken', 0, 1, True, None], 'the Collection ends on what you kept. The first press hurries it along, the second goes on', r)
    # ---- words
    r = js("const o=relRec();o.whoN={redhand:1,diver:22};relSave(o);return [winWhen('redhand'),winWhen('diver'),winWhen('saint')]")
    say(r == [' on the first ascent', ' on the 22nd ascent', ''], 'first carried by, and when', r)
    say(not g.err, 'no errors', g.err[:4])
sys.exit(bad > 0)
