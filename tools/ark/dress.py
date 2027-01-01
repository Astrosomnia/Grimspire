#!/usr/bin/env python3
"""Builds assets/ark from ChatGPT's layered kit, plus stand-ins until it has pieces of its own (1 Jan 2027).

  python3 tools/ark/dress.py KIT WAKING OPEN     KIT: a folder with the kit's ark.json (data.json) and its sheets a0.png a1.png a2.png
                                                 WAKING, OPEN: the two flat paintings from the day before, 1774 x 887

What it does to the kit, and why:
  the weather    the rain is painted into both views and the porthole, and the game draws moving rain. Here it comes out. (Jarred is getting views without any)
  the sea        the game draws it, so the hatch's own rail is cut out to go in front
  the railings   were solid pictures with wall between the bars: the wall with the bars painted out goes behind, the bars alone in front
  the corners    Jarred: the fuller painting "better feels lived-in". The Gunsmith's, the Glazier's, the stores and the Reliquary are cut from it, without the people:
                 the two craftsmen are through doors now (the game draws those), and the archivist is painted out
  the candles    every flame is painted out and listed in "flames", and the game burns them
Dropped: the kit's small people, benches and cabinet, its votives, the grey drawings (they hang over the Glazier now, as empty frames) and the sprites in the vats"""
import json, sys, pathlib
import numpy as np, cv2
from skimage.morphology import skeletonize
from PIL import Image
KIT, WAKE, OPEN = sys.argv[1:4]; OUT = pathlib.Path(__file__).resolve().parents[2] / 'assets/ark'
D = json.load(open(f'{KIT}/data.json')); S = [Image.open(f'{KIT}/a{i}.png').convert('RGBA') for i in range(3)]
K, O = [np.asarray(Image.open(p).convert('RGB')).copy() for p in (WAKE, OPEN)]
def get(path): l = next(l for l in D['layers'] if l['path'] == path); return np.asarray(S[l['atlas']].crop((l['sx'], l['sy'], l['sx'] + l['w'], l['sy'] + l['h']))).copy(), l
new = []   # [path, picture RGBA, x, y, z, when]
add = lambda path, im, x, y, z, when='always', over=0: new.append((path, im, x, y, z, when, over))

# ---- rain is thin, bright and slanted: squash anything brighter than what's either side of it, and leave anything darker (the spires) alone
def dry(im, k=7, n=3, thr=4, sky=.86):
    x = im[..., :3].copy()
    for _ in range(n):
        b = cv2.morphologyEx(x, cv2.MORPH_OPEN, np.ones((1, k), np.uint8)); s = cv2.GaussianBlur(b, (0, 0), 1.6); m = ((x.astype(int) - b).max(2) > thr)[..., None]
        x = np.where(m, np.minimum(x, np.maximum(b, np.minimum(s, x))), x).astype(np.uint8)
    L = x.mean(2); a = cv2.GaussianBlur((L > L[L > 0].mean() * sky).astype(np.float32), (0, 0), 1.2)[..., None]; soft = cv2.GaussianBlur(cv2.medianBlur(x, 7), (0, 0), 1.5)
    return np.dstack([(x * (1 - a) + soft * a).astype(np.uint8), im[..., 3]])
nave, l = get('00-vistas/nave-rain.png'); add('00-vistas/nave.png', dry(nave), l['x'], l['y'], 0)
sea, l = get('00-vistas/flood.png'); add('00-vistas/flood.png', dry(sea), l['x'], l['y'], 0)
rail = np.zeros_like(sea); H, W = sea.shape[:2]
for y0, y1, x0, x1 in [(210, 219, 0, W), (233, 238, 0, W)] + [(211, H, x - 5, x + 6) for x in (21, 90, 161)]: rail[y0:y1, x0:x1] = sea[y0:y1, x0:x1]
add('00-vistas/hatch-rail.png', rail, l['x'], l['y'], 1)
hull, l = get('01-hull/ribs-and-walls.png'); port = dry(hull[222:310, 1508:1600], 5); yy, xx = np.mgrid[222:310, 1508:1600]; port[..., 3] = np.where(np.hypot(xx - 1552.5, yy - 264.5) < 29, 255, 0); add('01-hull/porthole.png', port, 1508, 222, 2.5)

