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
  the range      slid 58 to the left, so the Gunsmith's door has a wall of its own. To its right: a rack with his rifles on shelves, and two military chests (drawn here)
  the stairs     three steps lower (Jarred: "They could reach lower, and you walk past/in front of them unless you've jumped onto their level")
  the leadwork   its gaps were four fifths solid, so the rain showed through the black. Now they're leaded glass, and the waves are mosaic (Jarred: "give it ornamentation in those
                 parts, like in the original reference"). Dark until the person beside it is lit, and then it's their colour
  what hangs     the lamps, the two lanterns and the cherub are cut loose and listed in "swing", because the ship rolls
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
def roomy(im, p=16):   # no holes, and a margin all round: the ship rolls, so the view slides about behind the opening
    rgb = im[..., :3].copy(); hole = (im[..., 3] < 250).astype(np.uint8)
    if hole.any():
        n = cv2.dilate(hole, np.ones((5, 5), np.uint8)); _, lab = cv2.distanceTransformWithLabels(n, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); at = {lab[y, x]: rgb[y, x] for y, x in zip(*np.where(n == 0))}
        fill = np.array([[at.get(v, (0, 0, 0)) for v in r] for r in lab], np.uint8); rgb = np.where(n[..., None] > 0, cv2.GaussianBlur(fill, (0, 0), 3), rgb)
    b = cv2.copyMakeBorder(rgb, p, p, p, p, cv2.BORDER_REFLECT_101); return np.dstack([b, np.full(b.shape[:2], 255, np.uint8)])
nave, l = get('00-vistas/nave-rain.png'); add('00-vistas/nave.png', roomy(dry(nave)), l['x'] - 16, l['y'] - 16, 0)
sea, l = get('00-vistas/flood.png'); add('00-vistas/flood.png', roomy(dry(sea)), l['x'] - 16, l['y'] - 16, 0)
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
    if name == 'range': rwall = wall
    else: add(f'01-hull/{name}-wall.png', np.dstack([wall, np.full((h, w), 255, np.uint8)]), X, 426, 3)
    add(f'01-hull/{name}-rail.png', bar, X, 427, 61, 'always', 1)

# ---- the range, 58 to the left, and bare brick where it was. Its beam runs on to the edge of the picture
R0 = whole[279:476, 0:400].copy(); R0[147:147 + 49, 0:387] = rwall; R1 = R0.copy(); R1[14:, 0:210] = R0[14:, 58:268]; R1[14:, 210:268] = R0[14:, 272:330]; R1[:14, 0:80] = R0[:14, 96:176]
lo = R0[170:, 274:384]; R1[170:, 210:268] = lo[:, 4:62]; R1[:, 0:2] = R1[:, 2:3]
add('01-hull/range.png', np.dstack([R1, np.full(R1.shape[:2], 255, np.uint8)]), 0, 279, 3)
rig, l = get('01-hull/rigging.png'); rig[279:, :60, 3] = 0; add('01-hull/rigging.png', rig, l['x'], l['y'], 16)   # the pipe goes in behind the beam, instead of down over the target

# ---- the gaps in the leadwork
from scipy.spatial import cKDTree
PC = {'ruby': ((212, 12, 20), (255, 156, 144), (82, 16, 15)), 'cobalt': ((18, 72, 255), (176, 204, 255), (21, 42, 99)), 'gold': ((240, 196, 40), (255, 251, 208), (92, 70, 18)), 'magenta': ((228, 48, 158), (255, 200, 236), (94, 24, 74)),
      'viridian': ((20, 180, 108), (180, 255, 216), (15, 74, 48)), 'cyan': ((34, 200, 216), (212, 255, 255), (18, 74, 84)), 'violet': ((130, 70, 245), (220, 200, 255), (48, 30, 90)), 'amber': ((255, 116, 16), (255, 208, 164), (94, 44, 12))}   # window.js, PNC
