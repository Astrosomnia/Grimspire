"""Nobody can get stuck on the stone hand (31 Dec, Jarred: troopers and the CPU kept getting wedged between two fingers). Every place on it a trooper can come to rest, both ways
round, has to lead back to the ground with nothing but the game's own walk and jump. The CPU only
plans walks, never jumps, so the gaps between the fingers also have to be somewhere it can walk out of.
python3 tools/test/hand.py [index.html]"""
import sys,json
from gs import G
J=r"""window.HANDT=flip=>{newGame('cpu',7);const t=S.active||troopers[0];troopers.forEach(o=>{if(o!==t)o.alive=false});
 const D=COLD.hand,M=colMask('hand'),cx=Math.round(W/2),top=300,fl=top+D.oy-10;solid.fill(0);
 for(let y=0;y<D.h;y++)for(let x=0;x<D.w;x++)if(M.u[y*D.w+(flip?D.w-1-x:x)])solid[(top+y)*W+cx-135+x]=1;
 for(let y=fl;y<H;y++)solid.fill(1,y*W,y*W+W);const sm=sump;sump=H+500;
 const keep=ctrl0=>{t.air=false;t.vx=t.vy=0;t.knocked=t.skid=t.wet=false;t.crouch=t.recover=t.down=0;t.hopOut=0;t.jumped=false;t.fy=undefined;t.clA=0;t.rope=null;t.wire=null;t.alive=true;t.hp=100;t.bounced=false;t.stag=false;t.gtFrost=0};
 const fallen=()=>{for(let i=0;i<400&&(t.air||t.crouch>0);i++)updTrooper(t,STEP,false)};
 const key=()=>Math.round(t.x)+','+Math.round(t.y),pos={},next={},Q=[];
 const see=()=>{const k=key();if(!(k in pos)){pos[k]=[t.x,t.y];Q.push(k)}return k};
 for(let x=cx-134;x<cx+134;x+=2){for(let y=top-30;y<fl;y+=12){if(isSolid(x,y)||isSolid(x,y-18)||isSolid(x-3,y-10)||isSolid(x+3,y-10))continue;keep();t.x=x;t.y=y;t.air=true;fallen();if(!t.air)see()}}
 const out=k=>pos[k][1]>=fl-2;
 while(Q.length){const k=Q.pop();if(out(k))continue;const N=next[k]=new Set();for(const d of[-1,1]){
  keep();[t.x,t.y]=pos[k];t.face=d;for(let i=0;i<8;i++){walk(t,d,STEP,1);if(t.air){fallen();break}}N.add(see());
  keep();[t.x,t.y]=pos[k];t.face=d;jump(t);fallen();N.add(see());
  keep();[t.x,t.y]=pos[k];t.face=d;jump(t);for(let i=0;i<400&&(t.air||t.crouch>0);i++){updTrooper(t,STEP,false);if(t.air&&t.vy>-60)t.face=-d}N.add(see())}}
 const ok=new Set(Object.keys(pos).filter(out));for(let ch=1;ch;){ch=0;for(const k in next)if(!ok.has(k)&&[...next[k]].some(n=>ok.has(n))){ok.add(k);ch=1}}
 const X=k=>Math.round((pos[k][0]-cx)*(flip?-1:1)-15),Y=k=>Math.round(top+D.oy-pos[k][1]),gaps=Object.keys(pos).filter(k=>X(k)>-34&&X(k)<12&&Y(k)>150&&Y(k)<246),shut=gaps.filter(k=>{keep();[t.x,t.y]=pos[k];return walkReach(t).length<2}).map(k=>[X(k),Y(k)]);
 sump=sm;const st=Object.keys(pos).filter(k=>!ok.has(k)).map(k=>[Math.round((pos[k][0]-cx)*(flip?-1:1)-15),Math.round(top+D.oy-pos[k][1])]);
 return JSON.stringify({spots:Object.keys(pos).length,stuck:st,gaps:gaps.length,shut})};1"""
bad=0
with G(w=900,h=500,game=sys.argv[1] if len(sys.argv)>1 else None) as g:
    g.p.wait_for_timeout(400);g.ev(J)
    for f in(0,1):
        r=json.loads(g.ev(f'HANDT({f})'));s=r['stuck'];ok=not s and r['spots']>100;bad+=not ok
        print('PASS' if ok else 'FAIL',['the hand','the hand, turned round'][f],r['spots'],'places to stand,',len(s),'with no way down',sorted(s)[:60])
        c=r['shut'];ok=r['gaps']>5 and len(c)<=r['gaps']*.1;bad+=not ok;print('PASS' if ok else 'FAIL','  the CPU can walk out from between the fingers:',r['gaps'],'places,',len(c),'shut',c[:30])
    if g.err:print('FAIL errors',g.err[:3]);bad+=1
sys.exit(bad>0)
