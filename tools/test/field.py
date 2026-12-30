"""The Minefield (30 Dec 2026, a rough test): thirty fields. Every single and every pair can be hopped, the arches can be got over, the shallows are shallow, tripping one hurts, you can climb
out, reaching the far bank wins, and losing everybody loses."""
import sys,json
from gs import *
P=r"""window.ST=(s)=>{GT_DEV.seed=s;GT_DEV.fight='field';GT_DEV.oath='pyre';gtStartTest('none',2);GT_DEV.fight=null;$('#gtIntro').hidden=true;let n=0;while(S.phase!=='aim'&&n++<900)simStep([0,0,0,0,[]])};
window.PUT=(x)=>{const t=S.active;let y=sump-120;while(y<sump&&!isSolid(x,y+1))y++;Object.assign(t,{x,y,vx:0,vy:0,air:false,wet:false,face:1,crouch:0,recover:0,hp:100,knocked:false,skid:false,down:0,fy:undefined});return t};
window.HOP=(x)=>{const t=PUT(x);S.timer=45;launchJump(t);let n=0;while((t.air||n<3)&&n++<300){simStep([0,0,0,0,[]]);if(mines.some(m=>m.trig>=0))return['trip',t.x|0]}return[t.wet||!t.alive?'wet':'ok',t.x|0]};
window.RS=()=>{for(const m of mines)m.trig=-1};1"""
bad=0
def say(ok,t,x=''):
    global bad;bad+=not ok;print('PASS' if ok else 'FAIL',t,x)
with G(w=700,h=400) as g:
    g.p.wait_for_timeout(500);g.ev(P);J=lambda c:json.loads(g.ev(c));F=lambda c:J('JSON.stringify((()=>{'+c+'})())')
    r=J("""JSON.stringify((()=>{let deep0=0,deep1=0,n=0,few=0,P={},hop=0,sing=0,pr=0,prn=0;for(let s=1;s<=30;s++){ST(s);if(mines.length<9)few++;const F=NS.field;for(let x=F.x0+10;x<F.x1-10;x+=4){n++;if(!floorBelow(x))deep0++}
      const M=mines.filter(m=>m.y>sump-50).map(m=>m.x).sort((a,b)=>a-b),C=[];for(const x of M){const c=C[C.length-1];if(c&&x-c[c.length-1]<60)c.push(x);else C.push([x])}
      for(const c of C){if(c.length>2||c.length===2&&c[1]-c[0]>30)continue;let ok=0;for(let x=c[0]-80;x<c[0]-19;x+=2){for(const m of mines)m.trig=-1;const h=HOP(x);if(h[0]==='ok'&&h[1]>c[c.length-1])ok++}if(c.length===1){sing++;if(ok)hop++}else{prn++;if(ok)pr++}}
      ST(s);for(const x of mines.map(m=>m.x)){const m=mines.find(q=>q.x===x);if(m)explode(m.x,m.y-2,40,48);for(let i=0;i<60;i++)simStep([0,0,0,0,[]])}for(let x=F.x0+10;x<F.x1-10;x+=4)if(!floorBelow(x))deep1++}
      return{columns:n,deepBefore:deep0,deepAfterAllBlown:deep1,fewMines:few,singles:hop+'/'+sing,pairs:pr+'/'+prn}})())""")
    say(r['singles'].split('/')[0]==r['singles'].split('/')[1],'every mine on its own can be hopped',r['singles']);say(r['pairs'].split('/')[0]==r['pairs'].split('/')[1],'and every pair',r['pairs']);say(r['deepBefore']==0,'the water is shallow all the way over',r)
    r=J("""JSON.stringify([3,17,42,91,5,6,7,8].map(s=>{ST(s);mines=[];const F=NS.field;let a=null,b=null;for(let x=F.x0+20;x<F.x1-20;x++){let y=sump-90;while(y<sump-60&&!isSolid(x,y))y++;const hi=y<sump-60;if(hi&&a===null)a=x;if(hi)b=x}
      const up=(x)=>{const t=PUT(x);launchJump(t);let n=0;while((t.air||n<3)&&n++<300)simStep([0,0,0,0,[]]);return t.y<sump-60};let ok=0;for(let x=a-80;x<a-4;x+=2)if(up(x))ok++;
      // over the gap in the middle
      let g0=null,g1=null;for(let x=a;x<b;x++){let y=sump-90;while(y<sump-60&&!isSolid(x,y))y++;if(y>=sump-60){if(g0===null)g0=x;g1=x}}let over=0;for(let x=g0-50;x<g0-2;x+=2){const t=PUT(x);let y=sump-90;while(!isSolid(x,y+1))y++;t.y=y;launchJump(t);let n=0;while((t.air||n<3)&&n++<300)simStep([0,0,0,0,[]]);if(t.y<sump-60&&t.x>g1)over++}
      return[NS.field.pieces.indexOf('arch')>=0,b-a,'ways up',ok,'gap',g1-g0,'ways over',over]}))""");say(all(x[3]>5 and x[7]>5 for x in r),'up on to the arch, and over the gap in it',[[x[3],x[7]] for x in r])
    r=F("ST(3);const t=PUT(mines[0].x-30);let n=0;while(mines[0].trig<0&&n++<200){walk(t,1,1/60,1);simStep([0,0,0,0,[]])}for(let i=0;i<200;i++){if(!t.air&&i<50)walk(t,-1,1/60,1);simStep([0,0,0,0,[]])}return[t.hp,t.alive]");say(40<r[0]<95 and r[1],'trip one and run: it still hurts',r)
    r=F("ST(17);mines=[];const x=(NS.field.x0+NS.field.x1)/2|0;explode(x,sump-26,46,45);const t=S.active;t.x=x;t.y=sump-20;t.air=true;t.vx=0;t.vy=50;t.hp=100;for(let i=0;i<60;i++)simStep([0,0,0,0,[]]);const w=t.wet;let n=0;while(t.wet&&n++<900){swim(t,1,1/60);simStep([0,0,0,0,[]])}return[w,t.alive,t.hp,n]");say(r[0] and r[1] and r[3]<900,'fall in, and climb out',r)
    r=F("ST(3);PUT(NS.field.goal+20);S.moved=true;let n=0;while(S.phase!=='over'&&n++<2000)simStep([0,0,0,0,[]]);return[S.phase,troopers.filter(t=>t.alive).length]");say(r==['over',4],'one across wins it',r)
    r=F("ST(3);for(let k=0;k<4;k++)for(const t of troopers)if(t.alive){t.hp=1;hurt(t,99);sinkDrown(t,'x')}let n=0;while(S.phase!=='over'&&n++<5000)simStep([0,0,0,0,[]]);return[S.phase,troopers.filter(t=>t.alive).length]");say(r==['over',0],'nobody left loses it',r)
    say(not g.err,'no errors',g.err[:3])
print('all good' if not bad else f'{bad} FAILED');sys.exit(bool(bad))
