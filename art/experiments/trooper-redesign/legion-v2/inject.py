import io,base64,json,sys;import os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from legion import *
ROOT=os.path.abspath(H+'/../../../..')
def uri(im):b=io.BytesIO();im.save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def dark(im,k):r,g,b,a=im.split();return Image.merge('RGBA',[c.point(lambda v:int(v*k)) for c in(r,g,b)]+[a])
KD=float(sys.argv[2]) if len(sys.argv)>2 else .8
def doc(p,col,name,mk,frames=1,base=None):
    j=lambda q:[q[0]+p.ox,q[1]+p.oy];b=p.body(col);e=p.emis();F=[]
    for i in range(frames):
        im=dark(b,(.55 if i else 1)*KD);F.append(dict(body=uri(im),trim=uri(im),cloth=None,emis=uri(e) if (p.e>0).any() and not i else None,guts=None))
    M=dict(grip=None,muzzle=None,pivot=None,shoulder=None,elbow=None,hand=None,hip=None,knee=None,thrust=None);M.update({k:j(v) for k,v in mk.items()})
    d=dict(forge=1,code='V2',name=name,game_scale=1,pixel_scale=12,markers=M,w=p.w,h=p.h,fps=8,frames=F)
    if base is not None:d['base']=base+p.oy
    return d
t,a,th,s=ash();col='#ff2e88'
kit=dict(TORSO=doc(t,col,'Ash TORSO',dict(shoulder=(-3,-12),hip=(0,0),thrust=(-11,-8))),ARM=doc(a,col,'Ash ARM',dict(pivot=(0,0),shoulder=(0,0),elbow=(3,8),hand=(14,11))),THIGH=doc(th,col,'Ash THIGH',dict(hip=(0,0),knee=(-1,11)),2),SHIN=doc(s,col,'Ash SHIN',dict(knee=(0,0)),2,13))
S=open(ROOT+'/index.html').read();m='const TROOPER_KITS=';i=S.index(m)+len(m);old,e=json.JSONDecoder().raw_decode(S[i:]);print('was',{k:(old['0'][k]['w'],old['0'][k]['h'],{q:v for q,v in old['0'][k]['markers'].items() if v},len(old['0'][k]['frames'])) for k in old['0']});old['-1']=old['0'];old['0']=kit
S=S[:i]+json.dumps(old)+S[i+e:]
q="labKits.get(t.team);return k";assert S.count(q)==1;S=S.replace(q,"labKits.get(t.old?-1:t.team);return k")
q="const key=slot+':'+fi+':'+team+";assert S.count(q)==1;S=S.replace(q,"const key=(kt&&kt.old?'o':'')+slot+':'+fi+':'+team+")
open(sys.argv[1],'w').write(S)
