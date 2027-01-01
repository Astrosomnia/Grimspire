"""1 Jan 2027 (Jarred: "Should Oaths *not* also give mods at the start?"): what each Oath starts you with, the Forge crate on floor one, and how wide Ruin and Sanctity dig.
python3 tools/test/oaths.py [folder]   a folder gets a picture of the Oath cards, wide and on a phone"""
import json, re, sys
from pathlib import Path
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:900])
out = sys.argv[1] if len(sys.argv) > 1 else ''
SET = """window.ST=(oath,tpl,seed,floor)=>{localStorage.clear();Object.assign(GT_DEV,{tpl:tpl||'open',seed:seed||3,oath});gtStartTest('',floor||1);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;return i<6000};
window.DIG=(oath,team)=>{ST(oath);S.ctl[GT.me]='h';GT.oath=oath;const a=S.active,t0=a.team;a.team=team===undefined?GT.me:team;let w=0;
 for(let q=0;q<12;q++){const X=(W>>1)+(q%4-2)*37,Y=280+q*7;/* maps come in several widths, and craters have ragged edges: a dozen, by area */for(let y=Y-110;y<Y+110;y++)for(let x=X-110;x<X+110;x++)solid[y*W+x]=1;for(const t of troopers)if(Math.hypot(t.x-X,t.y-Y)<260)t.x=t.x<X?60:W-60;
  GT_SHOT=null;explode(X,Y,40,48);for(let y=Y-105;y<Y+105;y++)for(let x=X-105;x<X+105;x++)if(!solid[y*W+x])w++}a.team=t0;return Math.sqrt(w/12/Math.PI)};1"""
