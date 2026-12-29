"""Bugs that were reported and fixed, each played out the way it was reported, so none of them comes back quietly.
Run: python3 tools/test/reported.py [index.html]   (an older index.html shows them failing)"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
GAME=sys.argv[1] if len(sys.argv)>1 else None
bad=0
def say(ok,name,got=''):
    global bad
    bad+=not ok;print('PASS' if ok else 'FAIL',name,got if not ok or got!='' else '',flush=True)
RUN="Object.assign(GT_DEV,{tpl:'bridge',seed:41000});gtStartTest('',2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);"
def js(g,c):return json.loads(g.ev("(()=>{%s})()"%c))
with G(w=1100,h=640,game=GAME) as g:
    g.frames(3)
    # ---- Consecrate, twice in a battle, both squads
    r=js(g,"""newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]]);S.weapon[S.team]='mortar';
      const o=[];for(let k=0;k<4;k++){S.rose[S.team]=[1,1,1,1,1];const a=consGo(),b=consGo();o.push([a,b,consOn()]);S.turnN++;o.push(consOn());S.team^=1;S.active=troopers.find(t=>t.team===S.team&&t.alive);S.weapon[S.team]='mortar'}return JSON.stringify(o)""")
    say(all(x==[True,False,True] for x in r[::2]) and not any(r[1::2]),'Consecrate works every turn, once a turn, for both squads',r)
    # ---- the drowned stay drowned
    r=js(g,"""newGame('hot',35,Object.assign(mkCfg('hot',[3,1]),{mode:'hot',map:'open'}));let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]]);
      const m=troopers.filter(t=>t.team===3),v=m[1],i=troopers.indexOf(v),w=m[2],j=troopers.indexOf(w);v.hp=0;statKill(v,false);v.alive=false;const a=S.dead.includes(i);Object.assign(v,{alive:true,hp:35,kc:0});sinkDrown(v,'drowned');const b=S.dead.includes(i);
      w.hp=0;statKill(w,false);w.alive=false;return JSON.stringify([a,b,v.alive,S.dead.includes(j)])""")
    say(r==[True,False,False,True],'Fell, came back, then drowned: no Miracle brings them back; somebody shot still can be',r)
    # ---- Relics and Oaths
    r=js(g,RUN+"""GT.relics=['rope'];GT.inv={};GT.test=true;gtFloor();const a=S.ammo[GT.me].bell;GT.relics=[];gtFloor();return JSON.stringify([a,S.ammo[GT.me].bell||0])""")
    say(r[0]-r[1]==2,"Bellringer's Rope: two more bells in hand on the floor itself",r)
    for hp in(4,15,80):
        r=js(g,RUN+"""GT.relics=['charter'];GT.fl.saved=0;const t=troopers.find(o=>o.team===GT.me&&o!==S.active&&o.alive);t.hp=%d;sinkDrown(t,'drowned');return JSON.stringify([t.alive,t.hp])"""%hp)
        say(r==[True,15],'Sump Charter: back on 15 health from %d'%hp,r)
    r=js(g,RUN+"""GT.oath='marksman';const v=troopers.find(o=>o.team===GT.foe&&o.alive),o={};for(const w of['fist','chain','rail','mortar','frag']){v.gtMark=1;v.gtMarkUsed=0;S.weapon[S.team]=w;o[w]=[gtOathDmg(v,20),v.gtMarkUsed]}return JSON.stringify(o)""")
    say(r=={'fist':[20,0],'chain':[20,0],'rail':[20,0],'mortar':[30,1],'frag':[30,1]},'Oath of the Marksman: shells and grenades get the bonus, fists and blades leave the mark alone',r)
    r=js(g,RUN+"""const o=[],k=gtSolidN;for(const[oa,n]of[['sanctity',97500],['sanctity',97460],['sanctity',97440],['ruin',94000],['ruin',88000],['ruin',94060]]){GT.oath=oa;GT.solid0=100000;gtSolidN=()=>n;GT.ruinAt=undefined;o.push([gtOathExtra(),gtOathNote()])}gtSolidN=k;return JSON.stringify(o)""")
    say([x[0] for x in r]==[1,1,0,0,1,0] and 'second reward' in r[4][1],'Ruin and Sanctity pay out at the number on screen, the exact threshold included',r)
    r=js(g,RUN+"""GT.oath='ruin';GT.ruinAt=undefined;const a=gtOathExtra(),k=gtSolidN;gtSolidN=()=>GT.solid0*.8;const b=gtOathExtra();gtSolidN=k;return JSON.stringify([a,b])""")
    say(r==[0,1],'Oath of Ruin counts the last blast of the floor',r)
    # ---- the Enemies tab counts the drowned, whoever they are
    r=js(g,RUN+"""GT.test=false;const o=v2Run();o.foes={};v2RunSave(o);const L=troopers.filter(t=>t.team===GT.foe&&t.gk&&t.alive),n=()=>Object.values(foeRec().foes).reduce((a,f)=>a+f.n,0),q=[];
      sinkDrown(L[0],'drowned');q.push(n());abyss(L[1]);q.push(n());L[2].hp=0;statKill(L[2],false);killTrooper(L[2]);q.push(n());return JSON.stringify(q)""")
    say(r==[1,2,3],'A kill counts once in the Enemies tab: drowned, lost to the abyss or shot',r)
    g.ev("localStorage.clear()")
    # ---- keys while a window is open, with real key presses
    K=lambda k:(g.p.keyboard.press(k),g.frames(2))
    st=lambda:js(g,"return JSON.stringify([S.paused,!$('#rep').hidden,!$('#pause').hidden,S.weapon[S.team],S.phase])")
    g.ev("newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}S.weapon[S.team]='mortar';$('#gtIntro').hidden=true");g.frames(3)
    K('Escape');g.ev("$('#pReport').click()");g.p.wait_for_timeout(60);g.ev("document.activeElement.blur()");w0=st()
    K('p');a=st();K('Escape') if a[1] else None;b=st()
    say(w0[:3]==[True,True,True] and a[:3]==[True,False,True],'P over the report form closes the form, and the battle stays paused',[w0,a,b])
    g.ev("setPause(true);openRep()");g.p.wait_for_timeout(60);g.ev("document.activeElement.blur()")
    for k in('q','e','q','g','Space','Tab'):K(k)
    a=st();say(a[0] and a[1] and a[3]=='mortar' and a[4]=='aim','Weapon, fire and arsenal keys do nothing under the report form',a)
    g.ev("$('#rTi').focus();$('#rTi').value='half a sentence'");K('Escape');a=st();say(a[:3]==[True,False,True] and g.ev("$('#rTi').value")=='half a sentence','Escape while typing closes the form and keeps what was written',a)
    g.ev("$('#rTi').value='';setPause(false)")
    # an online battle doesn't stop for the pause menu, so its keys have to stop there
    g.ev("S.mode='online';NET.role='act';NET.code='ABC1234';setPause(true)");g.frames(2);g.ev("document.activeElement&&document.activeElement.blur();LP.clear();LA.length=0")
    for k in('q','Enter'):g.p.keyboard.press(k)
    a=js(g,"return JSON.stringify([[...LP],LA.length,!$('#pause').hidden])");g.p.keyboard.press('Escape');b=g.ev("$('#pause').hidden");g.ev("NET.role=null;S.mode='hot';$('#pause').hidden=true")
    say(a==[[],0,True] and b,'Online: nothing reaches the battle through the pause menu, and Escape closes it',[a,b])
    # three or more online: somebody still watching turn 5 while turn 6 is being played, or already over
    r=js(g,"""const o={w:BE.watchChunks,u:BE.update,n:Object.assign({},NET)};BE.watchChunks=()=>()=>{};BE.update=()=>Promise.resolve();const snap=snapState();S.mode='online';Object.assign(NET,{started:true,me:S.team,snapK:4,round:0,match:{turnK:5,att:'x'},matchAtt:'x'});
      becomeWatcher(5);netOnMatch({turnK:6,att:'y',snapK:4,snap,round:0,status:'playing'});const a=NET.matchAtt;netOnMatch({turnK:7,att:'',snapK:6,snap,round:0,status:'playing'});for(let i=0;i<400&&NET.role==='watch';i++)netTick();const r=[a,NET.k,NET.role];
      BE.watchChunks=o.w;BE.update=o.u;Object.assign(NET,o.n,{role:null,started:false,rec:[]});S.mode='hot';$('#netBar').hidden=true;return JSON.stringify(r)""")
    say(r==['x',7,'act'],"Online, slow to finish watching: stays with that turn's messages, then picks up at the right turn",r)
    # ---- leaving a climb takes two presses
    g.ev("(()=>{"+RUN+"GT.test=false})()");g.ev("setPause(true)")
    for q,n in(('pQuit','Back to title'),('pRestart','Restart the run')):
        f=g.ev("GT.floorT0");t0=g.ev("$('#%s').textContent"%q);g.ev("$('#%s').click()"%q);a=js(g,"return JSON.stringify([S.phase,$('#%s').textContent,!$('#pause').hidden])"%q)
        say(a[0]!='title' and a[2] and a[1]!=t0,n+' asks once more first',a);g.ev("setPause(false);setPause(true)");say(g.ev("$('#%s').textContent"%q)==t0,'  and forgets you asked once the menu closes',g.ev("$('#%s').textContent"%q))
    g.ev("$('#pQuit').click();$('#pQuit').click()");say(g.ev("S.phase")=='title','  the second press goes')
    # ---- turns lost to standing still (25 Dec, found by playing CPU battles)
    BT="newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}const t=S.active;"
    r=js(g,BT+"""const X=Math.round(t.x),Y=Math.round(t.y)-120,M=isSolid;isSolid=(x,y)=>Math.abs(x-X)<40&&y>Y-60&&y<Y+40?(x|0)===X+3&&(y|0)===Y:M(x,y);
      Object.assign(t,{x:X+.2,y:Y+.65,vx:0,vy:0,air:false,skid:false,knocked:false,down:.8,recover:0});for(let i=0;i<120;i++)simStep([0,0,0,0,[]]);const o=[t.down<=0,!t.air,Math.abs(t.y-Y)<2];isSolid=M;return JSON.stringify(o)""")
    say(r==[True,True,True],'Knocked down on a one-pixel lip: gets up again',r)
    # a shaft with sheer walls and water in it
    r=js(g,BT+"""S.ctl=S.ctl||{};S.ctl[S.team]='c';const X=Math.round(t.x),T=S.turnN;let i=0;for(let y=sump-90;y<H;y++)for(let x=X-60;x<=X+60;x++)solid[y*W+x]=Math.abs(x-X)<22&&y<sump+WADE-2?0:1;
      Object.assign(t,{x:X,y:sump+6,vx:0,vy:0});enterWater(t);const w=!!t.wet;while(S.phase==='aim'&&S.turnN===T&&i++<60*44)simStep([0,0,0,0,[]]);return JSON.stringify([w,i/60|0,t.hp>0])""")
    say(r[0] and r[1]<32,'A CPU swimmer with no way out still takes its turn',r)
    # ---- ChatGPT's playtest of GV 216 (26 Dec)
    ST="Object.assign(GT_DEV,{tpl:null,oath:'marksman',seed:3,fight:'%s'});gtStartTest('climb',2);{let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]])}$('#gtIntro').hidden=true;const flat=()=>{let b=[1e9,0];for(let x=120;x<W-220;x+=6){let a=1e9,c=-1e9;for(let i=-20;i<=110;i+=5){const s=surf(x+i);a=Math.min(a,s);c=Math.max(c,s)}if(c<sump-40&&c-a<b[0])b=[c-a,x]}return b[1]},put=(t,x)=>{t.x=x;t.y=surf(x);t.vx=t.vy=0;t.air=t.skid=t.wet=t.knocked=false;t.down=0},F=troopers.filter(o=>o.team===GT.foe&&o.alive),x=flat();"
    for k,who in(('hunt','F.find(o=>o.prior)'),('boss','F.find(o=>o.boss)'),('purge','F[0]')):
        for both in(0,1):
            r=js(g,ST%k+"const t=S.active,v=%s,both=%d;if('%s'==='purge'){F.forEach(o=>{if(o!==v)o.alive=false});GT.pend=[]}"%(who,both,k)+"""
              crates.length=0;put(t,x);put(v,x+80);v.hp=3;v.gin=1;t.face=1;t.aim=0;selectWeapon('rail');S.armed=true;S.timer=TURN_SECS;tryFire();if(both){v.hp=0;for(const o of troopers)if(o.team===GT.me)o.hp=0}
              let i=0;while(S.phase!=='over'&&i++<4000)simStep([0,0,0,0,[]]);const won=GT.roster.length>0;$('#end').hidden=true;GT.lift=null;return JSON.stringify([i<1500,won])""")
            say(r==[True,not both],k+(': everybody dies on the last shot, and it is still a loss' if both else ': the killing Lancet shot ends the fight with shots to spare'),r)
    r=js(g,ST%'purge'+"""const[p,q]=F;F.slice(2).forEach(o=>o.alive=false);[p,q].forEach((o,i)=>{o.gk='peon';o.gin=1;o.hp=50;put(o,x+i*60)});const M_=troopers.filter(o=>o.team===GT.me),t=M_[0];M_.forEach((o,i)=>{o.alive=i===0});put(t,x+(x>W/2?-300:300));
      S.phase='event';S.events=[];const M=gtNavBuild();gtNavFrom(M,true);const mk=(p,e)=>Object.assign({p,target:t,x0:p.x,y0:p.y,run:GT_RUSH.seconds,d0:300,dist:300,climb:null,wall:false},e);
      S.ev={k:'rush',M,t:0,at:0,i:0,st:'move',focus:p,wave:[mk(p,{}),mk(q,{leap:{x0:q.x,y0:q.y,x1:q.x+40,y1:q.y,u:0,dur:.6}})]};t.hp=0;let e=0;for(let i=0;i<1200&&S.phase!=='over';i++)try{simStep([0,0,0,0,[]])}catch(_){e++}$('#end').hidden=true;return JSON.stringify([e,S.phase])""")
    say(r==[0,'over'],'The last trooper dies mid-rush: no frozen picture, just the loss',r)
    # ---- 26 Dec: a click on the field threw from the curses on, so girders and Teleports couldn't be put anywhere by mouse or touch
    r=js(g,"""newGame('hot',7,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}const t=S.active,o=[];for(const id of['fab','warp']){S.ammo[S.team][id]=2;selectWeapon(id);simStep([0,0,0,0,[['t',[t.x+40|0,t.y-50|0]]]]);o.push(S.target.x===(t.x+40|0)&&S.target.y===(t.y-50|0))}return JSON.stringify(o)""")
    say(r==[True,True],'A click or a tap puts the girder and the Teleport mark where you point',r)
    # ---- 27 Dec: the keys only ever slid a girder sideways
    r=js(g,"""newGame('hot',7,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}S.ammo[S.team].fab=2;selectWeapon('fab');simStep([0,0,0,0,[]]);const o=[];
      for(const k of['ArrowUp','ArrowLeft']){const a=[S.target.x,S.target.y];dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k,bubbles:true}));for(let i=0;i<12;i++)simStep(localFrame());dispatchEvent(new KeyboardEvent('keyup',{key:k,code:k,bubbles:true}));o.push([S.target.x-a[0]|0,S.target.y-a[1]|0])}return JSON.stringify(o)""")
    say(r[0][1]<-10 and r[0][0]==0 and r[1][0]<-10 and r[1][1]==0,'The arrows move a girder up as well as across',r)
    # somebody swimming who was also down as in the air: the turn waited for them to land, and they drowned waiting
    r=js(g,"""newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<4000)simStep([0,0,0,0,[]])}const t=S.active,X=Math.round(t.x);for(let y=sump-90;y<H;y++)for(let x=X-60;x<=X+60;x++)solid[y*W+x]=Math.abs(x-X)<22&&y<sump+WADE-2?0:1;
      Object.assign(t,{x:X,y:sump+6,vx:0,vy:0});enterWater(t);const w=t.wet;t.air=true;S.phase='end';S.wait=0;const T=S.turnN;let i=0;while(S.turnN===T&&i++<1200)simStep([0,0,0,0,[]]);return JSON.stringify([w,i<400,t.alive])""")
    say(r==[True,True,True],'A swimmer never holds up the end of the turn',r)
    print(g.err[:3]);bad+=bool(g.err)
sys.exit(1 if bad else 0)