# ---- the railings
shut, sl = get('01-hull/training-shutter.png'); whole = Image.fromarray(hull); whole.alpha_composite(Image.fromarray(shut), (sl['x'], sl['y'])); whole = np.asarray(whole)[..., :3]
for name, X, P in (('range', 0, [54, 114, 179, 243, 304, 373]), ('loft', 1382, [12, 81, 148, 213, 282, 347])):
    im = get(f'01-hull/{name}-rail.png')[0][..., :3]; h, w = im.shape[:2]; m = np.zeros((h, w), np.uint8); m[0:10] = 255; m[23:31] = 255; bar = np.zeros((h, w, 4), np.uint8)
    for x in P: m[:, max(0, x - 6):x + 7] = 255; m[39:, max(0, x - 9):x + 10] = 255
    src = im.copy(); src[0:10] = im[19:9:-1]; wall = cv2.inpaint(src, m, 4, cv2.INPAINT_TELEA)
    above = whole[425:425 - h:-1, X:X + w].astype(float); a = np.clip(1 - (np.arange(h) - 4) / 14, 0, 1)[:, None, None]; wall = (above * a + wall * (1 - a)).astype(np.uint8)
    for y0, y1, x0, x1 in [(0, 9, 0, w), (24, 29, 0, w)] + [(8, h, x - 3, x + 5) for x in P] + [(h - 9, h, max(0, x - 6), x + 6) for x in P]: bar[y0:y1, x0:x1] = np.dstack([im, np.full((h, w), 255, np.uint8)])[y0:y1, x0:x1]
    add(f'01-hull/{name}-wall.png', np.dstack([wall, np.full((h, w), 255, np.uint8)]), X, 426, 3); add(f'01-hull/{name}-rail.png', bar, X, 427, 61, 'always', 1)

# ---- the corners, from the fuller painting. First, nobody in them
def patch(dst, x, y, src, sx, sy, w, h, soft=5):
    a = np.zeros((887, 1774), np.float32); a[y:y + h, x:x + w] = 1; a = cv2.GaussianBlur(a, (0, 0), soft)[..., None]; t = np.zeros_like(dst); t[max(0, y - 20):y + h + 20, max(0, x - 20):x + w + 20] = src[max(0, sy - 20):sy + h + 20, max(0, sx - 20):sx + w + 20]; dst[:] = (dst * (1 - a) + t * a).astype(np.uint8)
patch(O, 372, 364, O, 322, 364, 58, 38, 1)          # the Gunsmith's head, off his own board
patch(O, 1331, 690, K, 1331, 690, 42, 100, 4)       # the archivist: the same shelf, empty
# the flames: x, where it meets the wick, how tall. Read off the painting by eye: the wax is as bright as the flame, so nothing finds them reliably
flames = [(40, 242, 5), (47, 240, 7), (53, 243, 6), (59, 246, 5), (79, 256, 4), (86, 251, 7), (488, 200, 4), (496, 192, 6), (504, 194, 6), (366, 214, 6), (375, 222, 5), (79, 400, 6),
          (535, 711, 5), (541, 706, 4), (546, 704, 7), (556, 712, 7), (561, 715, 4), (579, 745, 5), (586, 743, 7), (591, 736, 7), (598, 745, 8), (603, 746, 5),
          (1170, 748, 6), (1177, 745, 8), (1184, 736, 8), (1193, 745, 7), (1215, 717, 4), (1221, 713, 7), (1230, 705, 8), (1235, 707, 4), (1241, 712, 6), (1448, 701, 7), (1457, 707, 7), (1465, 703, 8), (1471, 708, 4),
          (1265, 682, 4), (1272, 675, 6), (1427, 671, 7), (1440, 416, 6), (1447, 417, 5), (1674, 306, 5), (1704, 306, 4)]
