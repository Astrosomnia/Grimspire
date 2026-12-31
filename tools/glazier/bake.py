"""What's behind each piece, and the map of which piece is where: assets/glass/glazier/back-*.webp and cut-*.webp.   python3 tools/glazier/bake.py OUT (after mask.py)"""
from polys import *
import cv2,numpy as np
from PIL import Image
import os,sys;P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/glass/glazier/');OUT=sys.argv[1] if len(sys.argv)>1 else '.'
K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
M=np.load(OUT+'/m.npy',allow_pickle=True).item()
I={k:cv2.imread(P+k+'.webp').astype(np.float32) for k in list(S)+['out']}
def fill(p):
    m=np.zeros((619,1100),np.uint8);cv2.fillPoly(m,[np.round(np.array(p)).astype(np.int32)],255);return m
M['city']['a']|=fill(poly('city','a'));M['nap']['h']|=cv2.erode(fill(poly('nap','h')),K(2))
# the room with nobody in it: each spot from the paintings that show it bare, whichever agree best
yy,xx=np.mgrid[0:619,0:1100]
bare={'city':(xx<515),'nap':(xx>596)|((xx>560)&(yy<300)),'out':(xx<550)&~((xx>355)&(xx<512)&(yy>300))&~((xx>285)&(xx<360)&(yy>180)),'waits':(xx>712)|((xx>590)&(yy<200)),'ruby':((xx>560)&(yy<230))|(xx>765)}
st=[];w=[]
for k,m in bare.items():st.append(I[k]);w.append(m)
st=np.stack(st);w=np.stack(w);A=np.where(w[...,None],st,np.nan);import warnings;warnings.simplefilter('ignore');room=np.nanmedian(A,0);miss=np.isnan(room[...,0]).astype(np.uint8)*255;room=np.nan_to_num(room).astype(np.uint8);room=cv2.inpaint(room,cv2.dilate(miss,K(1)),5,cv2.INPAINT_TELEA).astype(np.float32)
cv2.imwrite(OUT+'/room.png',np.clip(room*1.6,0,255))
def inp(img,hole,ok):
    # fill hole from pixels in ok only: everything else is treated as hole too, near it
    h=((hole>0)|(ok==0)).astype(np.uint8)*255;x,y,W,H=cv2.boundingRect(cv2.dilate(hole,K(24)));x=max(0,x);y=max(0,y);s=np.s_[y:y+H,x:x+W];o=img.copy()
    if (h[s]==0).sum()<30:return o
    o[s]=cv2.inpaint(np.clip(img[s],0,255).astype(np.uint8),h[s],4,cv2.INPAINT_TELEA);return o
tot=0;sheet=[]
for k in S:
    m=M[k];im=I[k];b=m['b'];up=[l for l in('h','a','c') if l in m]
    if 'h' in up and 'a' in up:m['h']=m['h']&~cv2.dilate(m['a'],K(1))
    hole=np.zeros_like(b)
    for l in up:hole|=cv2.dilate(m[l],K(7 if l=='h' else 4))
    # his coat goes on under them; everything else is the room, or whatever's round it
    body=inp(im,hole&cv2.dilate(b,K(2)),((b>0)&(hole==0)).astype(np.uint8)*255)
    around=((hole==0)&(cv2.dilate(b,K(3))==0)).astype(np.uint8)*255;other=inp(im,hole,around)
    d=np.abs(cv2.GaussianBlur(im,(0,0),2)-cv2.GaussianBlur(room,(0,0),2)).mean(2);same=((d<9)&(around>0)).astype(np.float32);aw=(around>0).astype(np.float32);sim=cv2.GaussianBlur(same,(0,0),14)/(cv2.GaussianBlur(aw,(0,0),14)+1e-3)
    off=cv2.GaussianBlur((im-room)*same[...,None],(0,0),12)/(cv2.GaussianBlur(same,(0,0),12)[...,None]+1e-2)
    t=np.clip((sim-.45)/.25,0,1)[...,None];nob=(room+np.clip(off,-14,14))*t+other*(1-t)
    if k=='sketch':# paper under the hand, not the hand's own shadow smeared across it
        wide=cv2.dilate(m['a'],K(13));lum=im.mean(2);pap=((lum>95)&(wide==0)&(xx>470)&(yy>250)&(yy<435)).astype(np.uint8)*255;q=inp(im,wide,pap);u=cv2.GaussianBlur((m['a']>0).astype(np.float32),(0,0),2)[...,None];y=np.clip((yy-330)/80.,0,1)[...,None];nob=nob*(1-u)+(q*(.97-.3*y))*u
    if k=='home':# the window's own frame, carried up from lower down, where his finger covered it
        o_=nob.copy();o_[225:300,536:562]=im[300:375,536:562];u=np.zeros(b.shape,np.float32);u[225:300,536:562]=1;u=cv2.GaussianBlur(u,(0,0),1.5)[...,None];nob=nob*(1-u)+o_*u;b=b.copy();b[225:300,536:600]=0
    inb=cv2.GaussianBlur((b>0).astype(np.float32),(0,0),1)[...,None];f=body*inb+nob*(1-inb);hw=cv2.GaussianBlur((hole>0).astype(np.float32),(0,0),1.2)[...,None];back=np.clip(im*(1-hw)+f*hw,0,255)
    full=back.astype(np.uint8);z=cv2.dilate(hole,K(20));st_=full.copy();st_[z==0]=0
    Image.fromarray(st_[...,::-1]).save(P+f'back-{k}.webp',quality=82,method=6)
    bits=((cv2.dilate(hole,K(4))>0)*16).astype(np.uint8)
    for i,l in enumerate(('b','h','a','c')):
        if l in m:bits|=((m[l]>0)*(1<<i)).astype(np.uint8)
    Image.fromarray((bits*8)).convert('RGB').save(P+f'cut-{k}.webp',lossless=True,quality=100,method=6)
    import os;n=[os.path.getsize(P+f'{a}-{k}.webp') for a in('back','cut')];tot+=sum(n);print(k,n)
    s=cv2.resize(np.clip(full.astype(np.float32)*1.5+10,0,255).astype(np.uint8)[40:544],(733,336),interpolation=cv2.INTER_AREA);cv2.putText(s,k,(8,20),0,.6,(0,255,255),1);sheet.append(s)
print(tot/1024,'KB');cv2.imwrite(OUT+'/backs.png',np.vstack([np.hstack(sheet[i:i+3]) for i in(0,3,6)]))
