"""Ash Legion from the approved concept (docs/img/trooper-parts/concepts-target.png), at the size and on the joints the live trooper has.
TORSO round the hip (0,0), shoulder (-3,-12). ARM round the shoulder, elbow (3,8), hand (14,11). THIGH round the hip, knee (-1,11). SHIN round the knee, sole at 12."""
from px import *
R['st']=['#0d0b10','#1a161d','#2c2630','#453c46','#6a5e69','#a0939b','#cfc4c6']
R['cl']=['#2c0912','#4d101c','#7a1a2d','#a92c42','#cf4a5e']
def n(m,dx,dy):return ndi.shift(m.astype(np.uint8),(dy,dx),order=0)>0
def plate(p,pts,ramp='st',mid=3,hi=5,lo=1,seam=True,curve=False,turn=0,hlite=True):
    """one piece of armour: a lit upper lip, a flat face that darkens downwards and away, a shadowed under edge. Seams between plates are deep tone, ink only against the air"""
    m=p.mask(pts,curve) if not isinstance(pts,np.ndarray) else pts
    if not m.any():return m
    r=[hx(c) for c in R[ramp]]
    if seam:
        o=ndi.binary_dilation(m,[[0,1,0],[1,1,1],[0,1,0]])&~m;p.c[o]=np.where(p.a[o][:,None],np.array(r[0]),np.array(INK));p.a|=o;p.e[o]=0
    ys,xs=np.nonzero(m);Y,X=np.mgrid[0:p.h,0:p.w];h=max(1,ys.max()-ys.min());w=max(1,xs.max()-xs.min())
    v=(Y-ys.min())/h*.75+(X-xs.min())/w*turn;t=np.full(m.shape,mid);t[v>.62]=mid-1;t[v>1.05]=mid-2
    up=m&~n(m,0,1);dn=m&~n(m,0,-1);rt=m&~n(m,-1,0)
    t[rt]=np.minimum(t[rt],mid-1);t[dn]=lo
    if hlite:t[up]=hi
    t=np.clip(t,0,len(r)-1)
    for i in range(len(r)):p.c[m&(t==i)]=r[i]
    p.a|=m;p.e[m]=0;return m
def cloth(p,pts,folds=(),lights=(),curve=True):
    m=p.mask(pts,curve);r=[hx(c) for c in R['cl']];o=ndi.binary_dilation(m,[[0,1,0],[1,1,1],[0,1,0]])&~m;p.c[o]=INK;p.a|=o;p.e[o]=0
    ys,_=np.nonzero(m);Y,X=np.mgrid[0:p.h,0:p.w];v=(Y-ys.min())/max(1,ys.max()-ys.min());p.c[m]=r[2];p.c[m&(v>.72)]=r[1];p.a|=m;p.e[m]=0
    for a in lights:p.put(p.line(a,1.1,True)&m,R['cl'][3])
    for a in folds:p.put(p.line(a,1.1,True)&m,R['cl'][0])
    up=m&~n(m,0,1);p.c[up&(v<.55)]=r[4];return m