WHO = dict(butcher='ruby', redhand='ruby', martyr='magenta', glutton='magenta', saint='gold', ghost='cobalt', steeplejack='cobalt', mason='viridian', escape='viridian', diver='cyan', ferryman='cyan', anchor='violet', banner='amber', unresting='amber')
rg = np.random.RandomState(23); lead_, ll = get('02-window/leadwork.png'); al = lead_[..., 3].copy(); hL, wL = al.shape; Y_, X_ = np.mgrid[0:hL, 0:wL]; lead_[al > 90, 3] = 255
n_, lb = cv2.connectedComponents((al < 90).astype(np.uint8), connectivity=4); outer = np.zeros_like(al); edge = set(lb[0]) | set(lb[-1]) | set(lb[:, 0]) | set(lb[:, -1]); outer[np.isin(lb, [k for k in edge if k])] = 1; near_out = cv2.dilate(outer, np.ones((5, 5), np.uint8)) > 0
def cells(mask, step):   # seeds in a loose grid; which cell each pixel's in, and whether it's on a lead between two
    sx, sy = np.meshgrid(np.arange(0, wL + step, step), np.arange(0, hL + step, step)); pts = np.stack([sx.ravel(), sy.ravel()], 1) + rg.uniform(-.42, .42, (sx.size, 2)) * step; ys, xs = np.nonzero(mask); d, i = cKDTree(pts).query(np.stack([xs, ys], 1), k=2); return ys, xs, pts, i[:, 0], (d[:, 1] - d[:, 0]) < 1.5
gap = ((al > 170) & (al < 226)).astype(np.uint8); n_, lb = cv2.connectedComponents(gap, connectivity=4); dist = cv2.distanceTransform(gap, cv2.DIST_L2, 3); orn = np.zeros(al.shape, bool)
for k in range(1, n_):
    m = lb == k
    if dist[m].max() > 3.4 and not near_out[m].any() and Y_[m].mean() < 612: orn |= m
band = (((al >= 226) & (al < 251)) & (Y_ > 612)).astype(np.uint8); n_, lb = cv2.connectedComponents(band); tops = sorted((Y_[lb == k].mean(), k) for k in range(1, n_) if (lb == k).sum() > 900); stripe = np.zeros(al.shape, int)
ymid = [y for y, _ in tops]; lev = 0
for a_, (y, k) in enumerate(tops):
    if a_ and y - ymid[a_ - 1] > 8: lev += 1
    stripe[lb == k] = lev + 1
pn = [(q['id'], q['x'] + 33 - ll['x'], q['y'] - ll['y'], q['y'] < 400) for q in D['panes']]; tint = {q['id']: np.zeros((hL, wL, 4), np.uint8) for q in D['panes']}
def glaze(mask, step, pick, dark, lightd):
    ys, xs, pts, c, line = cells(mask, step); nc = len(pts); k = rg.uniform(.3, 1.05, nc); hot = rg.rand(nc) < .16; ang = rg.uniform(0, 6.28, nc); own = {}
    for q in np.unique(c): own[q] = pick(pts[q], stripe[int(np.clip(pts[q][1], 0, hL - 1)), int(np.clip(pts[q][0], 0, wL - 1))])
    f = ((xs - pts[c, 0]) * np.cos(ang[c]) + (ys - pts[c, 1]) * np.sin(ang[c])) / step; v = np.clip(k[c] + f * .5, .05, 1.15); spark = (np.hypot(xs - pts[c, 0] + 2.2, ys - pts[c, 1] + 2.4) < 1.5) & (k[c] > .62)
    u = np.array(dark) * (1 - v[:, None]) + np.array(lightd) * v[:, None]; u[spark] = np.array(lightd) * 1.55; u[line] = (6, 8, 13); lead_[ys, xs, :3] = np.clip(u, 0, 255); who = np.array([own.get(q, '') for q in range(nc)], object)[c]
    for id_ in tint:
        m = who == id_
        if not m.any(): continue
        B_, H_, K_ = (np.array(z, float) for z in PC[WHO[id_]]); t = K_ * (1 - np.clip(v[m], 0, 1)[:, None]) + B_ * np.clip(v[m], 0, 1)[:, None]; h_ = hot[c][m]; t[h_] = t[h_] * .66 + H_ * .34; t[spark[m]] = H_; t[line[m]] = (6, 8, 13); tint[id_][ys[m], xs[m]] = np.dstack([np.clip(t, 0, 255)[None], np.full((1, len(t), 1), 255)])[0]
