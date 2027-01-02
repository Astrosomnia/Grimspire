"""The last step for anybody in a room: from a painting to pixel art. (1 Jan 2027, Jarred: "all the characters are actually really blurry now. I thought we were going to redraw them in pixel-art style.")
Enlarging a painting leaves every edge a slope and every shade a dither. So each of them is drawn again on our pixels: a handful of flat tones for each thing they're made of (INKS), dark to light, lines drawn in where
two shapes meet, lights picked out, no mark smaller than a few pixels, and one dark line round the outside. Nothing here is blended and nothing's dithered.
It's also where the colour's decided, a material at a time, so somebody can be quieter without a wash over the top of them: cloth and hide go nearly grey, skin goes pale, and light and tech keep what they've got.
  people.py calls drawn(who, colours, mask) for every pose. WHO_ is who's made of what: (where, ramp), back to front. Where is an outline traced in the painting's own numbers, a colour test, or both"""
import numpy as np, cv2
W, H, Z, OX, OY = 887, 444, 2.1, 40.3, 1.0; LINE = '#0b0d14'
INKS = dict(
    steel='#08090d #14161d #23262f #363b47 #505664 #737a88 #9da3ad #c9ccd0 #efede6', knit='#0b0c10 #1b1c21 #2e2f35 #43444a #5a5b60 #747476 #908f8d #aeaba6', hair='#101116 #26282f #42454d #646770 #8a8d94 #b0b2b5 #d3d3d1 #f3f0e8',
    skin='#0d0b0e #241e20 #42383a #665752 #8d7a70 #b19d90 #d2c2b3 #ece1d4', lit='#0d0b0e #271d1b #493831 #745645 #9f7d64 #c5a486 #e4cba9 #f7e8cc', hide='#08080b #131215 #201d20 #322d2e #494341 #665f5b #8a8179 #b3a99d',
    cyan='#082328 #0f5059 #1fa6b4 #3ff3ff #d2ffff', cigar='#120b09 #33201a #5f3a25 #94592e #ff9a3c #ffd27a', coat='#07090b #10151a #1c2328 #2c353a #434e55 #62707a #8b979a #bac2bf #e6e9e0', ghoul='#0a0f10 #1c2627 #35423f #566761 #80938a #aab8ac #d1dacb #f3f5e8',
    robe='#08080a #121216 #1f1e23 #302f35 #474549 #676362 #8f8983 #bdb5aa #e6ddcf', bone='#0b0b10 #22222b #41414a #67666d #908d90 #b9b4b0 #dcd6c9 #f6f0df', denim='#07080c #10121a #1b1e28 #2a2e3a #414652 #636771 #8f8f90 #bfbab2', wood='#0a090b #1c191a #332e2f #4f4745 #71675f #95897b #baac98 #e0d4be',
    monk='#050507 #0e0e12 #19191f #26262d #36363e #494950 #605f66 #7c7a80 #9c9a9d #c2bfbd', book='#0d0a09 #1f1712 #392a1f #5a4330 #846446 #b38f63 #dcbd8c #f3e2bd',
    wax='#14100e #2d2520 #4e4137 #746352 #9a8670 #beaa8e #dbcbae #f0e6d0', stone='#060709 #0e0f13 #18191f #26272e #393a42 #53535c #75747c #a09ea2', ember='#08060a #150c10 #26131a #3a1b22 #56272e #7c3a41')
el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); CROSS = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))
def lab(c): return cv2.cvtColor((np.clip(c, 0, 255) / 255).astype(np.float32), cv2.COLOR_BGR2LAB)
def ramp(r): return np.float32([[int(h[i:i + 2], 16) for i in (4, 2, 0)] for h in INKS.get(r, r).replace('#', '').split()])
def trace(*P):
    m = np.zeros((176 * 4, 384 * 4), np.uint8)
    for p in P: cv2.fillPoly(m, [np.round(np.array(p, np.float32) * 4).astype(np.int32)], 1)
    return cv2.warpAffine(m.astype(np.float32), np.float32([[Z / 4, 0, OX], [0, Z / 4, OY]]), (W, H), flags=cv2.INTER_AREA) > .5
