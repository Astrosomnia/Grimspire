"""The Glazier's ten paintings, at the same size as every other room. build.py calls this.

Each painting (assets/glass/glazier/<name>.webp) goes through the rooms' pixels once here instead of every time you visit. cut-<name> says which piece each spot is (a bit each: 1 coat, 2 head, 4 hand,
8 the small thing, 16 look behind) and back-<name> is what's behind them. How he moves is in poses.mjs. What comes out, for src/v2/halls.js:
  base      the room, with the glass left grey where it takes the colour of whatever he's selling
  tint      that colour, as how much of it: white, and as solid as the glass is bright. The game fills it in
  lit.glass what the glass adds when it catches    f1, f2 ...: each pose, only what moved    t1, t2 ...: the same for tint, whole, because it has to replace what's there"""
import json, subprocess, pathlib, numpy as np, cv2
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; SRC = HERE.parents[1] / 'assets/glass/glazier'
W, H = 887, 499; S = 1100 / W; S0 = 1100 / 384; T0 = (619 - 176 * S0) * .35; LAMP = (96, 36)
BAY = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], np.float32).reshape(4, 4); TH = (np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16
def q15(a, n=15): return np.clip(np.floor(np.clip(a, 0, 1) * n + (TH[..., None] if a.ndim == 3 else TH) * .96) * (255 / n), 0, 255).astype(np.uint8)
def push(V, X, Y, rev=False):
    sx = np.zeros_like(X); sy = np.zeros_like(X)
    for v in V:
        x, y, rx, ry, dx, dy, *r = v; turn = r[0] if r else 0; px = r[1] if len(r) > 1 else x; py = r[2] if len(r) > 2 else y
        e = np.hypot((X - x) / rx, (Y - y) / ry); u = np.clip((1 - e) / .38, 0, 1); u = np.where(e < .62, 1, u); m = np.where(e >= 1, 0, u * u * (3 - 2 * u)); A = np.radians(turn if rev else -turn); c, q = np.cos(A), np.sin(A)
        a = X - px - (0 if rev else dx); b = Y - py - (0 if rev else dy); sx += m * (a * c - b * q + px + (dx if rev else 0) - X); sy += m * (a * q + b * c + py + (dy if rev else 0) - Y)
    return sx, sy
def poses(): return json.loads(subprocess.run(['node', str(HERE / 'poses.mjs')], check=True, capture_output=True, text=True).stdout)
def read(n):
    p = SRC / (n + '.webp'); return np.asarray(Image.open(p).convert('RGB')) if p.exists() else None
up = lambda x, y: (x * S0 / S, (y * S0 + T0) / S)
def room(k, P):
    d = read(k).astype(np.float32) / 255; cu, bk = read('cut-' + k), read('back-' + k); cut = ((cu[..., 0].astype(int) + 4) >> 3) if cu is not None else None; bk = bk.astype(np.float32) / 255 if bk is not None else None; hue = bool(P.get('hue')); out = {}; meta = {}
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); lw = np.maximum(0, 1 - np.hypot((xx * S / S0 - LAMP[0]) / 170, ((yy * S - T0) / S0 - LAMP[1]) / 125)) ** 1.1
    edge = np.clip(np.minimum(np.minimum(xx, W - 1 - xx) / 96, np.minimum((yy + 30) / 60, (H - 1 - yy) / 44)), 0, 1); edge = edge * edge * (3 - 2 * edge)
    at = lambda X, Y: (np.clip(np.floor(Y * S0 + T0), 0, 618).astype(int), np.clip(np.floor(X * S0), 0, 1099).astype(int))
    def frame(U):
        A = np.zeros((H, W, 3), np.float32); N = 3
        for j in range(N):
            for i in range(N):
                sx, sy = (xx + (i + .5) / N) * S, (yy + (j + .5) / N) * S; X, Y = sx / S0, (sy - T0) / S0; o = at(X, Y); px = d[o]
                if cut is not None and U:
                    here = cut[o]; done = np.zeros((H, W), bool); still = 0
                    for c, bit in (('c', 8), ('a', 4), ('h', 2)):
                        if c not in U: still |= bit; continue
                        m = push(U[c], X, Y); f = at(X + m[0], Y + m[1]); hit = ~done & ((cut[f] & bit) > 0); px = np.where(hit[..., None], d[f], px); done |= hit
                    s = ~done & ((here & still) > 0); done |= s
                    if 'b' in U: m = push(U['b'], X, Y); f = at(X + m[0], Y + m[1]); hit = ~done & (((cut[f] | here) & 1) > 0); px = np.where(hit[..., None], d[f], px); done |= hit
                    hole = ~done & ((here & 16) > 0); px = np.where(hole[..., None], bk[o], px)
                A += px
        A /= N * N; soft = cv2.GaussianBlur(A, (0, 0), 1.1); B = np.clip((A + (A - soft) * 1.1) * 1.22, 0, 1); a = B.min(-1); b = B.max(-1); G = np.maximum(0, b - a - .1) / .9; glass = G > 0; L = B.mean(-1)
        def spill(c):   # what the glass throws on everything round it: its own colour, blurred a long way
            q = cv2.resize((c.T * (G * glass).T).T.astype(np.float32), (W // 8, H // 8), interpolation=cv2.INTER_AREA)
            for _ in range(2): q = cv2.blur(q, (9, 9))
            return cv2.resize(q, (W, H), interpolation=cv2.INTER_LINEAR)
        g3 = glass[..., None]; grey = L[..., None] * np.stack([.84 + .24 * lw, .92 + .08 * lw, 1.05 - .17 * lw], -1); e = (.35 + L) * 2.1 * L * 2
        if hue: st, ti = np.repeat(a[..., None], 3, -1), b - a; base = np.where(g3, st, grey + spill(st) * e[..., None]); tint = np.where(glass, ti, spill(ti) * e); add = None
        else: base = np.where(g3, B, grey + spill(B) * e[..., None]); tint = None; add = np.where(g3, B * .34, spill(B) * e[..., None] * .5)
        return base * edge[..., None], None if tint is None else tint * edge, None if add is None else add * edge[..., None]
    def rgba(c, a=None): return np.dstack([c, np.full((H, W), 255, np.uint8) if a is None else a])
    def info(U):
        h = (lambda x, y: (lambda o: (x + float(o[0]), y + float(o[1])))(push(U['h'], np.float32(x), np.float32(y), True))) if U.get('h') else (lambda x, y: (x, y)); r = {}
        if P.get('lens'): r['lens'] = [[*(round(v, 1) for v in up(*h(x, y))), round(q * S0 / S, 1)] for x, y, q in P['lens']]
        if P.get('eye'): x, y, w, t = P['eye']; c = h(x + w / 2, y + t / 2); q = up(c[0] - w / 2, c[1] - t / 2); r['eye'] = [round(q[0]), round(q[1]), round(w * S0 / S), round(t * S0 / S)]
        return r
    f1 = (P['f'][1].get('h') if len(P['f']) > 1 else None); face = {'head': [round(v) for v in up(f1[0][0] + f1[0][2] * .78, f1[0][1] + 12)], 'face': [round(v) for v in up(f1[0][0], f1[0][1])]} if f1 else {}
    F = P['f'] if cut is not None else [{}]; b0, t0, a0 = frame({}); B0 = q15(b0); out['base'] = (rgba(B0), {**info({}), **face, 'hue': int(hue), **({'mug': [round(v) for v in up(*P['mug'])]} if P.get('mug') else {})}); T0_ = None
    if hue: T0_ = q15(t0); out['tint'] = (np.dstack([np.full((H, W, 3), 255, np.uint8), T0_]), {})
    else: c = q15(a0); out['lit.glass'] = (rgba(c, np.where(c.any(-1), 255, 0).astype(np.uint8)), {})
    for i, U in enumerate(F):
        if not i: continue
        b, t, _ = frame(U); c = q15(b); out[f'f{i}'] = (rgba(c, np.where((c != B0).any(-1), 255, 0).astype(np.uint8)), info(U))
        if hue:
            c = q15(t); ys, xs = np.nonzero(c != T0_)
            if len(xs): x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; m = np.zeros((H, W, 4), np.uint8); m[y0:y1, x0:x1, :3] = 255; m[y0:y1, x0:x1, 3] = c[y0:y1, x0:x1]; out[f't{i}'] = (m, {'box': [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]})
    return out
def pieces(k, P):
    L = []
    for n, (im, meta) in room(k, P).items():
        if 'box' in meta: x0, y0, w, h = meta.pop('box')
        else:
            ys, xs = np.nonzero(im[..., 3])
            if not len(xs): continue
            x0, y0, w, h = int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
        L.append(dict(name=n, px=im[y0:y0 + h, x0:x0 + w], x=x0, y=y0, w=w, h=h, **meta))
    return L
