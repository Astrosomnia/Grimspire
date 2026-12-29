"""The Panes (2.1 test): lit, dim, broken, and what each of the four does.
python3 tools/test/panes.py [folder for screenshots]"""
import sys, json
from gs import G
bad = 0; out = sys.argv[1] if len(sys.argv) > 1 else None
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:500])
START = "(()=>{Object.assign(GT_DEV,{tpl:null,oath:null,seed:3});gtStartTest('climb',2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;gtWon=()=>false})()"# the stage below has no Prior on it, which would otherwise be a won Hunt
# a clean stage: the carrier on flat ground with one Peon where we want it, everybody else well away
HELP = r"""window.T={
 who:id=>troopers.find(t=>t.pane&&t.pane.id===id),
 run(n,f){for(let i=0;i<n;i++)simStep(f||[0,0,0,0,[]])},
 flat(){let b=[1e9,0];for(let x=120;x<W-220;x+=6){let a=1e9,c=-1e9;for(let i=-20;i<=90;i+=5){const s=surf(x+i);a=Math.min(a,s);c=Math.max(c,s)}if(c<sump-40&&c-a<b[0])b=[c-a,x]}return b[1]},
 put(t,x){t.x=x;t.y=surf(x);t.vx=t.vy=0;t.air=t.skid=t.wet=t.knocked=false;t.down=0},
 stage(id,hp,dx){const t=T.who(id),x=T.flat();S.phase='aim';S.team=GT.me;S.active=t;S.fired=S.locked=S.moved=S.second=S.mobile=S.ars=S.charging=false;S.saw=S.burst=S.cut=S.jet=S.hook=null;S.stag=false;S.timer=40;S.armed=true;S.turnN+=2;S.feat=null;S.pn={hit:0,m:0};S.cu&&(S.cu.a=[]);projs.length=0;crates.length=0;mines.length=0;
   const all=troopers.filter(o=>o.team===GT.foe&&o.gk==='peon');T.f=T.f&&troopers.includes(T.f[0])?T.f:all.slice(0,2);const f=T.f.concat(troopers.filter(o=>o.team===GT.foe&&!T.f.includes(o)));T.f.forEach(o=>Object.assign(o,{alive:true,kc:0,dissolve:0,rapt:0}));GT.pend=[];f.slice(2).forEach(o=>{o.alive=false});const[p,q]=f;q.hp=90;p.gin=q.gin=1;p.hp=hp;T.put(t,x);t.face=1;T.put(p,x+dx);T.put(q,x>W/2?60:W-60);
   troopers.filter(o=>o.team===GT.me&&o!==t).forEach((o,i)=>{o.alive=true;o.kc=0;o.hp=Math.max(o.hp,60);T.put(o,clamp(x+(x>W/2?-1:1)*(330+i*24),30,W-30))});t.alive=true;t.kc=0;t.hp=100;return p},
 st:id=>T.who(id)?T.who(id).pane.st:null,
 until(f,n=1500){let i=0;while(!f()&&i++<n)simStep([0,0,0,0,[]]);return i<n}}"""