with G(w=1366, h=768) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
    g.frames(2); g.p.wait_for_timeout(500); g.ev(SET)
    # ---- what you start with
    r = js("const O={};for(const k in GT_OATHS){gtStart(true);GT.mods={mortar:[],frag:[],rail:[]};GT.inv=Object.assign({},GT.inv);const b=GT.inv.buster||0;gtTakeOath(k);O[k]=[['mortar','frag','rail'].flatMap(s=>gtList(s).map(m=>s+':'+m.id+':'+m.tier)).join(),(GT.inv.buster||0)-b,gtOathKit('jet')]}return O")
    say({k: v[0] for k, v in r.items() if v[0]} == {'pyre': 'frag:fire:0'}, 'only the Pyre starts with a Mod, and it\'s a Common', r)
    say([k for k, v in r.items() if v[1]] == ['breach'] and r['breach'][1] == 2 and [k for k, v in r.items() if v[2]] == ['blade'], 'the Bore still brings two Breachers and the Blade its Seraph Packs', r)
    r = js("return Object.keys(GT_OATHS).map(k=>[k,GT_OATHS[k].sub])")
    say(sorted(k for k, s in r if 'Start with' in s) == ['breach', 'pyre'], 'and no other card promises a start', r)
    say(not [k for k, s in r if re.search(r'\.\s*$|\.\.|  ', s)], 'no stray stops or spaces where the promises were', r)
    # ---- the Forge crate
    r = js("const O=[];for(const tpl of ['open','bridge'])for(let s=0;s<20;s++){ST('marksman',tpl,500+s*13);const F=crates.filter(c=>c.type==='forge'),c=F[0],m=troopers.filter(t=>t.team===GT.me);O.push([F.length,crates.length,c?c.y<sump-8:0,c?Math.round(Math.min(...m.map(t=>Math.hypot(t.x-c.x,t.y-c.y)))):0])}return O")
    say(all(o[0] == 1 and o[1] == 3 and o[2] for o in r), 'forty first floors: three crates waiting, one of them the Forge\'s, and out of the water', r)
    r = js("const O=[];for(let s=0;s<12;s++){ST('gunner','open',500+s*13);O.push([crates.filter(c=>c.type==='forge').length>0,crates.some(c=>c.type==='arms'||c.type==='heavy')])}return O")
    say(all(o == [True, False] for o in r), 'the Gunner gets one too, and still no guns', r)
    r = js("gtStart(true);GT.test=false;gtTakeOath('marksman');gtFloor();return [GT.floor,GT.plan[0].type,GT.plan[0].reward,crates.filter(c=>c.type==='forge').length]")
    say(r == [1, 'purge', 'doc', 1], 'and in a real climb, not just a test floor', r)
    r = js("ST('marksman');S.ctl[GT.me]='h';const a=S.active,c=crates.find(c=>c.type==='forge');a.x=c.x;a.y=c.y;a.vx=a.vy=0;for(let i=0;i<240&&$('#gtPick').hidden;i++)simStep([0,0,0,0,[]]);const open=!$('#gtPick').hidden,n=$('#gtPickL').children.length;if(open)$('#gtPickL button').click();return [open,n,['mortar','frag','rail'].reduce((n,s)=>n+gtList(s).length,0)]")
    say(r == [True, 3, 1], 'walk into it: three Mods, and the one you take goes in an empty socket', r)
    # ---- digging
    r = js("return {none:DIG(null),ruin:DIG('ruin'),sanctity:DIG('sanctity'),theirs:DIG('ruin',GT.foe),W}")
    say(abs(r['ruin'] / r['none'] - 1.25) < .08 and abs(r['sanctity'] / r['none'] - .5) < .08 and abs(r['theirs'] / r['none'] - 1) < .03, 'Ruin digs a quarter deeper, Sanctity half as deep, and a Risen\'s blast is its own size', r)
    r = js("const H=o=>{ST(o);GT.oath=o;const f=troopers.find(t=>t.team===GT.foe&&t.alive);for(const t of troopers)if(t!==f&&t!==S.active)t.x=W-50;f.x=W>>1;f.y=300;f.hp=f.gtMax=500;f.shield=0;S.weapon[S.team]='mortar';GT_SHOT=null;explode((W>>1)+30,290,40,48);return [500-f.hp,Math.round(f.vx)]};return [H(null),H('ruin')]")
    say(r[0] == r[1] and r[0][0] > 0, 'it digs more, it doesn\'t hurt or throw more', r)
    # ---- recanting
    r = js("const R=(o,m)=>{gtStart(true);GT.mods={mortar:[],frag:[],rail:[]};gtTakeOath(o);for(const k in m)GT.mods[k]=m[k];roomUnswear(o);return ['mortar','frag','rail'].map(s=>gtList(s).map(m=>m.id).join()).join('/')};return [R('ruin',{mortar:[{id:'wide',tier:0}]}),R('marksman',{rail:[{id:'extra',tier:0}]}),R('pyre',{})]")
    say(r == ['wide//', '//extra', '//'], 'recant and you keep the Commons you found; only the Pyre\'s own goes', r)
    r = js("gtStart(true);GT.mods={mortar:[],frag:[],rail:[]};gtTakeOath('ruin');roomUnswear('ruin');gtTakeOath('sanctity');let d=0;roomGiftFit(()=>{d=1});return [d,$('#gtPick').hidden||!/Sockets/.test($('#gtPickH').textContent),gtList('mortar').length]")
    say(r == [1, True, 0], 'and swearing another asks nothing about sockets when it brings nothing', r)
    say(not g.err, 'no errors', g.err[:3])
if out:
    Path(out).mkdir(parents=True, exist_ok=True)
    for name, kw in {'wide': dict(w=1366, h=768), 'phone': dict(w=390, h=844, phone=True)}.items():
        with G(**kw) as g:
            g.frames(2); g.p.wait_for_timeout(700)
            g.ev("gtStart(true);GT.test=false;GT.offer=['ruin','marksman','judgement'].map(k=>({id:'oath'+k,name:GT_OATHS[k].name,sub:GT_OATHS[k].sub,go:()=>gtTakeOath(k)}));flowOath();1")
            g.frames(3); g.p.wait_for_timeout(2500); g.frames(3); g.shot(f'{out}/oaths-{name}.png')
sys.exit(bad > 0)
