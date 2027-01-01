"""The Grapnel and the Steeplejack's (31 Dec 2026): the same throws on the same ground, so two builds can be compared.
python3 tools/test/hook.py [index.html ...]   with two files, the first is the old one"""
import json, sys
from gs import G
RUN = open(__file__.replace('hook.py', 'rooms.py')).read().split('RUN = "')[1].split('"\n')[0]
J = """JSON.stringify((()=>{const O=[];for(const[tpl,seed]of[['bridge',11],['climb',12],['open',13],['nave',14],['colossus',15],['room',16],['open',17],['climb',18]]){Object.assign(GT_DEV,{tpl,seed});gtStartTest('',2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);
  const M=troopers.filter(t=>t.team===GT.me&&t.alive),P=M.map(t=>[t.x,t.y,t.face]);for(let m=0;m<2&&m<M.length;m++)for(const far of[0,1])for(const face of[-1,1])for(const deg of[35,50,65,78])for(const pw of[.45,.7,1]){const t=M[m];S.active=t;S.team=GT.me;S.phase='aim';S.moved=true;S.hook=null;t.haul=null;t.rope=null;t.air=t.wet=t.knocked=false;[t.x,t.y]=P[m];t.vx=t.vy=0;t.face=face;t.stj=far;S.ammo[GT.me].grapnel=9;
    const a=deg*Math.PI/180,sp=WP.grapnel.speed*pw*(far?PANEW.steeple.v:1),[hx,hy]=hand(t);S.hook={far,x:hx,y:hy,vx:face*Math.cos(a)*sp,vy:-Math.sin(a)*sp,age:0,owner:t,pv:[],Lc:null,st:'fly'};let n=0;const T0=performance.now();let worst=0;while(S.hook&&n++<1800){const q=performance.now();updHook(1/60);worst=Math.max(worst,performance.now()-q)}
    const got=t.haul?1:0,y0=P[m][1];let up=0;if(got){let k=0;while(t.haul&&k++<900)updHaul(t,1/60);up=Math.round(y0-t.y)}O.push([tpl+m,far,face,deg,pw,got,up,n,+worst.toFixed(1),S.hook?1:0,t.rope?1:0]);t.haul=t.rope=null;texts.length=0}
  M.forEach((t,i)=>{[t.x,t.y,t.face]=P[i]})}return O})())"""
R = []
for f in (sys.argv[1:] or [None]):
    with G(640, 400, game=f) as g:
        g.frames(1); g.p.wait_for_timeout(400); g.ev(RUN); L = json.loads(g.ev(J)); R.append(L)
        for far in (0, 1):
            K = [x for x in L if x[1] == far]; C = [x for x in K if x[5]]
            print(f or 'index.html', 'Steeplejack' if far else 'Grapnel', f'{len(C)} of {len(K)} throws hold ({100*len(C)//len(K)}%), {sum(x[6] for x in C)/max(1,len(C)):.0f} px up on average, longest {max(x[7] for x in K)/60:.1f} s, worst step {max(x[8] for x in K)} ms, stuck {sum(x[9] for x in K)}, ended lower {sum(x[6] < -4 for x in C)}, left dangling on the old Rappel line {sum(x[10] for x in C)}')
        print(g.err[:2])
L = R[-1]; ok = not any(x[9] or x[10] for x in L) and all(sum(x[5] for x in L if x[1] == f) >= k * sum(x[1] == f for x in L) for f, k in ((0, .17), (1, .27)))  # (1 Jan) only throws that stand you on something count now: 20% and 31%. The 29% and 48% of 31 Dec had 38 and 82 danglers in them
if len(R) == 2:
    for far in (0, 1):
        A = {tuple(x[:5]): x for x in R[0] if x[1] == far}; B = {tuple(x[:5]): x for x in R[1] if x[1] == far}; lost = [k for k in A if A[k][5] and not B[k][5]]; low = [k for k in A if A[k][5] and B[k][5] and B[k][6] < A[k][6] - 20]
        print('Steeplejack' if far else 'Grapnel', 'held before and not now:', len(lost), lost[:4], '| holds lower than before:', len(low), [(k, A[k][6], B[k][6]) for k in low[:5]])
print('all good' if ok else 'FAILED'); sys.exit(not ok)
