#!/usr/bin/env python3
"""Builds assets/ark: the Ark's room, drawn in code at 887 x 444 (one pixel is two of the picture's).   python3 tools/ark/pixel.py KIT [preview.png]

  the room       tools/ark/room.mjs, with the kit the rooms between floors use. Every crate, book, bottle, pipe and stone. Each part that turns up later ("smith", "stores"...) is its own layer
  the window     where its leads run comes from ChatGPT's leadwork (KIT: a folder with the layered kit's data.json and a0.png a1.png a2.png). Its bars, glass, mosaic and rose are drawn here
  the views      the city out of the window and the Spire out of the hatch, drawn here. The game adds the rain and the sea
  the frames     over the Glazier: the leading of each of the game's own portraits, with a few bits of their glass in
What's left of the painted kit is the fourteen portraits, which are the game's. tools/ark/dress.py, which dressed up the paintings, is gone (see docs/LOG.md, 1 Jan 2027)"""
import json, sys, subprocess, tempfile, pathlib
import numpy as np, cv2
from scipy.spatial import cKDTree
from skimage.morphology import skeletonize
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; OUT = HERE.parents[1] / 'assets/ark'; KIT = sys.argv[1]; W, H = 887, 444
D = json.load(open(f'{KIT}/data.json')); S = [Image.open(f'{KIT}/a{i}.png').convert('RGBA') for i in range(3)]; BAY = (np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) + .5) / 16
def get(path): l = next(l for l in D['layers'] if l['path'] == path); return np.asarray(S[l['atlas']].crop((l['sx'], l['sy'], l['sx'] + l['w'], l['sy'] + l['h']))).copy(), l
def half(a, x, y, how='mode'):   # a piece of the picture at (x, y), on the room's pixels. Gives back where it starts too
    px, py = x % 2, y % 2; h, w = a.shape[:2]; p = np.pad(a, ((py, (h + py) % 2), (px, (w + px) % 2)) + ((0, 0),) * (a.ndim - 2), mode='edge' if how == 'mode' else 'constant'); q = p.reshape(p.shape[0] // 2, 2, p.shape[1] // 2, 2, -1).transpose(0, 2, 1, 3, 4).reshape(p.shape[0] // 2, p.shape[1] // 2, 4, -1)
    return q, (x - px) // 2, (y - py) // 2
steps = lambda im, n=15: np.clip(np.floor(im / 255 * n + BAY[np.ix_(np.arange(im.shape[0]) % 4, np.arange(im.shape[1]) % 4)][..., None] * .9) / n * 255, 0, 255)

# ---- the window: what each pixel of it is
lead, ll = get('02-window/leadwork.png'); al = lead[..., 3]; hL, wL = al.shape; Y_ = np.mgrid[0:hL, 0:wL][0]
n_, lb = cv2.connectedComponents((al < 90).astype(np.uint8), connectivity=4); edge = set(lb[0]) | set(lb[-1]) | set(lb[:, 0]) | set(lb[:, -1]); outer = np.isin(lb, [k for k in edge if k]); near_out = cv2.dilate(outer.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
kind = np.where(outer, 9, np.where(al < 90, 0, 1)).astype(np.uint8); gap = ((al > 170) & (al < 226)).astype(np.uint8); n_, lb = cv2.connectedComponents(gap, connectivity=4); dist = cv2.distanceTransform(gap, cv2.DIST_L2, 3)
for k in range(1, n_):
    m = lb == k
    if dist[m].max() > 3.4 and not near_out[m].any() and Y_[m].mean() < 612: kind[m] = 2
kind[(al >= 226) & (al < 251) & (Y_ > 612)] = 3
q, mx, my = half(kind, ll['x'], ll['y']); cnt = np.stack([(q[..., 0] == v).sum(-1) * f for v, f in ((0, 1.02), (1, 1.1), (2, 1), (3, 1.05), (9, 1))], -1); K = np.array([0, 1, 2, 3, 9], np.uint8)[cnt.argmax(-1)]; MASK = np.full((H, W), 9, np.uint8); MASK[my:my + K.shape[0], mx:mx + K.shape[1]] = K
# its people stand where they always did. Everything round them is set out again: the rose, bars running out from it, and glass in whatever's left inside the arch
Yy, Xx = np.mgrid[0:H, 0:W].astype(float); Yy += .5; Xx += .5; Xl = np.minimum(Xx, W - Xx); rad = np.hypot(Xl - 577.5, np.minimum(0, Yy - 292)); RX, RY = 443.5, 75.5; rr = np.hypot(Xx - RX, Yy - RY)
pane = np.zeros((H, W), bool); P = [(q['id'], q['x'] / 2 + 16.5, q['y'] / 2, q['y'] < 400) for q in D['panes']]
for l in D['layers']:
    if l['path'].startswith('02-window/lit/'): im = get(l['path'])[0]; q, x, y = half(im[..., 3], l['x'], l['y'], 'z'); a = (q[..., 0] > 128).sum(-1) >= 2; pane[y:y + a.shape[0], x:x + a.shape[1]] |= a
# the waves run right across, behind the stairs: the window's looked at on its own too
swell = lambda x: np.cos((x - 443.5) / 76 * 2 * np.pi) * -3.9
inside = (rad < 320) & (Yy < 353) & (np.abs(Xx - 443.5) < 184); wave = np.zeros((H, W), bool)
for lev_ in (319.6, 330.6, 341.6): wave |= (np.abs(Yy - lev_ - swell(Xx)) < 3.3) & (np.abs(Xx - 443.5) < 166) & (Yy < 350)
M2 = np.where((MASK != 9) | inside, 1, 9).astype(np.uint8); M2[(MASK == 9) & ~inside] = 9; far = cv2.distanceTransform((~pane).astype(np.uint8), cv2.DIST_L2, 5); ang = np.arctan2(Xx - RX, RY - Yy); near_bar = np.zeros((H, W), bool)
for a in [0, 42, 74, 104, 136]:
    for s in (1, -1): t = np.radians(a) * s; d = np.abs((Xx - RX) * np.cos(t) + (Yy - RY) * np.sin(t)); near_bar |= (d < 1.7) & ((Xx - RX) * np.sin(t) - (Yy - RY) * np.cos(t) > 0) & (rr < 150) & (Yy < 128)
glass = (rad < 300) & (far > 3.2) & (rr > 41) & ~near_bar & (((Yy < 207)) | ((Yy > 218) & (Yy < 305))) & (np.abs(Yy - 168) > 1.6); n_, lb = cv2.connectedComponents(glass.astype(np.uint8), connectivity=4)
for k in range(1, n_):
    if (lb == k).sum() < 26: glass[lb == k] = False
M2[glass] = 2; M2[wave] = 3; M2[pane] = 0; MASK = M2
new = []   # path, picture, x, y, z, when, over, opacity, blend
add = lambda path, im, x, y, z, when='always', over=0, op=1, bl='source-over': new.append((path, im, int(x), int(y), z, when, over, op, bl))

# ---- the room
T = tempfile.mkdtemp(); (pathlib.Path(T) / 'mask').write_bytes(MASK.tobytes()); print(subprocess.run(['node', str(HERE / 'room.mjs'), T + '/mask', T + '/out'], check=True, capture_output=True, text=True).stdout.strip())
J = json.load(open(T + '/out.json')); raw = np.fromfile(T + '/out.bin', np.uint8); pic = {e['name']: (raw[e['at']:e['at'] + e['w'] * e['h'] * 4].reshape(e['h'], e['w'], 4), e) for e in J['list']}
add('room/base', pic['base'][0], 0, 0, 2)
only = pic['bare'][0].copy(); only[(MASK == 9) | (rad >= 320) | (Yy >= 353)] = 0; only[352:357, 254:633] = np.array([(150, 166, 204, 255), (96, 109, 142, 255), (70, 80, 106, 255), (52, 60, 82, 255), (20, 24, 36, 255)], np.uint8)[:, None]; add('look/window', only[8:358, 258:629], 258, 8, 3, 'look')
# the stairs, over the glass and the waves. Their dark edge only shows where there's glass behind it
st = pic['stairs'][0].copy(); ring = (st[..., :3] == (7, 9, 15)).all(-1) & (st[..., 3] > 0); st[ring & (MASK != 3) & (MASK != 2)] = 0; ys, xs = np.nonzero(st[..., 3]); add('room/stairs', st[ys.min():ys.max() + 1, xs.min():xs.max() + 1], xs.min(), ys.min(), 12)
# each corner fills up in four goes, and each go is only what it adds: the game lays down as many as you've earned (ark.js, arkStage)
for i, f in enumerate(('smith', 'glazier', 'stores', 'reliquary')):
    for n in '1234': im, e = pic[f + '.' + n]; add(f'room/{f}.{n}', im, e['x'], e['y'], 19 + i * .1 + int(n) * .01, f'{f}.{n}')
# whoever looks after the Reliquary, by his book. He's only there once you've met him (ark.js, arkMeet). Drawn pixel for pixel in art/ark/scholar.png
who = np.asarray(Image.open(HERE.parents[1] / 'art/ark/scholar.png').convert('RGBA')); add('room/scholar', who, 661, 394 - who.shape[0], 19.6, 'scholar')
add('room/rails', pic['rails'][0][205:240], 0, 205, 61, 'always', 1)
for i, f in enumerate(('door/arms0', 'door/arms1', 'door/glz0', 'door/glz1')): pass

# ---- the vats when they're on, and the shine on their glass that goes over whoever's in them
v_, u_ = np.mgrid[0:50, 0:28].astype(float); u_ = (u_ + .5) / 14 - 1; body = (.34 + .5 * (1 - np.abs(v_ / 50 - .42) * 1.25)) * (1 - np.abs(u_) ** 3 * .72) * np.where(v_ < 3, .5, 1)
LED = [(255, 62, 92), (70, 226, 255), (150, 245, 110), (255, 214, 92)]
for i in range(4):
    x = 36 + 43 * i; on = np.dstack([*(steps((body[..., None] * np.array([205, 222, 250]))).transpose(2, 0, 1)), np.full(body.shape, 255)]).astype(np.uint8); add(f'vat/{i}/on', on, x - 14, 318, 22, f'vat.{i}.active')
    gl = np.zeros((50, 28, 4), np.uint8); gl[3:47, 2] = (236, 244, 255, 190); gl[6:30, 4] = (226, 238, 255, 90); gl[34:38, 4] = (226, 238, 255, 90); gl[3:47, 25] = (200, 216, 244, 70); gl[0:2] = (10, 14, 22, 150); add(f'vat/{i}/glass', gl, x - 14, 318, 26)
    led = np.zeros((84, 9, 4), np.uint8); led[0:3, 3:6] = (*LED[i], 255); led[1, 4] = (255, 255, 255, 255)
    for q in (1, 5): led[79:81, q:q + 3] = (*LED[i], 255)
    add(f'vat/{i}/led', led, x - 4, 309, 29, f'vat.{i}.occupied')

# ---- leaded glass in the gaps, mosaic in the waves. Dark until the person beside it is lit, and then theirs
PC = {'ruby': ((212, 12, 20), (255, 156, 144), (82, 16, 15)), 'cobalt': ((18, 72, 255), (176, 204, 255), (21, 42, 99)), 'gold': ((240, 196, 40), (255, 251, 208), (92, 70, 18)), 'magenta': ((228, 48, 158), (255, 200, 236), (94, 24, 74)),
      'viridian': ((20, 180, 108), (180, 255, 216), (15, 74, 48)), 'cyan': ((34, 200, 216), (212, 255, 255), (18, 74, 84)), 'violet': ((130, 70, 245), (220, 200, 255), (48, 30, 90)), 'amber': ((255, 116, 16), (255, 208, 164), (94, 44, 12))}   # window.js, PNC
WHO = dict(butcher='ruby', redhand='ruby', martyr='magenta', glutton='magenta', saint='gold', ghost='cobalt', steeplejack='cobalt', mason='viridian', escape='viridian', diver='cyan', ferryman='cyan', anchor='violet', banner='amber', unresting='amber')
rg = np.random.RandomState(23); dark_ = np.zeros((H, W, 4), np.uint8); tint = {q[0]: np.zeros((H, W, 4), np.uint8) for q in P}; n_, lb, st_, ce_ = cv2.connectedComponentsWithStats((MASK == 3).astype(np.uint8)); stripe = np.zeros((H, W), int)
for lev, k in enumerate(sorted(range(1, n_), key=lambda k: ce_[k][1])): stripe[lb == k] = lev + 1
def glaze(mask, step, pick, lo, hi, line=.95):
    sx, sy = np.meshgrid(np.arange(0, W + step, step), np.arange(0, H + step, step)); pts = np.stack([sx.ravel(), sy.ravel()], 1) + rg.uniform(-.4, .4, (sx.size, 2)) * step; ys, xs = np.nonzero(mask); d, c = cKDTree(pts).query(np.stack([xs, ys], 1), k=2); ln = d[:, 1] - d[:, 0] < line; c = c[:, 0]; n = len(pts)
    k = rg.uniform(.32, 1.05, n); hot = rg.rand(n) < .15; ang = rg.uniform(0, 6.28, n); own = {q: pick(pts[q], stripe[min(H - 1, max(0, int(pts[q][1]))), min(W - 1, max(0, int(pts[q][0])))]) for q in np.unique(c)}
    f = ((xs - pts[c, 0]) * np.cos(ang[c]) + (ys - pts[c, 1]) * np.sin(ang[c])) / step; v = np.clip(np.floor((k[c] + f * .55) * 6) / 6, .05, 1.1); near = {}
    for j in range(len(c)):   # one bright pixel in some of the pieces
        if not ln[j] and k[c[j]] > .7: e = np.hypot(xs[j] - pts[c[j], 0] + 1.4, ys[j] - pts[c[j], 1] + 1.4); near[c[j]] = min(near.get(c[j], (9, 0)), (e, j))
    sp = np.zeros(len(c), bool); sp[[j for _, j in near.values()]] = True; u = np.array(lo) * (1 - v[:, None]) + np.array(hi) * v[:, None]; u[sp] = np.array(hi) * 1.5; u[ln] = (6, 8, 13); dark_[ys, xs] = np.hstack([np.clip(u, 0, 255), np.full((len(u), 1), 255)]); who = np.array([own.get(q, '') for q in range(n)], object)[c]
    for id_ in tint:
        m = who == id_
        if not m.any(): continue
        B, Hi, Lo = (np.array(z, float) for z in PC[WHO[id_]]); t = Lo * (1 - np.clip(v[m], 0, 1)[:, None]) + B * np.clip(v[m], 0, 1)[:, None]; h_ = hot[c][m]; t[h_] = t[h_] * .66 + Hi * .34; t[sp[m]] = Hi; t[ln[m]] = (6, 8, 13); tint[id_][ys[m], xs[m]] = np.hstack([np.clip(t, 0, 255), np.full((len(t), 1), 255)])
glaze(MASK == 2, 6.4, lambda p_, s_: min(P, key=lambda q: abs(p_[0] - q[1]) + .7 * abs(p_[1] - q[2] - 7))[0], (11, 14, 21), (40, 48, 66))
glaze(MASK == 3, 6.6, lambda p_, s_: min((q for q in P if q[3] == (s_ % 2 == 1)), key=lambda q: abs(p_[0] - q[1]))[0], (40, 47, 62), (92, 104, 128))
# the rose: a petal for each of them, going round from the top, and a star in the middle
rose = np.zeros((H, W, 4), np.uint8); d_ = rr < 37.6; rose[d_] = (7, 9, 15, 255); A_ = (ang / (2 * np.pi)) % 1 * 14; ix = np.floor(A_).astype(int) % 14; off = (A_ - np.floor(A_) - .5) * 2 * np.pi / 14 * rr; half_w = np.where(rr < 23, (rr - 8.5) / 14.5, (35.6 - rr) / 12.6) * 5.6; petal = (np.abs(off) < half_w) & (rr > 9)
for i, q in enumerate(P):
    m = petal & (ix == i); rim = m & (np.abs(off) > half_w - 1.1); B, Hi, Lo = (np.array(z, float) for z in PC[WHO[q[0]]]); g = np.where((off < 0)[..., None], 1., .68); c_ = np.zeros((H, W, 4), np.uint8); col = np.where((rr > 23)[..., None], B, B * .6 + Hi * .4) * g; col[rim] = (Lo * .7 + B * .3); c_[m] = np.hstack([np.clip(col[m], 0, 255), np.full((m.sum(), 1), 255)]); un = np.where((rr > 23)[..., None], (58, 64, 78), (74, 81, 97)) * g; un[rim] = (30, 34, 44); rose[m] = np.hstack([un[m], np.full((m.sum(), 1), 255)])
    ys, xs = np.nonzero(tint[q[0]][..., 3]); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; add('02-window/ornament/' + q[0], tint[q[0]][y0:y1, x0:x1], x0, y0, 9, q[0] + '.lit'); ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; add('02-window/petal/' + q[0], c_[y0:y1, x0:x1], x0, y0, 12, q[0] + '.lit')
sx, sy = np.abs(Xx - RX), np.abs(Yy - RY); star = (sx + .25) * (sy + .25) < 5.2; star &= (sx + sy) < 12.5; rose[star] = (236, 240, 252, 255); rose[star & (np.minimum(sx, sy) > 1) & (Yy > RY)] = (190, 200, 226, 255)
ys, xs = np.nonzero(dark_[..., 3]); add('02-window/glass', dark_[ys.min():ys.max() + 1, xs.min():xs.max() + 1], xs.min(), ys.min(), 8); add('02-window/rose', rose[36:116, 403:484], 403, 36, 11)

# ---- outside. Flat tones with a dithered step between them, a city drowned to its shoulders, and the Spire
def noise(sh, sx, sy, seed):
    r = np.random.RandomState(seed).rand(64, 64); y, x = np.mgrid[0:sh[0], 0:sh[1]]; x = x / sx; y = y / sy; i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, g = x - i, y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); a = lambda p, q: r[(j + q) % 64, (i + p) % 64]; return (a(0, 0) * (1 - f) + a(1, 0) * f) * (1 - g) + (a(0, 1) * (1 - f) + a(1, 1) * f) * g
RAMP = np.array([[20, 26, 40], [30, 38, 56], [42, 52, 74], [55, 67, 92], [70, 83, 110], [88, 102, 130], [108, 123, 151], [130, 146, 174], [156, 172, 198]], float)
def tones(v, amt=.8): h, w = v.shape; k = np.clip(np.floor(v * 8 + (BAY[np.ix_(np.arange(h) % 4, np.arange(w) % 4)] - .5) * amt + .5), 0, 8).astype(int); return RAMP[k]
def spire(im, lit, cx, base, h, w, tone, sd, lamps=0):   # a tower in flat steps: buttresses stepping in, pinnacles on every step, a needle on top
    r = np.random.RandomState(sd); y = base; W2 = w / 2; lv = [(0, .34, 1), (.34, .56, .74), (.56, .72, .5), (.72, .84, .3)]; Hh, Ww = im.shape[:2]
    def box(x0, x1, y0, y1, c): im[max(0, int(y0)):max(0, int(y1)), max(0, int(x0)):max(0, int(x1))] = c
    def pin(x, y1, hh, ww):
        for j in range(int(hh)): q = max(.5, ww / 2 * (j + 1) / hh); box(round(x - q), round(x + q), y1 - hh + j, y1 - hh + j + 1, tone)
    for a, b, k in lv:
        y0, y1, q = base - h * b, base - h * a, W2 * k; box(cx - q, cx + q, y0, y1 + 40 * (a == 0), tone); hi = np.minimum(np.array(tone) * 1.24 + 5, 255); box(cx - q, cx - q + 1, y0, y1, hi)
        for s_ in (-1, 1): box(cx + s_ * q - 1, cx + s_ * q + 2, y0 + 3, y1, tone); pin(cx + s_ * q + .5, y0 + 4, max(4, h * .07), 3)
        if k < 1: [pin(cx + s_ * q * .5, y0 + 2, max(3, h * .05), 2) for s_ in (-1, 1)]
        for _ in range(int(lamps * k)):
            x, yy = int(cx + r.uniform(-.7, .7) * q), int(r.uniform(y0 + 4, y1 - 3)); im[yy:yy + 2, x:x + 1] = lit
    pin(cx, base - h * .8, h * .2, max(3, W2 * .5)); box(cx, cx + 1, base - h * 1.06, base - h, tone)
Hn, Wn = 372, 376; yy, xx = np.mgrid[0:Hn, 0:Wn] / np.array([Hn, Wn])[:, None, None]; cl = noise((Hn, Wn), 62, 17, 3) * .55 + noise((Hn, Wn), 27, 8, 4) * .3 + noise((Hn, Wn), 11, 4, 5) * .15; sky = tones(.3 + .46 * yy ** 1.4 + (cl - .5) * .5); AM = (255, 196, 120)
clear = sky.copy()
for i, (x, h, w, tn, b) in enumerate([(62, 66, 17, 3.6, 322), (88, 104, 26, 2.9, 322), (122, 58, 15, 3.7, 322), (163, 92, 22, 3, 322), (196, 60, 15, 3.6, 322), (238, 128, 32, 2.4, 324), (272, 70, 17, 3.4, 322), (308, 98, 23, 2.9, 322), (334, 62, 16, 3.5, 322)]): k = int(tn); t = RAMP[k] * (1 - tn + k) + RAMP[k + 1] * (tn - k); spire(sky, AM, x, b, h, w, t, i, 2)
for x in range(0, Wn, 7): h = 10 + int(22 * noise((1, Wn), 23, 1, 8)[0, x] + 8 * np.random.RandomState(x).rand()); sky[318 - h:330, x:x + 8] = RAMP[2] * .5 + RAMP[3] * .5
city = (sky != clear).any(-1)
mist = np.clip((np.arange(Hn) - 276) / 52, 0, 1)[:, None] * (.3 + .6 * noise((Hn, Wn), 40, 7, 9)); m_ = mist + (BAY[np.ix_(np.arange(Hn) % 4, np.arange(Wn) % 4)] - .5) * .34; sky[m_ > .46] = sky[m_ > .46] * .5 + RAMP[6] * .5; sky[m_ > .74] = RAMP[6]; sky[m_ > 1.0] = RAMP[7] * .5 + RAMP[6] * .5
# the same view when there's lightning: the cloud lit from inside, and the city black against it. The game draws the bolt (ark.js, arkStorm)
def lit_sky(cl, city, mist, name, x, y):
    h, w = cl.shape; v = np.clip(.5 + (cl - .5) * 2.1, 0, 1); k = np.floor(v * 6 + BAY[np.ix_(np.arange(h) % 4, np.arange(w) % 4)]) / 6; c = np.array([112, 128, 162]) * (1 - k[..., None]) + np.array([238, 244, 255]) * k[..., None]
    im = np.dstack([np.clip(c, 0, 255), np.full((h, w), 255)]); im[city] = (6, 8, 14, 205); im[mist] = (150, 166, 198, 200); add('flash/' + name, im.astype(np.uint8), x, y, 1, 'flash')
lit_sky(cl, city, m_ > .46, 'nave', 255, -3)
add('00-vistas/nave', np.dstack([sky, np.full((Hn, Wn), 255)]).astype(np.uint8), 255, -3, 0)
Hf, Wf = 156, 112; yy, xx = np.mgrid[0:Hf, 0:Wf] / np.array([Hf, Wf])[:, None, None]; cl = noise((Hf, Wf), 44, 12, 13) * .6 + noise((Hf, Wf), 17, 5, 14) * .4; glow = np.exp(-(((xx - .62) * 1.6) ** 2 + ((yy - .42) * 1.5) ** 2) * 3); sky = tones(.36 + .2 * yy + (cl - .5) * .5 + glow * .24); clear = sky.copy(); spire(sky, AM, 20, 94, 46, 15, RAMP[3], 5, 2); spire(sky, AM, 34, 94, 30, 11, RAMP[4], 9, 1); spire(sky, AM, 101, 94, 54, 15, RAMP[3], 6, 2); back = sky.copy()
SP, SD, SH = RAMP[1], RAMP[0], RAMP[3]; cx = 69   # the Spire: the title's, seen from the water. Needle, lantern stage, belfry, and shoulders stepping out on buttresses
def bx(x0, x1, y0, y1, c): sky[y0:y1, x0:x1] = c
for y in range(18, 47): q = (y - 18) / 29 * 3.4; bx(int(cx - q), int(cx + q + 1), y, y + 1, SP); sky[y, int(cx - q)] = SH
for q, y0, y1 in ((4, 46, 58), (6, 57, 70), (9, 69, 84), (13, 83, 100)):
    bx(cx - q, cx + q + 1, y0, y1, SP); bx(cx - q, cx - q + 1, y0, y1, SH); bx(cx - q, cx + q + 1, y0, y0 + 1, SH); bx(cx + q - 1, cx + q + 1, y0 + 1, y1, SD)
    for s_ in (-1, 1):
        X = cx + s_ * (q + 2); bx(X - 1, X + 2, y0 + 5, y1, SP); bx(X - 1, X, y0 + 5, y1, SH); bx(X, X + 1, y0 - 3, y0 + 5, SP); bx(X - 1, X + 2, y0 + 1, y0 + 2, SH)
        if q > 6: X += s_ * 4; bx(X - 1, X + 2, y0 + 10, y1, SP); bx(X - 1, X, y0 + 10, y1, SH); bx(X, X + 1, y0 + 4, y0 + 10, SP)
    for x in range(cx - q + 3, cx + q - 1, 3): bx(x, x + 1, y0 + 4, y1 - 3, SD)
for x, y in ((cx, 49), (cx, 53), (cx - 2, 61), (cx + 2, 61), (cx - 2, 65), (cx + 2, 65)): bx(x, x + 1, y, y + 3, (226, 236, 255))
bx(cx, cx + 1, 73, 79, (255, 176, 96)); sky[6:46, cx] = np.linspace((120, 60, 110), (214, 226, 250), 40)
city = (sky != clear).any(-1); keep_ = (sky.max(-1) > 200); dd = np.hypot(np.mgrid[0:Hf, 0:Wf][1] - cx, np.mgrid[0:Hf, 0:Wf][0] - 33); hz = np.exp(-((dd - 7) / 3.2) ** 2)[..., None]; sky = sky + (np.array([255, 74, 158]) - sky) * hz * .34; sky[(dd > 6.4) & (dd < 7.5)] = (255, 92, 168)
mist = np.clip((np.arange(Hf) - 78) / 22, 0, 1)[:, None] * (.4 + .6 * noise((Hf, Wf), 26, 5, 19)); m_ = mist + (BAY[np.ix_(np.arange(Hf) % 4, np.arange(Wf) % 4)] - .5) * .34; sky[m_ > .42] = sky[m_ > .42] * .45 + RAMP[6] * .55; sky[m_ > .72] = RAMP[6] * .5 + RAMP[7] * .5; lit_sky(cl, city, (m_ > .42) | (np.mgrid[0:Hf, 0:Wf][0] > 100), 'flood', 786, 246)
add('00-vistas/flood', np.dstack([sky, np.full((Hf, Wf), 255)]).astype(np.uint8), 786, 246, 0)
pv = tones(.42 + (noise((34, 34), 15, 6, 21) - .5) * .5 + np.mgrid[0:34, 0:34][0] / 34 * .16); add('00-vistas/porthole', np.dstack([pv, np.full((34, 34), 255)]).astype(np.uint8), 759, 115, 0)

# ---- the frames over the Glazier: each portrait's leading with the glass gone, but for a few bits of its own colour (Jarred: "not sketches ... the empty frames I mean")
PORT = Image.open(OUT.parent / 'glass/portraits-14c.webp').convert('RGBA'); frames = {}
for i, q in enumerate(D['panes']):
    im = np.asarray(PORT.crop((q['source'][0], 0, q['source'][0] + 132, 361)))[:360]; rgb = im[..., :3]; L_ = cv2.GaussianBlur(rgb.max(2), (0, 0), 1.6); ins = im[..., 3] > 128; ins[:2] = 0; hat = cv2.morphologyEx(L_, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))); sm = cv2.resize(((hat > 34) & ins).astype(np.float32), (33, 90), interpolation=cv2.INTER_AREA); thin = skeletonize(sm > .42).astype(np.uint8); n_, lb, st_, _ = cv2.connectedComponentsWithStats(thin, connectivity=8)
    for k in range(1, n_):
        if st_[k][4] < 9: thin[lb == k] = 0
    a = cv2.resize(ins.astype(np.float32), (33, 90), interpolation=cv2.INTER_AREA) > .5; pad = np.pad(a.astype(np.uint8), 2); rim = (pad - cv2.erode(pad, np.ones((3, 3), np.uint8)))[2:-2, 2:-2] > 0; lead_ = (thin > 0) & a | rim; col = cv2.resize(rgb, (33, 90), interpolation=cv2.INTER_AREA).astype(float); hsv = cv2.cvtColor(col.astype(np.uint8), cv2.COLOR_RGB2HSV); n_, lb, st_, ce_ = cv2.connectedComponentsWithStats((~lead_ & a).astype(np.uint8), connectivity=4); C = [(k, ce_[k]) for k in range(1, n_) if 5 < st_[k][4] < 95 and hsv[..., 1][lb == k].mean() > 120 and hsv[..., 2][lb == k].mean() > 90]; rnd = np.random.RandomState(i * 7 + 3); rnd.shuffle(C); pick = []
    for k, c in C:
        if len(pick) < 5 and all(np.hypot(*(c - e)) > 7 for _, e in pick): pick.append((k, c))
    f = np.zeros((90, 33, 4), np.uint8); g_ = np.isin(lb, [k for k, _ in pick]); f[g_, :3] = np.clip(steps(col * 1.15)[g_], 0, 255); f[g_, 3] = 255; up = np.zeros_like(lead_); up[1:] = lead_[:-1]; f[lead_] = (88, 102, 130, 255); f[lead_ & ~up] = (146, 162, 194, 255); f[rim] = (112, 128, 160, 255); f[rim & ~up] = (176, 192, 222, 255); frames[q['id']] = f; new.append(('frame/' + q['id'], f, 0, 0, 0, '', 0, 1, ''))
