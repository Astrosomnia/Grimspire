#!/usr/bin/env python3
"""The people in the rooms: ChatGPT's paintings of them, put on our pixels.   python3 tools/rooms/people.py [name ...]
(1 Jan 2027, Jarred: "it looks like you're building them in code again -- which makes them look bulbous and strange -- rather than recreating them nicely like you did with the Glazier?" So the man in the painting
is the man, as the Glazier's is, and only the room round him is built in code.)
art/rooms/*.png are the paintings, 384 x 176 and already dithered. Here the dither's taken back out, each person's cut from the wall behind them, enlarged to the Ark's pixels, and posed: every pose moves a piece
of them (a hand, a head) about a joint, easing off to nothing where it joins on. Each pose goes to art/rooms/people/<name>.png, and tools/rooms/build.mjs stands them in their room"""
import sys, pathlib, numpy as np, cv2
ROOT = pathlib.Path(__file__).resolve().parents[2]; ART = ROOT / 'art/rooms'; OUT = ART / 'people'; W, H, Z, OX, OY = 887, 444, 2.1, 40.3, 1.0
def undither(a, step=19, n=3):   # a 4 x 4 ordered dither is never more than a step out, so average only with neighbours that are within a step of you
    f = a.astype(np.float32)
    for _ in range(n):
        o, w = np.zeros_like(f), np.zeros(f.shape[:2], np.float32)
        for dy in range(-2, 3):
            for dx in range(-2, 3): s = np.roll(f, (dy, dx), (0, 1)); d = np.abs(s - f).max(-1); g = np.exp(-(dx * dx + dy * dy) / 2.6) * np.exp(-np.maximum(0, d - step * .9) ** 2 / (2 * (step * .45) ** 2)); o += s * g[..., None]; w += g
        f = o / w[..., None]; step *= .6
    return f
load = lambda n: undither(cv2.imread(str(ART / f'{n}.png'))[..., :3])
def grow(a, flags=cv2.INTER_LANCZOS4): return cv2.warpAffine(a, np.float32([[Z, 0, OX + Z * .5 - .5], [0, Z, OY + Z * .5 - .5]]), (W, H), flags=flags, borderMode=cv2.BORDER_REPLICATE)
def poly(*P):
    m = np.zeros((176 * 4, 384 * 4), np.uint8)
    for p in P: cv2.fillPoly(m, [np.round(np.array(p, np.float32) * 4).astype(np.int32)], 1)
    return m