def tones(c, us=((1.1, .9), (3.2, .4)), bl=22, line=5, glint=6):   # how light each spot is: the edges the enlarging softened put back, the lines drawn in, the lights picked out
    f = c.astype(np.float32)
    for s, a in us: f = f + (c - cv2.GaussianBlur(c, (0, 0), s)) * a
    l = lab(cv2.bilateralFilter(np.clip(f, 0, 255).astype(np.float32), 5, bl, 2.0))[..., 0]; bh = cv2.morphologyEx(l, cv2.MORPH_CLOSE, el(5)) - l; th = l - cv2.morphologyEx(l, cv2.MORPH_OPEN, el(5))
    return np.clip(l - np.where(bh > line, np.minimum(14, bh - line * .4), 0) + np.where(th > glint, np.minimum(10, (th - glint * .5) * .8), 0), 0, 100)
def tidy(ix, L, inside, least=4):   # no mark smaller than a few pixels: it takes the tone beside it that's nearest its own
    h, w = ix.shape
    for it in range(4):
        moved = 0
        for k in np.unique(ix[inside]):
            n, lb, st, _ = cv2.connectedComponentsWithStats(((ix == k) & inside).astype(np.uint8), connectivity=4 if it else 8); small = np.nonzero(st[:, 4] < least)[0]; bad = np.isin(lb, small[small > 0])
            for y, x in zip(*np.nonzero(bad)):
                nb = [ix[b, a] for b in range(max(0, y - 1), min(h, y + 2)) for a in range(max(0, x - 1), min(w, x + 2)) if inside[b, a] and not bad[b, a]]
                if nb: v, c = np.unique(nb, return_counts=True); ix[y, x] = v[np.argmax(c * 6 - np.abs(L[v] - L[k]) * .35)]; moved += 1
        if not moved: break
    return ix
def draw(c, inside, mats, least=4, edge=True, top=1., soft=(), **o):
    l = tones(c, **o) * top
    for w, s, t in soft: l = np.where(w, tones(c, **s) * t, l)   # some things want a lighter hand
    IX = np.zeros(inside.shape, int); cols, L = [], []
    for w, r in mats: R = ramp(r); rl = lab(R[None])[0][:, 0]; w = inside & w; b = len(L); cols += list(R); L += list(rl); IX[w] = b + np.abs(l[w][:, None] - rl[None]).argmin(1)
    out = np.float32(cols)[tidy(IX, np.float32(L), inside, least)]
    if edge: out[inside & ~(cv2.erode(inside.astype(np.uint8), CROSS) > 0)] = ramp(LINE)[0]
    return out