glaze(orn, 12, lambda p_, s_: min(pn, key=lambda q: abs(p_[0] - q[1]) + .7 * abs(p_[1] - q[2] - 14))[0], (11, 14, 21), (36, 43, 60))
glaze(stripe > 0, 13, lambda p_, s_: min((q for q in pn if q[3] == (s_ % 2 == 0)), key=lambda q: abs(p_[0] - q[1]))[0], (40, 47, 62), (88, 99, 122))
add('02-window/leadwork.png', lead_, ll['x'], ll['y'], 8)
for id_, im in tint.items():
    ys, xs = np.nonzero(im[..., 3]); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; add(f'02-window/ornament/{id_}.png', im[y0:y1, x0:x1], int(x0 + ll['x']), int(y0 + ll['y']), 9, id_ + '.lit')
# the wall under it was painted in full moonlight. The game lays the windows' own light there now, so this only keeps a little
mo = hull[708:788, 560:1214, :3].astype(float); k_ = np.clip(np.minimum(np.arange(654), 653 - np.arange(654)) / 60, 0, 1)[None, :, None] * np.clip(np.arange(80) / 8, 0, 1)[:, None, None]; lo_ = np.minimum(mo, 34 + (mo - 34) * .22); hull[708:788, 560:1214, :3] = (mo * (1 - k_) + lo_ * k_).astype(np.uint8)

# ---- what hangs: cut loose, and painted out of the wall behind. x: the chain. y0: where it's hooked. y1: where the thing starts. box: how far it reaches
swing = []
def hang(name, src, x, y0, y1, box, when, lo=26, hi=60, clean=None, amp=1, shut=3):
    x0, x1, yb = box; pic = src[y0:yb, x0:x1].copy(); L_ = cv2.GaussianBlur(pic.astype(np.float32).max(2), (0, 0), .6); a = np.clip((L_ - lo) / (hi - lo), 0, 1); c = x - x0; top = y1 - y0
    body = (a[top:] > .35).astype(np.uint8); body = cv2.morphologyEx(body, cv2.MORPH_CLOSE, np.ones((shut * 2 + 1, shut * 2 + 1), np.uint8)); n_, lb, st_, _ = cv2.connectedComponentsWithStats(body); keep_ = max(range(1, n_), key=lambda k: st_[k][4]); body = (lb == keep_).astype(np.uint8)
    cs, _ = cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); body = cv2.drawContours(np.zeros_like(body), cs, -1, 1, -1); body = cv2.dilate(body, np.ones((3, 3), np.uint8)); A_ = np.zeros(a.shape, np.float32); A_[top:] = cv2.GaussianBlur(body.astype(np.float32), (0, 0), .5)
    link = np.zeros_like(A_); link[:top + 2, c - 6:c + 7] = a[:top + 2, c - 6:c + 7]
    if clean:   # a clean length of the chain, repeated: part of it has something painted behind it
        q0, q1 = clean; t_ = pic[q0 - y0:q1 - y0, c - 6:c + 7]; u_ = a[q0 - y0:q1 - y0, c - 6:c + 7]; g_ = t_.max(2).astype(float).mean(1); g_ -= g_.mean(); per = max(range(6, min(24, len(g_) - 5)), key=lambda d: (g_[d:] * g_[:-d]).mean() / (g_[d:].std() * g_[:-d].std() + 1e-6))
        for y in range(top + 2): k_ = (y - (q0 - y0)) % per; pic[y, c - 6:c + 7] = t_[k_]; link[y, c - 6:c + 7] = u_[k_]
    A_ = np.maximum(A_, link); gone_ = np.zeros(src.shape[:2], np.uint8); gone_[y0:yb, x0:x1] = cv2.dilate((A_ > .1).astype(np.uint8), np.ones((5, 5), np.uint8)) * 255; gone_[y0:y1, x - 7:x + 8] = 255
    pad_ = slice(max(0, y0 - 30), yb + 30), slice(max(0, x0 - 40), x1 + 40); src[pad_] = cv2.inpaint(src[pad_].copy(), gone_[pad_], 4, cv2.INPAINT_TELEA)
    new.append(['swing/' + name, np.dstack([pic, (A_ * 255).astype(np.uint8)]), 0, 0, 0, '', 0]); swing.append(dict(id=name, x=x0, y=y0, px=x, py=y0, when=when, amp=amp))
