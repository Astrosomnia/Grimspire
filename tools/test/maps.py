"""First-floor maps, a run of seeds: nothing cut out of a tower, bridge or statue while the floor loads, statues' feet buried, bridge piers touching their bridge,
rocks with ground under them, and Risen that start with some sky over them. (30 Dec, after Jarred opened a map with all of it wrong.)
python3 tools/test/maps.py [first] [last]"""
import sys,json
from pathlib import Path
from gs import G
RUN=(Path(__file__).parent/'rooms.py').read_text().split('RUN = "')[1].split('"\n')[0]
J=r"""window.MAPS=s=>{let w0=null;const o=genTerrain;genTerrain=function(){const r=o();w0=solid.slice(0,W*H);return r};Object.defineProperty(genTerrain,'n',{get:()=>o.n,set:v=>{o.n=v}});try{RUN({glass:9});GT.floor=1;GT.plan=[gtRoute(1,'purge','doc')];GT.plan[0].tpl='open';GT.plan[0].seed=s;gtFloor()}finally{genTerrain=o}
const at=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&w0[y*W+x]===1,cut=[],pier=[],rock=[],foot=[];
for(const p of NS.kit){if(!/^(K\d|COL)/.test(p.id)||!p.body)continue;const[a,b,c,d]=p.clip||[p.x,p.y,p.w,p.h];let n=0,m=0;for(let y=Math.ceil(b);y<b+d;y++)for(let x=Math.ceil(a);x<a+c;x++)if(at(x,y)){n++;if(!solid[y*W+x])m++}if(m>40)cut.push([p.id,p.x|0,p.y|0,m])}
const land=S.layout!=='drowned',sp=NS.kit.filter(p=>/^K05/.test(p.id)&&p.clip);
if(land)for(const p of NS.kit.filter(p=>/^K06/.test(p.id))){const x=Math.round(p.x+p.w/2),y=Math.round(p.y);if(!at(x,y-3))pier.push([x,y])}
if(land)for(const p of NS.kit.filter(p=>/^R0[5689]/.test(p.id))){let air=0;for(let x=p.x+p.w*.1;x<p.x+p.w*.9;x+=4){let y=Math.round(p.y+p.h+2),ok=0;for(;y<Math.min(H,sump+20)&&!ok;y+=4)ok=at(Math.round(x),y);if(!ok&&p.y+p.h<sump)air++}if(air>3)rock.push([p.id,p.x|0,p.y|0,air])}
if(land&&NS.lip)for(const q of(NS.colH||[]).filter(q=>q.gen===genTerrain.n)){const g=mk(1,1).getContext('2d'),x=q.x+q.c.width/2;if(q.y+q.c.height<sump&&!g.isPointInPath(NS.lip,x,q.y+q.c.height-6))foot.push([q.x,q.y])}
const loose=[];if(land){const seen=new Uint8Array(W*H);for(const p of NS.kit.filter(p=>/^K(05|17)/.test(p.id))){const[a,b,w,h]=(p.clip||[p.x,p.y,p.w,p.h]).map(Math.round);for(let y=b;y<b+h;y++)for(let x=a;x<a+w;x++){const i=y*W+x;if(!at(x,y)||seen[i])continue;const q=[i];seen[i]=1;let held=false;for(let n=0;n<q.length&&n<9000;n++){const X=q[n]%W,Y=q[n]/W|0;if(X<a-2||X>a+w+2||Y<b-2||Y>b+h+2){held=true;continue}for(let d=-1;d<2;d++)for(let e=-1;e<2;e++){const j=(Y+d)*W+X+e;if(at(X+e,Y+d)&&!seen[j]){seen[j]=1;q.push(j)}}}if(!held&&q.length>250)loose.push([x,y,q.length])}}}
const post=[];if(land)for(const c of carvBoxes){const a=Math.max(1,c.x0+20|0),z=Math.min(W-2,c.x1-20|0),b=Math.max(1,c.y0|0),e=Math.min(H-2,c.y1|0),seen=new Set();for(let y=b;y<=e;y++)for(let x=a;x<=z;x++){const i=y*W+x;if(!at(x,y)||seen.has(i))continue;const q=[i];seen.add(i);let held=false;for(let n=0;n<q.length;n++){const X=q[n]%W,Y=q[n]/W|0;if(X<=a||X>=z||Y<=b||Y>=e){held=true;continue}for(let d=-1;d<2;d++)for(let f=-1;f<2;f++){const j=(Y+d)*W+X+f;if(at(X+f,Y+d)&&!seen.has(j)){seen.add(j);q.push(j)}}}if(!held&&q.length>160&&q.length<500)post.push([x,y,q.length])}}
const F=troopers.filter(t=>t.team===GT.foe);return JSON.stringify({cut,pier,rock,foot,loose,post,shut:F.filter(t=>gtOpenCut(t)).length,n:F.length,col:(NS.colH||[]).filter(q=>q.gen===genTerrain.n).length,rocks:NS.kit.filter(p=>/^R0[5-9]/.test(p.id)).length})};1"""
a,b=[int(v) for v in(sys.argv[1:3] or(1,40))];bad=0;R={}
def say(ok,what,got=''):
    global bad;bad+=not ok;print('PASS' if ok else 'FAIL',what,'' if ok else json.dumps(got)[:900])
with G(w=900,h=500) as g:
    g.p.wait_for_timeout(600);g.ev(RUN);g.ev(J)
    for s in range(a,b):R[s]=json.loads(g.ev(f'MAPS({s})'))
    f=lambda k:{s:r[k] for s,r in R.items() if r[k]}
    say(not f('cut'),'nothing is cut out of a tower, bridge or statue while a floor loads',f('cut'))
    say(not f('pier'),'every pier touches its bridge',f('pier'))
    say(not f('loose'),'no piece of a bridge hangs in the air',f('loose'))
    say(not f('post'),'no cross or angel has lost its post (halos float, and are smaller)',f('post'))
    say(not f('rock'),'every rock has ground under it',f('rock'))
    say(not f('foot'),'every statue on land has its foot in the ground',f('foot'))
    n=sum(r['n'] for r in R.values());c=sum(r['shut'] for r in R.values());say(c<=n*.08,'the Risen start with some sky over them',[c,n])
    say(sum(r['col'] for r in R.values())>4 and sum(r['rocks'] for r in R.values())>8,'and there are still statues and rocks',[sum(r['col'] for r in R.values()),sum(r['rocks'] for r in R.values())])
    say(not g.err,'no errors',g.err[:3])
sys.exit(bad>0)
