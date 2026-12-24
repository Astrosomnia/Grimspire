"""Save data that's blocked, full or rubbish must never stop the game. python3 tools/test/store.py [index.html]"""
import sys,json
from gs import G
game=sys.argv[1] if len(sys.argv)>1 else 'index.html';bad=0
class X(G):
    init=''
    def __enter__(s):
        super().__enter__();s.cx.add_init_script(s.init);s.err.clear();s.p.reload();s.p.wait_for_timeout(900);return s
keys="['gs-keys','gs-setup','gs-vol','gs-who','gs2-rel','gs2-run','gs2-allfac','gs2-foes','gs-lastPow','gs-mono','gs-hist']"
CASES={'blocked':"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}})",
 'full':"Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}",
 'rubbish':"(()=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){const v=g.call(this,k);return '{\"a\":[1,'}})()",
 'wrong shapes':"(()=>{let n=0;Storage.prototype.getItem=function(k){return ['null','[]','5','\"x\"','{}'][(n++)%5]}})()"}
for n,js in CASES.items():
    X.init=js
    with X(w=900,h=600,hash='#mono',dpr=1,game=game) as g:
        try:
            g.frames(2);a=g.ev("S.phase");g.ev("newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let i=0;while(S.phase!=='aim'&&i++<4000)simStep([0,0,0,0,[]])}");g.frames(2);b=g.ev("S.phase")
            g.ev("quitToTitle();Object.assign(GT_DEV,{tpl:'bridge',seed:41000,fight:null});gtStartTest('',1);{let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]])}");c=g.ev("S.phase");g.ev("quitToTitle();document.querySelector('#goRelics').click()");g.frames(1);ok=(a,b,c)==('title','aim','aim') and not g.err
        except Exception as e:ok=False;g.err.append(str(e)[:300])
        bad+=not ok;print('PASS' if ok else 'FAIL','save data '+n,'' if ok else [x[:260] for x in g.err[:3]])
sys.exit(bad>0)
