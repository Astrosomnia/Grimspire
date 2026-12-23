"""Put the new kits into a throwaway copy of the game. Same joints as the live kits, so nothing about firing changes."""
import io,base64,json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from factions import *
def uri(im):b=io.BytesIO();im.save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def dark(im,k=.55):r,g,b,a=im.split();return Image.merge('RGBA',[c.point(lambda v:int(v*k)) for c in(r,g,b)]+[a])
KDARK={'#ff2e88':.7,'#2ee6ff':.66,'#97eb6a':.7,'#ffd23f':.68}# the game's lighting lifts pale armour a long way
def doc(p,col,name,mk,frames=1,base=None):
    j=lambda q:[q[0]+p.ox,q[1]+p.oy];b=p.body(col);e=p.emis();F=[]
    for i in range(frames):
        im=dark(b,(.55 if i else 1)*KDARK[col]);F.append(dict(body=uri(im),trim=uri(im),cloth=None,emis=uri(e) if (p.e>0).any() and not i else None,guts=None))
    M=dict(grip=None,muzzle=None,pivot=None,shoulder=None,elbow=None,hand=None,hip=None,knee=None,thrust=None);M.update({k:j(v) for k,v in mk.items()})
    d=dict(forge=1,code='V2',name=name,game_scale=1,pixel_scale=12,markers=M,w=p.w,h=p.h,fps=8,frames=F)
    if base is not None:d['base']=base+p.oy
    return d
K={}
for i,(n,col,fn) in enumerate(ALL):
    t,a,th,s=fn();th_={'0':(-10,-10),'1':(-11,-9),'2':(-12,-10),'3':(-12,-10)}[str(i)]
    K[str(i)]=dict(TORSO=doc(t,col,n+' TORSO',dict(shoulder=(-3,-12),hip=(0,0),thrust=th_)),ARM=doc(a,col,n+' ARM',dict(pivot=(0,0),shoulder=(0,0),elbow=(3,8),hand=(14,11))),
        THIGH=doc(th,col,n+' THIGH',dict(hip=(0,0),knee=(-1,11)),2),SHIN=doc(s,col,n+' SHIN',dict(knee=(0,0)),2,13))
s=open(ROOT+'/index.html').read();m='const TROOPER_KITS=';i=s.index(m)+len(m);old,e=json.JSONDecoder().raw_decode(s[i:])
s=s[:i]+json.dumps(K)+s[i+e:];q="y=t.y-(t.bh?t.bh+12:30)-6*s;";assert s.count(q)==1;s=s.replace(q,"y=t.y-(t.bh?t.bh+12:t.risen?30:[34,35.5,39,35.5][t.team])-6*s;")
q="y=t.y-(t.bh?t.bh+12:30)-22*s+";assert s.count(q)==1;s=s.replace(q,"y=t.y-(t.bh?t.bh+12:t.risen?30:[34,35.5,39,35.5][t.team])-22*s+")
open(sys.argv[1],'w').write(s);print('kits',{k:len(json.dumps(v)) for k,v in K.items()})
