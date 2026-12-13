import numpy as np, json
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import common as C, os
HYB=os.environ.get('MODE')=='hybrid'
D=C.load('a');base=D['F2'];aA,aM=D['aA'],D['aM'];wl=D['wl'];m_=D['meta']
Hh,Ww=720,1280;yy,xx=np.mgrid[0:Hh,0:Ww].astype(np.float32)
mx=1280*.74-m_['cam']['x']*.03*m_['scale'];my=720*.22-m_['cam']['y']*.03*m_['scale'];mr=84.
def blur(a,s):return nd.gaussian_filter(a,(s,s,0) if a.ndim==3 else s)
def kuwahara(img,r):
    k=r+1;L=C.lum(img);best=None;bv=None
    for oy in (-1,1):
        for ox in (-1,1):
            sh=(oy*(k//2),ox*(k//2))
            U=lambda a:np.roll(nd.uniform_filter(a,k),sh,(0,1))
            mu=np.stack([U(img[...,c]) for c in range(3)],2)
            var=U(L*L)-U(L)**2
            if best is None:best,bv=mu,var
            else:
                sel=var<bv;best=np.where(sel[...,None],mu,best);bv=np.minimum(bv,var)
    return best
# ---- painted sky
t=np.clip(yy/wl,0,1)
top,mid,hor=C.hexc('#0a0e1e'),C.hexc('#262a47'),C.hexc('#5b3f5c')
sky=np.where((t<.6)[...,None],top+(mid-top)*(t/.6)[...,None],mid+(hor-mid)*((t-.6)/.4)[...,None])
d=np.hypot(xx-mx,yy-my)
glow=np.exp(-np.clip(d-mr,0,None)/120.)*.55+np.exp(-np.clip(d-mr,0,None)/18.)*.35
sky=sky+glow[...,None]*C.hexc('#9fb2d8')*.6
cl=C.vnoise((Hh,Ww),140,5,5);cl2=C.vnoise((Hh,Ww),60,8,4)
clouds=np.clip((cl*.7+cl2*.3-.48)*3.2,0,1)*np.clip(1-t*1.1,0,1)**.5
lit=np.exp(-d/260.)
cloudcol=C.hexc('#151a30')*(1-lit[...,None])+C.hexc('#8a96b8')*lit[...,None]
sky=sky*(1-clouds[...,None]*.75)+cloudcol*clouds[...,None]*.75
disc=np.clip(mr-d+.8,0,1.6)/1.6
mt=C.vnoise((Hh,Ww),14,2,4)
lx,ly=(xx-mx)/mr,(yy-my)/mr
ms=np.clip(.62+.38*(lx*.5-ly*.55)+(mt-.5)*.35,0,1)
mooncol=C.hexc('#7f88a6')*(1-ms[...,None])+C.hexc('#f1f3f8')*ms[...,None]
veil=np.clip((C.vnoise((Hh,Ww),30,11,3)-.5)*2.5,0,1)*.45
mooncol=mooncol*(1-veil[...,None])+C.hexc('#3b4466')*veil[...,None]
sky=sky*(1-disc[...,None])+mooncol*disc[...,None]
# ---- far: aerial perspective, softened, fog banks
far=np.clip(aA-aM,0,1)
fogc=C.hexc('#4a4f72')
fb=base if HYB else blur(base,1.2);fbL=C.lum(fb)[...,None]
farcol=(fb*.7+fogc*.3+(fbL-.2)*.3) if HYB else fb*.45+fogc*.55+(fbL-.2)*.25
img=sky*(1-aA[...,None])+0  # sky where nothing covers it
img=img+farcol*far[...,None]
# ---- main: painterly brushwork, then light from shape
mk=base.copy() if HYB else kuwahara(kuwahara(base,3),2)
L=C.lum(mk)[...,None]
mk=np.clip((mk-L)*1.3+L,0,1)                       # richer colour
if HYB:
    L2=C.lum(mk)[...,None];mk=np.clip(mk*(np.clip((L2-.045)*1.25,0,1)/(L2+1e-4)),0,1)
mk=np.clip(mk*1.05+np.array([.004,.006,.02]),0,1)
M=(aM>.5).astype(np.float32)
inside=nd.distance_transform_edt(M)
hgt=np.clip(inside,0,9)/9.;hgt=nd.gaussian_filter(hgt,1.6)
gy_,gx_=np.gradient(hgt)
Lx,Ly=.62,-.72
shade=np.clip((-gx_*Lx-gy_*Ly)*9,-1,1)              # bevel facing the moon
rim=np.clip(shade,0,1)**1.2*(1-np.clip(inside/7,0,1))
moonlight=C.hexc('#b9c8ee')
mk=mk*(1+np.clip(shade,-1,0)[...,None]*.45)+moonlight*rim[...,None]*(.45 if HYB else .85)
ao=np.clip(inside/40,0,1)[...,None];mk=mk*(1-ao*.25)
# neon bounce: coloured light spilling onto nearby stone
em=(base.max(2)-base.min(2)>.35)&(base.max(2)>.5)
emc=base*em[...,None]
spill=blur(emc,14)*2.2+blur(emc,40)*2.5
mk=mk+spill*mk*3.0*M[...,None]
img=img*(1-aM[...,None])+mk*aM[...,None]
# ---- low mist hugging the waterline and the foot of the ruins
mist=C.vnoise((Hh,Ww),90,21,4);h=np.clip(1-np.abs(yy-(wl-26))/70,0,1)**1.4
ma=np.clip((mist-.35)*1.6,0,1)*h*.55
img=img*(1-ma[...,None])+C.hexc('#7d86aa')*ma[...,None]
# second veil between far and near layers
ma2=np.clip((C.vnoise((Hh,Ww),160,31,3)-.45)*1.5,0,1)*np.clip(1-np.abs(yy-wl*.62)/140,0,1)*.28*(1-aM)
img=img*(1-ma2[...,None])+C.hexc('#6a6f95')*ma2[...,None]
# ---- troopers: the game's own rig captured at 2x, pasted at 2x size with rim light
tro=json.load(open('a_tro.json'))
for k,tt in enumerate(m_['troopers']):
    on=np.asarray(Image.open(f'a_tr{k}_on.png').convert('RGB')).astype(np.float32)/255
    off=np.asarray(Image.open(f'a_tr{k}_off.png').convert('RGB')).astype(np.float32)/255
    a=np.clip((np.abs(on-off).sum(2)-.04)*4,0,1)
    a=nd.grey_closing(a,size=2)
    lab,n=nd.label(a>.3)
    if n>1:
        sz=nd.sum(a>.3,lab,range(1,n+1));a=a*np.isin(lab,1+np.argsort(sz)[-1:])
    col=np.clip(on*1.15,0,1)
    # rims: moon on the top right, faction colour on the back
    ah=nd.gaussian_filter(a,1.2);gyy,gxx=np.gradient(ah)
    mr_=np.clip((-gxx*Lx-gyy*Ly)*3,0,1)*a
    tc=C.TEAMC[tt['team']];back=np.clip((gxx*tt['face']*1)*3,0,1)*a
    col=col+moonlight*mr_[...,None]*.9+tc*back[...,None]*.9
    gl=nd.gaussian_filter(a,5)[...,None]*tc*.18
    if (a>.3).sum()<30:
        # not in its close capture (camera clamp at the map edge): enlarge the 1x sprite instead
        x,y=int(tt['x']),int(tt['y']);x0,y0=max(0,x-40),max(0,y-44);sub=D['tr'][y0:y+4,x0:x+40]
        if sub.sum()<20:continue
        on=np.zeros((160,160,3),np.float32);a=np.zeros((160,160),np.float32)
        big=np.asarray(Image.fromarray((base[y0:y+4,x0:x+40]*255).astype(np.uint8)).resize((sub.shape[1]*2,sub.shape[0]*2),Image.LANCZOS)).astype(np.float32)/255
        bm=np.asarray(Image.fromarray((sub*255).astype(np.uint8)).resize((sub.shape[1]*2,sub.shape[0]*2),Image.BILINEAR)).astype(np.float32)/255
        on[:big.shape[0],:big.shape[1]]=big[:160,:160];a[:bm.shape[0],:bm.shape[1]]=bm[:160,:160]
        col=np.clip(on*1.15,0,1);ah=nd.gaussian_filter(a,1.2);gyy,gxx=np.gradient(ah)
        mr_=np.clip((-gxx*Lx-gyy*Ly)*3,0,1)*a;tc=C.TEAMC[tt['team']];back=np.clip((gxx*tt['face'])*3,0,1)*a
        col=col+moonlight*mr_[...,None]*.9+tc*back[...,None]*.9;gl=nd.gaussian_filter(a,5)[...,None]*tc*.18
    yy3,xx3=np.nonzero(a>.3);fyb=yy3.max();cxm=int(np.median(xx3[yy3>fyb-25]))
    X0=int(tt['x'])-cxm;Y0=int(tt['y'])-fyb
    ys,xs=slice(max(0,Y0),min(Hh,Y0+160)),slice(max(0,X0),min(Ww,X0+160))
    sy0,sx0=ys.start-Y0,xs.start-X0;hh,ww=ys.stop-ys.start,xs.stop-xs.start
    if hh<=0 or ww<=0:continue
    A=a[sy0:sy0+hh,sx0:sx0+ww,None]
    img[ys,xs]=img[ys,xs]+gl[sy0:sy0+hh,sx0:sx0+ww]
    img[ys,xs]=img[ys,xs]*(1-A)+col[sy0:sy0+hh,sx0:sx0+ww]*A
# ---- god rays from the moon, occluded by the scene
src=np.clip(C.lum(img)-.35,0,1)*(1-aA)
src=np.maximum(src,np.clip(1-d/(mr*1.05),0,1))
acc=np.zeros_like(src);N=48;dec=1.
for i in range(N):
    f=i/N*.55
    acc+=nd.map_coordinates(src,[yy+(my-yy)*f,xx+(mx-xx)*f],order=1)*dec;dec*=.965
rays=acc/N
img=img+rays[...,None]*C.hexc('#a8b7de')*.55*(yy<wl)[...,None]
# ---- water: rippled, softened reflection with the game's neon streaks
above=img[:wl][::-1]
R=np.zeros((Hh-wl,Ww,3),np.float32)
for r in range(Hh-wl):
    k=r;src_r=min(k,above.shape[0]-1)
    off=np.sin(k*.22+np.arange(Ww)*.012)*min(3.5,.5+k*.03)+np.sin(k*.07+1)*1.5
    xi=np.clip((np.arange(Ww)+off).astype(int),0,Ww-1)
    R[r]=above[src_r][xi]
R=nd.uniform_filter(R,(9,3,1))
fres=np.clip(.5-np.arange(Hh-wl)/(Hh-wl)*.4,.1,1)[:,None,None]
water=R*fres+C.hexc('#060a16')*(1-fres)
wb=base[wl:];streak=np.clip((wb.max(2)-wb.min(2)-.12)*2.5,0,1)[...,None]*wb
water=water+blur(streak,1.5)*1.3
img[wl:]=water
img[wl-1:wl+1]=img[wl-1:wl+1]*.5+C.hexc('#8b97bd')*.5
# ---- bloom on everything bright
L=C.lum(img);br=np.clip(img-.45,0,1)*(L>.45)[...,None]
img=img+blur(br,4)*.8+blur(br,16)*.6+blur(br,48)*.45
# ---- grade: filmic shoulder, vignette, faint grain
img=img/(1+img*.35)*1.18
v=1-np.clip(((xx-640)/760)**2+((yy-380)/520)**2,0,1)*.55;img=img*v[...,None]
img=img+(np.random.default_rng(1).random((Hh,Ww,1)).astype(np.float32)-.5)*.018
# ---- name tags: thin and quiet
im=Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8));dr=ImageDraw.Draw(im)
fnt=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',10)
for tt in m_['troopers']:
    if not(0<=tt['x']<1280):continue
    x,y=tt['x'],tt['y']-72;c=tuple(int(v*255) for v in C.TEAMC[tt['team']])
    txt=tt['name'].upper();w=dr.textlength(txt,font=fnt)
    dr.text((x-w/2+1,y+1),txt,font=fnt,fill=(0,0,0))
    dr.text((x-w/2,y),txt,font=fnt,fill=(225,228,238))
    dr.rectangle([x-w/2,y+13,x+w/2,y+14],fill=(20,22,30));dr.rectangle([x-w/2,y+13,x+w/2,y+14],fill=c)
im.save('out/look-c-hybrid.png' if HYB else 'out/look-b-painterly.png');print('ok')