swing = []; 
for k, pic_, x, y, px, py, when, amp in (('cherub', 'cherub', 197, 46, 218, 46, 'smith.3', 1), ('lantern', 'lantern', 186, 248, 191, 248, 'always', 1), ('oil', 'oil', 713, 248, 718, 248, 'reliquary.2', 1), ('lamp-range', 'lamp-range', 111, 0, 127, -20, 'always', .5), ('lampA', 'lampA', 297, 0, 315, -30, 'always', .5), ('lampB', 'lampB', 366, 0, 384, -30, 'always', .5), ('lampC', 'lampB', 484, 0, 502, -30, 'always', .5), ('lampD', 'lampA', 553, 0, 571, -30, 'always', .5)):
    swing.append(dict(id=k, x=x * 2, y=y * 2, px=px * 2, py=py * 2, when=when, amp=amp, pic=pic_))
for k in {q['pic'] for q in swing}: new.append(('swing/' + k, pic['bit/' + k][0], 0, 0, 0, '', 0, 1, ''))
for k in ('door/arms0', 'door/arms1', 'door/glz0', 'door/glz1'): new.append((k, pic['bit/' + k][0], 0, 0, 0, '', 0, 1, ''))
# the portraits themselves, as they are: they're the game's own, and they're looked at up close
lits = [(l['path'][:-4], get(l['path'])[0], l) for l in D['layers'] if l['path'].startswith('02-window/lit/')]