hu = np.ascontiguousarray(hull[..., :3].copy()); hang('lantern', hu, 382, 503, 592, (368, 396, 628), 'always', clean=(535, 585), lo=40, hi=72); hull[..., :3] = hu; add('01-hull/ribs-and-walls.png', hull, 0, 0, 2)
hang('cherub', O, 437, 92, 244, (396, 480, 297), 'smith', clean=(112, 196)); hang('lamp-oil', O, 1437, 497, 529, (1424, 1452, 572), 'reliquary', lo=40, hi=70, clean=(498, 517))
lamp, l = get('02-window/lamps.png'); cols = (lamp[..., 3] > 8).any(0); run = np.flatnonzero(np.diff(np.r_[0, cols.astype(int), 0]))
for i, (a_, b_) in enumerate(zip(run[::2], run[1::2])):
    q = lamp[:, a_:b_]; yb = np.flatnonzero((q[..., 3] > 8).any(1)).max() + 1; cx_ = int(round(np.average(np.arange(b_ - a_), weights=(q[:40, :, 3] > 60).sum(0) + 1e-6))); new.append([f'swing/lamp{i}', q[:yb].copy(), 0, 0, 0, '', 0]); swing.append(dict(id=f'lamp{i}', x=int(l['x'] + a_), y=int(l['y']), px=int(l['x'] + a_ + cx_), py=-60, when='always', amp=.5))

# ---- the stairs, three steps lower. Their own last steps again, 42 along and 38 down. The left side, then the same again mirrored
def lower(im, oy):
    at = lambda y: y - oy; w_ = im.shape[1]; src = im.copy(); hard = np.where(src[..., 3:] > 190, src, 0); out = im.copy(); floor = at(786); xs_ = np.arange(w_); ln = 649 + .876 * (xs_ - 556.7)   # the top edge of the beam under them
    cut = np.zeros(im.shape[:2], bool); ys_ = np.arange(im.shape[0])[:, None] + oy; reach = (xs_ >= 560) & (xs_ < 860); cut |= reach & (xs_ >= 652) & (ys_ > 640) & (ys_ < 786); cut |= reach & (xs_ >= 624) & (ys_ > ln + 1) & (ys_ < 786); out[cut] = 0
    soft = reach & (ys_ > 640) & (ys_ < 786) & (out[..., 3] <= 190); out[soft] = 0
    def lay(dx, dy, m):
        t_ = np.zeros_like(hard); t_[dy:, dx:] = hard[:im.shape[0] - dy, :w_ - dx]; lim = np.zeros(im.shape[:2], bool); lim[dy:, dx:] = (np.broadcast_to(ys_, im.shape[:2]) < 737)[:im.shape[0] - dy, :w_ - dx]; m = m & reach & lim & (t_[..., 3] > 0) & (ys_ < 786); out[m] = t_[m]
    lay(29, 26, (xs_ >= 624) & (xs_ < 638) & (ys_ > ln + 1)); lay(42, 38, (xs_ >= 638) & (xs_ < 652) & (ys_ > ln + 1)); lay(42, 38, xs_ >= 652)
    # the landing, a third shorter: you need the middle of the floor
    a_, b_, c_ = 700, 738, 830; strip = out[at(746):at(780), b_:c_].copy(); out[at(746):at(780), a_:c_] = 0; out[at(746):at(780), a_:a_ + c_ - b_] = strip
    yy_, xx_ = np.mgrid[0:im.shape[0], 0:w_]; yy_ = yy_ + oy   # what its two lamps throw on the floor
    for cx_, r_, k_ in ((714, 30, 74), (763, 20, 54)):
        g_ = k_ * np.exp(-(((xx_ - cx_) / r_) ** 2 + ((yy_ - 768) / 15) ** 2)) * (yy_ >= 762) * (yy_ < 786); g_ = np.where(out[..., 3] > 40, 0, g_); lit = g_ > 2; out[lit] = np.dstack([np.full(g_.shape, v, np.uint8) for v in (214, 224, 250)] + [g_.astype(np.uint8)])[lit]
    return out
