"""Builds assets/glass/portraits-14.webp and glazier.webp.
Four portraits are ChatGPT's (portraits-gpt.png). The other ten are stand-ins: his halo and water, recoloured, round an emblem. Replace them as portraits arrive.
python3 art/glass/make.py [glazier.png]"""
import sys, math, colorsys, pathlib
import numpy as np, cv2, cairocffi as cairo
D = pathlib.Path(__file__).parent; OUT = D.parent.parent/'assets/glass'
src = cv2.imread(str(D/'portraits-gpt.png'))
W, H, CW, CH = 370, 1012, 132, 361
panel = lambda c: src[0:H, c-185:c+185].copy()
ART = {'butcher': panel(195), 'ghost': panel(575), 'saint': panel(954), 'martyr': panel(1339)}
ORDER = ['butcher','redhand','martyr','glutton','saint','ghost','steeplejack','mason','escape','diver','ferryman','anchor','banner','unresting']
HUE = {'steeplejack': 222, 'banner': 30, 'redhand': 4, 'glutton': 326, 'mason': 152, 'escape': 152, 'diver': 186, 'ferryman': 186, 'anchor': 262, 'unresting': 30}
rng = np.random.RandomState(4)
def streaks():
    n = rng.rand(H, W).astype(np.float32); k = np.zeros((31,31), np.float32); cv2.line(k, (4,28), (26,2), 1, 1); k /= k.sum()
    a = cv2.filter2D(n, -1, k); b = cv2.GaussianBlur(rng.rand(H, W).astype(np.float32), (0,0), 14)
    f = lambda q: (q-q.mean())/q.std(); return np.clip(1 + .16*f(a) + .13*f(b), .45, 1.7)
G = lambda v: (v*1.0, v*.98, v*.95)
def P(c, pts, col, lw=9):
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path(); c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgb(0,0,0); c.set_line_width(lw); c.set_line_join(1); c.stroke()
def ring(c, x, y, r0, r1, n, cols, a0=0, a1=2*math.pi, lw=9):
    for i in range(n):
        a, b = a0+(a1-a0)*i/n, a0+(a1-a0)*(i+1)/n; m = [a+(b-a)*k/6 for k in range(7)]
        P(c, [(x+r1*math.cos(t), y+r1*math.sin(t)) for t in m]+[(x+r0*math.cos(t), y+r0*math.sin(t)) for t in m[::-1]], cols[i%len(cols)], lw)
def disc(c, x, y, r, n, cols, lw=9): ring(c, x, y, 0, r, n, cols, .3, .3+2*math.pi, lw)
L, M, K, B = G(.86), G(.62), G(.36), G(.2)
def E_redhand(c, col):
    for x, y, h, t in ((112,300,190,.0),(160,262,225,1),(209,272,215,0),(257,318,170,1)):
        P(c, [(x-21,y+18),(x-10,y),(x+10,y),(x+21,y+18),(x+22,y+h*.5),(x-22,y+h*.5)], L if t else M); P(c, [(x-22,y+h*.5),(x+22,y+h*.5),(x+24,y+h+30),(x-24,y+h+30)], M if t else L)
    P(c, [(88,515),(185,500),(185,640),(120,670),(92,610)], L); P(c, [(185,500),(281,515),(284,600),(250,675),(185,640)], M); P(c, [(284,600),(318,520),(345,500),(352,530),(322,625),(262,700),(250,675)], L)
    P(c, [(120,670),(185,640),(250,675),(262,700),(255,800),(125,800)], K); disc(c, 185, 590, 40, 5, [col(1), col(.7)])
def E_glutton(c, col):
    P(c, [(78,360),(292,360),(280,440),(185,440),(90,440)], L); P(c, [(90,440),(185,440),(185,560),(140,540),(104,500)], M); P(c, [(185,440),(280,440),(266,500),(230,540),(185,560)], K)
    P(c, [(100,330),(270,330),(292,360),(78,360)], col(1.1)); P(c, [(170,556),(200,556),(206,640),(164,640)], L); P(c, [(150,640),(220,640),(214,672),(156,672)], M); P(c, [(164,672),(206,672),(214,730),(156,730)], K); P(c, [(156,730),(185,730),(185,800),(96,800),(110,768)], L); P(c, [(185,730),(214,730),(260,768),(274,800),(185,800)], M)
    P(c, [(150,230),(182,270),(170,318),(140,318),(128,280)], col(1)); P(c, [(228,250),(250,290),(238,320),(212,320),(206,290)], col(.8))
