import numpy as np
from scipy import ndimage as nd
from PIL import Image
import common as C
D=C.load('a');P=3;GW,GH=427,240
base=D['F2']
ys=(np.arange(GH)*P+1).clip(0,719);xs=(np.arange(GW)*P+1).clip(0,1279)
S=lambda a:a[ys][:,xs]
b=S(base);aA=S(D['aA']);aM=S(D['aM']);wlr=D['wl']//P
yy,xx=np.mgrid[0:GH,0:GW]
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.
bay=BAY[yy%4,xx%4]
# ---- sky: banded ramp, ordered dither between bands
ramp=[C.hexc(h) for h in ['#080b17','#0d1226','#131a33','#1b2340','#252e50','#313b62','#404a74']]
t=np.clip(yy/(wlr*1.05),0,.999)*(len(ramp)-1)
i0=np.floor(t).astype(int);fr=t-i0;i1=np.minimum(i0+(fr>bay),len(ramp)-1)
sky=np.array(ramp)[i1]
# stars
rng=np.random.default_rng(3)
for _ in range(70):
    x,y=rng.integers(0,GW),rng.integers(0,int(wlr*.45));sky[y,x]=C.hexc('#8792b5') if rng.random()<.7 else C.hexc('#c9d2ec')
# moon: find the bright disc in the base frame
m_=D['meta'];cx=1280*.74-m_['cam']['x']*.03*m_['scale'];cy=720*.22-m_['cam']['y']*.03*m_['scale']
mx,my,mr=cx/P,cy/P,25.5
d=np.hypot(xx-mx,yy-my)
for rr,col in [(mr+8,'#232b45'),(mr+4,'#2d3755')]:
    ring=(d<rr)&(d>=rr-1.0)
    sky[ring]=C.hexc(col)
disc=d<mr
lx,ly=(xx-mx)/mr,(yy-my)/mr
shade=np.clip(.55+.55*(lx*.55-ly*.6),0,1)  # lit from upper right
moonramp=np.array([C.hexc(h) for h in ['#6f7896','#9aa4be','#c3cbdd','#e4e9f3']])
cr=C.vnoise((GH,GW),6,9,2)
mi=np.clip((shade*3.2+(cr-.5)*1.6+bay*.6).astype(int),0,3)
sky[disc]=moonramp[mi][disc]
limb=disc&~nd.binary_erosion(disc)&(lx*.55-ly*.6>-.1);sky[limb]=C.hexc('#f4f6fb')
# pixel cloud bands across the moon
cn=C.vnoise((GH,GW),14,4,3)
for yc,th,col,a in [(my+mr*.55,5,'#2b3452',.5),(my+mr*.1,2.5,'#3b4666',.55)]:
    band=(np.abs(yy-yc)<th*(cn+.4))&(cn>a)&(np.abs(xx-mx)<mr*(3.2+cn*2))
    sky[band]=C.hexc(col);top=band&~np.roll(band,1,0);sky[top&(d<mr*2.2)]=C.hexc('#5d6a8c')
# ---- far parallax: 4-tone silhouettes, keep the neon
farm=(aA>.62)&(aM<.5)
fl=C.lum(b);fr_=np.array([C.hexc(h) for h in ['#0f1323','#151a2e','#1c223a','#252c48']])
q=np.clip(((fl-np.percentile(fl[farm],5))/(np.percentile(fl[farm],97)-np.percentile(fl[farm],5)+1e-3)*3.6+bay*.5).astype(int),0,3)
far=fr_[q]
sat=b.max(2)-b.min(2);neon=farm&(sat>.25)&(b.max(2)>.35)
img=np.where(farm[...,None],far,sky)
img[neon]=np.clip(b[neon]*1.25,0,1)
# ---- main: grade then quantise to a curated palette
mainm=aM>.5
g=b.copy();L=C.lum(g)[...,None]
g=np.clip((g-L)*1.35+L,0,1)               # saturation
L0=C.lum(g)[...,None];L1=np.clip(.035+(L0-.06)*1.15,0.02,1);g=np.clip(g*(L1/(L0+1e-4)),0,1)  # deeper night, kept contrast
g=np.stack([nd.median_filter(g[...,k],size=2) for k in range(3)],2)  # clusters, not noise
g=g*0.92+np.array([.01,.012,.03])          # cool the blacks
pal=[]
for h in ['#07080f','#0f1220','#181c2e','#222840','#2e3552','#3c4566','#4f5a7d','#6a7698','#8d98b6','#b9c2d8',
          '#24162a','#3a1f3c','#5a2b55','#7f3b72','#ff2e88','#ffa6cf',
          '#0f2a34','#174652','#1f6f7c','#3ff3ff','#b8fbff',
          '#2a2414','#4a3c1c','#7a5a22','#c8862c','#ffb84a','#ffe7a6',
          '#1d2c18','#35522a','#97eb6a','#ffd84a','#6b2b1f','#b8452c']:pal.append(C.hexc(h))
