"""The Risen: the Pavise's door, the Thurifer's censer, arrivals. Run from the repository root:
python3 tools/test/risen.py
Everything is set up on a flat floor, so the numbers are the rules' own."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from gs import G

SETUP = r"""
window.EV=[];window.roseWas=typeof roseEvent==='function'?roseEvent:null;
window.stage=(kinds,fx=600)=>{Object.assign(GT_DEV,{tpl:'bridge',seed:41000,fight:null});gtStartTest('exec',1);let i=0;while(S.phase!=='aim'&&i++<2000)simStep([0,0,0,0,[]]);
  __G.testClear();for(let q=535;q>=355;q-=30)__G.testFlat(30,W-30,q);const me=S.active;for(const t of troopers)if(t!==me)t.alive=false;GT.pend=[];GT.shimmer=false;fires=[];projs=[];crates=[];barrels=[];mines=[];
  Object.assign(me,{x:300,y:354,face:1,aim:0,vx:0,vy:0,air:false,hp:100});
  const L=kinds.map((k,i)=>{gtMakeFoe(k,true);const o=GT.pend.pop();Object.assign(o,{x:fx+i*26,y:354,face:-1,gin:1});troopers.push(o);return o});GT.mods={mortar:[],frag:[],rail:[]};GT.docs=[];GT.oath=null;return[me,...L]};