def smooth(P, n=8):   # a curve through the points of an outline
    P = np.array(P, float); L = len(P); o = []
    for i in range(L):
        a, b, c, d = (P[(i + k) % L] for k in (-1, 0, 1, 2))
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o
def oval(x, y, rx, ry, n=40): return [(x + rx * np.cos(t), y + ry * np.sin(t)) for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]
def cut(name, empty, shapes, never=(), fill=(), slack=6, core=13, it=5, dark=True):
    """shapes: their outline, traced, in the painting's own numbers. The exact edge is found inside a pixel or two of it. never: what's in front of them. fill: what was painted in front of them and isn't wanted, grown over"""
    a, b = load(name), load(empty or name); u8 = lambda q: np.clip(q, 0, 255).astype(np.uint8)
    if fill: f = cv2.resize(poly(*fill), (384, 176), interpolation=cv2.INTER_AREA); f = cv2.dilate((cv2.warpAffine(poly(*fill).astype(np.float32), np.float32([[.25, 0, 0], [0, .25, 0]]), (384, 176), flags=cv2.INTER_AREA) > .1).astype(np.uint8), np.ones((3, 3), np.uint8)); a = cv2.inpaint(u8(a), f, 4, cv2.INPAINT_TELEA).astype(np.float32)
    k = lambda q: cv2.resize(u8(q), None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC); A = k(a); D = cv2.resize(np.abs(a - b).max(-1), None, fx=4, fy=4, interpolation=cv2.INTER_LINEAR); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n + 1,) * 2)
    S = poly(*shapes)
    if not empty: return a, cv2.GaussianBlur((S > 0).astype(np.float32), (0, 0), 1.5)   # nothing to tell them from: the outline's all there is
    may, s = cv2.dilate(S, e(slack)) > 0, cv2.erode(S, e(core)) > 0; nv = poly(*never) > 0 if never else np.zeros(S.shape, bool)
    g = np.full(S.shape, cv2.GC_BGD, np.uint8); g[may] = cv2.GC_PR_BGD; g[S > 0] = cv2.GC_PR_FGD; g[may & (S == 0) & (D > 60)] = cv2.GC_PR_FGD; g[s] = cv2.GC_FGD; g[nv] = cv2.GC_BGD; B, F = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(u8((A / 255.) ** .6 * 255), g, None, B, F, it, cv2.GC_INIT_WITH_MASK); m = ((g == 1) | (g == 3)).astype(np.uint8)
    if dark: dim = cv2.GaussianBlur(A.max(-1).astype(np.float32), (0, 0), 3) < 44; m[dim & may & ~nv] = S[dim & may & ~nv]   # dark on dark: there's nothing to see there, so it's the outline
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, e(2)), cv2.MORPH_CLOSE, e(2)); m[nv] = 0; n, lb, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, n):
        if st[i][4] < 260: m[lb == i] = 0
    n, lb, st, _ = cv2.connectedComponentsWithStats((1 - m).astype(np.uint8), connectivity=4)
    for i in range(1, n):
        if st[i][4] < 300: m[(lb == i) & ~nv] = 1
    return a, cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)
def big(a, m):   # enlarged, sharpened, and with a clean edge
    c = grow(a); c = np.clip(c + (c - cv2.GaussianBlur(c, (0, 0), 1.5)) * .55, 0, 255); q = cv2.warpAffine(m, np.float32([[Z / 4, 0, OX], [0, Z / 4, OY]]), (W, H), flags=cv2.INTER_AREA); return c, q