pal=np.array(pal)
def quant(c):
    d=((c[...,None,:]-pal)**2*np.array([.9,1.2,.7])).sum(-1);return pal[d.argmin(-1)]
gm=quant(g)
img[mainm]=gm[mainm]
# rim light on top/right faces exposed to the moon, selective dark outline outside
M=mainm.copy()
ex=M&(~np.roll(M,1,0)|~np.roll(M,-1,1))
ex[0]=False
moon=C.hexc('#a9b8dd')
img[ex]=quant(np.clip(img[ex]*.45+moon*.55,0,1))
ex2=M&~ex&(~np.roll(M,2,0))
img[ex2]=quant(np.clip(img[ex2]*.75+moon*.25,0,1))
out=(~M)&nd.binary_dilation(M)&(yy<wlr)
img[out]=img[out]*.45+C.hexc('#05060c')*.55
# ---- water: stepped mirror with rippled rows
for r in range(wlr,GH):
    k=r-wlr;src=wlr-1-int(k*1.0)
    if src<0:src=0
    off=int(np.round(np.sin((k//2)*1.3)*min(1.5,k*.05)))
    row=np.roll(img[src],off,0)
    dark=.34-.2*min(1,k/50)
    img[r]=row*dark+C.hexc('#070b16')*(1-dark)
    if k%3==2:img[r]*=.72
# neon streaks from the game's own water lights
wb=b[wlr:];s2=(wb.max(2)-wb.min(2)>.18)&(wb.max(2)>.25)
img[wlr:][s2]=quant(np.clip(wb[s2]*1.1,0,1))[...]
img[wlr]=C.hexc('#5b6b92')
# ---- troopers: hand-placed 22x24 sprites, about twice today's on-screen size, one silhouette per faction
import sprites as SP
for t in D['meta']['troopers']:
    col,a=SP.sprite(t['team'])
    if t['face']<0:col,a=col[:,::-1],a[:,::-1]
    h,w=a.shape;ax,ay=int(round(t['x']/P)),int(round(t['y']/P))+1
    X0=ax-w//2+(-3 if t['face']>0 else 3);Y0=ay-h
    for (yy2,xx2),v in np.ndenumerate(a):
        Y,X=Y0+yy2,X0+xx2
        if v and 0<=Y<GH and 0<=X<GW:img[Y,X]=col[yy2,xx2]
    tc=C.TEAMC[t['team']];Y=Y0-3
    for dx in range(-2,3):
        if 0<=Y<GH and 0<=ax+dx<GW:img[Y,ax+dx]=tc
# ---- rain: a few exact two-pixel streaks
for _ in range(160):
    x,y=rng.integers(0,GW),rng.integers(0,wlr-2)
    if not mainm[y,x]:img[y,x]=img[y,x]*.6+C.hexc('#5c6787')*.4;img[min(y+1,GH-1),min(x+1,GW-1)]*=1.0
up=np.repeat(np.repeat(img,P,0),P,1)[:720,:1280]
C.save(up,'out/look-a-pixel.png')
C.save(np.repeat(np.repeat(img,2,0),2,1),'out/look-a-pixel-native.png')
print('ok',mx,my)