with G(w=1280, h=720, hash='') as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{{c}}})())"))
    g.frames(2); g.ev(START); g.ev(HELP)
    r = js("return troopers.filter(t=>t.team===GT.me).map(t=>t.pane&&[t.pane.id,t.pane.st])")
    say(r == [['butcher', 'lit'], ['ghost', 'lit'], ['saint', 'lit'], ['martyr', 'lit']], 'four troopers, four Panes, all lit', r)
    say(js("return troopers.filter(t=>t.team!==GT.me).every(t=>!t.pane)"), 'the Risen carry none')
    # ---- Butcher
    FIST = "S.weapon[S.team]='fist';tryFire();T.until(()=>S.phase==='retreat'||S.phase==='event');"
    r = js("T.stage('butcher',90,14);" + FIST + "const a=[S.phase,S.retreat>5,T.st('butcher'),pnCan()];pnGo(0);return a.concat([S.phase,S.fired,T.st('butcher'),hasAmmo(WP.fist),hasAmmo(WP.mortar),hasAmmo(WP.grapnel)])")
    say(r == ['retreat', True, 'lit', 'go', 'aim', False, 'dim', True, False, True], 'Butcher: a melee hit only offers. Take it for another melee strike, and the Pane goes dim', r)
    r = js("const p=T.f[0];T.put(p,S.active.x+14*S.active.face);p.hp=5;" + FIST + "return [S.phase,T.st('butcher'),p.alive,pnCan()]")
    say(r == ['retreat', 'dim', False, ''], "Butcher: a kill on the second strike doesn't relight it, and there is no third", r)
    TWO = "T.stage('butcher',90,14);pnSet(S.active,'lit');S.rose[S.team]=[];" + FIST + "const a=S.rose[S.team].length;pnGo(0);const two=troopers.filter(o=>o.team===GT.foe).slice(0,2);two.forEach((p,i)=>{Object.assign(p,{alive:true,kc:0,dissolve:0,rapt:0,gin:1,hp:5});T.put(p,S.active.x+(11+i*5)*S.active.face)});" + FIST + "return [S.rose[S.team].length-a,two.map(p=>p.alive)]"
    r = js(TWO); c = js("PANEW.rose=true;try{" + TWO + "}finally{PANEW.rose=false}")
    say(r == [0, [False, False]] and c[0] > 4, 'Butcher: a double kill on the second strike lights nothing in the Rose (it used to light %s)' % c[0], [r, c])
    r = js("T.stage('butcher',5,14);pnSet(S.active,'dim');S.rose[S.team]=[];" + FIST + "const a=[T.st('butcher'),pnCan(),S.rose[S.team].length>1,PN.th.length>0];T.stage('butcher',90,14);" + FIST + "return a.concat(pnCan())")
    say(r == ['lit', '', True, True, 'go'], 'Butcher: a kill on an ordinary strike relights it, sends it the thread, and it is ready next turn', r)
    r = js("T.stage('butcher',90,14);" + FIST + "T.until(()=>S.phase!=='retreat');return T.st('butcher')")
    say(r == 'lit', 'Butcher: ignore the offer and nothing is spent', r)
    r = js("T.stage('butcher',90,14);pnSet(S.active,'dim');" + FIST + "const c=pnCan();pnGo(0);const b=T.st('butcher');pnGo(1);return [c,b,T.st('butcher'),S.phase]")
    say(r == ['break', 'dim', 'broken', 'aim'], 'Butcher: dim, it breaks only if you say so', r)
    r = js("T.stage('butcher',90,140);" + FIST + "return [pnCan(),S.retreat<=3]")
    say(r == ['', True], 'Butcher: miss, and there is no offer', r)
    # ---- Ghost
    r = js("T.stage('ghost',90,60);const f=troopers.find(o=>o.alive&&o.team===GT.foe),a=foesOf(f).includes(S.active),c=pnCan();pnGo(0);return [a,c,foesOf(f).includes(S.active),gtPrey(f)===S.active,T.st('ghost'),S.fired]")
    say(r == [True, 'go', False, False, 'dim', False], 'Ghost: vanish, and no Risen can pick them. It leaves the shot', r)
    r = js("const f=troopers.find(o=>o.alive&&o.team===GT.foe),t=S.active,m=troopers.filter(o=>o.team===GT.me&&o!==t);const h=m.map(o=>o.alive);m.forEach(o=>o.alive=false);const v=foesOf(f).includes(t);m.forEach((o,i)=>o.alive=h[i]);return v")
    say(r is True, "Ghost: if they're all that's left, the Risen find them", r)
    r = js("const t=S.active,hp=t.hp;hurt(t,10);const n=t.hp;t.hp=hp;S.team=GT.me;gtTurn();return [hp-n,t.gh]")
    say(r[0] > 0 and r[1] == 0, 'Ghost: stray damage still hurts, and it ends on your next turn', r)
    r = js("T.stage('ghost',90,60);pnSet(S.active,'dim');const p=troopers.find(o=>o.alive&&o.team===GT.foe);p.x=clamp(S.active.x+(S.active.x<W/2?700:-700),20,W-20);hurt(p,20);return [T.st('ghost'),PN.th.filter(h=>h.t===S.active).length]")
    say(r == ['lit', 1], 'Ghost: a long shot relights it', r)
    r = js("T.stage('ghost',90,60);pnSet(S.active,'lit');pnGo(0);S.feat=null;roseFeat('long',S.active.x,S.active.y);const a=T.st('ghost');S.turnN+=2;S.feat=null;roseFeat('long',S.active.x,S.active.y);S.active.gh=0;const b=[T.st('ghost'),pnCan()];S.turnN+=2;return [a].concat(b,pnCan())")
    say(r == ['dim', 'lit', '', 'go'], 'spent this turn, it stays dim this turn. Relit this turn, it waits for the next', r)
    # ---- Saint
    GRAVE = "const t=S.active,d=T.who('martyr');d.alive=false;d.hp=0;pnDeath(d);graves.length=0;graves.push({x:t.x+4,y:t.y,team:GT.me,name:d.name,rise:1});"
    r = js("T.stage('saint',90,200);" + GRAVE + "const c=pnCan();pnGo(0);return [c,d.alive,d.pane.st,T.st('saint'),S.phase,S.fired]")
    say(r == ['go', True, 'dim', 'dim', 'aim', False], 'Saint: brings someone back and keeps the shot. Whoever came back has a dim Pane', r)
    r = js("pnSet(T.who('saint'),'lit');T.stage('saint',90,200);" + GRAVE + "gtKneel();return [d.alive,T.st('saint'),S.fired]")
    say(r == [True, 'lit', True], 'Saint: an ordinary kneel leaves a lit Pane alone, and costs the turn', r)
    r = js("T.stage('saint',90,200);pnSet(S.active,'dim');" + GRAVE + "const c=pnCan();gtKneel();return [c,d.alive,T.st('saint'),S.fired]")
    say(r == ['break', True, 'dim', True], 'Saint: dim, an ordinary kneel still costs the turn', r)
    r = js("T.stage('saint',90,200);pnSet(S.active,'dim');" + GRAVE + "pnGo(1);return [d.alive,T.st('saint'),S.phase,S.fired]")
    say(r == [True, 'broken', 'aim', False], 'Saint: break it, and the kneel is free', r)
    r = js("pnSet(T.who('saint'),'dim');T.stage('saint',90,200);roseFeat('amen',S.active.x,S.active.y);return T.st('saint')")
    say(r == 'lit', 'Saint: an Amen relights it', r)
    # ---- Martyr
    r = js("const p=T.stage('martyr',90,18),t=S.active;pnSet(t,'lit');t.hp=100;const y=t.y,n=gtSolidN();pnGo(0);return [t.hp,p.hp<90,T.st('martyr'),S.phase,S.fired,gtSolidN()===n,pnCan(),t.vx]")
    say(r == [100, True, 'dim', 'aim', False, True, '', 0], 'Martyr: hurts them, not the bearer or the floor. Once a turn', r)
    r = js("T.stage('martyr',90,18);pnGo(1);return T.st('martyr')")
    say(r == 'broken', 'Martyr: break a dim one and it goes off again', r)
    r = js("roseFeat('over',S.active.x,S.active.y);return [T.st('martyr'),pnCan()]")
    say(r == ['broken', ''], 'broken stays broken, whatever you do', r)
    r = js("T.stage('butcher',90,60);pnSet(T.who('saint'),'dim');S.feat=null;roseFeat('amen',S.active.x,S.active.y);return T.st('saint')")
    say(r == 'dim', "somebody else's Feat doesn't relight yours", r)
    # ---- the ones the Glazier sells. gv: hand the first trooper another Pane
    g.ev("T.gv=(id,hp,dx,st='lit')=>{const t=T.who('butcher')||T.g;T.g=t;GT.panes=GT.panes||{};t.pane={id:'butcher',st:'lit',u:-1};T.stage('butcher',hp,dx);t.pane.id=id;pnSet(t,st);t.arm=t.anc=t.dive=t.go2=0;t.px=t.x;t.py=t.y;for(const o of troopers)if(o.team===GT.foe)o.h0=o.hp;return t}")
    r = js("const t=T.gv('redhand',28,14);t.hp=50;" + FIST + "const c=pnCan(),h=t.hp;pnGo(0);return [c,h,t.hp,t.pane.st,S.phase,pnCan()]")
    say(r == ['go', 50, 78, 'dim', 'retreat', ''], 'Red Hand: takes the health they started the turn with', r)
    r = js("const t=T.gv('redhand',90,14);" + FIST + "return pnCan()")
    say(r == '', 'Red Hand: nothing to take from somebody still standing', r)
    r = js("const t=T.gv('glutton',90,60);pnGo(0);const a=[t.arm,t.pane.st,S.phase,S.fired];hurt(t,30);const h1=t.hp;hurt(t,30);return a.concat([h1,t.hp,t.arm])")
    say(r == [40, 'dim', 'aim', False, 100, 80, 0], 'Glutton: swallows 40, then it hurts again', r)
    r = js("const t=T.gv('anchor',90,60);pnGo(0);shove(t,400,-300);const a=[t.vx,t.vy];S.team=GT.me;pnTurn();shove(t,400,-300);return a.concat([t.vx!==0])")
    say(r == [0, 0, True], 'Anchor: nothing throws them, until their next turn', r)
    # (29 Dec) a flat floor, one Risen flying at an anchored trooper, then at the same one with no anchor down, then one of your own
    r = js("const O=[];for(const [anc,own] of [[1,0],[0,0],[1,1]]){const t=T.gv('anchor',90,60),keep=solid.slice(),m=troopers.find(o=>o.team===GT.me&&o!==t),f=own?m:T.f[0],d=t.x>W/2?-1:1;for(const o of troopers)if(o!==t&&o!==f)o.x=t.x-d*600;for(let y=0;y<H;y++)for(let x=Math.max(0,t.x-160)|0;x<Math.min(W,t.x+160);x++)solid[y*W+x]=y<620?0:1;t.y=619;t.air=t.knocked=false;t.vx=t.vy=0;t.anc=anc;t.arm=0;f.hp=100;f._bump=t._bump=null;f.x=t.x+d*50;f.y=600;f.air=f.knocked=true;f.skid=false;f.vx=-d*420;f.vy=-60;S.phase='resolve';S.fired=true;S.team=GT.me;S.active=t;S.feat=null;S.rose[GT.me]=[];const x0=t.x,h=t.hp;for(let i=0;i<20;i++){updTrooper(f,1/60);updTrooper(t,1/60);bumpTroopers()}O.push([Math.abs(t.x-x0)<1,t.hp===h,f.vx*d>0,f.hp<100,(S.feat&&S.feat.g&&S.feat.g.bowl)||0]);solid.set(keep);t.anc=0;f.air=f.knocked=false;f.vx=f.vy=0}return O")
    say(r[0] == [True, True, True, True, 1] and r[1][0] is False and r[2] == [True, True, True, True, 0], 'Anchor: a Risen thrown into them comes back off, hurt, and it is Bowled over. Your own bounce too, for no glass', r)
    r = js("const t=T.gv('mason',90,120),x=t.x+PANEW.wall.x,n=()=>{let k=0;for(let y=2;y<30;y++)if(isSolid(x,t.y-y))k++;return k},a=n();const c=pnCan();pnGo(0);T.run(90);return [c,n()-a>14,S.fired,t.alive]")
    say(r == ['go', True, False, True], 'Mason: a wall goes up, and the shot is still theirs', r)
    r = js("const t=T.gv('escape',90,200),c=pnCan(),x=t.x;t.x+=60;t.y=surf(t.x)-1;S.moved=true;const d=pnCan();pnGo(0);return [c,d,Math.abs(t.x-x)<1,t.pane.st]")
    say(r == ['', 'go', True, 'dim'], 'Escape Artist: back to where the turn began, once they have left it', r)
    r = js("const t=T.gv('diver',90,60);pnGo(0);const h=t.hp;t.y=sump+10;abyss(t);const a=[t.alive,t.hp===h,t.y<sump];t.y=sump+10;const o=T.who('ghost');abyss(o);return a.concat([o.alive,!!o.sunk])")
    say(r == [True, True, True, False, True], 'Diver: the sump gives them back. Nobody else', r)
    r = js("const t=T.gv('ferryman',90,60),o=T.who('ghost');pnSet(o,'lit');abyss(o);const c=pnCan();pnGo(0);return [c,o.alive,o.hp,Math.abs(o.x-t.x)<50,o.pane.st,S.fired,pnCan()]")
    say(r == ['go', True, 35, True, 'dim', False, ''], 'Ferryman: brings back who the sump took', r)
    r = js("const t=T.gv('ferryman',90,60);return pnCan()")
    say(r == '', 'Ferryman: no offer when nobody has drowned', r)
    r = js("const t=T.gv('unresting',90,60),L=troopers.filter(o=>o.team===GT.me);S.ptr[GT.me]=L.indexOf(t);pnGo(0);const a=pickNext(GT.me)===t&&GT.resting===null,b=pickNext(GT.me)!==t&&GT.resting===t;return [a,b]")
    say(r == [True, True], 'Unrelenting: goes again next turn, and rests the turn after', r)
    r = js("const out=[];for(const id in PANES){const t=T.gv(id,90,60,'dim');for(const f in FEATS){pnSet(t,'dim');t.pane.u=-1;S.feat=null;roseFeat(f,t.x,t.y);if((t.pane.st==='lit')!==(FEATS[f].p>0&&RC[FEATS[f].c]===PANES[id].c))out.push(id+':'+f)}if(FEATS[PANES[id].feat]&&RC[FEATS[PANES[id].feat].c]!==PANES[id].c)out.push(id)}return out")
    say(r == [], 'red lights red: any Feat of its colour, and no other', r)
    g.ev("(T.who('butcher')||T.g).pane.id='butcher'")
    # ---- between floors
    r = js("T.stage('butcher',90,60);pnSet(T.who('butcher'),'broken');pnSet(T.who('ghost'),'dim');pnSet(T.who('saint'),'lit');const was=troopers.filter(t=>t.team===GT.me).map(t=>[t.name,t.pane.id,t.pane.st]);const dead=T.who('martyr');dead.alive=false;gtOver(S.ally[GT.me]);GT.lift=null;gtFloor();let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);return [was.slice(0,3),troopers.filter(t=>t.team===GT.me).map(t=>[t.name,t.pane.id,t.pane.st])]")
    say(r[0] == r[1], 'a new floor: the same people, the same Panes, the same state. The dead take theirs with them', r)
    # ---- 27 Dec: the Steeplejack and the Banner Bearer
    TOWER = "T.stage('butcher',90,60);const t=S.active,keep=solid.slice(),d=t.x>W/2?-1:1,X=Math.round(t.x+d*150),top=110;for(let y=0;y<H;y++)for(let x=Math.min(t.x-20,X-60)|0;x<Math.max(t.x+20,X+60);x++)solid[y*W+x]=y<620?0:1;t.y=619;for(let y=top;y<H;y++)for(let x=X-40;x<=X+40;x++)solid[y*W+x]=1;T.f.forEach(o=>o.x=t.x-d*200);t.face=d;selectWeapon('grapnel');const best=()=>{const[hx,hy]=hand(t);let n=null;for(let a=-1.55;a<-.2;a+=.02){const v=WP.grapnel.speed*(t.stj?PANEW.steeple.v:1),P=hookPreview(t,hx,hy,Math.cos(a)*v*d,Math.sin(a)*v);if(P.end&&P.end[1]<t.y-60)n=n&&n[1]<P.end[1]?n:[a,P.end[1]]}return n};"
    r = js(TOWER + "S.ammo[S.team].grapnel=0;t.pane={id:'steeplejack',st:'lit',u:-1};const was=best(),c=pnCan();pnGo(0);const got=best(),left=S.ammo[S.team].grapnel,h=t.y;t.aim=got?-got[0]:1;const[ox,oy]=hand(t);S.hook={far:1,x:ox,y:oy,vx:Math.cos(got[0])*WP.grapnel.speed*PANEW.steeple.v*d,vy:Math.sin(got[0])*WP.grapnel.speed*PANEW.steeple.v,age:0,owner:t,pv:[],Lc:null,st:'fly'};let n=0;while((S.hook||t.haul)&&n++<900)simStep([0,0,0,0,[]]);const o=[c,!!was&&was[1]<=top+12,!!got&&got[1]<=top+12,left,S.weapon[S.team],t.y<top+40,t.stj,t.pane.st,n<700,Math.round(t.x),Math.round(t.y),!!t.rope,n,got];t.rope=t.haul=null;t.pane.id='butcher';solid.set(keep);return o")
    say(r[:9] == ['go', False, True, 1, 'grapnel', True, 0, 'dim', True], 'Steeplejack: one Grapnel that reaches the top of anything, even with none left. It hauls them all the way up', r)
    r = js("T.stage('butcher',90,60);const t=S.active,m=troopers.filter(o=>o.team===GT.me&&o!==t),[a,b]=m;t.pane={id:'banner',st:'lit',u:-1};T.put(a,t.x+40);b.x=t.x-300;const push=o=>{o.vx=o.vy=0;shove(o,200,-200);const v=o.vx!==0;o.vx=o.vy=0;o.air=false;return v},c=pnCan(),x=push(a);pnGo(0);const y=[t,a,b,T.f[0]].map(push);S.team=GT.me;gtTurn();pnTurn();const o=[c,x,y,push(a),t.pane.st];t.pane.id='butcher';return o")
    say(r == ['go', True, [True, False, True, True], True, 'dim'], 'Banner Bearer: nobody of yours nearby can be thrown, until your next turn. Whoever raised it still can', r)
    # ---- white Panes, and Traits that say so (27 Dec)
    r = js("GT.test=true;GT.clear={};T.stage('butcher',90,60);const t=S.active;t.clr=1;GT.clear[t.name]=1;t.hp=100;hurt(t,3);const a=[t.hp,t.clr];hurt(t,70);const b=[t.hp,t.clr,GT.clear[t.name]||0];hurt(t,20);return [a,b,t.hp<100]")
    say(r[0][0] < 100 and r[0][1] == 1 and r[1] == [r[0][0], 0, 0] and r[2], 'white Pane: a scratch leaves it, a real hit breaks it and does nothing else, and the next one hurts', r)
    r = js("T.stage('butcher',90,60);const t=S.active,me=GT.me,O=[];const P=()=>{const e=$('#facPing');return e?e.querySelector('b').textContent:''};t.clr=0;t.arm=0;GT.clear={};GT.fl={};t.hp=5;hurt(t,60);O.push(t.hp,P(),GT.fl.ping);$('#facPing b').textContent='';GT.fl.stand=0;t.hp=5;hurt(t,60);O.push(t.hp,P());return O")
    say(r == [1, 'Last Stand', 1, 1, ''], 'a Trait is named the first time it fires on a floor, and only then', r)
    r = js("const me=GT.me,fo=GT.foe,O=[],P=()=>{const e=$('#facPing'),x=e.querySelector('b').textContent;e.querySelector('b').textContent='';return x},as=(i,f)=>{GT.me=i;GT.foe=9;for(const t of troopers)t.team=t.team===me?i:t.team===fo?9:t.team;GT.fl={};try{f()}finally{for(const t of troopers)t.team=t.team===i?me:t.team===9?fo:t.team;GT.me=me;GT.foe=fo}O.push(P())};T.stage('butcher',90,60);const t=S.active,f=T.f[0];as(1,()=>{const k=f.kit;f.kit=['rail'];f.subbed=0;facRail(f);f.kit=k;f.gtSub=0});as(2,()=>{t.hp=50;f.hbW=2;f.hbT=S.turnN;facDrown(f)});return O")
    say(r == ['Subvert', 'The Deep Gives'], 'Subvert and The Deep Gives are named too', r)
    # ---- the Glazier: a real climb, not a test one
    r = js("localStorage.removeItem('gs2-run');gtStart(true);GT.test=false;GT.oath='pyre';gtFloor();const a=troopers.filter(t=>t.team===GT.me).every(t=>!t.pane);for(let i=0;i<7;i++){S.feat=null;roseFeat('close',300,200,GT.me)}const one=relRec().panes.slice();S.feat=null;roseFeat('paid',300,200,GT.me);return [a,Object.keys(GT.hue||{}),one,relRec().panes,RUNX.found.length]")
    say(r == [True, [], ['butcher'], ['butcher', 'redhand'], 0], 'nobody starts with one, the Glazier starts with no drawings, and finding somebody stays quiet until you have met him', r)
    r = js("GT.glass=0;GT.heap={};GT.broke={};GT.hue={};S.rose[GT.me]=[2,2,6,6,1,7,1,7];S.phase='aim';S.team=GT.me;S.active=troopers.find(t=>t.team===GT.me&&t.alive);S.ctl&&(S.ctl[GT.me]='h');S.cons=0;S.fired=S.charging=false;const ok=consGo();glzPay();return [ok,GT.glass,GT.heap,Object.keys(GT.hue),S.rose[GT.me]]")
    say(r == [True, 4, {'amber': 2, 'opal': 2}, ['amber'], [2, 2, 6, 6]], 'only what you break pays, in its own colours. What is left in the window, and the floor, pay nothing', r)
    # the last shot's glass has nowhere to be spent, so it breaks and goes home. What was being saved is still lost (27 Dec)
    r = js("const go=(keep,f)=>{GT.glass=0;GT.heap={};GT.broke={};S.phase='aim';S.team=GT.me;S.rose[GT.me]=keep.slice();GT.fresh=null;f();glzLast();glzPay();return [GT.glass,GT.heap]};return [go([2,2,6],()=>{roseLight(GT.me,2,7,300,200);roseLight(GT.me,1,1,300,200)}),go([2,2,6],()=>{}),go([2,2],()=>{roseLight(GT.me,1,7,300,200);S.turnN++})]")
    say(r[0][0] == 3 and sum(r[0][1].values()) == 3 and r[0][1].get('opal') == 2 and r[1] == [0, {}] == r[2], 'the glass from the shot that wins the floor goes home. Glass from earlier turns does not', r)
    r = js("GT.glass=16;GT.heap={ruby:5,amber:3,opal:8};glzSpend(8);const a=structuredClone(GT.heap);glzSpend(8);return [a,GT.heap,GT.glass]")
    say(sum(r[0].values()) == 8 and r[0]['ruby'] and r[0]['amber'] and sum(r[1].values()) == 0 == r[2], 'paying takes from the biggest heap and leaves one of each colour as long as it can', r)
    r = js("const go=(met,glass)=>{localStorage.removeItem('gs2-run');const o=relRec();if(met){o.met=1;relSave(o)}GT.bench=null;GT.glass=glass;GT.hue={ruby:1};GT.fell=[];let d=0;glzShop(()=>{d=1});const T=$('#tale'),r=[d,T.hidden,T.hidden?'':$('#taleL').textContent];taleStop();return r};return [go(0,0),go(0,7),go(1,0),go(1,5),go(0,8)[1],go(1,6)[2]]")
    say(r[0][:2] == r[1][:2] == [1, True] and 'hands' in r[2][2] and 'weighed' in r[3][2] and r[4] is False and 'weighed' not in r[5], 'nothing broken: nobody meets him, and if you know him you only get a look, until you can afford a white one', r)
    r = js("const bad=[];for(const h of [{},{ruby:1}])for(let i=0;i<60;i++){localStorage.removeItem('gs2-run');GT.newPane=[];GT.feats={};GT.hue={};GT.bench=null;GT.scrap=0;GT.glass=11;if(h.ruby){for(let j=0;j<3;j++){S.feat=null;roseFeat('close',300,200,GT.me)}glzBroke(GT.me,[6,6,6,6])}(glzBench(),glzOpen)(()=>{});const n=GT.bench.length,ok=document.querySelectorAll('.gcard.can:not(.short)').length;if(n<1||n>2||ok<1||h.ruby&&ok!==1||h.ruby&&GT.bench[0].id!=='butcher')bad.push([h,GT.bench])}return bad")
    say(r == [], 'the first time you meet him: one or two people, at least one of whom you can have', r)
    r = js("GT.bench=[{id:'butcher',sold:1}];for(const f of ['long','drown','amen','over'])for(let i=0;i<3;i++){S.feat=null;roseFeat(f,300,200,GT.me)}(glzBench(),glzOpen)(()=>{});return [GT.bench.length,GT.bench[0].sold,new Set(GT.bench.map(b=>b.id)).size]")
    say(r == [4, 1, 4], 'whoever you find later in the climb joins the bench', r)
    r = js("const o=relRec();o.panes=Object.keys(PANES);relSave(o);const bad=[];for(let i=0;i<300;i++){GT.hue=i%3?{ruby:1}:{};GT.scrap=0;const B=glzRoll(),ids=B.map(b=>b.id);if(new Set(ids).size!==4||!ids.some(x=>GT.hue[PANES[x].c]&&!PANES[x].dear)||!ids.every(glzDrawn)||!ids.some(x=>!glzBought(x)))bad.push(ids)}return bad.length")
    say(r == 0, 'four different drawings, all his, at least one he can cut and one you have never had', r)
    r = js("GT.hue={ruby:1};GT.scrap=0;GT.glass=20;GT.bench=[{id:'butcher',sold:0},{id:'ghost',sold:0}];let done=0;(glzBench(),GT.deal='butcher',glzOpen)(()=>{done=1});const C=()=>[...document.querySelectorAll('.gcard')],Q=()=>[...document.querySelectorAll('.gsqb')],n=GT.roster[0].name;C()[1].click();const a=[document.querySelector('.gsay').textContent,GT.glass];C()[0].click();Q()[0].click();const b=[GT.glass,GT.panes[n],relRec().win,C()[0].disabled];GT.panes[n].st='broken';$('.gsqb').click();const c=GT.panes[n].st;Q()[0].click();return [a,b,c,GT.glass]")
    say(r[0][1] == 20 and r[1][0] == 12 and r[1][2] == ['butcher'] and r[1][3], "no blue, no Ghost. Buying the Butcher costs 8 and puts him in the Window", r)
    r = js("const n=GT.roster[0].name;GT.panes[n].st='broken';GT.glass=11;(glzBench(),glzOpen)(()=>{window.__d=1});document.querySelectorAll('.gsqb')[0].click();const a=[GT.panes[n].st,GT.glass];$('#gtPickL>button.go').click();return a.concat([window.__d,$('#gtPick').hidden])")
    say(r == ['lit', 1, 1, True], 'mending is full price, whatever it went for', r)
    r = js("$('#gtPick').hidden=true;newGame('hot',7,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));let i=0;while(S.phase!=='aim'&&i++<4000)simStep([0,0,0,0,[]]);const v=troopers[1],G0=GT;GT=null;try{hurt(v,9999)}finally{GT=G0}return [troopers.some(t=>t.pane),pnOn(),hasAmmo(WP.mortar),v.hp]")
    say(r == [False, False, True, 0], 'Skirmish has none of it, and people can still die there', r)
    # ---- what the Glazier is doing (27 Dec)
    r = js("localStorage.removeItem('gs2-run');GT.test=false;GT.hue={};GT.panes={};GT.fell=[];GT.bench=[];const a=glzRoom();const o=relRec();o.met=1;relSave(o);const plain=Object.keys(GLZ_ROOM).filter(k=>!GLZ_ROOM[k].if),R=plain.map(()=>glzRoom());const nx=glzRoom();GT.hue={ruby:1};GT.fell=[1];GT.panes={x:{id:'saint',st:'broken'}};GT.bench=['diver','steeplejack','ghost'].map(id=>({id}));const all=new Set(R.concat(nx));for(let i=0;i<9;i++)all.add(glzRoom());return [a,new Set(R).size===plain.length,R.at(-1)!==nx,all.size===Object.keys(GLZ_ROOM).length]")
    say(r == ['waits', True, True, True], 'the Glazier: hand out the first time, never the same thing twice until he has done them all, and only what fits', r)
    r = js("GT.test=true;GT.glass=20;GT.hue={cobalt:1};GT.bench=[{id:'ghost',sold:0}];GT.roster=[{name:'A',hp:80}];GT.panes={};GT.room='out';let on=0;glzOpen(()=>{on=1});const q=s=>document.querySelectorAll('#gtPick '+s).length,a=[q('.gcard'),q('.gsqb'),document.querySelector('.gsay').hidden,q('.purse')>0];$('#gtPickL>button.go').click();const f=GT.floor;GT.floor=GT_STAGES-1;const last=GLZ_ROOM.out.if();GT.floor=1;const early=GLZ_ROOM.out.if();GT.floor=f;return [a,on,GT.glass,last,early]")
    say(r == [[0, 0, True, True], 1, 20, False, True], "the Glazier, shop's closed: nobody, nothing for sale, nothing said. You keep your glass, and never on the last visit", r)
    # ---- white Panes on the bench
    r = js("GT.clear={A:1};GT.panes={A:{id:'butcher',st:'lit'}};GT.glass=9;GT.deal='';GT.hue={ruby:1};GT.bench=[{id:'butcher',sold:0}];GT.roster=[{name:'A',hp:80},{name:'B',hp:80}];GT.room='home';glzOpen(()=>{});const W=()=>document.querySelector('.gwht'),Q=()=>[...document.querySelectorAll('.gsqb')],o=[];document.querySelectorAll('.facedown').forEach(e=>e.classList.remove('facedown'));W().click();Q()[0].click();o.push(GT.glass);Q()[1].click();o.push(GT.glass,Object.keys(GT.clear).join(),GT.panes.A.id,Object.keys(GT.panes).join(),W().disabled);$('#gtPick').hidden=true;return o")
    say(r == [9, 3, 'A,B', 'butcher', 'A', True], 'white Pane: 6 glass, one each, worn as well as your own, and gone from the bench when everybody has one', r)
    r = js("GT.roster=[{name:'A',hp:80}];GT.panes={};GT.glass=30;const seen=new Set();let ok=1;for(let i=0;i<40;i++){GT.hue={ruby:1,cobalt:1};GT.bench=['butcher','ghost','diver','ferryman'].map(id=>({id,sold:0}));GT.bench[0].sold=i%2;glzDeal();seen.add(GT.deal);const c=GT.bench.map(b=>glzCost(b.id));if(c.filter(x=>x===8).length!==1||c[3]!==18||c[2]!==10||GT.bench.find(b=>b.id===GT.deal).sold)ok=0}return [ok,[...seen].sort().join(),glzCost(GT.deal,1)]")
    say(r == [1, 'butcher,ghost', 10], 'one person at 8 each visit, never one he cannot cut or has sold. The rest 10, the strong ones 18, mending full price', r)
    # ---- Paneless: the other way to play it (27 Dec)
    g.ev(START); g.ev(HELP)
    r = js("GT.relics=['paneless'];GT.fl={};const m=troopers.filter(t=>t.team===GT.me),f=troopers.find(t=>t.team===GT.foe);m.forEach(t=>{t.alive=true;t.arm=0});S.active=f;f.dmgK=1;GT.docs=[];const hit=(t,d)=>{t.hp=100;hurt(t,d);return 100-t.hp};const o=[];m[0].pane=null;m[0].clr=0;o.push(hit(m[0],30));m[0].clr=1;o.push(hit(m[0],7));m[0].clr=0;m[0].pane={id:'ghost',st:'dim',u:-1};o.push(hit(m[0],30));m[0].pane.st='broken';o.push(hit(m[0],30));GT.relics=[];o.push(hit(m[0],30));return o")
    say(r == [20, 7, 30, 20, 30], 'Paneless: a third less for anyone with no Pane or a broken one, nothing for a white one or a whole one', r)
    r = js("const R=()=>{for(let i=0;i<400;i++){const o=relOffer([]);if(o&&o.relic==='paneless')return 1}return 0};GT.newRel=['paneless'];GT.relics=[];GT.roster=[{name:'A',hp:90},{name:'B',hp:90}];GT.panes={A:{id:'ghost',st:'lit'}};GT.clear={};const a=R();GT.clear={B:1};const b=R();GT.newRel=[];return[a,b,!!relIcon('paneless').width]")
    say(r == [1, 0, True], 'it is never dealt to a squad that is all in glass', r)
    r = js("const D=(f,p)=>{GT.test=false;GT.tally={};GT.newRel=[];const q=relRec();q.relics=(q.relics||[]).filter(x=>x!=='paneless');relSave(q);RUNX.found.length=0;GT.floor=f;GT.panes=p;GT.clear={};runFloor();runOver(true);const k=relOpen('paneless');GT.test=true;return k};return[D(3,{}),(()=>{const t=troopers.find(t=>t.team===GT.me&&t.alive),c=t.clr;t.clr=1;const r=D(4,{});t.clr=c;return r})(),(()=>{const P=troopers.map(t=>[t.pane,t.clr]);for(const t of troopers){t.pane=null;t.clr=0}const r=D(4,{});troopers.forEach((t,i)=>{[t.pane,t.clr]=P[i]});return r})()]")
    say(r == [False, False, True], 'earned by starting the fourth floor with no Panes and clearing it, and not before', r)
    # ---- the whole painting, over the Great Window: Escape puts the painting away, not the Reliquary (27 Dec)
    g.ev("(()=>{quitToTitle();const o=relRec();o.met=1;o.win=['diver'];relSave(o);relShow()})()"); g.p.wait_for_timeout(700)
    g.p.click('.gwall button[data-id=diver]'); up = g.ev("!!$('#winBig')")
    if not up: g.p.click('.gwall button[data-id=diver]'); up = g.ev("!!$('#winBig')")
    g.p.keyboard.press('Escape'); a = g.ev("[!!$('#winBig'),$('#relM').hidden].join()"); g.p.keyboard.press('Escape'); b = g.ev("$('#relM').hidden")
    say([up, a, b] == [True, 'false,false', True], 'tap somebody for their whole painting. Escape closes it first, then the Reliquary', [up, a, b])
    say(not g.err, 'no errors', g.err[:4])
