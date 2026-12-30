"""The climb, floor by floor: every floor loads, the boss is on the last one and only there, winning it ends the climb, and you're never
offered the kind of fight you've just had. Run it whenever GT_STAGES or a per-floor table changes.
python3 tools/test/floors.py"""
import sys,json
from gs import G
bad=0
def say(ok,what,got=''):
    global bad;bad+=not ok;print('PASS' if ok else 'FAIL',what,'' if ok else json.dumps(got)[:900])
J="""JSON.stringify((()=>{localStorage.clear();const O=[];gtStart(true);GT.test=false;gtTakeOath('pyre');const win=()=>{let i=0;while(S.phase!=='aim'&&i++<9000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;gtOver(S.ally[GT.me])};
const P=['purge','hunt','tide','purge'];for(let f=1;f<=5;f++){GT.floor=f;if(f>1)GT.plan[f-1]=gtRoute(f,f===5?'boss':P[f-1],f===5?null:'mod');const L=gtL();gtFloor();const boss=troopers.some(t=>t.warden);win();O.push([f,L.type,L.foes.length,boss,L.reward,$('#end').hidden,S.phase]);if(f===4){GT.lift=null;gtRoutes();O.push(['next',document.querySelectorAll('.road').length,document.querySelector('.road b').textContent]);$('#gtPick').hidden=true}}
const r=v2Run();return[O,r.best,r.wins]})())"""
R="""JSON.stringify((()=>{const c={};let rep=0;for(let i=0;i<14;i++){GT.floor=1;GT.plan=[gtRoute(1,'purge','doc')];for(let f=1;f<4;f++){GT.floor=f;gtRoutes();const T=[...document.querySelectorAll('.road b')].map(b=>b.textContent.toLowerCase().replace('deluge','escape').replace(/^(the )?collection$/,'collect')),k=T[i%2];if(k===GT.plan[f-1].type)rep++;c[k]=(c[k]||0)+1;GT.plan[f]=gtRoute(f+1,k,'mod')}}return[rep,c]})())"""
with G(w=1366,h=768) as g:
    g.p.wait_for_timeout(600);n=g.ev("GT_STAGES");L=json.loads(g.ev("JSON.stringify([GT_PLACED.length,GT_MIX.length,V2_FLOORS.length,GT_TPL_FLOOR.length])"))
    say(L==[n]*4,'every per-floor table has a row for every floor',[n,L])
    O,best,wins=json.loads(g.ev(J));F=[o for o in O if o[0]!='next'];nx=[o for o in O if o[0]=='next']
    say([o[0] for o in F]==list(range(1,n+1)) and all(o[2] for o in F),'every floor loads, with somebody on it',O)
    say([o[3] for o in F]==[False]*(n-1)+[True] and F[-1][4] is None,'the Bellwarden is on the last floor and nowhere else',O)
    say(nx==[['next',1,'The Bellwarden']],'and is the only road up to it',nx)
    g.p.wait_for_timeout(500);say(best==n and wins==1 and g.ev("!$('#end').hidden"),'beating it wins the climb',[best,wins])
    r=json.loads(g.ev(R));say(r[0]==0 and all(r[1].get(k) for k in('purge','hunt','tide','escape')),'never the same kind of fight twice running, and all four turn up',r)
    say(not g.err,'no errors',g.err[:3])
sys.exit(bad>0)
