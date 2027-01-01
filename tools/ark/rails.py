#!/usr/bin/env python3
"""The Ark's railings, from ChatGPT's first layered kit (1 Jan 2027).

The kit's two rails are solid pictures: wall and door painted between the bars, with nothing behind them. They were also drawn for bigger people, 48 px on troopers
who stand 55. This makes three things of each: the wall behind with the bars painted out, and a cut-out rail at waist height made of the same pixels. Once the kit
ships its own cut-out rails, delete this and put its layers in assets/ark/ark.json.

  python3 tools/ark/rails.py range-rail.png loft-rail.png out.png hull.png     the sheet: wall, rail, wall, rail, one under the other.
hull.png is the kit's ribs-and-walls with the training shutter on it, whole"""
import sys
import numpy as np, cv2
from PIL import Image
POSTS = {0: [54, 114, 179, 243, 304, 373], 1: [12, 81, 148, 213, 282, 347]}  # from the picture's own left edge
TOP, HIGH = 28, 49   # how high the new rail stands off the floor, and how high the strip is
out = []
for n, path in enumerate(sys.argv[1:3]):
    im = np.asarray(Image.open(path).convert('RGB')); h, w = im.shape[:2]
    m = np.zeros((h, w), np.uint8); m[0:10] = 255; m[23:31] = 255
    for x in POSTS[n]: m[:, max(0, x - 6):x + 7] = 255; m[39:, max(0, x - 9):x + 10] = 255
    # the rows under the top bar carry the wall down from above: start from a mirror of them, then let the gaps heal
    src = im.copy(); src[0:10] = im[19:9:-1]
    wall = cv2.inpaint(src, m, 4, cv2.INPAINT_TELEA); wall[0:10] = cv2.addWeighted(wall[0:10], .5, cv2.inpaint(src, m, 9, cv2.INPAINT_NS)[0:10], .5, 0)
    # and it starts as the wall above it ends, easing into what was painted here
    above = np.asarray(Image.open(sys.argv[4]).convert('RGB'))[425:425 - h:-1, [0, 1382][n]:[0, 1382][n] + w].astype(float); a = np.clip(1 - (np.arange(h) - 4) / 14, 0, 1)[:, None, None]
    wall = (above * a + wall * (1 - a)).astype(np.uint8)
    rail = np.zeros((h, w, 4), np.uint8); y = HIGH - TOP
    def put(sy, sh, dy, x0=0, x1=w): rail[dy:dy + sh, x0:x1, :3] = im[sy:sy + sh, x0:x1]; rail[dy:dy + sh, x0:x1, 3] = 255
    end = w - 1 if n == 0 else w
    put(24, 5, y + 15, 0, end)
    for x in POSTS[n]: put(h - (TOP - 8), TOP - 8, y + 8, max(0, x - 3), x + 5); put(h - 9, 9, h - 9, max(0, x - 6), x + 6)
    put(0, 9, y, 0, end)
    out += [Image.fromarray(wall).convert('RGBA'), Image.fromarray(rail)]
o = Image.new('RGBA', (max(i.width for i in out), sum(i.height + 2 for i in out))); y = 0
for i in out: o.paste(i, (0, y)); print(i.width, i.height, 'at', y); y += i.height + 2
o.save(sys.argv[3], **({'lossless': True, 'quality': 100, 'method': 6} if sys.argv[3].endswith('webp') else {}))
