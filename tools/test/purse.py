"""The purse: every pane you earn comes home once, and none you were given. Overflow, Miracle, Consecrate, Fratricide, the last of the glass, and what the dish says.
python3 tools/test/purse.py [folder for pictures]"""
import sys, json
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:500])
SET = """window.FL=(o={})=>{Object.assign(GT_DEV,{tpl:null,oath:null,seed:3});gtStartTest('climb',2);GT.oath=o.oath||'pyre';GT.relics=o.relics||[];PANEW.on=true;let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;
  S.rose[GT.me]=[];runFloor();GT.glass=0;GT.heap={};GT.broke={};GT.hue={};S.team=GT.me;S.active=troopers.find(t=>t.team===GT.me&&t.alive);S.ctl[GT.me]='h';S.cons=0;S.fired=S.charging=false;S.feat=null;V2R.feats=[];V2R.shards=[];V2R.rite=null;purReset()};
window.LGT=(n,c)=>roseLight(GT.me,n,c,300,200,roseSay('T',n,c,GT.me));window.SUM=()=>purTotal()"""
with G(w=1280, h=720, hash='#mono') as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
    g.frames(2); g.p.wait_for_timeout(400); g.ev(SET)
    r = js("FL();LGT(11,2);LGT(3,6);const a=[S.rose[GT.me].length,GT.broke];glzLast();glzLast();return [a[0],{ruby:2},GT.broke,SUM()]")
    say(r[0] == 12 and r[2] == {'ruby': 3, 'cobalt': 11} and r[3] == 14, 'twelve in the window, the rest straight home, then all of it when the floor is won. Asking twice pays once', r)
    r = js("FL();const O=[];for(let q=0;q<60;q++){FL({relics:q%2?['halo']:[],oath:q%3?'pyre':'glass'});let e=0;for(let i=0;i<40;i++){const u=RR(),R=S.rose[GT.me],b=R.length;if(u<.6){const n=1+(RR()*3|0);LGT(n,RR()*9|0);e+=n}else if(u<.75){const f=GT.fl.free;S.feat=null;roseLight(GT.me,-2,5,0,0);const lost=b-R.length;e-=lost-(f-GT.fl.free)}else if(u<.9){S.cons=0;S.phase='aim';consGo()}else if(roseFull(GT.me)){S.active.air=false;S.weapon[GT.me]='miracle';roseCast();S.mir=null;S.phase='aim';S.fired=false}}S.phase='aim';glzLast();O.push(SUM()===e&&GT.fl.free===0)}return O.filter(x=>!x).length")
    say(r == 0, 'sixty fights of random Feats, Fratricides, Consecrates and Miracles: earned less lost is what comes home, every time', r)
    r = js("const go=o=>{FL(o);const n=S.rose[GT.me].length;glzLast();const a=SUM(),h=Object.keys(GT.hue).length;FL(o);S.phase='aim';const c=consGo();return [n,a,h,c,SUM()]};return [go({relics:['halo']}),go({oath:'glass'})]")
    say(r == [[4, 0, 0, True, 0], [2, 0, 0, False, 0]], 'panes you were given never pay, and lend no colour: not hanging, not broken for a Consecrate', r)
    r = js("FL({relics:['halo']});LGT(8,6);S.active.air=false;const f=roseFull(GT.me);roseCast();return [f,SUM(),S.rose[GT.me].length,GT.fl.free]")
    say(r == [True, 8, 0, 0], 'a Miracle with four given panes in it pays for the other eight', r)
    r = js("FL({oath:'glass'});LGT(8,6);return [S.rose[GT.me].length,SUM(),GT_OATHS.glass.sub]")
    say(r[:2] == [8, 2] and 'Glazier' in r[2], 'the Oath of the Glass: eight, and what is over comes home', r)
    r = js("FL();LGT(5,6);S.feat=null;roseFeat('sin',0,0);const a=S.rose[GT.me].length;glzLast();return [a,SUM()]")
    say(r == [3, 3], 'Fratricide still costs two, and you do not get them back at the end', r)
    r = js("newGame('hot',36,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]]);S.rose[S.team]=[];roseLight(S.team,15,2,0,0,roseSay('T',15,2,S.team));return [S.rose[S.team].length,V2R.pur.due]")
    g.frames(200); say(r == [12, 0] and not js("return V2R.pur.on"), 'a skirmish has twelve too, and no purse', r)
    # the dish
    g.ev("FL();GT.glass=9;GT.heap={ruby:5,opal:4};LGT(12,2)"); g.frames(300)
    a = js("return V2R.pur.on"); g.ev("S.feat=null;LGT(2,6)"); up = []
    for i in range(260):
        g.frames(1); s = js("return [V2R.pur.on,V2R.pur.n]")
        if not up or up[-1] != s: up.append(s)
    say(a is False and up[0][0] is False and [True, 9] in up and [True, 10] in up and up[-1] == [False, 11], 'the dish is out of sight until glass is coming, counts it in one at a time, and goes again', up)
    g.ev("gtOver(S.ally[GT.me])"); seen = []; ok = True
    for i in range(400):
        g.frames(1); s = js("return [S.rose[GT.me].length,V2R.pur.n,!!GT.lift,$('#gtPick').hidden,!!V2R.rite]"); ok &= not (s[4] and not s[3])
        if not seen or seen[-1][:2] != s[:2]: seen.append(s)
        if not s[4]: break
    e = js("return [GT.glass,V2R.pur.n,GT.paid,S.rose[GT.me].length]")
    say(e == [23, 23, 14, 0] and ok, 'the last of the glass: it all breaks, the dish and the purse agree, and no menu opens over it', [e, ok, seen[-3:]])
    say([s[0] for s in seen if s[0]] == sorted([s[0] for s in seen if s[0]], reverse=True) and len({s[0] for s in seen}) == 13, 'one pane at a time', seen)
    g.p.wait_for_timeout(4000); g.frames(3); say(js("return !$('#gtPick').hidden&&!GT.lift"), 'and then the reward')
    # the top floor: nothing to spend it on, but it still goes, and the end screen waits
    g.ev("$('#gtPick').hidden=true;FL();GT.floor=5;LGT(6,1);gtOver(S.ally[GT.me])"); a = js("return $('#end').hidden")
    for i in range(700):
        g.frames(1)
        if not js("return $('#end').hidden"): break
    say(a and js("return !$('#end').hidden&&!S.rose[GT.me].length"), 'the Bellwarden\'s floor: the window goes, then the end screen', [a, i])
    g.ev("$('#end').hidden=true;FL();LGT(6,1);gtOver(S.ally[GT.me])"); g.frames(3); g.ev("quitToTitle()"); g.frames(20)
    say(js("return !V2R.rite&&!V2R.pur.on&&S.phase==='title'"), 'leaving half way through leaves nothing behind'); say(not g.err, 'no errors', g.err[:3])
print('all good' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
