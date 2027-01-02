"""The Gunsmith's six challenge rooms, each one played to the end with the real controls by a bot that knows the trick of it: is it possible, and how long does it take somebody who doesn't miss?
Then how they start (the second meeting, the report), what's kept, and what isn't.   python3 tools/test/range.py [id ...] [-v]"""
import sys,json;from gs import *
ids=[a for a in sys.argv[1:] if a[0]!='-'] or ['lights','rafts','bilge','tide','lamps','orders'];every=len(ids)==6
ok=True
def say(n,v,x=''):
    global ok;ok&=bool(v);print('ok  ' if v else 'FAIL',n,x,flush=True)
JS=r'''
const bits=L=>KBIT.map(k=>L.includes(k)?1:0).reduce((a,v,i)=>a|v<<i,0);window.__st=0;
const V=()=>S.wake,me=()=>troopers[0],over=()=>!V()||V().over||window.__st>60*150;
const st=(h='',n=1,p='')=>{for(let i=0;i<n&&!over();i++){simStep([bits(h.split(' ')),i?0:bits(p.split(' ')),0,0,[]]);window.__st++}};
const goto=(x,lim=900)=>{let was=0,still=0;while(!over()&&Math.abs(me().x-x)>3&&lim-->0){const d=me().x<x?'right':'left';still=Math.abs(me().x-was)<.05?still+1:0;was=me().x;st(d,1,still>3&&!me().air?'jump':'')}st('',2)};
// turn and aim the way a player does: face it, then the angle's set (up and down only ever reach it slower)
const aim=(f,a)=>{me().face=f;me().aim=a;st('',Math.round(10+Math.abs(a)*12))};
const ready=()=>{let n=400;while(!over()&&n-->0&&(S.phase!=='aim'||S.fired&&!S.second||me().air||me().haul||S.hook||me().knocked||me().down>0||me().recover>0))st('')};
const throwAt=p=>{ready();st('fire',1,'fire');let n=200;while(!over()&&S.charging&&S.charge<p&&n-->0)st('fire');st('')};
const settle=()=>{let n=500;while(!over()&&n-->0&&(projs.length||S.hook||me().haul))st('')};
const BOT={
  lights(){const spots=[90,130,170,210,250,420,480,520,560,600,610,720,760,800,840,880,920];let guard=60;
    while(!over()&&guard-->0){const ws=V().w.map(w=>({w,on:w.L.filter(m=>m.on)})).filter(o=>o.on.length);if(!ws.length)break;ws.sort((a,b)=>(b.on.length<b.w.L.length)-(a.on.length<a.w.L.length));const W0=ws[0];
      let best=null;for(const x of spots){let y=surf?me().y:me().y;let Y=559;if(x>=262&&x<=336)continue;const see=W0.on.filter(m=>{const dx=m.x-x,a=Math.atan2(m.y-12-(Y-12),Math.abs(dx)),f=Math.sign(dx);return Math.abs(dx)>20&&los(x+Math.cos(a)*f*13,Y-12+Math.sin(a)*13,m.x,m.y-12)});const sc=see.length*100-Math.abs(x-me().x)*.25;if(see.length&&(!best||sc>best.sc))best={x,see,sc}}
      if(!best)return'no line to '+JSON.stringify(W0.on.map(m=>[m.x,m.y]));goto(best.x);for(const m of best.see){if(over())break;ready();const f=Math.sign(m.x-me().x),a=Math.atan2(m.y-12-(me().y-12),Math.abs(m.x-me().x));aim(f,a);let n=3;while(m.on&&!over()&&n-->0){ready();st('fire',1,'fire');st('',6)}}}},
  rafts(){let g=60;while(!over()&&g-->0){const r=V().r.filter(r=>r.out&&!r.gone).sort((a,b)=>b.x-a.x)[0];if(!r){st('',10);continue}ready();
      let b=null;for(let i=0;i<26;i++)for(let j=0;j<34;j++){const a=-.15-i*.045,p=.3+j*.021,sp=900*p;let x=me().x-Math.cos(a)*13,y=me().y-12+Math.sin(a)*13,vx=-Math.cos(a)*sp,vy=Math.sin(a)*sp,n=0;while(y<sump-14&&n<400&&!isSolid(x,y)){vy+=G/60;vx+=windAcc()/60;x+=vx/60;y+=vy/60;n++}if(y<sump-14)continue;const e=Math.abs(x-(r.x+r.v*(n/60+.5+p*1.1)));if(!b||e<b.e)b={a,p,e}}
      if(!b||b.e>40){st('',20);continue}aim(-1,b.a);throwAt(b.p);settle()}},
  bilge(){let g=30;const spots=[412,430,450,470,488];while(!over()&&g-->0){const c=NS.tpl.cracks.filter(c=>!c.open).sort((a,b)=>b.y1-a.y1)[0];if(!c){st('',5);continue}const cx=(c.x0+c.x1)/2,cy=(c.y0+c.y1)/2;let b=null;const Y=me().y;
      for(const x of spots)for(const f of[-1,1])for(let a=-1.45;a<1.3;a+=.11)for(let p=.15;p<=1;p+=.07){const q=simGrenade({x,y:Y},f,a,p,620);for(let k=1;k<=5;k++)if(q[k]&&q[k].y<sump-4){const e=Math.hypot(q[k].x-cx,q[k].y-cy)+k*3+Math.abs(x-me().x)*.05;if(!b||e<b.e)b={x,f,a,p,k,e}}}
      window.__log=(window.__log||[]);window.__log.push([cx,cy,b&&Math.round(b.e),b&&b.k,Math.round(sump)]);if(!b||b.e>60)return'nothing reaches '+[cx,cy];goto(b.x);S.fuse=b.k;if(S.fuseT)S.fuseT[GT.me]=b.k;aim(b.f,b.a);throwAt(b.p);settle()}},
  tide(){const N=RANGE.tide.solid.filter(s=>s[0]==='nest');let g=60;while(!over()&&g-->0){ready();const y=me().y,n=N.filter(s=>s[2]<y-20).sort((a,b)=>b[2]-a[2])[0];if(!n)break;const mid=(n[1]+n[3])/2;let b=null;const cur=N.find(s=>Math.abs(s[2]-y)<6),X=cur?[cur[1]+14,(cur[1]+cur[3])/2,cur[3]-14]:[60,120,200,260,360,420,500];
      for(const x of X)for(const f of[-1,1])for(let a=-1.45;a<-.3;a+=.05)for(let p=.3;p<=1;p+=.05){const q=simShell({x,y},f,a,p,640,false);if(q&&Math.abs(q.y-n[2])<8&&q.x>n[1]+4&&q.x<n[3]-4){const e=Math.abs(x-me().x)+Math.abs(q.x-mid)*.6;if(!b||e<b.e)b={x,f,a,p,e}}}
      window.__log=(window.__log||[]);window.__log.push([Math.round(y),n[2],b&&Math.round(b.e),Math.round(sump)]);if(!b)return'no throw up to '+n[2];goto(b.x);aim(b.f,b.a);throwAt(b.p);let k=300;while(!over()&&k-->0&&(S.hook||me().haul))st(me().haul?'up':'')}},
  lamps(){const L=V().l,order=[7,1,2,3,4,5,6];for(const i of order){const l=L[i];let g=500;while(!over()&&!l.on&&g-->0){ready();if(S.weapon[GT.me]!=='jet'){st('');continue}let lim=300;st('fire',1,'fire');while(!over()&&S.jet&&!l.on&&lim-->0){const t=me(),dx=l.x-t.x,up=Math.abs(dx)>46?Math.min(l.y-46,t.y+ (isSolid(t.x+Math.sign(dx)*26,t.y-6)?-60:0)):l.y-8;const h=[];if(Math.abs(dx+t.vx*-.12)>6)h.push(dx>0?'right':'left');if(t.y+t.vy*.16>up)h.push('fire');st(h.join(' '))}let w=200;while(!over()&&w-->0&&(me().air||S.jet)){const d=l.x-me().x;st(Math.abs(d)>8?(d>0?'right':'left'):'')}window.__log=(window.__log||[]);window.__log.push([i,l.on,Math.round(me().x),Math.round(me().y),+V().f.toFixed(1)])}}},
  orders(){const go=(tx,ty)=>{let b=null;for(let a=-1.3;a<.5;a+=.04)for(let p=.15;p<=1;p+=.03){const f=tx<me().x?-1:1,q=simShell(me(),f,a,p,WP.bell.speed,!!WP.bell.wind);if(q){const e=Math.hypot(q.x-tx,q.y-ty);if(!b||e<b.e)b={f,a,p,e}}}aim(b.f,b.a);throwAt(b.p);settle();st('',150)};
    go(295,466);go(712,436);const o=troopers.find(o=>o.risen&&o.alive);if(o)go(o.x+(o.x<500?22:-22),o.y-2);st('',200)}};
window.__bot=id=>{const e=BOT[id]();st('',10);const v=S.wake;return JSON.stringify({won:!!(v&&v.won),why:v&&v.why||e||'',clk:v&&+v.clk.toFixed(1),done:v&&v.done,all:v&&v.all,val:v&&v.val,log:window.__log})};1'''
with G(1366,768,hash='#test') as g:
    ev=g.ev;ev(JS)
    def start(id):g.p.evaluate("id=>new Promise(r=>{window.__ev('rangeStart')(id).then(()=>r(1))})",id)
    for id in ids:
        start(id);ev("rangeCard('');window.__log=null;window.__st=0;1");r=json.loads(ev(f"__bot('{id}')"))
        say(f'{id}: it can be done',r['won'],{k:v for k,v in r.items() if k!='log' or '-v' in sys.argv or not r['won']})
    if every:
        # how they start: on a climb somebody drowns, and the Gunsmith's read about it by the time you're home
        ev("localStorage.setItem('gs2-run',JSON.stringify({runs:3,best:2,wins:0,met:1,tot:{foes:9},smith:{met:1}}));1")
        ev("quitToTitle();1");ev("gtStart(true);GT.test=false;gtFloor();1");ev("simStep([0,0,0,0,[]]);statKill(troopers.filter(t=>t.team===GT.me)[2],true);1");say('a drowning goes in the report',ev("JSON.stringify(relRec().rep.c)")=='{"water":1}',ev("JSON.stringify(relRec().rep)"))
        say('and it knows who did it',ev("(()=>{const m=troopers.filter(t=>t.team===GT.me),f=troopers.find(t=>t.team!==GT.me),out=[],A=S.active,K=f.gk,hit=(a,fn)=>{S.active=a;m[0].hp=90;delete m[0].how;fn();out.push(m[0].how)};hit(f,()=>{f.gk='acolyte';hurt(m[0],9)});hit(f,()=>{f.gk='peon';hurt(m[0],9)});hit(m[1],()=>hurt(m[0],9));hit(f,()=>{m[0].litBy=troopers.indexOf(m[1]);slowly('fire',()=>hurt(m[0],9))});hit(m[1],()=>{m[0].litBy=troopers.indexOf(f);slowly('fire',()=>hurt(m[0],9))});f.gk=K;S.active=A;return out.join()})()")=='shot,close,own,burn,fire')
        ev("quitToTitle();1");g.p.evaluate("()=>new Promise(r=>{window.__ev('arkLoad()').then(()=>r(1))})");ev("arkMode('save');arkOpen('smith');1");g.p.wait_for_timeout(500);before=ev("(()=>{const o=relRec();return JSON.stringify([o.tot,o.feats,o.guns,o.runs,o.graves])})()")
        say('the rooms are shut until he says so',not ev("rangeOpen()"));ev("arkSmith();1");B="[...document.querySelectorAll('#gunM .rgo')]";T="document.querySelector('#gunM').textContent"
        say('nothing but him to start with',ev(B+".length===1&&!document.querySelector('#gunM .rgl')"));ev(B+"[0].click();1");g.p.wait_for_timeout(50);say('he saw the report',ev("RGSAY()[1]")=='Saw your report. Drowned.')
        ev(B+"[0].click();1");g.p.wait_for_timeout(30);ev(B+"[0].click();1");say('then he shows you',ev(B+"[0].textContent")=='Show me');ev(B+"[0].click();1")
        say('six of them, and his pick first',ev("[...document.querySelectorAll('#gunM .rgq')].map(q=>q.dataset.id).join()").startswith('tide,') and ev("document.querySelectorAll('#gunM .rgq').length")==6,ev("document.querySelector('#gunM .rgq').textContent"))
        ev("document.querySelector('#gunM .rgq[data-id=orders]').click();1");g.p.wait_for_timeout(1500);say('one tap and you\'re in',ev("rangeLive()&&S.wake.tr.id==='orders'&&!$('#rgC').hidden&&$('#gunM').hidden"))
        x0=ev('troopers[0].x');ev("for(let i=0;i<60;i++)simStep([2,0,0,0,[]]);1");say('nothing moves until you start',ev('troopers[0].x')==x0 and ev('S.wake.clk')==0);ev("$('#rgC .go').click();1");ev("for(let i=0;i<20;i++)simStep([2,0,0,0,[]]);1");say('then it does',ev('troopers[0].x')>x0)
        ev("troopers.forEach(o=>{if(o.risen)o.alive=false});S.wake.shots=3;S.wake.left=0;S.ammo[GT.me].bell=0;for(let i=0;i<5;i++)simStep([0,0,0,0,[]]);1");g.p.wait_for_timeout(1300);say('a card at the end',ev("!$('#rgC').hidden&&$('#rgC').textContent"),ev("$('#rgC').textContent"));b0=ev("rangeBest('orders')")
        g.p.keyboard.press('r');g.p.wait_for_timeout(900);say('R goes again, with no card first',ev("rangeLive()&&S.wake.clk===0&&$('#rgC').hidden"))
        ev("S.wake.go=true;S.wake.left=0;S.ammo[GT.me].bell=0;for(let i=0;i<120;i++)simStep([0,0,0,0,[]]);1");g.p.wait_for_timeout(1300);say('losing keeps your best',ev("S.wake.won===false") and ev("rangeBest('orders')")==b0 and ev("$('#rgC h2').textContent")=='Out of bells',ev("$('#rgC').textContent"))
        ev("[...document.querySelectorAll('#rgC button')].pop().click();1");g.p.wait_for_timeout(700);say('back to him',ev("!S.wake&&S.ark&&!$('#gunM').hidden&&!document.body.classList.contains('ranging')"))
        say('and no turn to talk about',ev("getComputedStyle($('#uiContext')).display")=='none')
        say('with your best on the wall',ev("document.querySelector('#gunM .rgq[data-id=orders] small').textContent")==ev(f"rangeNum(RANGE.orders,{b0})"),b0)
        say('and nothing in there counted toward anything else',ev("(()=>{const o=relRec();return JSON.stringify([o.tot,o.feats,o.guns,o.runs,o.graves])})()")==before)
        # in the water, in the two where that's the end of it
        start('tide');ev("rangeCard('');S.wake.go=true;sump=1300;for(let i=0;i<200;i++)simStep([0,0,0,0,[]]);1");say('drowned is drowned',ev("S.wake.why")=='Drowned',ev("S.wake.why"));ev("quitToTitle();1")
    say('no errors',not g.err,g.err[:3])
print('ALL OK' if ok else 'SOMETHING FAILED');sys.exit(not ok)