gone = np.zeros(O.shape[:2], np.uint8)
for x, y, h in flames: gone[y - h - 2:y, x - 3:x + 4] = 255
calm = cv2.inpaint(O, gone, 3, cv2.INPAINT_TELEA)
REG = {   # name: when, z, polygons
 'smith/quarter': ('smith', 19, [[(0, 0), (604, 0), (566, 110), (530, 215), (520, 298), (484, 298), (484, 381), (372, 381), (372, 400), (270, 400), (270, 298), (114, 298), (114, 478), (0, 478)], [(486, 290), (522, 290), (506, 478), (486, 478)]]),
 'glazier/quarter': ('glazier', 19, [[(1292, 360), (1463, 360), (1463, 478), (1292, 478)], [(1644, 264), (1774, 264), (1774, 478), (1660, 478), (1660, 322), (1644, 322)]]),
 'stores/stores': ('stores', 19, [[(397, 500), (424, 482), (440, 496), (652, 724), (612, 790), (397, 790)]]),
 'reliquary/quarter': ('reliquary', 19, [[(1519, 492), (1519, 790), (1122, 790), (1130, 738), (1180, 690), (1388, 494)]])}
fl = []
for name, (when, z, polys) in REG.items():
    a = np.zeros((887, 1774), np.uint8)
    for p in polys: cv2.fillPoly(a, [np.array(p, np.int32)], 255)
    hard = a > 0; q = 5 if when == 'glazier' else 2; a = cv2.GaussianBlur(cv2.erode(a, np.ones((2 * q + 1, 2 * q + 1))), (0, 0), q + .2); ys, xs = np.where(a > 2); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    add(name + '.png', np.dstack([calm, a])[y0:y1, x0:x1], int(x0), int(y0), z, when)
    for x, y, h in flames:
        if y < 887 and hard[y - 1, x]: fl.append([x, y, h, when])
DROP = ('00-vistas/', '04-gunsmith/', '05-glazier/table', '05-glazier/glazier', '05-glazier/hanging', '06-reliquary/', '07-crew/', '02-window/drawn/', '09-light/smith', '09-light/glazier', '01-hull/range-rail', '01-hull/loft-rail')
keep = [l for l in D['layers'] if not l['path'].startswith(DROP) and 'occupant.png' not in l['path']]

# ---- the frames over the Glazier: each person's leading with the glass gone, but for a few bits of their own colour (Jarred: "not sketches ... the empty frames I mean")
PORT = Image.open(OUT.parent / 'glass/portraits-14c.webp').convert('RGBA'); frames = {}
for i, q in enumerate(D['panes']):
    im = np.asarray(PORT.crop((q['source'][0], 0, q['source'][0] + 132, 361))); rgb = im[..., :3]; L_ = rgb.max(2); inside = im[..., 3] > 128; inside[:2] = 0
    calmed = cv2.bilateralFilter(cv2.medianBlur(L_, 5), 9, 40, 5); hat = cv2.morphologyEx(calmed, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    thin = skeletonize(cv2.morphologyEx(((hat > 25) & inside).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3))) > 0).astype(np.uint8); n_, lb, st_, _ = cv2.connectedComponentsWithStats(thin, connectivity=8)
    for k in range(1, n_):
        if st_[k][4] < 20: thin[lb == k] = 0   # texture, not a lead
    lead = cv2.dilate(thin, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))); pad = np.pad(inside.astype(np.uint8), 8); rim = (pad - cv2.erode(pad, np.ones((9, 9))))[8:-8, 8:-8]; lead = np.maximum(lead, rim)
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV); n_, lb, st_, ce_ = cv2.connectedComponentsWithStats(((lead == 0) & inside).astype(np.uint8), connectivity=4); C = []
    for k in range(1, n_):
        m = lb == k
        if 110 < st_[k][4] < 1300 and hsv[..., 1][m].mean() > 120 and hsv[..., 2][m].mean() > 95: C.append((k, ce_[k]))
    rnd = np.random.RandomState(i * 7 + 3); rnd.shuffle(C); pick = []
    for k, c in C:
        if len(pick) < 5 and all(np.hypot(*(c - e)) > 26 for _, e in pick): pick.append((k, c))
    glass = np.isin(lb, [k for k, _ in pick]); half = lambda a: a[:360].reshape(180, 2, 66, 2, -1).astype(float).mean((1, 3))
    A_ = half(lead[..., None])[..., 0] > .45; Gm = (half(glass[..., None])[..., 0] > .5) & ~A_; col = half(rgb); f = np.zeros((180, 66, 4), np.uint8)
    up = np.zeros_like(A_); up[1:] = A_[:-1]; dn = np.zeros_like(A_); dn[:-1] = A_[1:]
    for m, v in ((A_, (84, 97, 124)), (A_ & ~dn, (46, 55, 75)), (A_ & ~up, (150, 164, 192))): f[m] = (*v, 255)
    f[Gm, :3] = np.clip(col[Gm] * 1.12, 0, 255); f[Gm, 3] = 245; frames[q['id']] = f
    new.append(['frame/' + q['id'], f, 0, 0, 0, '', 0])

