#!/usr/bin/env python3
"""Turn a sculpted statue (sculpt.c) into the game's pixel art and its collision mask.
python3 tools/colossus/bake.py [name ...]   writes src/v2/colossus/<name>-{art,back,height}.* and src/v2/colossus-data.js
Two texels to a world px, flat tones, ink on every edge, a pale lip on everything you can stand on. World px, y up from the water."""
import numpy as np, subprocess, sys, pathlib, json, base64, math
import cv2
from PIL import Image
HERE=pathlib.Path(__file__).resolve().parent;ROOT=HERE.parent.parent;OUT=ROOT/'src/v2/colossus';TMP=pathlib.Path('/tmp/col');TMP.mkdir(exist_ok=True)
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
# 1-9 stone, measured off the key art head (S01 in art/reference/phase3-interim-north-star): cool in the dark, warm in the light. 10-13 old gold, 14-18 iron
PAL=[(0,0,0)]+[hx(c) for c in['#0c1015','#1e242e','#2f3846','#4c515e','#696b74','#878484','#a49c94','#beb4a6','#dcd3c2','#2c2517','#5f4f2e','#9c834b','#d8c083','#171c26','#353d4c','#606c82','#98a6bd','#d3deec']]
BPAL=[(0,0,0)]+[hx(c) for c in['#05070b','#0d121d','#1a2437','#2c3a55','#4a5d80','#7389b0','#a3b8da','#3b321d','#77643a','#c9ae6c','#ffcf7a','#fff1c9']]
from statues import STATUES
from cut import cut,mean,plates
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
def shards(pts,seed,amp=6):
    """How cast metal and carved, unjointed stone break: long angular pieces, in and out, never an even wobble."""
    r=np.random.RandomState(seed);o=[];sg=1
    for i,a in enumerate(pts):
        b=pts[(i+1)%len(pts)];L=math.hypot(b[0]-a[0],b[1]-a[1]);o.append((a[0],a[1]))
        if len(a)>2:continue
        d=r.uniform(8,15);nx,ny=(b[1]-a[1])/max(L,1),-(b[0]-a[0])/max(L,1)
        while d<L-6:
            j=sg*r.uniform(.35,1)*amp;sg=-sg if r.rand()<.8 else sg;o.append((a[0]+(b[0]-a[0])*d/L+nx*j,a[1]+(b[1]-a[1])*d/L+ny*j));d+=r.uniform(6,19)
    return o
def deep(pts,by=34):
    """The same outline with its floors dropped, so how ragged the walls are never bumps the floor."""
    o=[];n=len(pts)
    for i,a in enumerate(pts):
        o.append((a[0],a[1]));b=pts[(i+1)%n]
        if len(a)>2:o+=[(a[0],a[1]-by),(b[0],b[1]-by)]
    return o
