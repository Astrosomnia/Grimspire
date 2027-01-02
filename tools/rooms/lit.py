"""The last step for a painting that's big enough to start with: shrink it, leave it alone, and let the room's light fall on it. (1 Jan 2027, Jarred: "The colours on all the previous ones were stronger IMO ... and this
gradient pixel block colour thing isn't working for me") Flattening a painting into a few tones (ink.py) turned every soft shade into steps. So nothing's flattened here. A painting only ever gets SMALLER on the way in: if
there isn't one big enough, ask for one. What made the old rooms' colours strong was the light soaking into whoever was there, so that's done here as well: soak()"""
import numpy as np, cv2
BAY = (np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) + .5) / 16
def sharp(c, a=.55, s=.8): return np.clip(c + (c - cv2.GaussianBlur(c, (0, 0), s)) * a, 0, 255)
def levels(c, n=26):   # the same dither as the rooms, fine enough that you don't see it
    h, w = c.shape[:2]; t = BAY[np.ix_(np.arange(h) % 4, np.arange(w) % 4)]; t = t[..., None] if c.ndim == 3 else t; return np.clip(np.floor(np.clip(c, 0, 255) / 255 * n + t * .96) / n * 255, 0, 255)
def soak(c, lights, k=.7, turn=7.):
    """c: colours, red first, 0 to 255. lights: (x, y, how far it reaches, its colour, how strong), in the picture's pixels. How bright each spot is stays the painting's. What colour it goes is down to which light it's
    nearest and which it's facing (taken from its own shading: these are all painted lit from in front). Anything with a strong colour of its own keeps it. k: how much"""
    f = (c / 255).astype(np.float32); l = f @ np.float32([.299, .587, .114]); h, w = l.shape; g = cv2.GaussianBlur(l, (0, 0), 2.2); nx, ny = (-cv2.GaussianBlur(cv2.Sobel(g, cv2.CV_32F, *d, ksize=3), (0, 0), 1.2) * turn for d in ((1, 0), (0, 1)))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); W, T = [], []
    for x, y, r, col, p in lights: dx, dy = x - xx, y - yy; d = np.hypot(dx, dy) + 1; W.append(p / (1 + (d / r) ** 2) * np.exp(np.clip((nx * dx + ny * dy) / d, -1.4, 1.4))); t = np.float32(col); T.append(t / (t @ np.float32([.299, .587, .114])))
    W = np.stack(W); q = W / W.sum(0); tint = np.tensordot(q, np.stack(T), ([0], [0])); own = np.clip((f.max(-1) - f.min(-1)) * 3.2 - .25, 0, .8); a = (np.clip((l - .03) / .2, 0, 1) * k * (1 - own))[..., None]
    return np.clip((f * (1 - a) + l[..., None] * tint * a) * (.86 + .3 * np.abs(q.max(0) * 2 - 1))[..., None] * 255, 0, 255)