# ---- who, and where their edges run
S = smooth; BELOW = lambda y: [(0, y), (384, y), (384, 176), (0, 176)]
WB = S([(150, 79), (146, 83), (140, 90), (136, 99), (132, 108), (128, 117), (127, 128), (124, 137), (118, 143), (103, 146.4), (100.4, 150), (108, 155), (125, 158), (165, 160), (200, 158), (222, 154.5), (229.6, 150.5), (226, 146.4), (212, 143), (207, 137), (203.6, 128), (203, 119), (200, 110), (196, 101), (191, 91), (185, 84), (180, 79)])
HAND = lambda x, m: S([(x - m * 7.6, 62), (x - m * 6, 61.6), (x - m * 4.4, 58.4), (x - m * 2.6, 57), (x - m * 1, 55.8), (x + m * .8, 56), (x + m * 2, 58), (x + m * 4, 57.4), (x + m * 4.8, 64), (x + m * 7.4, 65.6), (x + m * 9.4, 66), (x + m * 8.6, 71), (x + m * 5.8, 77), (x + m * 6.6, 86), (x + m * 1, 86), (x - m * 3, 77), (x - m * 6, 70)])
WHO = {
 'arms': dict(src='arms', shapes=[S([(181, 54), (179.6, 46), (183, 38), (187, 35.4), (206, 35.4), (207.4, 39), (203, 50), (205, 56), (205.4, 62), (211.6, 63.4), (212.4, 66.6), (206, 69), (212, 72), (219, 69.6), (224, 73), (232, 79), (239, 87), (243, 97), (242, 105), (236, 110), (231, 114), (229, 119), (222, 120), (211, 117), (209, 111), (200, 109.4), (186, 107), (182, 110), (168, 110), (158, 108), (151, 108), (144, 105), (139.6, 98), (139.4, 89), (144, 82), (150, 75), (158, 70), (166, 67.4), (172, 66), (170.4, 60), (173, 54), (178, 52)])],
   never=[[(162, 109.6), (209.6, 109.6), (209.6, 116), (162, 116)], [(185, 108.6), (199.4, 108.6), (199.4, 121), (185, 121)], BELOW(120.6), [(211.4, 44), (224, 44), (224, 64.4), (212.2, 64.4)]]),
 'lend': dict(src='lend', shapes=[[(142.4, 17.4), (147, 14), (155, 11.2), (166.6, 9.4), (168, 17), (170.4, 31), (184.6, 29), (185, 31.6), (188, 26), (194, 23.6), (206, 24.4), (217, 27), (228, 31.6), (238, 39), (247, 50), (256, 61), (259, 66), (252, 72), (246, 80), (247, 98), (249, 114), (251.4, 129), (244, 122.6), (236.6, 116.6), (236.4, 146), (238, 149), (238, 155), (225.6, 155), (224.6, 151), (228.6, 146), (227.4, 119.6), (225, 110), (219, 107.6), (218.4, 144), (219.4, 153), (197, 153.4), (196.6, 149), (205, 146), (210.4, 142), (209, 114), (204.2, 121), (202.6, 104), (199, 127), (196.4, 122), (198, 90), (196, 74), (191, 88), (184, 98), (174, 105.6), (164, 111.6), (161.6, 116), (157, 114.4), (155.4, 107), (148, 110.6), (140, 113), (131, 111.6), (126, 108.6), (122.6, 106), (123.4, 103.6), (130, 102.4), (128.8, 99), (129.4, 96.6), (138, 94), (147, 93.4), (155, 95), (158, 94), (170, 90.6), (172, 87.6), (166.6, 86), (161, 78), (153, 66), (150.4, 58), (150.4, 48.6), (143, 49.8), (141.4, 47), (149, 42.4), (146.4, 32)]], slack=5),
 'priest': dict(src='priest', shapes=[S([(191.6, 7.4), (197, 11.6), (202, 17.6), (205.4, 25), (205.4, 38), (204, 39), (204, 47), (211, 53.6), (218, 62.6), (225, 72), (230, 80), (234, 84), (239, 83), (243, 81), (248, 84), (248.6, 92), (249, 106), (251, 113.6), (254, 122), (257, 136), (258, 150), (132, 150), (134, 130), (134.6, 110), (135.6, 92), (137.4, 84), (143, 82), (149, 84), (153, 82), (159, 73), (166, 62.6), (173, 53.6), (179.6, 47), (179.6, 39), (178, 38), (178, 25), (181.6, 17.6), (186.6, 11.6)]), HAND(138.6, 1), HAND(245, -1), S([(244, 114), (252, 111), (260, 107.6), (267, 104.6), (269, 102.6), (287, 102.6), (286, 105.6), (284, 108.6), (279, 111), (268, 111.4), (262, 114), (254, 119), (246, 122)])],
   never=[BELOW(149), [(110, 120), (132.4, 120), (132.4, 150), (110, 150)], [(257.6, 120), (280, 120), (280, 150), (257.6, 150)], [(273, 78), (282, 78), (282, 102.6), (273, 102.6)], [(154, 144.4), (161, 144.4), (161, 150), (154, 150)], [(223, 144.4), (230, 144.4), (230, 150), (223, 150)]]),
 'pew': dict(src='priest', shapes=[S([(x - 11, 156), (x - 9, 150), (x - 6, 143), (x - 2.4, 138.6), (x + .6, 137.8), (x + 3.6, 139), (x + 7, 144), (x + 9.6, 150), (x + 11, 156)]) for x in (29, 54, 96.6, 285.4, 331.6, 357.4)], never=[BELOW(156.4)], slack=4),
 'mask': dict(src='mask', shapes=[S([(177.4, 36.6), (207, 36.6), (207.4, 48), (222, 50), (238, 56), (252, 64), (266, 76), (276, 88), (282, 101), (284, 115), (284, 127), (99, 127), (99, 114), (102, 101), (108, 88), (117, 76.6), (130, 66), (146, 57), (162, 51), (177, 48.4)], 4)], never=[BELOW(125.6), [(80, 104), (99.6, 104), (99.6, 127), (80, 127)], [(284, 104), (300, 104), (300, 127), (284, 127)]],
   fill=[[(222, 72), (237, 57), (241, 52), (249, 50), (254, 58), (277, 78), (279, 84), (271, 117), (277, 121), (277, 127), (251, 127), (251, 120), (260, 117), (270, 84), (252, 68), (252, 84), (236, 80)], [(122, 124), (125, 110), (126.6, 103), (130, 103), (131.6, 112), (135, 110), (138, 110), (139.4, 124), (143, 127), (122, 127)]]),
 'front': dict(src='wax-front', empty='wax-empty', dark=False, never=[BELOW(158.7)], shapes=[WB, oval(165.4, 73.2, 15.2, 15.6)]),
 'side': dict(src='wax-side', empty='wax-empty', dark=False, never=[BELOW(158.7)], shapes=[S([(150, 84), (144, 88), (138, 97), (133, 108), (129, 119), (125, 130), (121, 138), (112, 143), (101, 147.4), (101.6, 152), (112, 156), (135, 158.8), (165, 159.4), (195, 158.4), (206, 155.4), (207.4, 151), (205.4, 149), (205.4, 143), (200, 138.6), (193, 136.6), (191, 131), (189, 122), (187, 113), (184, 104), (181.4, 94), (179, 87)]), S([(149.8, 70), (152, 63.4), (158, 59), (166, 57.6), (174, 59.4), (180, 64), (183, 69.6), (187, 71.4), (190, 75.4), (187, 79), (183, 79.6), (183.4, 84), (179, 88), (168, 87), (156, 83.6), (150.6, 78)])]),
 'back': dict(src='wax-back', empty='wax-empty', dark=False, never=[BELOW(158.7)], shapes=[WB, oval(165.4, 71.6, 14.8, 14.4), oval(150.4, 74.6, 2.6, 4.4), oval(180.4, 74.6, 2.6, 4.4)])}