# ---- one set of sheets. Anything that isn't a portrait is at half size: "k" says how many of the picture's pixels one of its own is
SW = 2048; shelves = []; spot = {}; items = [(n[0], n[1]) for n in new] + [(a, b) for a, b, _ in lits]
for i, (_, im) in sorted(enumerate(items), key=lambda q: (-q[1][1].shape[0], -q[1][1].shape[1])):
    h_, w_ = im.shape[:2]; r = next((r for r in shelves if r[2] >= h_ and SW - r[0] >= w_), None)
    if r is None: r = [0, sum(q[2] + 2 for q in shelves), h_]; shelves.append(r)
    spot[i] = (r[0], r[1]); r[0] += w_ + 2
sheet = Image.new('RGBA', (SW, shelves[-1][1] + shelves[-1][2]), (0, 0, 0, 0)); layers = []; doors = {}
for i, (path, im) in enumerate(items):
    at = dict(atlas=0, sx=spot[i][0], sy=spot[i][1], w=im.shape[1], h=im.shape[0]); sheet.paste(Image.fromarray(im.astype(np.uint8)), spot[i])
    if path.startswith('swing/'): [q.update(at) for q in swing if q['pic'] == path[6:]]; continue
    if path.startswith('frame/'): frames[path[6:]] = list(at.values()); continue
    if path.startswith('door/'): doors[path[5:]] = list(at.values()); continue
    if i >= len(new): l = lits[i - len(new)][2]; layers.append(dict(path=path, **at, x=l['x'], y=l['y'], when=l['when'], opacity=1, blend='source-over', z=10)); continue
    _, _, x, y, z, when, over, op, bl = new[i]; layers.append(dict(path=path, **at, k=2, x=x * 2, y=y * 2, when=when, opacity=op, blend=bl, z=z, **({'over': 1} if over else {})))
