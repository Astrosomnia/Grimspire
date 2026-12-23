#!/usr/bin/env python3
"""Turn a sculpted statue (sculpt.c) into the game's pixel art and its collision mask.
python3 tools/colossus/bake.py [name ...]   writes src/v2/colossus/<name>-{art,back,height}.* and src/v2/colossus-data.js
Two texels to a world px, flat tones, ink on every edge, a pale lip on everything you can stand on. World px, y up from the water."""
import numpy as np, subprocess, sys, pathlib, json, base64, math
import cv2
from PIL import Image
HERE=pathlib.Path(__file__).resolve().parent;ROOT=HERE.parent.parent;OUT=ROOT/'src/v2/colossus';TMP=pathlib.Path('/tmp/col');TMP.mkdir(exist_ok=True)
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
# 1-9 stone, 10-13 old gold, 14-18 iron
PAL=[(0,0,0)]+[hx(c) for c in['#141a26','#222b3c','#334057','#475874','#5e7293','#788db0','#94aacb','#b3c7e1','#d6e5f4','#2c2517','#5f4f2e','#9c834b','#d8c083','#171c26','#353d4c','#606c82','#98a6bd','#d3deec']]
BPAL=[(0,0,0)]+[hx(c) for c in['#05070b','#0a0e16','#121825','#1c2536','#29354b','#3a4a65','#4f6283','#3b321d','#77643a','#c9ae6c','#ffcf7a','#fff1c9']]
from statues import STATUES
def h2(a,b,s=0):
    a=np.asarray(a).astype(np.int64);b=np.asarray(b).astype(np.int64);n=(a*374761393+b*668265263+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffffff)/16777215.
