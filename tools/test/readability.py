"""How well does the battlefield stand off what's behind it? For each sky and map: the share of the stone's outline that melts into
the backdrop (less than LOST apart in brightness, 0-255), the median step across it, and the typical brightness of each layer.
Run: python3 tools/test/readability.py [out.png] [hash, e.g. colour] [index.html]"""
import sys,numpy as np,io
from PIL import Image
from gs import G
LOST=14
out=sys.argv[1] if len(sys.argv)>1 else '';hs=sys.argv[2] if len(sys.argv)>2 else 'mono';game=sys.argv[3] if len(sys.argv)>3 else None
MOODS=['vesper','storm','ashfall','choirlight','bloodmoon','abovecloud'];MAPS=[('city',35,'open'),('rock',14,'open'),('saint',5,'colossus'),('bridge',41,'bridge'),('stacks',16,'open')]
W,H=1280,720;tiles=[];tot=[]
def lum(im):a=np.asarray(im.convert('RGB')).astype(np.float32);return a@np.array([.3,.59,.11],np.float32)
for m in MOODS:
    with G(w=W,h=H,hash='#%s&mood=%s'%(hs,m),game=game) as g:
        g.frames(4);g.p.wait_for_timeout(500)
        g.ev("window.__uc=updCamera;0");row=[]
        for n,s,mp in MAPS:
            g.ev("updCamera=__uc;newGame('hot',%d,Object.assign(mkCfg('hot',[0,1,2,3]),{mode:'hot',map:'%s'}));for(let i=0;i<60;i++)simStep([0,0,0,0,[]]);document.querySelectorAll('#hud,#desk,#banner,#pads,#ov,#toast,#hint').forEach(e=>e.style.display='none')"%(s,mp))
            g.ev("updCamera=()=>{scale=1.05;cam.x=(NS.tpl&&NS.tpl.x||W/2)-cw/scale/2;cam.y=Math.min(H-ch/scale,sump-ch/scale*.80)}")
            g.frames(8);im=Image.open(io.BytesIO(g.p.screenshot())).convert('RGB')
            mk=np.frombuffer(bytes(g.ev("(()=>{const o=[];for(let y=0;y<%d;y+=2)for(let x=0;x<%d;x+=2){const wx=cam.x+x/scale,wy=cam.y+y/scale;o.push(wy>=sump-1?2:wx<0||wx>=W||wy<0?0:isSolid(wx,wy)?1:0)}return o})()"%(H,W))),np.uint8).reshape(H//2,W//2)
            L=lum(im)[::2,::2];st=mk==1;air=mk==0
            # step across the outline: 2 samples (4 px) in, against 3 out, on the sides and tops that face open air
            d=[]
            for dy,dx in((0,1),(0,-1),(1,0)):
                a=np.roll(st,(-dy,-dx),(0,1))&air  # air with stone one step on
                ins=(np.roll(L,(-dy,-dx),(0,1))+np.roll(L,(-2*dy,-2*dx),(0,1)))/2;outs=(L+np.roll(L,(dy,dx),(0,1))+np.roll(L,(2*dy,2*dx),(0,1)))/3
                a[:4]=a[-4:]=0;a[:,:4]=a[:,-4:]=0;d.append(np.abs(ins-outs)[a])
            d=np.concatenate(d);r=((d<LOST).mean()*100,np.median(d),np.median(L[st]),np.percentile(L[st],90),np.median(L[air]));tot.append(r)
            print(f"{m:11s}{n:8s} lost {r[0]:4.0f}%  step {r[1]:4.0f}  stone {r[2]:3.0f} (bright {r[3]:3.0f})  behind {r[4]:3.0f}",flush=True);row.append(im.resize((512,288),Image.LANCZOS))
        tiles.append(row);
        if g.err:print(g.err[:2])
print('ALL  lost %.0f%%  step %.0f  stone %.0f  behind %.0f'%tuple(np.mean([(r[0],r[1],r[2],r[4]) for r in tot],0)))
if out:
    c=Image.new('RGB',(512*len(MAPS),288*len(MOODS)))
    for j,r in enumerate(tiles):
        for i,t in enumerate(r):c.paste(t,(i*512,j*288))
    c.save(out)