iron, l = get('08-walkways/iron.png'); iron = lower(iron, l['y']); iron = lower(iron[:, ::-1].copy(), l['y'])[:, ::-1].copy(); add('08-walkways/iron.png', iron, l['x'], l['y'], 62)

# ---- the corners, from the fuller painting. First, nobody in them
def patch(dst, x, y, src, sx, sy, w, h, soft=5):
    a = np.zeros((887, 1774), np.float32); a[y:y + h, x:x + w] = 1; a = cv2.GaussianBlur(a, (0, 0), soft)[..., None]; t = np.zeros_like(dst); t[max(0, y - 20):y + h + 20, max(0, x - 20):x + w + 20] = src[max(0, sy - 20):sy + h + 20, max(0, sx - 20):sx + w + 20]; dst[:] = (dst * (1 - a) + t * a).astype(np.uint8)
patch(O, 372, 364, O, 322, 364, 58, 38, 1)          # the Gunsmith's head, off his own board
patch(O, 1331, 690, K, 1331, 690, 42, 100, 4)       # the archivist: the same shelf, empty
st_m = np.zeros(O.shape[:2], np.uint8); bx = O[326:378, 484:516].max(2); st_m[326:378, 484:516] = cv2.dilate((bx > 88).astype(np.uint8), np.ones((5, 5), np.uint8)) * 255; O[300:400, 460:540] = cv2.inpaint(O[300:400, 460:540].copy(), st_m[300:400, 460:540], 4, cv2.INPAINT_TELEA)   # steam off his kettle: the game draws it
guns = O.copy()                                     # his board as painted, for the rack below
# the flames: x, where it meets the wick, how tall. Read off the painting by eye: the wax is as bright as the flame, so nothing finds them reliably
flames = [(40, 242, 5), (47, 240, 7), (53, 243, 6), (59, 246, 5), (79, 256, 4), (86, 251, 7), (488, 200, 4), (496, 192, 6), (504, 194, 6), (366, 214, 6), (375, 222, 5), (79, 400, 6),
          (535, 711, 5), (541, 706, 4), (546, 704, 7), (556, 712, 7), (561, 715, 4), (579, 745, 5), (586, 743, 7), (591, 736, 7), (598, 745, 8), (603, 746, 5),
          (1170, 748, 6), (1177, 745, 8), (1184, 736, 8), (1193, 745, 7), (1215, 717, 4), (1221, 713, 7), (1230, 705, 8), (1235, 707, 4), (1241, 712, 6), (1448, 701, 7), (1457, 707, 7), (1465, 703, 8), (1471, 708, 4),
          (1265, 682, 4), (1272, 675, 6), (1427, 671, 7), (1440, 416, 6), (1447, 417, 5), (1674, 306, 5), (1704, 306, 4)]