if out:
    for w, h, ph in ((1280, 720, False), (412, 860, True)):
        with G(w=w, h=h, phone=ph, dpr=2 if ph else 1) as g:
            g.frames(2); g.p.wait_for_timeout(600); g.ev(START); g.ev(HELP)
            def shot(n, k=14): g.frames(k, 33); g.p.wait_for_timeout(120); g.shot(f"{out}/{'phone' if ph else 'desk'}-{n}.png")
            cam = "S.camFree=false;S.camSnap=true;"
            g.ev("T.stage('martyr',90,18);" + cam); shot('1-lit')
            g.ev("pnGo(0)"); shot('2-blast', 4); shot('3-dim', 70)
            g.p.click('#paneB') if False else g.ev("S.turnN+=1;S.pn={hit:0,m:0}"); shot('4-break'); g.ev("PN.sure=3"); shot('5-sure', 3)
            g.ev("pnGo(1)"); shot('6-broken', 40)
            g.ev("T.stage('ghost',90,60);" + cam + "pnGo(0)"); shot('7-ghost', 30)
            g.ev("T.stage('saint',90,60);pnSet(S.active,'dim');" + cam); shot('8-saint-dim', 20)
            g.ev("roseFeat('amen',S.active.x+80,S.active.y-20)"); shot('9-amen', 30); shot('10-thread', 24); shot('11-relit', 26)
            g.ev("T.stage('butcher',90,14);" + cam + "pnSet(S.active,'lit');S.weapon[S.team]='fist';tryFire();T.until(()=>S.phase==='retreat')"); shot('12-offer', 6)
            print('errors', g.err[:3])
print('ALL GOOD' if not bad else f'{bad} FAILED'); sys.exit(bad > 0)
