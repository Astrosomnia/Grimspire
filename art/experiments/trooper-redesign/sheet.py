from factions import *
import sys
def assemble(fn,col,gun=None):
    t,a,th,s=fn();W=t.w;o=Image.new('RGBA',(130,110));O=(60,72)
    def at(p,x,y,dark=False):
        im=p.body(col)
        if dark:
            r,g,b,al=im.split();im=Image.merge('RGBA',[c.point(lambda v:int(v*.55)) for c in(r,g,b)]+[al])
        o.alpha_composite(im,(int(O[0]+x-p.ox),int(O[1]+y-p.oy)))
    at(th,4,0,True);at(s,3,11,True);at(th,-3,0);at(s,-4,11);at(t,0,0);at(a,-3,-12);return o
if __name__=='__main__':
    k=10;S=[assemble(f,c) for _,c,f in ALL];S=[x.crop((22,14,102,102)) for x in S];w,h=S[0].size;im=Image.new('RGB',(w*k*2,h*k*2),(52,60,84))
    for i,s in enumerate(S):
        b=s.resize((w*k,h*k),0);im.paste(b,((i%2)*w*k,(i//2)*h*k),b);im.paste(s,((i%2)*w*k+10,(i//2)*h*k+10),s)
        im.paste(Image.new('RGBA',s.size,(6,6,10,255)),((i%2)*w*k+10,(i//2)*h*k+100),s.getchannel('A'))
    im.save(sys.argv[1])