gone = np.zeros(O.shape[:2], np.uint8)
for x, y, h in flames: gone[y - h - 2:y, x - 3:x + 4] = 255
calm = cv2.inpaint(O, gone, 3, cv2.INPAINT_TELEA)
REG = {   # name: when, z, polygons
 'smith/quarter': ('smith', 19, [[(0, 0), (604, 0), (566, 110), (530, 215), (520, 298), (486, 298), (486, 279), (396, 279), (396, 264), (308, 264), (308, 279), (0, 279)], [(486, 290), (522, 290), (506, 478), (486, 478)]]),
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
# ---- the Gunsmith's rack: three of his rifles off the painted board, each on a shelf, his spanners beside them, and tins along the bottom. Framed, so it stops where it stops
rnd = np.random.RandomState(7); new_pic = lambda w, h: np.zeros((h, w, 4), np.uint8)
def box(im, x, y, w, h, c): im[max(0, y):y + h, max(0, x):x + w] = (*[int(np.clip(v, 0, 255)) for v in c], 255)
def bevel(im, x, y, w, h, c, hi=1.5, lo=.5): box(im, x, y, w, h, [v * .12 for v in c]); box(im, x + 1, y + 1, w - 2, h - 2, c); box(im, x + 1, y + 1, w - 2, 1, [v * hi for v in c]); box(im, x + 1, y + h - 2, w - 2, 1, [v * lo for v in c])
RW, RH = 144, 114; rack = new_pic(RW, RH); IR = (70, 77, 92); WO = (92, 80, 70)
bit = guns[303:317, 388:430]; tile = np.concatenate([np.concatenate([bit, bit[:, ::-1]], 1), np.concatenate([bit[::-1], bit[::-1, ::-1]], 1)], 0); back = np.tile(tile, (RH // tile.shape[0] + 1, RW // tile.shape[1] + 1, 1))[:RH, :RW].astype(float)
rows, y = [], 4
for (gx, gy, gw, gh) in ((291, 303, 95, 25), (341, 318, 90, 24), (278, 333, 95, 28)):
    g_ = guns[gy:gy + gh, gx:gx + gw].astype(float); m = np.zeros((gh, gw), np.float32); m[3:-2, 3:-3] = 1; m = cv2.GaussianBlur(m, (0, 0), 1.3)[..., None]; back[y:y + gh, 5:5 + gw] = back[y:y + gh, 5:5 + gw] * (1 - m) + g_ * m; rows.append((y, gh)); y += gh + 4
rack[..., :3] = np.clip(back * .92, 0, 255); rack[..., 3] = 255; sp = guns[316:388, 441:481].copy(); hot = (sp[..., 0].astype(int) - sp[..., 2] > 26)[..., None]; sp = np.where(hot, (sp.mean(2, keepdims=True) * .5 + 22).astype(np.uint8), sp); rack[8:80, 104:144] = np.dstack([sp, np.full(sp.shape[:2], 255, np.uint8)])[:, :40]
for y, h_ in rows:   # under each shelf it's dark
    for k in range(7): rack[y + k, 4:101, :3] = (rack[y + k, 4:101, :3] * (.42 + .083 * k)).astype(np.uint8)
    bevel(rack, 3, y + h_ - 1, 99, 5, WO)
by = rows[-1][0] + rows[-1][1] + 4; box(rack, 4, by, RW - 8, RH - by - 4, (24, 24, 28))
for x, w_, h_, c in ((7, 17, 13, (74, 78, 74)), (26, 17, 13, (66, 70, 68)), (46, 9, 10, (96, 78, 54)), (57, 9, 10, (104, 84, 56)), (70, 22, 11, (78, 68, 60)), (106, 15, 12, (74, 78, 74)), (123, 15, 14, (62, 66, 70))): bevel(rack, x, RH - 5 - h_, w_, h_, c, 1.7); box(rack, x + 2, RH - 5 - h_ + 4, w_ - 4, 1, [v * .55 for v in c])
bevel(rack, 101, 1, 5, RH - 2, IR); bevel(rack, 104, 82, RW - 106, 5, WO)
for a_ in ((0, 0, RW, 5), (0, RH - 5, RW, 5), (0, 0, 5, RH), (RW - 5, 0, 5, RH)): bevel(rack, *a_, IR)
for x in (2, RW // 2 - 1, RW - 4):
    for y in (2, RH - 4): box(rack, x, y, 2, 2, (188, 198, 220))
lit_ = 1.12 - .34 * np.clip(np.arange(RW) / RW, 0, 1)[None, :, None]; rack[..., :3] = np.clip(rack[..., :3] * lit_, 0, 255); sh = np.zeros((RH + 24, RW + 24, 4), np.uint8); sh[12 + 4:12 + RH + 4, 12 + 2:12 + RW + 2, 3] = 210; sh[..., 3] = cv2.GaussianBlur(sh[..., 3], (0, 0), 4); sh[12:12 + RH, 12:12 + RW] = rack
add('smith/rack.png', sh, 340 - 12, 298 - 12, 19.2, 'smith')
# ---- two military chests, one on the other
def chest(w, h, c, star=True):
    im = new_pic(w, h); box(im, 1, 0, w - 2, h, (7, 8, 11)); box(im, 0, 1, w, h - 2, (7, 8, 11)); n_ = lambda a, b: rnd.normal(0, 3.2, (a, b, 1)); lid = 9
    for y0, y1, k in ((1, lid, 1.16), (lid + 1, h - 1, .9)): g_ = np.linspace(1.08, .74, y1 - y0)[:, None, None] * np.array(c)[None, None] * k * np.linspace(1.1, .86, w - 2)[None, :, None] + n_(y1 - y0, w - 2); im[y0:y1, 1:w - 1, :3] = np.clip(g_, 0, 255); im[y0:y1, 1:w - 1, 3] = 255
    im[1, 2:w - 2, :3] = (168, 176, 186); im[2, 2:w - 2, :3] = np.clip(im[2, 2:w - 2, :3] * 1.25, 0, 255); im[lid, 1:w - 1, :3] = (9, 10, 13); im[lid + 1, 1:w - 1, :3] = (im[lid + 1, 1:w - 1, :3] * 1.3).astype(np.uint8)
    for y in range(lid + 9, h - 3, 8): im[y, 1:w - 1, :3] = (im[y, 1:w - 1, :3] * .55).astype(np.uint8)
    M = (104, 112, 128)
    for x in (1, w - 6):   # iron at the corners
        for y0, y1 in ((1, lid), (h - 7, h - 1)): box(im, x, y0, 5, y1 - y0, M); box(im, x, y0, 5, 1, [v * 1.5 for v in M]); box(im, x + 2, y0 + (y1 - y0) // 2, 1, 1, (214, 222, 238))
        box(im, x, lid + 1, 1 if x < 5 else 1, h - lid - 7, [v * .7 for v in M])
    for x in (w // 4 - 3, w - w // 4 - 3): box(im, x, lid - 3, 6, 9, (12, 13, 17)); box(im, x + 1, lid - 2, 4, 7, (140, 148, 164)); box(im, x + 1, lid + 1, 4, 1, (60, 64, 74)); box(im, x + 2, lid + 2, 2, 2, (206, 214, 230))
    if star:
        cy_, cx_ = lid + (h - lid) // 2, w // 2
        for dy in range(-7, 8):
            for dx in range(-7, 8):
                if (abs(dx) + .2) * (abs(dy) + .2) < 1.6 and abs(dx) + abs(dy) < 8 and rnd.rand() > .1: im[cy_ + dy, cx_ + dx, :3] = (196, 198, 196)
    return im
c1, c2 = chest(76, 32, (74, 80, 78)), chest(62, 28, (82, 76, 66)); st = np.zeros((66, 86, 4), np.uint8); st[61:65, 2:84, 3] = 150; st[..., 3] = cv2.GaussianBlur(st[..., 3], (0, 0), 2); put_ = lambda im, x, y: st.__setitem__((slice(y, y + im.shape[0]), slice(x, x + im.shape[1])), np.where(im[..., 3:] > 0, im, st[y:y + im.shape[0], x:x + im.shape[1]])); put_(c1, 4, 32); put_(c2, 13, 4)
add('smith/chests.png', st, 322, 412, 19.3, 'smith')
DROP = ('00-vistas/', '04-gunsmith/', '05-glazier/table', '05-glazier/glazier', '05-glazier/hanging', '06-reliquary/', '07-crew/', '02-window/drawn/', '09-light/smith', '09-light/glazier', '01-hull/range-rail', '01-hull/loft-rail', '01-hull/training-shutter', '01-hull/rigging', '01-hull/ribs-and-walls', '02-window/lamps', '02-window/leadwork', '09-light/panes/', '08-walkways/')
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

# ---- one set of sheets, with only what's used in them
for l in keep: new.append([l['path'], np.asarray(S[l['atlas']].crop((l['sx'], l['sy'], l['sx'] + l['w'], l['sy'] + l['h']))), l['x'], l['y'], l['z'], l['when'], 0, l['opacity'], l['blend']])
SW = 2048; SH = 2048; shelves = []; spot = {}; sheets = 0
for i, e in sorted(enumerate(new), key=lambda q: (-q[1][1].shape[0], -q[1][1].shape[1])):
    h_, w_ = e[1].shape[:2]; r = next((r for r in shelves if r[3] >= h_ and r[3] < h_ * 1.35 + 12 and SW - r[1] >= w_), None)
    if r is None:
        a_ = next((k for k in range(sheets) if sum(q[3] + 2 for q in shelves if q[0] == k) + h_ <= SH), None)
        if a_ is None: a_ = sheets; sheets += 1
        r = [a_, 0, sum(q[3] + 2 for q in shelves if q[0] == a_), h_]; shelves.append(r)
    spot[i] = (r[0], r[1], r[2]); r[1] += w_ + 2
SHEETS = [Image.new('RGBA', (SW, max(q[2] + q[3] for q in shelves if q[0] == k)), (0, 0, 0, 0)) for k in range(sheets)]; extra = []
for i, e in enumerate(new):
    path, im, X, Y, z, when, over = e[:7]; at = dict(atlas=spot[i][0], sx=spot[i][1], sy=spot[i][2], w=im.shape[1], h=im.shape[0]); SHEETS[spot[i][0]].paste(Image.fromarray(im), spot[i][1:])
    if path.startswith('swing/'): next(q for q in swing if q['id'] == path[6:]).update(at); continue
    if path.startswith('frame/'): frames[path[6:]] = list(at.values()); continue
    extra.append(dict(path=path, **at, x=X, y=Y, when=when, opacity=e[7] if len(e) > 7 else 1, blend=e[8] if len(e) > 7 else 'source-over', z=z, **({'over': 1} if over else {})))
L = sorted(extra, key=lambda l: l['z'])
P = {k: [('vat.0' + f[5:] if k != 'open' and f.startswith('vat.1') else f) for f in v if 'hung' not in f and f not in ('collection', 'dressing')] for k, v in D['presets'].items()}   # the first vat to open is the Legion's
P['returning'] += ['stores']; P['open'] += ['stores']
D.update(presets=P, layers=L, flames=fl, frames=frames, swing=swing, atlases=[f'ark-{i}.webp' for i in range(sheets)], built='tools/ark/dress.py, from ChatGPT\u2019s layered kit and the fuller painting')
D.pop('navigation', None); D.pop('moved', None)
j = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
(OUT / 'ark.json').write_text('{' + ',\n'.join(j(k) + ':' + ('[\n' + ',\n'.join(j(e) for e in v) + ']' if k in ('layers', 'panes', 'swing') else j(v)) for k, v in D.items()) + '}\n')
for f in OUT.glob('ark-*.webp'): f.unlink()
for i, s in enumerate(SHEETS): s.save(OUT / f'ark-{i}.webp', lossless=True, quality=100, method=6)
print(len(L), 'layers,', len(fl), 'flames, sheets', [s.size for s in SHEETS], {k: sum(1 for f in fl if f[3] == k) for k in ('smith', 'glazier', 'stores', 'reliquary')})
# a look at it
if len(sys.argv) > 4:
    LIT = [q + '.lit' for q in ('butcher', 'martyr', 'saint', 'ghost', 'diver', 'mason', 'banner')]; c = Image.new('RGBA', (1774, 887), (0, 0, 0, 255)); A = SHEETS
    for l in L:
        if l['blend'] == 'lighter' or l['when'] not in ('always', 'smith', 'glazier', 'stores', 'reliquary') and '.active' not in l['when'] and l['when'] not in LIT: continue
        c.alpha_composite(A[l['atlas']].crop((l['sx'], l['sy'], l['sx'] + l['w'], l['sy'] + l['h'])), (l['x'], l['y']))
    for q in swing: c.alpha_composite(SHEETS[q['atlas']].crop((q['sx'], q['sy'], q['sx'] + q['w'], q['sy'] + q['h'])), (q['x'], q['y']))
    c = np.asarray(c.convert('RGB')).copy()
    for x, y, h, _ in fl: cv2.circle(c, (x, y), 2, (255, 180, 60), 1)
    Image.fromarray(c).save(sys.argv[4])