SKULL=['...xxxxx...','..xhhhhhx..','.xhhhhhhsx.','.xhhhhhhsx.','.xhkkhkksx.','.xskkhkksx.','.xhhhkhhsx.','..xshhhsx..','...xhkhx...','...xkhkx...','....xxx....']
def bake(name):
    S=STATUES[name];x0,y0,x1,y1=S['box'];K=2;raw=TMP/(name+'.raw')
    subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-fopenmp',str(HERE/'sculpt.c'),'-lm','-o',str(TMP/'sculpt')]);subprocess.check_call([str(TMP/'sculpt'),str(S['id']),*map(str,(x0,y0,x1,y1,K)),str(raw)])
    b=raw.read_bytes();W,H=map(int,np.frombuffer(b[:8],np.int32));a=np.frombuffer(b[8:],np.float32).reshape(H,W,8);z,nx,ny,nz,ao,m=[a[...,i] for i in range(6)];m=m.astype(int)
    yy,xx=np.mgrid[0:H,0:W];wx=x0+(xx+.5)/K;wy=y1-(yy+.5)/K;on=z>-900
    P=lambda pts:np.array([[(x-x0)*K,(y1-y)*K] for x,y,*_ in pts]).round().astype(np.int32)
    # stone is laid in courses: worked out first, because that's how it breaks
    ch=S.get('course',21);wob=(noise((H,W),90,5)-.5)*5;cy=(wy+wob*.35)/ch;row=np.floor(cy).astype(int);fy=cy-row;arc=wx+z*.75;bw=ch*(1.35+.9*h2(row,row*0,3));off=h2(row,row*0,5)*bw;cx=(arc+off)/bw;col=np.floor(cx).astype(int);fx=cx-col
    mason=np.isin(m,[1,2])
    # what breaks as masonry, and into which blocks: smoothed, so a rope or a stitched band across the stone doesn't crumble it into specks
    brk=cv2.blur((np.isin(m,[1,2,16])|(np.isin(m,[4])&(z<-900))).astype('f4'),(61,61))>.45*cv2.blur((on).astype('f4'),(61,61));zs=cv2.GaussianBlur(np.where(on,z,0).astype('f4'),(0,0),6);bcl=np.floor((wx+zs*.75+off)/bw).astype(int);bid=row*4096+bcl
    def tidy(A,n):
        for v in(1,0):
            k,lab_,s_,_=cv2.connectedComponentsWithStats((A==(v>0)).astype(np.uint8),connectivity=4);bad=np.flatnonzero(s_[:,4]<n)
            if len(bad):A=np.where(np.isin(lab_,bad[bad>0]),v==0,A)
        return A
    ruf=(noise((H,W),12,91)-.5)*3.4+(noise((H,W),5,92)-.5)*2.2
    def broken(p,seed,amp):
        """An outline, broken the way the material breaks. Masonry loses whole blocks, so the edge steps along the courses; the rest shears into shards."""
        def dist(q):
            t=np.zeros((H,W),np.uint8);cv2.fillPoly(t,[P(q)],1);return (cv2.distanceTransform(t,cv2.DIST_L2,5)-cv2.distanceTransform(1-t,cv2.DIST_L2,5))/K
        D=dist(deep(p));near=brk&(np.abs(D)<46);out=np.zeros((H,W),bool)
        if near.any():
            u,inv=np.unique(bid[near],return_inverse=True);n=np.bincount(inv);mean=np.bincount(inv,D[near])/n;mean+=(h2(u,u*0,seed)-.5)*13;out[near]=(mean>0)[inv]
        lim=amp+2.5;A=np.where(brk,((D+ruf*.5>-lim)&out)|(D+ruf*.5>lim),dist(deep(shards(p,seed,amp*1.7)))>0)
        A=tidy(cv2.medianBlur(A.astype(np.uint8),7)>0,420);o=np.ones((H,W),bool)
        for a_,b_ in zip(p,p[1:]+p[:1]):# floors stay dead level
            if len(a_)>2:o&=wy>a_[1]
        return A&o
    # rooms: broken open, so you see into the hollow
    room=np.zeros((H,W),bool);bite=np.zeros((H,W),bool);floors=[]
    for i,r in enumerate(S.get('rooms',[])):
        room|=broken(r['p'],100+i,r.get('amp',5));p=r['p'];floors+=[(min(a_[0],b_[0]),max(a_[0],b_[0]),a_[1]) for a_,b_ in zip(p,p[1:]+p[:1]) if len(a_)>2]
    room&=on;on0=on.copy()
    for i,r in enumerate(S.get('gone',[])):bite|=broken(r['p'],300+i,r.get('amp',5))# bites clean through: sky
    on&=~bite;room&=~bite
    # parts that pass behind, so you can walk in front of them
    beh=np.zeros((H,W),np.uint8)
    for r in S.get('behind',[]):cv2.fillPoly(beh,[P(r['p'])],1)
    beh=(beh>0)&(m==4)&on;sol=on&~room&~beh
    # drop crumbs
    n,lab,st,_=cv2.connectedComponentsWithStats(sol.astype(np.uint8),connectivity=4)
    for i in range(1,n):
        if st[i,4]<900:sol[lab==i]=False
    # light: high and to the left, soft from the sky, dark in every fold
    # Form first, then stone (25 Dec, after the key art head). One strong light over the whole mass and real dark under it; the planes from cut.py
    # only rough it up. Then what makes it stone: ragged edges to every tone, big plates cracked apart, pits. Never a smooth ring, never a flat map of facets
    L=np.array(S.get('light',[-.42,.66,.62]));L=L/np.linalg.norm(L);pl=cut(on0,m,mason,bid,nx,ny,nz,z,K,S);pn=np.stack([mean(pl,a_,on0) for a_ in(nx,ny,nz)]);pn/=np.maximum(np.linalg.norm(pn,axis=0),1e-6);pid=np.arange(pn.shape[1])
    aoc=np.clip((ao-.12)/.75,0,1);pa=mean(pl,aoc,on0);wm=on0.astype('f4');soft=lambda A,s:cv2.GaussianBlur(np.where(on0,A,0).astype('f4'),(0,0),s)/(cv2.GaussianBlur(wm,(0,0),s)+1e-3)
    n3=np.stack([soft(a_,2.2) for a_ in(nx,ny,nz)]);n3/=np.maximum(np.linalg.norm(n3,axis=0),1e-6)
    shade=lambda N,A:np.clip(np.clip(N[0]*L[0]+N[1]*L[1]+N[2]*L[2],0,1)*1.04-.10+.10*N[1],0,1)*(.16+.84*np.clip(A,0,1)**1.25)
    big=soft(np.where(on0,aoc,0),16);form=shade(n3,soft(aoc,1.6)*.72+big*.28);fac=shade(pn,pa)[pl];zf=soft(z,26);mw=S.get('plane',.38)
    l=form*(1-mw)+fac*mw+np.clip((z-zf)/70,-.10,.09)+(h2(pid,pid*0,7)-.5)[pl]*.05*(m!=5);l=np.where(mason,l+(h2(bcl,row,7)-.5)*.10,l)
    # ragged: every tone's edge breaks up in clumps two to five texels across
    rag=(cv2.resize(h2(*np.mgrid[0:H//2+1,0:W//2+1],81).astype('f4'),(W//2*2+2,H//2*2+2),interpolation=cv2.INTER_NEAREST)[:H,:W]-.5)*.050+(noise((H,W),5,82)-.5)*.075+(noise((H,W),17,83)-.5)*.07
    l=np.where(on0,l+rag*np.where(m==5,.35,1.),0.);tide=np.clip((S.get('tide',30)+(noise((H,W),26,31)-.5)*14-wy)/10,0,1);l=l*(1-.45*tide)
    th=S.get('steps',[.075,.17,.275,.385,.50,.62,.75]);TN=np.array([1,2,3,4,5,6,7,8]);q0=np.digitize(l,th);t=cv2.medianBlur(TN[q0].astype(np.uint8),3).astype(int);blk=h2(col,row,7);edl=np.concatenate([[-.05],th,[1.]])
    # the folds the light doesn't reach
    av=np.where(on0,aoc,1.).astype('f4');val=np.where(on0,soft(aoc,7)-cv2.GaussianBlur(av,(0,0),1.1),0);crest=np.zeros((H,W),bool)
    for dy,dx in((0,3),(3,0),(2,2),(2,-2)):a_=np.roll(np.roll(val,dy,0),dx,1);b_=np.roll(np.roll(val,-dy,0),-dx,1);crest|=(val>=a_)&(val>=b_)&(val*2-a_-b_>.018)
    line=crest&(val>S.get('valley',.085));line=tidy(cv2.morphologyEx(line.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)),14)>0;t=np.where(line&on0,1,t)
    under=np.roll(line,3,0)&~line&~np.roll(line,1,0);t=np.where(under&on0&(t>3)&(t<8),t+1,t)
    # plates: carved stone cracks into big pieces. A thin broken line, a worn pale edge on the side that catches the light, and now and then a piece that sits a shade darker
    carved=on0&~mason&~np.isin(m,[4,5]);pc=S.get('plate',74)
    if carved.any():
        wx_=(noise((H,W),21,84)-.5)*9+(noise((H,W),6,84)-.5)*3;wy_=(noise((H,W),21,85)-.5)*9+(noise((H,W),6,85)-.5)*3;pt=plates(carved,z,float(pc),wx_,wy_,60+S['id']);e=np.zeros((H,W),bool);e[:,1:]|=(pt[:,1:]!=pt[:,:-1])&carved[:,1:]&carved[:,:-1];e[1:]|=(pt[1:]!=pt[:-1])&carved[1:]&carved[:-1]
        gapn=noise((H,W),29,86);near_=cv2.dilate((line|(aoc<.42)).astype(np.uint8),np.ones((9,9),np.uint8))>0;keep=e&(gapn>np.where(near_,.62,.34));keep=tidy(keep,9)>0;fat=cv2.dilate((keep&(gapn>.60)).astype(np.uint8),np.ones((2,2),np.uint8))>0;ck=(keep|fat)&carved;t=np.where(carved&(h2(pt,pt*0,87)<.20)&(t>2),t-1,t)
        lip=(np.roll(ck,1,0)|np.roll(ck,1,1))&~ck&carved;t=np.where(lip&(t>=4)&(t<9),t+1,t);t=np.where(ck,np.where(t>=5,2,1),t)
    # pits: knocked out of the surface, a dark notch with a lit lower edge. In drifts, not all over
    py_,px_=yy//5,xx//5;pr=h2(px_,py_,88);jx_=(h2(px_,py_,89)*3).astype(int);jy_=(h2(px_,py_,90)*3).astype(int);u_,v_=xx%5-jx_,yy%5-jy_;wd=1+(h2(px_,py_,91)<.35);dr=noise((H,W),42,92);pit=on0&(m!=4)&(m!=5)&(pr<.17*np.clip((dr-.38)*3,0,1))&(u_>=0)&(u_<=wd)&(v_>=0)&(v_<=(pr<.03));t=np.where(pit&(t>2),np.maximum(1,t-3),t);t=np.where(np.roll(pit,1,0)&~pit&on0&(t>3)&(t<8)&~mason,t+1,t)
    t=np.where(on0&(aoc<.13),1,np.where(on0&(aoc<.24),np.minimum(t,2),t))
    # rain: a few hard streaks below the ledges
    cs=h2(xx//4,xx*0,21);st_=noise((H,W),60,12);t=np.where((cs<.07)&(st_>.60)&(nz>.35)&(t>3)&(m!=5),t-1,t)
    # joints
    jy=mason&(fy*ch<.62)&(row%1==0);jx=mason&(fx*bw<.55);skip=h2(col,row,11)<.10
    lit=t>=4;t=np.where((jy|jx)&lit&~skip,np.maximum(2,t-2),t);below=mason&(fy*ch>=ch-1.0)&lit;t=np.where(below&(blk>.35),np.minimum(9,t+1),t)
    # a corner knocked off here and there
    chip=mason&(h2(col,row,17)<.12)&((fx*bw)+(1-fy)*ch<6.5+4*blk);t=np.where(chip,np.maximum(1,t-3),t)
    # cracks: in masonry they climb the joints like stairs and now and then split a block; in carved stone they run in long hard strokes. Thick in the middle, a hair at the ends
    ink=np.zeros((H,W),np.uint8)
    for i,c in enumerate(S.get('cracks',[])):
        r=np.random.RandomState(500+i);p=c['p'];pts=[]
        for a_,b_ in zip(p,p[1:]):
            L_=math.hypot(b_[0]-a_[0],b_[1]-a_[1]);d=0;sg=1
            while d<L_:
                j=sg*r.uniform(.4,3);sg=-sg if r.rand()<.7 else sg;nx_,ny_=(b_[1]-a_[1])/L_,-(b_[0]-a_[0])/L_;pts.append((a_[0]+(b_[0]-a_[0])*d/L_+nx_*j,a_[1]+(b_[1]-a_[1])*d/L_+ny_*j));d+=r.uniform(8,21)
        pts.append(p[-1]);one=np.zeros((H,W),np.uint8);fre=np.zeros((H,W),np.uint8);cv2.polylines(fre,[P(pts)],False,1,1)
        band=np.zeros((H,W),np.uint8);cv2.polylines(band,[P(pts)],False,1,int(34*K/2));band=band>0
        if (mason&(fre>0)).sum()>.5*(fre>0).sum():
            side=np.zeros((H,W),np.uint8);q=sorted([p[0],p[-1]],key=lambda a:-a[1]);cv2.fillPoly(side,[P(pts+[(-4000,p[-1][1]),(-4000,p[0][1])])],1)
            nb=mason&band;u,inv=np.unique(bid[nb],return_inverse=True);lab=np.zeros((H,W),np.uint8);lab[nb]=1+((np.bincount(inv,side[nb].astype(float))/np.bincount(inv))>.5)[inv]
            e=np.zeros((H,W),bool);e[:,1:]|=(lab[:,1:]!=lab[:,:-1])&(lab[:,1:]>0)&(lab[:,:-1]>0);e[1:]|=(lab[1:]!=lab[:-1])&(lab[1:]>0)&(lab[:-1]>0)
            ys=[a[1] for a in p];e&=(wy<max(ys))&(wy>min(ys));split=(h2(col,row,40+i)<.22);one=np.where(split,(fre>0)&band,e).astype(np.uint8)
        else:
            one=fre.copy()
            for k in range(1,len(pts)-1,3):# a side branch, short, always outward
                a_,b_=pts[k],pts[k+1];an=math.atan2(b_[1]-a_[1],b_[0]-a_[0])+r.choice([-1,1])*r.uniform(.6,1.1);ln=r.uniform(6,15);cv2.polylines(one,[P([a_,(a_[0]+math.cos(an)*ln,a_[1]+math.sin(an)*ln)])],False,1,1)
        # the width: full in the middle third
        yy_=np.array([a[1] for a in p],float);xx_=np.array([a[0] for a in p],float);cxm,cym=pts[len(pts)//2];R=max(np.hypot(xx_-cxm,yy_-cym).max(),1);g_=1-np.hypot(wx-cxm,wy-cym)/R
        fat=cv2.dilate(one,np.ones((2,2),np.uint8));fat2=cv2.dilate(one,np.ones((3,3),np.uint8));ink|=np.where(g_>.62,fat2 if c.get('w',2)>2 else fat,np.where(g_>.18,fat,one)).astype(np.uint8)
    ink&=on.astype(np.uint8);lt=(cv2.dilate(np.roll(np.roll(ink,1,0),1,1),np.ones((1,1),np.uint8))>0)&(ink==0);dk=(np.roll(ink,-1,0)>0)&(ink==0)
    t=np.where(lt&(t>2)&(t<10),np.minimum(9,t+1),t);t=np.where(dk&(t>3)&(t<10),t-1,t);t=np.where(ink>0,np.where(t>=14,14,1),t)
    for q in S.get('tears',[]):
        w=(np.abs(wx-q[0]-(noise((H,W),30,77)-.5)*3)<q[3])&(wy<q[1])&(wy>q[2])&(m==3);t=np.where(w,np.maximum(1,t-2),t)
    # gold and iron have their own ramps; most of the gilt has gone
    hr=np.hypot(wx-S.get('halo',(0,520))[0],wy-S.get('halo',(0,520))[1]);ha=np.arctan2(wy-S.get('halo',(0,520))[1],wx);eng=(m==4)&(wy>400)&((np.abs(hr-122)<.8)|(np.abs(hr-141)<.8)|((hr>123)&(hr<141)&(((ha*28)%1)<.09)));l=np.where(eng,l-.22,l);l=np.where((m==4)&(wy>400)&(hr>141.8)&(hr<143),l+.14,l)
    g=np.digitize(l,[.36,.55,.76])+10;leaf=noise((H,W),34,41)*.40+noise((H,W),5,42)*.34+noise((H,W),11,43)*.26-.10*(l>.62)+.06*(l<.34);# worn off where hands and weather reach, still there in the corners
    leaf=cv2.medianBlur((np.clip(leaf,0,1)*255).astype(np.uint8),5)/255.;gs=np.where(leaf>S.get('gilt',.47),g,np.clip(np.digitize(l,th)+0,1,7));t=np.where(m==4,gs,t)
    t=np.where(m==5,np.digitize(l,S.get('metal',[.12,.27,.44,.62]))+14,t)
    # corrosion: hard-edged patches eaten a tone down, a paler ring of scale on some, and runs of rust under the bands
    ir=m==5;co=cv2.medianBlur(((noise((H,W),22,61)*.6+noise((H,W),8,62)*.4)*255).astype(np.uint8),5)/255.;eat=ir&(co>S.get('rust',.62));t=np.where(eat&(t>15),t-1,t);er=eat&~(np.roll(eat,-2,0)&np.roll(eat,-2,1));t=np.where(er&(t>14)&(t<17),t+1,t)
    # stole: a woven band of crosses between two borders
    if S.get('stole'):
        bd=m==16;u=np.abs(np.abs(wx)-np.where(wy>260,25+(wy-260)/180*11,25));t=np.where(bd&(u>10.5)&(u<12.5),np.digitize(l,[.30,.5,.7])+10,t);v=(wy%26)-13;cr=bd&(((np.abs(v)<7)&(u<1.6))|((np.abs(v-2)<1.6)&(u<5)));t=np.where(cr,np.digitize(l,[.30,.5,.7])+10,t)
    tb=t.copy();t=np.where(sol,t,0)
    # how far each texel is from the hole, or from the stone, in each of the four directions
    hole=(room|bite)&~sol
    def reach(M,ax,rev):
        n_=W if ax else H;ix=xx if ax else yy;big=10**6
        if rev:q=np.where(M,ix,-big);return ix-np.maximum.accumulate(q,axis=ax)# the nearest one before this
        q=np.where(M,ix,big);return np.flip(np.minimum.accumulate(np.flip(q,ax),axis=ax),ax)-ix# the nearest one after
    # the broken lip: chunks off the face of the stone round every hole, each its own flat facet
    q5,q7=yy//9,xx//9;cw_=lambda a,b,s:2+7*h2(a,b,s)*(h2(a//3,b,s+1)<.62)
    fl_,fr_,fu_,fd_=reach(hole,1,1),reach(hole,1,0),reach(hole,0,1),reach(hole,0,0);st0=sol&(t<10);me=sol&(t>=14)
    rim=lambda d,w:(d>0)&(d<=w)
    for d_,w_,v_,mv in((fd_,cw_(q7,q7*0,83),3,15),(fr_,cw_(q5,q5*0,81),4,15),(fl_,cw_(q5,q5*0,82),8,18)):
        c_=rim(d_,w_);t=np.where(c_&st0,v_,t);t=np.where(c_&me,mv,t);e_=rim(d_,w_+1.01)&~c_;t=np.where(e_&st0,np.maximum(1,t-1),t)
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
    top=np.where(t<10,9,np.where(t<14,13,18));t2=t.copy();flat=cv2.morphologyEx((sol&~up1).astype(np.uint8),cv2.MORPH_OPEN,np.ones((1,3),np.uint8))>0;flat|=sh(flat,1,0,False)&sol&~up2# a pale lip needs a run to sit on: a steep edge used to come out dotted
    t2=np.where(sol&up1&up2&(~up3|~up4)&(t<10),np.maximum(t,7),t2);t2=np.where(sol&up5&False,t,t2)
    t2=np.where(sol&lf&~lf2&(t<10),np.minimum(9,t+1),t2)
    t2=np.where(sol&(~lf|~rt|~dn),dark,t2);t2=np.where(sol&flat,top,t2)
    # a floor broken out of stone is worn and uneven to look at, though it's level to stand on
    fw=sol&(fu_>0)&(fu_<=2)&(top==9);qk=np.floor((wx+h2(np.floor(wy),0*row,71)*9)/9.5).astype(int);t2=np.where(fw&(h2(qk,qk*0,72)<.42),7,t2);t2=np.where(fw&(((wx+h2(np.floor(wy),0*row,71)*9)%9.5)<.6)&(h2(qk,qk*0,73)<.6),4,t2)
    t=np.where(sol,t2,0)
    # ---- behind: the hollow, its iron and whatever was left inside
    B=np.zeros((H,W),int);inside=cv2.erode(on.astype(np.uint8),np.ones((3,3),np.uint8),iterations=6)>0;hol=inside|room
    kind=S.get('inner','brick');bl=.31-.05*np.clip(np.abs(wx-S.get('cx',0))/200,0,1)+(noise((H,W),90,51)-.5)*.05
    # the light that comes in through the hole lands down and to the right of it; the rest of the back wall is in the shadow of the front one
    sx_,sy_=int(9*K),int(11*K);pool=np.zeros((H,W),bool);pool[sy_:,sx_:]=(room|bite)[:-sy_,:-sx_];pool=cv2.medianBlur(pool.astype(np.uint8),9)>0
    deepk=np.where(hol,np.where(pool,.115,-.045),0);bl+=deepk
    if kind=='brick':
        bh=15;brow=np.floor(wy/bh).astype(int);bx=(wx+h2(brow,brow*0,2)*30)/26;bcol=np.floor(bx).astype(int);fyb=(wy/bh-brow)*bh;fxb=(bx-bcol)*26;hb=h2(bcol,brow,3);bl+=(hb-.5)*.10
        B=np.digitize(bl,[.15,.23,.31,.39,.47])+1
        B=np.where((fyb>bh-1.6)&(fyb<=bh-.6)&(hb>.38),B+1,B)# the top arris of a brick catches a little
        B=np.where((fyb<.6)|(fxb<.6)|(fyb>bh-.55),np.maximum(1,B-2),B)
        gone_=h2(bcol,brow,19)<.03;B=np.where(gone_&(fyb>1)&(fxb>1),1,B);B=np.where(gone_&(fyb>1)&(fyb<2.6)&(fxb>1),4,B)# here and there one has dropped out
        B=np.where((h2(bcol,brow,23)<.16)&(fxb+fyb*1.3<7+5*hb),np.maximum(1,B-1),B)
    elif kind=='cast':# inside a bell: smooth metal, turned in rings, darker toward the crown
        an=S['axis'];ca,sa=math.cos(an[2]),math.sin(an[2]);u=(wx-an[0])*ca+(wy-an[1])*sa;v=-(wx-an[0])*sa+(wy-an[1])*ca
        bl=.33-.0022*u-.0036*v+deepk*.8+(noise((H,W),40,57)-.5)*.10;B=np.digitize(bl,[.13,.21,.29,.37,.46])+1;ru=(u+v*v*.0022)%19;B=np.where(ru<1.2,np.minimum(7,B+1),np.where((ru>=1.2)&(ru<2.4),np.maximum(1,B-1),B))
        B=np.where((h2(np.floor(v*1.1).astype(int),0*row,58)<.10)&(noise((H,W),30,59)>.5),np.maximum(1,B-1),B)
    else:# inside an organ: ranks of pipes and the rods that worked them
        pw=9.;pc=np.floor(wx/pw).astype(int);fxp=wx-pc*pw;tall=S['pipes'][0]+ (S['pipes'][1]-S['pipes'][0])*h2(pc,pc*0,61);prof=np.array([1,3,5,7,6,5,4,3,2])[np.clip(fxp,0,8).astype(int)]
        B=np.where(wy<tall,prof,np.digitize(bl,[.2,.3,.4])+1);B=np.where((wy<tall)&(wy>tall-1.2),7,B);mo=np.abs(wy-(S['pipes'][2]+8*h2(pc,pc*0,62)));B=np.where((mo<2.6)&(fxp>2)&(fxp<7)&(wy<tall),1,B);B=np.where((mo>=2.6)&(mo<3.4)&(fxp>2)&(fxp<7)&(wy<tall),6,B)
        B=np.where(~pool&(B>1),B-1,B)
    # niches in the wall, with someone's remains in them
    def stamp(A,sp,X,Y,key):
        for a_,ln in enumerate(sp):
            for b_,ch_ in enumerate(ln):
                if ch_ in key and 0<=Y+a_<H and 0<=X+b_<W:A[Y+a_,X+b_]=key[ch_]
    for k_,(nx_,ny_,nw,nh,sk) in enumerate(S.get('niche',[])):
        X0,Y0=P([(nx_-nw/2,ny_+nh)])[0];X1,Y1=P([(nx_+nw/2,ny_)])[0];r_=(X1-X0)//2;c_=(X0+r_,Y0+r_)
        nm=np.zeros((H,W),np.uint8);cv2.circle(nm,c_,r_,1,-1);nm[Y0+r_:Y1,X0:X1+1]=1;ring=cv2.dilate(nm,np.ones((3,3),np.uint8),iterations=3)>0;nm=nm>0;rg=ring&~nm&(yy<Y1)
        ang=np.floor((np.arctan2(yy-c_[1],xx-c_[0])+math.pi)*4).astype(int);seg=np.where(yy<c_[1],ang,100+(yy-c_[1])//11);B=np.where(rg,np.where(h2(seg,seg*0,k_)<.4,4,5),B);B=np.where(rg&((yy>=c_[1])&((yy-c_[1])%11==0)|(yy<c_[1])&(((np.arctan2(yy-c_[1],xx-c_[0])+math.pi)*4)%1<.10)),2,B)
        B=np.where(nm,1,B);B=np.where(nm&(xx>X1-5)&(yy>Y0+r_*.6),3,B);B[Y1:Y1+2,X0-5:X1+6]=6;B[Y1+2:Y1+4,X0-5:X1+6]=2
        w_=len(SKULL[0])
        for q_ in range(sk):
            sp=SKULL if h2(q_,k_,5)<.6 else [s_[::-1] for s_ in SKULL];stamp(B,sp,int((X0+X1)//2-(sk*(w_-1))//2+q_*(w_-1)),Y1-len(SKULL),dict(x=1,h=6,s=4,k=1))
    B=np.clip(B,1,7);bi=np.zeros((H,W),np.uint8)
    def bar(p,q,w,c):
        cv2.line(bi,tuple(P([p])[0]),tuple(P([q])[0]),1,int(w*K)+3);cv2.line(bi,tuple(P([p])[0]),tuple(P([q])[0]),int(c)-1,int(w*K));dx,dy=(-1,0) if abs(p[0]-q[0])<abs(p[1]-q[1]) else (0,-1);h_=int(w*K/2-1)
        for k_,cc in((h_,c+1),(h_-2,c)):A=P([p])[0]+[dx*k_,dy*k_];C=P([q])[0]+[dx*k_,dy*k_];cv2.line(bi,tuple(A),tuple(C),int(cc),2 if cc==c else 1)
    irs=S.get('iron',[])
    for s in irs:bar(s[0],s[1],s[2],5)
    for a_ in range(len(irs)):# a riveted plate wherever two of them meet
        for b_ in range(a_+1,len(irs)):
            (p1,p2,w1),(p3,p4,w2)=irs[a_],irs[b_];d1=(p2[0]-p1[0],p2[1]-p1[1]);d2=(p4[0]-p3[0],p4[1]-p3[1]);cr_=d1[0]*d2[1]-d1[1]*d2[0]
            if abs(cr_)<1e-6:continue
            s_=((p3[0]-p1[0])*d2[1]-(p3[1]-p1[1])*d2[0])/cr_;t_=((p3[0]-p1[0])*d1[1]-(p3[1]-p1[1])*d1[0])/cr_
            if not(-.02<=s_<=1.02 and -.02<=t_<=1.02):continue
            X,Y=P([(p1[0]+d1[0]*s_,p1[1]+d1[1]*s_)])[0];g_=int(max(w1,w2)*K/2)+3;cv2.rectangle(bi,(X-g_-1,Y-g_-1),(X+g_+1,Y+g_+1),1,-1);cv2.rectangle(bi,(X-g_,Y-g_),(X+g_,Y+g_),4,-1);cv2.line(bi,(X-g_,Y-g_),(X+g_,Y-g_),6,1);cv2.line(bi,(X-g_,Y-g_),(X-g_,Y+g_),5,1)
            for ex in(-1,1):
                for ey in(-1,1):
                    a2,b2=X+ex*(g_-3),Y+ey*(g_-3);cv2.rectangle(bi,(a2,b2),(a2+1,b2+1),6,-1);cv2.line(bi,(a2,b2+2),(a2+2,b2+2),2,1)
    B=np.where(bi>0,np.where(pool|(bi<4),bi,bi-1),B)
    for s in S.get('chain',[]):# x, top, length
        X,Y=P([(s[0],s[1])])[0]
        for k_ in range(int(s[2]*K)):
            y_=Y+k_;q_=k_%10
            if not 0<=y_<H:continue
            if q_<6:B[y_,X-3:X+4]=[1,5 if 0<q_<5 else 6,1 if 0<q_<5 else 5,1 if 0<q_<5 else 5,1 if 0<q_<5 else 5,4 if 0<q_<5 else 4,1]
            else:B[y_,X-1:X+2]=[1,6,1]
    for f in S.get('back',[]):f(B,P,cv2,K)
    # the thickness of the wall: its broken end, seen on every side of the hole. Lit where it faces the light, black where it hangs over
    d_r,d_l,d_u,d_d=reach(sol,1,0),reach(sol,1,1),reach(sol,0,1),reach(sol,0,0);wd=np.minimum(d_r+d_l,400);hd=np.minimum(d_u+d_d,400);cfa=np.floor((wx+z*.75)/19).astype(int)*0+xx//31
    thin=np.where(bite,.62,1.)*S.get('wall',1.);qy=yy//11;Tr=np.minimum((9+6*h2(row,row*0,61)+2.4*h2(qy,qy*0,64))*thin*K/1.35,.24*wd);Tl=np.minimum((6+5*h2(row,row*0,62)+2.4*h2(qy,qy*0,65))*thin*K/1.35,.18*wd);Tu=np.minimum((5+5*h2(cfa,cfa*0,63)+2.2*h2(xx//13,xx*0,66))*thin*K/1.35,.24*hd);Td=np.full((H,W),5.5*K*.8)
    ns=np.stack([d_r/np.maximum(Tr,1),d_l/np.maximum(Tl,1),d_u/np.maximum(Tu,1),np.where(bite,99,d_d/Td)]);wh=ns.argmin(0);mn=ns.min(0);hz=room|bite;fc=(tidy(room&~sol&(mn<=1),90)|tidy(bite&~sol&(mn<=1),520))&hz&~sol
    jy2=(fy*ch<.8);bk=h2(row,wh,67);bk2=h2(cfa,wh,68)
    fr=np.where(bk<.3,5,6);fr=np.where(jy2,3,np.where(fy*ch>ch-1.2,np.minimum(7,fr+1),fr));fr=np.where((mn>.72)&(h2(xx//4,yy//4,69)<.5),fr-1,fr)
    fl2=np.where(bk<.5,3,4);fl2=np.where(jy2,1,fl2);fu2=np.where(bk2<.5,2,3);fu2=np.where((xx%31)<1,1,fu2)
    qf=np.floor((wx+wy*.0)/13).astype(int);ff=np.where(h2(qf,qf*0,74)<.35,4,5);ff=np.where((wx%13)<.6,3,ff);ff=np.where(mn>.55,np.maximum(3,ff-1),ff)
    if kind=='cast':fr=np.where(mn<.35,7,6);fl2=np.where(mn<.4,4,3);fu2=np.where(mn<.4,3,2);ff=np.where(mn<.4,6,5)
    Fc=np.choose(wh,[fr,fl2,fu2,ff]);line=hz&~sol&(mn>1)&(cv2.dilate(fc.astype(np.uint8),np.ones((3,3),np.uint8))>0)
    B=np.where(line,1,B);B=np.where(fc,Fc,B)
    # its shadow on whatever's behind
    sh1=np.roll(np.roll(fc|sol,5,0),4,1)&hz&~fc&~sol&~line;B=np.where(sh1&(B>1),B-1,B)
    # what fell: broken blocks heaped against the walls
    for i,(fa,fb,fy_) in enumerate(floors):
        r=np.random.RandomState(700+i);ln=fb-fa;spots=[]
        for e_,sg in((fa,1),(fb,-1)):
            for k in range(int(r.randint(4,8)*min(1,ln/90)*S.get('rubble',1)+1.5)):spots.append((e_+sg*(3+abs(r.normal(0,1))*min(20,ln*.13)),r.uniform(.6,1.15)))
        for k in range(int(ln/60)):spots.append((r.uniform(fa+8,fb-8),r.uniform(.35,.7)))
        spots.sort(key=lambda q:-q[1])
        for x_,s_ in spots:
            w_,h_=r.uniform(5,11)*s_,r.uniform(3.5,8)*s_;edge=min(x_-fa,fb-x_);y_=fy_+max(0,(12-edge))*r.uniform(0,.45)*(s_>.55);k1,k2,k3=r.uniform(-.3,.3,3)
            q=P([(x_-w_/2,y_),(x_-w_/2*(1+k1*.5),y_+h_*(.7+k2)),(x_-w_*.12,y_+h_),(x_+w_/2*(.8+k3*.5),y_+h_*(.85+k1)),(x_+w_/2,y_)]);tm=np.zeros((H,W),np.uint8);cv2.fillPoly(tm,[q],1);tm=(tm>0)&hz&~sol
            ed=(cv2.dilate(tm.astype(np.uint8),np.ones((3,3),np.uint8))>0)&~tm&hz&~sol;up_=tm&~np.roll(tm,2,0);rg_=tm&(xx>P([(x_+w_*.16,0)])[0][0]);B=np.where(ed,1,B);B=np.where(tm,4,B);B=np.where(rg_,3,B);B=np.where(up_,6 if s_>.5 else 5,B)
    keepb=bite&fc
    B=np.where(hol&(on&~beh|~on)|keepb,B,0);B=np.where(beh,np.where(tb>=10,np.clip(tb-2,8,10),np.clip(tb-1,2,7)),B)
    OUT.mkdir(exist_ok=True)
    def save(A,pal,fn):
        im=Image.fromarray(A.astype(np.uint8),'P');im.putpalette(sum((list(c) for c in pal),[])+[0]*(768-3*len(pal)));im.save(OUT/fn,transparency=0,optimize=True)
    see=(B>0)|sol;ed_=(B>0)&~sol&~(sh(see,0,1,False)&sh(see,0,-1,False)&sh(see,1,0,False)&sh(see,-1,0,False));B=np.where(ed_,1,B)# where the back wall itself is torn off against the sky
    save(t,PAL,name+'-art.png');save(B,BPAL,name+'-back.png')
    # what the light reads as depth: the drawing's own light and dark, as on every other piece. The sculpt's real depth is what rounded them off
    lu=np.array([.299*c[0]+.587*c[1]+.114*c[2] for c in PAL]);hg=cv2.resize((np.where(sol,lu[t],0)).astype('f4'),(W//K,H//K),interpolation=cv2.INTER_AREA)*.65+30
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
