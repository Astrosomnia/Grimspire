"""The Votive and Candle End (30 Dec 2026). python3 tools/test/votive.py"""
import json, sys
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:900])
GO = open(__file__.replace('votive.py', 'dec30c.py')).read().split('GO = r"""')[1].split('"""')[0]
RUN = open(__file__.replace('votive.py', 'rooms.py')).read().split('RUN = "')[1].split('"\n')[0]
P = """;window.NEXT=o=>{const r=relRec();RUN(Object.assign({glass:14},o));const q=relRec();q.odd=r.odd;relSave(q);GT.lit=0;delete GT.waxR};window.MEET=k=>{window.DONE=0;$('#gtPick').hidden=true;roomOpen('odd',()=>{window.DONE=1},k)};
window.LINE=()=>document.querySelector('.gsay').textContent;window.GO=()=>document.querySelector('#gtPickL>button.go');window.CARD=()=>CARDS()[0];window.FIT=()=>[...document.querySelectorAll('#gtPickL button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})"""
for w, h, ph in ((1366, 768, False), (390, 844, True), (360, 640, True), (844, 390, True)):
    with G(w=w, h=h, phone=ph) as g:
        js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())")); t = f'{w}: '
        g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN + P)
        r = js("localStorage.clear();NEXT();const R=Math.random,a=oddList().includes('wax');GT.lit=1;Math.random=()=>.9;const b=oddList().includes('wax');GT.inv.flamer=1;delete GT.waxR;const c=oddList().includes('wax');delete GT.inv.flamer;delete GT.waxR;Math.random=()=>.1;const d=oddList().includes('wax');Math.random=R;return [a,b,c,d]")
        say(r == [False, False, True, True], t + 'he turns up once something has burned: now and then without a Flamer, always with one', r)
        r = js("localStorage.clear();NEXT();MEET('wax');const a=LINE(),f=FIT();CARD().click();const b=LINE(),d=oddRec('wax');NEXT();MEET('wax');return [a,f,b,d,LINE(),FIT(),(GT.relics||[]).length]")
        say('pleased to see you' in r[0] and r[1] and 'where a Flamer would be' in r[2] and r[3] == {'n': 1} and 'arrow' in r[4] and r[5] and r[6] == 0, t + 'no Flamer: he shows you what is missing, and next time there is an arrow', r)
        r = js("localStorage.clear();NEXT();MEET('wax');NEXT();GT.inv.flamer=2;MEET('wax');const a=LINE();CARD().click();const b=[GT.inv.flamer,oddRec('wax').turned||0];CARD().click();return [a,b,GT.inv.flamer,oddRec('wax').turned,relOpen('stub'),GT.relics,GO().disabled,CARDS().length]")
        say('eyebrows' in r[0] and r[1] == [2, 0] and r[2:] == [1, 1, True, ['stub'], True, 0], t + 'one touch asks, the second spends one charge, and Candle End is yours for good', r)
        [g.p.wait_for_timeout(200) for _ in range(80) if not g.ev("!!document.querySelector('.wxr')")]; g.p.wait_for_timeout(200); r = js("return [LINE(),GO().textContent,GO().disabled,document.querySelector('.wxr').textContent.includes('Candle End'),FIT()]"); say(r == ['He can see the rain.', 'Stay a while', False, True, True], t + 'he turns round', r)
        g.ev("GO().click()"); g.p.wait_for_timeout(3600); r = js("const a=[window.DONE,GO().textContent,oddRec('wax').drops];gtL().went='odd';GO().click();return a.concat(gtL().went,$('#gtPickH').textContent!=='The Votive')"); g.p.wait_for_timeout(1000)
        say(r == [0, 'Back up', 2, '', True], t + 'you can stay for the second drop, and then both doors are there again', r)
        r = js("NEXT();MEET('wax');return [LINE(),CARDS().length,GO().textContent,!!document.querySelector('.gsay.nar'),FIT()]"); say('still watching' in r[0] and r[1:] == [0, 'Back up', True, True], t + 'after that it is only his back', r)
        r = js("localStorage.clear();NEXT();GT.relics=['coin','lung','censer'];GT.inv.flamer=1;MEET('wax');CARD().click();CARD().click();return [GT.relics.length,relOpen('stub'),GT.inv.flamer===undefined]"); say(r == [3, True, True], t + 'three Relics already: it still joins the pool', r)
        say(not g.err, t + 'no errors', g.err[:3])
with G(w=1366, h=768) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())")); g.frames(2); g.p.wait_for_timeout(500); g.ev(RUN + P)
    r = js("NEXT();const q=relRec();q.relics=['stub'];relSave(q);const n=()=>{let k=0;for(let i=0;i<200;i++)k+=((relOffer([])||{}).relic==='stub');return k};GT.oath='';GT.mods={};GT.relics=[];GT.lit=0;const a=n();GT.lit=1;return [a,n()>0]"); say(r == [0, True], 'only offered to a squad that sets things alight', r)
    g.ev(GO.replace("window.GO=","window.FGT="))
    SET = "FGT('marksman',4);GT.relics=[REL];F=F.filter(f=>!f.warden&&!(f.gin<1)).slice(0,4);while(F.length<4){const c=Object.assign(Object.create(Object.getPrototypeOf(F[0])),F[0]);troopers.push(c);F.push(c)}F.forEach((f,i)=>{f.x=300+i*60;f.y=F[0].y;f.gtBurn=0});"
    for rel, burn, want in (("'stub'", 2, [0, 1, 0]), ("'stub'", 0, [0, 0, 0]), ("", 2, [0, 0, 0])):
        r = js(SET.replace('REL', rel) + f"if(F.length<4)return ['few',F.length];F[0].gtBurn={burn};F[0].hp=0;killTrooper(F[0]);return F.map(f=>f.gtBurn>0?1:0)")
        say(r[1:] == want[1:2] + [0, 0], f'a death {"on fire" if burn else "not on fire"}, {"with" if rel else "without"} Candle End', r)
    r = js(SET.replace('REL', "'stub'") + "F[0].gtBurn=1;F[0].hp=1;F[1].x=2000;F[2].x=2400;F[3].x=2800;killTrooper(F[0]);return F.map(f=>f.gtBurn>0?1:0)"); say(r[1:] == [0, 0, 0], 'nobody near enough: nothing', r)
    r = js(SET.replace('REL', "'stub'") + "F[0].gtBurn=0;F[0].gtLit=S.turnN;F[0].hp=0;killTrooper(F[0]);return F.map(f=>f.gtBurn>0?1:0)"); say(r[1] == 1, 'killed by the last of the burn itself counts', r)
    say(not g.err, 'no errors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