layers.sort(key=lambda l: l['z']); [q.pop('pic') for q in swing]
PR = {k: [('vat.0' + f[5:] if k != 'open' and f.startswith('vat.1') else f) for f in v if 'hung' not in f and f not in ('collection', 'dressing')] for k, v in D['presets'].items()}; PR['returning'] += ['stores']; PR['open'] += ['stores']   # the first vat to open is the Legion's
new_D = dict(width=1774, height=887, built='tools/ark/pixel.py', atlases=['ark-0.webp'], presets=PR, panes=D['panes'], flames=J['flames'], frames=frames, doors=doors, swing=swing, layers=layers)
j = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
(OUT / 'ark.json').write_text('{' + ',\n'.join(j(k) + ':' + ('[\n' + ',\n'.join(j(e) for e in v) + ']' if k in ('layers', 'panes', 'swing') else j(v)) for k, v in new_D.items()) + '}\n')
for f in OUT.glob('ark-*.webp'): f.unlink()
sheet.save(OUT / 'ark-0.webp', lossless=True, quality=100, method=6); print(len(layers), 'layers,', len(J['flames']), 'flames, sheet', sheet.size, (OUT / 'ark-0.webp').stat().st_size // 1024, 'KB')
if len(sys.argv) > 2:
    c = Image.new('RGBA', (1774, 888), (0, 0, 0, 255)); big = lambda im, k: im.resize((im.width * k, im.height * k), 0); cut = lambda q: sheet.crop((q['sx'], q['sy'], q['sx'] + q['w'], q['sy'] + q['h']))
    LIT = [q + '.lit' for q in ('butcher', 'martyr', 'ghost', 'diver', 'mason', 'banner', 'glutton')] + ['always', *(f'{f}.{n}' for f in ('smith', 'glazier', 'stores', 'reliquary') for n in sys.argv[3:4] and range(1, int(sys.argv[3]) + 1) or range(1, 5)), 'vat.0.active', 'vat.1.active', 'vat.1.occupied', 'vat.2.active']
    put = lambda im, x, y: c.alpha_composite(im.crop((max(0, -x), max(0, -y), im.width, im.height)), (max(0, x), max(0, y)))
    for l in layers:
        if l['when'] in LIT: put(big(cut(l), l.get('k', 1)), l['x'], l['y'])
    for q in swing: put(big(cut(q), 2), q['x'], q['y'])
    for k, x in (('arms0', 270), ('glz1', 1592)): a = doors[k]; put(big(sheet.crop((a[1], a[2], a[1] + a[3], a[2] + a[4])), 2), x - 58, 478 - 172)
    for n, k in enumerate(('saint', 'redhand', 'anchor', 'steeplejack')): a = frames[k]; put(big(sheet.crop((a[1], a[2], a[1] + a[3], a[2] + a[4])), 2), 1257 + 71 * n, 184)
    c.convert('RGB').save(sys.argv[2])