# ---- one sheet for the new ones
w = 2048; x = y = row = 0; spot = {}
for i, e in sorted(enumerate(new), key=lambda q: -q[1][1].shape[0]):
    h_, w_ = e[1].shape[:2]
    if x + w_ > w: x = 0; y += row + 2; row = 0
    spot[i] = (x, y); x += w_ + 2; row = max(row, h_)
sheet = Image.new('RGBA', (w, y + row), (0, 0, 0, 0)); extra = []
for i, (path, im, X, Y, z, when, over) in enumerate(new):
    sheet.paste(Image.fromarray(im), spot[i])
    if path.startswith('frame/'): frames[path[6:]] = [3, *spot[i], im.shape[1], im.shape[0]]; continue
    extra.append(dict(path=path, atlas=3, sx=spot[i][0], sy=spot[i][1], w=im.shape[1], h=im.shape[0], x=X, y=Y, when=when, opacity=1, blend='source-over', z=z, **({'over': 1} if over else {})))
L = sorted(keep + extra, key=lambda l: l['z'])
P = {k: [('vat.0' + f[5:] if k != 'open' and f.startswith('vat.1') else f) for f in v if 'hung' not in f and f not in ('collection', 'dressing')] for k, v in D['presets'].items()}   # the first vat to open is the Legion's
P['returning'] += ['stores']; P['open'] += ['stores']
D.update(presets=P, layers=L, flames=fl, frames=frames, atlases=[f'ark-{i}.webp' for i in range(4)], built='tools/ark/dress.py, from ChatGPT\u2019s layered kit and the fuller painting')
D.pop('navigation', None); D.pop('moved', None)
j = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
(OUT / 'ark.json').write_text('{' + ',\n'.join(j(k) + ':' + ('[\n' + ',\n'.join(j(e) for e in v) + ']' if k in ('layers', 'panes') else j(v)) for k, v in D.items()) + '}\n')
for i, s in enumerate(S + [sheet]): s.save(OUT / f'ark-{i}.webp', lossless=True, quality=100, method=6)
print(len(L), 'layers,', len(fl), 'flames, sheet', sheet.size, {k: sum(1 for f in fl if f[3] == k) for k in ('smith', 'glazier', 'stores', 'reliquary')})
# a look at it
if len(sys.argv) > 4:
    c = Image.new('RGBA', (1774, 887), (0, 0, 0, 255)); A = S + [sheet]
    for l in L:
        if l['blend'] == 'lighter' or l['when'] not in ('always', 'smith', 'glazier', 'stores', 'reliquary') and '.active' not in l['when']: continue
        c.alpha_composite(A[l['atlas']].crop((l['sx'], l['sy'], l['sx'] + l['w'], l['sy'] + l['h'])), (l['x'], l['y']))
    c = np.asarray(c.convert('RGB')).copy()
    for x, y, h, _ in fl: cv2.circle(c, (x, y), 3, (0, 255, 80), 1)
    Image.fromarray(c).save(sys.argv[4])
