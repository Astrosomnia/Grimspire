"""Cut a smooth sculpt into flat chiselled planes, so the statues are drawn the way the rest of the stone is: a few flat tones, hard
edges, an ink line in every fold, tool marks instead of blends. (25 Dec, Jarred: the statues and the bell had a smooth shadow nothing else has.)
Only the look: which px are stone is worked out in bake.py and never read from here."""
import numpy as np, math
from numba import njit, prange
@njit(cache=True)
def hsh(a,b,s):
    n=(a*374761393+b*668265263+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffffff)/16777215.
@njit(parallel=True,cache=True)
def vor(M,sep,nx,ny,nz,z,sx,sy,ca,sa,lam,mu,seed):
    """Which plane each texel belongs to: the nearest of a jittered grid of sites, where a turn in the surface or a step in depth counts as distance."""
    H,W=M.shape;out=np.full((H,W),-1,np.int64)
    for y in prange(H):
        for x in range(W):
            if not M[y,x]:continue
            u=(x*ca+y*sa)/sx;v=(-x*sa+y*ca)/sy;iu=math.floor(u);iv=math.floor(v);best=1e18;bi=-1
            for b in range(iv-2,iv+3):
                for a in range(iu-2,iu+3):
                    pu=a+.12+.76*hsh(a,b,seed);pv=b+.12+.76*hsh(a,b,seed+1);X=pu*sx;Y=pv*sy;px=int(X*ca-Y*sa);py=int(X*sa+Y*ca)
                    d=(u-pu)**2+(v-pv)**2
                    if d>=best or px<0 or py<0 or px>=W or py>=H or not M[py,px] or sep[py,px]!=sep[y,x]:continue
                    d+=lam*((nx[y,x]-nx[py,px])**2+(ny[y,x]-ny[py,px])**2+(nz[y,x]-nz[py,px])**2)+mu*(z[y,x]-z[py,px])**2
                    if d<best:best=d;bi=py*W+px
            out[y,x]=bi
    return out
@njit(cache=True)
def join(lab,M):
    """Texels no site could reach take the plane next to them."""
    H,W=lab.shape
    for _ in range(60):
        n=0
        for y in range(H):
            for x in range(W):
                if M[y,x] and lab[y,x]<0:
                    for dy,dx in((0,-1),(-1,0),(0,1),(1,0)):
                        a,b=y+dy,x+dx
                        if 0<=a<H and 0<=b<W and lab[a,b]>=0:lab[y,x]=lab[a,b];n+=1;break
        if n==0:break
    return lab
@njit(parallel=True,cache=True)
def plates(M,z,s,wx,wy,seed):
    """The big pieces a cracked face falls into: a few large cells with crooked edges."""
    H,W=M.shape;out=np.zeros((H,W),np.int64)
    for y in prange(H):
        for x in range(W):
            if not M[y,x]:continue
            u=(x+wx[y,x])/s;v=(y+wy[y,x]+z[y,x]*.5)/s;iu=math.floor(u);iv=math.floor(v);best=1e18
            for b in range(iv-1,iv+2):
                for a in range(iu-1,iu+2):
                    d=(u-a-hsh(a,b,seed))**2+(v-b-hsh(a,b,seed+1))**2
                    if d<best:best=d;out[y,x]=(a+500)*1000+b+500
    return out
def cut(on,m,mason,bid,nx,ny,nz,z,K,S):
    H,W=on.shape;lab=np.full((H,W),-1,np.int64);n32=[a.astype(np.float32) for a in(nx,ny,nz,z)];zero=np.zeros((H,W),np.int64);base=0
    # material: size of a plane along and across (texels), the angle it runs at, how much a turn in the surface counts
    G=[(on&mason,bid.astype(np.int64) if S.get('blocks',1) else zero,S.get('block',30),S.get('block',30)*1.33,S.get('lean',0.),S.get('drape',2.6)),(on&~mason&(m==3),zero,S.get('face',11),S.get('face',11)*1.25,.35,S.get('turn',5.)),(on&~mason&(m==4),zero,24,20,.4,3.),(on&~mason&~np.isin(m,[3,4,5]),zero,S.get('cell',24),S.get('cell',24)*1.45,S.get('grain',.30),4.2)]
    for i,(M,sep,sx,sy,an,lam) in enumerate(G):
        if not M.any():continue
        q=join(vor(M,sep,*n32,float(sx),float(sy),math.cos(an),math.sin(an),lam,.0016,900+i*7),M);lab=np.where(M,q*8+i,lab)
    # turned and cast metal isn't chipped: it's straight bands down its length, one tone each, and a new set wherever the profile changes
    M=on&(m==5)
    if M.any():
        an=S['axis'][2] if 'axis' in S else math.pi/2;ca,sa=math.cos(an),math.sin(an);al=nx*ca+ny*sa;cr=-nx*sa+ny*ca;az=np.arctan2(cr,np.maximum(nz,.02));st=S.get('band',.42)
        lab=np.where(M,((np.round(az/st)+20)*16+np.digitize(al,[-.62,-.22,.22,.62])).astype(np.int64)*8+6,lab)
    lab=np.where(on&(lab<0),7,lab);u,inv=np.unique(lab,return_inverse=True);inv=inv.reshape(H,W);return inv
def mean(inv,A,on):
    n=np.bincount(inv[on]);s=np.bincount(inv[on],A[on]);r=s/np.maximum(n,1);return np.append(r,np.zeros(max(0,inv.max()+1-len(r))))