def E_mason(c, col):
    y = 780
    for r, xs in enumerate(((40,130,235,330),(40,90,185,280,330),(40,130,235,330),(75,90,185,280,300))):
        for i in range(len(xs)-1): P(c, [(xs[i],y-66),(xs[i+1],y-66),(xs[i+1],y),(xs[i],y)], [L,M,K,M][(i*2+r)%4] if (i+r)%5 else col(.8))
        y -= 66
    P(c, [(185,245),(262,345),(185,470)], M); P(c, [(185,245),(108,345),(185,470)], L); P(c, [(172,180),(198,180),(198,250),(172,250)], K)
    P(c, [(166,110+40),(204,150),(204,196),(166,196)], col(.7))
def E_escape(c, col):
    ring(c, 185, 330, 44, 100, 9, [L,M,L,K]); P(c, [(165,425),(205,425),(205,560),(165,560)], L); P(c, [(165,560),(205,560),(205,690),(165,690)], M); P(c, [(205,590),(280,590),(280,630),(205,630)], K); P(c, [(205,650),(262,650),(262,690),(205,690)], L); P(c, [(160,690),(210,690),(185,760)], K); disc(c, 185, 330, 36, 4, [col(1.1), col(.8)])
def E_diver(c, col):
    ring(c, 185, 430, 96, 160, 11, [M,L,K,L]); disc(c, 185, 430, 92, 6, [col(.35), col(.55), col(.9)]); 
    P(c, [(92,560),(185,592),(278,560),(300,640),(70,640)], L); P(c, [(70,640),(185,640),(185,790),(30,790)], M); P(c, [(185,640),(300,640),(340,790),(185,790)], K)
    for x in (110,185,260): disc(c, x, 665, 15, 3, [L, M], 6)
    P(c, [(160,215),(210,215),(204,272),(166,272)], K)
def E_ferryman(c, col):
    P(c, [(176,250),(196,250),(196,600),(176,600)], K); P(c, [(198,262),(318,560),(198,560)], L); P(c, [(198,262),(240,560),(198,560)], col(.9)); P(c, [(172,300),(172,560),(70,560)], M)
    P(c, [(22,610),(130,610),(150,740),(80,725)], L); P(c, [(130,610),(240,610),(225,740),(150,740)], M); P(c, [(240,610),(350,610),(295,725),(225,740)], K); P(c, [(80,725),(150,740),(225,740),(295,725),(260,800),(110,800)], B)
def E_anchor(c, col):
    ring(c, 185, 280, 26, 62, 6, [L, M]); P(c, [(80,370),(290,370),(290,410),(80,410)], M); P(c, [(166,340),(204,340),(204,560),(166,560)], L); P(c, [(166,560),(204,560),(204,730),(166,730)], K)
    ring(c, 185, 580, 130, 185, 7, [L, M, K, M], .12, math.pi-.12); P(c, [(330,520),(372,615),(290,610)], col(1)); P(c, [(40,520),(-2,615),(80,610)], col(1))
def E_unresting(c, col):
    P(c, [(148,520),(222,520),(212,800),(158,800)], M); P(c, [(148,520),(185,520),(185,800),(158,800)], L); P(c, [(120,460),(250,460),(228,528),(142,528)], K)
    P(c, [(185,170),(232,270),(210,300),(258,330),(246,460),(185,460)], col(1.15)); P(c, [(185,170),(130,280),(150,320),(112,360),(124,460),(185,460)], col(.8)); P(c, [(185,300),(216,390),(205,460),(165,460),(156,400)], L)
def E_steeplejack(c, col):  # a spire, a rope over the top of it, and the hook
    P(c, [(185,215),(222,470),(185,470)], M); P(c, [(185,215),(148,470),(185,470)], L); P(c, [(178,150),(192,150),(192,222),(178,222)], L, 7); P(c, [(158,172),(212,172),(212,186),(158,186)], M, 7)
    P(c, [(136,470),(234,470),(240,500),(130,500)], K); P(c, [(140,500),(185,500),(185,640),(140,640)], M); P(c, [(185,500),(230,500),(230,640),(185,640)], K); P(c, [(164,540),(185,520),(206,540),(206,600),(164,600)], col(1.1))
    P(c, [(122,640),(248,640),(256,668),(114,668)], L); P(c, [(122,668),(185,668),(185,800),(112,800)], K); P(c, [(185,668),(248,668),(258,800),(185,800)], M)
    P(c, [(206,262),(218,256),(306,560),(292,566)], L, 7); ring(c, 270, 606, 26, 50, 5, [L, M, L], -.9, 2.9, 8); P(c, [(206,596),(232,612),(212,640)], L, 7)
