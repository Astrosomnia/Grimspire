#!/usr/bin/env python3
"""The people in the rooms: ChatGPT's cut-outs of them (art/rooms/sprites, 768 x 352, hard edges), stood in our rooms pixel for pixel.   python3 tools/rooms/people.py OUT [name ...]
Nobody's resized, flattened or bent. All that happens here is where they stand, and the room's own light falling on them (lit.py). The Votive's rocking moves whole rows of him sideways by whole pixels.
(2 Jan 2027. They used to be cut from paintings half this size, enlarged, and then drawn again in flat tones. Jarred: "this gradient pixel block colour thing isn't working for me")"""
import sys, pathlib, numpy as np, lit
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[2]; ART = ROOT / 'art/rooms/sprites'; W, H = 887, 444
COLD, WARM, MINT, RED = (.72, .87, 1.18), (1.5, .92, .5), (.5, 1.25, .95), (1.7, .42, .42)
# sprite, where its top left corner goes, and the lights: x, y, how far, colour, how strong. Then how much of the light they take
WHO = {
    'arms': ('gunsmith', 60, 12, [(443, 20, 260, COLD, 1.), (585, 215, 120, WARM, 1.)], .42),
    'lend': ('borrower', 60, 16, [(280, 215, 230, MINT, 1.25), (690, 190, 150, WARM, .8), (460, -60, 300, COLD, .35)], .62),
    'priest': ('priest', 60, 16, [(617, 185, 150, WARM, 1.1), (415, -40, 420, COLD, 1.), (190, 260, 120, WARM, .6)], .55),
    'mask': ('maskmaker', 60, 14, [(520, 195, 200, (1.3, 1., .7), 1.2), (300, 230, 120, WARM, .8), (443, -20, 380, COLD, 1.)], .5),
    'giant': ('altar', 60, 11, [(443, 300, 130, RED, 1.2), (443, -60, 420, COLD, 1.)], .6)}
WAX = [(387, 62, 230, (1.35, .98, .6), 1.5), (640, 150, 170, COLD, .9)]
def read(n): a = np.asarray(Image.open(ART / f'{n}.png').convert('RGBA')); return a[..., :3].astype(np.float32), a[..., 3] > 127
def stand(c, m, dx, dy): C, M = np.zeros((H, W, 3), np.float32), np.zeros((H, W), bool); C[dy:dy + 352, dx:dx + 768] = c; M[dy:dy + 352, dx:dx + 768] = m; C[~M] = 0; return C, M
def person(k, br=1.12): n, dx, dy, L, q = WHO[k]; c, m = stand(*read(n), dx, dy); return lit.soak(c * br, L, k=q), m
def wax(n): c, m = stand(*read('votive-' + n), 57, 17); return lit.soak(c, WAX, k=.6), m
def rock(c, m, d, foot=318, top=133):   # d: how far his head goes. His pool stays where it is
    C, M = np.zeros_like(c), np.zeros_like(m)
    for y in range(H): q = np.clip((foot - y) / (foot - top), 0, 1); s = round(d * q ** 1.25); C[y], M[y] = np.roll(c[y], s, 0), np.roll(m[y], s, 0)
    return C, M
def pew():   # each of them over the gap they had in the painting's pews, which are a touch narrower than ours
    c, m = read('congregation'); xs = np.nonzero(m.any(0))[0]; runs = np.split(xs, np.nonzero(np.diff(xs) > 1)[0] + 1); C, M = np.zeros((H, W, 3), np.float32), np.zeros((H, W), bool)
    for r in runs: a, b = r[0], r[-1] + 1; x = round((a + b) / 4 * 2.1 + 40.3 - (b - a) / 2); M[17:17 + 352, x:x + b - a] |= m[:, a:b]; C[17:17 + 352, x:x + b - a][m[:, a:b]] = c[:, a:b][m[:, a:b]]
    return lit.soak(C * .95, [(190, 250, 130, WARM, 1.), (690, 250, 130, WARM, 1.), (443, -60, 420, COLD, .8)], k=.6), M
def clone(): _, m = stand(*read('clone'), 60, 9); y = (np.mgrid[0:H, 0:W][0] - 80) / 160; return np.dstack([12 + 12 * y, 26 + 30 * y, 10 + 8 * y]).astype(np.float32), m   # only ever a shape in the murk
def poses(k):
    if k in WHO: yield 'f0', *person(k)
    if k == 'pew': yield 'f0', *pew()
    if k == 'clone': yield 'f0', *clone()
    if k == 'wax':
        f, b, s = wax('front'), wax('back'), wax('side'); yield 'front', *f; yield 'back', *b; yield 'left', *rock(*f, -11); yield 'right', *rock(*f, 11); yield 'sideL', *rock(*s, -6); yield 'sideR', *rock(*s, 6); yield 'frontUp', *wax('stand-front'); yield 'backUp', *wax('stand-back')
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for k in sys.argv[2:] or [*WHO, 'pew', 'clone', 'wax']:
        for n, c, m in poses(k): np.dstack([np.clip(c, 0, 255), m * 255]).astype(np.uint8).tofile(out / f'{k}.{n}.rgba')
    print(len(list(out.glob('*.rgba'))), 'poses')