# the stone one over the altar, and whoever's in the tank: a shape in the murk, so what's darker than the empty tank is them
WHO['giant'] = dict(src='altar', empty='', shapes=[S([(191.6, 18.4), (198, 20.6), (204, 26), (208.4, 34), (210, 42), (210, 49), (216, 52), (223, 58), (229, 66), (234.6, 76), (240, 82.6), (244, 88), (245.4, 96), (245.6, 104), (138, 104), (138.6, 96), (140, 88), (144, 82.6), (149.6, 76), (155, 66), (161, 58), (168, 52.4), (174, 49), (174, 42), (175.6, 34), (180, 26), (186, 20.6)])], fill=[[(x - 9.4, 104), (x - 9, 93), (x - 6, 88.6), (x, 87), (x + 6, 88.6), (x + 9, 93), (x + 9.4, 104)] for x in (168.6, 191.6, 214.6)])
def clone():
    a, b = load('vat'), load('vat-empty'); d = cv2.resize(np.clip((b - a).max(-1), 0, 255), None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC); box_ = poly([(172, 38), (212, 38), (212, 116), (172, 116)]) > 0; m = ((d > 50) & box_).astype(np.uint8); el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, el(7)), cv2.MORPH_CLOSE, el(9)); tall = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((61, 1), np.uint8))
    for y0, y1 in ((55, 67), (89, 102)): m[y0 * 4:y1 * 4] = tall[y0 * 4:y1 * 4]   # the straps across the front of the glass hide him there
    m[poly([(192, 80), (193.8, 96), (194, 112), (190.4, 112), (190.6, 96)]) > 0] = 0; n, lb, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, n):
        if st[i][4] < 500: m[lb == i] = 0
    _, q = big(a, cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.6)); y = (np.mgrid[0:H, 0:W][0] - 80) / 160; return np.dstack([10 + 8 * y, 26 + 30 * y, 12 + 12 * y]).astype(np.float32), q   # only ever a shape in the murk