def ash():
    # measured off the concept: 11.3 of its pixels to one of ours, hip at (250,391)
    t=Pic(100,96,50,62)
    # the cape: one sheet, two big folds, a torn hem
    cloth(t,[(-3,-18),(-7.6,-14),(-10,-5),(-13.4,2),(-19,9),(-20.6,14.6),(-16.6,12.6),(-16.6,18.6),(-12,14.4),(-9.4,18.4),(-6.6,13),(-3,4),(0,-14)],
        folds=[[(-5,-8),(-8.4,3),(-13,14)],[(-5.8,-8),(-9.2,3),(-13.8,13.6)]],lights=[[(-8,-9),(-11.6,1),(-17.6,11)],[(-7.2,-9),(-10.6,1.4),(-16.4,11.6)],[(-3,-4),(-5,5),(-9,14)]])
    # the pack: dark iron, set low so the helm stands clear of it
    plate(t,[(-12.8,-21.6),(-9.8,-21.6),(-9.8,-19),(-12.8,-19)],mid=2,hi=4);plate(t,[(-12.6,-9),(-9.8,-9),(-9.2,-6),(-13.2,-6)],mid=2,hi=3)
    plate(t,[(-14,-18.6),(-12.6,-20),(-9.4,-20),(-8,-18.6),(-8,-10),(-9.4,-9),(-12.6,-9),(-14,-10)],mid=2,hi=4,turn=.2)
    for k,y in enumerate((-18,-16,-14,-12)):t.gpx([(-12,y),(-11,y)],255 if k<3 else 190)
    # the skirt: long plates lapping down and forward, the red tabard hung in the gap
    plate(t,[(5.4,-4),(7.4,-3),(8,4),(7.4,10),(5,7)],mid=2,hi=3)
    plate(t,[(-3,4),(5,4),(5.6,10),(3,13),(0,10)],mid=2,hi=3)
    plate(t,[(-7,6),(-1,4),(1,9),(-3,13.6),(-7.6,12)],mid=3,hi=4)
    plate(t,[(-6.8,1.4),(0,-1),(1.4,5),(-3,9.6),(-7.6,8)],mid=3,hi=5)
    plate(t,[(-5.6,-4),(1,-5.4),(1.8,.6),(-3,4.4),(-6.8,3)],mid=3,hi=5)
    cloth(t,[(1.8,-6),(5.6,-6),(6.4,2),(6.8,8.6),(4.8,6.4),(2.4,5)],folds=[[(3.4,-5),(4,5)]],lights=[[(4.8,-5),(5.8,6)]],curve=False)
    # waist and breast
    plate(t,[(-4.4,-11),(5,-11),(5.4,-7),(-4.8,-6)],mid=2,hi=3)
    plate(t,[(-5,-7.6),(5.8,-8.4),(6,-6),(-5.2,-5)],mid=4,hi=5)
    plate(t,[(-5,-17),(4.4,-18),(6.6,-15),(6,-11.6),(3,-9.6),(-4.4,-10)],mid=3,hi=4,turn=.2)
    plate(t,[(1.4,-17.4),(4.6,-17.8),(6.8,-15),(6,-11.4),(3.4,-9.6),(1.6,-12)],mid=4,hi=5,turn=.3)
    t.gpx([(4,-16),(4,-15),(5,-14),(4,-14),(4,-13)],255);t.gpx([(5,-15),(5,-13),(4,-12)],150)
    plate(t,[(6.4,-16),(8,-14.6),(8.4,-10),(7,-9.6)],mid=2,hi=3)                               # the far arm's edge
    cloth(t,[(-8,-13.6),(-8.8,-17.6),(-6.6,-21.4),(-2,-22.4),(3.6,-19.4),(5,-17.4),(1,-16.8),(-2.6,-14.6),(-5,-11),(-7.4,-10.4)],folds=[[(-6.6,-16.4),(-2.6,-17.4),(3.4,-17.8)],[(-6.8,-12.6),(-4,-14)]],lights=[[(-7,-18.6),(-3,-19.6),(1,-19)],[(-7,-14.6),(-4,-15.6)]])
    # helm, narrow and forward: three swept blades, a long brow, the slit cut on a slope, a closed jaw
    plate(t,[(0,-21.4),(4.6,-20.8),(4.8,-18.4),(0,-18.6)],mid=2,hi=3)
    for pts in([(0,-24.6),(-8.6,-23.6),(-1.4,-21)],[(0,-28),(-10.4,-28.4),(-2,-24.4)],[(2,-31.6),(-9,-34.6),(-2,-28)]):plate(t,pts,mid=4,hi=6,lo=2)
    plate(t,[(-3.4,-26),(-2,-29.6),(1,-31.6),(4.4,-30),(6,-27),(6,-23),(4.4,-20),(1,-20),(-2.6,-22.6)],mid=3,hi=4,turn=.25)
    plate(t,[(-1,-30.8),(1.4,-31.8),(4.6,-30),(6.8,-26.4),(3,-27.2),(-1,-28)],mid=4,hi=5)
    t.put(t.mask([(.4,-27),(7,-25.4),(7,-23.4),(1,-25)]),R['st'][0]);t.glow(t.line([(1.6,-26),(6.4,-24.6)],1.),255);t.gpx([(3,-26),(4,-26),(5,-26),(6,-26),(6,-25),(5,-25),(4,-25)],255)
    plate(t,[(2,-23.8),(6,-23),(5.2,-20.4),(3.4,-19.6),(1.8,-21)],mid=4,hi=5)
    a=Pic(48,44,14,12)
    plate(a,[(-2.6,1),(2.2,1),(4.4,7),(3,9.6),(-.6,8.6)],mid=2,hi=3)
    plate(a,[(1,5.8),(4.4,5.6),(12.4,8.4),(12.8,12),(4,12.2),(.6,10.6)],mid=3,hi=5)
    for x in(6,9):a.put(a.line([(x,6.6),(x+.6,12)],.8),R['st'][0])
    plate(a,[(-.8,6),(2.4,5.4),(3.4,8.6),(2,11),(-.6,10)],mid=4,hi=5)
    plate(a,[(12,8.4),(15.4,9),(16.6,10.4),(15.8,12.6),(12.4,12.6)],mid=2,hi=4);a.px([(14,11),(15,12)],R['st'][0])
    plate(a,[(-3.8,2.6),(3.4,2.4),(3,5.4),(-.6,6.8),(-3.6,5)],mid=2,hi=4)
    plate(a,[(-4.6,-.6),(4.2,-.8),(4,2.8),(0,4.2),(-4.4,2.4)],mid=3,hi=4)
    plate(a,[(-4.8,-.6),(-3.8,-3.6),(-.4,-4.8),(3,-3.8),(4.6,-1),(4,.8),(-4.6,.8)],mid=4,hi=5,turn=.2)
    th=Pic(30,24,14,5)
    plate(th,[(-4,-1),(2.6,-1),(2.6,6),(2,12),(-4,12),(-4.4,5)],mid=2,hi=3,turn=.3);plate(th,[(-4.4,3),(2.6,4.4),(2.2,9),(-4,8)],mid=3,hi=4,turn=.3)
    s=Pic(34,26,14,6)
    plate(s,[(-3.4,0),(2.4,0),(2.6,8),(-3.6,8)],mid=3,hi=4,turn=.5);s.put(s.line([(-3,5.4),(2.4,5.8)],.8),R['st'][0])
    plate(s,[(-3.8,-1.8),(2.4,-2.2),(3.4,.6),(2,2.6),(-2.4,2.2)],mid=4,hi=5)
    plate(s,[(-4.2,8),(2.8,8),(5.6,10),(6.6,12.4),(-4.4,12.4)],mid=3,hi=5);s.put(s.line([(-4.4,12),(6.6,12)],.7),R['st'][0]);s.put(s.line([(2.6,8.6),(2.4,11)],.8),R['st'][1])
    return t,a,th,s
ALL=[('Ash Legion','#ff2e88',ash)]
