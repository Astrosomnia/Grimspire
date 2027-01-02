#!/usr/bin/env python3
"""The Scholar, close to: ChatGPT's painting of him (art/rooms/scholar.png), down to just under his hands, shrunk onto the Ark's pixels.   python3 tools/rooms/scholar.py [preview.png]
He's on his own, with the Ark gone dark behind him (ark.js, arkMeet), so there's no room here: one picture with nothing round it, assets/rooms/scholar.webp. It gets darker on the way down, so he hasn't a bottom edge"""
import sys, pathlib, numpy as np, cv2, lit
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[2]; TALL = 800; KEEP = 500   # how tall all of him would be, and how much of him there is, in our pixels
im = cv2.imread(str(ROOT / 'art/rooms/scholar.png'), -1).astype(np.float32)
if im.shape[2] < 4 or im[..., 3].min() > 250: solid = (im[..., :3].min(-1) < 236).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats(solid); a = (lb == 1 + st[1:, 4].argmax()).astype(np.float32)   # on white
else: a = (im[..., 3] > 128).astype(np.float32)
a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5))); a = cv2.erode(a, np.ones((3, 3))); ys, xs = np.nonzero(a); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c = im[y0:y1, x0:x1, :3] * a[y0:y1, x0:x1, None]; a = a[y0:y1, x0:x1]; s = TALL / c.shape[0]; n = (round(c.shape[1] * s), TALL)
c, a = (cv2.resize(q, n, interpolation=cv2.INTER_AREA) for q in (c, a)); c = c / np.maximum(a, .25)[..., None]; c, a = c[:KEEP], a[:KEEP]; c, a = (np.pad(q, ((2, 0), (2, 2)) + ((0, 0),) * (q.ndim - 2)) for q in (c, a)); inside = a > .5
H, W = inside.shape; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# the painting, left alone, with the Great Window on one side of him and the Reliquary's candles on the other (lit.py)
c = np.where(inside[..., None], c, 0)[..., ::-1]; d = lit.soak(lit.sharp(c) * 1.22, [(-90, 60, 210, (.5, .78, 1.3), 1.15), (W + 70, 330, 190, (1.5, .9, .5), 1.)], k=.62, turn=3.)
d = d * (1 - .97 * np.clip((yy - H * .75) / (H * .11), 0, 1))[..., None]; d = lit.levels(d)
out = np.dstack([np.clip(d, 0, 255), inside * 255]).astype(np.uint8); out[~inside] = 0; Image.fromarray(out).save(ROOT / 'assets/rooms/scholar.webp', lossless=True, quality=100, method=6); print(out.shape[1::-1], (ROOT / 'assets/rooms/scholar.webp').stat().st_size // 1024, 'KB')
if len(sys.argv) > 1: p = Image.new('RGBA', (W, H), (6, 7, 10, 255)); p.alpha_composite(Image.fromarray(out)); p.resize((W * 3, H * 3), 0).convert('RGB').save(sys.argv[1])