window.go=n=>{for(let i=0;i<n;i++)simStep([0,0,0,0,[]])};
window.settle=()=>{let i=0;S.phase='resolve';S.fired=true;while(i++<900&&(!settled()||troopers.some(t=>t.alive&&t.hp<=0)))simStep([0,0,0,0,[]]);return i};
window.ok=(v,m)=>{if(!v)throw Error(m)};
window.shell=(me,x,y,w='mortar')=>{S.phase='resolve';S.fired=true;detonate({w:WP[w],x,y,owner:me,vx:0,vy:0,age:0})};
"""

CASES = {
 'direct fire on the door does no damage; from behind it hurts': r"""
   let[me,p]=stage(['pavise']);const x0=p.x;
   railShot(me,340,340,1,0);ok(p.hp===60&&p.sh===1,'a Lancet cracks the door once, and nothing gets through '+[p.hp,p.sh]);
   for(let i=0;i<60;i++)simStep([0,0,0,0,[]]);scatterShot(me,p.x-40,340,1,0);ok(p.hp===60,'Last Rites '+p.hp);
   lasShot(me,340,340,1,0);ok(p.hp===60,'Vesper '+p.hp);ok(p.x>x0&&p.x-x0<16,'tiny shove '+(p.x-x0));
   p.face=1;railShot(me,340,340,1,0);ok(p.hp<=38,'from behind '+p.hp)""",
 'the Litany and the Dirge crack it once a burst at most': r"""
   let[me,p]=stage(['pavise'],420);me.x=380;me.aim=0;for(let i=0;i<14;i++){boltRound(me)}ok(p.hp===60&&p.sh<=1,'Litany '+[p.hp,p.sh])""",
 'a blast in front does about 40%, three hard ones break the door': r"""
   let[me,p]=stage(['pavise']);window.EV=[];const x=p.x;shell(me,p.x-10,353);const front=60-p.hp;ok(p.sh===1&&front>=13&&front<=20,'front '+front);settle();
   ok(p.alive&&Math.abs(p.x-x)<60,'braced '+(p.x-x));p.hp=60;go(60);shell(me,p.x-10,p.y-1);settle();ok(p.sh===2,'two cracks '+[p.sh,p.down,p.stag]);p.hp=60;go(60);shell(me,p.x-10,p.y-1);settle();ok(p.sh===3,'broken');p.hp=60;
   p.vx=p.vy=0;p.knocked=false;railShot(me,p.x-12,p.y-14,1,0);ok(p.hp<60,'no door, no cover '+p.hp)""",
 'over the top, behind, thrown or Staggered: meat': r"""
   let[me,p]=stage(['pavise']);shell(me,p.x-2,p.y-31);const top=60-p.hp;ok(top>=35,'on its head '+top);
   [me,p]=stage(['pavise']);shell(me,p.x+10,353);ok(60-p.hp>=35,'behind '+(60-p.hp));
   [me,p]=stage(['pavise']);p.air=true;p.knocked=true;railShot(me,340,340,1,0);ok(p.hp<60,'in the air');
   [me,p]=stage(['pavise']);p.stag=true;railShot(me,340,340,1,0);ok(p.hp<60,'Staggered')""",
 'Piercing goes through the door': r"""
   let[me,p]=stage(['pavise','peon']);GT.mods.rail=[{id:'pierce',tier:0}];railShot(me,340,340,1,0);ok(p.hp<60&&p.sh===1,'pierced '+[p.hp,p.sh])""",
 'the censer: one burst each, a chain ends, water puts it out': r"""
   let[me,a,b,c,p]=stage(['thurifer','thurifer','thurifer','peon']);let n=0;const e0=explode;explode=function(x,y,r,...q){if(r===RISEN.thurifer.r)n++;return e0(x,y,r,...q)};
   try{b.hp=c.hp=12;b.x=a.x+8;c.x=a.x+16;p.x=a.x+30;hurt(a,99);settle();ok(!a.alive&&!b.alive&&!c.alive&&n===3,'chain '+[a.alive,b.alive,c.alive,n]);ok(p.hp<40,'the Peon caught it '+p.hp);
     [me,a,p]=stage(['thurifer','peon']);n=0;a.y=sump-1;a.x=20;__G.testClear();__G.testFlat(200,W-30,355);a.air=true;let i=0;while(a.alive&&i++<400)simStep([0,0,0,0,[]]);S.phase='resolve';for(let k=0;k<80;k++)simStep([0,0,0,0,[]]);ok(!a.alive&&n===0,'drowned, no burst '+[a.alive,n])}finally{explode=e0}""",
 'the rush: it squares up, shoves hard, and a Thurifer that arrives goes off': r"""
   let[me,p]=stage(['pavise'],440);me.x=400;p.face=1;S.phase='end';let i=0;const hx=me.x;while(!(S.ev&&S.ev.k==='rush')&&i++<900)simStep([0,0,0,0,[]]);simStep([0,0,0,0,[]]);ok(p.face===-1,'faces you');
   while(S.ev&&S.ev.k==='rush'&&i++<2000)simStep([0,0,0,0,[]]);ok(me.hp<=90&&hx-me.x>70,'shoved '+[me.hp,hx-me.x]);
   [me,p]=stage(['thurifer'],480);me.x=400;S.phase='end';i=0;while(!(S.phase==='aim'&&S.team===GT.me)&&S.phase!=='over'&&i++<3000)simStep([0,0,0,0,[]]);ok(!p.alive&&me.hp<=80,'it arrived '+[p.alive,me.hp])""",
 'Peons keep behind the door until they are close': r"""
   let[me,v,a,b]=stage(['pavise','peon','peon'],700);S.phase='end';let i=0;while(!(S.ev&&S.ev.k==='rush')&&i++<900)simStep([0,0,0,0,[]]);let bad=0;while(S.ev&&S.ev.k==='rush'&&S.ev.st==='move'&&i++<2000){simStep([0,0,0,0,[]]);if(a.x<v.x||b.x<v.x)bad++}ok(!bad&&v.x<680,'tucked '+[bad,v.x|0,a.x|0,b.x|0])""",
}

def main():
    fails = 0
    with G() as g:
        g.frames(1)
        g.ev(SETUP)
        for name, code in CASES.items():
            r = g.ev("(()=>{try{%s;return 'ok'}catch(e){return e.message+' @'+(e.stack||'').split('\\n')[1]}})()" % code)
            print('PASS' if r == 'ok' else 'FAIL', name, '' if r == 'ok' else '· ' + r)
            fails += r != 'ok'
        # same inputs, same result: three phases with every kind on the field, twice
        runs = []
        for _ in range(2):
            runs.append(g.ev("(()=>{const[me]=stage(['pavise','peon','thurifer','peon','thurifer','acolyte'],480);me.hp=900;const H=[];for(let k=0;k<3;k++){S.phase='end';let i=0;do simStep([0,0,0,0,[]]);while(i++<3000&&!(S.phase==='aim'&&S.team===GT.me)&&S.phase!=='over');H.push(i,stateHash())}return H.join()})()"))
        same = runs[0] == runs[1]
        print('PASS' if same else 'FAIL', 'deterministic', runs[0] if same else runs)
        fails += not same
        assert not g.err, g.err
    sys.exit(1 if fails else 0)

main()
