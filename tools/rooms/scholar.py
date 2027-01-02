#!/usr/bin/env python3
"""The Scholar, close to: ChatGPT's painting of him (art/rooms/scholar.png), down to just under his hands, drawn again on the Ark's pixels.   python3 tools/rooms/scholar.py [preview.png]
He's on his own, with the Ark gone dark behind him (ark.js, arkMeet), so there's no room here: one picture with nothing round it, assets/rooms/scholar.webp. It gets darker on the way down, in steps, so he hasn't a bottom edge"""
import sys, pathlib, numpy as np, cv2, ink
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[2]; TALL = 800; KEEP = 500   # how tall all of him would be, and how much of him there is, in our pixels
im = cv2.imread(str(ROOT / 'art/rooms/scholar.png'), -1).astype(np.float32)
if im.shape[2] < 4 or im[..., 3].min() > 250: solid = (im[..., :3].min(-1) < 236).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats(solid); a = (lb == 1 + st[1:, 4].argmax()).astype(np.float32)   # on white
else: a = (im[..., 3] > 128).astype(np.float32)
a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5))); a = cv2.erode(a, np.ones((3, 3))); ys, xs = np.nonzero(a); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c = im[y0:y1, x0:x1, :3] * a[y0:y1, x0:x1, None]; a = a[y0:y1, x0:x1]; s = TALL / c.shape[0]; n = (round(c.shape[1] * s), TALL)
c, a = (cv2.resize(q, n, interpolation=cv2.INTER_AREA) for q in (c, a)); c = c / np.maximum(a, .25)[..., None]; c, a = c[:KEEP], a[:KEEP]; c, a = (np.pad(q, ((2, 0), (2, 2)) + ((0, 0),) * (q.ndim - 2)) for q in (c, a)); inside = a > .5
q = ink.lab(cv2.GaussianBlur(c, (0, 0), 1.1)); l, A, B = q[..., 0], q[..., 1], q[..., 2]; H, W = l.shape; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); at = lambda *P: cv2.fillPoly(np.zeros((H, W), np.uint8), [np.round(np.float32([((x - x0) * s + 2, (y - y0) * s + 2) for x, y in P])).astype(np.int32)], 1) > 0   # in the painting's own numbers
book = at((424, 440), (450, 428), (596, 428), (620, 462), (618, 632), (580, 646), (552, 664), (508, 662), (480, 684), (480, 580), (430, 582)); hands = (at((478, 600), (500, 560), (555, 536), (604, 560), (600, 612), (560, 625), (476, 640)) | at((474, 684), (508, 664), (584, 664), (590, 715), (540, 736), (500, 724))) & (A > 3) & (l > 30)
d = ink.draw(c, inside, [(np.ones_like(inside), 'monk'), (book, 'book'), (hands, 'skin')], us=((1.2, .8), (3.2, .4)), bl=24, line=5, glint=7, top=1.03)
fall = np.clip((yy - H * .75) / (H * .11), 0, 1); fall = np.round(fall * 7) / 7; d = d * (1 - .93 * fall[..., None])
out = np.dstack([np.clip(d[..., ::-1], 0, 255), inside * 255]).astype(np.uint8); out[~inside] = 0; Image.fromarray(out).save(ROOT / 'assets/rooms/scholar.webp', lossless=True, quality=100, method=6); print(out.shape[1::-1], (ROOT / 'assets/rooms/scholar.webp').stat().st_size // 1024, 'KB')
if len(sys.argv) > 1: p = Image.new('RGBA', (W, H), (6, 7, 10, 255)); p.alpha_composite(Image.fromarray(out)); p.resize((W * 3, H * 3), 0).convert('RGB').save(sys.argv[1])
