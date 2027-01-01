"""The rooms between floors added from 30 Dec on: the Armoury first. python3 tools/test/rooms.py [folder for pictures]"""
import json, sys
from gs import G
bad = 0; OUT = sys.argv[1] if len(sys.argv) > 1 else ''
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:700])
RUN = "window.RUN=o=>{localStorage.clear();const r=relRec();r.met=1;relSave(r);gtStart(true);GT.test=false;GT.oath='pyre';gtFloor();let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;S.phase='over';GT.panes={};GT.hue={};GT.roster=[{name:'Corvin',hp:80},{name:'Castor',hp:60}];Object.assign(GT,o)};window.OPEN=k=>{window.DONE=0;roomOpen(k,()=>{window.DONE=1})};window.CARDS=q=>[...document.querySelectorAll(q||'#gtPickL .rcard')]"
for w, h, ph in ((1366, 768, False), (390, 844, True)):
    with G(w=w, h=h, phone=ph) as g:
        js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
        def shot(n):
            g.frames(4); g.p.wait_for_timeout(250); g.frames(4)
            if OUT: g.shot(f'{OUT}/{n}_{w}.png')
        g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN); t = f'{w}: '
        # ---- the Armoury
        r = js("RUN({glass:0});const a=ROOMS.arms.ok(1),b=ROOMS.arms.ok();GT.glass=5;const c=ROOMS.arms.ok();GT.oath='gunner';return [a,b,c,ROOMS.arms.ok(1)]")
        say(r == [False, False, True, False], t + 'Armoury: never a door you cannot afford, and never for a Gunner', r)
        g.ev("RUN({glass:36,had:{bolter:1,mine:1,nuke:1},inv:{mine:1}});OPEN('arms')"); shot('arms')
        r = js("FLOW.deal&&FLOW.deal.end();document.querySelector('.gwallb').click();const e=document.elementFromPoint(innerWidth/2,innerHeight/2).closest('.modal');return [e&&e.id,$('#gunL').hidden,[...document.querySelectorAll('#gunL button')].some(b=>/range/.test(b.textContent))]"); g.p.keyboard.press('Escape')
        say(r == ['relM', False, False] and g.ev("$('#relM').hidden&&!$('#gtPick').hidden&&!DONE"), t + 'His wall opens over the Armoury, with no way off to the range, and Escape comes back', r)
        r = js("const c=CARDS();return [c.length,CARDS('.garms.small .rcard').length,c.every(b=>b.getBoundingClientRect().right<=innerWidth),document.querySelectorAll('.wgun .lit').length]")
        say(r[:3] == [6, 2, True], t + 'three guns, one in the cage, and more for the two you carried', r)
        r = js("const c=()=>CARDS('.garms:not(.small) .rcard'),m=()=>CARDS('.garms.small .rcard'),O=[];c()[0].click();O.push(GT.glass,Object.keys(GT.inv).length,c()[0].disabled);m()[0].click();O.push(GT.glass,GT.inv.bolter);m()[0].click();O.push(GT.glass,GT.inv.bolter);c()[3].click();O.push(GT.glass);c()[1].click();O.push(GT.glass,c()[1].classList.contains('no'));return O")
        say(r == [29, 2, True, 24, 2, 19, 4, 2, 2, True], t + 'prices, one of each off the wall, as much ammo as you can pay for, and nothing you cannot', r)
        shot('arms2')
        g.ev("[...document.querySelectorAll('#gtPickL>button.go')].pop().click()"); say(g.ev('window.DONE') == 1, t + 'and back up')
        # ---- a gun you've run dry
        r = js("RUN({});S.phase='aim';S.team=GT.me;S.active=troopers.find(t=>t.team===GT.me);const A=S.ammo[GT.me];GT.had={};for(const k of ['bolter','las','scatter'])A[k]=0;A.bolter=1;useAmmo(WP.bolter);buildArsenal();const T=id=>document.querySelector('#agrid .tile[data-w='+id+']');const b=T('bolter');showArsDetail(WP.bolter);return [A.bolter,!!b,b&&b.getAttribute('aria-disabled'),b&&b.querySelector('i')&&b.querySelector('i').textContent,!!T('las'),/Armoury/.test($('#adet p').textContent),$('#aArm').disabled]")
        say(r == [0, True, 'true', '0', False, True, True], t + 'an empty gun goes grey and stays. One you never had is not there', r)
        r = js("const m=troopers.find(t=>t.team===GT.me);GT.had={las:1};S.ammo[GT.me].las=0;let n=0;for(let i=0;i<200;i++){gtCrate({type:'arms',x:0,y:0},m);if([...document.querySelectorAll('#gtPickL button')].some(b=>/empty one/.test(b.textContent)))n++;$('#gtPick').hidden=true;S.paused=false}return n")
        say(80 <= r <= 180, t + 'and crates are likelier to have more for it', r)
        # ---- the Bell Rope
        r = js("RUN({});const a=ROOMS.bell.ok(1),b=ROOMS.bell.ok(GT_STAGES-1);GT.knell=1;const c=ROOMS.bell.ok(1);return [a,b,c]")
        say(r == [True, False, False], t + 'Bell Rope: not before the Bellwarden, and not with an omen owed already', r)
        g.ev("RUN({glass:3});window.R0=Math.random;OPEN('bell')"); shot('bell'); O = []
        for v in (.9, .01):
            g.ev(f"Math.random=()=>{v};CARDS().find(b=>!b.disabled).click()"); g.p.wait_for_timeout(1000); O.append(js("Math.random=R0;return [CARDS().filter(b=>b.querySelector('em')).length,GT.knell||0,CARDS().filter(b=>!b.disabled).length]"))
        say(O == [[1, 0, 1], [2, 1, 0]], t + 'a good pull pays and offers another. A bad one snaps it', O); shot('bell2')
        r = js("$('#gtPick').hidden=true;const R=[];for(let i=0;i<30;i++){GT.knell=1;gtRoutes();const b=[...document.querySelectorAll('.road')];R.push(b.length===2&&document.querySelectorAll('.wl.omen,.road.omen').length);$('#gtPick').hidden=true}GT.knell=1;const q=gtRoute(2,'purge','mod');omenRoll(q,2);const w=gtL;GT.plan[0]=q;GT.broke={};omenPay();return [Math.min(...R),q.knell,!!q.omen,GT.broke.opal||0]")
        say(r[1:] == [1, True, 0], t + 'the next floor has an omen whichever way you go, and pays nothing for it', r)
        # ---- somebody
        r = js("RUN({glass:0});GT.kills=0;const L=()=>oddList().join();const O=[L()];GT.plan[0].tpl='nave';O.push(L());GT.kills=10;O.push(L());GT.glass=6;O.push(L());GT.odd='mask';O.push(L());return O")
        say(r == ['', 'priest', 'priest,mask', 'priest,mask,lend', ''], t + 'who turns up depends on what you did, and only one a climb', r)
        r = js("RUN({glass:14});GT.plan[0].tpl='nave';GT.plan[0].room='odd';GT.door='odd';window.DONE=0;roomOpen('odd',()=>{window.DONE=1},'priest');const go=()=>document.querySelector('#gtPickL>button.go'),say=()=>document.querySelector('.gsay').textContent,O=[CARDS().length,say()];go().click();O.push(say());go().click();O.push(go().textContent);go().click();const d=[...document.querySelectorAll('.rdoor b')].map(b=>b.textContent);return O.concat(window.DONE,d.length,d[0],d[1]!=='Somebody',GT.door)")
        say(r[0] == 0 and r[1] != r[2] and r[3:] == ['Back up', 0, 2, 'The Glazier', True, ''], t + 'the first time, the Priest only talks, and both doors are still there after', r)
        for k in ('priest', 'priest:1', 'mask', 'lend'):
            g.ev(f"RUN({{glass:14}});GT.kills=20;window.DONE=0;roomOpen('odd',()=>{{window.DONE=1}},'{k}')"); shot('odd_' + k.replace(':', ''))
            if k == 'priest': continue
            r = js("const h=$('#gtPickH').textContent,n=CARDS().length,g0=document.querySelector('#gtPickL>button.go').textContent;CARDS()[0].click();const w=document.querySelector('.gsqb');if(w)w.click();return [h,n,g0,GT.roster.map(q=>q.hp),GT.mask||'',GT.lent||0,GT.glass,CARDS().every(b=>b.disabled),CARDS().every(b=>b.getBoundingClientRect().right<=innerWidth)]")
            W = {'priest:1': ['The Priest', 3, 'Leave', [105, 85], '', 0, 14, True, True], 'mask': ['The Maskmaker', 2, 'Leave', [50, 60], 'Corvin', 0, 14, True, True], 'lend': ['The Borrower', 1, 'No', [80, 60], '', {'n': 14, 'at': 1}, 7, True, True]}[k]
            say(r == W, t + W[0] + ': takes the first offer', r)
        r = js("RUN({glass:14});GT.kills=20;roomOpen('odd',()=>{},'priest:1');CARDS()[1].click();const a=GT.knell;$('#gtPick').hidden=true;const q=gtRoute(2,'purge','mod');omenRoll(q,2);return [a,q.omen,q.candle,/Relic/.test(q.how.join())]")
        say(r == ['candle', 'dark', 1, True], t + 'the candle: the next floor is dark, and the Priest pays for it', r)
        r = js("RUN({glass:14});GT.kills=20;roomOpen('odd',()=>{},'mask');CARDS()[1].click();$('#gtPick').hidden=true;const a=[GT.glass,GT.grudge];GT.floor=2;GT.plan[1]=gtRoute(2,'purge','mod');const n0=GT.plan[1].foes.length;gtFloor();const n=troopers.filter(t=>t.team===GT.foe).length+GT.pend.length;RUN({});GT.kills=20;roomOpen('odd',()=>{},'mask');return a.concat(n-n0>=2,GT.grudge||0,CARDS().map(b=>b.textContent.slice(0,5)).join())")
        say(r[:3] == [22, 2, True], t + 'smash a mask: glass, and two more Delvers waiting', r)
        r = js("RUN({glass:14});GT.lent={n:14,at:1};const a=oddOwed();GT.floor=4;const b=oddOwed();const o=relRec();o.odd={lend:{n:1,owed:20}};relSave(o);GT.lent=null;GT.floor=1;GT.owedAt=0;const g0=GT.glass,c=oddOwed();return [a,/14 glass/.test(b),GT.glass-g0,/last time/.test(c),relRec().odd.lend.owed]")
        say(r == ['', True, 20, True, 0], t + 'the Borrower always pays, if only on your next climb', r)
        r = js("RUN({});GT.floor=2;GT.plan[1]=gtRoute(2,'purge','mod');GT.roster=[{name:troopers.find(t=>t.team===GT.me).name,hp:100},{name:troopers.filter(t=>t.team===GT.me)[1].name,hp:100}];GT.mask=GT.roster[0].name;S.phase='aim';gtFloor();let i=0;while((S.phase!=='aim'||S.team!==GT.me)&&i++<9000)simStep([0,0,0,0,[]]);const m=()=>troopers.find(t=>t.name===GT.mask),a=[!!m().gh,pnSeen(m())];const n=GT.myTurns;m().hp=900;troopers.filter(t=>t.team===GT.me).forEach(t=>t.hp=900);S.phase='end';S.wait=0;i=0;while(!(S.phase==='aim'&&S.team===GT.me&&GT.myTurns===n+1)&&i++<30000)simStep([0,0,0,0,[]]);return a.concat(!!m().gh)")
        say(r == [True, False, False], t + 'the mask: they cannot see its wearer until your second turn', r)
        # ---- the Collection
        COL = "RUN({});GT.floor=2;GT.plan[1]=gtRoute(2,'collect',null);GT.plan[1].tpl='bridge';S.phase='aim';gtFloor();let i=0;while((S.phase!=='aim'||S.team!==GT.me)&&i++<9000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;"
        r = js(COL + "const T=troopers.filter(t=>t.thief);return [T.length,GT.hoard.length,T.every(t=>clGoal(t)&&!t.load),GT_OBJ()]")
        say(r[0] == 3 and r[1] >= 5 and r[2] and 'RELIQUARIES' in r[3], t + 'the Collection: three Delvers to start, and a reliquary for each', r)
        r = js(COL + "const T=troopers.filter(t=>t.thief),[a,b,c]=T,H=GT.hoard,O=[];const give=(p,h)=>{h.by=p;h.alive=false;p.load=h;p.lug=0};give(a,H[0]);give(b,H[1]);give(c,H[2]);S.active=troopers.find(t=>t.team===GT.me);shove(a,300,-100);O.push(!a.load&&!H[0].by&&!H[0].gone);b.hp=0;killTrooper(b);O.push(!H[1].by&&!H[1].gone);runDrown(c);O.push(!!H[2].gone);for(let k=0;k<200;k++)clTick(1/60);O.push(H.slice(0,2).every(h=>h.gone||isSolid(h.x,h.y+1)));return O")
        say(r == [True, True, True, True], t + 'throw one or kill one and it drops what it took. Drown one and the water has it', r)
        r = js(COL + "const me=troopers.filter(t=>t.team===GT.me);S.ctl[GT.me]='h';let k=0;while(S.phase!=='over'&&k++<90000){if(S.phase==='aim'&&S.team===GT.me){S.phase='end';S.wait=0}simStep([0,0,0,0,[]])}return [S.phase,GT.kept,GT.glass,me.every(t=>t.alive),GT.myTurns<=CLW.last+1]")
        say(r[0] == 'over' and r[1][0] == 0 and r[2] == 0 and r[4], t + 'do nothing and you keep nothing', r)
        r = js(COL + "S.ctl[GT.me]='h';let k=0;while(S.phase!=='over'&&k++<90000){if(S.phase==='aim'&&S.team===GT.me){const L=troopers.filter(t=>t.thief&&t.alive&&t.gin>=1).sort((a,b)=>(b.load?1:0)-(a.load?1:0));if(L[0]){L[0].hp=0;killTrooper(L[0])}S.phase='end';S.wait=0}simStep([0,0,0,0,[]])}return [S.phase,GT.kept,GT.glass]")
        say(r[0] == 'over' and r[1][0] >= 2 and r[2] == r[1][0] * 4, t + 'one kill a turn saves some, and you are paid 4 for each', r)
        r = js(COL + "const p=troopers.find(t=>t.thief),h=clLoose()[0];p.x=40;p.y=200;p.air=true;for(let k=0;k<CLW.idle;k++){p.gtNew=0;clAfter()}return [p.alive,Math.min(...clLoose().map(h=>Math.hypot(h.x-p.x,h.y-p.y)))<34,p.air]")
        say(r == [True, True, False], t + 'one that is stuck digs its way round to one', r)
        say(not g.err, t + 'no errors', g.err[:4])
print('all good' if not bad else f'{bad} BAD'); sys.exit(bad > 0)
