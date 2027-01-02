"""The Glazier's ten paintings, drawn again at the same size as every other room. build.py calls this.

Each painting (assets/glass/glazier/<name>.webp) becomes flat tones on our pixels, the way everybody else does (ink.py). He holds still: (1 Jan, Jarred: "Let's remove all the movement from the Glazier ... Keep
the steaming cup and pulsing eye.") PLACES, in the 384 x 176 they were first traced at: lens, what pulses; mug, what steams; head, x y and how wide, for what he says; hue, the glass takes the colour of what he's
selling. What comes out, for src/v2/halls.js: base, the room, with that glass left grey; and tint, the colour, as how much of it: white, and as solid as the glass is bright. The game fills it in"""
import pathlib, numpy as np, cv2, ink
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; SRC = HERE.parents[1] / 'assets/glass/glazier'
W, H = 887, 499; S = 1100 / W; S0 = 1100 / 384; T0 = (619 - 176 * S0) * .35; LAMP = (96, 36)
BAY = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], np.float32).reshape(4, 4); TH = (np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16
def q15(a, n=15): return np.clip(np.floor(np.clip(a, 0, 1) * n + (TH[..., None] if a.ndim == 3 else TH) * .96) * (255 / n), 0, 255).astype(np.uint8)
PLACES = {
    'home': {'hue': 1, 'lens': [[146, 61, 3], [137, 52, 2]], 'mug': [299, 121], 'head': [145, 56, 34]},
    'waits': {'hue': 1, 'lens': [[152, 53, 3], [143, 43, 2]], 'mug': [299, 121], 'head': [162, 48, 34]},
    'ruby': {'lens': [[140, 43, 2]], 'mug': [299, 121], 'head': [164, 48, 34]},
    'diver': {'lens': [[198, 84, 3], [190, 63, 2]], 'head': [200, 66, 32]},
    'hand': {'hue': 1, 'lens': [[176, 77, 4], [164, 65, 2]], 'mug': [299, 121], 'head': [176, 56, 36]},
    'nap': {'hue': 1, 'lens': [[128, 66, 4], [120, 60, 2]], 'head': [134, 58, 34]},
    'sketch': {'lens': [[152, 69, 3], [140, 61, 2]], 'mug': [299, 121], 'head': [142, 56, 34]},
    'sparrow': {'hue': 1, 'lens': [[165, 82, 3], [148, 72, 3]], 'mug': [299, 121], 'head': [152, 70, 42]},
    'city': {'hue': 1, 'mug': [262, 71], 'head': [226, 36, 30]},
    'out': {'mug': [116, 122]}}
def poses(): return PLACES
def read(n):
    p = SRC / (n + '.webp'); return np.asarray(Image.open(p).convert('RGB')) if p.exists() else None
up = lambda x, y: (x * S0 / S, (y * S0 + T0) / S)
STONE = '#07080b #101216 #1b1e24 #2a2e37 #3e434e #575d69 #747a86 #959aa4 #b9bcc2 #dcdcdb #f6f2e8'
def room(k, P):
    d = read(k)[..., ::-1].astype(np.float32); A = cv2.resize(d, (W, H), interpolation=cv2.INTER_AREA); hue = bool(P.get('hue')); out = {}
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); lw = np.maximum(0, 1 - np.hypot((xx * S / S0 - LAMP[0]) / 170, ((yy * S - T0) / S0 - LAMP[1]) / 125)) ** 1.1
    edge = np.clip(np.minimum(np.minimum(xx, W - 1 - xx) / 96, np.minimum((yy + 30) / 60, (H - 1 - yy) / 44)), 0, 1); edge = edge * edge * (3 - 2 * edge); edge3 = np.round(edge * 12)[..., None] / 12
    # the glass, parted from the grey
    B = np.clip((A + (A - cv2.GaussianBlur(A, (0, 0), 1.1)) * 1.1) * 1.22, 0, 255) / 255; lo, hi = B.min(-1), B.max(-1); glass = hi - lo > .1; glass = cv2.morphologyEx(glass.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0; g3 = glass[..., None]
    # everything else, drawn again in eleven flat tones (ink.py). Only the lamp's own glow is dithered, where there's nothing in it but light
    l = ink.tones(A, us=((1., .7), (3., .25)), bl=20, line=7, glint=8); R = ink.ramp(STONE); rl = ink.lab(R[None])[0][:, 0]; m = cv2.blur(l, (9, 9)); flat = np.clip(1 - (np.sqrt(np.maximum(0, cv2.blur(l * l, (9, 9)) - m * m)) - 1.6) / 1.6, 0, 1) * (lw > .3)
    ix = np.abs((l + (TH - .5) * 9 * flat)[..., None] - rl).argmin(-1); tidy = ink.tidy(ix.copy(), rl, ~glass & (flat < .2)); ix = np.where(flat < .2, tidy, ix); grey = R[ix][..., ::-1] / 255 * (1 + (np.stack([.9 + .2 * lw, .95 + .08 * lw, 1.05 - .15 * lw], -1) - 1) * np.clip((ix[..., None] - 1) / 3., 0, 1))
    six = lambda q: np.round(np.clip(q, 0, 1) * 7) / 7
    def spill(c): q = cv2.resize((c.T * glass.T).T.astype(np.float32), (W // 8, H // 8), interpolation=cv2.INTER_AREA); q = cv2.blur(cv2.blur(q, (9, 9)), (9, 9)); return cv2.resize(q, (W, H), interpolation=cv2.INTER_LINEAR)
    L = grey.mean(-1); e = (.35 + L) * 3.4 * L; whole = lambda c: np.clip(np.round(c * 255), 0, 255).astype(np.uint8); meta = {'hue': int(hue)}
    if hue: base = np.where(g3, six(lo)[..., None], grey); tint = np.where(glass, six(hi - lo), q15(spill(hi - lo) * e) / 255.); out['tint'] = np.dstack([np.full((H, W, 3), 255, np.uint8), whole(tint * edge3[..., 0])])
    else: c = B[..., ::-1]; base = np.where(g3, six(c), grey + q15(spill(c) * e[..., None]) / 255.)
    if P.get('lens'): meta['lens'] = [[*(round(v, 1) for v in up(x, y)), round(q * S0 / S, 1)] for x, y, q in P['lens']]
    if P.get('mug'): meta['mug'] = [round(v) for v in up(*P['mug'])]
    if P.get('head'): x, y, r = P['head']; meta['head'] = [round(v) for v in up(x + r * .78, y + 12)]; meta['face'] = [round(v) for v in up(x, y)]
    return {'base': (np.dstack([whole(base * edge3), np.full((H, W), 255, np.uint8)]), meta), **({'tint': (out['tint'], {})} if hue else {})}
def pieces(k, P):
    L = []
    for n, (im, meta) in room(k, P).items():
        ys, xs = np.nonzero(im[..., 3])
        if not len(xs): continue
        x0, y0, w, h = int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
        L.append(dict(name=n, px=im[y0:y0 + h, x0:x0 + w], x=x0, y=y0, w=w, h=h, **meta))
    return L
