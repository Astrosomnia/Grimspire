"""Cut the Glazier's paintings into pieces: rough outlines in polys.py, tightened to the paint.   python3 tools/glazier/mask.py OUT (writes m.npy and outlines to look at; needs opencv)"""
from polys import *
import cv2,numpy as np
import os,sys;P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/glass/glazier/');OUT=sys.argv[1] if len(sys.argv)>1 else '.'
def fill(p):
    m=np.zeros((619,1100),np.uint8);cv2.fillPoly(m,[np.round(np.array(p)).astype(np.int32)],255);return m
K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
M={}
for k in S:
    im=cv2.imread(P+k+'.webp');g=(np.clip((im/255.)**.5*1.1,0,1)*255).astype(np.uint8);M[k]={}
    for l in S[k][3]:
        m=fill(poly(k,l));out,inn={'b':(7,9),'h':(7,7),'a':(6,3),'c':(5,3)}[l]
        gc=np.full(m.shape,cv2.GC_BGD,np.uint8);gc[cv2.dilate(m,K(out))>0]=cv2.GC_PR_BGD;gc[m>0]=cv2.GC_PR_FGD;gc[cv2.erode(m,K(inn))>0]=cv2.GC_FGD
        x,y,w,h=cv2.boundingRect(cv2.dilate(m,K(40)));x0,y0=max(0,x),max(0,y);sub=gc[y0:y+h,x0:x+w].copy()
        cv2.grabCut(g[y0:y+h,x0:x+w].copy(),sub,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
        r=np.zeros_like(m);r[y0:y+h,x0:x+w]=np.where((sub==1)|(sub==3),255,0)
        r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,K(3 if l!='a' else 2));r=cv2.morphologyEx(r,cv2.MORPH_OPEN,K(2 if l in'bh' else 1));r=(cv2.GaussianBlur(r,(5,5),0)>127).astype(np.uint8)*255
        n,lab,st,_=cv2.connectedComponentsWithStats(r);keep=np.zeros_like(r)
        for i in range(1,n):
            if st[i,4]>max(150,.03*st[1:,4].max()):keep[lab==i]=255
        M[k][l]=keep
np.save(OUT+'/m.npy',M,allow_pickle=True)
def over(k):
    b={'waits':(190,90,730,440),'home':(230,120,620,440),'ruby':(210,100,770,480),'hand':(190,90,820,480),'sketch':(250,110,650,460),'sparrow':(160,140,780,460),'diver':(210,120,800,440),'nap':(270,140,600,420),'city':(510,90,790,450)}[k]
    im=np.clip(cv2.imread(P+k+'.webp').astype(float)*1.5+12,0,255).astype(np.uint8);C=dict(b=(80,200,80),h=(0,200,255),a=(255,80,255),c=(255,200,0));o=cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
    for l in M[k]:
        c,_=cv2.findContours(cv2.resize(M[k][l],None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);cv2.drawContours(o,c,-1,C[l],2)
    return o[b[1]*2:b[3]*2,b[0]*2:b[2]*2]
for i,g in enumerate((('waits','home','ruby'),('hand','sketch','sparrow'),('diver','nap','city'))):
    I=[over(k) for k in g];w=max(a.shape[1] for a in I);cv2.imwrite(f'{OUT}/outlines{i}.png',np.vstack([cv2.copyMakeBorder(a,0,6,0,w-a.shape[1],cv2.BORDER_CONSTANT) for a in I]))
