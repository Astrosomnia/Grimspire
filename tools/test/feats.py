"""The Rose: does every pane that lights say why?
A named feat's name comes up, runs into its glass, and the glass lands in the panes it lights. White glass has no name: it's a kill or a solid turn.
python3 tools/test/feats.py"""
import sys, json
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:400])
lit_want = lambda lit: list(range(8))  # the kill, Baptised, Two at once, Long shot, Amen, Up close, Sent flying
SK = "newGame('hot',36,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}"
ASC = "(()=>{Object.assign(GT_DEV,{tpl:null,oath:null,seed:3});gtStartTest('climb',2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true})()"
# what the window is really showing, read back from its pixels: the colour index of each pane, or -1
SEEN = "(()=>{const N=V2R.cv.width,M=roseMap(N),d=V2R.cv.getContext('2d').getImageData(0,0,N,N).data,o=Array(12).fill(-1);for(let i=0;i<N*N;i++){const k=M.cls[i];if(k<10||M.sh[i]!==1)continue;const c=[d[i*4],d[i*4+1],d[i*4+2]];if(c[0]===21&&c[1]===26&&c[2]===40)continue;let b=-1,e=1e9;ROSEC.forEach((q,j)=>{const D=q.reduce((s,v,z)=>s+Math.abs(v*.86-c[z]),0);if(D<e){e=D;b=j}});o[k-10]=b}return o})()"
for w, h, ph in ((1280, 720, False), (390, 760, True)):
    with G(w=w, h=h, phone=ph, hash='#mono') as g:
        js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
        def run(n, ms=33): g.frames(n, ms)
        g.frames(2); g.p.wait_for_timeout(500); tag = f'{w}x{h}: '
        g.ev(SK); run(40)
        say(js("return Object.entries(FEATS).every(([k,f])=>f.c!==7||['chandelier','shieldbreak','last'].includes(k))"), tag + 'nothing with a name is white, but the bonus ones')
        g.ev("S.rose[S.team]=[];roseLight(S.team,1,7,S.active.x,S.active.y);roseFeat('drown',0,0);roseFeat('two',0,0);roseFeat('long',0,0);roseFeat('amen',0,0);roseFeat('close',0,0);roseFeat('fling',0,0)")
        seq, prev = [], None
        for i in range(330):
            run(1); s = js(f"return [{SEEN}.filter(c=>c>=0).length,[...document.querySelectorAll('.feat')].filter(e=>!e.classList.contains('melt')).map(e=>e.textContent)]")
            if s != prev: seq.append(s); prev = s
        end = js(f"return [{SEEN},S.rose[S.team],V2R.feats.length,V2R.shards.length,V2R.fe.children.length]")
        say(end[0][:len(end[1])] == end[1] and end[2:] == [0, 0, 0] and len(end[1]) == 7, tag + 'six feats at once: every pane ends up right, no names left over', end)
        lit = [s[0] for s in seq]; say(sorted(set(lit)) == lit_want(lit) and lit == sorted(lit), tag + "panes light one after another, in order", lit)
        names = [n for s in seq for n in s[1]]; order = list(dict.fromkeys(names))
        say(order == ['Baptised', 'Two at once', 'Long shot', 'Amen', 'Up close', 'Sent flying'], tag + 'all six names show, in order', order)
        # the pane that lights next always belongs to the name that has just gone
        gone = {n: next(s[0] for i, s in enumerate(seq) if n in [m for q in seq[:i] for m in q[1]] and n not in s[1]) for n in order}
        say(gone['Baptised'] <= 1 and gone['Two at once'] <= 2 and gone['Long shot'] <= 5, tag + 'glass never lands before its name has gone', gone)
        # frozen behind a menu
        g.ev("S.rose[S.team]=[];S.feat=null;roseFeat('drown',0,0)"); run(12); a = js("return V2R.feats[0].t"); g.ev("setPause(true)"); run(60); b = js("return V2R.feats[0].t"); g.ev("setPause(false)"); run(110)
        say(a > 0 and a == b and js("return V2R.feats.length+V2R.shards.length") == 0, tag + 'a pause holds the names, then they carry on', [a, b])
        # the turn passes: the old squad's glass lands before the window turns over
        r = js(f"const o=1-S.team;S.feat=null;S.rose[S.team]=[7];S.rose[o]=[1,1,2,4];roseFeat('close',0,0);const me=S.team;S.team=o;S.active=troopers.find(t=>t.team===o);return [me,o]"); v = []
        for i in range(160):
            run(1); s = js(f"return [V2R.view,{SEEN}.filter(c=>c>=0).length]")
            if s[1] and (not v or v[-1] != s): v.append(s)  # it goes dark between squads
        say(v == [[r[0], 1], [r[0], 2], [r[1], 4]] and js('return !V2R.turn'), tag + "the other squad's window waits its turn", v)
        # a Miracle, or Consecrate, with glass still on its way
        g.ev("S.feat=null;S.rose[S.team]=[7,7,7,7,7,7,7,7,7,7,7];roseFeat('two',0,0)"); run(14); g.ev("const cs=S.rose[S.team].slice(0,12);S.rose[S.team]=S.rose[S.team].slice(12);V2R.smash={team:S.team,t:0,cs}"); run(200)
        e = js(f"return [{SEEN}.filter(c=>c>=0).length,S.rose[S.team].length,V2R.feats.length,V2R.shards.length]"); say(e[0] == e[1] and e[2:] == [0, 0], tag + 'spending the window with glass in the air leaves nothing behind', e)
        g.ev("S.feat=null;S.rose[S.team]=[1,2,3,4];roseFeat('sin',0,0)"); run(120)
        e = js(f"return [{SEEN}.filter(c=>c>=0),S.rose[S.team],V2R.feats.length]"); say(e == [[1, 2], [1, 2], 0], tag + 'Fratricide takes two and goes', e)
        # nothing is said over the top of a running Chainblade; white glass says why; the same Feat twice is one name with two panes
        g.ev("S.feat=null;S.rose[S.team]=[];V2R.feats=[];V2R.shards=[];V2R.fe.replaceChildren();S.saw={t:9,bite:9,owner:S.active,last:[]};roseLight(S.team,1,7,0,0,roseSay('Kill',1,7,S.team));roseFeat('close',0,0);roseFeat('close',0,0)")
        for i in range(12): g.ev("roseNames(.033)")
        a = js("return document.querySelectorAll('.feat').length"); g.ev("S.saw=null;S.punch=null")
        for i in range(30): g.ev("roseNames(.033)")
        b = js("return [...document.querySelectorAll('.feat')].map(e=>[e.textContent,e.querySelectorAll('canvas').length])")
        say(a == 0 and b == [['Kill', 1], ['Up close', 2]], tag + 'names wait for the saw, each with its glass beside it', [a, b]); run(200)
        # the window itself opens the list, and Done goes straight back to the fight
        g.ev("S.rose[S.team]=[7]"); run(3); q = g.ev("(()=>{const r=$('#glass').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.12]})()"); g.p.mouse.click(*q); run(2)
        a = js("return [S.paused,$('#glassM').hidden,$('#gmList').children.length>10]"); g.ev("$('#gmClose').click()"); run(2)
        say(a == [True, False, True] and js("return !S.paused&&$('#pause').hidden&&$('#glassM').hidden"), tag + 'tap the window for the list, Done goes back', a)
        # glass from a Relic says which
        g.ev(ASC); g.ev("GT.relics=GT.relics||[];S.rose[GT.me]=[];S.feat=null"); own = js("GT.relics=['halo','tithe'];runFloor();runCrate(S.active);return [V2R.feats.map(f=>[f.n,f.sh.length]),S.rose[GT.me].length]"); run(190)
        say(own == [[['Broken Halo', 4], ['Tithe Box', 1]], 5] and js(f"return {SEEN}.filter(c=>c>=0).length") == 5, tag + 'glass from a Relic comes with its name', own)
        print(g.err[:3]); bad += bool(g.err)
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))