def E_banner(c, col):  # a banner held upright in a gale
    P(c, [(96,190),(114,190),(114,480),(96,480)], M); P(c, [(96,480),(114,480),(114,800),(96,800)], K); P(c, [(105,140),(124,190),(86,190)], L)
    P(c, [(114,214),(190,236),(190,400),(114,384)], col(1.15)); P(c, [(190,236),(262,214),(262,372),(190,400)], L); P(c, [(262,214),(338,244),(304,300),(338,372),(262,372)], col(.8))
    P(c, [(114,384),(190,400),(190,530),(114,520)], L); P(c, [(190,400),(262,372),(262,500),(190,530)], col(1)); P(c, [(262,372),(338,372),(300,430),(326,500),(262,500)], M)
    P(c, [(60,560),(150,540),(160,590),(70,616)], L); P(c, [(70,616),(160,590),(164,636),(82,660)], M)
    P(c, [(82,660),(164,636),(230,800),(114,800)], K); P(c, [(164,636),(250,700),(300,800),(230,800)], M)
def stand(k):
    h = HUE[k]; base = cv2.cvtColor(ART['martyr'], cv2.COLOR_BGR2HSV); m = base[...,1] > 70; base[...,0][m] = h//2
    sat = {152: .82, 186: .85, 262: .72, 30: 1}.get(h, 1); base[...,1][m] = (base[...,1][m]*sat).astype(np.uint8)
    if h in (30, 186, 152): base[...,2][m] = np.clip(base[...,2][m].astype(int)*1.15, 0, 255).astype(np.uint8)
    base = cv2.cvtColor(base, cv2.COLOR_HSV2BGR)
    def col(v): return tuple(min(1, q) for q in colorsys.hsv_to_rgb(h/360, .97*sat, min(1, .78*v)))
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_rgb(0,0,0); c.paint(); n = 26
    for i in range(n):
        a, b = 2*math.pi*(i+.15*(i%2))/n, 2*math.pi*(i+1+.15*((i+1)%2))/n; R = 760 
        P(c, [(185,400),(185+R*math.cos(a),400+R*math.sin(a)),(185+R*math.cos(b),400+R*math.sin(b))], col([.62,.95,.5,.8,1.08][i%5]), 7)
    c.set_source_rgb(0,0,0); c.set_line_width(7); c.arc(185, 400, 250, 0, 7); c.stroke()
    globals()['E_'+k](c, col); s.flush()
    im = np.frombuffer(s.get_data(), np.uint8).reshape(H, W, 4)[...,:3].astype(np.float32)*streaks()[...,None]; im = np.clip(im, 0, 255).astype(np.uint8)
    y, x = np.mgrid[0:H, 0:W]; wave = 842+13*np.sin((x+40)/370*2*math.pi*1.05+1.0)
    keep = ((np.hypot(x-185, y-343) > 176) & (y < 343)) | (y > wave) | (x < 7) | (x > 361)
    edge = (np.abs(np.hypot(x-185, y-343)-176) < 6) & (y < 343) | (np.abs(y-wave) < 9); out = np.where(keep[...,None], base, im); out[edge] = 0; return out
def lead(im):  # the drawing: lead lines only, no colour in it yet
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); g = cv2.GaussianBlur(g, (0,0), 2); line = np.clip((62-g.astype(np.float32))/40, 0, 1); y, x = np.mgrid[0:H, 0:W]
    glass = np.stack([np.full((H,W), v, np.float32) for v in (58,46,40)], -1)*(.8+.35*streaks()[...,None]*.6); return np.clip(glass*(1-line[...,None])+np.array([118,102,92], np.float32)*0*line[...,None], 0, 255).astype(np.uint8)
def arch():
    a = np.zeros((H, W), np.uint8); r = 420; y, x = np.mgrid[0:H, 0:W]; r = 415; yc = 365
    m = ((x > 6) & (x < 364) & (y >= yc) & (y < 1008)) | ((y < yc) & (np.hypot(x-(6+r), y-yc) < r) & (np.hypot(x-(364-r), y-yc) < r)); a[m] = 255; return a
if __name__ == '__main__':
    A = arch(); sheet = np.zeros((CH*2, CW*len(ORDER), 4), np.uint8)
    for i, k in enumerate(ORDER):
        im = ART[k] if k in ART else stand(k)
        for j, q in enumerate((im, lead(im))): sheet[j*CH:(j+1)*CH, i*CW:(i+1)*CW] = cv2.resize(np.dstack([q, A]), (CW, CH), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(OUT/'portraits-14.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 86]); cv2.imwrite('/tmp/sheet.png', sheet[...,:3])
    if len(sys.argv) > 1: cv2.imwrite(str(OUT/'glazier.webp'), cv2.resize(cv2.imread(sys.argv[1]), (1100, 619), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 74])
