"""Builds assets/glass/portraits-14c.webp, whole/ and glazier/ from ChatGPT's window suite, portraits-suite1.webp.
Top row of the sheet is lit, bottom row is the Glazier's drawing: lead lines, no colour in it yet.
A new person: add their box to BOX and their name to ORDER, which must match GLZ_ART in src/v2/glazier.js. Rename the output when the count or the art changes, so no
browser keeps an old sheet.
python3 art/glass/make.py"""
import sys, pathlib
import numpy as np, cv2
D = pathlib.Path(__file__).parent; OUT = D.parent.parent/'assets/glass'; NAME = 'portraits-14c.webp'
src = cv2.imread(str(D/'portraits-suite1.webp'))
W, H, CW, CH = 370, 1012, 132, 361
A, B = (70, 1066), (1226, 2220)  # the two rows, top and bottom
BOX = {'martyr': (80,444,A), 'glutton': (473,832,A), 'butcher': (859,1224,A), 'redhand': (1248,1614,A), 'unresting': (1637,2006,A), 'banner': (2032,2392,A), 'saint': (2421,2785,A),
       'anchor': (80,444,B), 'ghost': (477,826,B), 'steeplejack': (862,1222,B), 'diver': (1251,1615,B), 'ferryman': (1639,2006,B), 'mason': (2031,2395,B), 'escape': (2418,2785,B)}
ORDER = ['butcher','redhand','martyr','glutton','saint','ghost','steeplejack','mason','escape','diver','ferryman','anchor','banner','unresting']
def panel(k): x0, x1, (y0, y1) = BOX[k]; return cv2.resize(src[y0:y1, x0:x1], (W, H), interpolation=cv2.INTER_CUBIC)
rng = np.random.RandomState(4)
def streaks():
    n = rng.rand(H, W).astype(np.float32); k = np.zeros((31,31), np.float32); cv2.line(k, (4,28), (26,2), 1, 1); k /= k.sum()
    a = cv2.filter2D(n, -1, k); b = cv2.GaussianBlur(rng.rand(H, W).astype(np.float32), (0,0), 14)
    f = lambda q: (q-q.mean())/q.std(); return np.clip(1 + .16*f(a) + .13*f(b), .45, 1.7)
def lead(im):
    g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0,0), 2); line = np.clip((62-g.astype(np.float32))/40, 0, 1)
    glass = np.stack([np.full((H,W), v, np.float32) for v in (58,46,40)], -1)*(.8+.21*streaks()[...,None]); return np.clip(glass*(1-line[...,None]), 0, 255).astype(np.uint8)
def arch():
    a = np.zeros((H, W), np.uint8); r = 415; y, x = np.mgrid[0:H, 0:W]; yc = 365
    a[((x > 4) & (x < 366) & (y >= yc) & (y < 1009)) | ((y < yc) & (np.hypot(x-(4+r), y-yc) < r) & (np.hypot(x-(366-r), y-yc) < r))] = 255; return a
if __name__ == '__main__':
    M = arch(); sheet = np.zeros((CH*2, CW*len(ORDER), 4), np.uint8)
    for i, k in enumerate(ORDER):
        im = panel(k)
        for j, q in enumerate((im, lead(im))): sheet[j*CH:(j+1)*CH, i*CW:(i+1)*CW] = cv2.resize(np.dstack([q, M]), (CW, CH), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(OUT/NAME), sheet, [cv2.IMWRITE_WEBP_QUALITY, 82])
    (OUT/'whole').mkdir(exist_ok=True)  # each painting whole, for a tap on the Great Window
    for k in ORDER: cv2.imwrite(str(OUT/'whole'/f'{k}.webp'), np.dstack([panel(k), M]), [cv2.IMWRITE_WEBP_QUALITY, 78])
    a = sheet[...,3:]/255.; cv2.imwrite('/tmp/sheet.png', (sheet[...,:3]*a+np.array([90,140,90])*(1-a)).astype(np.uint8))
    # the Glazier's room: put a picture in art/glass/glazier/ and its name in GLZ_ROOM
    (OUT/'glazier').mkdir(exist_ok=True)
    for f in sorted((D/'glazier').glob('*.webp')): cv2.imwrite(str(OUT/'glazier'/f.name), cv2.resize(cv2.imread(str(f)), (1100, 619), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 66])