def person(k): d = dict(WHO[k]); n = d.pop('src'); e = d.pop('empty', n + '-empty'); a, m = cut(n, e, **d); return big(a, m)

# ---- posing. A piece is an outline, what it turns about, and what's behind it: "on" says where they carry on underneath it (the apron under a hand). Everything here is in the painting's numbers; moves are in our pixels
PX = lambda p: (p[0] * Z + OX, p[1] * Z + OY)
def area(P, soft=1.6): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array([PX(p) for p in P], np.float32)).astype(np.int32)], 1); return cv2.GaussianBlur(m.astype(np.float32), (0, 0), soft)
GY, GX = np.mgrid[0:H, 0:W].astype(np.float32)
def move(c, m, piv, dx=0, dy=0, turn=0, ease=None):   # ease(x, y): 0 where it's joined on, 1 where it's free. Nothing means it's hinged at the pivot and that's enough
    x0, y0 = PX(piv); t = np.radians(turn); X, Y = GX - x0 - dx, GY - y0 - dy; sx, sy = X * np.cos(t) + Y * np.sin(t) - (GX - x0), -X * np.sin(t) + Y * np.cos(t) - (GY - y0)
    if ease is not None: w = np.clip(ease((GX - OX) / Z, (GY - OY) / Z), 0, 1); w = w * w * (3 - 2 * w); sx, sy = sx * w, sy * w
    q = lambda a: cv2.remap(a.astype(np.float32), (GX + sx).astype(np.float32), (GY + sy).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT); return np.clip(q(c), 0, 255), np.clip(q(m), 0, 1), np.hypot(sx, sy)
def pose(c, m, steps, on=None):   # steps: (outline, move), nearest last. None for the outline is all of them
    for P, kw in steps:
        if P is None: c, m, _ = move(c, m, **kw); continue
        a = area(P); pm = np.minimum(m, a); hole = (a > .04) & (m > .04); under = area(on) if on else np.zeros_like(m); bc = cv2.inpaint(np.clip(c, 0, 255).astype(np.uint8), (hole.astype(np.uint8)), 5, cv2.INPAINT_TELEA).astype(np.float32); bm = np.where(hole, np.minimum(1, under) * (m > .04), m); bm = np.maximum(bm, m * (1 - a)); base = np.where((hole & (a > .04))[..., None], bc, c)
        pc, pq, far = move(c, pm, **kw); stay = np.clip(2.4 - far, 0, 1); base = base * (1 - stay[..., None]) + c * stay[..., None]; bm = np.maximum(bm, m * stay)   # by the joint it's hardly moved, so what was there stays
        k = pq[..., None]; c = pc * k + base * (1 - k); m = np.maximum(bm, pq)
    return c, m