def noise(sh,cell,seed):
    r=np.random.RandomState(seed);g=r.rand(sh[0]//cell+3,sh[1]//cell+3).astype('f4');return cv2.resize(g,(int(g.shape[1]*cell),int(g.shape[0]*cell)),interpolation=cv2.INTER_CUBIC)[:sh[0],:sh[1]]
def jag(pts,seed,amp=5,step=11):
    r=np.random.RandomState(seed);o=[]
    for i,a in enumerate(pts):
        b=pts[(i+1)%len(pts)];L=math.hypot(b[0]-a[0],b[1]-a[1]);n=max(1,int(L/step));fl=len(a)>2 and a[2]=='f'  # 'f': a floor, kept level
        for k in range(n):
            t=k/n;j=(0,0) if k==0 or fl else (r.uniform(-amp,amp),r.uniform(-amp,amp));o.append((a[0]+(b[0]-a[0])*t+j[0],a[1]+(b[1]-a[1])*t+j[1]))
    return o
def bake(name):
    S=STATUES[name];x0,y0,x1,y1=S['box'];K=2;raw=TMP/(name+'.raw')
    subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-fopenmp',str(HERE/'sculpt.c'),'-lm','-o',str(TMP/'sculpt')]);subprocess.check_call([str(TMP/'sculpt'),str(S['id']),*map(str,(x0,y0,x1,y1,K)),str(raw)])
    b=raw.read_bytes();W,H=map(int,np.frombuffer(b[:8],np.int32));a=np.frombuffer(b[8:],np.float32).reshape(H,W,8);z,nx,ny,nz,ao,m=[a[...,i] for i in range(6)];m=m.astype(int)
    yy,xx=np.mgrid[0:H,0:W];wx=x0+(xx+.5)/K;wy=y1-(yy+.5)/K;on=z>-900
    P=lambda pts:np.array([[(x-x0)*K,(y1-y)*K] for x,y,*_ in pts]).round().astype(np.int32)
    # rooms: broken open, so you see into the hollow
    room=np.zeros((H,W),np.uint8)
    for i,r in enumerate(S.get('rooms',[])):cv2.fillPoly(room,[P(jag(r['p'],100+i,r.get('amp',5),r.get('step',11)))],1)
    room=(room>0)&on
    for i,r in enumerate(S.get('gone',[])):# bites clean through: sky
        t=np.zeros((H,W),np.uint8);cv2.fillPoly(t,[P(jag(r['p'],300+i,r.get('amp',5),r.get('step',11)))],1);on&=t==0;room&=t==0
    # parts that pass behind, so you can walk in front of them
    beh=np.zeros((H,W),np.uint8)
    for r in S.get('behind',[]):cv2.fillPoly(beh,[P(r['p'])],1)
    beh=(beh>0)&(m==4)&on;sol=on&~room&~beh
    # drop crumbs
    n,lab,st,_=cv2.connectedComponentsWithStats(sol.astype(np.uint8),connectivity=4)
    for i in range(1,n):
        if st[i,4]<900:sol[lab==i]=False
    # light: high and to the left, soft from the sky, dark in every fold
    L=np.array(S.get('light',[-.5,.7,.51]));L=L/np.linalg.norm(L);lam=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1);sky=.5+.5*ny;aoc=np.clip((ao-.12)/.75,0,1)
    l=(.60*lam+.26*sky+.10)*(.22+.78*aoc**1.15);fz=cv2.GaussianBlur(np.where(on,z,-60).astype('f4'),(0,0),22);l+=np.clip((z-fz)/60,-.10,.10)
    # stone: laid in courses
    ch=S.get('course',21);wob=(noise((H,W),90,5)-.5)*5;cy=(wy+wob*.35)/ch;row=np.floor(cy).astype(int);fy=cy-row;arc=wx+z*.75;bw=ch*(1.35+.9*h2(row,row*0,3));off=h2(row,row*0,5)*bw;cx=(arc+off)/bw;col=np.floor(cx).astype(int);fx=cx-col
    blk=h2(col,row,7);mason=np.isin(m,[1,2]);l=l+np.where(mason,np.where(blk<.14,-.055,np.where(blk<.6,0,np.where(blk<.88,.03,.06))),0)
    l+=((noise((H,W),46,8)-.5)*.07+(noise((H,W),14,9)-.5)*.035)*(m!=5)
    # rain: long dark streaks below every ledge
    cs=h2(xx//3,xx*0,21);st_=noise((H,W),60,12);l-=np.where((cs<.17)&(st_>.52)&(nz>.35),np.where(m==5,.045,.07),0)
    tide=np.clip((S.get('tide',30)+(noise((H,W),26,31)-.5)*14-wy)/10,0,1);l-=tide*.13
    th=[.12,.20,.285,.375,.47,.575,.69,.82];t=np.digitize(l,th)+1
    # nothing smaller than two texels
    t=cv2.medianBlur(t.astype(np.uint8),5).astype(int)
    # joints
    jy=mason&(fy*ch<.62)&(row%1==0);jx=mason&(fx*bw<.55);skip=h2(col,row,11)<.10
    lit=t>=4;t=np.where((jy|jx)&lit&~skip,np.maximum(2,t-2),t);below=mason&(fy*ch>=ch-1.0)&lit;t=np.where(below&(blk>.35),np.minimum(9,t+1),t)
    # a corner knocked off here and there
    chip=mason&(h2(col,row,17)<.12)&((fx*bw)+(1-fy)*ch<6.5+4*blk);t=np.where(chip,np.maximum(1,t-3),t)
    # cracks, drawn
    ink=np.zeros((H,W),np.uint8);lt=np.zeros((H,W),np.uint8)
    for i,c in enumerate(S.get('cracks',[])):
        r=np.random.RandomState(500+i);pts=[]
        for a_,b_ in zip(c['p'],c['p'][1:]):
            n_=max(2,int(math.hypot(b_[0]-a_[0],b_[1]-a_[1])/6))
            for k in range(n_):pts.append((a_[0]+(b_[0]-a_[0])*k/n_+r.uniform(-2.6,2.6),a_[1]+(b_[1]-a_[1])*k/n_+r.uniform(-2,2)))
        pts.append(c['p'][-1]);q=P(pts);cv2.polylines(lt,[q+[2,1]],False,1,1);cv2.polylines(ink,[q],False,1,c.get('w',2))
        for k in range(2,len(pts)-2,5):
            e=(pts[k][0]+r.choice([-1,1])*r.uniform(6,16),pts[k][1]-r.uniform(3,14));cv2.polylines(ink,[P([pts[k],e])],False,1,1)
    t=np.where((lt>0)&(t>2),np.minimum(9,t+1),t);t=np.where(ink>0,1,t)
    for q in S.get('tears',[]):
        w=(np.abs(wx-q[0]-(noise((H,W),30,77)-.5)*3)<q[3])&(wy<q[1])&(wy>q[2])&(m==3);t=np.where(w,np.maximum(1,t-2),t)
    # gold and iron have their own ramps; most of the gilt has gone
    hr=np.hypot(wx-S.get('halo',(0,520))[0],wy-S.get('halo',(0,520))[1]);ha=np.arctan2(wy-S.get('halo',(0,520))[1],wx);eng=(m==4)&(wy>400)&((np.abs(hr-122)<.8)|(np.abs(hr-141)<.8)|((hr>123)&(hr<141)&(((ha*28)%1)<.09)));l=np.where(eng,l-.22,l);l=np.where((m==4)&(wy>400)&(hr>141.8)&(hr<143),l+.14,l)
    g=np.digitize(l,[.36,.55,.76])+10;leaf=noise((H,W),34,41)*.40+noise((H,W),5,42)*.34+noise((H,W),11,43)*.26-.10*(l>.62)+.06*(l<.34);# worn off where hands and weather reach, still there in the corners
    leaf=cv2.medianBlur((np.clip(leaf,0,1)*255).astype(np.uint8),5)/255.;gs=np.where(leaf>S.get('gilt',.47),g,np.clip(np.digitize(l,th)+0,1,7));t=np.where(m==4,gs,t)
    t=np.where(m==5,np.clip(np.digitize(l+np.where(nx<-.12,.10,np.where(nx>.12,-.10,0)),[.22,.38,.56,.80])+14,14,18),t)
    # stole: a woven band of crosses between two borders
    if S.get('stole'):
        bd=m==16;u=np.abs(np.abs(wx)-np.where(wy>260,25+(wy-260)/180*11,25));t=np.where(bd&(u>10.5)&(u<12.5),np.digitize(l,[.30,.5,.7])+10,t);v=(wy%26)-13;cr=bd&(((np.abs(v)<7)&(u<1.6))|((np.abs(v-2)<1.6)&(u<5)));t=np.where(cr,np.digitize(l,[.30,.5,.7])+10,t)
    tb=t.copy();t=np.where(sol,t,0)
    # edges. where one thing passes in front of another: ink behind, a paler lip in front
    Z=np.where(sol,z,-300);
    def sh(A,dy,dx,f=0):
        o=np.full_like(A,f);o[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=A[max(0,-dy):H-max(0,dy),max(0,-dx):W-max(0,dx)];return o
    st1=t<10;gap=np.zeros((H,W),bool)
    for d in((0,1),(0,-1),(1,0),(-1,0)):
        n_=sh(Z,*d,f=-300);s_=sh(sol,*d,f=False);gap|=sol&s_&(n_-Z>7)
    dark=np.where(st1,1,np.where(t<14,10,14));t=np.where(gap,dark,t)
    front=sol&sh(sol,-1,0,False)&False
    up1=sh(sol,1,0,False);up2=sh(sol,2,0,False);up3=sh(sol,3,0,False);up4=sh(sol,4,0,False);up5=sh(sol,5,0,False)
    lf=sh(sol,0,1,False);rt=sh(sol,0,-1,False);dn=sh(sol,-1,0,False);dn2=sh(sol,-2,0,False);lf2=sh(sol,0,2,False)
    top=np.where(t<10,9,np.where(t<14,13,18));t2=t.copy()
    t2=np.where(sol&up1&up2&(~up3|~up4)&(t<10),np.maximum(t,7),t2);t2=np.where(sol&up5&False,t,t2)
    t2=np.where(sol&lf&~lf2&(t<10),np.minimum(9,t+1),t2)
    t2=np.where(sol&(~lf|~rt|~dn),dark,t2);t2=np.where(sol&(~up1|~up2),top,t2)
    t=np.where(sol,t2,0)
    # ---- behind: the hollow, its iron and whatever was left inside
    B=np.zeros((H,W),int);inside=cv2.erode(on.astype(np.uint8),np.ones((3,3),np.uint8),iterations=6)>0;hol=inside|room
    bl=.34-.10*np.abs(wx-S.get('cx',0))/200+(noise((H,W),70,51)-.5)*.10;brow=np.floor(wy/17).astype(int);bcol=np.floor((wx+h2(brow,brow*0,2)*30)/29).astype(int);bl+=(h2(bcol,brow,3)-.5)*.09
    dist=cv2.distanceTransform(room.astype(np.uint8),cv2.DIST_L2,5)/K;bl+=np.clip(dist/40,0,1)*.10-.02
    B=np.digitize(bl,[.17,.25,.33,.41,.49])+1;B=np.where(((wy%17)<.6)|(((wx+h2(brow,brow*0,2)*30)%29)<.6),np.maximum(1,B-1),B)
    bi=np.zeros((H,W),np.uint8)
    def bar(p,q,w,c):
        cv2.line(bi,tuple(P([p])[0]),tuple(P([q])[0]),1,int(w*K)+2);cv2.line(bi,tuple(P([p])[0]),tuple(P([q])[0]),int(c),int(w*K));dx,dy=(-1,0) if abs(p[0]-q[0])<abs(p[1]-q[1]) else (0,-1);A=P([p])[0]+[dx*int(w*K/2-1),dy*int(w*K/2-1)];C=P([q])[0]+[dx*int(w*K/2-1),dy*int(w*K/2-1)];cv2.line(bi,tuple(A),tuple(C),int(c)+1,2)
    for s in S.get('iron',[]):bar(s[0],s[1],s[2],5)
    B=np.where(bi>0,bi,B)
    for f in S.get('back',[]):f(B,P,cv2,K)
    B=np.where(hol&(on&~beh|~on),B,0);B=np.where(beh,np.where(tb>=10,np.clip(tb-2,8,10),np.clip(tb-1,2,7)),B)
    OUT.mkdir(exist_ok=True)
    def save(A,pal,fn):
        im=Image.fromarray(A.astype(np.uint8),'P');im.putpalette(sum((list(c) for c in pal),[])+[0]*(768-3*len(pal)));im.save(OUT/fn,transparency=0,optimize=True)
    save(t,PAL,name+'-art.png');save(B,BPAL,name+'-back.png')
    zz=np.where(sol,z,0);zl=cv2.resize(zz.astype('f4'),(W//K,H//K),interpolation=cv2.INTER_AREA);lo,hi=S.get('zr',(-110,140));hg=np.clip((zl-lo)/(hi-lo),0,1)*200+30;jl=cv2.resize(((jy|jx)&sol).astype('f4'),(W//K,H//K),interpolation=cv2.INTER_AREA);hg-=jl*16
    ms=sol[1::2,1::2]&sol[0::2,0::2]|(sol[1::2,0::2]&sol[0::2,1::2]) # a px is stone if a diagonal of its texels is
    Image.fromarray(np.where(ms,hg,0).astype(np.uint8)).save(OUT/(name+'-height.webp'),quality=82,method=6)
    # collision: run lengths, row by row, as base-90 text
    fl=ms.reshape(-1).astype(np.uint8);ed=np.flatnonzero(np.diff(np.concatenate([[0],fl])));runs=np.diff(np.concatenate([[0],ed,[len(fl)]]));A=''.join(chr(c) for c in range(35,126) if chr(c) not in '\\`$')
    N=len(A)-44;s=''
    for r in runs:
        r=int(r);d=''
        while r>=44:q=(r-44);d+=A[44+q%N];r=q//N
        s+=d+A[r]
    info=dict(w=W//K,h=H//K,ox=-x0,oy=y1,rle=s)
    (TMP/(name+'.json')).write_text(json.dumps(info));print(name,W,H,'art',(OUT/(name+'-art.png')).stat().st_size//1024,'back',(OUT/(name+'-back.png')).stat().st_size//1024,'height',(OUT/(name+'-height.webp')).stat().st_size//1024,'rle',len(s)//1024,'KB; mask px',int(ms.sum()))
    # check the text decodes to the same mask
    out=[];v=0;i=0;cur=0;ix={c:k for k,c in enumerate(A)};mul=1;acc=0;dd=[]
    for c in s:
        k=ix[c]
        if k>=44:dd.append(k-44)
        else:
            r=k
            for q in reversed(dd):r=r*N+q+44
            dd=[];out.append(np.full(r,cur,np.uint8));cur^=1
    assert (np.concatenate(out)==fl).all()
    return info
if __name__=='__main__':
    names=sys.argv[1:] or list(STATUES)
    for n in names:bake(n)
    js=['/* made by tools/colossus/bake.py from tools/colossus/sculpt.c: do not edit. rle: what is stone, a run at a time, so every device stands on exactly the same statue */','const COLD={']
    for n in STATUES:
        f=TMP/(n+'.json')
        if f.exists():
            i=json.loads(f.read_text());js.append(f"  {n}:{{w:{i['w']},h:{i['h']},ox:{i['ox']},oy:{i['oy']},art:'{{{{asset:colossus/{n}-art.png}}}}',back:'{{{{asset:colossus/{n}-back.png}}}}',height:'{{{{asset:colossus/{n}-height.webp}}}}',\n    rle:{json.dumps(i['rle'])}}},")
    js.append('};');(ROOT/'src/v2/statuedata.js').write_text('\n'.join(js)+'\n')