def WHO_(k, l, a, b):
    T = trace; on = np.ones(l.shape, bool)
    if k == 'arms':
        skin = (a > 4.5) & (b > 6) & (l > 22); glove = T([(159, 94), (172, 92), (184, 97), (188, 104), (184, 111), (160, 111), (152, 107)], [(210, 100), (222, 98), (234, 104), (233, 121), (208, 121)])
        KNIT = T([(138, 82), (146, 78), (158, 68), (172, 68), (178, 82), (178, 93), (160, 92), (150, 88), (142, 96), (142, 106), (136, 104)], [(217, 72), (226, 74), (238, 84), (245, 92), (243, 97), (238, 92), (224, 95), (218, 92)])
        return [(on, 'hide'), (KNIT, 'knit'),
                (T([(177, 56), (182, 38), (187, 34), (209, 34), (209, 41), (203, 53), (184, 50), (183, 56)], [(176, 60), (186, 60), (186, 70), (176, 70)], [(197, 88), (211, 88), (211, 98), (197, 98)], [(177, 82), (189, 82), (189, 91), (177, 91)], [(211, 83), (220, 83), (220, 91), (211, 91)], [(184, 102), (207, 106), (207, 111), (184, 107)], [(185, 58), (204, 56), (205, 64), (186, 66)]), 'steel'),
                (T([(168, 52), (179, 50), (179, 63), (171, 65)], [(201, 50), (209, 54), (211, 64), (205, 62)], [(182, 66), (187, 64), (200, 65), (206, 68), (216, 69), (215, 82), (207, 91), (197, 91), (185, 80)]), 'hair'),
                (skin & T([(183, 60), (182, 52), (186, 46), (200, 46), (206, 56), (205, 66), (197, 67), (186, 68)], [(195, 69), (206, 69), (206, 74), (195, 74)], [(142, 86), (158, 86), (162, 92), (155, 104), (152, 107), (141, 106)]), 'skin'), (skin & T([(225, 93), (238, 92), (243, 99), (241, 110), (234, 112), (230, 102)]), 'lit'),
                (T([(202.6, 68.6), (209, 63), (213.6, 62.4), (213.6, 66.6), (207, 70)]) & (b > 6), 'cigar'), ((a < -6) & (l > 38), 'cyan')], dict(top=.92, bl=27, soft=[(KNIT, dict(us=((1.1, .35), (3.2, .1)), bl=34, line=5, glint=11), .9), (glove, dict(us=((1.1, .5), (3.2, .15)), bl=34, line=4, glint=9), .92)])
    if k == 'lend': return [(on, 'coat'), ((l > 24) & T([(148, 46), (166, 36), (184, 36), (186, 60), (176, 88), (166, 90), (150, 66)], [(118, 90), (163, 92), (160, 106), (150, 114), (118, 114)]), 'ghoul')], dict(line=6)
    if k == 'priest': return [(on, 'robe'), (T([(176, 6), (206, 6), (206, 73), (176, 73)]), 'bone'), ((l > 26) & T([(128, 54), (150, 54), (150, 78), (146, 92), (138, 92), (128, 74)], [(233, 54), (255, 54), (255, 74), (246, 92), (236, 92), (234, 74)]), 'skin'), ((l > 26) & T([(240, 103), (288, 100), (288, 114), (256, 122), (236, 122)]), 'lit')], dict(line=6)
    if k == 'mask': return [(on, 'denim'), (T([(157, 49), (167.6, 49), (172, 78), (162.6, 78)], [(218, 49), (228.4, 49), (223, 78), (213.6, 78)], [(163, 86), (172, 86), (172.4, 92), (163.6, 92)], [(214, 86), (223, 86), (223, 100), (215, 100)]), 'hide'), (T([(160, 76), (173, 76), (173, 87), (160, 87)], [(213, 76), (225, 76), (225, 87), (213, 87)]), 'steel'), (T([(176, 34), (209, 34), (209, 90), (176, 90)]), 'wood'),
                ((l > 25) & T([(152, 88), (163, 84), (190, 108), (184, 112)], [(148, 117), (250, 117), (250, 126), (148, 126)]), 'wood'), ((l > 27) & T([(112, 98), (146, 98), (164, 90), (178, 96), (180, 112), (168, 122), (118, 122)], [(198, 99), (206, 92), (222, 96), (228, 102), (252, 99), (258, 124), (198, 124)]), 'skin'), (T([(183, 99), (193, 98), (200, 101), (200, 120), (196, 126), (186, 126), (182, 112)]), 'bone')], dict(line=6)
    if k == 'wax': return [(on, 'wax')], dict(us=((1.1, .6), (3.2, .2)), bl=30, line=6.5, glint=9, least=5)
    if k == 'giant': return [(on, 'stone'), ((a > 7) & (l > 9), 'ember')], dict(line=5)
    return [(on, 'steel')], {}
def marks(k, n, d):   # a few pixels put in by hand, where the painting's too small to say: (colour, x, y, w, h) in the Ark's pixels
    if k != 'arms': return
    # his goggles: two round glasses in steel rims, with the tube over the bench in them
    for cx, cy, rx, ry in ((445, 129, 9, 7), (464.5, 124.5, 6, 6)):
        for y in range(int(cy - ry - 2), int(cy + ry + 3)):
            for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                u, v = (x + .5 - cx) / rx, (y + .5 - cy) / ry; q = u * u + v * v
                if q < 1: c = '#0b0d14' if q > .74 and v > -.2 else '#4a5160' if q > .7 else '#1b212c' if u + v > .35 else '#10141c'
                elif q < 1.42: c = '#9da3ad' if v < -.55 else '#5d6472' if v < .3 else '#23262f'
                else: continue
                d[y, x] = ramp(c)[0]
        for a, b, w, c in ((-.5, -.42, .5, '#dfe7ee'), (-.62, -.1, .22, '#8b97a6'), (.22, .42, .3, '#1fa6b4')): d[int(cy + b * ry), int(cx + a * rx):int(cx + (a + w) * rx) + 1] = ramp(c)[0]
    d[127:129, 453:459] = ramp('#363b47')[0]; d[126, 453:459] = ramp('#737a88')[0]
def drawn(k, c, m):
    """k: who. c: their colours, already on our pixels, blue first. m: how much of each pixel is them. Gives back flat colours and a hard-edged mask"""
    inside = m > .5; q = lab(cv2.GaussianBlur(c.astype(np.float32), (0, 0), 1.1)); mats, o = WHO_(k, q[..., 0], q[..., 1], q[..., 2]); return draw(c, inside, mats, **o), inside