BREATHS = dict(arms=100, lend=92, mask=94)   # where each of them breathes from, down the painting
BREATH = lambda top, low: dict(piv=(192, low), dy=-1.15, ease=lambda x, y: (low - y) / (low - top))
def poses(k):
    """every pose there is, by name. f0 is as he was painted"""
    if k == 'arms':
        c, m = person('arms'); ARM = [(154, 90), (166, 91), (176, 92), (186, 99), (207, 104), (207, 110.4), (184, 110.4), (168, 110.6), (152, 109), (149, 100)]; ON = [(166, 84), (214, 84), (214, 109), (160, 109)]; HEAD = [(177, 32), (210, 32), (209, 48), (208, 58), (214, 62), (214, 68), (213, 80), (205, 88), (196, 88), (187, 84), (182, 76), (176, 70), (168, 66), (168, 52), (176, 50)]; e = lambda x, y: (x - 150) / 16
        NECK = [(172, 62), (214, 62), (214, 92), (172, 92)]; yield 'f0', c, m; yield 'f1', *pose(c, m, [(None, BREATH(70, 112))])
        yield 'f2', *pose(c, m, [(HEAD, dict(piv=(192, 84), turn=1.6, dy=.8)), (ARM, dict(piv=(150, 100), dx=-5, dy=-.6, ease=e))], ON); yield 'f3', *pose(c, m, [(HEAD, dict(piv=(192, 84), turn=2.2, dy=1)), (ARM, dict(piv=(150, 100), dx=4.6, dy=1.4, ease=e))], ON)
        yield 'f4', *pose(c, m, [(HEAD, dict(piv=(192, 86), turn=-5.5, dx=-1, dy=-1.4))], NECK)
    if k == 'lend':
        c, m = person('lend'); ARM = [(118, 88), (157, 92), (160, 97), (160, 112), (150, 114), (118, 114)]; HEAD = [(138, 6), (170, 6), (173, 27), (186, 28), (186, 33), (181, 40), (183, 60), (180, 78), (174, 89), (166, 89), (156, 76), (146, 62), (146, 52), (138, 50)]; ON = [(176, 30), (200, 30), (200, 80), (176, 88)]
        yield 'f0', c, m; yield 'f1', *pose(c, m, [(None, BREATH(30, 110))]); yield 'f2', *pose(c, m, [(ARM, dict(piv=(160, 101), turn=5))]); yield 'f3', *pose(c, m, [(ARM, dict(piv=(160, 101), turn=-3.4))]); yield 'f4', *pose(c, m, [(HEAD, dict(piv=(184, 46), turn=-4.5, dx=-4, dy=3))], ON)
    if k == 'priest':
        c, m = person('priest'); L = [(126, 52), (151, 52), (151, 74), (146, 84), (139, 86), (133, 78), (126, 70)]; RT = [(233, 52), (258, 52), (258, 70), (251, 80), (245, 86), (238, 82), (233, 74)]; A = [(247, 104), (262, 100), (290, 99), (290, 114), (262, 117), (249, 121)]
        for i, (l, r, a) in enumerate(((0, 0, 0), (2.4, -1, -1.1), (4.2, -3.6, -2), (1.6, -3, -1))): yield f'f{i}', *(pose(c, m, [(L, dict(piv=(144, 84), turn=l)), (RT, dict(piv=(240, 84), turn=r)), (A, dict(piv=(248, 116), turn=a))]) if i else (c, m))
    if k == 'giant': yield 'f0', *person('giant')
    if k == 'clone': yield 'f0', *clone()
    if k == 'pew': yield 'f0', *person('pew')
    if k == 'mask':
        c, m = person('mask'); ARM = [(153, 84), (162, 86), (174, 92), (179, 100), (187.4, 111), (186, 114), (176, 113), (170, 118), (154, 117), (148, 108)]; ON = [(140, 80), (190, 80), (190, 124), (140, 124)]; HEAD = [(176, 34), (209, 34), (209, 91), (176, 91)]; e = lambda x, y: (x - 149) / 12; NK = [(170, 50), (214, 50), (214, 96), (170, 96)]
        yield 'f0', c, m; yield 'f1', *pose(c, m, [(None, BREATH(50, 118))])
        for i, (dx, dy) in ((2, (3.4, -1.6)), (3, (1.4, 3))): yield f'f{i}', *pose(c, m, [(ARM, dict(piv=(150, 110), dx=dx, dy=dy, ease=e))], ON)
        yield 'f4', *pose(c, m, [(HEAD, dict(piv=(192, 92), turn=-6, dy=.6))], NK)
    if k == 'wax':
        rock = lambda t: dict(piv=(165, 152), turn=t, ease=lambda x, y: (151 - y) / 26); fr, sd, bk = person('front'), person('side'), person('back'); BROW = [(150, 64), (181, 64), (181, 71.4), (150, 71.4)]; yield 'front', *fr
        yield 'brow', *pose(*fr, [(BROW, dict(piv=(165, 70), dy=-3.4))], BROW); yield 'left', *pose(*fr, [(None, rock(-4))]); yield 'right', *pose(*fr, [(None, rock(4))]); yield 'back', *bk; yield 'sideR', *pose(*sd, [(None, rock(2.4))]); yield 'sideL', *pose(*sd, [(None, rock(-2.4))])
        # up on his feet: everything above the floor lifts, and there are two short legs
        for n, (c, m), feet in (('frontUp', fr, [(147, 138), (188, 138), (188, 156), (147, 156)]), ('backUp', bk, None)):
            lift = 15; low = area([(96, 143), (234, 143), (234, 162), (96, 162)], 1); pool = np.minimum(m, low); body = m * (1 - area([(90, 148), (240, 148), (240, 170), (90, 170)], 2)); M = np.float32([[1, 0, 0], [0, 1, -lift]]); uc, um = cv2.warpAffine(c, M, (W, H)), cv2.warpAffine(body, M, (W, H))
            gap = area([(124, 139), (207, 139), (213, 150), (196, 153), (134, 153), (118, 150)], 2); o = c.copy(); o = o * (1 - gap[..., None] * .86); mm = np.maximum(pool, gap * .96); legs = np.maximum(area([(150, 138), (161, 138), (162, 149), (149, 149)], 1), area([(172, 138), (183, 138), (184, 149), (171, 149)], 1)); o = o * (1 - legs[..., None]) + np.array([30, 34, 44.]) * legs[..., None]
            if feet: fa = area(feet, 1.4) * (cv2.GaussianBlur(c.max(-1), (0, 0), 1) < 92); fa = cv2.GaussianBlur(cv2.morphologyEx(fa, cv2.MORPH_CLOSE, np.ones((7, 7))), (0, 0), .8); o = o * (1 - fa[..., None]) + c * fa[..., None]; mm = np.maximum(mm, fa)
            else:
                for x in (156, 177): b = area(oval(x, 149.6, 9, 5.4, 24), 1); o = o * (1 - b[..., None]) + np.array([26, 32, 46.]) * b[..., None]
            k2 = um[..., None]; yield n, uc * k2 + o * (1 - k2), np.maximum(mm, um)
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    import ink
    for k in sys.argv[2:] or ('arms', 'lend', 'priest', 'pew', 'mask', 'wax', 'giant', 'clone'):
        still = None
        for n, c, m in poses(k):
            # drawn again as pixel art. A pose only redraws the piece that moved: everything else stays exactly the pixels it was, so nothing crawls. A breath is the old way of doing it: everything above the chest goes up by one
            if k in BREATHS and n == 'f1': y = round(BREATHS[k] * Z + OY); d, i = still[0].copy(), still[1].copy(); d[:y], i[:y] = still[0][1:y + 1], still[1][1:y + 1]
            elif k == 'clone': d, i = np.where((m > .5)[..., None], c, 0), m > .5
            else:
                d, i = ink.drawn(k, c, m); ink.marks(k, n, d)
                if still and k != 'wax': far = cv2.dilate(((np.abs(c - still[2]).max(-1) > 5) & ((m > .1) | (still[3] > .1)) | (np.abs(m - still[3]) > .12)).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; d = np.where(far[..., None], d, still[0]); i = np.where(far, i, still[1])
            if still is None: still = (d, i, c, m)
            np.dstack([np.clip(d[..., ::-1], 0, 255), i * 255]).astype(np.uint8).tofile(out / f'{k}.{n}.rgba')
    print(len(list(out.glob('*.rgba'))), 'poses')
