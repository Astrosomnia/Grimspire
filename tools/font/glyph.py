from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import sys
def bitmap(f,ch):
    cm=f.getBestCmap();gs=f.getGlyphSet();n=cm[ord(ch)] if len(ch)==1 else ch
    p=DecomposingRecordingPen(gs);gs[n].draw(p)
    cs=[];c=[]
    for op,a in p.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':c.append(a[0])
        elif op in('closePath','endPath'):cs.append(c)
        else:c+=[q for q in a if q]
    adv=f['hmtx'][n][0]//30
    def inside(x,y):
        w=0
        for c in cs:
            for i in range(len(c)):
                (x0,y0),(x1,y1)=c[i],c[(i+1)%len(c)]
                if (y0<=y)!=(y1<=y):
                    xi=x0+(y-y0)*(x1-x0)/(y1-y0)
                    if xi>x:w+=1 if y1>y0 else -1
        return w!=0
    rows=[]
    for r in range(26,-8,-1):rows.append(''.join('#' if inside(k*30+15,r*30+15) else '.' for k in range(-1,adv+1)))
    return rows,adv
if __name__=='__main__':
    f=TTFont('/tmp/w/j24.ttf')
    G=[bitmap(f,c)[0] for c in sys.argv[1]]
    for i in range(len(G[0])):print('  '.join(g[i] for g in G))
