"""The Deluge can't strand you: slabs grow back, crates on the way, girders work, nobody goes in empty-handed. python3 tools/test/deluge.py [index.html] [picture.png]"""
import sys,json
from gs import G
game=sys.argv[1] if len(sys.argv)>1 else 'index.html';bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('PASS' if c else 'FAIL',n,x)
START="(s=>{Object.assign(GT_DEV,{tpl:null,oath:null,seed:s,fight:'escape'});gtStartTest('',2);let i=0;while(!(S.esc&&S.phase==='aim')&&i++<6000)simStep([0,0,0,0,[]]);gtIntroOut();GT_DEV.fight=null})(%d)"
with G(w=900,h=700,hash='#mono',dpr=1,game=game) as g:
    g.frames(2);g.p.wait_for_timeout(400);n=[];cr=[];bl=[]
    for s in range(1,9):
        g.ev(START%s);r=json.loads(g.ev("JSON.stringify([crates.length,NS.tpl.crumb.length,crates.filter(c=>!isSolid(c.x,c.y+1)||isSolid(c.x,c.y-6)).length,NS.tpl.rooms.map(r=>r.kind).join()])"));n.append(r[0]);cr.append(r[1]);bl.append(r[2])
        if r[1] and 'pick' not in dir():pick=s
    ok('three to six crates a tower, all on something, none in stone',min(n)>=3 and max(n)<=6 and not sum(bl),[n,bl]);g.ev(START%pick)
    r=json.loads(g.ev("""(()=>{const t=escMe(),c=NS.tpl.crumb[0],st=n=>{for(let i=0;i<n;i++)simStep([0,0,0,0,[]])},cnt=()=>{let k=0;for(let x=c.x0;x<c.x1;x++)for(let y=c.y;y<c.y+c.h;y++)k+=isSolid(x,y)?1:0;return k},o=[cnt()];S.esc.hold=true;S.esc.go=false;
      const px=()=>{const d=tctx.getImageData(c.x0,c.y,c.x1-c.x0,c.h).data;let a=0;for(let i=0;i<d.length;i++)a=(a*31+d[i])|0;return a},p0=px();const put=(x,y)=>{t.x=x;t.y=y;t.vx=t.vy=0;t.air=false};put((c.x0+c.x1)/2,c.y-1);st(3);o.push(c.t>0);const sx=t.x;st(60);o.push(cnt());
      put((c.x0+c.x1)/2,c.y+6);t.air=true;const hold=()=>{for(let i=0;i<360;i++){t.x=sx;t.y=c.y+8;t.vy=0;simStep([0,0,0,0,[]])}};hold();o.push(cnt());put(NS.tpl.start[0],NS.tpl.start[1]);st(20);o.push(cnt(),px()===p0);
      carve((c.x0+c.x1)/2,c.y+4,70,true,true);st(40);o.push(cnt());st(300);o.push(cnt());return JSON.stringify(o)})()"""))
    ok('a slab cracks when you step on it, then falls',r[1] and r[2]==0,r[:3]);ok('it waits while someone is in the way',r[3]==0,r[3]);ok('then grows back exactly as it was',r[4]==r[0] and r[5],r[4:6]);ok('one you blow up grows back too',r[6]<r[0]*.5 and r[7]==r[0],r[6:])
    r=json.loads(g.ev("""(()=>{const t=escMe(),A=S.ammo[t.team],c=crates[0],b=[A.grapnel,A.fab,A.jet];t.x=c.x;t.y=c.y;t.air=false;const k=crates.length;for(let i=0;i<10;i++)simStep([0,0,0,0,[]]);return JSON.stringify([b,[A.grapnel,A.fab,A.jet],k-crates.length,S.paused,!$('#gtPick').hidden])})()"""))
    ok('a crate is taken on the run, no card',r[2]==1 and r[1][0]==r[0][0]+2 and not r[3] and not r[4],r)
    r=json.loads(g.ev("""(()=>{const t=escMe(),A=S.ammo[t.team];A.fab=2;selectWeapon('fab');const w=curW().id;S.target={x:t.x+(t.x<W/2?80:-80),y:t.y-40};const v=fabValid(),n=builds.length;tryFire();for(let i=0;i<120;i++)simStep([0,0,0,0,[]]);return JSON.stringify([w,v,n,girders.length,builds.length,A.fab,S.phase])})()"""))
    ok('girders can be put up in there',r[0]=='fab' and r[1] and r[5]==1 and r[6]=='aim' and r[3]+r[4]>=1,r)
    r=json.loads(g.ev("""(()=>{const t=escMe(),A=S.ammo[t.team];A.grapnel=0;A.cutter=0;A.jet=0;escDown();let i=0;while(S.esc&&S.esc.drown&&i++<600)simStep([0,0,0,0,[]]);return JSON.stringify([S.esc&&S.esc.i,A.grapnel,A.cutter])})()"""))
    ok('the next one in has a grapnel and a cutter',r==[1,1,1],r);print(g.err[:2]);bad+=len(g.err)
    # the windows (27 Dec): the only glass a Deluge pays
    w=[]
    for s in range(1,13):
        g.ev(START%s);w.append(json.loads(g.ev("JSON.stringify([NS.tpl.glass.length,new Set(NS.tpl.glass.map(o=>o.c)).size,NS.tpl.glass.filter(o=>{for(let y=o.y;y<o.y+o.h;y+=3)for(let x=o.x+1;x<o.x+o.w;x+=3)if(!isSolid(x,y))return true;return false}).length])")))
    ok('three or four windows a tower, each its own colour, all set in whole wall',all(3<=a<=4 and a==b and not c for a,b,c in w),w)
    SHOT='''(()=>{GT.broke={};GT.glass=0;GT.heap={};const D=DELUGE.win,res=[];for(const o of NS.tpl.glass){const fx=o.x<W/2?o.x+D.w+2:o.x-3,cy=o.y+D.h/2;let b=null,bd=1e9;for(let x=48;x<W-48;x+=4)for(let y=o.y-220;y<o.y+260;y+=2)if(isSolid(x,y+1)&&bodyClear(x,y)){const d=Math.hypot(x-fx,y-14-cy);if(d>50&&d<bd){let c=1;for(let i=0;i<d;i++)for(const q of[-2,0,2])if(isSolid(x+(fx-x)*i/d,y-14+q+(cy-y+14)*i/d)){c=0;break}if(c){bd=d;b=[x,y]}}}
      if(!b){res.push('unseen');continue}const t=escMe();S.esc.hold=true;S.esc.go=false;t.x=b[0];t.y=b[1];t.air=false;t.vx=t.vy=0;const w=%s;const sx=t.x,sy=t.y-14,a=Math.atan2(cy-sy,fx-sx);if(w==='rail')railShot(t,sx,sy,Math.cos(a),Math.sin(a));else if(w==='scatter')scatterShot(t,sx,sy,Math.cos(a),Math.sin(a));else lasShot(t,sx,sy,Math.cos(a),Math.sin(a));res.push(o.open)}
      const n=NS.tpl.glass.filter(o=>o.open).length,held=GT.broke;escOver(true);return JSON.stringify([res,n,held,GT.glass,GT.heap,GT.paid])})()'''
    for s,w in ((2,'rail'),(5,'scatter'),(9,'las')):
        g.ev(START%s);r=json.loads(g.ev(SHOT%json.dumps(w)));ok(f'{w}: every window can be seen from a ledge and broken from there, and the glass comes home',all(x is True for x in r[0]) and r[1]>=3 and r[3]==r[1]*3==r[5] and len(r[4])==r[1],r)
    g.ev(START%4);r=json.loads(g.ev("(()=>{GT.broke={};GT.glass=0;S.ammo[GT.me];escOver(true);return JSON.stringify([GT.glass,GT.paid])})()"));ok('break none and it pays none',r==[0,0],r);print(g.err[:2])
    # everywhere else: a cutter every turn; the wheel stops the clock
    r=json.loads(g.ev("""(()=>{newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));const o=[],go=()=>{let n=0;while(S.phase!=='aim'&&n++<6000)simStep([0,0,0,0,[]])};go();S.ammo[0].cutter=0;S.ammo[1].cutter=0;S.ammo[0].grapnel=0;for(let k=0;k<3;k++){S.phase='end';S.wait=.1;for(let i=0;i<30;i++)simStep([0,0,0,0,[]]);go();o.push(S.ammo[S.team].cutter)}return JSON.stringify([o,S.ammo[0].grapnel])})()"""))
    ok('every squad starts its turn with a cutter, whatever it has used',r==[[1,1,1],0],r)
    if len(sys.argv)>2:
        g.ev(START%pick);g.ev("(()=>{const c=NS.tpl.crumb[1];c.t=-2;c.back=1.4;shaftCut(...(q=>[q[0],q[1],q[0]+q[2],q[1]+q[3]])(CRB(c)));const t=escMe(),k=crates.reduce((a,b)=>Math.abs(b.y-c.y)<Math.abs(a.y-c.y)?b:a);t.x=k.x-30;t.y=k.y;S.esc.hold=true;cam.y=c.y-300})()");g.frames(3);g.shot(sys.argv[2])
with G(w=390,h=844,phone=True,hash='#mono',dpr=1,game=game) as g:
    g.frames(2);g.p.wait_for_timeout(300);g.ev("newGame('hot',35,Object.assign(mkCfg('hot',[0,1]),{mode:'hot',map:'open'}));{let n=0;while(S.phase!=='aim'&&n++<6000)simStep([0,0,0,0,[]])}");g.frames(2)
    r=json.loads(g.ev("""(()=>{S.armed=true;const b=$('#bArs').getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,st=n=>{for(let i=0;i<n;i++)simStep(localFrame())};st(60);const a=S.timer;roseOpen(x,y);LH.add('right');const px=S.active.x;st(240);const c=S.timer,mv=Math.abs(S.active.x-px);LH.delete('right');roseClose(false);st(60);return JSON.stringify([a,c,S.timer,mv])})()"""))
    ok('the clock stops while the wheel is open, and so do your feet',r[0]-r[1]<.05 and .9<r[1]-r[2]<1.1 and r[3]==0,r);print(g.err[:2]);bad+=len(g.err)
sys.exit(bad>0)
