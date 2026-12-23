#!/usr/bin/env python3
"""Turn an outline font into a pixel font on Jacquard 24's grid, so it drops into the same sizes (43 and 86 px are square pixels).
python3 tools/font/pixelise.py source.woff2 out.woff2 "Family name" [rows for a capital] [threshold 0-255]
Used for Grimspire Gothic, from New Rocker (OFL; renamed as the licence asks)."""
import sys, io
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image, ImageDraw, ImageFont
src, out, fam = sys.argv[1:4]; CAP = int(sys.argv[4]) if len(sys.argv) > 4 else 24; TH = int(sys.argv[5]) if len(sys.argv) > 5 else 118
UPEM = 1032; PX = int(sys.argv[6]) if len(sys.argv) > 6 else 24  # one font pixel in units. 24: crisp at 43 px. 36: a smaller cut, crisp at 28.67 px
f = TTFont(src); f.flavor = None; b = io.BytesIO(); f.save(b)
S0 = 200; b.seek(0); q = ImageFont.truetype(b, S0); h = q.getbbox('H'); size = CAP / (h[3] - h[1]) * S0
b.seek(0); font = ImageFont.truetype(b, size)
chars = [chr(c) for c in range(32, 127)] + list('·–—‘’“”…×−+áàâéèêíóôúçñüö©°✕')
# a letter that reads badly in the source can be borrowed from another font: SWAP=C:other.woff2
import os
SW = {}
for s in filter(None, os.environ.get('SWAP', '').split(',')):
    k, fn = s.split(':'); g = TTFont(fn); g.flavor = None; bb = io.BytesIO(); g.save(bb); bb.seek(0); t = ImageFont.truetype(bb, S0); hh = t.getbbox('H'); bb.seek(0); sf = ImageFont.truetype(bb, CAP / (hh[3] - hh[1]) * S0)
    for ch in k: SW[ch] = sf
cmap = f.getBestCmap(); chars = [c for c in chars if ord(c) in cmap]
asc = 60; ASC, DSC = 34*24, 10*24
def trace(on, w, h):
    """pixel outline as closed loops, outer clockwise in font space, holes the other way"""
    E = {}
    def add(a, b): E.setdefault(a, []).append(b)
    for y in range(h):
        for x in range(w):
            if not on(x, y): continue
            if not on(x, y-1): add((x, y), (x+1, y))
            if not on(x+1, y): add((x+1, y), (x+1, y+1))
            if not on(x, y+1): add((x+1, y+1), (x, y+1))
            if not on(x-1, y): add((x, y+1), (x, y))
    L = []
    while E:
        a = next(iter(E)); p = [a]; prev = None; cur = a
        while True:
            opts = E[cur]
            if len(opts) > 1 and prev:  # at a corner touch, turn right so the two shapes stay apart
                d = (cur[0]-prev[0], cur[1]-prev[1]); want = (-d[1], d[0]); n = next((o for o in opts if (o[0]-cur[0], o[1]-cur[1]) == want), opts[0])
            else: n = opts[0]
            opts.remove(n)
            if not opts: del E[cur]
            prev, cur = cur, n
            if cur == a: break
            p.append(cur)
        r = [p[i] for i in range(len(p)) if (p[i][0]-p[i-1][0], p[i][1]-p[i-1][1]) != (p[(i+1) % len(p)][0]-p[i][0], p[(i+1) % len(p)][1]-p[i][1])]
        L.append(r)
    return L
G = {'.notdef': TTGlyphPen(None).glyph()}; M = {'.notdef': (12*PX, 0)}; CM = {}
for c in chars:
    fo = SW.get(c, font); im = Image.new('L', (140, 110), 0); d = ImageDraw.Draw(im); d.text((30, asc), c, font=fo, fill=255, anchor='ls'); p = im.load()
    on = lambda x, y: 0 <= x < 140 and 0 <= y < 110 and p[x, y] > TH
    pen = TTGlyphPen(None)
    for loop in trace(on, 140, 110):
        P = [((x-30)*PX, (asc-y)*PX) for x, y in loop]; pen.moveTo(P[0])
        for q2 in P[1:]: pen.lineTo(q2)
        pen.closePath()
    n = 'u%04X' % ord(c); G[n] = pen.glyph(); CM[ord(c)] = n
    adv = max(1, round(fo.getlength(c))) + (0 if c != ' ' else 0); G[n].recalcBounds(None) if hasattr(G[n], 'recalcBounds') else None
    M[n] = (adv*PX, getattr(G[n], 'xMin', 0) or 0)
fb = FontBuilder(UPEM, isTTF=True); fb.setupGlyphOrder(list(G)); fb.setupCharacterMap(CM); fb.setupGlyf(G); fb.setupHorizontalMetrics(M)
fb.setupHorizontalHeader(ascent=ASC, descent=-DSC); fb.setupNameTable({'familyName': fam, 'styleName': 'Regular', 'licenseDescription': 'SIL Open Font License 1.1. Derived from New Rocker.', 'licenseInfoURL': 'https://openfontlicense.org'})
fb.setupOS2(sTypoAscender=ASC, sTypoDescender=-DSC, usWinAscent=ASC, usWinDescent=DSC, sCapHeight=CAP*PX, sxHeight=17*PX); fb.setupPost()
fb.font.flavor = 'woff2'; fb.save(out); print(out, len(G), 'glyphs')
