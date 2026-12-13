import numpy as np, json
from PIL import Image
from scipy import ndimage as nd
TEAMC={0:np.array([255,46,136])/255,1:np.array([63,243,255])/255}
def load(tag='a'):
    L=lambda n:np.asarray(Image.open(f'{tag}_{n}.png').convert('RGB')).astype(np.float32)/255
    D={n:L(n) for n in 'F Kb Kw Mb Mw T F2'.split()}
    m=json.load(open(f'{tag}_meta.json'))
    D['meta']=m
    D['aA']=np.clip(1-(D['Kw']-D['Kb']).mean(2),0,1)
    D['aM']=np.clip(1-(D['Mw']-D['Mb']).mean(2),0,1)
    D['tr']=np.abs(D['F2']-D['T']).sum(2)>.08
    D['sol']=np.fromfile(f'{tag}_solid.raw',np.uint8).reshape(720,1280)>0
    D['wl']=int(round(m['sumpY']))
    return D
def save(a,p):Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p)
def lum(c):return c[...,0]*.299+c[...,1]*.587+c[...,2]*.114
def hexc(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)/255
def vnoise(shape,cell,seed=0,oct=4):
    rng=np.random.default_rng(seed);out=np.zeros(shape,np.float32);amp=1;tot=0
    for o in range(oct):
        c=max(1,cell/(2**o));gh=int(shape[0]/c)+3;gw=int(shape[1]/c)+3
        g=rng.random((gh,gw)).astype(np.float32)
        yy,xx=np.mgrid[0:shape[0],0:shape[1]].astype(np.float32)
        out+=amp*nd.map_coordinates(g,[yy/c,xx/c],order=3,mode='nearest');tot+=amp;amp*=.5
    return out/tot
def trooper_boxes(D):
    lab,n=nd.label(nd.binary_dilation(D['tr'],iterations=3));res=[]
    for t in D['meta']['troopers']:
        x,y=int(t['x']),int(t['y'])
        if not(0<=x<1280 and 0<=y<720):continue
        ys,xs=np.nonzero(D['tr'][max(0,y-45):y+6,max(0,x-35):x+35])
        if len(xs)<20:continue
        y0=max(0,y-45);x0=max(0,x-35)
        res.append(dict(t=t,box=(x0+xs.min(),y0+ys.min(),x0+xs.max()+1,y0+ys.max()+1)))
    return res
