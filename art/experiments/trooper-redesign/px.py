"""A small pixel-art drawing kit: clean shapes at 1x, hard tone steps, one dark outline. No blur, no downscaling."""
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
def hx(s):s=s.lstrip('#');return tuple(int(s[i:i+2],16) for i in(0,2,4))
R=dict(# dark -> light
 steel=['#15121c','#262231','#3a3547','#544e62','#777083','#a49dac'],
 iron =['#120f16','#201b24','#322b35','#483f49','#665a63','#8d7f86'],
 chrome=['#141722','#232a3b','#384359','#56647c','#8494aa','#c3d0dc'],
 cream=['#3a2b2e','#6b5550','#9c8474','#c9b397','#e8d9bd','#fff6e2'],
 gold =['#3d1f12','#74401a','#b06f1e','#dea02c','#f8cd55','#fff0a8'],
 ox   =['#22070f','#3f0b19','#651325','#8f1f33','#b93845','#dc6a63'],
 navy =['#0b1022','#141d3a','#213055','#344a78','#5470a0','#86a3c8'],
 sack =['#1b1716','#322a27','#4d4239','#6d5f50','#90816b','#b8a98d'],
 wood =['#1a0f0c','#33201a','#523527','#76503a','#9c7150','#c0966c'],
 bone =['#2a231f','#514539','#82745c','#b0a283','#d6cba8','#f2ead0'],
 dark =['#08070b','#0e0c12','#15121a','#1e1a25','#2a2533','#383243'])
INK=hx('#0b090f')
def smooth(p,n=10,closed=True):
    p=np.array(p,float);out=[];N=len(p)
    for i in range(N if closed else N-1):
        a,b,c,d=(p[(i-1)%N],p[i],p[(i+1)%N],p[(i+2)%N]) if closed else (p[max(i-1,0)],p[i],p[i+1],p[min(i+2,N-1)])
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    if not closed:out.append(p[-1])
    return out
class Pic:
    def __init__(s,w,h,ox,oy):s.w,s.h,s.ox,s.oy=w,h,ox,oy;s.c=np.zeros((h,w,3),np.uint8);s.a=np.zeros((h,w),bool);s.e=np.zeros((h,w),np.uint8);s.lk=np.zeros((h,w),bool)
    def mask(s,pts,curve=False):
        k=8;im=Image.new('L',(s.w*k,s.h*k));P=smooth(pts) if curve else pts
        ImageDraw.Draw(im).polygon([((x+s.ox+.5)*k,(y+s.oy+.5)*k) for x,y in P],fill=255)
        a=np.asarray(im,float).reshape(s.h,k,s.w,k).mean((1,3));return a>=118
    def line(s,pts,w=1.,curve=False):
        k=8;im=Image.new('L',(s.w*k,s.h*k));P=smooth(pts,closed=False) if curve else pts;d=ImageDraw.Draw(im);q=[((x+s.ox+.5)*k,(y+s.oy+.5)*k) for x,y in P]
        d.line(q,fill=255,width=max(1,int(w*k)),joint='curve');r=w*k/2
        for x,y in q:d.ellipse([x-r,y-r,x+r,y+r],fill=255)
        return np.asarray(im,float).reshape(s.h,k,s.w,k).mean((1,3))>=105
    def disc(s,x,y,rx,ry=None):
        ry=ry or rx;Y,X=np.mgrid[0:s.h,0:s.w];return ((X-s.ox-x)/rx)**2+((Y-s.oy-y)/ry)**2<=1
    def fill(s,m,ramp,lo=1,hi=4,L=(.35,-.9),bev=3.,flat=.0,ink=True,k=1.,bias=0.):
        """tone steps from a soft dome: the edge facing the light is bright, the far edge dark"""
        if not m.any():return m
        r=[hx(c) for c in R[ramp]] if isinstance(ramp,str) else ramp
        d=np.minimum(ndi.distance_transform_edt(np.pad(m,1))[1:-1,1:-1],bev);z=np.sqrt(np.clip(1-(1-d/bev)**2,0,1))*bev
        z=ndi.gaussian_filter(z,.8);gy,gx=np.gradient(z);n=np.sqrt(gx**2+gy**2+.55);v=(-gx*L[0]-gy*L[1])/n*k+.5+bias
        ys,xs=np.nonzero(m);
        if flat:v=v+flat*(.5-(np.mgrid[0:s.h,0:s.w][0]-ys.min())/max(1,ys.max()-ys.min()))
        t=np.clip(np.floor(lo+v*(hi-lo+1)),lo,hi).astype(int)
        if ink:
            o=ndi.binary_dilation(m,[[0,1,0],[1,1,1],[0,1,0]])&~m;s.c[o]=INK;s.a|=o;s.e[o]=0
        for i in range(lo,hi+1):s.c[m&(t==i)]=r[i]
        s.a|=m;s.e[m]=0;return m
    def put(s,m,col):s.c[m]=hx(col) if isinstance(col,str) else col;s.a|=m
    def px(s,pts,col):
        for x,y in pts:
            X,Y=int(x+s.ox),int(y+s.oy)
            if 0<=X<s.w and 0<=Y<s.h:s.c[Y,X]=hx(col);s.a[Y,X]=True
    def glow(s,m,v=255):s.e[m]=v;s.a|=m
    def gpx(s,pts,v=255):
        for x,y in pts:
            X,Y=int(x+s.ox),int(y+s.oy);s.e[Y,X]=v;s.a[Y,X]=True
    def body(s,col):
        """body with the lights painted in their base colour, so it reads even without the glow layer"""
        c=s.c.copy();g=s.e>0;f=s.e[g][:,None]/255.;b=np.array(hx(col),float);c[g]=np.clip(b*f+(255-b)*np.clip(f-.8,0,1)*1.1,0,255);o=np.dstack([c,np.where(s.a,255,0).astype(np.uint8)]);return Image.fromarray(o,'RGBA')
    def emis(s):
        o=np.zeros((s.h,s.w,4),np.uint8);g=s.e>0;o[g]=255;o[...,3]=s.e;return Image.fromarray(o,'RGBA')
